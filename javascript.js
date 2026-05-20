/* ══════════════════════════════════════════════
   script.js — Student Management Dashboard
   ══════════════════════════════════════════════ */

/* ══════════════════════════════════════════════
   STUDENT CONSTRUCTOR FUNCTION
   ══════════════════════════════════════════════ */
function Student(name, age, course, grade, email) {
  this.id       = 'STU-' + Date.now().toString(36).toUpperCase();
  this.name     = name.trim();
  this.age      = parseInt(age);
  this.course   = course;
  this.grade    = grade;
  this.email    = email.trim();
  this.avatar   = name.trim().charAt(0).toUpperCase();
  this.enrolled = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
}

/* ── Object Method: introduce() ── */
Student.prototype.introduce = function () {
  return (
    `Hi! I'm ${this.name}, ${this.age} years old.\n` +
    `I'm enrolled in ${this.course} with a grade of ${this.grade}.\n` +
    `You can reach me at ${this.email}.`
  );
};

/* ── Object Method: courseDetails() ── */
Student.prototype.courseDetails = function () {
  const details = {
    'Computer Science':        'Covers algorithms, data structures, OS, and software engineering.',
    'Data Science':            'Focuses on statistics, Python, ML, and big-data analysis.',
    'Web Development':         'HTML, CSS, JS, React, Node.js – full-stack curriculum.',
    'Artificial Intelligence': 'Machine learning, neural networks, NLP, and robotics.',
    'Cybersecurity':           'Network defense, ethical hacking, cryptography, and SIEM.',
    'Business Administration': 'Management, finance, marketing, and entrepreneurship.',
    'Digital Marketing':       'SEO, social media, analytics, and content strategy.',
    'Graphic Design':          'Adobe CC, typography, brand identity, and UI/UX design.',
  };
  return details[this.course] || 'Course details unavailable.';
};

/* ══════════════════════════════════════════════
   DATA STORE
   ══════════════════════════════════════════════ */
let students = [];

/* Color palette — cycles per student index */
const COLORS = [
  ['#4fffb0', '#000'],
  ['#ffd166', '#000'],
  ['#ff6b6b', '#fff'],
  ['#8b5cf6', '#fff'],
  ['#38bdf8', '#000'],
  ['#fb923c', '#000'],
];

function colorFor(index) {
  return COLORS[index % COLORS.length];
}

/* ══════════════════════════════════════════════
   ADD STUDENT
   ══════════════════════════════════════════════ */
function addStudent() {
  const name   = document.getElementById('inName').value;
  const age    = document.getElementById('inAge').value;
  const grade  = document.getElementById('inGrade').value;
  const course = document.getElementById('inCourse').value;
  const email  = document.getElementById('inEmail').value;

  /* Validation */
  if (!name || !age || !grade || !course || !email) {
    showToast('⚠️  Please fill in all fields.', true);
    return;
  }
  if (isNaN(age) || age < 10 || age > 60) {
    showToast('⚠️  Age must be between 10 and 60.', true);
    return;
  }

  /* Create Student object using constructor */
  const student = new Student(name, age, course, grade, email);
  students.unshift(student);   // newest first

  renderStudents();
  updateStats();
  clearForm();
  showToast(`✅  ${student.name} enrolled successfully!`);
}

/* ══════════════════════════════════════════════
   RENDER STUDENT CARDS (DOM Manipulation)
   ══════════════════════════════════════════════ */
function renderStudents() {
  const query = document.getElementById('searchBox').value.toLowerCase();
  const grid  = document.getElementById('studentGrid');

  /* Filter by search query */
  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(query)   ||
    s.course.toLowerCase().includes(query) ||
    s.id.toLowerCase().includes(query)
  );

  /* Empty state */
  if (!filtered.length) {
    const icon = students.length ? '🔍' : '📋';
    const msg  = students.length
      ? 'No students match your search.'
      : 'No students yet. Fill the form to enroll your first student!';
    grid.innerHTML = `
      <div class="empty">
        <div class="empty-icon">${icon}</div>
        <p>${msg}</p>
      </div>`;
    return;
  }

  /* Build cards */
  grid.innerHTML = filtered.map(s => {
    const realIndex    = students.indexOf(s);
    const [bg, fg]     = colorFor(realIndex);
    const shortCourse  = s.course.length > 16 ? s.course.slice(0, 14) + '…' : s.course;

    return `
      <div class="s-card">
        <div class="s-card-strip"
             style="background: linear-gradient(90deg, ${bg}, transparent)">
        </div>
        <div class="s-avatar"
             style="background: ${bg}20; color: ${bg}">
          ${s.avatar}
        </div>
        <div class="s-name">${s.name}</div>
        <div class="s-id">${s.id}</div>
        <div class="s-meta">
          <div class="s-row">
            <span class="k">Age</span>
            <span class="v">${s.age} yrs</span>
          </div>
          <div class="s-row">
            <span class="k">Course</span>
            <span class="v" title="${s.course}">${shortCourse}</span>
          </div>
          <div class="s-row">
            <span class="k">Grade</span>
            <span class="v" style="color: ${bg}">${s.grade}</span>
          </div>
          <div class="s-row">
            <span class="k">Since</span>
            <span class="v">${s.enrolled}</span>
          </div>
        </div>
        <div class="s-actions">
          <button class="s-btn info"   onclick="openModal('${s.id}')">ℹ Info</button>
          <button class="s-btn remove" onclick="removeStudent('${s.id}')">✕ Remove</button>
        </div>
      </div>`;
  }).join('');
}

/* ══════════════════════════════════════════════
   REMOVE / CLEAR
   ══════════════════════════════════════════════ */
function removeStudent(id) {
  const student = students.find(s => s.id === id);
  students = students.filter(s => s.id !== id);
  renderStudents();
  updateStats();
  if (student) showToast(`🗑  ${student.name} removed.`);
}

function clearAll() {
  if (!students.length) {
    showToast('No records to clear.');
    return;
  }
  students = [];
  renderStudents();
  updateStats();
  showToast('🗑  All records cleared.');
}

/* ══════════════════════════════════════════════
   MODAL — Student Info
   ══════════════════════════════════════════════ */
function openModal(id) {
  const s = students.find(x => x.id === id);
  if (!s) return;

  document.getElementById('mName').textContent   = s.name;
  document.getElementById('mId').textContent     = s.id;
  document.getElementById('mAge').textContent    = s.age + ' years old';
  document.getElementById('mCourse').textContent = s.course;
  document.getElementById('mGrade').textContent  = s.grade;
  document.getElementById('mEmail').textContent  = s.email;
  document.getElementById('mDate').textContent   = s.enrolled;

  /* Call object method to generate introduction */
  document.getElementById('mIntro').textContent  = s.introduce();

  document.getElementById('modalBackdrop').classList.add('open');
}

function closeModal(event) {
  const backdrop = document.getElementById('modalBackdrop');
  /* Close only when clicking outside the modal box */
  if (!event || event.target === backdrop) {
    backdrop.classList.remove('open');
  }
}

/* ══════════════════════════════════════════════
   STATS UPDATE
   ══════════════════════════════════════════════ */
function updateStats() {
  /* Total students */
  document.getElementById('statTotal').textContent = students.length;

  /* Unique courses */
  const uniqueCourses = new Set(students.map(s => s.course));
  document.getElementById('statCourses').textContent = uniqueCourses.size || 0;

  /* Average age */
  const avgAge = students.length
    ? Math.round(students.reduce((sum, s) => sum + s.age, 0) / students.length)
    : '—';
  document.getElementById('statAvgAge').textContent = avgAge;

  /* Latest enrolled (first name only) */
  document.getElementById('statNewest').textContent = students.length
    ? students[0].name.split(' ')[0]
    : '—';
}

/* ══════════════════════════════════════════════
   HELPER — Clear Form
   ══════════════════════════════════════════════ */
function clearForm() {
  ['inName', 'inAge', 'inEmail'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('inGrade').value  = '';
  document.getElementById('inCourse').value = '';
}

/* ══════════════════════════════════════════════
   HELPER — Toast Notification
   ══════════════════════════════════════════════ */
function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  toast.textContent        = message;
  toast.style.borderColor  = isError ? 'var(--accent2)' : 'var(--accent)';
  toast.style.color        = isError ? 'var(--accent2)' : 'var(--accent)';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

/* ══════════════════════════════════════════════
   setInterval #1 — LIVE DIGITAL CLOCK
   Updates every second via setInterval()
   ══════════════════════════════════════════════ */
setInterval(function () {
  const now  = new Date();
  const pad  = n => String(n).padStart(2, '0');
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  document.getElementById('clock').textContent = time;
}, 1000);

/* ══════════════════════════════════════════════
   setInterval #2 — STUDY SESSION TIMER
   Start / Pause / Reset controlled by user
   ══════════════════════════════════════════════ */
let timerSeconds = 0;
let timerRunning = false;
let timerInterval = null;

function toggleTimer() {
  const btn = document.getElementById('timerStartBtn');

  if (timerRunning) {
    /* Pause */
    clearInterval(timerInterval);
    timerRunning       = false;
    btn.textContent    = '▶ Start';
    btn.classList.remove('active');
  } else {
    /* Start */
    timerRunning    = true;
    btn.textContent = '⏸ Pause';
    btn.classList.add('active');

    timerInterval = setInterval(function () {
      timerSeconds++;
      const minutes = Math.floor(timerSeconds / 60);
      const seconds = timerSeconds % 60;
      const pad     = n => String(n).padStart(2, '0');
      const display = `${pad(minutes)}:${pad(seconds)}`;

      /* Update both header widget and big timer in panel */
      document.getElementById('studyTimer').textContent = display;
      document.getElementById('bigTimer').textContent   = display;
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  timerRunning   = false;
  timerSeconds   = 0;

  const btn = document.getElementById('timerStartBtn');
  btn.textContent = '▶ Start';
  btn.classList.remove('active');

  document.getElementById('studyTimer').textContent = '00:00';
  document.getElementById('bigTimer').textContent   = '00:00';
}

/* ══════════════════════════════════════════════
   setInterval #3 — AUTO COUNTER
   Simulates a live "active sessions" counter
   that fluctuates every 2 seconds
   ══════════════════════════════════════════════ */
let counterValue = 0;

setInterval(function () {
  const delta  = Math.floor(Math.random() * 5) - 2;   // -2 to +2
  counterValue = Math.max(0, counterValue + delta);
  document.getElementById('autoCounter').textContent = counterValue;
}, 2000);

/* ══════════════════════════════════════════════
   INITIALISE
   ══════════════════════════════════════════════ */
updateStats();