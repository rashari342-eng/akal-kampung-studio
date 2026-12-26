# Prompt Gemini Canvas — Akal Kampung Studio (tanpa kunci API)

Ganti `https://GANTI-DENGAN-URL-PAGES-KAMU` dengan URL Cloudflare Pages kamu **sebelum** menempel ke Gemini (lihat `README-GEMINI-CANVAS.md`).

Tes cepat: buka `https://…/k/live.js` dan `https://…/data/cerita-bank.json` di browser — keduanya harus terbaca.

---

Buatkan Canvas berupa **satu file HTML** (buka di Canvas, **bukan** blok kode di obrolan). Isinya kode di bawah, **persis** sama karakter demi karakter. Jangan menambah, menghapus, merapikan, atau memberi komentar apa pun.

```html
<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Akal Kampung Studio</title>
</head>
<body style="margin:0;background:#1a1410;color:#f5efe6;font:16px system-ui,sans-serif">
<p id="ak-awal" style="padding:40px 24px;text-align:center">Memuat Akal Kampung Studio…</p>
<script>
const apiKey = "";
window.__akalPemuat = { kunci: apiKey, kanal: "canvas", sumber: "" };
</script>
<script src="https://GANTI-DENGAN-URL-PAGES-KAMU/k/live.js"></script>
</body>
</html>
```

Setelah Canvas jadi, **bagikan obrolan** (Share) supaya alat bisa dibuka lewat link `gemini.google.com/share/...` seperti Grog Motion — cukup login Google, tanpa tempel kunci API di halaman.