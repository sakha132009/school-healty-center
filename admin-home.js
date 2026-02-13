document.addEventListener("DOMContentLoaded", () => {
  // ====== Guard: wajib admin ======
  const session = localStorage.getItem("schc_session");
  const role = localStorage.getItem("schc_role");
  if (!session) {
    window.location.href = "login.html";
    return;
  }
  if (role !== "admin") {
    window.location.href = "home.html";
    return;
  }

  // ====== LocalStorage Keys ======
  const KEY_STUDENTS = "schc_students";
  const KEY_TEACHERS = "schc_teachers";
  const KEY_USERS = "schc_users";

  // ====== Elements ======
  const overlay = document.getElementById("overlay");
  const settings = document.getElementById("settings");
  const modal = document.getElementById("modal");

  const sessionEmailEl = document.getElementById("sessionEmail");
  const sessionRoleEl = document.getElementById("sessionRole");

  sessionEmailEl.textContent = localStorage.getItem("schc_session_email") || "-";
  sessionRoleEl.textContent = role || "-";

  // Views
  const views = {
    dashboard: document.getElementById("view-dashboard"),
    dataSiswa: document.getElementById("view-dataSiswa"),
    dataPengguna: document.getElementById("view-dataPengguna"),
    siswaAccount: document.getElementById("view-siswaAccount"),
    guruAccount: document.getElementById("view-guruAccount"),
  };

  // Stats
  const statSiswa = document.getElementById("statSiswa");
  const statPengguna = document.getElementById("statPengguna");
  const statGuru = document.getElementById("statGuru");

  // Tables
  const tableSiswaBody = document.querySelector("#tableSiswa tbody");
  const tableGuruBody = document.querySelector("#tableGuru tbody");
  const tablePenggunaBody = document.querySelector("#tablePengguna tbody");

  // Search inputs
  const searchSiswa = document.getElementById("searchSiswa");
  const searchGuru = document.getElementById("searchGuru");
  const searchPengguna = document.getElementById("searchPengguna");

  // Buttons
  document.getElementById("openSettings").addEventListener("click", () => openSettings());
  document.getElementById("closeSettings").addEventListener("click", closeAll);
  document.getElementById("panelLogout").addEventListener("click", logout);

  document.getElementById("addSiswa").addEventListener("click", () => openModal("student"));
  document.getElementById("addGuru").addEventListener("click", () => openModal("teacher"));

  document.getElementById("backFromSiswa").addEventListener("click", () => showView("dashboard"));
  document.getElementById("backFromPengguna").addEventListener("click", () => showView("dashboard"));
  document.getElementById("openDataSiswa").addEventListener("click", () => showView("dataSiswa"));

  // Tiles dashboard
  document.querySelectorAll(".tile[data-open]").forEach(btn => {
    btn.addEventListener("click", () => showView(btn.dataset.open));
  });

  // Sidebar navigation
  document.querySelectorAll(".side-link").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelectorAll(".side-link").forEach(a => a.classList.remove("active"));
      link.classList.add("active");
      showView(link.dataset.view);
    });
  });

  // Overlay close
  overlay.addEventListener("click", closeAll);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });

  // Modal controls
  const modalTitle = document.getElementById("modalTitle");
  const modalForm = document.getElementById("modalForm");
  const modalFields = document.getElementById("modalFields");
  const modalEntity = document.getElementById("modalEntity");
  const modalId = document.getElementById("modalId");

  document.getElementById("closeModal").addEventListener("click", closeAll);
  document.getElementById("cancelModal").addEventListener("click", closeAll);

  modalForm.addEventListener("submit", (e) => {
    e.preventDefault();
    saveModal();
  });

  // ====== Storage Helpers ======
  const load = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };
  const save = (key, val) => localStorage.setItem(key, JSON.stringify(val));
  const uid = () => (crypto?.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

  // Seed demo data (biar kelihatan isi)
  function seedIfEmpty() {
    const students = load(KEY_STUDENTS, []);
    if (students.length === 0) {
      save(KEY_STUDENTS, [
        { id: uid(), nama: "Budi", kelas: "8A", nis: "10001", kelamin: "L" },
        { id: uid(), nama: "Siti", kelas: "8B", nis: "10002", kelamin: "P" },
      ]);
    }

    const teachers = load(KEY_TEACHERS, []);
    if (teachers.length === 0) {
      save(KEY_TEACHERS, [
        { id: uid(), nama: "Pak Andi", nip: "1987001", mapel: "PJOK" },
      ]);
    }
  }

  // ====== UI Helpers ======
  function showOverlay(show) {
    overlay.hidden = !show;
  }

  function closeAll() {
    settings.classList.remove("open");
    settings.setAttribute("aria-hidden", "true");

    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");

    showOverlay(false);
  }

  function openSettings() {
    closeAll();
    settings.classList.add("open");
    settings.setAttribute("aria-hidden", "false");
    showOverlay(true);
  }

  function showView(name) {
    Object.values(views).forEach(v => v.classList.add("hidden"));
    views[name].classList.remove("hidden");

    // refresh data setiap pindah view
    renderAll();
  }

  // ====== Render ======
  function renderStats() {
    const students = load(KEY_STUDENTS, []);
    const teachers = load(KEY_TEACHERS, []);
    const usersObj = load(KEY_USERS, {}); // {email:{...}}

    statSiswa.textContent = students.length;
    statGuru.textContent = teachers.length;

    // hitung pengguna = jumlah keys (exclude admin hardcode)
    const emails = Object.keys(usersObj);
    statPengguna.textContent = emails.length;
  }

  function renderStudents(filter = "") {
    const q = filter.trim().toLowerCase();
    const students = load(KEY_STUDENTS, []);
    const rows = students
      .filter(s => {
        const hay = `${s.nama} ${s.kelas} ${s.nis} ${s.kelamin}`.toLowerCase();
        return hay.includes(q);
      })
      .map(s => `
        <tr>
          <td>${escapeHtml(s.nama)}</td>
          <td>${escapeHtml(s.kelas)}</td>
          <td>${escapeHtml(s.nis)}</td>
          <td>${escapeHtml(s.kelamin)}</td>
          <td class="actions">
            <button class="small-btn edit" data-edit-student="${s.id}">Edit</button>
            <button class="small-btn del" data-del-student="${s.id}">Hapus</button>
          </td>
        </tr>
      `).join("");

    tableSiswaBody.innerHTML = rows || `<tr><td colspan="5">Tidak ada data</td></tr>`;

    // bind actions
    tableSiswaBody.querySelectorAll("[data-edit-student]").forEach(btn => {
      btn.addEventListener("click", () => openModal("student", btn.dataset.editStudent));
    });
    tableSiswaBody.querySelectorAll("[data-del-student]").forEach(btn => {
      btn.addEventListener("click", () => deleteStudent(btn.dataset.delStudent));
    });
  }

  function renderTeachers(filter = "") {
    const q = filter.trim().toLowerCase();
    const teachers = load(KEY_TEACHERS, []);
    const rows = teachers
      .filter(t => {
        const hay = `${t.nama} ${t.nip} ${t.mapel}`.toLowerCase();
        return hay.includes(q);
      })
      .map(t => `
        <tr>
          <td>${escapeHtml(t.nama)}</td>
          <td>${escapeHtml(t.nip)}</td>
          <td>${escapeHtml(t.mapel)}</td>
          <td class="actions">
            <button class="small-btn edit" data-edit-teacher="${t.id}">Edit</button>
            <button class="small-btn del" data-del-teacher="${t.id}">Hapus</button>
          </td>
        </tr>
      `).join("");

    tableGuruBody.innerHTML = rows || `<tr><td colspan="4">Tidak ada data</td></tr>`;

    tableGuruBody.querySelectorAll("[data-edit-teacher]").forEach(btn => {
      btn.addEventListener("click", () => openModal("teacher", btn.dataset.editTeacher));
    });
    tableGuruBody.querySelectorAll("[data-del-teacher]").forEach(btn => {
      btn.addEventListener("click", () => deleteTeacher(btn.dataset.delTeacher));
    });
  }

  function renderUsers(filter = "") {
    const q = filter.trim().toLowerCase();
    const usersObj = load(KEY_USERS, {}); // email => {name,email,password,role}
    const emails = Object.keys(usersObj);

    const rows = emails
      .map(email => usersObj[email])
      .filter(u => {
        const hay = `${u.name} ${u.email} ${u.role || "user"}`.toLowerCase();
        return hay.includes(q);
      })
      .map(u => `
        <tr>
          <td>${escapeHtml(u.name || "-")}</td>
          <td>${escapeHtml(u.email || "-")}</td>
          <td>${escapeHtml(u.role || "user")}</td>
          <td class="actions">
            <button class="small-btn del" data-del-user="${escapeAttr(u.email)}">Hapus</button>
          </td>
        </tr>
      `).join("");

    tablePenggunaBody.innerHTML = rows || `<tr><td colspan="4">Tidak ada data</td></tr>`;

    tablePenggunaBody.querySelectorAll("[data-del-user]").forEach(btn => {
      btn.addEventListener("click", () => deleteUser(btn.dataset.delUser));
    });
  }

  function renderAll() {
    renderStats();
    renderStudents(searchSiswa.value || "");
    renderTeachers(searchGuru.value || "");
    renderUsers(searchPengguna.value || "");
  }

  // ====== Search events ======
  searchSiswa.addEventListener("input", () => renderStudents(searchSiswa.value));
  searchGuru.addEventListener("input", () => renderTeachers(searchGuru.value));
  searchPengguna.addEventListener("input", () => renderUsers(searchPengguna.value));

  // ====== Modal system ======
  function openModal(entity, id = "") {
    closeAll();

    modalEntity.value = entity;
    modalId.value = id;

    const isEdit = Boolean(id);
    modalTitle.textContent = isEdit ? "Edit Data" : "Tambah Data";

    // build fields
    modalFields.innerHTML = "";

    if (entity === "student") {
      const data = id ? load(KEY_STUDENTS, []).find(s => s.id === id) : null;
      modalFields.innerHTML = `
        ${field("Nama", "nama", "text", data?.nama || "", true)}
        ${field("Kelas", "kelas", "text", data?.kelas || "", true)}
        ${field("NIS", "nis", "text", data?.nis || "", true)}
        ${fieldSelect("Kelamin", "kelamin", ["L","P"], data?.kelamin || "L")}
      `;
    }

    if (entity === "teacher") {
      const data = id ? load(KEY_TEACHERS, []).find(t => t.id === id) : null;
      modalFields.innerHTML = `
        ${field("Nama", "nama", "text", data?.nama || "", true)}
        ${field("NIP", "nip", "text", data?.nip || "", true)}
        ${field("Mapel", "mapel", "text", data?.mapel || "", true)}
      `;
    }

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    showOverlay(true);

    // fokus field pertama
    setTimeout(() => modalFields.querySelector("input,select")?.focus(), 50);
  }

  function saveModal() {
    const entity = modalEntity.value;
    const id = modalId.value;

    const data = getFormData(modalFields);

    if (entity === "student") {
      if (!data.nama || !data.kelas || !data.nis || !data.kelamin) {
        alert("Semua field wajib diisi.");
        return;
      }
      const list = load(KEY_STUDENTS, []);
      if (id) {
        const idx = list.findIndex(s => s.id === id);
        if (idx >= 0) list[idx] = { ...list[idx], ...data };
      } else {
        list.push({ id: uid(), ...data });
      }
      save(KEY_STUDENTS, list);
    }

    if (entity === "teacher") {
      if (!data.nama || !data.nip || !data.mapel) {
        alert("Semua field wajib diisi.");
        return;
      }
      const list = load(KEY_TEACHERS, []);
      if (id) {
        const idx = list.findIndex(t => t.id === id);
        if (idx >= 0) list[idx] = { ...list[idx], ...data };
      } else {
        list.push({ id: uid(), ...data });
      }
      save(KEY_TEACHERS, list);
    }

    closeAll();
    renderAll();
  }

  // ====== Delete actions ======
  function deleteStudent(id) {
    if (!confirm("Hapus data siswa ini?")) return;
    const list = load(KEY_STUDENTS, []).filter(s => s.id !== id);
    save(KEY_STUDENTS, list);
    renderAll();
  }

  function deleteTeacher(id) {
    if (!confirm("Hapus data guru ini?")) return;
    const list = load(KEY_TEACHERS, []).filter(t => t.id !== id);
    save(KEY_TEACHERS, list);
    renderAll();
  }

  function deleteUser(email) {
    if (!confirm(`Hapus pengguna: ${email}?`)) return;
    const users = load(KEY_USERS, {});
    delete users[email];
    save(KEY_USERS, users);
    renderAll();
  }

  // ====== Logout ======
  function logout() {
    localStorage.removeItem("schc_session");
    localStorage.removeItem("schc_session_email");
    localStorage.removeItem("schc_role");
    window.location.href = "login.html";
  }

  // ====== Form helpers ======
  function field(label, name, type, value, required) {
    return `
      <div class="field">
        <label>${label}</label>
        <input name="${escapeAttr(name)}" type="${escapeAttr(type)}" value="${escapeAttr(value)}" ${required ? "required" : ""} />
      </div>
    `;
  }

  function fieldSelect(label, name, options, value) {
    const opts = options.map(o => `<option value="${escapeAttr(o)}" ${o === value ? "selected" : ""}>${escapeHtml(o)}</option>`).join("");
    return `
      <div class="field">
        <label>${label}</label>
        <select name="${escapeAttr(name)}">${opts}</select>
      </div>
    `;
  }

  function getFormData(container) {
    const data = {};
    container.querySelectorAll("input[name], select[name]").forEach(el => {
      data[el.name] = el.value.trim();
    });
    return data;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replaceAll("&","&amp;")
      .replaceAll("<","&lt;")
      .replaceAll(">","&gt;")
      .replaceAll('"',"&quot;")
      .replaceAll("'","&#039;");
  }
  function escapeAttr(str){ return escapeHtml(str).replaceAll("`","&#096;"); }

  // ====== Start ======
  seedIfEmpty();
  showView("dashboard");
  renderAll();
});