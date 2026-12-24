/* Trang danh mục: lọc / sắp xếp / phân trang bằng AJAX (server trả về partial HTML) */
$(function () {
  const $form = $('#filterForm');
  function load(page) {
    const params = $form.serializeArray().filter((p) => p.value && p.value !== 'all');
    if (page > 1) params.push({ name: 'page', value: page });
    const qs = $.param(params);
    $('#gridWrap').css('opacity', .4);
    $.get($form.data('base') + '?partial=1' + (qs ? '&' + qs : ''))
      .done((html) => { $('#gridWrap').html(html); history.replaceState(null, '', $form.data('base') + (qs ? '?' + qs : '')); })
      .fail((x) => { if (x.status === 401) return (location.href = '/?login=1'); toast('Không tải được danh sách phim'); })
      .always(() => $('#gridWrap').css('opacity', 1));
  }
  $form.on('change', 'select', () => load(1));
  $('#gridWrap').on('click', '#pager button', function () { load(+$(this).data('page')); $('html, body').animate({ scrollTop: 0 }, 250); });
});
