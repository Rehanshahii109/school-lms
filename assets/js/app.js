
/* LocalStorage keys */
const LS_KEYS = {
  USERS: 'lms_users',
  USER: 'lms_user',
  COURSES: 'lms_courses',
  ASSIGNMENTS: 'lms_assignments',
  GRADES: 'lms_grades',
  ATTENDANCE: 'lms_attendance'
};

/* Seed data if absent */
(function seed() {
  if (!localStorage.getItem(LS_KEYS.USERS)) {
    const users = [
      { id: 1, name: 'Ali Student', email: 'student@example.com', password: '123456', role: 'student' },
      { id: 2, name: 'Sara Teacher', email: 'teacher@example.com', password: '123456', role: 'teacher' }
    ];
    localStorage.setItem(LS_KEYS.USERS, JSON.stringify(users));
  }

  if (!localStorage.getItem(LS_KEYS.COURSES)) {
    const courses = [
      { id: 101, code: 'ENG101', title: 'English Composition', teacherId: 2, students: [1] },
      { id: 102, code: 'CS201', title: 'Intro to Web Dev', teacherId: 2, students: [1] },
    ];
    localStorage.setItem(LS_KEYS.COURSES, JSON.stringify(courses));
  }

  if (!localStorage.getItem(LS_KEYS.ASSIGNMENTS)) {
    const assignments = [
      { id: 5001, courseId: 101, title: 'Essay 1', due: '2025-09-05', submissions: [{ studentId: 1, url: '', submittedAt: null }] },
      { id: 5002, courseId: 102, title: 'Build a Landing Page', due: '2025-09-12', submissions: [{ studentId: 1, url: '', submittedAt: null }] },
    ];
    localStorage.setItem(LS_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
  }

  if (!localStorage.getItem(LS_KEYS.GRADES)) {
    const grades = [
      { studentId: 1, courseId: 101, assignmentId: 5001, score: null, outOf: 100 },
      { studentId: 1, courseId: 102, assignmentId: 5002, score: null, outOf: 100 }
    ];
    localStorage.setItem(LS_KEYS.GRADES, JSON.stringify(grades));
  }

  if (!localStorage.getItem(LS_KEYS.ATTENDANCE)) {
    const attendance = []; // {date:'YYYY-MM-DD', courseId, studentId, status:'present'|'absent'}
    localStorage.setItem(LS_KEYS.ATTENDANCE, JSON.stringify(attendance));
  }
})();

/* Helpers */
const storage = {
  get(key, fallback = null) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
};

function nowISODate() {
  return new Date().toISOString().slice(0,10);
}

function getUser() { return storage.get(LS_KEYS.USER, null); }

function requireAuth() {
  const user = getUser();
  if (!user) {
    window.location.href = 'index.html?reason=auth';
  }
  return user;
}

function logout() {
  localStorage.removeItem(LS_KEYS.USER);
  window.location.href = 'index.html';
}

function userNameShort(name) {
  return name.split(' ').map(s=>s[0]).join('').slice(0,2).toUpperCase();
}

function $(sel, root=document){ return root.querySelector(sel); }
function $all(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }

/* Navbar active link */
document.addEventListener('DOMContentLoaded', () => {
  const user = getUser();
  const nameEls = document.querySelectorAll('[data-user-name]');
  nameEls.forEach(el => { if (user) el.textContent = user.name; });

  const initials = document.querySelectorAll('[data-user-initials]');
  initials.forEach(el => { if (user) el.textContent = userNameShort(user.name); });

  const roleEls = document.querySelectorAll('[data-user-role]');
  roleEls.forEach(el => { if (user) el.textContent = user.role; });

  const path = location.pathname.split('/').pop();
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && href.includes(path)) link.classList.add('active');
  });
});

window.LMS = { LS_KEYS, storage, requireAuth, getUser, logout, nowISODate };
