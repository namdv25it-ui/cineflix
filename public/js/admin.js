/* Quản trị phim: xóa (AJAX), form thêm/sửa với validate jQuery + diễn viên động */
$(function () {
  /* ----- Danh sách: xóa phim ----- */
  $('[data-del]').on('click', function () {
    const id = $(this).data('del');
    if (!confirm(`Xóa phim "${$(this).data('title')}"? Thao tác này không thể hoàn tác.`)) return;
    api('DELETE', '/api/admin/movies/' + id)
      .done(() => { $(`[data-row="${id}"]`).fadeOut(250, function () { $(this).remove(); }); toast('Đã xóa phim'); })
      .fail((e) => toast(e.message));
  });

  /* ----- Form thêm / sửa ----- */
  const $form = $('#movieForm');
  if (!$form.length) return;

  const castRow = (c = {}) => `
    <div class="cast-row grid grid-cols-1 sm:grid-cols-[1fr_1fr_1.5fr_auto] gap-2 items-start">
      <input class="input" data-f="name" placeholder="Tên diễn viên" maxlength="100" value="${esc(c.name || '')}">
      <input class="input" data-f="role" placeholder="Vai diễn" maxlength="100" value="${esc(c.role || '')}">
      <input class="input" data-f="img" placeholder="URL ảnh" value="${esc(c.img || '')}">
      <button type="button" class="rm-cast px-3 py-3 rounded-xl bg-slate-800 text-slate-300 hover:text-white" aria-label="Xóa"><i class="fa-solid fa-xmark"></i></button>
    </div>`;
  let cast = [];
  try { cast = JSON.parse($('#castRows').attr('data-cast') || '[]'); } catch (_) {}
  $('#castRows').html(cast.map(castRow).join(''));
  $('#addCast').on('click', () => $('#castRows').append(castRow()));
  $('#castRows').on('click', '.rm-cast', function () { $(this).closest('.cast-row').remove(); });

  const isUrl = (s) => /^https?:\/\/[^\s'"()<>\\]+$/i.test(s);

  $form.on('submit', function (e) {
    e.preventDefault();
    const f = (n) => $form.find(`[name="${n}"]`).val().trim();
    const data = {
      title: f('title'), englishTitle: f('englishTitle'), category: f('category'), type: f('type'),
      year: f('year'), rating: f('rating'), duration: f('duration'), badge: f('badge'), episodes: f('episodes'),
      poster: f('poster'), backdrop: f('backdrop'), videoUrl: f('videoUrl'), trailerUrl: f('trailerUrl'),
      description: f('description'), isFeatured: $form.find('[name="isFeatured"]').is(':checked'), isVip: $form.find('[name="isVip"]').is(':checked'),
      cast: $('#castRows .cast-row').map(function () {
        const g = (k) => $(this).find(`[data-f="${k}"]`).val().trim();
        return { name: g('name'), role: g('role'), img: g('img') };
      }).get(),
    };

    const err = {};
    if (!data.title) err.title = 'Vui lòng nhập tên phim';
    const y = +data.year; if (!(y >= 1900 && y <= 2100)) err.year = 'Năm phải từ 1900 đến 2100';
    const r = +data.rating; if (data.rating !== '' && !(r >= 0 && r <= 5)) err.rating = 'Điểm phải từ 0 đến 5';
    if (!isUrl(data.poster)) err.poster = 'Poster phải là URL http/https hợp lệ';
    if (!isUrl(data.backdrop)) err.backdrop = 'Backdrop phải là URL http/https hợp lệ';
    if (data.videoUrl && !isUrl(data.videoUrl) && !/^\/video\/[\w.\-]+$/.test(data.videoUrl)) err.videoUrl = 'Video phải là URL http/https hoặc /video/ten-file';
    if (data.trailerUrl && !isUrl(data.trailerUrl)) err.trailerUrl = 'Trailer phải là URL http/https hợp lệ';
    if (!data.description) err.description = 'Vui lòng nhập mô tả phim';
    if (Object.keys(err).length) return showErrors($form, err);
    clearErrors($form);

    const id = $form.data('id');
    $form.find('[type=submit]').prop('disabled', true);
    api(id ? 'PUT' : 'POST', id ? '/api/admin/movies/' + id : '/api/admin/movies', data)
      .done(() => { toast('Đã lưu phim'); setTimeout(() => (location.href = '/admin/movies'), 600); })
      .fail((e) => { Object.keys(e.errors).length ? showErrors($form, e.errors) : toast(e.message); })
      .always(() => $form.find('[type=submit]').prop('disabled', false));
  });
});
