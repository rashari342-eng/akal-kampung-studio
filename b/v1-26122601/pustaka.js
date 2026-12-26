// Akal Kampung Studio — utilitas & panggilan Gemini (kode asli, untuk pemakaian pribadi)
window.__akalUtil = {
  $(id) {
    return document.getElementById(id);
  },
  pilihGrup(root, onPick) {
    if (!root) return null;
    root.querySelectorAll("button[data-v]").forEach((btn) => {
      btn.addEventListener("click", () => {
        root.querySelectorAll("button").forEach((b) => b.classList.remove("pilih"));
        btn.classList.add("pilih");
        onPick(btn.dataset.v);
      });
    });
    const cur = root.querySelector("button.pilih");
    return cur ? cur.dataset.v : null;
  },
  tampil(id, ya) {
    const el = typeof id === "string" ? document.getElementById(id) : id;
    if (el) el.hidden = !ya;
  },
  salin(teks) {
    return navigator.clipboard.writeText(teks);
  },
  parseJsonAman(teks) {
    const potong = teks.match(/\{[\s\S]*\}/);
    if (!potong) return null;
    try {
      return JSON.parse(potong[0]);
    } catch {
      return null;
    }
  },
  escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  },
  unduhBlob(blob, nama) {
    const u = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = u;
    a.download = nama;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 5000);
  },
  b64KeBytes(b64) {
    const bin = atob(b64);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  },
  pcmDariInline(dataB64, mime) {
    let u = window.__akalUtil.b64KeBytes(dataB64);
    let rate = Number((/rate=(\d+)/.exec(mime || "") || [])[1] || 24000);
    const D = new DataView(u.buffer, u.byteOffset, u.length);
    const nama = (o) => String.fromCharCode(u[o], u[o + 1], u[o + 2], u[o + 3]);
    if (u.length > 44 && nama(0) === "RIFF") {
      for (let o = 12; o + 8 <= u.length; ) {
        const k = nama(o);
        const n = D.getUint32(o + 4, true);
        if (k === "fmt ") rate = D.getUint32(o + 12, true);
        if (k === "data") {
          u = u.subarray(o + 8, n ? Math.min(u.length, o + 8 + n) : u.length);
          break;
        }
        o += 8 + n + (n & 1);
      }
    }
    const pcm = new Float32Array(u.length >> 1);
    const dv = new DataView(u.buffer, u.byteOffset, u.length);
    for (let i = 0; i < pcm.length; i++) pcm[i] = dv.getInt16(i * 2, true) / 32768;
    return { pcm, rate };
  },
  pcmKeWav(pcm, rate) {
    const n = pcm.length;
    const buf = new ArrayBuffer(44 + n * 2);
    const v = new DataView(buf);
    const w = (o, s) => {
      for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
    };
    w(0, "RIFF");
    v.setUint32(4, 36 + n * 2, true);
    w(8, "WAVE");
    w(12, "fmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, rate, true);
    v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    w(36, "data");
    v.setUint32(40, n * 2, true);
    let o = 44;
    for (let i = 0; i < n; i++) {
      const s = Math.max(-1, Math.min(1, pcm[i]));
      v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      o += 2;
    }
    return new Blob([buf], { type: "audio/wav" });
  },
  audioBufferDariPcm(ctx, pcm, rate) {
    const b = ctx.createBuffer(1, pcm.length, rate);
    b.getChannelData(0).set(pcm);
    return b;
  },
  tidur(ms) {
    return new Promise((r) => setTimeout(r, ms));
  },
  simpanKunci(k) {
    try {
      if (k) localStorage.setItem("akal_kunci_gemini", k);
      else localStorage.removeItem("akal_kunci_gemini");
    } catch {
      /* private mode */
    }
  },
  bacaKunci() {
    try {
      return localStorage.getItem("akal_kunci_gemini") || "";
    } catch {
      return "";
    }
  },
  kunciGabung() {
    const P = window.__akalPemuat || {};
    return (
      (typeof window.__KEY === "string" && window.__KEY) ||
      P.kunci ||
      window.__AKAL_KEY ||
      window.__akalUtil.bacaKunci() ||
      ""
    ).trim();
  },
};

window.__akalApi = {
  MODEL: {
    teks: ["gemini-2.5-flash", "gemini-2.0-flash"],
    suara: ["gemini-2.5-flash-preview-tts"],
    gambar: ["gemini-2.5-flash-image", "gemini-2.0-flash-preview-image-generation"],
  },
  SUARA: { pria: "Charon", wanita: "Kore" },
  url(model, key) {
    const k = key ?? window.__akalUtil.kunciGabung();
    return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(k)}`;
  },
  async belumLogin(key) {
    const k = key ?? window.__akalUtil.kunciGabung();
    const models = window.__akalApi.MODEL.teks;
    const status = async (contents) => {
      try {
        const r = await fetch(window.__akalApi.url(models[0], k), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents }),
        });
        return r.status;
      } catch {
        return 0;
      }
    };
    if ((await status([])) !== 403) return false;
    await window.__akalUtil.tidur(1200);
    return (await status([{ role: "user", parts: [{ text: "Balas OK." }] }])) === 403;
  },
  bagian(j) {
    const c = j?.candidates?.[0]?.content?.parts;
    return Array.isArray(c) ? c : [];
  },
  async panggil(models, body, key, { coba = 3, jeda = 2200 } = {}) {
    const k = (key ?? window.__akalUtil.kunciGabung()).trim();
    const isi = JSON.stringify(body);
    let akhir = "Gagal memanggil API";
    for (let put = 0; put < coba; put++) {
      for (const m of models) {
        let r;
        try {
          r = await fetch(window.__akalApi.url(m, k), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: isi,
          });
        } catch (e) {
          akhir = String(e.message || e);
          continue;
        }
        const txt = await r.text();
        let j = null;
        try {
          j = JSON.parse(txt);
        } catch {
          /* */
        }
        if (r.ok && j) return j;
        akhir = (j && j.error && j.error.message) || txt.slice(0, 180) || `HTTP ${r.status}`;
        if (r.status === 400) throw new Error(akhir);
      }
      if (put + 1 < coba) await window.__akalUtil.tidur(jeda);
    }
    throw new Error(akhir);
  },
  async teksJson(prompt, key) {
    const j = await window.__akalApi.panggil(
      window.__akalApi.MODEL.teks,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.82, maxOutputTokens: 8192 },
      },
      key
    );
    const teks = window.__akalApi.bagian(j).map((p) => p.text || "").join("");
    const data = window.__akalUtil.parseJsonAman(teks);
    if (!data) throw new Error("Model tidak mengembalikan JSON adegan.");
    return data;
  },
  async suara(teks, voiceName, key) {
    const bersih = String(teks).replace(/["\u201c\u201d]/g, "").trim();
    const j = await window.__akalApi.panggil(
      window.__akalApi.MODEL.suara,
      {
        contents: [{ role: "user", parts: [{ text: `Bacakan dengan jelas, santai, Bahasa Indonesia:\n${bersih}` }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
        },
      },
      key,
      { coba: 4, jeda: 2800 }
    );
    const p = window.__akalApi.bagian(j).find((x) => x.inlineData && x.inlineData.data);
    if (!p) throw new Error("Tidak ada audio dari model suara.");
    return window.__akalUtil.pcmDariInline(p.inlineData.data, p.inlineData.mimeType);
  },
  async gambar(prompt, key) {
    const penuh = `${prompt}\nGaya: ilustrasi digital hangat, pedesaan Indonesia, tanpa teks di gambar, 9:16 vertikal.`;
    let pakai4k = true;
    for (let k = 0; k < 3; k++) {
      const imageConfig = pakai4k ? { aspectRatio: "9:16", imageSize: "2K" } : { aspectRatio: "9:16" };
      let j;
      try {
        j = await window.__akalApi.panggil(
          window.__akalApi.MODEL.gambar,
          {
            contents: [{ role: "user", parts: [{ text: k ? `${penuh}\n\nBalas hanya dengan gambar.` : penuh }] }],
            generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig },
          },
          key,
          { coba: 2, jeda: 3000 }
        );
      } catch (e) {
        if (pakai4k && String(e.message).includes("400")) {
          pakai4k = false;
          k--;
          continue;
        }
        throw e;
      }
      const p = window.__akalApi.bagian(j).find((x) => x.inlineData && x.inlineData.data);
      if (p) {
        const img = new Image();
        img.src = `data:${p.inlineData.mimeType};base64,${p.inlineData.data}`;
        await img.decode();
        return { img, type: p.inlineData.mimeType, b64: p.inlineData.data };
      }
    }
    throw new Error("Model gambar tidak mengembalikan gambar.");
  },
};