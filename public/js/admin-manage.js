/* Quản trị: người dùng (đổi quyền, xóa), đơn hàng (xác nhận / hủy), đánh giá (xóa) - AJAX */
$(function () {
  $('.role-select').on('change', function () {
    const $s = $(this), role = $s.val();
    api('PATCH', `/api/admin/users/${$s.data('id')}/role`, { role })
      .done(() => toast('Đã đổi quyền thành ' + role))
      .fail((e) => { toast(e.message); $s.val(role === 'admin' ? 'user' : 'admin'); });
  });

  $('[data-del-user]').on('click', function () {
    const id = $(this).data('del-user');
    if (!confirm(`Xóa tài khoản "${$(this).data('name')}"? Mọi đánh giá, yêu thích và đơn hàng của người này cũng bị xóa.`)) return;
    api('DELETE', '/api/admin/users/' + id)
      .done(() => { $(`[data-row="${id}"]`).fadeOut(250, function () { $(this).remove(); }); toast('Đã xóa người dùng'); })
      .fail((e) => toast(e.message));
  });

  $('[data-order]').on('click', function () {
    const status = $(this).data('status');
    if (!confirm(status === 'paid' ? 'Xác nhận đơn này đã thanh toán và kích hoạt VIP?' : 'Hủy đơn hàng này?')) return;
    api('POST', `/api/admin/orders/${$(this).data('order')}/status`, { status })
      .done(() => { toast('Đã cập nhật đơn hàng'); setTimeout(() => location.reload(), 500); })
      .fail((e) => toast(e.message));
  });

  $('[data-del-review]').on('click', function () {
    const id = $(this).data('del-review');
    if (!confirm('Xóa đánh giá này?')) return;
    api('DELETE', '/api/admin/reviews/' + id)
      .done(() => { $(`[data-row="r${id}"]`).fadeOut(250, function () { $(this).remove(); }); toast('Đã xóa đánh giá'); })
      .fail((e) => toast(e.message));
  });
});
