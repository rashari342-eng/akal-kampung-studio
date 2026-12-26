# GitHub — `rashari342-eng/akal-kampung-studio`

## Push dari PC

**Prasyarat:** Git for Windows terpasang (`git --version` di CMD harus jalan). Kalau belum, baca **PASANG-GIT.md**.

1. Folder di `E:\A1STUDIRILIS\akal-kampung-studio` (ikut `.git` kalau disalin dari agent / zip `akal-kampung-studio-git.zip`).
2. **Dobel-klik** `PUSH-KE-GITHUB.bat` (atau `PUSH-CUMA-GIT.bat` jika lebih sederhana).
3. Login browser pakai akun **rashari342-eng** jika Git minta kredensial.

### Error 403 — `denied to raufashari`

Git memakai akun GitHub yang tersimpan di PC (bukan `rashari342-eng`).

1. Jalankan **`GANTI-AKUN-GITHUB.bat`** di folder proyek.
2. Lalu **`PUSH-KE-GITHUB.bat`** lagi; saat browser terbuka, pilih / masuk **rashari342-eng**.
3. Alternatif manual (CMD): hapus entri **git:https://github.com** di *Control Panel → Credential Manager → Windows Credentials*, lalu push lagi.

Repo: **https://github.com/rashari342-eng/akal-kampung-studio**

## Cloudflare Pages

Workers & Pages → Connect to Git → repo di atas → build kosong, output `/`.

## Update berikutnya

Edit lalu jalankan `PUSH-KE-GITHUB.bat` lagi.