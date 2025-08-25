
document.addEventListener('DOMContentLoaded', () => {
  const user = LMS.requireAuth();
  const grid = document.getElementById('courseGrid');
  const empty = document.getElementById('emptyCourses');
  const search = document.getElementById('courseSearch');

  const users = LMS.storage.get(LMS.LS_KEYS.USERS, []);
  const courses = LMS.storage.get(LMS.LS_KEYS.COURSES, []);

  function render(list) {
    grid.innerHTML = '';
    list.forEach(c => {
      const teacher = users.find(u => u.id === c.teacherId);
      const enrolled = c.students.includes(user.id);
      const col = document.createElement('div');
      col.className = 'col-sm-6 col-lg-4';
      col.innerHTML = `
        <div class="card p-3 h-100 d-flex">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge brand">${c.code}</span>
            <span class="small text-white-50"><i class="bi bi-people"></i> ${c.students.length}</span>
          </div>
          <h3 class="h5">${c.title}</h3>
          <div class="text-white-50 small mb-3">Teacher: ${teacher?.name ?? '—'}</div>
          <div class="mt-auto d-flex gap-2">
            <button class="btn btn-sm ${enrolled ? 'btn-outline-light' : 'btn-brand'} enroll-btn" data-id="${c.id}">
              ${enrolled ? 'Unenroll' : 'Enroll'}
            </button>
            <a class="btn btn-sm btn-outline-light" href="assignments.html">View Assignments</a>
          </div>
        </div>`;
      grid.appendChild(col);
    });
    empty.hidden = list.length !== 0;
    bindEnroll();
  }

  function bindEnroll() {
    grid.querySelectorAll('.enroll-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const cid = Number(btn.dataset.id);
        const courses = LMS.storage.get(LMS.LS_KEYS.COURSES, []);
        const course = courses.find(c => c.id === cid);
        if (!course) return;
        const idx = course.students.indexOf(user.id);
        if (idx >= 0) course.students.splice(idx,1); else course.students.push(user.id);
        LMS.storage.set(LMS.LS_KEYS.COURSES, courses);
        render(LMS.storage.get(LMS.LS_KEYS.COURSES, [])
          .filter(c => c.title.toLowerCase().includes(search.value.toLowerCase())
                    || c.code.toLowerCase().includes(search.value.toLowerCase())));
      });
    });
  }

  search.addEventListener('input', () => {
    const q = search.value.toLowerCase();
    render(courses.filter(c => c.title.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)));
  });

  render(courses);
});
