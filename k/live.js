// Akal Kampung Studio — pemuat
(() => {
  const skrip = document.currentScript;
  const AKAR = skrip?.src ? new URL(skrip.src).href.replace(/\/k\/live\.js(\?.*)?$/i, "") : "";
  const DIR = "v3-kampung-3d";
  const P = window.__akalPemuat || (window.__akalPemuat = {});
  const BUILD = "akal-studio-2.0.5-kampung3d";
  if (P.build && P.build !== BUILD) {
    P.pustaka = false;
    P.gl = false;
  }
  Object.assign(P, { dir: DIR, host: AKAR, build: BUILD, status: "memuat", galat: "", coba: 0, ms: 0, pustaka: false, gl: false });
  // Pola Grog Canvas: kunci kosong di HTML; Gemini mengisi window.__KEY lewat proxy sesi Google.
  if (P.kunci) {
    window.__KEY = P.kunci;
    window.__AKAL_KEY = P.kunci;
  }

  const KEPALA = `<style>
  :root { --emas:#e8a54b; --gelap:#1a1410; --kartu:rgba(255,248,235,.06); --garis:rgba(255,248,235,.14); --redup:#b8a894; }
  *{box-sizing:border-box}
  html,body{margin:0;background:var(--gelap);color:#f5efe6;font:16px/1.45 "Segoe UI",system-ui,sans-serif}
  body{background:radial-gradient(900px 500px at 50% -120px,rgba(232,165,75,.12),transparent 70%),var(--gelap);min-height:100vh}
  main{max-width:520px;margin:0 auto;padding:18px 16px 56px}
  h1{font-size:26px;line-height:1.1;margin:4px 0 6px;font-weight:800}
  h1 span{color:var(--emas)}
  p.sub{color:var(--redup);margin:0 0 16px}
  h2{font-size:14px;font-weight:700;margin:18px 0 8px;color:#ebe0d0}
  .kartu{background:var(--kartu);border:1px solid var(--garis);border-radius:16px;padding:12px}
  textarea,input[type=text],input[type=password]{width:100%;background:rgba(0,0,0,.35);color:#fff;border:1px solid var(--garis);border-radius:12px;padding:11px 12px;font:inherit;outline:none}
  textarea{min-height:88px;resize:vertical}
  .pilihan{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .pilihan button{background:var(--kartu);border:1.5px solid var(--garis);border-radius:12px;padding:10px;color:#f5efe6;font:inherit;font-weight:600;cursor:pointer;text-align:left}
  .pilihan button small{display:block;font-weight:400;color:var(--redup);font-size:11px;margin-top:2px}
  .pilihan button.pilih{border-color:var(--emas);box-shadow:0 0 0 3px rgba(232,165,75,.16)}
  .aksi{display:block;width:100%;margin-top:18px;background:var(--emas);color:#2a1808;border:0;border-radius:999px;padding:16px;font:800 16px system-ui,sans-serif;cursor:pointer}
  .aksi:disabled{opacity:.5;cursor:not-allowed}
  .polos{display:block;width:100%;margin-top:10px;background:transparent;color:#ebe0d0;border:1px solid var(--garis);border-radius:999px;padding:12px;font:600 14px system-ui,sans-serif;cursor:pointer}
  .galat{color:#ff9a8a;font-size:13px;min-height:18px;margin:6px 2px 0}
  ol.langkah{list-style:none;margin:0;padding:0}
  ol.langkah li{display:flex;gap:10px;padding:11px 2px;border-bottom:1px solid var(--garis);color:var(--redup);align-items:center}
  ol.langkah li:last-child{border-bottom:0}
  ol.langkah .no{width:26px;height:26px;border-radius:50%;border:1.5px solid var(--garis);display:grid;place-items:center;font-weight:700;font-size:12px;flex:none}
  ol.langkah li.jalan{color:#fff}.langkah li.jalan .no,.langkah li.jalan .no{border-color:var(--emas);color:var(--emas)}
  ol.langkah li.jalan .no{border-color:var(--emas);color:var(--emas)}
  ol.langkah li.ok{color:#ebe0d0}
  ol.langkah li.ok .no{background:var(--emas);border-color:var(--emas);color:#2a1808}
  .adegan-satu{border-top:1px solid var(--garis);padding:10px 0}
  .adegan-satu img{width:100%;border-radius:12px;margin:8px 0;display:block}
  .adegan-satu b{color:var(--emas);font-size:12px}
  #naskah{white-space:pre-wrap;font-size:14px;line-height:1.5;color:#ebe0d0}
  .kecil{color:var(--redup);font-size:11.5px;margin-top:12px;text-align:center}
  .catatan{background:#2d2218;border:2px solid var(--emas);border-radius:14px;padding:12px;margin:12px 0;font-size:13px}
  .catatan b{display:block;color:var(--emas);margin-bottom:4px}
  .bar-atas{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px}
  .link-kunci{background:none;border:0;color:var(--emas);font:inherit;font-weight:700;cursor:pointer;text-decoration:underline}
  .grid-cerita{display:grid;gap:10px;margin-top:8px}
  .kartu-cerita{text-align:left;background:var(--kartu);border:1px solid var(--garis);border-radius:14px;padding:12px;color:#f5efe6;cursor:pointer;font:inherit}
  .kartu-cerita:hover{border-color:rgba(232,165,75,.45)}
  .kartu-cerita b{display:block;font-size:15px;margin-bottom:4px}
  .kartu-cerita small{color:var(--redup);font-size:12px}
  .form-nama label{display:block;font-size:12px;color:var(--redup);margin:10px 0 4px}
  #video-hasil{width:100%;border-radius:14px;margin-top:10px;background:#000}
  #modal-kunci{position:fixed;inset:0;background:rgba(0,0,0,.7);display:grid;place-items:center;padding:20px;z-index:9999}
  #modal-kunci .kotak{max-width:400px;width:100%;background:#2a2118;border:1px solid var(--garis);border-radius:16px;padding:16px}
  [hidden]{display:none!important}
  </style>`;

  const BADAN = `<main>
  <div class="bar-atas">
    <p class="kecil" style="margin:0;text-align:left">Studio <span id="versi">1.2.0</span></p>
    <button type="button" class="link-kunci" id="buka-kunci">Kunci API</button>
  </div>
  <div id="modal-kunci" hidden>
    <div class="kotak">
      <b style="color:var(--emas)">Kunci API Gemini (pribadi)</b>
      <p class="sub" style="font-size:13px">Disimpan hanya di browser ini (localStorage). Jangan dibagikan.</p>
      <input type="password" id="input-kunci" placeholder="AIza…" autocomplete="off" />
      <button type="button" class="aksi" id="simpan-kunci">SIMPAN</button>
      <button type="button" class="polos" id="tutup-kunci">Tutup</button>
    </div>
  </div>
  <div class="catatan" id="catatan-login" hidden>
    <b>Pakai akun Google Gemini</b>
    <p>Mode Canvas (seperti Grog): tanpa tempel kunci API. Login Gmail dulu, lalu bikin video dari link Share ini.</p>
    <button type="button" class="aksi" id="login-gmail" style="margin-top:10px">LOGIN GMAIL</button>
    <p class="kecil" style="text-align:left;margin-top:10px">Sudah login tapi masih gagal? Buka tab baru ke gemini.google.com, pilih Gmail lain (mis. umur akun &lt;18 ditolak), lalu kembali ke Share.</p>
  </div>
  <div class="catatan" id="catatan-kunci" hidden>
    <b>API belum diisi</b>
    <p>Mode lokal: buat kunci di Google AI Studio, lalu tap <strong>Kunci API</strong> di kanan atas.</p>
  </div>
  <section id="layar-isi">
    <h1>Akal <span>Kampung</span> Studio</h1>
    <p class="sub">Cerita Kampung 3D: naskah → suara → tokoh WebGL → film vertikal ~9:16 (tanpa gambar/klip AI per adegan).</p>
    <h2>Sumber cerita</h2>
    <div class="pilihan" id="mode">
      <button type="button" class="pilih" data-v="bank">Bank cerita<small>12 template + ganti nama</small></button>
      <button type="button" data-v="topik">Topik bebas<small>kamu yang tentukan</small></button>
    </div>
    <div id="blok-bank">
      <button type="button" class="aksi" id="buka-bank">PILIH CERITA KAMPUNG</button>
    </div>
    <div id="blok-topik" hidden>
      <h2>Topik</h2>
      <div class="kartu"><textarea id="topik" maxlength="2000" placeholder="Contoh: kenapa jerami ditutup kebun cabai"></textarea></div>
      <p class="galat" id="galat-isi"></p>
      <button type="button" class="aksi" id="bikin-topik">BIKIN VIDEO DARI TOPIK</button>
    </div>
    <h2>Gaya & suara</h2>
    <div class="pilihan" id="logat">
      <button type="button" class="pilih" data-v="lugu">Lugu<small>hangat jelas</small></button>
      <button type="button" data-v="jenaka">Jenaka<small>akal halus</small></button>
    </div>
    <motion/>
    <div class="pilihan" id="panjang">
      <button type="button" class="pilih" data-v="pendek">Pendek<small>±40 detik</small></button>
      <button type="button" data-v="sedang">Sedang<small>±70 detik</small></button>
    </div>
    <div class="pilihan" id="suara">
      <button type="button" class="pilih" data-v="pria">Narator pria<small>Charon</small></button>
      <button type="button" data-v="wanita">Narator wanita<small>Kore</small></button>
    </div>
    <p class="kecil">Untuk @akalkampungstudio. Satu film = teks + suara per adegan + render WebGL (biasanya 3–8 menit). Chrome/Edge + WebGL2. Jangan tutup tab.</p>
  </section>
  <section id="layar-bank" hidden>
    <h1>Pilih <span>cerita</span></h1>
    <p class="sub">Ketuk satu judul. Kamu bisa ubah nama tokoh di layar berikutnya.</p>
    <div class="grid-cerita" id="grid-cerita"></div>
    <button type="button" class="polos" id="kembali-isi">Kembali</button>
  </section>
  <section id="layar-pemeran" hidden>
    <h1>Pemeran <span>cerita</span></h1>
    <p class="sub" id="judul-cerita"></p>
    <div class="kartu form-nama">
      <label>Nama tokoh utama (max 24)</label>
      <input type="text" id="nama-utama" maxlength="24" />
      <label>Nama tetangga</label>
      <input type="text" id="nama-tetangga" maxlength="24" />
      <label>Nama tokoh ketiga</label>
      <input type="text" id="nama-ketiga" maxlength="24" />
    </div>
    <p class="galat" id="galat-pemeran"></p>
    <button type="button" class="aksi" id="bikin-video">BIKIN VIDEO</button>
    <button type="button" class="polos" id="kembali-bank">Ganti cerita</button>
  </section>
  <section id="layar-tunggu" hidden>
    <h1>Sedang <span>dibuat</span></h1>
    <p class="sub" id="judul-tunggu">Reel kamu sedang diproses.</p>
    <div class="kartu"><ol class="langkah" id="langkah"></ol></div>
    <div id="kotak-pratinjau-3d" class="kartu" hidden style="margin-top:12px">
      <p class="sub" style="margin:0 0 8px;font-size:13px">Pratinjau 3D — warga kubus warna-warni (bukan klip foto AI). Jangan minimalkan tab saat langkah &quot;Menyusun filmnya&quot;.</p>
      <div id="slot-canvas-3d"></div>
    </div>
    <button type="button" class="polos" id="batal-proses">Batalkan</button>
    <div id="galat-tunggu" hidden>
      <p class="galat" id="pesan-galat"></p>
      <button type="button" class="aksi" id="ulang">COBA LAGI</button>
      <button type="button" class="polos" id="kembali">Kembali</button>
    </div>
  </section>
  <section id="layar-hasil" hidden>
    <h1>Video <span>jadi</span></h1>
    <p class="sub" id="judul-hasil"></p>
    <video id="video-hasil" controls playsinline></video>
    <button type="button" class="aksi" id="unduh-video">UNDUH VIDEO (.mp4)</button>
    <button type="button" class="polos" id="unduh-paket">UNDUH WAV + KLIP + NASKAH</button>
    <h2>Naskah</h2>
    <div class="kartu"><p id="naskah"></p></div>
    <h2>Adegan</h2>
    <div class="kartu" id="pratinjau-adegan"></div>
    <button type="button" class="polos" id="salin-naskah">Salin naskah</button>
    <button type="button" class="polos" id="salin-caption">Salin caption</button>
    <button type="button" class="polos" id="lagi">Bikin lagi</button>
  </section>
</main>`.replace('<motion/>', '<h2>Panjang</h2>');

  const skripMuat = (src) =>
    new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src;
      s.crossOrigin = "anonymous";
      s.onload = res;
      s.onerror = () => {
        s.remove();
        rej(new Error("gagal memuat " + src));
      };
      document.head.appendChild(s);
    });
  const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

  document.head.insertAdjacentHTML("beforeend", KEPALA);
  document.body.removeAttribute("style");
  const awal = document.getElementById("ak-awal");
  if (awal) awal.remove();
  document.body.insertAdjacentHTML("afterbegin", BADAN);

  const tirai = document.createElement("div");
  tirai.style.cssText =
    "position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#1a1410;color:#f5efe6;font:16px system-ui";
  const kata = document.createElement("p");
  kata.textContent = "Memuat Studio…";
  const tombol = document.createElement("button");
  tombol.type = "button";
  tombol.textContent = "COBA LAGI";
  tombol.hidden = true;
  tombol.style.cssText = "border:0;border-radius:14px;padding:14px 26px;font-weight:700;background:#e8a54b;color:#2a1808;cursor:pointer";
  tirai.append(kata, tombol);
  document.body.appendChild(tirai);

  function queryMuat() {
    const v = encodeURIComponent(String(P.build || "1").replace(/^akal-studio-/, ""));
    return P.coba ? `?coba=${P.coba}&v=${v}` : `?v=${v}`;
  }

  async function sekali() {
    if (!AKAR) throw new Error("buka lewat http(s), bukan file mentah tanpa server");
    const q = queryMuat();
    if (!P.pustaka) {
      await skripMuat(`${AKAR}/b/${DIR}/pustaka.js${q}`);
      P.pustaka = true;
    }
    if (!P.gl) {
      await skripMuat(`${AKAR}/b/${DIR}/kampung-gl.js${q}`);
      P.gl = true;
    }
    await import(`${AKAR}/b/${DIR}/app.js${q}`);
  }

  async function muat() {
    tombol.hidden = true;
    for (let i = 0; i < 3; i++) {
      try {
        await sekali();
        tirai.remove();
        return;
      } catch (e) {
        P.galat = String((e && e.message) || e);
        if (window.__akalSiap) {
          tirai.remove();
          return;
        }
        await tidur(1000 * (i + 1));
      }
    }
    kata.textContent = "Gagal memuat. Cek internet & jalankan lewat server lokal/Pages.";
    tombol.hidden = false;
  }
  tombol.onclick = muat;
  muat();
})();