// Akal Kampung — renderer adegan 3D ringan (WebGL2), pola visual Cerita Kampung tanpa gambar AI.
(() => {
  const parseHex = (s, def) => {
    const m = String(s || "").match(/#([0-9a-fA-F]{6})/);
    if (!m) return def;
    const h = m[1];
    return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
  };

  const lokasiBg = {
    kebun: { langit: [0.55, 0.78, 0.95], tanah: [0.35, 0.58, 0.28] },
    rumah: { langit: [0.48, 0.62, 0.88], tanah: [0.42, 0.36, 0.28] },
    jalan: { langit: [0.5, 0.7, 0.92], tanah: [0.45, 0.4, 0.32] },
  };

  function buatTokoh(id, nama, deskripsi) {
    const d = String(deskripsi || "");
    const hex = [...d.matchAll(/#([0-9a-fA-F]{6})/g)].map((x) => x[0]);
    return {
      id,
      nama: nama || id,
      kaos: parseHex(hex[0], [0.85, 0.55, 0.2]),
      celana: parseHex(hex[1], [0.2, 0.35, 0.55]),
      topi: parseHex(hex[2], [0.38, 0.3, 0.22]),
      kulit: [0.76, 0.58, 0.42],
    };
  }

  function gambarTokoh(mesin, v, p, x, bob, th) {
    const { tmp } = mesin;
    const swayL = Math.sin(x * 2 + bob * 8) * 0.08;
    // kaki
    skala(tmp.s, 0.42, 0.95, 0.28);
    translasi(tmp.t, x, 0.48 + bob, 0);
    kalikan(tmp.m, tmp.t, tmp.s);
    kalikan(tmp.mvp, p, kalikan(new Float32Array(16), v, tmp.m));
    mesin.gambarKubus(tmp.mvp, th.celana);
    // badan
    skala(tmp.s, 0.48, 0.55, 0.32);
    translasi(tmp.t, x, 1.1 + bob, 0);
    kalikan(tmp.m, tmp.t, tmp.s);
    kalikan(tmp.mvp, p, kalikan(new Float32Array(16), v, tmp.m));
    mesin.gambarKubus(tmp.mvp, th.kaos);
    // lengan
    for (const s of [-1, 1]) {
      skala(tmp.s, 0.14, 0.42, 0.14);
      translasi(tmp.t, x + s * 0.34, 1.05 + bob + swayL * s, 0);
      kalikan(tmp.m, tmp.t, tmp.s);
      kalikan(tmp.mvp, p, kalikan(new Float32Array(16), v, tmp.m));
      mesin.gambarKubus(tmp.mvp, th.kulit);
    }
    // kepala
    skala(tmp.s, 0.32, 0.32, 0.32);
    translasi(tmp.t, x, 1.55 + bob, 0);
    kalikan(tmp.m, tmp.t, tmp.s);
    kalikan(tmp.mvp, p, kalikan(new Float32Array(16), v, tmp.m));
    mesin.gambarKubus(tmp.mvp, th.kulit);
    // topi/ikat kepala
    skala(tmp.s, 0.36, 0.12, 0.36);
    translasi(tmp.t, x, 1.72 + bob, 0);
    kalikan(tmp.m, tmp.t, tmp.s);
    kalikan(tmp.mvp, p, kalikan(new Float32Array(16), v, tmp.m));
    mesin.gambarKubus(tmp.mvp, th.topi);
  }

  const VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos;
  uniform mat4 uMvp;
  void main(){ gl_Position = uMvp * vec4(aPos, 1.0); }`;

  const FS = `#version 300 es
  precision highp float;
  uniform vec3 uColor;
  out vec4 o;
  void main(){ o = vec4(uColor, 1.0); }`;

  function shader(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  }

  function program(gl, vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, vs));
    gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "program");
    return p;
  }

  const ident = (o = new Float32Array(16)) => {
    o.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    return o;
  };
  const kalikan = (out, a, b) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        out[i * 4 + j] =
          a[i * 4 + 0] * b[0 * 4 + j] + a[i * 4 + 1] * b[1 * 4 + j] + a[i * 4 + 2] * b[2 * 4 + j] + a[i * 4 + 3] * b[3 * 4 + j];
    return out;
  };
  const persp = (out, fovy, aspect, near, far) => {
    const f = 1 / Math.tan(fovy / 2);
    out.set([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
    return out;
  };
  const lookAt = (out, eye, ctr, up) => {
    const zx = eye[0] - ctr[0];
    const zy = eye[1] - ctr[1];
    const zz = eye[2] - ctr[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    const z0 = zx / len;
    const z1 = zy / len;
    const z2 = zz / len;
    let x0 = up[1] * z2 - up[2] * z1;
    let x1 = up[2] * z0 - up[0] * z2;
    let x2 = up[0] * z1 - up[1] * z0;
    len = Math.hypot(x0, x1, x2) || 1;
    x0 /= len;
    x1 /= len;
    x2 /= len;
    const y0 = z1 * x2 - z2 * x1;
    const y1 = z2 * x0 - z0 * x2;
    const y2 = z0 * x1 - z1 * x0;
    out.set([x0, y0, z0, 0, x1, y1, z1, 0, x2, y2, z2, 0, -(x0 * eye[0] + x1 * eye[1] + x2 * eye[2]), -(y0 * eye[0] + y1 * eye[1] + y2 * eye[2]), -(z0 * eye[0] + z1 * eye[1] + z2 * eye[2]), 1]);
    return out;
  };
  const translasi = (out, x, y, z) => {
    ident(out);
    out[12] = x;
    out[13] = y;
    out[14] = z;
    return out;
  };
  const skala = (out, x, y, z) => {
    ident(out);
    out[0] = x;
    out[5] = y;
    out[10] = z;
    return out;
  };

  function kubus(dx, dy, dz) {
    const hx = dx / 2;
    const hy = dy / 2;
    const hz = dz / 2;
    const p = [
      -hx, -hy, hz, hx, -hy, hz, hx, hy, hz, -hx, hy, hz, -hx, -hy, -hz, hx, -hy, -hz, hx, hy, -hz, -hx, hy, -hz,
    ];
    const idx = [
      0, 1, 2, 0, 2, 3, 1, 5, 6, 1, 6, 2, 5, 4, 7, 5, 7, 6, 4, 0, 3, 4, 3, 7, 3, 2, 6, 3, 6, 7, 4, 5, 1, 4, 1, 0,
    ];
    const v = [];
    for (const i of idx) v.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
    return new Float32Array(v);
  }

  class Mesin {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = canvas.getContext("webgl2", { antialias: true, preserveDrawingBuffer: true, depth: true });
      if (!this.gl) throw new Error("Browser ini butuh WebGL2 untuk mode Cerita Kampung 3D.");
      this.prog = program(this.gl, VS, FS);
      this.uMvp = this.gl.getUniformLocation(this.prog, "uMvp");
      this.uColor = this.gl.getUniformLocation(this.prog, "uColor");
      this.buf = this.gl.createBuffer();
      this.tmp = {
        m: new Float32Array(16),
        v: new Float32Array(16),
        p: new Float32Array(16),
        mv: new Float32Array(16),
        mvp: new Float32Array(16),
        t: new Float32Array(16),
        s: new Float32Array(16),
      };
      this.geoKubus = kubus(1, 1, 1);
    }

    gambarKubus(mvp, rgb) {
      const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
      gl.bufferData(gl.ARRAY_BUFFER, this.geoKubus, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.uniformMatrix4fv(this.uMvp, false, mvp);
      gl.uniform3fv(this.uColor, rgb);
      gl.drawArrays(gl.TRIANGLES, 0, this.geoKubus.length / 3);
    }

    adegan({ lokasi = "kebun", diLayar = ["utama"], tokoh, elapsed = 0, dur = 1 }) {
      const gl = this.gl;
      const W = this.canvas.width;
      const H = this.canvas.height;
      gl.viewport(0, 0, W, H);
      const bg = lokasiBg[lokasi] || lokasiBg.kebun;
      const t = dur > 0 ? Math.min(1, elapsed / dur) : 0;
      const sway = Math.sin(elapsed * 2.2) * 0.04;
      gl.clearColor(bg.langit[0], bg.langit[1], bg.langit[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(this.prog);

      const asp = W / H;
      persp(this.tmp.p, Math.PI / 4, asp, 0.1, 80);
      const camX = -1.8 + t * 1.2 + sway;
      const camY = 1.25 + Math.sin(t * Math.PI) * 0.15;
      const camZ = 6.2 - t * 0.8;
      lookAt(this.tmp.v, [camX, camY, camZ], [0, 0.6, 0], [0, 1, 0]);

      // tanah
      skala(this.tmp.s, 8, 0.12, 6);
      translasi(this.tmp.t, 0, -0.06, 0);
      kalikan(this.tmp.m, this.tmp.t, this.tmp.s);
      kalikan(this.tmp.mvp, this.tmp.p, kalikan(new Float32Array(16), this.tmp.v, this.tmp.m));
      this.gambarKubus(this.tmp.mvp, bg.tanah);

      const urut = Array.isArray(diLayar) && diLayar.length ? diLayar : ["utama"];
      urut.forEach((k, i) => {
        const th = tokoh && tokoh[k];
        if (!th) return;
        const x = (i - (urut.length - 1) / 2) * 1.15;
        const bob = Math.sin(elapsed * 3 + i) * 0.03;
        gambarTokoh(this, this.tmp.v, this.tmp.p, x, bob, th);
      });

      // pohon / rumah sederhana
      skala(this.tmp.s, 0.35, 1.6, 0.35);
      translasi(this.tmp.t, -2.2, 0.8, -1.5);
      kalikan(this.tmp.m, this.tmp.t, this.tmp.s);
      kalikan(this.tmp.mvp, this.tmp.p, kalikan(new Float32Array(16), this.tmp.v, this.tmp.m));
      this.gambarKubus(this.tmp.mvp, [0.25, 0.45, 0.22]);
      skala(this.tmp.s, 1.4, 1.0, 1.0);
      translasi(this.tmp.t, 2.5, 0.5, -2);
      kalikan(this.tmp.m, this.tmp.t, this.tmp.s);
      kalikan(this.tmp.mvp, this.tmp.p, kalikan(new Float32Array(16), this.tmp.v, this.tmp.m));
      this.gambarKubus(this.tmp.mvp, [0.55, 0.42, 0.32]);
    }
  }

  const KUNCI_LAYAR = { utama: "utama", tokoh: "utama", hero: "utama", tetangga: "tetangga", tetanggi: "tetangga", ketiga: "ketiga", warga: "ketiga" };

  function normalisasiDiLayar(arr) {
    const out = [];
    const raw = Array.isArray(arr) ? arr : ["utama"];
    for (const item of raw) {
      const t = String(item || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .trim();
      let k = KUNCI_LAYAR[t.replace(/\s+/g, "")];
      if (!k) {
        if (/utama|tokoh|hero|pem/.test(t)) k = "utama";
        else if (/tetangga|sebelah/.test(t)) k = "tetangga";
        else if (/ketiga|warga|tiga/.test(t)) k = "ketiga";
      }
      if (k && !out.includes(k)) out.push(k);
    }
    return out.length ? out : ["utama"];
  }

  window.__akalKampung = {
    buatTokoh,
    normalisasiDiLayar,
    parseHex,
    dukungWebGL2() {
      try {
        const c = document.createElement("canvas");
        return !!c.getContext("webgl2");
      } catch {
        return false;
      }
    },
    buatMesin(W = 540, H = 960) {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      return { canvas: c, mesin: new Mesin(c) };
    },
    async rekamAdegan(mesin, opts, durDetik) {
      const { canvas } = mesin;
      const draw = mesin.mesin.adegan.bind(mesin.mesin);
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp8")
        ? "video/webm;codecs=vp8"
        : MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
          ? "video/webm;codecs=vp9"
          : "video/webm";
      const stream = canvas.captureStream(0);
      const vtrack = stream.getVideoTracks()[0];
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3_200_000 });
      const chunks = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const selesai = new Promise((res) => {
        rec.onstop = () => res(new Blob(chunks, { type: mime }));
      });
      const dur = Math.max(2.5, durDetik);
      const frame = (elapsed) => {
        draw({ ...opts, elapsed, dur });
        if (vtrack?.requestFrame) vtrack.requestFrame();
      };
      frame(0);
      await new Promise((r) => requestAnimationFrame(r));
      frame(1 / 24);
      rec.start(80);
      const t0 = performance.now();
      await new Promise((resolve) => {
        const loop = () => {
          const elapsed = (performance.now() - t0) / 1000;
          frame(elapsed);
          if (elapsed < dur) requestAnimationFrame(loop);
          else resolve();
        };
        requestAnimationFrame(loop);
      });
      rec.stop();
      return selesai;
    },
  };
})();