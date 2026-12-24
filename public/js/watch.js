/* Trình phát video tùy biến (jQuery) + ghi nhận lượt xem bằng AJAX */
$(function () {
  const v = document.getElementById('video');
  if (!v) return;
  const $box = $('#playerBox');
  const fmt = (s) => { s = Math.floor(s || 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  function toggle() { v.paused ? v.play().catch(() => toast('Không thể phát video này.')) : v.pause(); }
  $('#bigPlay, #playBtn').on('click', toggle);
  $(v).on('click', toggle);
  $(v).on('play', () => { $box.removeClass('paused'); $('#bigPlay').hide(); $('#playBtn i').attr('class', 'fa-solid fa-pause'); });
  $(v).on('pause ended', () => { $box.addClass('paused'); $('#bigPlay').show(); $('#playBtn i').attr('class', 'fa-solid fa-play'); });
  $(v).on('loadedmetadata', () => $('#durTime').text(fmt(v.duration)));
  $(v).on('timeupdate', () => { $('#curTime').text(fmt(v.currentTime)); if (v.duration) $('#progress').css('width', (v.currentTime / v.duration * 100) + '%'); });
  $(v).on('error', () => toast('Không tải được video. Vui lòng thử lại sau.'));

  $('#seekBar').on('click', function (e) { const r = this.getBoundingClientRect(); if (v.duration) v.currentTime = (e.clientX - r.left) / r.width * v.duration; });
  $('[data-skip]').on('click', function () { v.currentTime = Math.max(0, v.currentTime + +$(this).data('skip')); });
  $('#volume').on('input', function () { v.volume = +this.value; v.muted = false; icon(); });
  $('#muteBtn').on('click', () => { v.muted = !v.muted; icon(); });
  function icon() { $('#muteBtn i').attr('class', 'fa-solid ' + (v.muted || v.volume === 0 ? 'fa-volume-xmark' : v.volume < .5 ? 'fa-volume-low' : 'fa-volume-high')); }
  $('#speed').on('change', function () { v.playbackRate = +this.value; toast('Đã đổi tốc độ phát ' + this.value + 'x'); });
  $('#fsBtn').on('click', () => { document.fullscreenElement ? document.exitFullscreen() : $box[0].requestFullscreen && $box[0].requestFullscreen(); });

  $(document).on('keydown', (e) => {
    if ($(e.target).is('input, textarea, select')) return;
    if (e.code === 'Space') { e.preventDefault(); toggle(); }
    if (e.code === 'ArrowRight') v.currentTime += 10;
    if (e.code === 'ArrowLeft') v.currentTime -= 10;
  });

  const movieId = +$('#watchPage').data('movie'), episode = +$('#watchPage').data('ep') || 1;
  const loggedIn = $('#logoutBtn').length > 0;

  api('POST', `/api/movies/${movieId}/view`);

  /* ----- Xem tiếp: nhảy tới vị trí đã dừng lần trước ----- */
  const resume = +$('#watchPage').data('resume') || 0;
  if (resume > 0) {
    $(v).one('loadedmetadata', () => { v.currentTime = Math.min(resume, Math.max(0, v.duration - 5)); toast('Tiếp tục từ ' + fmt(v.currentTime)); });
  }

  /* ----- Lưu vị trí đang xem (AJAX) mỗi 15s khi đang phát + khi tạm dừng ----- */
  let lastSent = -1;
  function saveProgress() {
    if (!loggedIn || !v.duration || Math.floor(v.currentTime) === lastSent) return;
    lastSent = Math.floor(v.currentTime);
    api('POST', '/api/history', { movieId, episode, position: lastSent, duration: Math.floor(v.duration) });
  }
  setInterval(() => { if (!v.paused) saveProgress(); }, 15000);
  $(v).on('pause', saveProgress);
});
