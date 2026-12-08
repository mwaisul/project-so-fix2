#!/bin/bash

# Menentukan berkas data dari lokasi skrip, bukan direktori kerja Apache.
DIREKTORI_PROYEK="$(cd "$(dirname "$0")/.." && pwd)"
FILE="$DIREKTORI_PROYEK/database/lowongan.json"

# GET mengirimkan isi array JSON lowongan apa adanya ke browser.
if [ "$REQUEST_METHOD" = "GET" ]; then
  if [ -r "$FILE" ]; then
    echo "Content-Type: application/json; charset=utf-8"
    echo ""
    cat "$FILE"
  else
    echo "Status: 500 Internal Server Error"
    echo "Content-Type: application/json; charset=utf-8"
    echo ""
    echo "{\"pesan\":\"Berkas lowongan tidak dapat dibaca.\"}"
  fi
else
  # POST menerima array JSON lengkap dari JavaScript dan menimpa berkas.
  if [ "$REQUEST_METHOD" = "POST" ]; then
    read -r data

    if [ -z "$data" ]; then
      echo "Status: 400 Bad Request"
      echo "Content-Type: application/json; charset=utf-8"
      echo ""
      echo "{\"pesan\":\"Data lowongan kosong.\"}"
    else
      if echo "$data" > "$FILE"; then
        echo "Content-Type: application/json; charset=utf-8"
        echo ""
        echo "{\"pesan\":\"sukses\"}"
      else
        echo "Status: 500 Internal Server Error"
        echo "Content-Type: application/json; charset=utf-8"
        echo ""
        echo "{\"pesan\":\"Berkas lowongan gagal disimpan.\"}"
      fi
    fi
  else
    # Metode lain tidak mengubah data dan mengembalikan status yang jelas.
    echo "Status: 405 Method Not Allowed"
    echo "Content-Type: application/json; charset=utf-8"
    echo ""
    echo "{\"pesan\":\"Metode tidak diizinkan.\"}"
  fi
fi
