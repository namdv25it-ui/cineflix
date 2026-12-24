/* Trang tài khoản: cập nhật hồ sơ + đổi mật khẩu (validate client + AJAX) */
$(function () {
  $('#profileForm').on('submit', function (e) {
    e.preventDefault();
    const $f = $(this), name = $('#pfName').val().trim();
    if (name.length < 2 || name.length > 100) return showErrors($f, { name: 'Họ tên phải từ 2 đến 100 ký tự' });
    clearErrors($f);
    api('PUT', '/api/account', { name })
      .done(() => { toast('Đã cập nhật thông tin'); setTimeout(() => location.reload(), 600); })
      .fail((err) => { Object.keys(err.errors).length ? showErrors($f, err.errors) : toast(err.message); });
  });

  $('#passwordForm').on('submit', function (e) {
    e.preventDefault();
    const $f = $(this), v = Object.fromEntries(new FormData(this)), errs = {};
    if (!v.current) errs.current = 'Vui lòng nhập mật khẩu hiện tại';
    if (v.password.length < 8 || v.password.length > 72) errs.password = 'Mật khẩu mới phải từ 8 đến 72 ký tự';
    else if (v.password === v.current) errs.password = 'Mật khẩu mới phải khác mật khẩu hiện tại';
    else if (v.password !== v.confirm) errs.confirm = 'Mật khẩu nhập lại không khớp';
    if (Object.keys(errs).length) return showErrors($f, errs);
    clearErrors($f);
    api('POST', '/api/account/password', { current: v.current, password: v.password })
      .done(() => { $f[0].reset(); toast('Đã đổi mật khẩu thành công'); })
      .fail((err) => { Object.keys(err.errors).length ? showErrors($f, err.errors) : toast(err.message); });
  });
});
