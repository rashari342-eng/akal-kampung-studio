# Studio gagal muat (layar COBA LAGI)

## Penyebab
GitHub Pages pakai subfolder `/akal-kampung-studio/` — file `k/live.js` lama salah hitung path.

## Cara tercepat (tanpa push dari PC)

1. Buka editor GitHub:  
   https://github.com/rashari342-eng/akal-kampung-studio/edit/main/k/live.js

2. Ganti **3 bagian** ini (Ctrl+F):

| Cari | Ganti dengan |
|------|----------------|
| `const HOS = skrip?.src ? new URL(skrip.src).origin : "";` | `const AKAR = skrip?.src ? new URL(skrip.src).href.replace(/\/k\/live\.js(\?.*)?$/i, "") : "";` |
| `host: HOS, build: "akal-studio-1.2.0"` | `host: AKAR, build: "akal-studio-1.2.1"` |
| Semua `HOS` di fungsi `sekali()` (3 tempat: `if (!HOS)` dan `${HOS}/b/`) | pakai `AKAR` |

3. **Commit changes** → pesan: `Perbaiki path GitHub Pages subfolder`

4. Tunggu ±2 menit, buka lagi link Gemini → **COBA LAGI**

## Kalau push dari PC error “fetch first”

Jalankan **`TARIK-DARI-GITHUB.bat`** dulu (folder ini), lalu **`PUSH-KE-GITHUB.bat`**.

Atau CMD di folder proyek:

```
git pull --rebase origin main
git push origin main
```

Kalau masih bentrok dan tidak ada edit penting di PC:

```
git fetch origin
git reset --hard origin/main
```

Lalu salin `k\live.js` dari versi yang sudah diperbaiki, commit, push.