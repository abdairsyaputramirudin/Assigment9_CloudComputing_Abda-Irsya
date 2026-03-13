const firebaseConfig = {
  apiKey: "AIzaSyCbDAlwgfisERS6UEVjiHfx_Iz05z_eSYo",
  authDomain: "crud-mahasiswa-cloud.firebaseapp.com",
  databaseURL:
    "https://crud-mahasiswa-cloud-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "crud-mahasiswa-cloud",
  storageBucket: "crud-mahasiswa-cloud.firebasestorage.app",
  messagingSenderId: "592408534266",
  appId: "1:592408534266:web:b3f2bbe6cc3f6186bdbd43",
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const database = firebase.database();

// AUTH ELEMENTS
const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");
const authMessage = document.getElementById("authMessage");
const appMessage = document.getElementById("appMessage");
const userEmail = document.getElementById("userEmail");

const loginPanel = document.getElementById("loginPanel");
const registerPanel = document.getElementById("registerPanel");
const showLoginTab = document.getElementById("showLoginTab");
const showRegisterTab = document.getElementById("showRegisterTab");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const logoutBtn = document.getElementById("logoutBtn");

// DASHBOARD ELEMENTS LAMA
const barangForm = document.getElementById("barangForm");
const barangTableBody = document.getElementById("barangTableBody");
const editIdInput = document.getElementById("editId");
const modalTitle = document.getElementById("modalTitle");
const saveBtn = document.getElementById("saveBtn");
const searchInput = document.getElementById("searchInput");
const sortBy = document.getElementById("sortBy");
const filterKategori = document.getElementById("filterKategori");

const totalBarangEl = document.getElementById("totalBarang");
const totalStokEl = document.getElementById("totalStok");
const totalKategoriEl = document.getElementById("totalKategori");
const stokMenipisEl = document.getElementById("stokMenipis");

let allData = [];
let currentUser = null;
let barangRef = null;

// ================================
// HELPER
// ================================
function showMessage(target, type, text) {
  target.className = `alert alert-${type}`;
  target.textContent = text;
  target.classList.remove("d-none");
}

function hideMessage(target) {
  target.classList.add("d-none");
  target.textContent = "";
}

function showLoginTabUI() {
  loginPanel.classList.remove("d-none");
  registerPanel.classList.add("d-none");
  showLoginTab.classList.add("active");
  showRegisterTab.classList.remove("active");
  hideMessage(authMessage);
}

function showRegisterTabUI() {
  registerPanel.classList.remove("d-none");
  loginPanel.classList.add("d-none");
  showRegisterTab.classList.add("active");
  showLoginTab.classList.remove("active");
  hideMessage(authMessage);
}

showLoginTab.addEventListener("click", showLoginTabUI);
showRegisterTab.addEventListener("click", showRegisterTabUI);

// ================================
// REGISTER
// ================================
registerForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value.trim();

  auth
    .createUserWithEmailAndPassword(email, password)
    .then(() => {
      showMessage(authMessage, "success", "Register berhasil. Silakan login.");
      registerForm.reset();
      auth.signOut();
      showLoginTabUI();
    })
    .catch((error) => {
      showMessage(authMessage, "danger", "Register gagal: " + error.message);
    });
});

// ================================
// LOGIN
// ================================
loginForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  auth
    .signInWithEmailAndPassword(email, password)
    .then(() => {
      loginForm.reset();
    })
    .catch((error) => {
      showMessage(authMessage, "danger", "Login gagal: " + error.message);
    });
});

// ================================
// LOGOUT
// ================================
logoutBtn.addEventListener("click", function () {
  auth.signOut().catch((error) => {
    alert("Logout gagal: " + error.message);
  });
});

// ================================
// AUTH STATE
// ================================
auth.onAuthStateChanged(function (user) {
  currentUser = user;

  if (barangRef) {
    barangRef.off();
    barangRef = null;
  }

  if (user) {
    authSection.classList.add("d-none");
    appSection.classList.remove("d-none");
    userEmail.textContent = user.email;
    hideMessage(authMessage);
    initUserDatabase(user.uid);
  } else {
    authSection.classList.remove("d-none");
    appSection.classList.add("d-none");
    userEmail.textContent = "";
    allData = [];
    renderKategoriFilter();
    renderTable();
    updateStats();
    resetForm();
    hideMessage(appMessage);
    showLoginTabUI();
  }
});

// ================================
// INIT DATABASE PER USER
// ================================
function initUserDatabase(uid) {
  barangRef = database.ref("barangGudang/" + uid);

  barangRef.on("value", function (snapshot) {
    const data = snapshot.val();
    allData = [];

    if (data) {
      Object.keys(data).forEach((key) => {
        allData.push({
          id: key,
          ...data[key],
        });
      });
    }

    renderKategoriFilter();
    renderTable();
    updateStats();
  });
}

// ================================
// CREATE + UPDATE
// ================================
barangForm.addEventListener("submit", function (e) {
  e.preventDefault();

  if (!currentUser || !barangRef) {
    alert("Silakan login terlebih dahulu.");
    return;
  }

  const kodeBarang = document.getElementById("kodeBarang").value.trim();
  const namaBarang = document.getElementById("namaBarang").value.trim();
  const kategori = document.getElementById("kategori").value.trim();
  const stok = parseInt(document.getElementById("stok").value);
  const lokasi = document.getElementById("lokasi").value.trim();
  const supplier = document.getElementById("supplier").value.trim();
  const editId = editIdInput.value;

  if (
    !kodeBarang ||
    !namaBarang ||
    !kategori ||
    isNaN(stok) ||
    !lokasi ||
    !supplier
  ) {
    alert("Semua field wajib diisi dengan benar.");
    return;
  }

  const dataBarang = {
    kodeBarang,
    namaBarang,
    kategori,
    stok,
    lokasi,
    supplier,
  };

  if (editId === "") {
    barangRef
      .push(dataBarang)
      .then(() => {
        showMessage(appMessage, "success", "Data barang berhasil ditambahkan.");
        resetForm();
        closeModal();
      })
      .catch((error) => {
        showMessage(
          appMessage,
          "danger",
          "Gagal menambahkan data: " + error.message,
        );
      });
  } else {
    barangRef
      .child(editId)
      .update(dataBarang)
      .then(() => {
        showMessage(appMessage, "success", "Data barang berhasil diperbarui.");
        resetForm();
        closeModal();
      })
      .catch((error) => {
        showMessage(
          appMessage,
          "danger",
          "Gagal memperbarui data: " + error.message,
        );
      });
  }
});

// ================================
// READ + RENDER TABLE
// ================================
function renderTable() {
  let filteredData = [...allData];
  const keyword = searchInput.value.toLowerCase().trim();
  const selectedKategori = filterKategori.value;

  if (keyword) {
    filteredData = filteredData.filter(
      (item) =>
        String(item.kodeBarang || "")
          .toLowerCase()
          .includes(keyword) ||
        String(item.namaBarang || "")
          .toLowerCase()
          .includes(keyword) ||
        String(item.kategori || "")
          .toLowerCase()
          .includes(keyword) ||
        String(item.lokasi || "")
          .toLowerCase()
          .includes(keyword) ||
        String(item.supplier || "")
          .toLowerCase()
          .includes(keyword),
    );
  }

  if (selectedKategori) {
    filteredData = filteredData.filter(
      (item) => item.kategori === selectedKategori,
    );
  }

  const [field, direction] = sortBy.value.split("-");

  filteredData.sort((a, b) => {
    let valueA = a[field];
    let valueB = b[field];

    if (field === "stok") {
      valueA = Number(valueA);
      valueB = Number(valueB);
    } else {
      valueA = String(valueA).toLowerCase();
      valueB = String(valueB).toLowerCase();
    }

    if (valueA < valueB) return direction === "asc" ? -1 : 1;
    if (valueA > valueB) return direction === "asc" ? 1 : -1;
    return 0;
  });

  barangTableBody.innerHTML = "";

  if (filteredData.length === 0) {
    barangTableBody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-muted py-4">Data tidak ditemukan.</td>
      </tr>
    `;
    return;
  }

  filteredData.forEach((item, index) => {
    const stokBadge =
      Number(item.stok) < 5
        ? `<span class="badge-stock-low">Stok Menipis</span>`
        : `<span class="badge-stock-ok">Stok Aman</span>`;

    const row = `
      <tr>
        <td class="text-center">${index + 1}</td>
        <td>${item.kodeBarang}</td>
        <td>${item.namaBarang}</td>
        <td>${item.kategori}</td>
        <td>
          <div class="fw-semibold">${item.stok}</div>
          ${stokBadge}
        </td>
        <td>${item.lokasi}</td>
        <td>${item.supplier}</td>
        <td class="text-center">
          <button class="btn btn-warning btn-sm me-1" onclick="editData('${item.id}')">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteData('${item.id}')">Hapus</button>
        </td>
      </tr>
    `;
    barangTableBody.innerHTML += row;
  });
}

// ================================
// EDIT
// ================================
function editData(id) {
  const item = allData.find((data) => data.id === id);
  if (!item) return;

  document.getElementById("kodeBarang").value = item.kodeBarang;
  document.getElementById("namaBarang").value = item.namaBarang;
  document.getElementById("kategori").value = item.kategori;
  document.getElementById("stok").value = item.stok;
  document.getElementById("lokasi").value = item.lokasi;
  document.getElementById("supplier").value = item.supplier;
  editIdInput.value = id;

  modalTitle.textContent = "Edit Barang";
  saveBtn.textContent = "Update Barang";

  const modal = new bootstrap.Modal(document.getElementById("barangModal"));
  modal.show();
}

// ================================
// DELETE
// ================================
function deleteData(id) {
  if (!barangRef) {
    alert("Silakan login terlebih dahulu.");
    return;
  }

  const konfirmasi = confirm("Yakin ingin menghapus data barang ini?");
  if (!konfirmasi) return;

  barangRef
    .child(id)
    .remove()
    .then(() => {
      showMessage(appMessage, "success", "Data barang berhasil dihapus.");
    })
    .catch((error) => {
      showMessage(
        appMessage,
        "danger",
        "Gagal menghapus data: " + error.message,
      );
    });
}

// ================================
// RESET FORM
// ================================
function resetForm() {
  barangForm.reset();
  editIdInput.value = "";
  modalTitle.textContent = "Tambah Barang";
  saveBtn.textContent = "Simpan Barang";
}

function prepareAddForm() {
  resetForm();
}

function closeModal() {
  const modalElement = document.getElementById("barangModal");
  const modalInstance =
    bootstrap.Modal.getInstance(modalElement) ||
    new bootstrap.Modal(modalElement);
  modalInstance.hide();

  document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
  document.body.classList.remove("modal-open");
  document.body.style.removeProperty("padding-right");
}

// ================================
// STATS
// ================================
function updateStats() {
  const totalBarang = allData.length;
  const totalStok = allData.reduce(
    (sum, item) => sum + Number(item.stok || 0),
    0,
  );
  const kategoriSet = new Set(allData.map((item) => item.kategori));
  const stokMenipis = allData.filter((item) => Number(item.stok) < 5).length;

  totalBarangEl.textContent = totalBarang;
  totalStokEl.textContent = totalStok;
  totalKategoriEl.textContent = kategoriSet.size;
  stokMenipisEl.textContent = stokMenipis;
}

function renderKategoriFilter() {
  const currentValue = filterKategori.value;
  const kategoriSet = [...new Set(allData.map((item) => item.kategori))];

  filterKategori.innerHTML = `<option value="">Semua Kategori</option>`;
  kategoriSet.forEach((kategori) => {
    filterKategori.innerHTML += `<option value="${kategori}">${kategori}</option>`;
  });

  filterKategori.value = currentValue;
}

searchInput.addEventListener("input", renderTable);
sortBy.addEventListener("change", renderTable);
filterKategori.addEventListener("change", renderTable);
