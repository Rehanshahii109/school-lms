
document.addEventListener('DOMContentLoaded', () => {
  const user = LMS.requireAuth();
  const courses = LMS.storage.get(LMS.LS_KEYS.COURSES, []).filter(c => c.students.includes(user.id));
  const assignments = LMS.storage.get(LMS.LS_KEYS.ASSIGNMENTS, []).filter(a => courses.some(c => c.id === a.courseId));
  const grades = LMS.storage.get(LMS.LS_KEYS.GRADES, []).filter(g => g.studentId === user.id);

  // Stats
  document.getElementById('statCourses').textContent = courses.length;
  const pending = assignments.filter(a => {
    const sub = a.submissions.find(s => s.studentId === user.id);
    return !(sub && sub.submittedAt);
  }).length;
  document.getElementById('statAssignments').textContent = pending;
  const scored = grades.filter(g => g.score != null);
  const avg = scored.length ? Math.round(scored.reduce((s,g)=> s+g.score,0) / scored.length) : '—';
  document.getElementById('statAvg').textContent = avg;

  // Courses list
  const list = document.getElementById('studentCourses');
  courses.forEach(c => {
    const div = document.createElement('div');
    div.className = 'd-flex justify-content-between align-items-center p-2 rounded border border-opacity-25';
    div.innerHTML = `<div><strong>${c.code}</strong> — ${c.title}</div>
                     <a href="assignments.html" class="btn btn-sm btn-outline-light">View Assignments</a>`;
    list.appendChild(div);
  });
  if (!courses.length) list.innerHTML = '<div class="empty-state">No enrolled courses.</div>';

  // Upcoming assignments
  const ua = assignments.sort((a,b)=> a.due.localeCompare(b.due)).slice(0,5);
  const aList = document.getElementById('studentAssignments');
  ua.forEach(a => {
    const course = courses.find(c => c.id === a.courseId);
    const sub = a.submissions.find(s => s.studentId === user.id);
    const status = sub?.submittedAt ? `Submitted on ${sub.submittedAt.slice(0,10)}` : `Due ${a.due}`;
    const div = document.createElement('div');
    div.className = 'd-flex justify-content-between align-items-center p-2 rounded border border-opacity-25';
    div.innerHTML = `<div><strong>${a.title}</strong> • <span class="text-white-50">${course?.code ?? ''}</span><div class="small text-white-50">${status}</div></div>
                     <a href="assignments.html" class="btn btn-sm btn-outline-light">Open</a>`;
    aList.appendChild(div);
  });
  if (!ua.length) aList.innerHTML = '<div class="empty-state">No upcoming assignments.</div>';
});
