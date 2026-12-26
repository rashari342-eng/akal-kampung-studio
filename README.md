# Akal Kampung Studio

Aplikasi web **pribadi** untuk kanal [@akalkampungstudio](https://www.youtube.com/@akalkampungstudio): bank cerita kampung, ganti nama tokoh, lalu otomatis naskah + suara Gemini + gambar + video vertikal (.webm).

Ini **bukan** salinan Grog Motion — alur UI mirip yang kamu bedah, tetapi kode dan rendering 2D/gambar AI sendiri.

## Yang kamu butuhkan

1. **Kunci API Google Gemini** (Google AI Studio) dengan akses ke:
   - teks (`gemini-2.5-flash` atau sejenis),
   - TTS (`gemini-2.5-flash-preview-tts`),
   - gambar (`gemini-2.5-flash-image` atau sejenis).
2. Browser desktop **Chrome/Edge** (rekomendasi untuk `MediaRecorder` + audio).
3. Menjalankan folder lewat **HTTP** (bukan `file://` mentah), karena modul ES dan `fetch` bank cerita.

## Cara jalan di PC (Windows)

Salin folder `akal-kampung-studio` ke misalnya `E:\A1STUDIRILIS\AKAL KAMPUNG\akal-kampung-studio`, lalu di terminal:

```bash
cd "E:/A1STUDIRILIS/AKAL KAMPUNG/akal-kampung-studio"
npx --yes serve -l 8787
```

Buka `http://localhost:8787` → **Kunci API** → simpan → **PILIH CERITA KAMPUNG** atau topik bebas → **BIKIN VIDEO**.

Tunggu beberapa menit (5–7 adegan = banyak panggilan API). Hasil: unduh `.webm` atau paket WAV+PNG untuk edit di Vortex/CapCut.

## Gemini Canvas (seperti Grog — tanpa kunci API)

Untuk workflow harian cukup **login Google** di link Share Gemini:

1. Deploy folder ini ke **Cloudflare Pages** (lihat `README-GEMINI-CANVAS.md`).
2. Salin prompt di `PROMPT-GEMINI-CANVAS.md` → obrolan baru Gemini → **Share** link.
3. Bank cerita + video vertikal sama seperti di localhost; kuota mengikuti akun Gemini.

Mode **localhost** di bawah tetap berguna untuk mengedit `data/cerita-bank.json` dengan kunci AI Studio.

## Deploy GitHub Pages / Cloudflare Pages

- Unggah **seluruh isi folder** (termasuk `data/cerita-bank.json`, `k/`, `b/`, `ganti-gmail/`).
- `index.html` di root.
- Untuk Pages saja (uji): bisa simpan kunci lewat UI. Untuk Canvas: **jangan** isi kunci di HTML publik.

## Mengubah cerita

Edit `data/cerita-bank.json` — struktur per item:

- `judul`, `id`, `tanya`, `caption`, `tutup`
- `pemeran.utama|tetangga|ketiga`: `nama`, `deskripsi`, `suara` (deskripsi dipakai di prompt gambar/naskah)

## Biaya & batasan

- Biaya mengikuti **kuota/kartu** kunci API kamu.
- Video dirakit di browser (720×1280, WebM); untuk kualitas broadcast, unduh paket aset dan finishing di editor video.
- Jika model gambar/suara ditolak (region/kuota), pesan galat muncul di layar tunggu — coba lagi atau ganti model di `b/v1-26122601/pustaka.js` (`__akalApi.MODEL`).

## Privasi

Kunci hanya di `localStorage` browser yang kamu pakai. Jangan unggah screenshot yang memperlihatkan kunci API.