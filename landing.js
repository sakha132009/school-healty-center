document.addEventListener("DOMContentLoaded", () => {
  // Typewriter judul
  const title = document.querySelector(".welcome-title");
  if (title) {
    const text = title.textContent;
    title.textContent = "";
    let i = 0;

    function typeWriter() {
      if (i < text.length) {
        title.textContent += text.charAt(i);
        i++;
        setTimeout(typeWriter, 80);
      }
    }
    typeWriter();
  }

  // Navigasi
  const btnLogin = document.querySelector("header nav .btn.login");
  const btnRegister = document.querySelector("header nav .btn.register");
  const btnCTA = document.querySelector(".primary-cta");
  const logo = document.querySelector("header .logo");

  btnLogin?.addEventListener("click", () => (window.location.href = "login.html"));
  btnRegister?.addEventListener("click", () => (window.location.href = "register.html"));
  btnCTA?.addEventListener("click", () => (window.location.href = "register.html"));
  logo?.addEventListener("click", () => (window.location.href = "index.html"));

  // Hover settings icon
  const settingsIcon = document.querySelector(".settings-icon");
  settingsIcon?.addEventListener("mouseenter", function () {
    this.style.transform = "rotate(90deg)";
    this.style.transition = "0.3s";
  });
  settingsIcon?.addEventListener("mouseleave", function () {
    this.style.transform = "rotate(0deg)";
  });
});