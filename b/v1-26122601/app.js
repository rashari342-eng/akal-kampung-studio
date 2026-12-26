// Akal Kampung Studio — alur utama
const U = window.__akalUtil;
const A = window.__akalApi;
const P = window.__akalPemuat || {};

const state = {
  mode: "bank",
  logat: "lugu",
  panjang: "pendek",
  suara: "pria",
  cerita: null,
  nama: { utama: "", tetangga: "", ketiga: "" },
  batal: null,
};

function kunci() {
  return (U.kunciGabung && U.kunciGabung()) || (P.kunci || window.__KEY || window.__AKAL_KEY || U.bacaKunci() || "").trim();
}

const modeCanvas = P.kanal === "canvas" || /(^|\.)gemini\.google\.com$/i.test(location.hostname || "");

function urlLoginGmail() {
  const asal = P.host || "";
  return asal ? `${asal.replace(/\/$/, "")}/ganti-gmail/` : "https://gemini.google.com/";
}

function layar(nama) {
  ["layar-isi", "layar-bank", "layar-pemeran", "layar-tunggu", "layar-hasil"].forEach((id) =>
    U.tampil(id, id === nama)
  );
}

function setLangkah(items) {
  const ol = U.$("langkah");
  if (!ol) return;
  ol.innerHTML = items
    .map(
      (x, i) =>
        `<li class="${x.cls || ""}"><span class="no">${i + 1}</span><span>${U.escapeHtml(x.teks)}</span></li>`
    )
    .join("");
}

function bangunPromptTopik(topik) {
  const detik = state.panjang === "sedang" ? "70" : "40";
  const gaya =
    state.logat === "jenaka"
      ? "Jenaka halus, akal kampung, tidak menyakitkan."
      : "Lugu, hangat, seperti cerita bapak/ibuk di beranda.";
  return `Kamu penulis naskah reel vertikal kanal "Akal Kampung" (@akalkampungstudio).
Topik: ${topik}
Gaya: ${gaya}
Panjang baca ±${detik} detik (Bahasa Indonesia).
Struktur: hook → cerita singkat → punchline/akal → kalimat penutup (pertanyaan ke penonton).

Balas HANYA JSON valid (tanpa markdown):
{
  "judul": "string pendek",
  "naskah": "teks narator utuh",
  "caption": "caption max 220 karakter + 3-5 hashtag",
  "adegan": [
    { "no": 1, "narasi": "kalimat narator adegan ini", "visual": "petunjuk gambar adegan" }
  ]
}
Minimal 5 adegan, maksimal 7. Jangan menyebut merek lain.`;
}

function bangunPromptBank(c, nama) {
  const detik = state.panjang === "sedang" ? "70" : "40";
  const gaya = state.logat === "jenaka" ? "jenaka halus" : "lugu hangat";
  return `Kamu penulis reel "Akal Kampung". Tulis ulang cerita kampung berikut dengan nama pemeran yang baru.
Judul asli: ${c.judul}
Garis besar / hook: ${c.tanya}
Penutup wajib mirip makna: ${c.tutup}
Caption referensi (sesuaikan nama): ${c.caption}

Pemeran (pakai nama ini di narasi):
- Tokoh utama: ${nama.utama} — ${c.pemeran?.utama?.deskripsi || "warga kampung"}
- Tetangga: ${nama.tetangga} — ${c.pemeran?.tetangga?.deskripsi || "tetangga"}
- Tokoh ketiga (jika perlu): ${nama.ketiga} — ${c.pemeran?.ketiga?.deskripsi || "warga"}

Gaya: ${gaya}. Panjang baca ±${detik} detik. Bahasa Indonesia.
Jangan menyalin kalimat persis dari caption referensi; buat narasi segar dengan plot yang sama.

Balas HANYA JSON:
{
  "judul": "judul baru boleh mirip",
  "naskah": "narator utuh",
  "caption": "caption baru max 220 karakter",
  "adegan": [
    { "no": 1, "narasi": "...", "visual": "deskripsi shot ilustrasi 9:16, tanpa teks" }
  ]
}
5-7 adegan.`;
}

async function muatBank() {
  const grid = U.$("grid-cerita");
  if (!grid || grid.dataset.muat === "1") return;
  const base = P.host || "";
  const url = `${base}/data/cerita-bank.json`;
  let list;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    list = await r.json();
  } catch (e) {
    grid.innerHTML = `<p class="galat">Gagal memuat bank cerita (${U.escapeHtml(String(e.message))}). Pastikan file data/cerita-bank.json ikut ter-deploy.</p>`;
    return;
  }
  grid.dataset.muat = "1";
  grid.innerHTML = list
    .map(
      (c) =>
        `<button type="button" class="kartu-cerita" data-id="${U.escapeHtml(c.id)}">
      <b>${U.escapeHtml(c.judul)}</b>
      <small>${U.escapeHtml(c.tanya || "")}</small>
    </button>`
    )
    .join("");
  grid.querySelectorAll(".kartu-cerita").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = list.find((x) => x.id === btn.dataset.id);
      if (!item) return;
      state.cerita = item;
      state.nama.utama = item.pemeran?.utama?.nama || "Tokoh";
      state.nama.tetangga = item.pemeran?.tetangga?.nama || "Tetangga";
      state.nama.ketiga = item.pemeran?.ketiga?.nama || "Warga";
      U.$("judul-cerita").textContent = item.judul;
      U.$("nama-utama").value = state.nama.utama;
      U.$("nama-tetangga").value = state.nama.tetangga;
      U.$("nama-ketiga").value = state.nama.ketiga;
      layar("layar-pemeran");
    });
  });
  window.__akalBank = list;
}

function bacaNamaDariForm() {
  state.nama.utama = (U.$("nama-utama")?.value || "").trim().slice(0, 24);
  state.nama.tetangga = (U.$("nama-tetangga")?.value || "").trim().slice(0, 24);
  state.nama.ketiga = (U.$("nama-ketiga")?.value || "").trim().slice(0, 24);
}

async function jalanProduksi({ prompt }) {
  const key = kunci();
  if (!key && !modeCanvas) {
    U.tampil("catatan-kunci", true);
    throw new Error("Kunci API Gemini belum diisi. Buka Pengaturan kunci.");
  }
  if (!key && modeCanvas && (await A.belumLogin(""))) {
    U.tampil("catatan-login", true);
    throw new Error("Belum login Gemini. Tekan LOGIN GMAIL, pilih akun, lalu buka lagi link Share Canvas ini.");
  }
  state.batal = new AbortController();
  layar("layar-tunggu");
  U.tampil("galat-tunggu", false);
  U.tampil("batal-proses", true);
  const langkah = [
    { teks: "Menulis naskah & adegan", cls: "jalan" },
    { teks: "Merekam suara narator", cls: "" },
    { teks: "Menggambar tiap adegan", cls: "" },
    { teks: "Merakit video vertikal", cls: "" },
  ];
  setLangkah(langkah);

  const data = await A.teksJson(prompt, key);
  langkah[0].cls = "ok";
  langkah[1].cls = "jalan";
  setLangkah(langkah);

  const voice = A.SUARA[state.suara] || "Charon";
  const adegan = (Array.isArray(data.adegan) ? data.adegan : []).slice(0, 7);
  const paket = [];

  for (let i = 0; i < adegan.length; i++) {
    if (state.batal?.signal.aborted) throw new Error("Dibatalkan.");
    const a = adegan[i];
    langkah[1].teks = `Merekam suara (${i + 1}/${adegan.length})`;
    setLangkah(langkah);
    const { pcm, rate } = await A.suara(a.narasi || ".", voice, key);
    const wav = U.pcmKeWav(pcm, rate);
    if (i === 0) {
      langkah[1].cls = "ok";
      langkah[2].cls = "jalan";
      setLangkah(langkah);
    }
    langkah[2].teks = `Menggambar adegan (${i + 1}/${adegan.length})`;
    setLangkah(langkah);
    const visual = `${a.visual || a.narasi}. Tokoh kampung Indonesia, suasana pedesaan.`;
    const g = await A.gambar(visual, key);
    paket.push({ ...a, pcm, rate, wav, gambar: g });
  }
  langkah[2].cls = "ok";
  langkah[3].cls = "jalan";
  setLangkah(langkah);

  const videoBlob = await rakitVideo(paket);
  langkah[3].cls = "ok";
  setLangkah(langkah);

  window.__akalHasil = { ...data, adeganPaket: paket, videoBlob };
  tampilkanHasil(window.__akalHasil);
}

async function rakitVideo(paket) {
  const W = 720;
  const H = 1280;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = new AC();
  const dest = ac.createMediaStreamDestination();
  const vidStream = canvas.captureStream(30);
  const tracks = [...vidStream.getVideoTracks(), ...dest.stream.getAudioTracks()];
  const mixed = new MediaStream(tracks);
  const mime =
    MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
      ? "video/webm;codecs=vp9,opus"
      : "video/webm";
  const rec = new MediaRecorder(mixed, { mimeType: mime, videoBitsPerSecond: 4_500_000 });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const selesai = new Promise((res) => {
    rec.onstop = () => res(new Blob(chunks, { type: mime }));
  });
  rec.start(100);
  await U.tidur(80);

  for (let i = 0; i < paket.length; i++) {
    if (state.batal?.signal.aborted) break;
    const p = paket[i];
    const buf = U.audioBufferDariPcm(ac, p.pcm, p.rate);
    const dur = buf.duration;
    await new Promise((resolve) => {
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.connect(dest);
      src.onended = () => resolve();
      const t0 = performance.now();
      const loop = () => {
        const elapsed = (performance.now() - t0) / 1000;
        gambarFrameKenBurns(ctx, p.gambar.img, W, H, Math.min(1, elapsed / Math.max(0.01, dur)));
        if (elapsed < dur + 0.08) requestAnimationFrame(loop);
      };
      src.start();
      requestAnimationFrame(loop);
    });
    await U.tidur(180);
  }
  await U.tidur(300);
  rec.stop();
  await ac.close();
  return selesai;
}

function gambarFrameKenBurns(ctx, img, W, H, prog) {
  const zoom = 1 + prog * 0.08;
  const ox = prog * 0.03 * W;
  ctx.fillStyle = "#1a1410";
  ctx.fillRect(0, 0, W, H);
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const scale = Math.max(W / iw, H / ih) * zoom;
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (W - dw) / 2 - ox;
  const dy = (H - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
  const g = ctx.createLinearGradient(0, H * 0.55, 0, H);
  g.addColorStop(0, "rgba(26,20,16,0)");
  g.addColorStop(1, "rgba(26,20,16,.75)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

async function mulaiDariTopik() {
  const topik = (U.$("topik")?.value || "").trim();
  U.$("galat-isi").textContent = "";
  if (topik.length < 8) {
    U.$("galat-isi").textContent = "Topik minimal 8 karakter.";
    return;
  }
  U.$("judul-tunggu").textContent = topik.slice(0, 90);
  try {
    await jalanProduksi({ prompt: bangunPromptTopik(topik) });
  } catch (e) {
    galatProses(e);
  }
}

async function mulaiDariBank() {
  bacaNamaDariForm();
  if (!state.cerita) return;
  if (!state.nama.utama || !state.nama.tetangga) {
    U.$("galat-pemeran").textContent = "Isi minimal nama tokoh utama dan tetangga.";
    return;
  }
  U.$("galat-pemeran").textContent = "";
  U.$("judul-tunggu").textContent = state.cerita.judul;
  try {
    await jalanProduksi({ prompt: bangunPromptBank(state.cerita, state.nama) });
  } catch (e) {
    galatProses(e);
  }
}

function galatProses(e) {
  U.tampil("galat-tunggu", true);
  U.$("pesan-galat").textContent = String(e.message || e);
  U.tampil("batal-proses", false);
  setLangkah([]);
}

function tampilkanHasil(h) {
  layar("layar-hasil");
  U.tampil("batal-proses", false);
  U.$("judul-hasil").textContent = h.judul || "Cerita kampung";
  U.$("naskah").textContent = h.naskah || "";
  const wrap = U.$("pratinjau-adegan");
  const list = h.adeganPaket || [];
  wrap.innerHTML = list
    .map(
      (a, i) =>
        `<div class="adegan-satu"><b>Adegan ${a.no ?? i + 1}</b><img alt="" src="data:${a.gambar.type};base64,${a.gambar.b64}" /><p>${U.escapeHtml(a.narasi || "")}</p></div>`
    )
    .join("");
  const vid = U.$("video-hasil");
  if (vid && h.videoBlob) {
    vid.src = URL.createObjectURL(h.videoBlob);
  }
}

function simpanKunciDariUi() {
  const v = (U.$("input-kunci")?.value || "").trim();
  U.simpanKunci(v);
  window.__AKAL_KEY = v;
  P.kunci = v;
  U.tampil("catatan-kunci", !v);
  U.tampil("modal-kunci", false);
}

async function refreshLogin() {
  if (!modeCanvas) return;
  U.tampil("catatan-login", await A.belumLogin(""));
}

function init() {
  window.__akalSiap = true;
  const v = U.$("versi");
  if (v && P.build) v.textContent = P.build.replace("akal-studio-", "");

  if (modeCanvas) {
    U.tampil("modal-kunci", false);
    if (U.$("buka-kunci")) U.$("buka-kunci").hidden = true;
    U.tampil("catatan-kunci", false);
    refreshLogin();
    U.$("login-gmail")?.addEventListener("click", () => {
      if (!window.open(urlLoginGmail(), "_blank")) {
        const g = U.$("galat-isi");
        if (g) g.textContent = "Tab login tidak terbuka. Buka gemini.google.com, login Gmail, lalu buka lagi link Share.";
      }
    });
  } else {
    const k0 = kunci();
    if (U.$("input-kunci")) U.$("input-kunci").value = k0;
    U.tampil("catatan-kunci", !k0);
  }

  U.pilihGrup(U.$("logat"), (val) => {
    state.logat = val;
  });
  U.pilihGrup(U.$("panjang"), (val) => {
    state.panjang = val;
  });
  U.pilihGrup(U.$("suara"), (val) => {
    state.suara = val;
  });
  U.pilihGrup(U.$("mode"), (val) => {
    state.mode = val;
    U.tampil("blok-topik", val === "topik");
    U.tampil("blok-bank", val === "bank");
    if (val === "bank") muatBank();
  });

  U.$("buka-bank")?.addEventListener("click", () => {
    layar("layar-bank");
    muatBank();
  });
  U.$("kembali-isi")?.addEventListener("click", () => layar("layar-isi"));
  U.$("kembali-bank")?.addEventListener("click", () => layar("layar-bank"));
  U.$("bikin-topik")?.addEventListener("click", mulaiDariTopik);
  U.$("bikin-video")?.addEventListener("click", mulaiDariBank);
  U.$("ulang")?.addEventListener("click", () => {
    state.mode === "bank" ? mulaiDariBank() : mulaiDariTopik();
  });
  U.$("kembali")?.addEventListener("click", () => {
    if (state.cerita) layar("layar-pemeran");
    else layar("layar-isi");
  });
  U.$("lagi")?.addEventListener("click", () => {
    layar(state.mode === "bank" ? "layar-bank" : "layar-isi");
  });
  U.$("batal-proses")?.addEventListener("click", () => {
    state.batal?.abort();
    layar("layar-isi");
  });
  U.$("buka-kunci")?.addEventListener("click", () => U.tampil("modal-kunci", true));
  U.$("tutup-kunci")?.addEventListener("click", () => U.tampil("modal-kunci", false));
  U.$("simpan-kunci")?.addEventListener("click", simpanKunciDariUi);

  U.$("salin-naskah")?.addEventListener("click", async () => {
    const h = window.__akalHasil;
    if (h?.naskah) await U.salin(h.naskah);
  });
  U.$("salin-caption")?.addEventListener("click", async () => {
    const h = window.__akalHasil;
    if (h?.caption) await U.salin(h.caption);
  });
  U.$("unduh-video")?.addEventListener("click", () => {
    const h = window.__akalHasil;
    if (h?.videoBlob) U.unduhBlob(h.videoBlob, `${(h.judul || "akal-kampung").replace(/\s+/g, "-")}.webm`);
  });
  U.$("unduh-paket")?.addEventListener("click", async () => {
    const h = window.__akalHasil;
    if (!h?.adeganPaket) return;
    let i = 0;
    for (const a of h.adeganPaket) {
      i++;
      U.unduhBlob(a.wav, `adegan-${i}.wav`);
      const imgBlob = await (await fetch(`data:${a.gambar.type};base64,${a.gambar.b64}`)).blob();
      U.unduhBlob(imgBlob, `adegan-${i}.png`);
      await U.tidur(350);
    }
    if (h.naskah) {
      U.unduhBlob(new Blob([h.naskah], { type: "text/plain" }), "naskah.txt");
    }
  });
}

init();