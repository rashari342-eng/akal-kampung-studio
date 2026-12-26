# Akal Kampung Studio 1.3 — mesin video (port Grog-style)

**Build:** `akal-studio-1.3.0-sinema` · folder `b/v2-27122601`

## Yang berubah

| Lama (1.2) | Baru (1.3) |
|------------|------------|
| Gambar AI + zoom (Ken Burns) | **Klip video AI** lewat **Gemini Omni 1.2** (`interactions` API) |
| Unduh `.webm` | Unduh **`.mp4`** (Mediabunny, 540×960) |
| Adegan 5–7 | Adegan 4–6 (pendek) / hingga 8 (panjang) |

Kalau Omni ditolak kuota, Studio otomatis **fallback**: gambar + animasi pendek (bukan klip penuh).

## Upload ke GitHub (agar Gemini memuat versi baru)

Unggah folder ini ke repo `rashari342-eng/akal-kampung-studio`:

1. `k/live.js` (sudah menunjuk `v2-27122601`)
2. Seluruh folder `b/v2-27122601/` (3 file: `pustaka.js`, `app.js`)

Tunggu 2–5 menit → buka link Share Gemini → **COBA LAGI** (Ctrl+F5).

## Catatan produksi

- Satu film = **banyak klip Omni** + TTS → bisa **5–15 menit**, jangan tutup tab.
- Pakai **Panjang: Sedang** untuk target ~70–80 detik (mirip contoh MP4 Anda).
- Akun Gemini harus punya akses **Omni / video** (sama kuota dengan alat motion lain).

## Belum sama 100% dengan Grog

Grog memakai mesin proprietary (7 MB+). Versi 1.3 memakai **API Omni resmi** + rakitan Mediabunny — gaya mendekati contoh Anda, bukan salinan byte-per-byte Grog.