
document.addEventListener('DOMContentLoaded', () => {
  const user = LMS.requireAuth();
  const users = LMS.storage.get(LMS.LS_KEYS.USERS, []);
  const allCourses = LMS.storage.get(LMS.LS_KEYS.COURSES, []);
  const myCourses = user.role === 'teacher' ? allCourses.filter(c => c.teacherId === user.id) : allCourses;
  const assignments = LMS.storage.get(LMS.LS_KEYS.ASSIGNMENTS, []).filter(a => myCourses.some(c => c.id === a.courseId));

  const courseSelect = document.getElementById('gradeCourseFilter');
  const assignmentSelect = document.getElementById('gradeAssignmentFilter');
  const tableBody = document.querySelector('#gradesTable tbody');
  const exportBtn = document.getElementById('exportGrades');

  // Populate filters
  const courseOpts = user.role === 'teacher' ? myCourses : allCourses.filter(c => c.students.includes(user.id));
  courseOpts.forEach(c => courseSelect.append(new Option(`${c.code} — ${c.title}`, c.id)));
  function fillAssignments(courseId) {
    assignmentSelect.innerHTML = '';
    assignments.filter(a => !courseId || a.courseId == courseId)
      .forEach(a => assignmentSelect.append(new Option(a.title, a.id)));
  }
  fillAssignments(courseSelect.value);
  courseSelect.addEventListener('change', () => fillAssignments(courseSelect.value));

  function render() {
    tableBody.innerHTML = '';
    const grades = LMS.storage.get(LMS.LS_KEYS.GRADES, []);
    const courseId = Number(courseSelect.value);
    const assignmentId = Number(assignmentSelect.value);
    const rows = grades.filter(g => (!courseId || g.courseId === courseId) && (!assignmentId || g.assignmentId === assignmentId));

    rows.forEach(g => {
      const student = users.find(u => u.id === g.studentId);
      const course = allCourses.find(c => c.id === g.courseId);
      const assignment = assignments.find(a => a.id === g.assignmentId) || { title: '—' };

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${student?.name ?? '—'}</td>
        <td>${course?.code ?? '—'}</td>
        <td>${assignment.title}</td>
        <td>${g.score == null ? '—' : g.score}</td>
        <td>${g.outOf}</td>
        <td>
          ${user.role === 'teacher' ? `<button class="btn btn-sm btn-outline-light edit-btn" data-sid="${g.studentId}" data-aid="${g.assignmentId}">Enter</button>` : ''}
        </td>`;
      tableBody.appendChild(tr);
    });

    // Bind grade edit
    if (user.role === 'teacher') {
      document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const sid = Number(btn.dataset.sid);
          const aid = Number(btn.dataset.aid);
          const grades = LMS.storage.get(LMS.LS_KEYS.GRADES, []);
          const record = grades.find(r => r.studentId === sid && r.assignmentId === aid);
          const score = prompt('Enter score (0-100):', record.score ?? '');
          if (score === null) return;
          const n = Number(score);
          if (isNaN(n) || n < 0 || n > record.outOf) return alert('Invalid score.');
          record.score = n;
          LMS.storage.set(LMS.LS_KEYS.GRADES, grades);
          render();
        });
      });
    }
  }

  assignmentSelect.addEventListener('change', render);
  courseSelect.addEventListener('change', () => {
    fillAssignments(courseSelect.value);
    render();
  });
  render();

  // Export CSV
  exportBtn.addEventListener('click', () => {
    const grades = LMS.storage.get(LMS.LS_KEYS.GRADES, []);
    const courseId = Number(courseSelect.value);
    const assignmentId = Number(assignmentSelect.value);
    const rows = grades.filter(g => (!courseId || g.courseId === courseId) && (!assignmentId || g.assignmentId === assignmentId));

    const header = ['Student','Course','Assignment','Score','OutOf'];
    const data = rows.map(g => {
      const student = users.find(u => u.id === g.studentId)?.name ?? '';
      const course = allCourses.find(c => c.id === g.courseId)?.code ?? '';
      const assignment = assignments.find(a => a.id === g.assignmentId)?.title ?? '';
      return [student, course, assignment, g.score ?? '', g.outOf];
    });
    const csv = [header, ...data].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grades.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
});
