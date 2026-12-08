function tampilkanPesan(elemen, teks, jenis) {
  elemen.textContent = teks;
  elemen.dataset.jenis = jenis;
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
