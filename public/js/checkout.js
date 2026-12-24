/* Thanh toán VIP: áp mã giảm giá (AJAX), tạo đơn; trang đơn hàng: xác nhận / hủy (AJAX) */
$(function () {
  const money = (n) => Number(n).toLocaleString('vi-VN') + 'đ';

  /* ----- Trang checkout ----- */
  const $page = $('#checkoutPage');
  if ($page.length) {
    const planId = +$page.data('plan'), price = +$page.data('price');
    let appliedCode = '';

    function setMsg(text, ok) { $('#couponMsg').text(text).attr('class', 'text-xs mt-2 min-h-[1rem] ' + (ok ? 'text-emerald-400' : 'text-rose-300')); }
    function reset() { appliedCode = ''; $('#discountText').text('-0đ'); $('#totalText').text(money(price)); }

    $('#couponBtn').on('click', function () {
      const code = $('#couponInput').val().trim().toUpperCase();
      if (!code) { reset(); return setMsg('Vui lòng nhập mã giảm giá', false); }
      if (!/^[A-Z0-9_-]{1,30}$/.test(code)) { reset(); return setMsg('Mã chỉ gồm chữ, số, dấu - và _', false); }
      $(this).prop('disabled', true);
      api('POST', '/api/coupons/check', { planId, code })
        .done((r) => { appliedCode = code; $('#discountText').text('-' + money(r.discount)); $('#totalText').text(money(r.total)); setMsg(`Đã áp dụng mã ${code} (giảm ${r.percent}%)`, true); })
        .fail((e) => { reset(); setMsg(e.message, false); })
        .always(() => $('#couponBtn').prop('disabled', false));
    });
    // Sửa mã sau khi đã áp dụng => bỏ giảm giá để tránh hiểu nhầm
    $('#couponInput').on('input', function () { if (appliedCode && $(this).val().trim().toUpperCase() !== appliedCode) { reset(); setMsg('', true); } });

    $('#checkoutForm').on('submit', function (e) {
      e.preventDefault();
      const method = $(this).find('[name="method"]:checked').val();
      if (!method) return toast('Vui lòng chọn phương thức thanh toán');
      $('#payBtn').prop('disabled', true);
      api('POST', '/api/orders', { planId, method, coupon: appliedCode })
        .done((r) => { location.href = '/orders/' + r.code; })
        .fail((err) => { toast(err.message); $('#payBtn').prop('disabled', false); });
    });
  }

  /* ----- Trang đơn hàng ----- */
  const $order = $('#orderPage');
  if ($order.length) {
    const code = $order.data('code');
    $('#payNow').on('click', function () {
      $(this).prop('disabled', true);
      api('POST', `/api/orders/${code}/pay`)
        .done(() => { toast('Thanh toán thành công!'); setTimeout(() => location.reload(), 700); })
        .fail((e) => { toast(e.message); $('#payNow').prop('disabled', false); });
    });
    $('#cancelOrder').on('click', function () {
      if (!confirm('Hủy đơn hàng này?')) return;
      api('POST', `/api/orders/${code}/cancel`).done(() => location.reload()).fail((e) => toast(e.message));
    });
  }
});
