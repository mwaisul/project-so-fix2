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
