const URL_LOWONGAN = "/portal-karir/cgi-bin/lowongan.sh";
const URL_LAMARAN = "/portal-karir/cgi-bin/lamaran.sh";

const daftarLowongan = document.getElementById("daftar-lowongan");
const pesanLowongan = document.getElementById("pesan-lowongan");
const pilihanLowongan = document.getElementById("pilihan-lowongan");
const formLamaran = document.getElementById("form-lamaran");
const tombolKirim = document.getElementById("tombol-kirim");
const pesanLamaran = document.getElementById("pesan-lamaran");

let dataLowongan = [];

function tampilkanPesan(elemen, teks, jenis) {
  elemen.textContent = teks;
  elemen.dataset.jenis = jenis;
}

function buatRincian(teks) {
  const rincian = document.createElement("span");
  rincian.textContent = teks;
  return rincian;
}

function buatKartuLowongan(lowongan) {
  const kartu = document.createElement("article");
  kartu.className = "kartu-lowongan";

  const tipe = document.createElement("span");
  tipe.className = "label-tipe";
  tipe.textContent = lowongan.tipe || "Lowongan";

  const posisi = document.createElement("h3");
  posisi.textContent = lowongan.posisi;

  const perusahaan = document.createElement("p");
  perusahaan.className = "nama-perusahaan";
  perusahaan.textContent = lowongan.perusahaan;

  const rincian = document.createElement("div");
  rincian.className = "rincian-lowongan";
  rincian.append(
    buatRincian(lowongan.lokasi || "Lokasi tidak dicantumkan"),
    buatRincian(lowongan.tipe || "Tipe tidak dicantumkan")
  );

  kartu.append(tipe, posisi, perusahaan, rincian);

  if (lowongan.deskripsi) {
    const deskripsi = document.createElement("p");
    deskripsi.className = "deskripsi-lowongan";
    deskripsi.textContent = lowongan.deskripsi;
    kartu.append(deskripsi);
  }

  const tombolLamar = document.createElement("button");
  tombolLamar.className = "tombol-kartu";
  tombolLamar.type = "button";
  tombolLamar.textContent = "Lamar posisi →";
  tombolLamar.addEventListener("click", () => {
    pilihanLowongan.value = String(lowongan.id);
    document.getElementById("lamar").scrollIntoView({ behavior: "smooth" });
    pilihanLowongan.focus();
  });
  kartu.append(tombolLamar);

  return kartu;
}

async function muatLowongan() {
  try {
    const respons = await fetch(URL_LOWONGAN);
    if (!respons.ok) {
      throw new Error(`Server mengembalikan HTTP ${respons.status}.`);
    }

    const hasil = await respons.json();
    if (!Array.isArray(hasil)) {
      throw new Error("Format data lowongan bukan array JSON.");
    }

    dataLowongan = hasil;
    daftarLowongan.replaceChildren();
    pilihanLowongan.replaceChildren();

    const pilihanAwal = document.createElement("option");
    pilihanAwal.value = "";
    pilihanAwal.textContent = "Pilih lowongan";
    pilihanLowongan.append(pilihanAwal);

    if (dataLowongan.length === 0) {
      const pesanKosong = document.createElement("p");
      pesanKosong.className = "kosong-lowongan";
      pesanKosong.textContent = "Belum ada lowongan saat ini. Silakan kembali lagi nanti.";
      daftarLowongan.append(pesanKosong);
      pilihanAwal.textContent = "Belum ada lowongan";
      tampilkanPesan(pesanLowongan, "Belum ada lowongan yang tersedia.", "info");
      return;
    }

    dataLowongan.forEach((lowongan) => {
      if (!lowongan || lowongan.id === undefined || !lowongan.posisi || !lowongan.perusahaan) {
        throw new Error("Ada data lowongan yang belum memiliki id, posisi, atau perusahaan.");
      }

      daftarLowongan.append(buatKartuLowongan(lowongan));

      const opsi = document.createElement("option");
      opsi.value = String(lowongan.id);
      opsi.textContent = `${lowongan.posisi} - ${lowongan.perusahaan}`;
      pilihanLowongan.append(opsi);
    });

    pilihanLowongan.disabled = false;
    tombolKirim.disabled = false;
    tampilkanPesan(pesanLowongan, `${dataLowongan.length} lowongan tersedia.`, "sukses");
  } catch (galat) {
    tampilkanPesan(pesanLowongan, `Gagal memuat lowongan: ${galat.message}`, "galat");
    const pesanGagal = document.createElement("p");
    pesanGagal.className = "kosong-lowongan";
    pesanGagal.textContent = "Daftar lowongan tidak dapat dimuat. Silakan muat ulang halaman.";
    daftarLowongan.replaceChildren(pesanGagal);
    pilihanLowongan.disabled = true;
    tombolKirim.disabled = true;
  }
}

if (formLamaran) {
  formLamaran.addEventListener("submit", async (peristiwa) => {
    peristiwa.preventDefault();

    const lowonganTerpilih = dataLowongan.find(
      (lowongan) => String(lowongan.id) === pilihanLowongan.value
    );
    if (!lowonganTerpilih) {
      tampilkanPesan(pesanLamaran, "Pilih lowongan yang masih tersedia.", "galat");
      return;
    }

    const lamaranBaru = {
      lowongan_id: lowonganTerpilih.id,
      posisi: lowonganTerpilih.posisi,
      perusahaan: lowonganTerpilih.perusahaan,
      nama: formLamaran.elements.nama.value.trim(),
      umur: formLamaran.elements.umur.valueAsNumber,
      alamat: formLamaran.elements.alamat.value.trim(),
      kontak: formLamaran.elements.kontak.value.trim() || "-",
      catatan: formLamaran.elements.catatan.value.trim() || "-",
      status: "Menunggu"
    };

    tombolKirim.disabled = true;
    tampilkanPesan(pesanLamaran, "Mengirim lamaran...", "info");

    try {
      const responsBaca = await fetch(URL_LAMARAN);
      if (!responsBaca.ok) {
        throw new Error(`Data pelamar tidak dapat dibaca (HTTP ${responsBaca.status}).`);
      }

      const daftarPelamar = await responsBaca.json();
      if (!Array.isArray(daftarPelamar)) {
        throw new Error("Format data pelamar bukan array JSON.");
      }
      daftarPelamar.push(lamaranBaru);

      const responsSimpan = await fetch(URL_LAMARAN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(daftarPelamar)
      });
      if (!responsSimpan.ok) {
        throw new Error(`Lamaran gagal disimpan (HTTP ${responsSimpan.status}).`);
      }

      const hasilSimpan = await responsSimpan.json();
      if (hasilSimpan.pesan !== "sukses") {
        throw new Error(hasilSimpan.pesan || "Server tidak mengonfirmasi penyimpanan.");
      }

      formLamaran.reset();
      tampilkanPesan(pesanLamaran, "Lamaran berhasil dikirim. Status: Menunggu.", "sukses");
    } catch (galat) {
      tampilkanPesan(pesanLamaran, `Lamaran belum terkirim: ${galat.message}`, "galat");
    } finally {
      tombolKirim.disabled = dataLowongan.length === 0;
    }
  });

  muatLowongan();
}

const formLogin = document.getElementById("form-login");

if (formLogin) {
  const pesanLogin = document.getElementById("pesan-login");
  const tombolLogin = document.getElementById("tombol-login");

  if (sessionStorage.getItem("adminLogin") === "true") {
    tampilkanPesan(pesanLogin, "Sesi admin sudah aktif pada tab ini.", "sukses");
  }

  formLogin.addEventListener("submit", async (peristiwa) => {
    peristiwa.preventDefault();
    tombolLogin.disabled = true;
    tampilkanPesan(pesanLogin, "Memeriksa akun...", "info");

    try {
      const username = formLogin.elements.username.value.trim();
      const password = formLogin.elements.password.value;
      const respons = await fetch("/portal-karir/cgi-bin/login.sh", {
        method: "POST",
        headers: { "Content-Type": "text/plain; charset=utf-8" },
        body: `${username}\n${password}\n`
      });

      if (!respons.ok) {
        throw new Error(`Server mengembalikan HTTP ${respons.status}.`);
      }

      const hasil = (await respons.text()).trim();
      if (hasil !== "sukses") {
        tampilkanPesan(pesanLogin, "Username atau password tidak sesuai.", "galat");
        return;
      }

      sessionStorage.setItem("adminLogin", "true");
      window.location.href = "admin.html";
    } catch (galat) {
      tampilkanPesan(pesanLogin, `Login gagal diproses: ${galat.message}`, "galat");
    } finally {
      tombolLogin.disabled = false;
    }
  });
}

const dashboardAdmin = document.getElementById("dashboard-admin");

if (dashboardAdmin) {
  if (sessionStorage.getItem("adminLogin") !== "true") {
    window.location.replace("login.html");
  } else {
    const formAdminLowongan = document.getElementById("form-admin-lowongan");
    const daftarAdminLowongan = document.getElementById("daftar-admin-lowongan");
    const daftarAdminPelamar = document.getElementById("daftar-admin-pelamar");
    const pesanAdminLowongan = document.getElementById("pesan-admin-lowongan");
    const pesanAdminPelamar = document.getElementById("pesan-admin-pelamar");
    const tombolSimpanLowongan = document.getElementById("tombol-simpan-lowongan");
    const tombolBatalEdit = document.getElementById("tombol-batal-edit");
    const tombolKeluar = document.getElementById("tombol-keluar");
    const STATUS_PELAMAR = ["Menunggu", "Diterima", "Ditolak"];

    let dataLowonganAdmin = [];
    let dataPelamarAdmin = [];
    let idLowonganDiedit = null;
    let prosesSimpanStatus = false;

    async function ambilDaftar(url, namaData) {
      const respons = await fetch(url);
      if (!respons.ok) {
        throw new Error(`Data ${namaData} gagal dibaca (HTTP ${respons.status}).`);
      }

      const hasil = await respons.json();
      if (!Array.isArray(hasil)) {
        throw new Error(`Format data ${namaData} bukan array JSON.`);
      }
      return hasil;
    }

    async function simpanDaftar(url, daftar, namaData) {
      const respons = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(daftar)
      });
      if (!respons.ok) {
        throw new Error(`Data ${namaData} gagal disimpan (HTTP ${respons.status}).`);
      }

      const hasil = await respons.json();
      if (hasil.pesan !== "sukses") {
        throw new Error(hasil.pesan || `Server tidak mengonfirmasi penyimpanan ${namaData}.`);
      }
    }

    function buatTeks(tag, kelas, teks) {
      const elemen = document.createElement(tag);
      if (kelas) {
        elemen.className = kelas;
      }
      elemen.textContent = teks;
      return elemen;
    }

    function tampilkanDaftarLowonganAdmin() {
      daftarAdminLowongan.replaceChildren();

      if (dataLowonganAdmin.length === 0) {
        daftarAdminLowongan.append(
          buatTeks("p", "teks-kosong", "Belum ada lowongan. Tambahkan lowongan melalui formulir.")
        );
        tampilkanPesan(pesanAdminLowongan, "Belum ada lowongan.", "info");
        return;
      }

      dataLowonganAdmin.forEach((lowongan) => {
        if (!lowongan || lowongan.id === undefined || !lowongan.posisi || !lowongan.perusahaan) {
          throw new Error("Data lowongan harus memiliki id, posisi, dan perusahaan.");
        }

        const kartu = document.createElement("article");
        kartu.className = "kartu-admin-lowongan";
        kartu.append(
          buatTeks("h4", "", lowongan.posisi),
          buatTeks(
            "p",
            "",
            `${lowongan.perusahaan} · ${lowongan.lokasi || "Lokasi tidak dicantumkan"} · ${lowongan.tipe || "Tipe tidak dicantumkan"}`
          ),
          buatTeks("p", "", lowongan.deskripsi || "Tidak ada deskripsi.")
        );

        const aksi = document.createElement("div");
        aksi.className = "aksi-kartu-admin";

        const tombolEdit = buatTeks("button", "tombol-kecil", "Edit");
        tombolEdit.type = "button";
        tombolEdit.addEventListener("click", () => mulaiEditLowongan(lowongan));

        const tombolHapus = buatTeks("button", "tombol-kecil tombol-hapus", "Hapus");
        tombolHapus.type = "button";
        tombolHapus.addEventListener("click", () => hapusLowongan(lowongan));

        aksi.append(tombolEdit, tombolHapus);
        kartu.append(aksi);
        daftarAdminLowongan.append(kartu);
      });

      tampilkanPesan(pesanAdminLowongan, `${dataLowonganAdmin.length} lowongan tersimpan.`, "sukses");
    }

    function mulaiEditLowongan(lowongan) {
      idLowonganDiedit = String(lowongan.id);
      formAdminLowongan.elements.id.value = String(lowongan.id);
      formAdminLowongan.elements.posisi.value = lowongan.posisi;
      formAdminLowongan.elements.perusahaan.value = lowongan.perusahaan;
      formAdminLowongan.elements.lokasi.value = lowongan.lokasi || "";
      formAdminLowongan.elements.tipe.value = lowongan.tipe || "";
      formAdminLowongan.elements.deskripsi.value = lowongan.deskripsi || "";
      document.getElementById("judul-form-lowongan").textContent = "Edit lowongan";
      tombolSimpanLowongan.textContent = "Simpan perubahan";
      tombolBatalEdit.hidden = false;
      formAdminLowongan.elements.id.focus();
    }

    function batalEditLowongan() {
      idLowonganDiedit = null;
      formAdminLowongan.reset();
      document.getElementById("judul-form-lowongan").textContent = "Tambah lowongan";
      tombolSimpanLowongan.textContent = "Tambah lowongan";
      tombolBatalEdit.hidden = true;
    }

    async function hapusLowongan(lowongan) {
      if (!window.confirm(`Hapus lowongan "${lowongan.posisi}"?`)) {
        return;
      }

      const daftarBaru = dataLowonganAdmin.filter(
        (item) => String(item.id) !== String(lowongan.id)
      );
      try {
        await simpanDaftar(URL_LOWONGAN, daftarBaru, "lowongan");
        dataLowonganAdmin = daftarBaru;
        if (idLowonganDiedit === String(lowongan.id)) {
          batalEditLowongan();
        }
        tampilkanDaftarLowonganAdmin();
      } catch (galat) {
        tampilkanPesan(pesanAdminLowongan, `Gagal menghapus lowongan: ${galat.message}`, "galat");
      }
    }

    formAdminLowongan.addEventListener("submit", async (peristiwa) => {
      peristiwa.preventDefault();

      const lowonganBaru = {
        id: formAdminLowongan.elements.id.value.trim(),
        posisi: formAdminLowongan.elements.posisi.value.trim(),
        perusahaan: formAdminLowongan.elements.perusahaan.value.trim(),
        lokasi: formAdminLowongan.elements.lokasi.value.trim(),
        tipe: formAdminLowongan.elements.tipe.value.trim(),
        deskripsi: formAdminLowongan.elements.deskripsi.value.trim()
      };

      const indeksEdit = dataLowonganAdmin.findIndex(
        (item) => String(item.id) === idLowonganDiedit
      );
      if (idLowonganDiedit !== null && indeksEdit < 0) {
        tampilkanPesan(pesanAdminLowongan, "Lowongan yang diedit tidak ditemukan. Muat ulang halaman.", "galat");
        return;
      }

      const idDuplikat = dataLowonganAdmin.some(
        (item, indeks) => String(item.id) === lowonganBaru.id && indeks !== indeksEdit
      );
      if (idDuplikat) {
        tampilkanPesan(pesanAdminLowongan, "ID lowongan sudah digunakan. Pilih ID yang berbeda.", "galat");
        return;
      }

      const daftarBaru = [...dataLowonganAdmin];
      if (indeksEdit < 0) {
        daftarBaru.push(lowonganBaru);
      } else {
        daftarBaru[indeksEdit] = lowonganBaru;
      }

      tombolSimpanLowongan.disabled = true;
      tampilkanPesan(pesanAdminLowongan, "Menyimpan lowongan...", "info");
      try {
        await simpanDaftar(URL_LOWONGAN, daftarBaru, "lowongan");
        dataLowonganAdmin = daftarBaru;
        batalEditLowongan();
        tampilkanDaftarLowonganAdmin();
        tampilkanPesan(pesanAdminLowongan, "Lowongan berhasil disimpan.", "sukses");
      } catch (galat) {
        tampilkanPesan(pesanAdminLowongan, `Gagal menyimpan lowongan: ${galat.message}`, "galat");
      } finally {
        tombolSimpanLowongan.disabled = false;
      }
    });

    tombolBatalEdit.addEventListener("click", batalEditLowongan);

    function tampilkanDaftarPelamar() {
      daftarAdminPelamar.replaceChildren();

      if (dataPelamarAdmin.length === 0) {
        daftarAdminPelamar.append(
          buatTeks("p", "teks-kosong", "Belum ada lamaran yang masuk.")
        );
        tampilkanPesan(pesanAdminPelamar, "Belum ada data pelamar.", "info");
        return;
      }

      dataPelamarAdmin.forEach((pelamar, indeks) => {
        if (!pelamar || !pelamar.nama || !pelamar.alamat || !STATUS_PELAMAR.includes(pelamar.status)) {
          throw new Error("Data pelamar tidak lengkap atau memiliki status yang tidak dikenal.");
        }

        const kartu = document.createElement("article");
        kartu.className = "kartu-pelamar";

        const informasi = document.createElement("div");
        informasi.append(
          buatTeks("h3", "", pelamar.nama),
          buatTeks(
            "p",
            "rincian-pelamar",
            `${pelamar.posisi || "Lowongan"} · ${pelamar.perusahaan || "-"} · Umur: ${pelamar.umur}`
          ),
          buatTeks("p", "rincian-pelamar", `Alamat: ${pelamar.alamat}`),
          buatTeks("p", "rincian-pelamar", `Kontak: ${pelamar.kontak || "-"}`),
          buatTeks("p", "rincian-pelamar", `Catatan: ${pelamar.catatan || "-"}`)
        );

        const kendali = document.createElement("div");
        kendali.className = "kendali-status";
        const label = buatTeks("label", "", "Status lamaran");
        const pilihanStatus = document.createElement("select");
        pilihanStatus.setAttribute("aria-label", `Status lamaran ${pelamar.nama}`);

        STATUS_PELAMAR.forEach((status) => {
          const opsi = document.createElement("option");
          opsi.value = status;
          opsi.textContent = status;
          pilihanStatus.append(opsi);
        });
        pilihanStatus.value = pelamar.status;
        label.append(pilihanStatus);

        pilihanStatus.addEventListener("change", async () => {
          if (prosesSimpanStatus) {
            pilihanStatus.value = pelamar.status;
            return;
          }

          const statusLama = pelamar.status;
          const daftarBaru = dataPelamarAdmin.map((item, posisi) => (
            posisi === indeks ? { ...item, status: pilihanStatus.value } : item
          ));

          prosesSimpanStatus = true;
          daftarAdminPelamar.querySelectorAll("select").forEach((elemen) => {
            elemen.disabled = true;
          });
          tampilkanPesan(pesanAdminPelamar, "Menyimpan perubahan status...", "info");

          try {
            await simpanDaftar(URL_LAMARAN, daftarBaru, "pelamar");
            dataPelamarAdmin = daftarBaru;
            tampilkanDaftarPelamar();
            tampilkanPesan(pesanAdminPelamar, "Status pelamar berhasil diperbarui.", "sukses");
          } catch (galat) {
            pilihanStatus.value = statusLama;
            tampilkanPesan(pesanAdminPelamar, `Gagal memperbarui status: ${galat.message}`, "galat");
          } finally {
            prosesSimpanStatus = false;
            daftarAdminPelamar.querySelectorAll("select").forEach((elemen) => {
              elemen.disabled = false;
            });
          }
        });

        kendali.append(label);
        kartu.append(informasi, kendali);
        daftarAdminPelamar.append(kartu);
      });

      tampilkanPesan(pesanAdminPelamar, `${dataPelamarAdmin.length} lamaran tersimpan.`, "sukses");
    }

    async function muatDashboardAdmin() {
      tampilkanPesan(pesanAdminLowongan, "Memuat data...", "info");
      tampilkanPesan(pesanAdminPelamar, "Memuat data...", "info");

      try {
        const [lowongan, pelamar] = await Promise.all([
          ambilDaftar(URL_LOWONGAN, "lowongan"),
          ambilDaftar(URL_LAMARAN, "pelamar")
        ]);
        dataLowonganAdmin = lowongan;
        dataPelamarAdmin = pelamar;
        tampilkanDaftarLowonganAdmin();
        tampilkanDaftarPelamar();
      } catch (galat) {
        tampilkanPesan(pesanAdminLowongan, `Dashboard gagal dimuat: ${galat.message}`, "galat");
        tampilkanPesan(pesanAdminPelamar, `Dashboard gagal dimuat: ${galat.message}`, "galat");
      }
    }

    tombolKeluar.addEventListener("click", () => {
      sessionStorage.removeItem("adminLogin");
      window.location.replace("login.html");
    });

    muatDashboardAdmin();
  }
}
