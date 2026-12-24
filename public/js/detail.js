/* Chi tiết phim: yêu thích + đánh giá bằng AJAX, validate phía client */
$(function () {
  const movieId = +$('#detailPage').data('movie');
  const loggedIn = $('#logoutBtn').length > 0;
  let rating = 5;

  function stars() {
    $('#reviewStars').html([1, 2, 3, 4, 5].map((n) => `<i data-n="${n}" class="fa-solid fa-star cursor-pointer ${n <= rating ? 'text-amber-400' : 'text-slate-600'}"></i>`).join(''));
  }
  stars();
  $('#reviewStars').on('click', 'i', function () { rating = +$(this).data('n'); stars(); });

  $('#favBtn').on('click', function () {
    if (!loggedIn) { toast('Vui lòng đăng nhập để lưu phim yêu thích'); return openAuth('login'); }
    api('POST', '/api/favorites/toggle', { movieId }).done(({ favorited }) => {
      $('#favBtn').toggleClass('text-brand-500', favorited).toggleClass('text-slate-300', !favorited);
      toast(favorited ? 'Đã thêm vào danh sách yêu thích!' : 'Đã bỏ khỏi danh sách yêu thích');
    }).fail((e) => toast(e.message));
  });

  $('#reviewForm').on('submit', function (e) {
    e.preventDefault();
    const $f = $(this), comment = $('#reviewInput').val().trim();
    if (!loggedIn) { toast('Vui lòng đăng nhập để gửi đánh giá'); return openAuth('login'); }
    if (!comment) return showErrors($f, { comment: 'Vui lòng nhập nội dung bình luận' });
    if (comment.length > 1000) return showErrors($f, { comment: 'Bình luận tối đa 1000 ký tự' });
    clearErrors($f);

    api('POST', '/api/reviews', { movieId, rating, comment }).done(({ reviews }) => {
      $('#reviewInput').val('');
      $('#reviewsList').html(reviews.map((r) => `
        <div class="bg-dark-800/60 p-4 rounded-2xl border border-slate-700/50 flex flex-col gap-2">
          <div class="flex items-center justify-between"><span class="font-bold text-white text-sm">${esc(r.name)}</span><span class="text-xs text-slate-400">${timeAgo(r.ts)}</span></div>
          <div class="text-amber-400 text-xs">${'<i class="fa-solid fa-star"></i>'.repeat(r.rating)}</div>
          <p class="text-slate-300 text-sm break-words">${esc(r.comment)}</p>
        </div>`).join(''));
      toast('Đã gửi đánh giá thành công!');
    }).fail((e) => { e.status === 401 ? openAuth('login') : Object.keys(e.errors).length ? showErrors($f, e.errors) : toast(e.message); });
  });
});
