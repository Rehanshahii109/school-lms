
document.addEventListener('DOMContentLoaded', () => {
  const user = LMS.requireAuth();
  const users = LMS.storage.get(LMS.LS_KEYS.USERS, []);
  const courses = LMS.storage.get(LMS.LS_KEYS.COURSES, []);
  const attendance = LMS.storage.get(LMS.LS_KEYS.ATTENDANCE, []);

  document.getElementById('attDate').textContent = LMS.nowISODate();

  // Student self check-in to all enrolled courses for today
  const markBtn = document.getElementById('markPresent');
  const msg = document.getElementById('markMsg');
  const studentCard = document.getElementById('studentMarkCard');
  if (user.role !== 'student') {
    studentCard.style.display = 'none';
  } else {
    markBtn.addEventListener('click', () => {
      const myCourses = courses.filter(c => c.students.includes(user.id));
      const list = LMS.storage.get(LMS.LS_KEYS.ATTENDANCE, []);
      myCourses.forEach(c => {
        const exists = list.find(r => r.date === LMS.nowISODate() && r.courseId === c.id && r.studentId === user.id);
        if (!exists) list.push({ date: LMS.nowISODate(), courseId: c.id, studentId: user.id, status: 'present' });
      });
      LMS.storage.set(LMS.LS_KEYS.ATTENDANCE, list);
      msg.textContent = 'Marked present for all your courses today.';
      render();
    });
  }

  function render() {
    const tbody = document.querySelector('#attendanceTable tbody');
    tbody.innerHTML = '';
    const data = LMS.storage.get(LMS.LS_KEYS.ATTENDANCE, [])
      .filter(r => user.role === 'teacher' ? true : r.studentId === user.id)
      .sort((a,b)=> b.date.localeCompare(a.date));
    data.forEach(r => {
      const course = courses.find(c => c.id === r.courseId);
      const student = users.find(u => u.id === r.studentId);
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${r.date}</td>
        <td>${course?.code ?? '—'}</td>
        <td>${student?.name ?? '—'}</td>
        <td class="${r.status === 'present' ? 'text-success' : 'text-danger'}">${r.status}</td>`;
      tbody.appendChild(tr);
    });
  }

  render();
});
