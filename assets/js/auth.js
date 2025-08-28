// Ensure user is logged in and has correct role
function checkAuth(allowedRole = null) {
  const user = LMS.getUser();
  if (!user) {
    window.location.href = "index.html"; // not logged in
    return;
  }

  if (allowedRole && user.role !== allowedRole) {
    alert("Access denied! You are not authorized.");
    window.location.href = "index.html";
  }
}
