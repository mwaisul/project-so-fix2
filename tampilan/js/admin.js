const URL_LOWONGAN = "/portal-karir/cgi-bin/lowongan.sh";
const URL_LAMARAN = "/portal-karir/cgi-bin/lamaran.sh";
const URL_AKUN = "/portal-karir/cgi-bin/akun.sh";

function tampilkanPesan(elemen, teks, jenis) {
  elemen.textContent = teks;
  elemen.dataset.jenis = jenis;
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
    const formAdminAkun = document.getElementById("form-admin-akun");
    const pesanAdminAkun = document.getElementById("pesan-admin-akun");
    const tombolSimpanAkun = document.getElementById("tombol-simpan-akun");
    const STATUS_PELAMAR = ["Menunggu", "Diterima", "Ditolak"];

    let dataLowonganAdmin = [];
    let dataPelamarAdmin = [];
    let idLowonganDiedit = null;
    let prosesSimpanStatus = false;

    formAdminAkun.addEventListener("submit", async (peristiwa) => {
      peristiwa.preventDefault();

      const passwordSekarang = formAdminAkun.elements.password_sekarang.value;
      const usernameBaru = formAdminAkun.elements.username_baru.value.trim();
      const passwordBaru = formAdminAkun.elements.password_baru.value;
      const konfirmasiPassword = formAdminAkun.elements.konfirmasi_password_baru.value;

      if (passwordBaru !== konfirmasiPassword) {
        tampilkanPesan(pesanAdminAkun, "Konfirmasi password baru tidak cocok.", "galat");
        return;
      }
      if (!usernameBaru && !passwordBaru) {
        tampilkanPesan(pesanAdminAkun, "Isi username baru atau password baru.", "galat");
        return;
      }

      tombolSimpanAkun.disabled = true;
      tampilkanPesan(pesanAdminAkun, "Menyimpan perubahan akun...", "info");

      try {
        const respons = await fetch(URL_AKUN, {
          method: "POST",
          headers: { "Content-Type": "text/plain; charset=utf-8" },
          body: `${passwordSekarang}\n${usernameBaru}\n${passwordBaru}\n`
        });
        const hasil = (await respons.text()).trim();
        if (!respons.ok || hasil !== "sukses") {
          throw new Error(hasil || `Server mengembalikan HTTP ${respons.status}.`);
        }

        formAdminAkun.reset();
        tampilkanPesan(
          pesanAdminAkun,
          "Akun berhasil diperbarui. Perubahan berlaku saat login berikutnya.",
          "sukses"
        );
      } catch (galat) {
        tampilkanPesan(pesanAdminAkun, `Gagal memperbarui akun: ${galat.message}`, "galat");
      } finally {
        tombolSimpanAkun.disabled = false;
      }
    });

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
