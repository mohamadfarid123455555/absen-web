const $ = (selector) => document.querySelector(selector);
const idDate = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
const shortDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
const timeFmt = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' });
const todayKey = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const key = 'pulse-attendance-v1';
const lessonStorageKey = 'pulse-lesson-schedule-v1';
const studentAttendanceKey = 'pulse-student-attendance-v1';
let classId = '10A';
const classRosterKey = 'pulse-class-roster-v3';
let rosterNames = [];
try { rosterNames = JSON.parse(localStorage.getItem(classRosterKey) || '[]'); if (!Array.isArray(rosterNames) || rosterNames.length !== 38 || rosterNames.some((name) => typeof name !== 'string')) rosterNames = []; } catch { rosterNames = []; }
const defaultStudentNames = [
  'MOHAMAD FARID', 'Aisyah Putri', 'Aldi Pratama', 'Amelia Safitri', 'Andi Saputra', 'Anisa Rahma',
  'Arif Hidayat', 'Aulia Zahra', 'Bagas Ramadhan', 'Citra Lestari', 'Daffa Alfarizi', 'Dewi Anggraini',
  'Dimas Arya', 'Dinda Permata', 'Fajar Nugraha', 'Farhan Akbar', 'Fitri Handayani', 'Gilang Maulana',
  'Intan Maharani', 'Irfan Kurniawan', 'Kevin Saputra', 'Laila Nuraini', 'Maya Puspita', 'Muhammad Rizky',
  'Nabila Putri', 'Nanda Pratama', 'Naufal Hakim', 'Nia Oktaviani', 'Putra Wijaya', 'Rani Amelia',
  'Rizal Maulana', 'Salsabila Azzahra', 'Siti Nurhaliza', 'Teguh Santoso', 'Vina Aprilia', 'Wahyu Setiawan',
  'Yoga Firmansyah', 'Zahra Khairunnisa'
];
if (!rosterNames.length) { rosterNames = defaultStudentNames; localStorage.setItem(classRosterKey, JSON.stringify(rosterNames)); }
if (rosterNames[0] === 'Ahmad Fauzan') {
  rosterNames[0] = 'MOHAMAD FARID';
  localStorage.setItem(classRosterKey, JSON.stringify(rosterNames));
}
const students = rosterNames.map((name, index) => ({ id: `10A-${String(index + 1).padStart(3, '0')}`, name }));
let studentAttendance = [];
try { studentAttendance = JSON.parse(localStorage.getItem(studentAttendanceKey) || '[]'); if (!Array.isArray(studentAttendance)) studentAttendance = []; } catch { studentAttendance = []; }
studentAttendance.forEach((rec) => {
  if (rec.studentId === '10A-001' || rec.number === '10A-001') {
    rec.student = 'MOHAMAD FARID';
  }
});
let dailyStatuses = {};
let showAllStudents = false;
const weekdays = [{ id: 1, label: 'Senin' }, { id: 2, label: 'Selasa' }, { id: 3, label: 'Rabu' }, { id: 4, label: 'Kamis' }, { id: 5, label: 'Jumat' }];
let selectedWeekday = 1;
let lessonSchedules = {};
try { lessonSchedules = JSON.parse(localStorage.getItem(lessonStorageKey) || '{}'); if (!lessonSchedules || typeof lessonSchedules !== 'object' || Array.isArray(lessonSchedules)) lessonSchedules = {}; } catch { lessonSchedules = {}; }
for (const day of weekdays) if (!Array.isArray(lessonSchedules[day.id])) lessonSchedules[day.id] = [];
if (!Object.values(lessonSchedules).some((items) => items.length)) {
  lessonSchedules[1] = [{ id: 'sample-monday-1', start: '07:00', end: '09:00', name: 'Pendidikan Agama', detail: 'Ruang kelas 10A', type: 'lesson' }, { id: 'sample-monday-2', start: '09:00', end: '11:00', name: 'Olahraga', detail: 'Lapangan sekolah', type: 'sport' }, { id: 'sample-monday-3', start: '11:00', end: '13:00', name: 'Istirahat', detail: 'Waktu istirahat', type: 'break' }];
  localStorage.setItem(lessonStorageKey, JSON.stringify(lessonSchedules));
}
let records = [];
try { records = JSON.parse(localStorage.getItem(key) || '[]'); if (!Array.isArray(records)) records = []; } catch { records = []; }
const liveClockFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' });
function updateClockDigits() {
  const clock = document.getElementById('clock');
  if (!clock) return;
  const parts = liveClockFormat.formatToParts(new Date());
  const value = (type) => parts.find((part) => part.type === type)?.value || '00';
  clock.innerHTML = `${value('hour')}:${value('minute')}<span>:${value('second')}</span>`;
}
function renderClock() {
  const now = new Date();
  updateClockDigits();
  $('#today-date').textContent = idDate.format(now);
  $('#clock-date').textContent = idDate.format(now);
  $('#agenda-day').textContent = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' }).format(now).toUpperCase();
  renderLessons(now);
  $('#month-label').textContent = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(now).toUpperCase();
}
function persistLessons() { localStorage.setItem(lessonStorageKey, JSON.stringify(lessonSchedules)); }
function weekdayForDate(now) {
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'Asia/Jakarta' }).format(now);
  return ({ Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5 })[weekday] || 0;
}
function minutesInWib(now) {
  const parts = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).formatToParts(now);
  return Number(parts.find((part) => part.type === 'hour')?.value || 0) * 60 + Number(parts.find((part) => part.type === 'minute')?.value || 0);
}
function renderLessons(now = new Date()) {
  const list = $('#lesson-list');
  if (!list) return;
  const dayId = weekdayForDate(now);
  const dayName = weekdays.find((day) => day.id === dayId)?.label;
  $('#agenda-day').textContent = dayName ? `${dayName.toUpperCase()} · HARI INI` : 'AKHIR PEKAN';
  const current = minutesInWib(now);
  const upcoming = (lessonSchedules[dayId] || []).filter((lesson) => {
    const [endHour, endMinute] = lesson.end.split(':').map(Number);
    return endHour * 60 + endMinute > current;
  }).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 2);
  if (!dayId || !upcoming.length) {
    list.innerHTML = `<div class="lesson-empty">${dayId ? 'Jadwal pelajaran hari ini sudah selesai.' : 'Tidak ada jadwal pelajaran di akhir pekan.'}</div>`;
    $('#agenda-next').textContent = dayId ? 'Sampai jumpa di pelajaran berikutnya!' : 'Jadwal hanya tersedia Senin–Jumat';
    return;
  }
  list.innerHTML = upcoming.map((lesson) => {
    const [startHour, startMinute] = lesson.start.split(':').map(Number);
    const [endHour, endMinute] = lesson.end.split(':').map(Number);
    const active = startHour * 60 + startMinute <= current && current < endHour * 60 + endMinute;
    return `<div class="agenda-item ${active ? 'is-current' : ''}"><span class="agenda-time">${lesson.start}<small>${lesson.end}</small></span><span class="agenda-dot ${lesson.type || 'lesson'}"></span><div><b>${lesson.name}${active ? '<em>BERLANGSUNG</em>' : ''}</b><small>${lesson.detail || 'Jadwal pelajaran'}</small></div></div>`;
  }).join('');
  const active = upcoming.find((lesson) => {
    const [sh, sm] = lesson.start.split(':').map(Number); const [eh, em] = lesson.end.split(':').map(Number);
    return sh * 60 + sm <= current && current < eh * 60 + em;
  });
  $('#agenda-next').textContent = active ? `${active.name} sedang berlangsung · selesai pukul ${active.end} WIB` : `Pelajaran berikutnya mulai pukul ${upcoming[0].start} WIB`;
}
function renderManager() {
  $('#weekday-tabs').innerHTML = weekdays.map((day) => `<button type="button" class="weekday-tab ${day.id === selectedWeekday ? 'active' : ''}" role="tab" aria-selected="${day.id === selectedWeekday}" data-day="${day.id}">${day.label}</button>`).join('');
  const lessons = [...lessonSchedules[selectedWeekday]].sort((a, b) => a.start.localeCompare(b.start));
  $('#manager-list').innerHTML = lessons.length ? lessons.map((lesson) => `<article class="manager-lesson"><div class="manager-lesson-time">${lesson.start}<span>—</span>${lesson.end}</div><div class="manager-lesson-copy"><b>${lesson.name}</b><small>${lesson.detail || 'Tanpa keterangan'}</small></div><button class="delete-lesson" type="button" data-delete="${lesson.id}" aria-label="Hapus ${lesson.name}">×</button></article>`).join('') : '<div class="manager-empty">Belum ada pelajaran untuk hari ini. Tambahkan jadwal menggunakan formulir di atas.</div>';
}
function statusesForDate(date) {
  const saved = studentAttendance.filter((record) => record.date === date && record.className === classId);
  const statuses = Object.fromEntries(students.map((student) => [student.id, 'Belum diisi']));
  saved.forEach((record) => { if (statuses[record.studentId] !== undefined) statuses[record.studentId] = record.status; });
  return statuses;
}
function renderRoster(preserveCurrentStatuses = false) {
  const date = $('#attendance-date').value || todayKey();
  if (!preserveCurrentStatuses) dailyStatuses = statusesForDate(date);
  $('#attendance-page-date').textContent = `Tanggal absensi: ${new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(`${date}T12:00:00+07:00`))}`;
  $('#attendance-class').value = classId;
  const visibleStudents = showAllStudents || students.length <= 6 ? students : students.slice(0, 6);
  $('#student-roster').innerHTML = visibleStudents.map((student, index) => `<div class="roster-row"><span class="roster-number">${String(index + 1).padStart(2, '0')}</span><div class="roster-student"><b>${escapeHtml(student.name)}</b><small>${student.id} · Kelas ${classId}</small></div><button type="button" class="roster-edit-btn" data-edit-student="${student.id}" title="Edit nama ${escapeHtml(student.name)}" aria-label="Edit nama ${escapeHtml(student.name)}">✎</button><select class="roster-status ${dailyStatuses[student.id] === 'Belum diisi' ? 'unset' : ''}" data-student-id="${student.id}" aria-label="Status ${student.name}"><option value="Belum diisi" ${dailyStatuses[student.id] === 'Belum diisi' ? 'selected' : ''}>Pilih status</option><option value="Hadir" ${dailyStatuses[student.id] === 'Hadir' ? 'selected' : ''}>Hadir</option><option value="Izin" ${dailyStatuses[student.id] === 'Izin' ? 'selected' : ''}>Izin</option><option value="Sakit" ${dailyStatuses[student.id] === 'Sakit' ? 'selected' : ''}>Sakit</option><option value="Alpha" ${dailyStatuses[student.id] === 'Alpha' ? 'selected' : ''}>Alpha</option></select></div>`).join('');
  const allBtn = $('#roster-all-btn');
  if (allBtn) {
    allBtn.textContent = 'All';
    allBtn.classList.toggle('active', showAllStudents);
    allBtn.title = showAllStudents ? 'Tampilkan 6 siswa' : `Tampilkan semua ${students.length} siswa`;
  }
  const count = Object.values(dailyStatuses).filter((status) => status !== 'Belum diisi').length;
  const present = Object.values(dailyStatuses).filter((status) => status === 'Hadir').length;
  $('#mark-all-present').innerHTML = present === students.length ? '× Kosongkan Semua' : '✓ Hadir Semua';
  $('#attendance-counts').textContent = `${count} dari ${students.length} siswa diisi · ${present} hadir · ${students.length - count} belum diisi`;
  renderStudentAttendance();
}
function saveDailyStatuses() {
  const date = $('#attendance-date').value || todayKey();
  classId = $('#attendance-class').value;
  const message = $('#attendance-message');
  const unset = students.filter((student) => dailyStatuses[student.id] === 'Belum diisi');
  if (unset.length) {
    message.textContent = `Masih ada ${unset.length} siswa yang belum diisi. Tekan “Hadir Semua” atau pilih status mereka.`;
    message.classList.add('error');
    return;
  }
  for (const student of students) {
    const existing = studentAttendance.findIndex((record) => record.studentId === student.id && record.date === date);
    const record = { id: existing >= 0 ? studentAttendance[existing].id : `${date}-${student.id}`, studentId: student.id, student: student.name, number: student.id, className: classId, date, status: dailyStatuses[student.id], note: '', createdAt: Date.now() };
    if (existing >= 0) studentAttendance[existing] = record; else studentAttendance.push(record);
  }
  localStorage.setItem(studentAttendanceKey, JSON.stringify(studentAttendance));
  message.textContent = `Absensi ${students.length} siswa untuk ${date} berhasil disimpan.`;
  message.classList.remove('error');
  updateSummary();
  renderStudentAttendance();
  renderRoster();
}
let showAllHistory = false;
function renderStudentAttendance() {
  const body = $('#student-attendance-body');
  if (!body) return;
  const sorted = [...studentAttendance].sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    const numA = (a.number || a.studentId || '').toString();
    const numB = (b.number || b.studentId || '').toString();
    return numA.localeCompare(numB, undefined, { numeric: true });
  });
  const showAllBtn = $('#show-all');
  const footnote = $('.history-footnote');
  if (!sorted.length) {
    body.innerHTML = '<tr><td class="empty-row" colspan="7">Belum ada data absensi tersimpan. Masuk ke menu Absensi untuk mencatat kehadiran siswa.</td></tr>';
    if (showAllBtn) {
      showAllBtn.textContent = 'All';
      showAllBtn.classList.remove('active');
    }
    if (footnote) footnote.textContent = 'Belum ada catatan absensi siswa.';
    return;
  }
  const visible = showAllHistory ? sorted : sorted.slice(0, 4);
  body.innerHTML = visible.map((record) => {
    const match = (record.number || record.studentId || '').match(/\d+$/);
    const absenNo = match ? String(parseInt(match[0], 10)).padStart(2, '0') : '—';
    return `<tr><td><b>${absenNo}</b></td><td>${escapeHtml(record.student)}</td><td>${escapeHtml(record.number || '—')}</td><td>${escapeHtml(record.className)}</td><td>${escapeHtml(record.date)}</td><td><span class="attendance-status-badge ${record.status.toLowerCase()}">${escapeHtml(record.status)}</span></td><td><button type="button" class="delete-lesson" data-delete-attendance="${record.id}" aria-label="Hapus absensi ${escapeHtml(record.student)}">×</button></td></tr>`;
  }).join('');
  if (showAllBtn) {
    showAllBtn.textContent = showAllHistory ? 'Tampilkan 4 Siswa' : 'All';
    showAllBtn.classList.toggle('active', showAllHistory);
  }
  if (footnote) {
    footnote.innerHTML = showAllHistory
      ? `Menampilkan seluruh ${visible.length} catatan absensi siswa <span>•</span> Urut nomor absen`
      : `Menampilkan ${visible.length} dari ${sorted.length} catatan absensi siswa <span>•</span> Tekan All untuk melihat semua`;
  }
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}
function setPage(page) {
  const isLessons = page === 'Pelajaran';
  const isAttendance = page === 'Absensi';
  const isHistory = page === 'Riwayat';
  $('#pelajaran').hidden = !isLessons;
  $('#halaman-absensi').hidden = !isAttendance;
  $('#halaman-riwayat').hidden = !isHistory;
  $('#dashboard-content').hidden = isLessons || isAttendance || isHistory;
  if (isAttendance) renderRoster();
  if (isHistory) renderStudentAttendance();
  document.querySelectorAll('.nav-link').forEach((link) => {
    const active = link.dataset.page === page;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
  if (isLessons) renderManager();
  if (page === 'Absensi' || page === 'Riwayat') document.getElementById(page === 'Absensi' ? 'absensi' : 'riwayat').scrollIntoView({ behavior: 'smooth', block: 'start' });
  else window.scrollTo({ top: 0, behavior: 'smooth' });
}
function updateSummary() {
  const total = students.length;
  const todayRecords = studentAttendance.filter((record) => record.date === todayKey() && record.className === classId);
  const statusByStudent = new Map(todayRecords.map((record) => [record.studentId || record.number, record.status]));
  const counts = { Hadir: 0, Terlambat: 0, Sakit: 0, Izin: 0, Alpha: 0 };
  for (const student of students) {
    const status = statusByStudent.get(student.id);
    if (status && Object.prototype.hasOwnProperty.call(counts, status)) counts[status] += 1;
  }
  const present = counts.Hadir + counts.Terlambat;
  const absent = counts.Sakit + counts.Izin + counts.Alpha;
  const percent = total ? Math.round((present / total) * 100) : 0;
  $('#summary-total').textContent = total.toLocaleString('id-ID');
  $('#summary-present').textContent = present.toLocaleString('id-ID');
  $('#summary-sick-card').textContent = counts.Sakit.toLocaleString('id-ID');
  $('#summary-alpha-card').textContent = counts.Alpha.toLocaleString('id-ID');
  $('#summary-leave-card').textContent = counts.Izin.toLocaleString('id-ID');
  $('#summary-absent').textContent = absent.toLocaleString('id-ID');
  $('#summary-sick').textContent = counts.Sakit.toLocaleString('id-ID');
  $('#summary-leave').textContent = counts.Izin.toLocaleString('id-ID');
  $('#summary-alpha').textContent = counts.Alpha.toLocaleString('id-ID');
  $('#present-percent').textContent = `${percent}%`;
  $('#present-detail').textContent = `${present.toLocaleString('id-ID')} dari ${total.toLocaleString('id-ID')} siswa`;
  $('#present-progress').style.width = `${percent}%`;
}
function animateStatValues() { updateSummary(); }
function save() { localStorage.setItem(key, JSON.stringify(records)); }
function renderAttendance() {
  const record = records.find((item) => item.key === todayKey());
  const status = $('#attendance-status');
  if (!status) return;
  status.textContent = record ? (record.out ? 'Absensi selesai' : 'Sedang hadir') : 'Belum absen';
  status.classList.toggle('done', Boolean(record));
}
const showAllBtn = $('#show-all');
if (showAllBtn) {
  showAllBtn.addEventListener('click', () => {
    showAllHistory = !showAllHistory;
    renderStudentAttendance();
  });
}
function pageFromHash() {
  const hash = window.location.hash.slice(1);
  if (hash === 'pelajaran') return 'Pelajaran';
  if (hash === 'absensi') return 'Absensi';
  if (hash === 'riwayat') return 'Riwayat';
  if (hash === 'profil') return 'Profil';
  return 'Dashboard';
}
document.querySelectorAll('.nav-link').forEach((link) => link.addEventListener('click', (event) => {
  event.preventDefault();
  const targetHash = link.getAttribute('href');
  if (window.location.hash !== targetHash) window.location.hash = targetHash;
  setPage(link.dataset.page);
}));
window.addEventListener('hashchange', () => setPage(pageFromHash()));
$('#attendance-date').value = todayKey();
renderRoster();
$('#attendance-date').addEventListener('change', () => {
  renderRoster();
  updateSummary();
});
$('#attendance-class').addEventListener('change', () => {
  classId = $('#attendance-class').value;
  renderRoster();
  updateSummary();
});
$('#student-roster').addEventListener('change', (event) => {
  const select = event.target.closest('[data-student-id]');
  if (!select) return;
  dailyStatuses[select.dataset.studentId] = select.value;
  select.classList.toggle('unset', select.value === 'Belum diisi');
  const count = Object.values(dailyStatuses).filter((status) => status !== 'Belum diisi').length;
  const present = Object.values(dailyStatuses).filter((status) => status === 'Hadir').length;
  $('#attendance-counts').textContent = `${count} dari ${students.length} siswa diisi · ${present} hadir · ${students.length - count} belum diisi`;
});
$('#mark-all-present').addEventListener('click', () => {
  const allCurrentlyPresent = students.every((student) => dailyStatuses[student.id] === 'Hadir');
  dailyStatuses = Object.fromEntries(students.map((student) => [student.id, allCurrentlyPresent ? 'Belum diisi' : 'Hadir']));
  renderRoster(true);
  $('#attendance-message').textContent = allCurrentlyPresent ? 'Pilihan kehadiran semua siswa sudah dikosongkan.' : `Semua ${students.length} siswa ditandai Hadir. Ubah status siswa yang tidak hadir, lalu tekan Simpan Absensi.`;
  $('#attendance-message').classList.remove('error');
  $('#mark-all-present').innerHTML = allCurrentlyPresent ? '✓ Hadir Semua' : '× Kosongkan Semua';
});
$('#save-class-attendance').addEventListener('click', saveDailyStatuses);
function openEditStudentModal(studentId) {
  const student = students.find((s) => s.id === studentId);
  if (!student) return;
  $('#edit-student-id').value = student.id;
  $('#edit-student-name').value = student.name;
  $('#edit-student-info').textContent = `NIS: ${student.id} · Kelas ${classId}`;
  $('#edit-student-modal').hidden = false;
  setTimeout(() => $('#edit-student-name').focus(), 50);
}
function closeEditStudentModal() {
  $('#edit-student-modal').hidden = true;
  $('#edit-student-form').reset();
}
$('#close-student-modal').addEventListener('click', closeEditStudentModal);
$('#cancel-student-modal').addEventListener('click', closeEditStudentModal);
$('#edit-student-modal').addEventListener('click', (event) => {
  if (event.target === $('#edit-student-modal')) closeEditStudentModal();
});
$('#edit-student-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const studentId = $('#edit-student-id').value;
  const newName = $('#edit-student-name').value.trim();
  if (!newName) return;
  const student = students.find((s) => s.id === studentId);
  if (!student) return;
  const oldName = student.name;
  student.name = newName;
  const rosterIdx = rosterNames.findIndex((name) => name === oldName);
  if (rosterIdx >= 0) {
    rosterNames[rosterIdx] = newName;
  } else {
    const studentIdx = students.findIndex((s) => s.id === studentId);
    if (studentIdx >= 0) rosterNames[studentIdx] = newName;
  }
  localStorage.setItem(classRosterKey, JSON.stringify(rosterNames));
  let attendanceUpdated = false;
  studentAttendance.forEach((record) => {
    if (record.studentId === studentId || record.number === studentId) {
      record.student = newName;
      attendanceUpdated = true;
    }
  });
  if (attendanceUpdated) {
    localStorage.setItem(studentAttendanceKey, JSON.stringify(studentAttendance));
  }
  closeEditStudentModal();
  renderRoster(true);
  $('#attendance-message').textContent = `Nama siswa ${studentId} berhasil diubah menjadi "${newName}".`;
  $('#attendance-message').classList.remove('error');
});
$('#student-roster').addEventListener('click', (event) => {
  const editBtn = event.target.closest('[data-edit-student]');
  if (editBtn) {
    openEditStudentModal(editBtn.dataset.editStudent);
  }
});
function toggleRosterExpansion() {
  showAllStudents = !showAllStudents;
  renderRoster(true);
}
const rosterAllBtn = $('#roster-all-btn');
if (rosterAllBtn) rosterAllBtn.addEventListener('click', toggleRosterExpansion);
$('#student-attendance-body').addEventListener('click', (event) => {
  const button = event.target.closest('[data-delete-attendance]');
  if (!button) return;
  studentAttendance = studentAttendance.filter((record) => record.id !== button.dataset.deleteAttendance);
  localStorage.setItem(studentAttendanceKey, JSON.stringify(studentAttendance));
  renderRoster();
});
$('#weekday-tabs').addEventListener('click', (event) => {
  const tab = event.target.closest('[data-day]');
  if (!tab) return;
  selectedWeekday = Number(tab.dataset.day);
  renderManager();
});
$('#lesson-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = $('#lesson-name').value.trim();
  const start = $('#lesson-start').value;
  const end = $('#lesson-end').value;
  const detail = $('#lesson-detail').value.trim();
  const message = $('#lesson-message');
  if (!name || !start || !end || start >= end) {
    message.textContent = 'Periksa kembali nama dan waktu pelajaran. Waktu selesai harus setelah waktu mulai.';
    message.classList.add('error');
    return;
  }
  const lessons = lessonSchedules[selectedWeekday];
  const overlaps = lessons.some((lesson) => start < lesson.end && end > lesson.start);
  if (overlaps) {
    message.textContent = 'Waktu pelajaran bertabrakan dengan jadwal lain di hari ini.';
    message.classList.add('error');
    return;
  }
  lessons.push({ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, start, end, name, detail, type: 'lesson' });
  persistLessons();
  $('#lesson-form').reset();
  $('#lesson-start').value = '07:00'; $('#lesson-end').value = '09:00';
  message.textContent = `${name} berhasil ditambahkan untuk ${weekdays.find((day) => day.id === selectedWeekday).label}.`;
  message.classList.remove('error');
  renderManager(); renderLessons();
});
$('#manager-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-delete]');
  if (!button) return;
  lessonSchedules[selectedWeekday] = lessonSchedules[selectedWeekday].filter((lesson) => lesson.id !== button.dataset.delete);
  persistLessons(); renderManager(); renderLessons();
});
window.addEventListener('storage', (event) => {
  if (event.key !== lessonStorageKey) return;
  try { lessonSchedules = JSON.parse(event.newValue || '{}'); } catch { lessonSchedules = {}; }
  for (const day of weekdays) if (!Array.isArray(lessonSchedules[day.id])) lessonSchedules[day.id] = [];
  renderManager(); renderLessons();
});
animateStatValues();
renderManager();
function startLiveClock() {
  updateClockDigits();
  window.setTimeout(startLiveClock, 250);
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    updateClockDigits();
    renderClock();
  }
});
startLiveClock();
setInterval(() => renderLessons(), 60000);
renderAttendance(); renderStudentAttendance();
setPage(pageFromHash());
