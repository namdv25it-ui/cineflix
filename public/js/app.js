/* CineFlix Pro - JS dùng chung (jQuery + AJAX): CSRF, toast, đăng nhập/đăng ký, validate, gợi ý tìm kiếm. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const esc = (s) => $('<div>').text(s == null ? '' : s).html();

/* ---------- AJAX: gắn CSRF token cho mọi request ghi dữ liệu ---------- */
$.ajaxSetup({
  beforeSend(xhr, opts) {
    if (opts.type !== 'GET') xhr.setRequestHeader('X-CSRF-Token', $('meta[name="csrf-token"]').attr('content'));
  },
});

// api('POST', '/api/...', {data}) -> promise; reject nhận {status, message, errors}
function api(method, url, data) {
  const d = $.Deferred();
  $.ajax({
    url, type: method, dataType: 'json',
    contentType: 'application/json', data: method === 'GET' || data === undefined ? undefined : JSON.stringify(data),
  }).done(d.resolve).fail((x) => {
    const j = x.responseJSON || {};
    d.reject({ status: x.status, message: j.error || 'Không thể kết nối máy chủ', errors: j.errors || {} });
  });
  return d.promise();
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  $('#toastMsg').text(msg);
  $('#toast').removeClass('translate-y-24 opacity-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').addClass('translate-y-24 opacity-0'), 3000);
}

/* ---------- Validate form phía client ---------- */
function clearErrors($form) { $form.find('.field-error').remove(); $form.find('.invalid').removeClass('invalid'); }
function showErrors($form, errors) {
  clearErrors($form);
  Object.keys(errors).forEach((name) => {
    const $f = $form.find(`[name="${name}"]`).first();
    if ($f.length) $f.addClass('invalid').after(`<p class="field-error">${esc(errors[name])}</p>`);
  });
  $form.find('.invalid').first().trigger('focus');
}

/* ---------- Header ---------- */
$(function () {
  $(window).on('scroll', () => $('#header').toggleClass('scrolled', window.scrollY > 20));
  $('#menuBtn').on('click', () => $('#mobileMenu').toggleClass('hidden'));
  $('#logoutBtn, #logoutBtnM').on('click', () => api('POST', '/api/auth/logout').always(() => (location.href = '/')));

  $('.time-ago').each(function () { $(this).text(timeAgo(+$(this).data('ts'))); });

  /* ----- Gợi ý tìm kiếm (AJAX, debounce) ----- */
  let suggestTimer;
  $('#searchInput').on('input', function () {
    const q = $(this).val().trim();
    clearTimeout(suggestTimer);
    if (q.length < 2) return $('#suggestBox').addClass('hidden');
    suggestTimer = setTimeout(() => {
      $.getJSON('/api/suggest', { q }).done(({ movies }) => {
        $('#suggestBox').html(movies.length
          ? movies.map((m) => `<a class="suggest-item" href="/movies/${m.id}"><img src="${esc(m.poster)}" alt="" class="w-9 h-12 object-cover rounded"><div><div class="text-sm font-semibold text-white">${esc(m.title)}</div><div class="text-xs text-slate-400">${esc(m.englishTitle)} · ${m.year}</div></div></a>`).join('')
          : '<div class="p-4 text-sm text-slate-400">Không có kết quả phù hợp.</div>').removeClass('hidden');
      });
    }, 250);
  });
  $(document).on('click', (e) => { if (!$(e.target).closest('#searchForm').length) $('#suggestBox').addClass('hidden'); });

  /* ----- Modal đăng nhập / đăng ký ----- */
  let registerMode = false;
  function applyMode() {
    $('#authTitle').text(registerMode ? 'Đăng Ký Tài Khoản' : 'Đăng Nhập Tài Khoản');
    $('#authSubmit').text(registerMode ? 'Đăng Ký' : 'Đăng Nhập');
    $('#nameRow, #confirmRow').toggleClass('hidden', !registerMode);
    $('#authSwitchText').text(registerMode ? 'Đã có tài khoản?' : 'Chưa có tài khoản?');
    $('#authSwitch').text(registerMode ? 'Đăng nhập' : 'Đăng ký ngay');
    $('#authPassword').attr('autocomplete', registerMode ? 'new-password' : 'current-password');
    clearErrors($('#authForm'));
  }
  window.openAuth = (mode) => { registerMode = mode === 'register'; applyMode(); $('#mobileMenu').addClass('hidden'); $('#authModal').removeClass('hidden'); $('#authEmail').trigger('focus'); };
  $(document).on('click', '[data-auth]', function () { openAuth($(this).data('auth')); });
  $('#authClose').on('click', () => $('#authModal').addClass('hidden'));
  $('#authModal').on('mousedown', function (e) { if (e.target === this) $(this).addClass('hidden'); });
  $('#authSwitch').on('click', () => { registerMode = !registerMode; applyMode(); });
  if (new URLSearchParams(location.search).get('login')) openAuth('login');

  $('#authForm').on('submit', function (e) {
    e.preventDefault();
    const $f = $(this), v = Object.fromEntries(new FormData(this));
    const errs = {};
    if (registerMode && (v.name.trim().length < 2)) errs.name = 'Họ tên phải từ 2 ký tự trở lên';
    if (!EMAIL_RE.test(v.email.trim())) errs.email = 'Email không hợp lệ';
    if (registerMode ? v.password.length < 8 : !v.password) errs.password = registerMode ? 'Mật khẩu phải từ 8 ký tự trở lên' : 'Vui lòng nhập mật khẩu';
    if (registerMode && !errs.password && v.password !== v.confirm) errs.confirm = 'Mật khẩu nhập lại không khớp';
    if (Object.keys(errs).length) return showErrors($f, errs);
    clearErrors($f);

    const body = { email: v.email.trim(), password: v.password };
    if (registerMode) body.name = v.name.trim();
    $('#authSubmit').prop('disabled', true);
    api('POST', registerMode ? '/api/auth/register' : '/api/auth/login', body)
      .done(() => location.reload())
      .fail((err) => { Object.keys(err.errors).length ? showErrors($f, err.errors) : toast(err.message); })
      .always(() => $('#authSubmit').prop('disabled', false));
  });
});

function timeAgo(ts) {
  const diff = Math.max(0, Math.floor(Date.now() / 1000) - ts);
  if (diff < 60) return 'Vừa xong';
  if (diff < 3600) return Math.floor(diff / 60) + ' phút trước';
  if (diff < 86400) return Math.floor(diff / 3600) + ' giờ trước';
  if (diff < 172800) return 'Hôm qua';
  return Math.floor(diff / 86400) + ' ngày trước';
}
