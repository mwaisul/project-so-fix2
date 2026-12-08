#!/bin/bash

DIREKTORI_PROYEK="$(cd "$(dirname "$0")/.." && pwd)"
FILE="$DIREKTORI_PROYEK/database/admin.json"

kirim_respons() {
  echo "Status: $1"
  echo "Content-Type: text/plain; charset=utf-8"
  echo ""
  echo "$2"
}

if [ "$REQUEST_METHOD" != "POST" ]; then
  kirim_respons "405 Method Not Allowed" "Metode tidak diizinkan."
  exit 0
fi

# Urutan input: password saat ini, username baru, lalu password baru.
IFS= read -r password_sekarang
IFS= read -r username_baru
IFS= read -r password_baru

if [ ! -r "$FILE" ] || [ ! -w "$FILE" ]; then
  kirim_respons "500 Internal Server Error" "Berkas akun tidak dapat dibaca atau disimpan."
  exit 0
fi

username_lama=$(sed -n 's/.*"username"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$FILE")
password_lama=$(sed -n 's/.*"password"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$FILE")

if [ -z "$username_lama" ] || [ -z "$password_lama" ]; then
  kirim_respons "500 Internal Server Error" "Format berkas akun tidak valid."
  exit 0
fi

if [ "$password_sekarang" != "$password_lama" ]; then
  kirim_respons "403 Forbidden" "Password saat ini tidak sesuai."
  exit 0
fi

if [ -z "$username_baru" ]; then
  username_baru="$username_lama"
else
  if [ "${#username_baru}" -lt 3 ] || [ "${#username_baru}" -gt 100 ]; then
    kirim_respons "400 Bad Request" "Username harus berisi 3-100 karakter."
    exit 0
  fi

  case "$username_baru" in
    [A-Za-z0-9]*) ;;
    *)
      kirim_respons "400 Bad Request" "Username harus dimulai dengan huruf atau angka."
      exit 0
      ;;
  esac

  case "$username_baru" in
    *[!A-Za-z0-9._-]*)
      kirim_respons "400 Bad Request" "Username hanya boleh memakai huruf, angka, titik, garis bawah, atau tanda hubung."
      exit 0
      ;;
  esac
fi

if [ -z "$password_baru" ]; then
  password_baru="$password_lama"
else
  if [ "${#password_baru}" -lt 8 ] || [ "${#password_baru}" -gt 100 ]; then
    kirim_respons "400 Bad Request" "Password baru harus berisi 8-100 karakter."
    exit 0
  fi

  case "$password_baru" in
    *[!A-Za-z0-9]*)
      kirim_respons "400 Bad Request" "Password baru hanya boleh memakai huruf dan angka."
      exit 0
      ;;
  esac
fi

if [ "$username_baru" = "$username_lama" ] && [ "$password_baru" = "$password_lama" ]; then
  kirim_respons "400 Bad Request" "Tidak ada perubahan akun."
  exit 0
fi

if printf '[{"username":"%s","password":"%s"}]\n' "$username_baru" "$password_baru" > "$FILE"; then
  kirim_respons "200 OK" "sukses"
else
  kirim_respons "500 Internal Server Error" "Akun gagal disimpan."
fi
