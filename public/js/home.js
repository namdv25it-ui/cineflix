/* Trang chủ: banner tự chuyển + lọc theo thể loại bằng AJAX */
$(function () {
  const hero = window.HERO || [];
  let idx = 0, timer;

  function show(i) {
    const m = hero[i]; if (!m) return;
    idx = i;
    $('#heroBg').css('background-image', `url('${m.backdrop}')`);
    $('#heroBadge').text(m.badge || 'Nổi Bật');
    $('#heroTitle').text(m.title);
    $('#heroDesc').text(m.description);
    $('#heroRating').text(m.rating);
    $('#heroYear').text(m.year);
    $('#heroPlay').attr('href', '/watch/' + m.id);
    $('#heroInfo').attr('href', '/movies/' + m.id);
    $('#heroDots button').each(function (k) { $(this).attr('class', 'h-2 rounded-full transition-all ' + (k === i ? 'w-8 bg-white' : 'w-3 bg-white/40 hover:bg-white')); });
  }
  function start() { clearInterval(timer); if (hero.length > 1) timer = setInterval(() => show((idx + 1) % hero.length), 6000); }

  if (hero.length) {
    $('#heroDots').html(hero.map((_, i) => `<button data-i="${i}" aria-label="Slide ${i + 1}"></button>`).join(''));
    $('#heroDots').on('click', 'button', function () { show(+$(this).data('i')); start(); });
    show(0); start();
  }

  $('#catBar').on('click', '.cat-btn', function () {
    const $b = $(this), cat = $b.data('cat');
    $('.cat-btn').removeClass('bg-brand-600 text-white').addClass('glass-card text-slate-300');
    $b.removeClass('glass-card text-slate-300').addClass('bg-brand-600 text-white');
    $('#trendingGrid').css('opacity', .4);
    $.get('/movies', { partial: 1, category: cat, sort: 'popular' }).done((html) => {
      // lấy riêng khối lưới phim từ HTML trả về
      const $grid = $('<div>').html(html).find('.grid').first();
      $('#trendingGrid').html($grid.length ? $grid.html() : '<p class="col-span-full text-center text-slate-400 py-12">Không tìm thấy phim phù hợp thể loại này.</p>');
    }).fail(() => toast('Không tải được danh sách phim')).always(() => $('#trendingGrid').css('opacity', 1));
  });
});
