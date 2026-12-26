# Git belum terpasang di PC

Pesan **Git belum terpasang** artinya Windows tidak menemukan perintah `git`.

## Pasang (sekali saja)

1. Buka https://git-scm.com/download/win
2. Jalankan installer (Next saja, kecuali langkah PATH):
3. Pilih **"Git from the command line and also from 3rd-party software"** (supaya CMD kenal `git`)
4. Selesai instalasi, **tutup semua jendela CMD**, lalu buka lagi

## Cek

Buka CMD, ketik:

```text
git --version
```

Harus muncul versi, misalnya `git version 2.47.x`.

## Push proyek

1. Ekstrak **akal-kampung-studio-git.zip** ke `E:\A1STUDIRILIS\akal-kampung-studio`
2. Pastikan ada folder tersembunyi `.git` (View > Show hidden items)
3. Dobel-klik **PUSH-KE-GITHUB.bat** atau **PUSH-CUMA-GIT.bat**
4. Login GitHub di browser jika diminta — akun **rashari342-eng**

## Error aneh: 'tle', 'et', 'errorlevel'

Itu biasanya file `.bat` rusak saat salin/ekstrak. Unduh zip terbaru dari agent, ekstrak lagi, atau pakai bat yang baru di folder ini (hanya huruf ASCII).