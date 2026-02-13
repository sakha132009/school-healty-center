document.addEventListener("DOMContentLoaded", () => {
  // kalau sudah login, langsung lempar sesuai role
  const session = localStorage.getItem("schc_session");
  const role = localStorage.getItem("schc_role");
  if (session) {
    window.location.href = (role === "admin") ? "admin-home.html" : "home.html";
    return;
  }

  const form = document.getElementById("registerForm");

  function getUsers() {
    try { return JSON.parse(localStorage.getItem("schc_users") || "{}"); }
    catch { return {}; }
  }
  function setUsers(users) {
    localStorage.setItem("schc_users", JSON.stringify(users));
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();

    const name  = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const p1    = document.getElementById("regPass").value;
    const p2    = document.getElementById("regPass2").value;

    if (!name || !email || !p1 || !p2) {
      alert("Semua field wajib diisi.");
      return;
    }
    if (p1.length < 6) {
      alert("Password minimal 6 karakter.");
      return;
    }
    if (p1 !== p2) {
      alert("Password tidak sama. Silakan cek lagi.");
      return;
    }

    // simpan user
    const users = getUsers();
    if (users[email]) {
      alert("Email sudah terdaftar. Silakan login.");
      window.location.href = "login.html";
      return;
    }

    users[email] = { name, email, password: p1, role: "user" };
    setUsers(users);

    alert("Registrasi berhasil! Silakan login.");
    window.location.href = "login.html";
  });
});