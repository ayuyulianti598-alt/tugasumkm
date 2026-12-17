/* ==========================================================================
   TOKO UMKM NUSANTARA - JAVASCRIPT
   Berisi data produk, filter kategori, keranjang belanja, dan checkout WhatsApp
   ========================================================================== */

// Nomor WhatsApp tujuan pemesanan (gunakan format kode negara tanpa '+', contoh: 6281234567890)
const NOMOR_WHATSAPP = "6281234567890";

// 1. DATA PRODUK UMKM (Mudah ditambah atau diubah oleh pemula)
const daftarProduk = [
  {
    id: 1,
    nama: "Kopi Arabika Gayo Nusantara",
    kategori: "minuman",
    labelKategori: "Minuman",
    harga: 75000,
    gambar: "images/produk-kopi.jpg",
    deskripsi: "Biji kopi pilihan dari dataran tinggi Gayo, Aceh. Aroma floral yang khas dengan rasa lembut (250g)."
  },
  {
    id: 2,
    nama: "Kain Batik Tulis Motif Klasik",
    kategori: "fashion",
    labelKategori: "Fashion",
    harga: 245000,
    gambar: "images/produk-batik.jpg",
    deskripsi: "Batik tulis asli karya pengrajin Yogyakarta dengan pewarnaan alami bernuansa hijau dan krem."
  },
  {
    id: 3,
    nama: "Tas Anyaman Rotan & Bambu",
    kategori: "kerajinan",
    labelKategori: "Kerajinan",
    harga: 165000,
    gambar: "images/produk-anyaman.jpg",
    deskripsi: "Tas anyaman tangan yang kuat, ringan, dan ramah lingkungan. Cocok untuk aktivitas santai maupun belanja."
  },
  {
    id: 4,
    nama: "Madu Hutan Asli Nusantara",
    kategori: "kuliner",
    labelKategori: "Kuliner",
    harga: 110000,
    gambar: "images/produk-madu.jpg",
    deskripsi: "Madu murni hasil panen lestari dari hutan pedalaman. Kaya nutrisi dan tanpa bahan pengawet (350ml)."
  },
  {
    id: 5,
    nama: "Keripik Tempe Renyah Gurih",
    kategori: "kuliner",
    labelKategori: "Kuliner",
    harga: 28000,
    gambar: "images/produk-keripik.jpg",
    deskripsi: "Camilan tradisional kedelai pilihan yang diiris tipis dan digoreng renyah dengan bumbu rempah alami."
  },
  {
    id: 6,
    nama: "Syal Tenun Ikat Tradisional",
    kategori: "fashion",
    labelKategori: "Fashion",
    harga: 185000,
    gambar: "images/produk-tenun.jpg",
    deskripsi: "Kain tenun ikat buatan tangan dengan motif geometris khas Nusa Tenggara yang elegan dan nyaman dipakai."
  }
];

// 2. STATE KERANJANG BELANJA (Disimpan di localStorage agar tidak hilang saat refresh)
let keranjang = JSON.parse(localStorage.getItem("keranjang_umkm")) || [];
let kategoriAktif = "semua";

// 3. AMBIL ELEMEN DOM
const productsGrid = document.getElementById("productsGrid");
const filterButtons = document.querySelectorAll(".filter-btn");

const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const openCartBtn = document.getElementById("openCartBtn");
const footerCartBtn = document.getElementById("footerCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");

const cartItemsContainer = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const cartFooterEl = document.getElementById("cartFooter");

const checkoutBtn = document.getElementById("checkoutBtn");
const clearCartBtn = document.getElementById("clearCartBtn");
const customerNameInput = document.getElementById("customerName");
const customerAddressInput = document.getElementById("customerAddress");

const hamburgerBtn = document.getElementById("hamburgerBtn");
const navMenu = document.getElementById("navMenu");
const navLinks = document.querySelectorAll(".nav-link");

const contactForm = document.getElementById("contactForm");
const toastEl = document.getElementById("toast");

// 4. FUNGSI PEMBANTU (HELPER)
function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0
  }).format(angka);
}

let toastTimer;
function tampilkanNotifikasi(pesan) {
  toastEl.textContent = pesan;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2600);
}

function simpanKeranjang() {
  localStorage.setItem("keranjang_umkm", JSON.stringify(keranjang));
}

// 5. TAMPILKAN PRODUK KE HALAMAN
function tampilkanProduk(kategori = "semua") {
  const produkTersaring =
    kategori === "semua"
      ? daftarProduk
      : daftarProduk.filter((item) => item.kategori === kategori);

  productsGrid.innerHTML = "";

  produkTersaring.forEach((produk) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-img-wrap">
        <img src="${produk.gambar}" alt="${produk.nama}" class="product-img" loading="lazy" />
        <span class="product-category-badge">${produk.labelKategori}</span>
      </div>
      <div class="product-body">
        <h3 class="product-title">${produk.nama}</h3>
        <p class="product-desc">${produk.deskripsi}</p>
        <div class="product-footer">
          <span class="product-price">${formatRupiah(produk.harga)}</span>
          <button type="button" class="add-to-cart-btn" data-id="${produk.id}">
            + Keranjang
          </button>
        </div>
      </div>
    `;
    productsGrid.appendChild(card);
  });
}

// 6. FUNGSI KERANJANG BELANJA
function tambahKeKeranjang(idProduk) {
  const produk = daftarProduk.find((item) => item.id === idProduk);
  if (!produk) return;

  const itemDiKeranjang = keranjang.find((item) => item.id === idProduk);
  if (itemDiKeranjang) {
    itemDiKeranjang.jumlah += 1;
  } else {
    keranjang.push({
      id: produk.id,
      nama: produk.nama,
      harga: produk.harga,
      gambar: produk.gambar,
      jumlah: 1
    });
  }

  simpanKeranjang();
  perbaruiTampilanKeranjang();
  tampilkanNotifikasi(`"${produk.nama}" ditambahkan ke keranjang!`);
}

function ubahJumlahItem(idProduk, perubahan) {
  const item = keranjang.find((p) => p.id === idProduk);
  if (!item) return;

  item.jumlah += perubahan;
  if (item.jumlah <= 0) {
    hapusDariKeranjang(idProduk);
    return;
  }

  simpanKeranjang();
  perbaruiTampilanKeranjang();
}

function hapusDariKeranjang(idProduk) {
  keranjang = keranjang.filter((item) => item.id !== idProduk);
  simpanKeranjang();
  perbaruiTampilanKeranjang();
  tampilkanNotifikasi("Produk dihapus dari keranjang.");
}

function kosongkanKeranjang() {
  if (keranjang.length === 0) return;
  keranjang = [];
  simpanKeranjang();
  perbaruiTampilanKeranjang();
  tampilkanNotifikasi("Keranjang belanja dikosongkan.");
}

function perbaruiTampilanKeranjang() {
  // Hitung total jumlah item untuk badge navbar
  const totalItem = keranjang.reduce((total, item) => total + item.jumlah, 0);
  cartCountEl.textContent = totalItem;

  // Hitung total harga
  const totalHarga = keranjang.reduce(
    (total, item) => total + item.harga * item.jumlah,
    0
  );
  cartTotalEl.textContent = formatRupiah(totalHarga);

  // Tampilkan isi keranjang
  if (keranjang.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <p>Keranjang belanja Anda masih kosong.</p>
        <button type="button" class="btn btn-outline" id="browseFromEmptyBtn">
          Lihat Produk Nusantara
        </button>
      </div>
    `;
    cartFooterEl.style.display = "none";

    const browseBtn = document.getElementById("browseFromEmptyBtn");
    if (browseBtn) {
      browseBtn.addEventListener("click", () => {
        tutupKeranjang();
        document.getElementById("produk").scrollIntoView({ behavior: "smooth" });
      });
    }
    return;
  }

  cartFooterEl.style.display = "block";
  cartItemsContainer.innerHTML = "";

  keranjang.forEach((item) => {
    const itemEl = document.createElement("div");
    itemEl.className = "cart-item";
    itemEl.innerHTML = `
      <img src="${item.gambar}" alt="${item.nama}" class="cart-item-img" />
      <div class="cart-item-info">
        <div class="cart-item-title">${item.nama}</div>
        <div class="cart-item-price">${formatRupiah(item.harga)}</div>
        <div class="cart-item-controls">
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-action="kurang" data-id="${item.id}" aria-label="Kurangi jumlah">-</button>
            <span class="qty-value">${item.jumlah}</span>
            <button type="button" class="qty-btn" data-action="tambah" data-id="${item.id}" aria-label="Tambah jumlah">+</button>
          </div>
          <button type="button" class="remove-item-btn" data-action="hapus" data-id="${item.id}">
            Hapus
          </button>
        </div>
      </div>
    `;
    cartItemsContainer.appendChild(itemEl);
  });
}

// 7. BUKA & TUTUP DRAWER KERANJANG
function bukaKeranjang() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartOverlay.setAttribute("aria-hidden", "false");
}

function tutupKeranjang() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.setAttribute("aria-hidden", "true");
}

// 8. CHECKOUT VIA WHATSAPP
function checkoutWhatsApp() {
  if (keranjang.length === 0) {
    tampilkanNotifikasi("Keranjang masih kosong. Pilih produk terlebih dahulu.");
    return;
  }

  const namaPemesan = customerNameInput.value.trim();
  const alamatPemesan = customerAddressInput.value.trim();

  if (!namaPemesan) {
    tampilkanNotifikasi("Mohon isi nama Anda sebelum checkout.");
    customerNameInput.focus();
    return;
  }

  let daftarPesananTeks = "";
  let totalHarga = 0;

  keranjang.forEach((item, index) => {
    const subtotal = item.harga * item.jumlah;
    totalHarga += subtotal;
    daftarPesananTeks += `${index + 1}. ${item.nama} (${item.jumlah}x) = ${formatRupiah(subtotal)}\n`;
  });

  const pesan =
    `Halo *Toko UMKM Nusantara*, saya ingin memesan produk berikut:\n\n` +
    `*Daftar Pesanan:*\n` +
    `${daftarPesananTeks}\n` +
    `*Total Harga:* ${formatRupiah(totalHarga)}\n\n` +
    `*Data Pemesan:*\n` +
    `Nama: ${namaPemesan}\n` +
    `Alamat: ${alamatPemesan || "-"}\n\n` +
    `Mohon informasi ketersediaan stok dan ongkos kirimnya. Terima kasih!`;

  const urlWhatsApp = `https://wa.me/${NOMOR_WHATSAPP}?text=${encodeURIComponent(pesan)}`;
  window.open(urlWhatsApp, "_blank", "noopener,noreferrer");
}

// 9. EVENT LISTENERS
// Filter kategori produk
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    kategoriAktif = btn.dataset.category;
    tampilkanProduk(kategoriAktif);
  });
});

// Klik tombol "+ Keranjang" pada daftar produk
productsGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".add-to-cart-btn");
  if (!btn) return;
  const idProduk = Number(btn.dataset.id);
  tambahKeKeranjang(idProduk);
});

// Klik tombol di dalam keranjang (+, -, Hapus)
cartItemsContainer.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target) return;

  const idProduk = Number(target.dataset.id);
  const action = target.dataset.action;

  if (action === "tambah") ubahJumlahItem(idProduk, 1);
  if (action === "kurang") ubahJumlahItem(idProduk, -1);
  if (action === "hapus") hapusDariKeranjang(idProduk);
});

// Tombol buka/tutup keranjang
openCartBtn.addEventListener("click", bukaKeranjang);
footerCartBtn.addEventListener("click", bukaKeranjang);
closeCartBtn.addEventListener("click", tutupKeranjang);
cartOverlay.addEventListener("click", tutupKeranjang);

// Tutup keranjang dengan tombol Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cartDrawer.classList.contains("open")) {
    tutupKeranjang();
  }
});

// Tombol checkout & kosongkan keranjang
checkoutBtn.addEventListener("click", checkoutWhatsApp);
clearCartBtn.addEventListener("click", kosongkanKeranjang);

// Menu hamburger mobile
hamburgerBtn.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
});

// Tutup menu mobile saat link navigasi diklik
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    hamburgerBtn.setAttribute("aria-expanded", "false");
    navLinks.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
  });
});

// Form kontak cepat ke WhatsApp
contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const nama = document.getElementById("contactName").value.trim();
  const keperluan = document.getElementById("contactSubject").value;
  const isiPesan = document.getElementById("contactMessage").value.trim();

  const teksWhatsApp =
    `Halo *Toko UMKM Nusantara*,\n` +
    `Nama: ${nama}\n` +
    `Keperluan: ${keperluan}\n` +
    `Pesan: ${isiPesan}`;

  const url = `https://wa.me/${NOMOR_WHATSAPP}?text=${encodeURIComponent(teksWhatsApp)}`;
  window.open(url, "_blank", "noopener,noreferrer");
  contactForm.reset();
  tampilkanNotifikasi("Membuka WhatsApp untuk mengirim pesan Anda...");
});

// 10. INISIALISASI SAAT HALAMAN DIMUAT
tampilkanProduk(kategoriAktif);
perbaruiTampilanKeranjang();

