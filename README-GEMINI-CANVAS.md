# Akal Kampung Studio lewat Gemini Canvas (pola Grog)

Alur ini **sama konsepnya dengan Grog**: HTML tipis di Canvas, aplikasi lengkap dimuat dari Cloudflare Pages, API Gemini lewat **sesi Google** (bukan kunci AI Studio di UI).

## Ringkas

| Langkah | Apa yang dilakukan |
|--------|---------------------|
| 1 | Deploy folder `akal-kampung-studio` ke Cloudflare Pages |
| 2 | Salin prompt dari `PROMPT-GEMINI-CANVAS.md` (ganti URL Pages) |
| 3 | Tempel ke obrolan baru Gemini → Canvas dibuat |
| 4 | **Share** obrolan → pakai link `/share/...` setiap hari |
| 5 | **LOGIN GMAIL** di app jika diminta, lalu pilih cerita & **BIKIN VIDEO** |

## 1. Deploy ke Cloudflare Pages

1. Buat repo GitHub isi **root** = isi folder `akal-kampung-studio` (`index.html`, `data/`, `k/`, `b/`, `ganti-gmail/`).
2. Cloudflare → Workers & Pages → Create → Pages → Connect Git (atau Direct Upload).
3. Build command: **kosong**. Output directory: **`/`**.
4. Catat URL, mis. `https://akal-kampung-studio.pages.dev`.
5. Cek:
   - `https://URL-KAMU/k/live.js`
   - `https://URL-KAMU/data/cerita-bank.json`

## 2. Buat Canvas di Gemini

1. Buka obrolan **baru** di [Gemini](https://gemini.google.com/).
2. Edit `PROMPT-GEMINI-CANVAS.md`: ganti semua `https://GANTI-DENGAN-URL-PAGES-KAMU` → URL Pages kamu.
3. Salin **seluruh** isi file (termasuk blok HTML) → kirim ke Gemini.
4. Pastikan Gemini membuat **Canvas** (bukan hanya menampilkan kode di chat).

## 3. Share link

- Di obrolan itu: **Share** → salin link `https://gemini.google.com/share/...`
- Bookmark link itu — ini “aplikasi” harian kamu (seperti link Grog).
- **Jangan tutup** tab saat video sedang dibuat.

## 4. Login & kuota

- `apiKey = ""` di HTML **sengaja** — seperti Grog.
- Kalau muncul kotak **LOGIN GMAIL**, tekan → pilih akun → kembali ke tab Share.
- Kuota mengikuti **akun Gemini** (gratis/berbayar), bukan kartu terpisah AI Studio.
- Jika gagal terus: buka `gemini.google.com` di tab lain, coba Gmail lain (akun di bawah 18 tahun kadang ditolak).

## 5. Lokal vs Canvas

| | `localhost` + `serve` | Gemini Canvas + Pages |
|---|------------------------|-------------------------|
| Auth | Kunci API (tombol kanan atas) | Login Google |
| Host app | PC kamu | `live.js` dari Pages |
| Bank cerita | `data/cerita-bank.json` lokal | Sama, dari Pages |

Mode lokal tetap bisa untuk edit cerita cepat; untuk produksi harian tanpa kunci API, pakai **Canvas**.

## Folder lama `akal-kampung-canvas`

Versi ringan (hanya naskah) digantikan oleh **Studio + Canvas** di atas. Yang perlu di-deploy cukup folder `akal-kampung-studio`.