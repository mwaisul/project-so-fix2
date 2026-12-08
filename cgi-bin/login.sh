#!/bin/bash

# Menentukan berkas akun dari lokasi skrip, bukan direktori kerja Apache.
DIREKTORI_PROYEK="$(cd "$(dirname "$0")/.." && pwd)"
FILE="$DIREKTORI_PROYEK/database/admin.json"

# Endpoint login hanya menerima kiriman POST berisi username dan password
# pada dua baris teks terpisah.
if [ "$REQUEST_METHOD" = "POST" ]; then
  read -r username
  read -r password

  # Memastikan data akun dapat dibaca sebelum memeriksa kredensial.
  if [ -r "$FILE" ]; then
    cat "$FILE" >/dev/null
    read -r akun_json < "$FILE"

    # Mencocokkan input dengan objek admin di dalam array JSON.
    if [ "$akun_json" = "[{\"username\":\"$username\",\"password\":\"$password\"}]" ]; then
      echo "Content-Type: text/plain; charset=utf-8"
      echo ""
      echo "sukses"
    else
      echo "Content-Type: text/plain; charset=utf-8"
      echo ""
      echo "gagal"
    fi
  else
    echo "Status: 500 Internal Server Error"
    echo "Content-Type: text/plain; charset=utf-8"
    echo ""
    echo "Berkas admin tidak dapat dibaca."
  fi
else
  # Menolak metode selain POST agar endpoint login tidak dipakai dengan cara lain.
  echo "Status: 405 Method Not Allowed"
  echo "Content-Type: text/plain; charset=utf-8"
  echo ""
  echo "Metode tidak diizinkan."
fi
