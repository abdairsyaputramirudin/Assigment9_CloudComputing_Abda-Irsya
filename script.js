// ================================
// 1. CONFIG FIREBASE
// ================================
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
const database = firebase.database();
const barangRef = database.ref("barangGudang");

// ================================
// 2. ELEMENT
// ================================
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

// ================================
// 3. CREATE + UPDATE
// ================================
barangForm.addEventListener("submit", function (e) {
  e.preventDefault();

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
        alert("Data barang berhasil ditambahkan.");
        resetForm();
        closeModal();
      })
      .catch((error) => {
        alert("Gagal menambahkan data: " + error.message);
      });
  } else {
    barangRef
      .child(editId)
      .update(dataBarang)
      .then(() => {
        alert("Data barang berhasil diperbarui.");
        resetForm();
        closeModal();
      })
      .catch((error) => {
        alert("Gagal memperbarui data: " + error.message);
      });
  }
});

// ================================
// 4. READ
// ================================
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

// ================================
// 5. RENDER TABLE
// ================================
function renderTable() {
  let filteredData = [...allData];
  const keyword = searchInput.value.toLowerCase().trim();
  const selectedKategori = filterKategori.value;

  if (keyword) {
    filteredData = filteredData.filter(
      (item) =>
        item.kodeBarang.toLowerCase().includes(keyword) ||
        item.namaBarang.toLowerCase().includes(keyword) ||
        item.kategori.toLowerCase().includes(keyword) ||
        item.lokasi.toLowerCase().includes(keyword) ||
        item.supplier.toLowerCase().includes(keyword),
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
      item.stok < 5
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
// 6. EDIT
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
// 7. DELETE
// ================================
function deleteData(id) {
  const konfirmasi = confirm("Yakin ingin menghapus data barang ini?");
  if (!konfirmasi) return;

  barangRef
    .child(id)
    .remove()
    .then(() => {
      alert("Data barang berhasil dihapus.");
    })
    .catch((error) => {
      alert("Gagal menghapus data: " + error.message);
    });
}

// ================================
// 8. RESET FORM
// ================================
function resetForm() {
  barangForm.reset();
  editIdInput.value = "";
  modalTitle.textContent = "Tambah Barang";
  saveBtn.textContent = "Simpan Barang";
}

// ================================
// 9. PREPARE ADD FORM
// ================================
function prepareAddForm() {
  resetForm();
}

// ================================
// 10. CLOSE MODAL
// ================================
function closeModal() {
  const modalElement = document.getElementById("barangModal");
  const modalInstance = bootstrap.Modal.getInstance(modalElement);
  if (modalInstance) {
    modalInstance.hide();
  }
}

// ================================
// 11. STATS
// ================================
function updateStats() {
  const totalBarang = allData.length;
  const totalStok = allData.reduce((sum, item) => sum + Number(item.stok), 0);
  const kategoriSet = new Set(allData.map((item) => item.kategori));
  const stokMenipis = allData.filter((item) => Number(item.stok) < 5).length;

  totalBarangEl.textContent = totalBarang;
  totalStokEl.textContent = totalStok;
  totalKategoriEl.textContent = kategoriSet.size;
  stokMenipisEl.textContent = stokMenipis;
}

// ================================
// 12. FILTER KATEGORI
// ================================
function renderKategoriFilter() {
  const currentValue = filterKategori.value;
  const kategoriSet = [...new Set(allData.map((item) => item.kategori))];

  filterKategori.innerHTML = `<option value="">Semua Kategori</option>`;
  kategoriSet.forEach((kategori) => {
    filterKategori.innerHTML += `<option value="${kategori}">${kategori}</option>`;
  });

  filterKategori.value = currentValue;
}

// ================================
// 13. EVENT SEARCH / SORT / FILTER
// ================================
searchInput.addEventListener("input", renderTable);
sortBy.addEventListener("change", renderTable);
filterKategori.addEventListener("change", renderTable);
