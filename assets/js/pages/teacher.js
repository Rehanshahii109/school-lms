
document.addEventListener('DOMContentLoaded', () => {
  const user = LMS.requireAuth();
  if (user.role !== 'teacher') {
    // Simple guard
    document.body.innerHTML = '<main class="container py-5"><div class="alert">Only teachers can access this page.</div></main>';
    return;
  }
  const allCourses = LMS.storage.get(LMS.LS_KEYS.COURSES, []);
  const myCourses = allCourses.filter(c => c.teacherId === user.id);

  const wrap = document.getElementById('teacherCourses');
  myCourses.forEach(c => {
    const div = document.createElement('div');
    div.className = 'd-flex justify-content-between align-items-center p-2 rounded border border-opacity-25';
    div.innerHTML = `<div><strong>${c.code}</strong> — ${c.title} <span class="text-white-50">(${c.students.length} students)</span></div>
                     <a href="grades.html" class="btn btn-sm btn-outline-light">Manage Grades</a>`;
    wrap.appendChild(div);
  });
  if (!myCourses.length) wrap.innerHTML = '<div class="empty-state">No courses yet.</div>';

  // Create assignment
  const form = document.getElementById('createAssignment');
  const select = form.courseId;
  myCourses.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.code} — ${c.title}`;
    select.appendChild(opt);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const courseId = Number(form.courseId.value);
    const title = form.title.value.trim();
    const due = form.due.value;
    if (!courseId || !title || !due) return;

    const assignments = LMS.storage.get(LMS.LS_KEYS.ASSIGNMENTS, []);
    const nextId = Math.max(0, ...assignments.map(a => a.id)) + 1;
    const course = allCourses.find(c => c.id === courseId);
    const submissions = course.students.map(sid => ({ studentId: sid, url: '', submittedAt: null }));
    assignments.push({ id: nextId, courseId, title, due, submissions });
    LMS.storage.set(LMS.LS_KEYS.ASSIGNMENTS, assignments);

    // create blank grades
    const grades = LMS.storage.get(LMS.LS_KEYS.GRADES, []);
    course.students.forEach(sid => grades.push({ studentId: sid, courseId, assignmentId: nextId, score: null, outOf: 100 }));
    LMS.storage.set(LMS.LS_KEYS.GRADES, grades);

    form.reset();
    alert('Assignment created!');
  });
});
