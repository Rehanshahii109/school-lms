/* ---------- constants ---------- */
const LS_KEYS = {
  USERS: "lms_users",
  USER: "lms_user",
  COURSES: "lms_courses",
  ASSIGNMENTS: "lms_assignments",
  GRADES: "lms_grades",
  ATTENDANCE: "lms_attendance",
};

/* ---------- storage helpers ---------- */
const storage = {
  get: (key, fallback = null) => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
  remove: (key) => localStorage.removeItem(key),
};

/* ---------- auth session ---------- */
function getUser() {
  return storage.get(LS_KEYS.USER, null);
}
function setUser(user) {
  storage.set(LS_KEYS.USER, user);
}
function logout() {
  storage.remove(LS_KEYS.USER);
  window.location.href = "index.html";
}

/* ---------- small utils ---------- */
function userNameShort(name) {
  return name
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
function $(sel, root = document) {
  return root.querySelector(sel);
}
function $all(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}
function nowISODate() {
  return new Date().toISOString().slice(0, 10);
}

/* ---------- navbar setup ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const user = getUser();

  $all("[data-user-name]").forEach((el) => {
    if (user) el.textContent = user.name;
  });

  $all("[data-user-initials]").forEach((el) => {
    if (user) el.textContent = userNameShort(user.name);
  });

  $all("[data-user-role]").forEach((el) => {
    if (user) el.textContent = user.role;
  });

  const path = location.pathname.split("/").pop();
  $all(".nav-link").forEach((link) => {
    if (link.getAttribute("href")?.includes(path)) {
      link.classList.add("active");
    }
  });
});

/* ---------- expose globally ---------- */
window.LMS = {
  LS_KEYS,
  storage,
  getUser,
  setUser,
  logout,
  nowISODate,
};
