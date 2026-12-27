// Akal Kampung Studio — mode Cerita Kampung 3D (WebGL, tanpa klip AI)
const U = window.__akalUtil;
const A = window.__akalApi;
const K = window.__akalKampung;
const P = window.__akalPemuat || {};

const state = {
  mode: "bank",
  logat: "lugu",
  panjang: "pendek",
  suara: "pria",
  cerita: null,
  nama: { utama: "", tetangga: "", ketiga: "" },
  tokoh: {},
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

/** Canvas harus terlihat (bukan 4px) supaya WebGL + captureStream tidak hitam di Chrome/Gemini. */
function pasangCanvasProses(canvas) {
  const kotak = U.$("kotak-pratinjau-3d");
  const slot = U.$("slot-canvas-3d");
  if (kotak) kotak.hidden = false;
  canvas.removeAttribute("aria-hidden");
  if (slot) {
    slot.replaceChildren(canvas);
    canvas.style.cssText =
      "display:block;width:min(50vw,210px);height:auto;margin:8px auto 4px;border-radius:14px;background:#0a0806;border:1px solid rgba(255,248,235,.12)";
  } else if (!canvas.isConnected) {
    canvas.style.cssText =
      "position:fixed;left:-12000px;top:0;width:360px;height:640px;opacity:1;pointer-events:none";
    document.body.appendChild(canvas);
  }
  void canvas.offsetHeight;
  return () => {
    canvas.remove();
    if (kotak) kotak.hidden = true;
  };
}

function setLangkah(items) {
  const ol = U.$("langkah");
  if (!ol) return;
  ol.innerHTML = items
    .map(
      (x, i) =>
        `<li class="${x.cls || ""}"><span class="no">${i + 1}</span><span>${U.escapeHtml(x.teks)}${x.em ? ` <em>${U.escapeHtml(x.em)}</em>` : ""}</span></li>`
    )
    .join("");
}

function normalLokasi(s) {
  const t = String(s || "").toLowerCase();
  if (/rumah|atap|dapur|ruang/.test(t)) return "rumah";
  if (/jalan|gang|pasar|depan/.test(t)) return "jalan";
  return "kebun";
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
Visual akan digambar mesin 3D kampung (bukan foto AI): cukup siapa di layar dan lokasi.

Balas HANYA JSON valid (tanpa markdown):
{
  "judul": "string pendek",
  "naskah": "teks narator utuh",
  "caption": "caption max 220 karakter + 3-5 hashtag",
  "adegan": [
    {
      "no": 1,
      "narasi": "kalimat narator adegan ini",
      "lokasi": "kebun atau rumah atau jalan",
      "di_layar": ["utama", "tetangga"]
    }
  ]
}
Minimal 4 adegan, maksimal 6. di_layar pakai kunci: utama, tetangga, ketiga.`;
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
Setiap adegan: lokasi (kebun/rumah/jalan) dan siapa di layar (utama/tetangga/ketiga).

Balas HANYA JSON:
{
  "judul": "judul baru boleh mirip",
  "naskah": "narator utuh",
  "caption": "caption baru max 220 karakter",
  "adegan": [
    { "no": 1, "narasi": "...", "lokasi": "kebun", "di_layar": ["utama"] }
  ]
}
4-6 adegan.`;
}

function siapkanTokoh() {
  const bank = state.cerita?.pemeran || {};
  const desk = {
    utama: bank.utama?.deskripsi || "warga kaos #e0a020 celana #2f4a6b topi #4a3520",
    tetangga: bank.tetangga?.deskripsi || "tetangga kaos #b03a2e celana #3a3f47 topi #2c3038",
    ketiga: bank.ketiga?.deskripsi || "warga kaos #5b8a72 celana #3d5660 topi #6d3f55",
  };
  state.tokoh = {
    utama: K.buatTokoh("utama", state.nama.utama || "Tokoh", desk.utama),
    tetangga: K.buatTokoh("tetangga", state.nama.tetangga || "Tetangga", desk.tetangga),
    ketiga: K.buatTokoh("ketiga", state.nama.ketiga || "Warga", desk.ketiga),
  };
  return state.tokoh;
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
  if (!K.dukungWebGL2()) {
    throw new Error("Mode 3D butuh browser dengan WebGL2 (Chrome/Edge terbaru).");
  }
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
    { teks: "Menulis ceritanya", cls: "jalan" },
    { teks: "Merekam suara tokohnya", cls: "" },
    { teks: "Melatih tokohnya", cls: "" },
    { teks: "Menyusun filmnya", cls: "" },
  ];
  setLangkah(langkah);

  const data = await A.teksJson(prompt, key);
  langkah[0].cls = "ok";
  langkah[1].cls = "jalan";
  setLangkah(langkah);

  siapkanTokoh();
  const voice = A.SUARA[state.suara] || "Charon";
  const maksAdegan = state.panjang === "sedang" ? 8 : 5;
  const adegan = (Array.isArray(data.adegan) ? data.adegan : []).slice(0, maksAdegan);
  const paket = [];
  const { mesin, canvas } = K.buatMesin();
  const lepasCanvas = pasangCanvasProses(canvas);
  try {
  for (let i = 0; i < adegan.length; i++) {
    if (state.batal?.signal.aborted) throw new Error("Dibatalkan.");
    const a = adegan[i];
    langkah[1].em = `${i + 1}/${adegan.length}`;
    setLangkah(langkah);
    const { pcm, rate } = await A.suara(a.narasi || ".", voice, key);
    const wav = U.pcmKeWav(pcm, rate);
    const durAudio = pcm.length / rate;
    const lokasi = normalLokasi(a.lokasi);
    const diLayar = K.normalisasiDiLayar(a.di_layar);
    paket.push({ ...a, pcm, rate, wav, durAudio, lokasi, diLayar });
  }

  langkah[1].cls = "ok";
  langkah[1].em = "";
  langkah[2].cls = "jalan";
  langkah[2].em = "tokoh 3D";
  setLangkah(langkah);
  for (let t = 0; t < 24; t++) {
    mesin.adegan({
      lokasi: "kebun",
      diLayar: ["utama", "tetangga"],
      tokoh: state.tokoh,
      elapsed: t / 8,
      dur: 3,
    });
    await U.tidur(40);
  }
  langkah[2].cls = "ok";
  langkah[2].em = "";
  langkah[3].cls = "jalan";
  setLangkah(langkah);

  for (let i = 0; i < paket.length; i++) {
    if (state.batal?.signal.aborted) throw new Error("Dibatalkan.");
    const p = paket[i];
    langkah[3].em = `${i + 1}/${paket.length}`;
    setLangkah(langkah);
    p.klip = await K.rekamAdegan(
      { canvas, mesin },
      { lokasi: p.lokasi, diLayar: p.diLayar, tokoh: state.tokoh },
      Math.max(4, p.durAudio + 0.4)
    );
    if (!p.klip?.size || p.klip.size < 2000) {
      throw new Error(
        "Rekam adegan tanpa gambar — pastikan kotak pratinjau 3D terlihat dan tab tidak diminimize, lalu coba lagi."
      );
    }
  }

  langkah[3].cls = "ok";
  langkah[3].em = "";
  setLangkah(langkah);

  const videoBlob = await rakitVideo(paket, mesin, canvas);
  window.__akalHasil = { ...data, adeganPaket: paket, videoBlob };
  await tampilkanHasil(window.__akalHasil);
  } finally {
    lepasCanvas();
  }
}

function pilihMimeRekam(denganAudio) {
  const daftar = denganAudio
    ? ["video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8", "video/webm"]
    : ["video/webm;codecs=vp8", "video/webm;codecs=vp9", "video/webm"];
  for (const m of daftar) if (MediaRecorder.isTypeSupported(m)) return m;
  return "video/webm";
}

function tungguVideoSiap(v) {
  return new Promise((res, rej) => {
    const cek = () => v.readyState >= 2 && v.videoWidth > 0;
    if (cek()) return res();
    v.onloadeddata = () => (cek() ? res() : rej(new Error("Klip adegan tanpa frame video.")));
    v.onerror = () => rej(new Error("Klip adegan tidak bisa diputar di browser ini."));
  });
}

function gambarFrameDariKlip(ctx, p, W, H, elapsed, dur) {
  ctx.fillStyle = "#1a1410";
  ctx.fillRect(0, 0, W, H);
  const v = videoUntukKlip(p.klip);
  if (v.readyState >= 2 && v.videoWidth) {
    const t = Math.min(Math.max(0, elapsed), Math.max(0.04, v.duration || dur));
    if (Math.abs(v.currentTime - t) > 0.05) v.currentTime = t;
    const iw = v.videoWidth;
    const ih = v.videoHeight;
    const scale = Math.max(W / iw, H / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (W - dw) / 2;
    const dy = (H - dh) / 2;
    ctx.drawImage(v, dx, dy, dw, dh);
  }
}

function gambarFrameWebGL(ctx, glCanvas, mesin, p, W, H, elapsed, dur) {
  mesin.adegan({
    lokasi: p.lokasi,
    diLayar: p.diLayar,
    tokoh: state.tokoh,
    elapsed,
    dur,
  });
  ctx.drawImage(glCanvas, 0, 0, W, H);
}

async function ujiDimensiBlob(blob) {
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  const url = URL.createObjectURL(blob);
  v.src = url;
  await new Promise((res, rej) => {
    v.onloadeddata = () => res();
    v.onerror = () => rej(new Error("File video tidak bisa dibuka."));
  });
  const ok = v.videoWidth > 0 && v.videoHeight > 0;
  URL.revokeObjectURL(url);
  if (!ok) throw new Error("Video tanpa gambar — ulangi dengan tab Gemini terbuka (lihat pratinjau 3D).");
}

/** Salin frame WebGL langsung ke canvas 2D (lebih andal di Gemini daripada decode klip WebM). */
async function rakitVideo(paket, mesin, glCanvas) {
  const W = glCanvas.width;
  const H = glCanvas.height;
  const rek = document.createElement("canvas");
  rek.width = W;
  rek.height = H;
  const ctx = rek.getContext("2d");
  rek.style.cssText =
    "position:fixed;left:0;top:0;width:min(50vw,210px);height:auto;opacity:1;pointer-events:none;z-index:9990";

  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = new AC();
  const dest = ac.createMediaStreamDestination();
  const vidStream = rek.captureStream(0);
  const vtrack = vidStream.getVideoTracks()[0];
  const tracks = [...vidStream.getVideoTracks(), ...dest.stream.getAudioTracks()];
  const mixed = new MediaStream(tracks);
  const mime = pilihMimeRekam(true);
  const rec = new MediaRecorder(mixed, { mimeType: mime, videoBitsPerSecond: 4_500_000 });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const selesai = new Promise((res) => {
    rec.onstop = () => res(new Blob(chunks, { type: mime }));
  });

  const kirimFrame = (p, elapsed, dur) => {
    gambarFrameWebGL(ctx, glCanvas, mesin, p, W, H, elapsed, dur);
    if (vtrack?.requestFrame) vtrack.requestFrame();
  };

  document.body.appendChild(rek);
  void rek.offsetHeight;
  kirimFrame(paket[0], 0, 3);
  await new Promise((r) => requestAnimationFrame(r));
  kirimFrame(paket[0], 1 / 24, 3);
  rec.start(100);
  await U.tidur(80);

  try {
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
          kirimFrame(p, elapsed, dur);
          if (elapsed < dur + 0.08) requestAnimationFrame(loop);
        };
        src.start();
        requestAnimationFrame(loop);
      });
      await U.tidur(120);
    }
    await U.tidur(300);
    rec.stop();
    await ac.close();
    const webm = await selesai;
    if (!webm.size) throw new Error("Video kosong — jangan minimalkan tab saat proses, coba lagi.");
    let out = webm;
    try {
      out = await A.webmKeMp4(webm);
    } catch (e) {
      console.warn("MP4 gagal, pakai WebM:", e);
    }
    await ujiDimensiBlob(out);
    return out;
  } finally {
    rek.remove();
  }
}

const klipVideoCache = new WeakMap();

function videoUntukKlip(blob) {
  let v = klipVideoCache.get(blob);
  if (!v) {
    v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.src = URL.createObjectURL(blob);
    v.load();
    klipVideoCache.set(blob, v);
  }
  return v;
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

async function tampilkanHasil(h) {
  layar("layar-hasil");
  U.tampil("batal-proses", false);
  U.$("judul-hasil").textContent = h.judul || "Cerita kampung";
  U.$("naskah").textContent = h.naskah || "";
  const wrap = U.$("pratinjau-adegan");
  const list = h.adeganPaket || [];
  wrap.innerHTML = list
    .map(
      (a, i) =>
        `<div class="adegan-satu"><b>Adegan ${a.no ?? i + 1}</b><video muted playsinline loop src="${a.klip ? URL.createObjectURL(a.klip) : ""}" style="width:100%;border-radius:10px;background:#000"></video><p>${U.escapeHtml(a.narasi || "")}</p></div>`
    )
    .join("");
  wrap.querySelectorAll("video[src]").forEach((el) => {
    el.load();
    el.play().catch(() => {});
  });
  const vid = U.$("video-hasil");
  if (vid && h.videoBlob) {
    let blob = h.videoBlob;
    if (!String(blob.type).includes("mp4")) {
      try {
        blob = await A.webmKeMp4(blob);
        h.videoBlob = blob;
      } catch {
        /* tampilkan webm */
      }
    }
    if (vid._akalUrl) URL.revokeObjectURL(vid._akalUrl);
    const url = URL.createObjectURL(blob);
    vid._akalUrl = url;
    vid.muted = false;
    vid.playsInline = true;
    vid.controls = true;
    vid.preload = "auto";
    vid.setAttribute("playsinline", "");
    vid.src = url;
    vid.load();
    vid.onloadeddata = () => {
      if (vid.videoWidth < 1) {
        U.$("judul-hasil").textContent =
          (h.judul || "Cerita kampung") + " — gambar tidak terbaca; coba UNDUH VIDEO";
      }
    };
    vid.onerror = () => {
      U.$("judul-hasil").textContent =
        (h.judul || "Cerita kampung") + " — pratinjau gagal: coba UNDUH VIDEO (.mp4)";
    };
    vid.play().catch(() => {});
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
  U.$("unduh-video")?.addEventListener("click", async () => {
    const h = window.__akalHasil;
    if (!h?.videoBlob) return;
    const nama = `${(h.judul || "akal-kampung").replace(/\s+/g, "-")}`;
    let blob = h.videoBlob;
    let ext = blob.type.includes("mp4") ? "mp4" : "webm";
    if (ext === "webm") {
      try {
        blob = await A.webmKeMp4(blob);
        ext = "mp4";
      } catch {
        /* unduh webm */
      }
    }
    U.unduhBlob(blob, `${nama}.${ext}`);
  });
  U.$("unduh-paket")?.addEventListener("click", async () => {
    const h = window.__akalHasil;
    if (!h?.adeganPaket) return;
    let i = 0;
    for (const a of h.adeganPaket) {
      i++;
      U.unduhBlob(a.wav, `adegan-${i}.wav`);
      if (a.klip) U.unduhBlob(a.klip, `adegan-${i}.webm`);
      await U.tidur(350);
    }
    if (h.naskah) {
      U.unduhBlob(new Blob([h.naskah], { type: "text/plain" }), "naskah.txt");
    }
  });
}

init();
