#!/bin/bash

# Menentukan berkas akun dari lokasi skrip, bukan direktori kerja Apache.
DIREKTORI_PROYEK="$(cd "$(dirname "$0")/.." && pwd)"
FILE="$DIREKTORI_PROYEK/database/admin.json"

# Endpoint login hanya menerima kiriman POST berisi username dan password
# pada dua baris teks terpisah.
if [ "$REQUEST_METHOD" = "POST" ]; then
  IFS= read -r username
  IFS= read -r password

  if [ ! -r "$FILE" ]; then
    echo "Status: 500 Internal Server Error"
    echo "Content-Type: text/plain; charset=utf-8"
    echo ""
    echo "Data akun tidak dapat diperiksa."
  else
    username_akun=$(sed -n 's/.*"username"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$FILE")
    password_akun=$(sed -n 's/.*"password"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$FILE")

    echo "Content-Type: text/plain; charset=utf-8"
    echo ""
    if [ "$username" = "$username_akun" ] && [ "$password" = "$password_akun" ]; then
      echo "sukses"
    else
      echo "gagal"
    fi
  fi
else
  # Menolak metode selain POST agar endpoint login tidak dipakai dengan cara lain.
  echo "Status: 405 Method Not Allowed"
  echo "Content-Type: text/plain; charset=utf-8"
  echo ""
  echo "Metode tidak diizinkan."
fi
