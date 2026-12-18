/* ── aurora/rigs/sky.js — the sky of the CRYSTAL KINGDOM (aurora3.bg.js, 2026-12) ──
   The hour and everything overhead: the keyed looks of the long polar day, the
   sky strips, the star field with its Milky Way, the moon, the low sun with its
   halo and sundogs, and the AURORA.

   The aurora is drawn the way it is seen — as rays. A narrow strip canvas, one
   pixel-wide ray per column and curtain, each a single blit of a baked ray
   (bright lower hem, fading upward from green through cyan to violet). The
   strip is then stretched over the sky with smoothing, which turns the columns
   into silk. The same strip, flipped, is the aurora's reflection on the lake.

   window.IceSky = { KEYS, lookAt, skyStrip, stars, moon, sun, halo, glowDot,
                     Aurora, corona, flake, spark, beam } */
(function(){
  'use strict';
  const PI = Math.PI, TAU = PI * 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function rngOf(seed){ let s = seed >>> 0; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function cvs(w, h){ const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function hexc(c){ const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  const rgba = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';

  // ══════════════════════════════════════════════════════════════════════════
  // THE HOUR. One turn of `tod` (0 … 1) is the whole polar day. `lit` names the
  // light the land is baked in — two neighbouring keys with the same `lit` are a
  // HOLD (nothing is re-lit between them, only the sky and the aurora move on).
  //   amb  the ambient colour multiplied over everything painted
  //   key  the key light added where the painters' masks are white (kA its
  //        strength, kTop = 1 → only the heights catch it: alpenglow)
  //   tint the veil laid over the living cast so they stand in the same light
  // ══════════════════════════════════════════════════════════════════════════
  const KEYS = [
    { at: 0.00, name: 'dusk',      lit: 'dusk',     cloud: [255, 176, 204, 0.5],top: '#141d4d', mid: '#3a4a9a', hor: '#c88fb4', amb: [158, 168, 230], key: [255, 170, 190], kA: 0.30, kTop: 1,
      stars: 0.35, aur: 0.18, day: 0.15, tint: [40, 50, 110, 0.30], glow: 0.70, win: 0.8, moon: 0.55, sun: 0 },
    { at: 0.08, name: 'night',     lit: 'night',    cloud: [130, 150, 210, 0.10],top: '#050a24', mid: '#0b1b46', hor: '#16406b', amb: [96, 114, 180], key: [190, 215, 255], kA: 0.50, kTop: 0,
      stars: 1, aur: 0.50, day: 0, tint: [14, 26, 70, 0.46], glow: 1, win: 1, moon: 1, sun: 0 },
    { at: 0.20, name: 'night',     lit: 'night',    cloud: [130, 150, 210, 0.10],top: '#050a24', mid: '#0b1b46', hor: '#16406b', amb: [96, 114, 180], key: [190, 215, 255], kA: 0.50, kTop: 0,
      stars: 1, aur: 0.62, day: 0, tint: [14, 26, 70, 0.46], glow: 1, win: 1, moon: 1, sun: 0 },
    { at: 0.30, name: 'aurora',    lit: 'aurora',   cloud: [130, 200, 200, 0.10],top: '#040a22', mid: '#0a2148', hor: '#135a66', amb: [88, 128, 170], key: [150, 255, 210], kA: 0.42, kTop: 0,
      stars: 0.9, aur: 1, day: 0, tint: [10, 40, 70, 0.44], glow: 1.15, win: 1, moon: 1, sun: 0 },
    { at: 0.44, name: 'aurora',    lit: 'aurora',   cloud: [130, 200, 200, 0.10],top: '#040a22', mid: '#0a2148', hor: '#135a66', amb: [88, 128, 170], key: [150, 255, 210], kA: 0.42, kTop: 0,
      stars: 0.9, aur: 1, day: 0, tint: [10, 40, 70, 0.44], glow: 1.15, win: 1, moon: 0.9, sun: 0 },
    { at: 0.52, name: 'night',     lit: 'night',    cloud: [130, 150, 210, 0.10],top: '#050a24', mid: '#0b1b46', hor: '#16406b', amb: [96, 114, 180], key: [190, 215, 255], kA: 0.50, kTop: 0,
      stars: 1, aur: 0.6, day: 0, tint: [14, 26, 70, 0.46], glow: 1, win: 1, moon: 0.7, sun: 0 },
    { at: 0.62, name: 'alpenglow', lit: 'alpen',    cloud: [255, 166, 176, 0.72],top: '#1a2460', mid: '#4a4d9a', hor: '#f2a6a0', amb: [146, 146, 204], key: [255, 138, 150], kA: 0.90, kTop: 1,
      stars: 0.25, aur: 0.14, day: 0.3, tint: [60, 50, 110, 0.26], glow: 0.6, win: 0.6, moon: 0, sun: 0 },
    { at: 0.72, name: 'morning',   lit: 'morning',  cloud: [255, 255, 255, 0.78],top: '#4d86cf', mid: '#9cc4ee', hor: '#ffe9d2', amb: [236, 244, 255], key: [255, 236, 200], kA: 0.50, kTop: 0,
      stars: 0, aur: 0, day: 1, tint: [255, 255, 255, 0], glow: 0.18, win: 0.1, moon: 0, sun: 1 },
    { at: 0.84, name: 'morning',   lit: 'morning',  cloud: [255, 255, 255, 0.78],top: '#4d86cf', mid: '#9cc4ee', hor: '#ffe9d2', amb: [236, 244, 255], key: [255, 236, 200], kA: 0.50, kTop: 0,
      stars: 0, aur: 0, day: 1, tint: [255, 255, 255, 0], glow: 0.18, win: 0.1, moon: 0, sun: 1 },
    { at: 0.92, name: 'sunset',    lit: 'sunset',   cloud: [255, 176, 130, 0.72],top: '#27306f', mid: '#8a5fa6', hor: '#ffb27a', amb: [190, 164, 206], key: [255, 150, 110], kA: 0.80, kTop: 0,
      stars: 0.08, aur: 0.05, day: 0.45, tint: [90, 50, 90, 0.22], glow: 0.45, win: 0.6, moon: 0, sun: 0.8 },
  ];
  const NUM = ['stars', 'aur', 'day', 'glow', 'win', 'moon', 'sun', 'kA'];
  // where `tod` stands: the two keys around it, how far between them, and the blended numbers
  function lookAt(tod){
    tod = ((tod % 1) + 1) % 1;
    let i = KEYS.length - 1; for (let k = 0; k < KEYS.length; k++) if (KEYS[k].at <= tod) i = k;
    const j = (i + 1) % KEYS.length, A = KEYS[i], B = KEYS[j], span = (j === 0 ? 1 : B.at) - A.at;
    let u = clamp01((tod - A.at) / span); u = u * u * (3 - 2 * u);
    const L = { i, j, u, name: u < 0.5 ? A.name : B.name, A, B };
    for (const n of NUM) L[n] = lerp(A[n], B[n], u);
    L.tint = [lerp(A.tint[0], B.tint[0], u), lerp(A.tint[1], B.tint[1], u), lerp(A.tint[2], B.tint[2], u), lerp(A.tint[3], B.tint[3], u)];
    L.hor = [0, 1, 2].map(n => lerp(hexc(A.hor)[n], hexc(B.hor)[n], u));
    return L;
  }
  // the sky of one key: a narrow strip, top → horizon → (below it) the horizon's own glow
  function skyStrip(K){
    const c = cvs(4, 256), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, K.top); gr.addColorStop(0.52, K.mid); gr.addColorStop(0.9, K.hor); gr.addColorStop(1, K.hor);
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256); return c;
  }

  // ── the star field: w × h design px. Stars in three sizes and five colours, and
  //    the Milky Way, a dusty band leaning across the sky ──
  function stars(w, h, dpr, noise){
    const c = cvs(w * dpr, h * dpr), g = c.getContext('2d'), r = rngOf(77); g.scale(dpr, dpr);
    // the band: soft light, cut with noise so it is clouds of stars, not a stripe
    const b = cvs(w * dpr / 2, h * dpr / 2), bg = b.getContext('2d'); bg.scale(dpr / 2, dpr / 2);
    bg.translate(w * 0.42, h * 0.3); bg.rotate(-0.5);
    const band = bg.createLinearGradient(0, -h * 0.26, 0, h * 0.26);
    band.addColorStop(0, 'rgba(120,150,255,0)'); band.addColorStop(0.35, 'rgba(150,170,255,0.20)'); band.addColorStop(0.5, 'rgba(226,214,255,0.36)'); band.addColorStop(0.62, 'rgba(170,150,240,0.2)'); band.addColorStop(1, 'rgba(120,120,255,0)');
    bg.fillStyle = band; bg.fillRect(-w * 1.2, -h * 0.26, w * 2.4, h * 0.52);
    bg.fillStyle = 'rgba(8,10,40,0.5)';                             // the dark lane down its middle
    for (let i = 0; i < 26; i++){ bg.beginPath(); bg.ellipse(-w * 1.1 + i * w * 0.09 + r() * 30, (r() - 0.5) * 22, 46 + r() * 40, 7 + r() * 9, (r() - 0.5) * 0.5, 0, TAU); bg.fill(); }
    bg.setTransform(1, 0, 0, 1, 0, 0);
    if (noise){ bg.globalCompositeOperation = 'destination-in'; bg.fillStyle = bg.createPattern(noise, 'repeat'); bg.fillRect(0, 0, b.width, b.height); }
    g.imageSmoothingEnabled = true; g.drawImage(b, 0, 0, w, h);
    const cols = ['#ffffff', '#dfe9ff', '#cfe0ff', '#fff1d8', '#ffdcc8'];
    const inBand = (x, y) => { const dx = x - w * 0.42, dy = y - h * 0.3, v = dx * Math.sin(0.5) + dy * Math.cos(0.5); return Math.exp(-v * v / (h * h * 0.02)); };
    for (let i = 0; i < 1500; i++){
      const x = r() * w, y = r() * h, d = inBand(x, y); if (r() > 0.2 + d * 0.8) continue;
      g.globalAlpha = (0.2 + r() * 0.55) * (1 - 0.6 * (y / h) * (y / h)); g.fillStyle = cols[(r() * 5) | 0];
      const s = 0.5 + r() * 0.8; g.fillRect(x, y, s, s);
    }
    for (let i = 0; i < 150; i++){
      const x = r() * w, y = r() * h * 0.94, s = 0.7 + r() * r() * 1.5; g.globalAlpha = (0.55 + r() * 0.45) * (1 - 0.5 * y / h); g.fillStyle = cols[(r() * 5) | 0];
      g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
      if (s > 1.55){ g.globalAlpha *= 0.42; g.fillRect(x - s * 3.4, y - 0.3, s * 6.8, 0.6); g.fillRect(x - 0.3, y - s * 3.4, 0.6, s * 6.8); }
    }
    g.globalAlpha = 1; return c;
  }
  // a soft dot of light (white, alpha falling off): the stock sprite for glows
  function glowDot(size, hard){
    const c = cvs(size, size), g = c.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(hard || 0.18, 'rgba(255,255,255,0.62)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
  }
  // the moon: a full disc with its seas, r design px (the sprite is 2.6 r square: disc + a tight halo)
  function moon(r, dpr){
    const S = r * 2.6, c = cvs(S * dpr, S * dpr), g = c.getContext('2d'), R = rngOf(5); g.scale(dpr, dpr); g.translate(S / 2, S / 2);
    let gr = g.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 1.3); gr.addColorStop(0, 'rgba(210,228,255,0.5)'); gr.addColorStop(1, 'rgba(210,228,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 1.3, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
    gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.05); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#eef4ff'); gr.addColorStop(1, '#c2d2ee');
    g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2);
    g.fillStyle = 'rgba(132,152,196,0.30)';
    for (const m of [[-0.3, -0.34, 0.36, 0.26], [0.2, -0.42, 0.24, 0.2], [0.3, 0.02, 0.3, 0.24], [-0.1, 0.12, 0.22, 0.3], [-0.44, 0.2, 0.2, 0.16], [0.08, 0.5, 0.3, 0.16]]){ g.beginPath(); g.ellipse(m[0] * r, m[1] * r, m[2] * r, m[3] * r, R() * 2, 0, TAU); g.fill(); }
    for (let i = 0; i < 14; i++){ const a = R() * TAU, d = Math.sqrt(R()) * r * 0.86, cr = r * (0.03 + R() * 0.06); g.fillStyle = 'rgba(120,140,186,0.3)'; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, cr, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(Math.cos(a) * d - cr * 0.3, Math.sin(a) * d - cr * 0.3, cr * 0.6, 0, TAU); g.fill(); }
    g.restore(); return c;
  }
  // the low sun: a small white disc inside a wide warm glow
  function sun(r, dpr){
    const S = r * 9, c = cvs(S * dpr, S * dpr), g = c.getContext('2d'); g.scale(dpr, dpr); g.translate(S / 2, S / 2);
    let gr = g.createRadialGradient(0, 0, 0, 0, 0, S / 2); gr.addColorStop(0, 'rgba(255,250,230,1)'); gr.addColorStop(0.2, 'rgba(255,236,190,0.55)'); gr.addColorStop(0.5, 'rgba(255,214,170,0.16)'); gr.addColorStop(1, 'rgba(255,210,170,0)');
    g.fillStyle = gr; g.fillRect(-S / 2, -S / 2, S, S);
    gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.8, '#fffbe8'); gr.addColorStop(1, 'rgba(255,246,214,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); return c;
  }
  // the 22° halo with its two sundogs and the pillar of light, R = the ring's radius (design px)
  function halo(R, dpr){
    const S = R * 3.2, c = cvs(S * dpr, S * dpr), g = c.getContext('2d'); g.scale(dpr, dpr); g.translate(S / 2, S / 2);
    let gr = g.createRadialGradient(0, 0, R * 0.94, 0, 0, R * 1.12);
    gr.addColorStop(0, 'rgba(255,170,130,0)'); gr.addColorStop(0.28, 'rgba(255,200,160,0.2)'); gr.addColorStop(0.42, 'rgba(255,250,240,0.26)'); gr.addColorStop(0.62, 'rgba(190,220,255,0.12)'); gr.addColorStop(1, 'rgba(190,220,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R * 1.14, 0, TAU); g.fill();
    for (const sx of [-1, 1]){                                     // sundogs: a bright knot with a tail away from the sun
      g.save(); g.translate(sx * R * 1.02, 0); g.scale(sx * 1.7, 0.8);
      gr = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.2); gr.addColorStop(0, 'rgba(255,255,244,0.8)'); gr.addColorStop(0.3, 'rgba(255,220,170,0.36)'); gr.addColorStop(1, 'rgba(255,200,150,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(R * 0.03, 0, R * 0.2, 0, TAU); g.fill(); g.restore();
    }
    g.save(); g.scale(0.16, 1);                                     // the pillar: a soft column through the sun
    gr = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.8); gr.addColorStop(0, 'rgba(255,244,220,0.3)'); gr.addColorStop(1, 'rgba(255,240,214,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R * 0.8, 0, TAU); g.fill(); g.restore();
    return c;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // THE AURORA
  // ══════════════════════════════════════════════════════════════════════════
  function Aurora(AW, AH){
    AW = AW || 200; AH = AH || 128;
    const cv = cvs(AW, AH), g = cv.getContext('2d');
    // the rays: one column each, the hem at the BOTTOM
    const NV = 4, rays = cvs(NV, 128), rgx = rays.getContext('2d');
    const RAY = [
      [[0, 'rgba(120,90,255,0)'], [0.3, 'rgba(70,150,255,0.16)'], [0.6, 'rgba(60,235,200,0.5)'], [0.8, 'rgba(140,255,170,0.95)'], [0.86, 'rgba(210,255,210,1)'], [0.93, 'rgba(120,255,180,0.34)'], [1, 'rgba(90,255,190,0)']],
      [[0, 'rgba(190,80,255,0)'], [0.26, 'rgba(160,90,255,0.3)'], [0.58, 'rgba(70,200,255,0.5)'], [0.8, 'rgba(90,255,210,0.9)'], [0.86, 'rgba(200,255,240,1)'], [0.93, 'rgba(100,240,230,0.3)'], [1, 'rgba(90,220,255,0)']],
      [[0, 'rgba(255,80,170,0)'], [0.22, 'rgba(255,90,190,0.34)'], [0.5, 'rgba(170,110,255,0.42)'], [0.78, 'rgba(90,240,200,0.85)'], [0.86, 'rgba(210,255,220,1)'], [0.93, 'rgba(130,250,200,0.3)'], [1, 'rgba(120,255,200,0)']],
      [[0, 'rgba(90,120,255,0)'], [0.4, 'rgba(70,220,190,0.3)'], [0.74, 'rgba(170,255,130,0.85)'], [0.86, 'rgba(240,255,190,1)'], [0.93, 'rgba(180,255,160,0.3)'], [1, 'rgba(160,255,150,0)']],
    ];
    for (let v = 0; v < NV; v++){ const gr = rgx.createLinearGradient(0, 0, 0, 128); for (const s of RAY[v]) gr.addColorStop(s[0], s[1]); rgx.fillStyle = gr; rgx.fillRect(v, 0, 1, 128); }
    // the fine structure of the rays: a ring of noise read at a drifting offset
    const R = rngOf(2024), NN = 1024, noise = new Float32Array(NN);
    { let v = 0.5; const raw = []; for (let i = 0; i < NN; i++){ v = v * 0.55 + R() * 0.45; raw.push(v); } for (let i = 0; i < NN; i++){ const a = raw[i], b = raw[(i + 1) % NN], c = raw[(i + 3) % NN]; noise[i] = clamp01((a * 0.5 + b * 0.3 + c * 0.2 - 0.25) * 2); } }
    const curtains = [
      { v: 0, y: 0.78, h: 0.52, a1: 0.10, k1: 5.2, w1: 0.11, p1: 0.0, a2: 0.035, k2: 13, w2: 0.23, p2: 1.0, k3: 3.1, w3: 0.07, p3: 0.5, rs: 3.1, rv: 5, gain: 1.0 },
      { v: 1, y: 0.62, h: 0.48, a1: 0.08, k1: 4.1, w1: -0.09, p1: 2.1, a2: 0.03, k2: 11, w2: -0.19, p2: 0.2, k3: 2.3, w3: -0.05, p3: 2.0, rs: 4.3, rv: -7, gain: 0.8 },
      { v: 2, y: 0.92, h: 0.62, a1: 0.07, k1: 6.3, w1: 0.07, p1: 4.0, a2: 0.04, k2: 17, w2: 0.31, p2: 3.0, k3: 4.0, w3: 0.09, p3: 4.1, rs: 2.2, rv: 9, gain: 0.72 },
      { v: 3, y: 0.50, h: 0.36, a1: 0.06, k1: 3.3, w1: 0.05, p1: 1.2, a2: 0.02, k2: 9, w2: 0.15, p2: 5.0, k3: 1.7, w3: 0.04, p3: 1.0, rs: 5.0, rv: 4, gain: 0.5 },
    ];
    const hue = [0, 0, 0];
    this.canvas = cv; this.w = AW; this.h = AH; this.hue = hue;
    // level 0 … 1.5 (how much aurora), surge 0 … 1 (a tap: taller, brighter, faster)
    this.step = function(t, level, surge){
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, AW, AH);
      if (level <= 0.01){ hue[0] = hue[1] = hue[2] = 0; return; }
      g.globalCompositeOperation = 'lighter';
      const tt = t * (1 + surge * 0.8);
      for (let ci = 0; ci < curtains.length; ci++){
        const c = curtains[ci], slow = 0.62 + 0.38 * Math.sin(t * 0.05 * (ci + 1) + c.p3 * 2), lv = level * c.gain * slow * (1 + surge * 0.9);
        if (lv < 0.03) continue;
        const off = tt * c.rv;
        for (let x = 0; x < AW; x++){
          const u = x / AW, ph = u * c.k1 + tt * c.w1 + c.p1;
          const env = 0.5 + 0.5 * Math.sin(u * c.k3 + tt * c.w3 + c.p3), fold = Math.abs(Math.cos(ph));
          const ni = x * c.rs * 0.22 + off * 0.25, n0 = ni | 0, nf = ni - n0, n = noise[n0 & (NN - 1)] * (1 - nf) + noise[(n0 + 1) & (NN - 1)] * nf;
          let a = lv * (0.25 + 0.75 * env * env) * (0.62 + 0.38 * n) * (0.45 + 0.75 * fold);
          if (a < 0.02) continue; if (a > 1) a = 1;
          const yb = (c.y + c.a1 * Math.sin(ph) + c.a2 * Math.sin(u * c.k2 + tt * c.w2 + c.p2)) * AH;
          const hh = c.h * AH * (0.5 + 0.7 * env + 0.25 * n) * (1 + surge * 0.5);
          g.globalAlpha = a; g.drawImage(rays, c.v, 0, 1, 128, x, yb - hh, 1, hh);
        }
      }
      // which colours lead just now — the palace breathes with them
      hue[0] = 0.55 + 0.45 * Math.sin(t * 0.05 + 0.5); hue[1] = 0.5 + 0.5 * Math.sin(t * 0.1 + 2.1); hue[2] = 0.5 + 0.5 * Math.sin(t * 0.15 + 4.0);
    };
  }
  // the corona: rays pouring out of the zenith, seen from right underneath. w × h px, the zenith at top-centre
  function corona(w, h){
    const c = cvs(w, h), g = c.getContext('2d'), r = rngOf(31);
    g.globalCompositeOperation = 'lighter'; g.translate(w / 2, -h * 0.06);
    for (let i = 0; i < 90; i++){
      const a = PI * (0.04 + 0.92 * r()), len = h * (0.5 + r() * 0.55), wd = 0.012 + r() * 0.03, col = [[110, 255, 170], [80, 230, 255], [190, 120, 255], [255, 110, 190]][(r() * r() * 4) | 0];
      const gr = g.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
      gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(0.12, rgba(col, 0.2 + r() * 0.24)); gr.addColorStop(0.6, rgba(col, 0.1)); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - wd) * len, Math.sin(a - wd) * len); g.lineTo(Math.cos(a + wd) * len, Math.sin(a + wd) * len); g.closePath(); g.fill();
    }
    return c;
  }

  // high thin clouds: long wisps, white with their shape in the alpha (the scene tints them by the hour)
  function clouds(w, h, sc, noise){
    const c = cvs(w * sc, h * sc), g = c.getContext('2d'), r = rngOf(88); g.scale(sc, sc);
    for (let i = 0; i < 46; i++){
      const side = r(), x = (side < 0.42 ? r() * 0.36 : side < 0.84 ? 0.64 + r() * 0.36 : r()) * w, y = h * (0.12 + 0.7 * r() * r()), rw = 60 + r() * 190, rh = 5 + r() * 12;
      g.save(); g.translate(x, y); g.rotate(-0.1 + r() * 0.08); g.scale(1, rh / rw);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, rw); gr.addColorStop(0, 'rgba(255,255,255,' + (0.34 + r() * 0.3) + ')'); gr.addColorStop(0.6, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rw, 0, TAU); g.fill(); g.restore();
    }
    return c;
  }

  // ── small sprites of the air ──
  // a six-armed snowflake, white, size px
  function flake(size, arms){
    const c = cvs(size, size), g = c.getContext('2d'), R = size / 2 - 1; g.translate(size / 2, size / 2); g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = Math.max(1, size / 16);
    for (let i = 0; i < 6; i++){
      g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R);
      if (arms !== false){ g.moveTo(0, -R * 0.55); g.lineTo(-R * 0.22, -R * 0.78); g.moveTo(0, -R * 0.55); g.lineTo(R * 0.22, -R * 0.78); g.moveTo(0, -R * 0.3); g.lineTo(-R * 0.14, -R * 0.44); g.moveTo(0, -R * 0.3); g.lineTo(R * 0.14, -R * 0.44); }
      g.stroke();
    }
    return c;
  }
  // a four-point sparkle
  function spark(size, col){
    const c = cvs(size, size), g = c.getContext('2d'), R = size / 2; g.translate(R, R);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, col || 'rgba(255,255,255,0.9)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath();
    for (let i = 0; i < 8; i++){ const a = i * PI / 4, rr = i % 2 ? R * 0.1 : R * 0.94; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath(); g.fill(); return c;
  }
  // the beacon's beam: a column of light, bright at its foot (the foot at the bottom-centre)
  function beam(w, h){
    const c = cvs(w, h), g = c.getContext('2d');
    let gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.25, 'rgba(190,255,240,0.6)'); gr.addColorStop(0.7, 'rgba(150,220,255,0.26)'); gr.addColorStop(1, 'rgba(170,150,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2 - w * 0.05, h); g.lineTo(w / 2 + w * 0.05, h); g.lineTo(w * 0.92, 0); g.lineTo(w * 0.08, 0); g.closePath(); g.fill();
    g.globalCompositeOperation = 'destination-in';
    gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); return c;
  }

  window.IceSky = { KEYS, lookAt, skyStrip, stars, clouds, moon, sun, halo, glowDot, Aurora, corona, flake, spark, beam, rngOf, hexc };
})();
