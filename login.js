document.addEventListener("DOMContentLoaded", () => {
  // kalau sudah login, langsung lempar sesuai role
  const session = localStorage.getItem("schc_session");
  const role = localStorage.getItem("schc_role");
  if (session) {
    window.location.href = (role === "admin") ? "admin-home.html" : "home.html";
    return;
  }

  const form = document.getElementById("loginForm");
  const forgot = document.getElementById("forgotLink");

  forgot?.addEventListener("click", (e) => {
    e.preventDefault();
    alert("Forgot password diklik (hubungkan ke halaman reset password).");
  });

  // helper ambil users (object by email)
  function getUsers() {
    try { return JSON.parse(localStorage.getItem("schc_users") || "{}"); }
    catch { return {}; }
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const pass  = document.getElementById("loginPass").value;

    if (!email || !pass) {
      alert("Email dan Password wajib diisi.");
      return;
    }

    // ===== ADMIN LOGIN (demo) =====
    if (email === "admin@schc.id" && pass === "admin123") {
      localStorage.setItem("schc_session", "1");
      localStorage.setItem("schc_session_email", email);
      localStorage.setItem("schc_role", "admin");
      window.location.href = "admin-home.html";
      return;
    }

    // ===== USER LOGIN (dari register) =====
    const users = getUsers();
    const user = users[email];

    if (!user) {
      alert("Akun tidak ditemukan. Silakan registrasi dulu.");
      window.location.href = "register.html";
      return;
    }

    if (user.password !== pass) {
      alert("Email atau Password salah.");
      return;
    }

    localStorage.setItem("schc_session", "1");
    localStorage.setItem("schc_session_email", email);
    localStorage.setItem("schc_role", "user");

    window.location.href = "home.html";
  });
});