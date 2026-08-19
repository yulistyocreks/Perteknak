// ==== GANTI NOMOR WHATSAPP TOKO DI SINI (format: 62xxxxxxxxxx, tanpa + atau 0 di depan) ====
const NOMOR_WA = "6282139930366";

// ---- Menu mobile ----
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", open ? "true" : "false");
});
navLinks.querySelectorAll("a").forEach(a => {
  a.addEventListener("click", () => navLinks.classList.remove("open"));
});

// ---- Keranjang sederhana ----
const keranjang = {}; // { "Telur Asin Rebus": {harga, jumlah} }

function formatRupiah(angka) {
  return "Rp" + angka.toLocaleString("id-ID");
}

function perbaruiRingkasan() {
  const list = document.getElementById("ringkasanList");
  const totalEl = document.getElementById("ringkasanTotal");
  const entri = Object.entries(keranjang).filter(([, v]) => v.jumlah > 0);

  list.innerHTML = "";
  if (entri.length === 0) {
    list.innerHTML = '<li class="kosong">Belum ada produk dipilih.</li>';
  } else {
    entri.forEach(([nama, v]) => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${nama} × ${v.jumlah}</span><span>${formatRupiah(v.harga * v.jumlah)}</span>`;
      list.appendChild(li);
    });
  }

  const total = entri.reduce((sum, [, v]) => sum + v.harga * v.jumlah, 0);
  totalEl.textContent = formatRupiah(total);
  perbaruiLinkWA(entri, total);
}

function perbaruiLinkWA(entri, total) {
  const tombol = document.getElementById("tombolWA");
  const nama = document.getElementById("namaPembeli").value.trim();
  const alamat = document.getElementById("alamatPembeli").value.trim();

  let pesan = "Halo, saya mau pesan:\n";
  if (entri.length === 0) {
    pesan += "- (belum pilih produk)\n";
  } else {
    entri.forEach(([n, v]) => {
      pesan += `- ${n} x${v.jumlah} = ${formatRupiah(v.harga * v.jumlah)}\n`;
    });
  }
  pesan += `Total: ${formatRupiah(total)}\n`;
  pesan += `Nama: ${nama || "-"}\n`;
  pesan += `Alamat: ${alamat || "-"}`;

  tombol.href = `https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(pesan)}`;
}

document.querySelectorAll(".qty").forEach(qtyBox => {
  const produk = qtyBox.dataset.produk;
  const harga = Number(qtyBox.dataset.harga);
  const valEl = qtyBox.querySelector(".qty-val");
  const btnKurang = qtyBox.querySelector('[data-aksi="kurang"]');
  keranjang[produk] = { harga, jumlah: 0 };
  btnKurang.disabled = true;

  qtyBox.querySelectorAll(".qty-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const arah = btn.dataset.aksi === "tambah" ? 1 : -1;
      keranjang[produk].jumlah = Math.max(0, keranjang[produk].jumlah + arah);
      valEl.textContent = keranjang[produk].jumlah;
      btnKurang.disabled = keranjang[produk].jumlah === 0;
      perbaruiRingkasan();
    });
  });
});

document.getElementById("namaPembeli").addEventListener("input", perbaruiRingkasan);
document.getElementById("alamatPembeli").addEventListener("input", perbaruiRingkasan);

document.getElementById("tombolWA").addEventListener("click", (e) => {
  const adaProduk = Object.values(keranjang).some(v => v.jumlah > 0);
  if (!adaProduk) {
    e.preventDefault();
    alert("Pilih dulu jumlah produknya (tombol + di kartu produk) sebelum kirim pesanan ya.");
  }
});

perbaruiRingkasan();

// ---- Reveal saat scroll ----
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealEls = document.querySelectorAll(".reveal");

if (prefersReduced || !("IntersectionObserver" in window)) {
  revealEls.forEach(el => el.classList.add("in"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealEls.forEach(el => observer.observe(el));
}

// ---- Ulasan ----
// Isi FIREBASE_CONFIG di bawah dengan punya kamu sendiri (gratis, dari console.firebase.google.com)
// supaya ulasan tersimpan bersama dan kelihatan oleh SEMUA pengunjung, bukan cuma di HP sendiri.
// Selama masih "GANTI_INI", situs otomatis pakai penyimpanan lokal (cuma kelihatan di browser sendiri).
const FIREBASE_CONFIG = {
  apiKey: "GANTI_INI",
  authDomain: "GANTI_INI",
  projectId: "GANTI_INI",
  storageBucket: "GANTI_INI",
  messagingSenderId: "GANTI_INI",
  appId: "GANTI_INI"
};

const FIREBASE_AKTIF = FIREBASE_CONFIG.apiKey !== "GANTI_INI" && typeof firebase !== "undefined";

function formatTanggal(nilai) {
  const d = nilai instanceof Date ? nilai : new Date(nilai);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function escapeHTML(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}

function idSudahDisukai(id) {
  const daftar = JSON.parse(localStorage.getItem("ulasan_disukai_v1") || "[]");
  return daftar.includes(id);
}
function tandaiSudahDisukai(id, disukai) {
  let daftar = JSON.parse(localStorage.getItem("ulasan_disukai_v1") || "[]");
  daftar = disukai ? [...new Set([...daftar, id])] : daftar.filter(x => x !== id);
  localStorage.setItem("ulasan_disukai_v1", JSON.stringify(daftar));
}

function gambarKartuUlasan(u) {
  const kartu = document.createElement("article");
  kartu.className = "kartu-ulasan";
  const disukai = idSudahDisukai(u.id);

  const daftarKomentar = (u.komentar || []).map(k => `
    <div class="komentar-item">
      <span class="k-nama">${escapeHTML(k.nama)}</span>
      <span class="k-tanggal">${formatTanggal(k.tanggal)}</span>
      <p>${escapeHTML(k.teks)}</p>
    </div>
  `).join("");

  kartu.innerHTML = `
    <div class="ulasan-head">
      <span class="ulasan-nama">${escapeHTML(u.nama)}</span>
      <span class="ulasan-tanggal">${formatTanggal(u.tanggal)}</span>
    </div>
    <p class="ulasan-teks">${escapeHTML(u.teks)}</p>
    <div class="ulasan-aksi">
      <button class="btn-like ${disukai ? "liked" : ""}" data-id="${u.id}">♥ <span>${u.suka || 0}</span></button>
      <button class="btn-komentar-toggle" data-id="${u.id}">Komentar (${(u.komentar || []).length})</button>
    </div>
    <div class="blok-komentar" id="komentar-${u.id}">
      ${daftarKomentar}
      <form class="form-komentar" data-id="${u.id}">
        <input type="text" placeholder="Balas ulasan ini…" required>
        <button type="submit">Kirim</button>
      </form>
    </div>
  `;
  return kartu;
}

function pasangAksiUlasan(wrap, { onLike, onKomentar }) {
  wrap.querySelectorAll(".btn-like").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const disukaiSekarang = !idSudahDisukai(id);
      tandaiSudahDisukai(id, disukaiSekarang);
      onLike(id, disukaiSekarang);
    });
  });
  wrap.querySelectorAll(".btn-komentar-toggle").forEach(btn => {
    btn.addEventListener("click", () => {
      document.getElementById(`komentar-${btn.dataset.id}`).classList.toggle("buka");
    });
  });
  wrap.querySelectorAll(".form-komentar").forEach(form => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector("input");
      const teks = input.value.trim();
      if (!teks) return;
      onKomentar(form.dataset.id, teks);
      input.value = "";
      document.getElementById(`komentar-${form.dataset.id}`).classList.add("buka");
    });
  });
}

function render(daftarUlasan, aksi) {
  const wrap = document.getElementById("listUlasan");
  wrap.innerHTML = "";
  if (daftarUlasan.length === 0) {
    wrap.innerHTML = '<p class="kosong">Belum ada ulasan — jadilah yang pertama menulis di atas.</p>';
    return;
  }
  daftarUlasan.forEach(u => wrap.appendChild(gambarKartuUlasan(u)));
  pasangAksiUlasan(wrap, aksi);
}

document.getElementById("formUlasan").addEventListener("submit", (e) => {
  e.preventDefault();
  const namaEl = document.getElementById("namaUlasan");
  const teksEl = document.getElementById("teksUlasan");
  const nama = namaEl.value.trim();
  const teks = teksEl.value.trim();
  if (!nama || !teks) return;
  tambahUlasan(nama, teks);
  namaEl.value = "";
  teksEl.value = "";
});

if (FIREBASE_AKTIF) {
  // ---- Mode publik: Firestore (semua pengunjung lihat ulasan yang sama) ----
  firebase.initializeApp(FIREBASE_CONFIG);
  const db = firebase.firestore();
  const koleksi = db.collection("ulasan");

  koleksi.orderBy("tanggal", "desc").onSnapshot(snapshot => {
    const data = snapshot.docs.map(doc => {
      const v = doc.data();
      return { id: doc.id, ...v, tanggal: v.tanggal ? v.tanggal.toDate() : new Date() };
    });
    render(data, {
      onLike: (id, disukaiSekarang) => {
        koleksi.doc(id).update({
          suka: firebase.firestore.FieldValue.increment(disukaiSekarang ? 1 : -1)
        });
      },
      onKomentar: (id, teks) => {
        koleksi.doc(id).update({
          komentar: firebase.firestore.FieldValue.arrayUnion({
            nama: "Pengunjung", teks, tanggal: new Date()
          })
        });
      }
    });
  }, err => {
    console.error("Firestore error:", err);
    document.getElementById("listUlasan").innerHTML = '<p class="kosong">Ulasan publik gagal dimuat. Cek konfigurasi Firebase di script.js.</p>';
  });

  window.tambahUlasan = (nama, teks) => {
    koleksi.add({ nama, teks, tanggal: new Date(), suka: 0, komentar: [] });
  };
} else {
  // ---- Mode lokal: localStorage (cuma kelihatan di browser sendiri) ----
  const KUNCI_ULASAN = "ulasan_telur_asin_meri_v1";

  function ambilUlasan() {
    try { return JSON.parse(localStorage.getItem(KUNCI_ULASAN)) || []; }
    catch { return []; }
  }
  function simpanUlasan(data) {
    localStorage.setItem(KUNCI_ULASAN, JSON.stringify(data));
  }
  function renderLokal() {
    render(ambilUlasan(), {
      onLike: (id, disukaiSekarang) => {
        const data = ambilUlasan();
        const u = data.find(x => x.id === id);
        if (!u) return;
        u.suka = Math.max(0, (u.suka || 0) + (disukaiSekarang ? 1 : -1));
        simpanUlasan(data);
        renderLokal();
      },
      onKomentar: (id, teks) => {
        const data = ambilUlasan();
        const u = data.find(x => x.id === id);
        if (!u) return;
        u.komentar = u.komentar || [];
        u.komentar.push({ nama: "Pengunjung", teks, tanggal: new Date().toISOString() });
        simpanUlasan(data);
        renderLokal();
      }
    });
  }

  window.tambahUlasan = (nama, teks) => {
    const data = ambilUlasan();
    data.unshift({ id: Date.now().toString(), nama, teks, tanggal: new Date().toISOString(), suka: 0, komentar: [] });
    simpanUlasan(data);
    renderLokal();
  };

  renderLokal();
}
