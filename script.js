const $ = (selector) => document.querySelector(selector);
const idDate = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
const shortDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
const timeFmt = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' });
const todayKey = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const key = 'pulse-attendance-v1';
let records = [];
try { records = JSON.parse(localStorage.getItem(key) || '[]'); if (!Array.isArray(records)) records = []; } catch { records = []; }
function renderClock() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).formatToParts(now);
  const get = (name) => parts.find((part) => part.type === name)?.value || '00';
  $('#clock').innerHTML = `${get('hour')}:${get('minute')}<span>:${get('second')}</span>`;
  $('#today-date').textContent = idDate.format(now);
  $('#clock-date').textContent = idDate.format(now);
  $('#agenda-day').textContent = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' }).format(now).toUpperCase();
  $('#month-label').textContent = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(now).toUpperCase();
}
const demoStats = { total: 1248, present: 1086, late: 42, sick: 18, leave: 24, alpha: 78 };
function animateStatValues() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.pi-value[data-count]').forEach((element) => {
    const target = Number(element.dataset.count);
    if (reducedMotion) { element.textContent = target.toLocaleString('id-ID'); return; }
    const start = performance.now();
    const duration = 1050;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      element.textContent = Math.round(target * eased).toLocaleString('id-ID');
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const percent = Math.round((demoStats.present / demoStats.total) * 100);
  $('#present-percent').textContent = `${percent}%`;
  $('#present-detail').textContent = `${demoStats.present.toLocaleString('id-ID')} dari ${demoStats.total.toLocaleString('id-ID')} pengguna`;
  requestAnimationFrame(() => { $('#present-progress').style.width = `${percent}%`; });
}
function save() { localStorage.setItem(key, JSON.stringify(records)); }
function renderHistory(all = false) {
  const visible = all ? records : records.slice(0, 5);
  const body = $('#history-body');
  if (!visible.length) {
    body.innerHTML = '<tr><td class="empty-row" colspan="5">Belum ada catatan absensi untuk ditampilkan.</td></tr>';
  } else {
    body.innerHTML = visible.map((record) => `<tr><td>${record.date}</td><td>${record.in || '—'}</td><td>${record.out || '—'}</td><td>${record.duration || '—'}</td><td><span class="badge ${record.late ? 'late' : ''}">${record.out ? (record.late ? 'Terlambat' : 'Tepat waktu') : 'Sedang hadir'}</span></td></tr>`).join('');
  }
  $('.history-footnote').innerHTML = `Menampilkan ${visible.length} catatan ${all ? 'absensi' : 'terbaru'} <span>•</span> Semua waktu dalam WIB`;
  $('#show-all').innerHTML = all ? 'Lihat terbaru <span>→</span>' : 'Lihat semua <span>→</span>';
}
function renderAttendance() {
  const record = records.find((item) => item.key === todayKey());
  const status = $('#attendance-status');
  if (!status) return;
  status.textContent = record ? (record.out ? 'Absensi selesai' : 'Sedang hadir') : 'Belum absen';
  status.classList.toggle('done', Boolean(record));
}
let showAll = false;
$('#show-all').addEventListener('click', () => { showAll = !showAll; renderHistory(showAll); });
document.querySelectorAll('.nav-link').forEach((link) => link.addEventListener('click', () => {
  document.querySelectorAll('.nav-link').forEach((item) => item.classList.remove('active'));
  link.classList.add('active');
}));
animateStatValues();
renderClock(); setInterval(renderClock, 1000); renderAttendance(); renderHistory();
