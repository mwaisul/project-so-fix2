#!/bin/bash

# Mengirim header agar Apache mengenali keluaran skrip sebagai halaman HTML.
echo "Content-Type: text/html"
echo ""

# Menampilkan pesan untuk memastikan Apache dapat menjalankan skrip Shell.
echo "<!doctype html>"
echo "<html lang=\"id\">"
echo "<head><meta charset=\"utf-8\"><title>Uji CGI</title></head>"
echo "<body><h1>Koneksi CGI berhasil</h1><p>Skrip Shell berhasil dijalankan oleh Apache.</p></body>"
echo "</html>"
