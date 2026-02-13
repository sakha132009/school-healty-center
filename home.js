document.addEventListener("DOMContentLoaded", () => {
  // ===== Guard session (demo) =====
  const session = localStorage.getItem("schc_session");
  if (!session) {
    window.location.href = "login.html";
    return;
  }

  // tampilkan email jika ada (demo)
  const email = localStorage.getItem("schc_session_email") || "-";
  const sessionEmail = document.getElementById("sessionEmail");
  if (sessionEmail) sessionEmail.textContent = email;

  // ===== Elements =====
  const overlay = document.getElementById("overlay");

  const drawer = document.getElementById("drawer");
  const settingsPanel = document.getElementById("settingsPanel");
  const searchModal = document.getElementById("searchModal");
  const callModal = document.getElementById("callModal");

  const btnMenu = document.getElementById("btnMenu");
  const btnSettings = document.getElementById("btnSettings");
  const btnSearch = document.getElementById("btnSearch");
  const btnCall = document.getElementById("btnCall");
  const btnLogout = document.getElementById("btnLogout");

  // close buttons
  const closeDrawer = document.getElementById("closeDrawer");
  const closeSettings = document.getElementById("closeSettings");
  const closeSearch = document.getElementById("closeSearch");
  const closeCall = document.getElementById("closeCall");

  const drawerLogout = document.getElementById("drawerLogout");
  const drawerOpenSettings = document.getElementById("drawerOpenSettings");
  const panelLogout = document.getElementById("panelLogout");

  // search
  const searchInput = document.getElementById("searchInput");
  const menuCards = Array.from(document.querySelectorAll(".menu-card"));

  // settings toggles
  const toggleTheme = document.getElementById("toggleTheme");
  const toggleMotion = document.getElementById("toggleMotion");

  // ===== Helpers =====
  function showOverlay(show) {
    overlay.hidden = !show;
  }

  function closeAll() {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");

    settingsPanel.classList.remove("open");
    settingsPanel.setAttribute("aria-hidden", "true");

    searchModal.classList.remove("open");
    searchModal.setAttribute("aria-hidden", "true");

    callModal.classList.remove("open");
    callModal.setAttribute("aria-hidden", "true");

    showOverlay(false);
  }

  function openDrawer() {
    closeAll();
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    showOverlay(true);
  }

  function openSettings() {
    closeAll();
    settingsPanel.classList.add("open");
    settingsPanel.setAttribute("aria-hidden", "false");
    showOverlay(true);
  }

  function openSearch() {
    closeAll();
    searchModal.classList.add("open");
    searchModal.setAttribute("aria-hidden", "false");
    showOverlay(true);

    // fokus ke input
    setTimeout(() => searchInput?.focus(), 50);
  }

  function openCall() {
    closeAll();
    callModal.classList.add("open");
    callModal.setAttribute("aria-hidden", "false");
    showOverlay(true);
  }

  function doLogout() {
    localStorage.removeItem("schc_session");
    localStorage.removeItem("schc_session_email");
    window.location.href = "login.html";
  }

  // ===== Overlay & ESC close =====
  overlay.addEventListener("click", closeAll);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });

  // ===== Header buttons =====
  btnMenu.addEventListener("click", openDrawer);
  btnSettings.addEventListener("click", openSettings);
  btnSearch.addEventListener("click", openSearch);
  btnCall.addEventListener("click", openCall);
  btnLogout.addEventListener("click", doLogout);

  // close buttons
  closeDrawer.addEventListener("click", closeAll);
  closeSettings.addEventListener("click", closeAll);
  closeSearch.addEventListener("click", closeAll);
  closeCall.addEventListener("click", closeAll);

  // drawer actions
  drawerLogout.addEventListener("click", doLogout);
  drawerOpenSettings.addEventListener("click", openSettings);
  panelLogout.addEventListener("click", doLogout);

  // ===== Carousel =====
  const track = document.getElementById("carouselTrack");
  const prev = document.getElementById("prevSlide");
  const next = document.getElementById("nextSlide");

  function getScrollAmount() {
    const firstItem = track.querySelector(".carousel-item");
    return firstItem ? firstItem.getBoundingClientRect().width : 300;
  }

  prev.addEventListener("click", () => {
    track.scrollBy({ left: -getScrollAmount(), behavior: "smooth" });
  });

  next.addEventListener("click", () => {
    track.scrollBy({ left: getScrollAmount(), behavior: "smooth" });
  });

  // ===== Search filter (filter menu cards) =====
  function applyFilter(q) {
    const query = q.trim().toLowerCase();
    menuCards.forEach((card) => {
      const name = (card.dataset.name || "").toLowerCase();
      const match = name.includes(query);
      card.style.display = match ? "" : "none";
    });
  }

  searchInput?.addEventListener("input", (e) => {
    applyFilter(e.target.value);
  });

  // ===== Settings: Theme & Motion =====
  // load settings
  const savedTheme = localStorage.getItem("schc_theme") || "light";
  document.body.dataset.theme = savedTheme;
  if (toggleTheme) toggleTheme.checked = savedTheme === "dark";

  const savedMotion = localStorage.getItem("schc_reduce_motion") || "0";
  if (toggleMotion) toggleMotion.checked = savedMotion === "1";

  toggleTheme?.addEventListener("change", () => {
    const mode = toggleTheme.checked ? "dark" : "light";
    document.body.dataset.theme = mode;
    localStorage.setItem("schc_theme", mode);
  });

  toggleMotion?.addEventListener("change", () => {
    const val = toggleMotion.checked ? "1" : "0";
    localStorage.setItem("schc_reduce_motion", val);

    // contoh efek: matikan smooth scroll (kalau reduce motion ON)
    track.style.scrollBehavior = toggleMotion.checked ? "auto" : "smooth";
  });

  // ===== Klik card grid (demo) =====
  document.querySelectorAll(".menu-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      alert(`${card.dataset.name} diklik (hubungkan ke halaman fitur)`);
    });
  });
});