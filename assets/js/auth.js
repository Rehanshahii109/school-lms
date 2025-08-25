// auth.js
// Check if user is logged in
function checkAuth(allowedRole) {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) {
    window.location.href = "index.html"; // not logged in
    return;
  }

  // If a page requires a specific role
  if (allowedRole && user.role !== allowedRole) {
    alert("Access denied! You are not authorized.");
    window.location.href = "index.html";
  }
}

// Logout function
function logout() {
  localStorage.removeItem("user");
  window.location.href = "index.html";
}
