/* Dashboard: vẽ biểu đồ bằng Chart.js (dữ liệu do server nhúng vào window.DASH) */
$(function () {
  if (typeof Chart === 'undefined' || !window.DASH) return;
  Chart.defaults.color = '#94a3b8';
  Chart.defaults.borderColor = 'rgba(148,163,184,.15)';
  const { revenue, cats } = window.DASH;

  new Chart(document.getElementById('revChart'), {
    type: 'bar',
    data: { labels: revenue.map((r) => r.label), datasets: [{ data: revenue.map((r) => r.total), backgroundColor: '#e11d48', borderRadius: 8, maxBarThickness: 48 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false },
      tooltip: { callbacks: { label: (c) => Number(c.raw).toLocaleString('vi-VN') + 'đ' } } },
      scales: { y: { beginAtZero: true, ticks: { callback: (v) => Number(v).toLocaleString('vi-VN') } } } },
  });

  new Chart(document.getElementById('catChart'), {
    type: 'doughnut',
    data: { labels: cats.map((c) => c.label), datasets: [{ data: cats.map((c) => c.total), backgroundColor: ['#e11d48', '#f59e0b', '#10b981', '#38bdf8', '#a78bfa'], borderWidth: 0 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12 } } } },
  });
});
