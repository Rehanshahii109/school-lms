
document.addEventListener('DOMContentLoaded', () => {
  const user = LMS.requireAuth();
  const root = document.getElementById('assignmentList');
  const empty = document.getElementById('emptyAssignments');
  const courses = LMS.storage.get(LMS.LS_KEYS.COURSES, []);
  const userCourses = user.role === 'teacher'
    ? courses.filter(c => c.teacherId === user.id)
    : courses.filter(c => c.students.includes(user.id));
  const assignments = LMS.storage.get(LMS.LS_KEYS.ASSIGNMENTS, [])
    .filter(a => userCourses.some(c => c.id === a.courseId))
    .sort((a,b)=> a.due.localeCompare(b.due));

  function render() {
    root.innerHTML = '';
    assignments.forEach(a => {
      const course = courses.find(c => c.id === a.courseId);
      const sub = a.submissions.find(s => s.studentId === user.id);
      const submitted = !!(sub && sub.submittedAt);

      const div = document.createElement('div');
      div.className = 'card p-3';
      div.innerHTML = `
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <div class="h6 mb-0">${a.title} <span class="badge brand ms-2">${course?.code ?? ''}</span></div>
            <div class="small text-white-50">Due: ${a.due}</div>
          </div>
          <div>
            ${user.role === 'student' ? `
              <button class="btn btn-sm ${submitted ? 'btn-outline-light' : 'btn-brand'} submit-btn" data-id="${a.id}">
                ${submitted ? 'Submitted' : 'Submit'}
              </button>
            ` : ''}
            ${user.role === 'teacher' ? `
              <button class="btn btn-sm btn-outline-light grade-btn" data-id="${a.id}"><i class="bi bi-pencil"></i> Grade</button>
            ` : ''}
          </div>
        </div>
      `;
      root.appendChild(div);
    });
    empty.hidden = assignments.length !== 0;

    // Bind student submit
    root.querySelectorAll('.submit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        const list = LMS.storage.get(LMS.LS_KEYS.ASSIGNMENTS, []);
        const a = list.find(x => x.id === id);
        const s = a.submissions.find(x => x.studentId === user.id);
        if (s.submittedAt) {
          alert('Already submitted.');
          return;
        }
        s.submittedAt = new Date().toISOString();
        LMS.storage.set(LMS.LS_KEYS.ASSIGNMENTS, list);
        btn.textContent = 'Submitted';
        btn.classList.remove('btn-brand');
        btn.classList.add('btn-outline-light');
      });
    });

    // Bind teacher grade shortcut
    root.querySelectorAll('.grade-btn').forEach(btn => {
      btn.addEventListener('click', () => { window.location.href = 'grades.html'; });
    });
  }

  render();
});
