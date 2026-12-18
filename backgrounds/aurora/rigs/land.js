/* ── aurora/rigs/land.js — the land of the CRYSTAL KINGDOM (aurora3.bg.js, 2026-12) ──
   The mountains, and the things that grow out of the snow.

   THE MOUNTAINS ARE NOT DRAWN, THEY ARE LIT. relief() works a pixel at a time:
   a skyline (peaks joined by a soft minimum, broken by ridged noise), a relief
   under it (ridged noise pulled long down the fall line — the flutes and ribs
   of an alpine face), and then light from the left: every flank that rises to
   the right is bright, the terminator leans away below each summit, each rib
   has a lit side and a side in shade, rock shows where the face is steep. It
   returns the two pictures the scene's lighting needs — 'base' in neutral
   light and 'mask', white where the key light (moon, low sun, alpenglow) falls.

   The other painters follow aurora/rigs/world.js: called with a role ('base' /
   'mask' / 'glow') and the same seed, so the three pictures register.

   window.IceLand = { relief, glacier, berg, fir, crystalTree } */
(function(){
  'use strict';
  const PI = Math.PI, TAU = PI * 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const W = a => 'rgba(255,255,255,' + a + ')';
  function rngOf(seed){ let s = seed >>> 0; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function lg(g, x0, y0, x1, y1, st){ const gr = g.createLinearGradient(x0, y0, x1, y1); for (const s of st) gr.addColorStop(s[0], s[1]); return gr; }
  function rg(g, x, y, r0, r1, st){ const gr = g.createRadialGradient(x, y, r0, x, y, r1); for (const s of st) gr.addColorStop(s[0], s[1]); return gr; }
  function path(g, pts, open){ g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); if (!open) g.closePath(); }
  function F(g, role, pts, b, m, gl){
    const s = role === 'base' ? b : role === 'mask' ? (typeof m === 'number' ? (m > 0 ? W(m) : null) : m) : (typeof gl === 'number' ? (gl > 0 ? W(gl) : null) : gl);
    if (!s) return; path(g, pts); g.fillStyle = s; g.fill();
  }
  const bez = (P, u) => { const m = 1 - u; return [m * m * m * P[0][0] + 3 * m * m * u * P[1][0] + 3 * m * u * u * P[2][0] + u * u * u * P[3][0], m * m * m * P[0][1] + 3 * m * m * u * P[1][1] + 3 * m * u * u * P[2][1] + u * u * u * P[3][1]]; };
  const quad = (a, c, b, u) => { const m = 1 - u; return [m * m * a[0] + 2 * m * u * c[0] + u * u * b[0], m * m * a[1] + 2 * m * u * c[1] + u * u * b[1]]; };

  // ══════════════════════════════════════════════════════════════════════════
  // relief(o) → { base, mask }: two canvases of o.w × (o.foot − o.top) design px
  // at o.sc device px per design px.
  //   peaks  [{ x, y, wl, wr, p }]   a summit, how far its flanks run, how sharp
  //   pal    { snowL, snowS, rockL, rockS, haze } as [r, g, b]
  //   rough  the crags of the skyline (px) · far  0 … 1, lost in the air
  // ══════════════════════════════════════════════════════════════════════════
  function relief(o){
    const sc = o.sc, w = Math.max(2, Math.round(o.w * sc)), top = o.top, foot = o.foot, h = Math.max(2, Math.round((foot - top) * sc));
    const r = rngOf(o.seed), NS = 256, tab = new Float32Array(NS * NS); for (let i = 0; i < NS * NS; i++) tab[i] = r();
    const vn = (x, y) => {
      x -= Math.floor(x / NS) * NS; y -= Math.floor(y / NS) * NS;
      const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, x1 = (x0 + 1) & 255, y1 = (y0 + 1) & 255, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const a = tab[(y0 & 255) * NS + (x0 & 255)], b = tab[(y0 & 255) * NS + x1], c = tab[y1 * NS + (x0 & 255)], d = tab[y1 * NS + x1];
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
    const rdg = v => 1 - Math.abs(2 * v - 1);
    // the skyline: the peaks, and on them shoulders, fore-summits and teeth
    const Sk = new Float32Array(w + 1), Dx = new Float32Array(w + 1), kS = 12, rough = o.rough === undefined ? 40 : o.rough;
    for (let px = 0; px <= w; px++){
      const sx = px / sc; let acc = 0, dacc = 0;
      for (const p of o.peaks){ const dx = sx - p.x, wd = dx < 0 ? p.wl : p.wr, t = Math.abs(dx) / wd, y = p.y + Math.pow(t, p.p || 0.92) * (foot + 30 - p.y), e = Math.exp(-(y - top) / kS); acc += e; dacc += e * Math.max(-1, Math.min(1, dx / wd * 2.4)); }
      Dx[px] = dacc / acc;
      const env = top - kS * Math.log(acc), amp = clamp01((foot - env) / 130) * rough;
      const n = rdg(vn(sx / 150 + 3, 1.5)) + rdg(vn(sx / 62 + 9, 7.5)) * 0.5 + rdg(vn(sx / 26, 20.5)) * 0.25 + vn(sx / 9, 40.5) * 0.12;
      Sk[px] = Math.max(top + 2, env - amp * (n - 0.95));
    }
    // which flank: where the skyline climbs to the right we look at a face turned to the light.
    // Twice — every tooth of the crest throws its own little ridge, the whole mountain its great one.
    const flankOf = a => { const f = new Float32Array(w + 1); for (let px = 0; px <= w; px++){ const slope = (Sk[Math.min(w, px + a)] - Sk[Math.max(0, px - a)]) / (2 * a / sc), v = clamp01(0.5 - slope * 1.2); f[px] = v * v * (3 - 2 * v); } return f; };
    const flF = flankOf(Math.max(2, Math.round(6 * sc))), flC = flankOf(Math.max(3, Math.round(24 * sc)));
    const bI = new ImageData(w, h), mI = new ImageData(w, h), bd = bI.data, md = mI.data, Rrow = new Float32Array(w + 2), Frow = new Float32Array(w + 2);
    const P = o.pal, lean = o.lean === undefined ? 0.4 : o.lean, kd0 = o.kd || 13, hazeH = o.hazeH || 120, hazeA = o.hazeA === undefined ? 0.85 : o.hazeA, far = o.far || 0, snowy = o.snowy || 0;
    for (let py = 0; py < h; py++){
      const y = top + (py + 0.5) / sc, low = clamp01((y - (foot - 150)) / 150), kd = kd0 * (1 - 0.45 * low * low);
      for (let px = 0; px < w; px++){
        if (y < Sk[px] - 1){ Rrow[px] = -1; continue; }
        const sx = px / sc, d = y - Sk[px];
        // the terminator leans away under each summit, and wanders
        let fi = Math.round(px - (d * lean + (vn(sx / 80 + 2, y / 80) - 0.5) * Math.min(36, d * 0.5)) * sc); fi = fi < 0 ? 0 : fi > w ? w : fi;
        const dk = clamp01(d / 110), fl = flF[fi] + (flC[fi] - flF[fi]) * dk * dk * (3 - 2 * dk); Frow[px] = fl;
        // the flutes run down the fall line: away to the left on a left flank, to the right on a right one
        const wx = sx - Dx[px] * 0.5 * d + (vn(sx / 60, y / 60) - 0.5) * 22;
        let n = rdg(vn(wx / 52, y / 150 + 3.3)); let R = n * n * 0.5;
        n = rdg(vn(wx / 24 + 11, y / 80 + 9.1)); R += n * n * 0.28;
        R += rdg(vn(wx / 11 + 5, y / 36 + 1.7)) * 0.15 + vn(wx / 4.5 + 2, y / 12 + 6.6) * 0.07;
        Rrow[px] = R;
      }
      const hk0 = Math.exp(-(foot - y) / hazeH) * hazeA, hk = hk0 + (1 - hk0) * far, lowRock = clamp01((foot - y) / 70);
      for (let px = 0; px < w; px++){
        const R = Rrow[px]; if (R < 0) continue;
        const sx = px / sc, d = y - Sk[px], fl = Frow[px];
        const Rl = px > 0 && Rrow[px - 1] >= 0 ? Rrow[px - 1] : R, Rr = px < w - 1 && Rrow[px + 1] >= 0 ? Rrow[px + 1] : R, dRr = (Rr - Rl) * sc * 0.5 * kd, dRk = dRr < -0.42 ? -0.42 : dRr > 0.42 ? 0.42 : dRr;
        let light = clamp01(fl * 0.74 + 0.12 + dRk); if (d < 2.2 && fl > 0.4) light = 1;           // the cornice along the crest
        const steep = Math.abs(dRk);
        // rock: on the steep sides of the ribs, and in ledges across the faces in shade
        let rk = clamp01((steep - 0.3) * 1.5 + (vn(sx / 7 + 31, y / 7 + 3) - 0.5) * 0.5 - snowy - (fl > 0.5 ? 0.16 : 0));
        rk = rk * rk * (3 - 2 * rk) * Math.min(1, d / 16) * lowRock;
        const ao = 0.88 + 0.18 * R, i = (py * w + px) * 4, cov = clamp01((y - Sk[px]) * sc + 0.5);
        for (let c = 0; c < 3; c++){
          const snow = P.snowS[c] + (P.snowL[c] - P.snowS[c]) * light, rock = P.rockS[c] + (P.rockL[c] - P.rockS[c]) * light;
          let v = (snow + (rock - snow) * rk) * ao; v += (P.haze[c] - v) * hk; bd[i + c] = v > 255 ? 255 : v;
        }
        bd[i + 3] = cov * 255;
        let mk = clamp01((light - 0.5) / 0.35); mk = mk * mk * (3 - 2 * mk) * (1 - rk * 0.55) * (1 - hk);
        md[i] = md[i + 1] = md[i + 2] = 255; md[i + 3] = mk * cov * 255;
      }
    }
    const mkc = im => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(im, 0, 0); return c; };
    return { base: mkc(bI), mask: mkc(mI), skyline: x => Sk[Math.max(0, Math.min(w, Math.round(x * sc)))] };
  }

  // a glacier: a tongue of ice coming down a valley to the lake, ending in a low blue cliff.
  // o: { pts: its centre line (4 bezier points, top → snout), w0, w1, seed }
  function glacier(g, role, o){
    const r = rngOf(o.seed || 7), y1 = o.pts[3][1], xs = o.pts[3][0], w1 = o.w1, top = o.pts[0], hgt = y1 - top[1];
    // the névé: a smooth apron of old snow pouring out of the valley (no edges — it melts into the mountain)
    if (role !== 'glow'){
      g.save(); g.translate(xs, y1); g.scale(1, hgt / (w1 * 0.62));
      g.fillStyle = rg(g, 0, 0, w1 * 0.1, w1 * 0.62, role === 'base' ? [[0, 'rgba(244,250,255,0.96)'], [0.55, 'rgba(232,244,255,0.8)'], [1, 'rgba(226,240,255,0)']] : [[0, W(0.5)], [1, W(0)]]);
      g.beginPath(); g.arc(0, 0, w1 * 0.62, PI, TAU); g.fill(); g.restore();
    }
    if (role === 'base'){                                          // the bands of its flow, bowed downhill, and crevasses near the edge
      g.lineCap = 'round';
      for (let i = 1; i <= 6; i++){ const u = i / 7, ww = w1 * 0.5 * (0.25 + 0.75 * u), yy = y1 - hgt * 0.62 * (1 - u) - 8; g.beginPath(); g.moveTo(xs - ww, yy - 5 - 7 * u); g.quadraticCurveTo(xs, yy + 9 + 10 * u, xs + ww, yy - 5 - 7 * u); g.strokeStyle = 'rgba(120,164,224,' + (0.16 + 0.12 * u) + ')'; g.lineWidth = 1 + u * 1.6; g.stroke(); }
      for (let i = 0; i < 12; i++){ const cx = xs + (r() - 0.5) * w1 * 0.8, cy = y1 - 16 - r() * hgt * 0.22, len = 6 + r() * 12; g.beginPath(); g.moveTo(cx - len, cy); g.quadraticCurveTo(cx, cy + 3, cx + len, cy - 1); g.strokeStyle = 'rgba(64,124,196,' + (0.28 + 0.3 * r()) + ')'; g.lineWidth = 0.8 + r(); g.stroke(); }
    }
    // the front: a cliff of blue ice, broken into towers, standing in the lake
    const ch = Math.max(12, w1 * 0.17), cl = [], cb = [], m = 18;
    for (let i = 0; i <= m; i++){ const u = i / m, x = xs - w1 * 0.5 + u * w1; cl.push([x, y1 - ch * (0.55 + 0.6 * r()) * Math.pow(Math.sin(Math.max(0.08, Math.min(0.92, u)) * PI), 0.5) - 2]); cb.push([x, y1 + 3]); }
    F(g, role, cl.concat(cb.slice().reverse()), lg(g, 0, y1 - ch * 1.2, 0, y1 + 2, [[0, '#f0f9ff'], [0.3, '#b4e2f8'], [1, '#62abe0']]), lg(g, xs - w1 * 0.5, 0, xs + w1 * 0.5, 0, [[0, W(0.6)], [1, W(0.05)]]), 0.3);
    if (role === 'base'){
      for (let i = 0; i < m; i++){ if (i % 2) continue; const a = cl[i], b = cl[i + 1]; path(g, [a, b, [b[0], y1 + 3], [a[0] + (b[0] - a[0]) * 0.55, y1 + 3]]); g.fillStyle = 'rgba(46,112,186,0.26)'; g.fill(); }
      g.strokeStyle = 'rgba(40,104,176,0.38)'; g.lineWidth = 1; for (let i = 1; i < m; i++){ g.beginPath(); g.moveTo(cl[i][0], cl[i][1] + 2); g.lineTo(cl[i][0] + (r() - 0.5) * 3, y1 + 2); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 1.4; path(g, cl, true); g.stroke();
    }
  }

  // an iceberg: (x, y) the middle of its waterline, w wide, h high — two blunt towers, a lit face and a blue one each
  function berg(g, role, x, y, w, h, seed){
    const r = rngOf(seed), flip = r() < 0.5 ? -1 : 1, X = k => x + k * w * flip;
    const p1 = [X(-0.16 - 0.08 * r()), y - h * (0.86 + 0.14 * r())], sd = [X(0.07), y - h * (0.42 + 0.14 * r())], p2 = [X(0.24 + 0.06 * r()), y - h * (0.56 + 0.2 * r())];
    const A = [X(-0.5), y], sh1 = [X(-0.4), y - h * (0.3 + 0.2 * r())], sh2 = [X(0.42), y - h * (0.2 + 0.16 * r())], B = [X(0.5), y];
    const out = [A, sh1, [p1[0] - w * 0.06 * flip, p1[1] + h * 0.05], p1, [p1[0] + w * 0.07 * flip, p1[1] + h * 0.1], sd, [p2[0] - w * 0.05 * flip, p2[1] + h * 0.03], p2, sh2, B];
    F(g, role, out, lg(g, 0, y - h, 0, y, [[0, '#b9e2f6'], [0.5, '#74b9e4'], [0.86, '#3f8ccc'], [1, '#54c4d8']]), 0, rg(g, x, y - h * 0.2, 0, w * 0.5, [[0, W(0.5)], [1, W(0)]]));
    // the faces turned to the light (the light is on the left whichever way the berg lies)
    const faces = flip > 0 ? [[A, sh1, out[2], p1, [p1[0] + w * 0.03, y - h * 0.3], [X(-0.06), y]], [sd, out[6], p2, [p2[0] + w * 0.02, y - h * 0.2], [X(0.2), y], [X(0.1), y]]]
                           : [[B, sh2, p2, [p2[0] + w * 0.03, y - h * 0.2], [X(0.3), y]], [sd, out[4], p1, out[2], [p1[0] + w * 0.05, y - h * 0.34], [X(-0.2), y], [X(0.0), y]]];
    for (const f of faces){ F(g, role, f, lg(g, 0, y - h, 0, y, [[0, '#ffffff'], [0.5, '#eef8ff'], [0.85, '#bfe4f7'], [1, '#9fe0ea']]), lg(g, 0, y - h, 0, y, [[0, W(1)], [1, W(0.4)]]), 0); }
    if (role === 'base'){
      g.save(); path(g, out); g.clip();
      g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 0.8; g.lineCap = 'round';
      for (let i = 0; i < 5; i++){ const yy = y - h * (0.1 + i * 0.12); g.beginPath(); g.moveTo(x - w * 0.5, yy + (r() - 0.5) * 3); g.lineTo(x + w * 0.5, yy + (r() - 0.5) * 5); g.stroke(); }
      g.fillStyle = rg(g, x, y, 0, w * 0.5, [[0, 'rgba(150,246,246,0.6)'], [1, 'rgba(150,246,246,0)']]); g.fillRect(x - w * 0.5, y - h * 0.16, w, h * 0.16);
      g.restore();
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1; path(g, out.slice(0, 8), true); g.stroke();
      g.fillStyle = 'rgba(24,70,128,0.4)'; g.fillRect(x - w * 0.5, y - 2, w, 2);
    }
  }

  // a fir under snow: (x, y) its foot, h its height. Returns the spots for fairy lights.
  // o.deco dresses it for Christmas (the xmas kit of aurora/rigs/world.js): 1 = seen from afar — a gold star and a
  // coloured bulb on every spot (o.few: one a tier); 2 = near the eye — strings of gold beads along the boughs,
  // bulbs, glass balls and candy canes hanging from their tips, the star. A dressed fir's spots carry the colour
  // of their bulb (c) and the last of them is the star ({ star: its radius }).
  const HANG = [[-0.62, 0.3], [-0.2, 0.68], [-0.8, 0.04, 0.8]], GLASS = [1, 0, 3, 2, 6, 5];   // where the balls hang along a bough (tier by tier), their colours in turn
  function fir(g, role, x, y, h, r, o){
    o = o || {}; const tiers = o.tiers || Math.max(4, Math.min(12, Math.round(h / 22))), w = h * (o.wide || 0.4), lights = [];
    const X = o.deco && window.IceWorld ? window.IceWorld.xmas : null, rich = !!X && o.deco > 1, q = rngOf((x * 3 + h * 7) | 0), rb = rich ? h * 0.015 : Math.max(1.3, h * 0.024);
    let nl = Math.abs(Math.round(x)) % 4, nb = Math.abs(Math.round(x)) % 6;
    F(g, role, [[x - h * 0.028, y], [x + h * 0.028, y], [x + h * 0.02, y - h * 0.2], [x - h * 0.02, y - h * 0.2]], lg(g, x - h * 0.03, 0, x + h * 0.03, 0, [[0, '#5a4034'], [1, '#2a1c18']]), 0, 0);
    for (let i = 0; i < tiers; i++){
      const u = i / tiers, yb = y - h * (0.1 + u * 0.82), th = h * 0.24 * (1 - u * 0.45), hw = w * Math.pow(1 - u, 0.85) * (0.92 + r() * 0.16) + h * 0.02, droop = th * 0.18, teeth = Math.max(3, Math.round(hw / (h * 0.055)));
      if (role === 'base'){                                        // the bough: dark, its lower edge a fringe of needles
        g.beginPath(); g.moveTo(x, yb - th); g.lineTo(x + hw, yb + droop);
        for (let k = 1; k <= teeth; k++){ const xa = x + hw - (k - 0.5) * (2 * hw / teeth), xb = x + hw - k * (2 * hw / teeth), e = Math.abs(xb - x) / hw; g.lineTo(xa, yb + droop * (Math.abs(xa - x) / hw) - th * 0.09); g.lineTo(xb, yb + droop * e); }
        g.closePath(); g.fillStyle = lg(g, x - hw, 0, x + hw, 0, [[0, '#2c6252'], [0.45, '#1b4a3e'], [1, '#0d2b27']]); g.fill();
      }
      if (role !== 'glow'){                                        // the snow lying on it: a cap with a lobed hem, bright on the left
        const hem = yb - th * 0.26, lob = 3 + (hw > 30 ? 1 : 0);
        g.beginPath(); g.moveTo(x, yb - th - 1.5); g.quadraticCurveTo(x + hw * 0.36, yb - th * 0.5, x + hw * 0.92, hem + droop * 0.8);
        for (let k = 0; k < lob * 2; k++){ const xa = x + hw * 0.92 - (k + 0.5) * (hw * 1.84 / (lob * 2)), xb = x + hw * 0.92 - (k + 1) * (hw * 1.84 / (lob * 2)), e = Math.abs(xb - x) / hw; g.quadraticCurveTo(xa, hem + droop * 0.8 * (Math.abs(xa - x) / hw) + th * (k % 2 ? 0.04 : 0.13), xb, hem + droop * 0.8 * e); }
        g.quadraticCurveTo(x - hw * 0.36, yb - th * 0.5, x, yb - th - 1.5); g.closePath();
        g.fillStyle = role === 'base' ? lg(g, x - hw, 0, x + hw, 0, [[0, '#ffffff'], [0.42, '#f1f7fe'], [0.75, '#b9cfea'], [1, '#8fafd8']]) : lg(g, x - hw, 0, x + hw, 0, [[0, W(0.9)], [0.5, W(0.4)], [1, W(0)]]); g.fill();
        if (role === 'base' && h > 90){ g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(x - hw * 0.84, yb + droop * 0.6 - th * 0.12, th * 0.2, th * 0.11, -0.3, 0, TAU); g.fill(); g.fillStyle = 'rgba(176,200,232,0.95)'; g.beginPath(); g.ellipse(x + hw * 0.84, yb + droop * 0.6 - th * 0.12, th * 0.2, th * 0.11, 0.3, 0, TAU); g.fill(); }
      }
      if (i >= tiers - 1) continue;
      const sp = [{ x: x + hw * (i % 2 ? 0.6 : -0.56), y: yb + droop * 0.4 }, { x: x + hw * (i % 2 ? -0.18 : 0.22), y: yb - th * 0.02 }];
      if (X && o.few) sp.pop();
      if (rich){
        const ns = hw > h * 0.2 ? 3 : hw > h * 0.1 ? 2 : 1, yg = xx => yb - th * 0.12 + droop * 0.9 * Math.abs(xx - x) / hw;
        for (let k = 0; k < ns; k++){ const xa = x - hw * 0.84 + k * hw * 1.68 / ns, xb = xa + hw * 1.68 / ns; X.beads(g, role, xa, yg(xa), xb, yg(xb), th * 0.07, h * 0.0085); }
        for (const f of HANG[i % 3]){                              // what hangs from the tips of the boughs
          const k = Math.round((1 - f) * teeth / 2), xt = x + hw - k * (2 * hw / teeth), yt = yb + droop * Math.abs(xt - x) / hw, R = h * 0.023 * (0.85 + 0.3 * q());
          if (nb % 5 === 2) X.cane(g, role, xt, yt - h * 0.012, h * 0.085, f < 0 ? 1 : -1); else X.ball(g, role, xt, yt + R * 1.5, R, GLASS[nb % 6], R * 0.5);
          nb++;
        }
      }
      for (const p of sp){ if (X){ p.c = nl++ % 4; X.ball(g, role, p.x, p.y, rb, p.c); } lights.push(p); }
    }
    if (X){                                                        // the star on its tip
      const u = (tiers - 1) / tiers, R = Math.max(2.6, h * 0.07), ya = y - h * (0.1 + u * 0.82) - h * 0.24 * (1 - u * 0.45) - R * 0.45;
      X.star(g, role, x, ya, R); lights.push({ x, y: ya, c: 0, star: R });
    }
    return lights;
  }

  // the CRYSTAL TREE: a weeping tree of clear ice, strings of crystals hanging from its boughs.
  // (0,0) its foot, ~h high. Returns where the crystals hang (they chime when the tree is tapped).
  // o.deco: a light touch of December — a red ribbon tied round the trunk, a glass ball at the end of every fourth string.
  function crystalTree(g, role, h, o){
    const r = rngOf(909), tips = [], X = o && o.deco && window.IceWorld ? window.IceWorld.xmas : null; let ns = 0;
    const strip = (a, c, b, w0, w1, n) => {
      const Lp = [], Rp = []; let prev = a;
      for (let i = 0; i <= n; i++){ const u = i / n, p = quad(a, c, b, u), q = quad(a, c, b, Math.min(1, u + 0.02)), dx = q[0] - (i === n ? prev[0] : p[0]), dy = q[1] - (i === n ? prev[1] : p[1]), l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, u) / 2; Lp.push([p[0] + dy / l * w, p[1] - dx / l * w]); Rp.push([p[0] - dy / l * w, p[1] + dx / l * w]); prev = p; }
      const pl = Lp.concat(Rp.reverse()), xa = Math.min(a[0], b[0]) - w0, xb = Math.max(a[0], b[0]) + w0;
      F(g, role, pl, lg(g, xa, 0, xb, 0, [[0, '#ffffff'], [0.35, '#d4eeff'], [0.7, '#8cc6f2'], [1, '#5c9ede']]), lg(g, xa, 0, xb, 0, [[0, W(0.8)], [0.6, W(0.3)], [1, W(0.05)]]), 0.55);
      if (role === 'base'){ g.strokeStyle = W(0.9); g.lineWidth = Math.max(0.6, w1 * 0.16); g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); g.stroke(); }
    };
    const gem = (x, y, s) => {
      const pl = [[x, y - s], [x + s * 0.52, y], [x, y + s * 1.15], [x - s * 0.52, y]];
      F(g, role, pl, lg(g, x - s * 0.5, 0, x + s * 0.5, 0, [[0, '#ffffff'], [0.5, '#bfe9ff'], [1, '#6db6ee']]), 0.7, 1);
      if (role === 'base'){ g.strokeStyle = W(0.9); g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x, y + s * 1.15); g.moveTo(x - s * 0.52, y); g.lineTo(x + s * 0.52, y); g.stroke(); }
    };
    const strand = (x, y, len) => {
      if (role === 'base'){ g.strokeStyle = W(0.55); g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + len); g.stroke(); }
      const s = h * 0.022 * (0.8 + r() * 0.5); if (len > h * 0.09) gem(x, y + len * 0.5, s * 0.7);
      if (X && ns++ % 4 === 1) X.ball(g, role, x, y + len + s, s * 0.78, (ns >> 2) % 2); else gem(x, y + len + s, s);
      tips.push({ x, y: y + len + s, len: 0 });
    };
    // the mound it grows from, the trunk leaning a little, the crown
    F(g, role, [[-h * 0.2, 3], [-h * 0.1, -h * 0.035], [h * 0.02, -h * 0.05], [h * 0.14, -h * 0.03], [h * 0.22, 3]], lg(g, -h * 0.2, 0, h * 0.2, 0, [[0, '#ffffff'], [1, '#a9c8ea']]), 0.6, 0.15);
    const t0 = [0, -h * 0.02], t1 = [h * 0.035, -h * 0.5], tc = [-h * 0.05, -h * 0.26];
    strip(t0, tc, t1, h * 0.085, h * 0.04, 12);
    const boughs = [[0.42, -1, 0.40, 0.52, 0.56], [0.5, 1, 0.42, 0.56, 0.6], [0.62, -1, 0.34, 0.70, 0.56], [0.72, 1, 0.36, 0.74, 0.58], [0.84, -1, 0.24, 0.86, 0.5], [0.92, 1, 0.26, 0.9, 0.52], [1, -1, 0.1, 1.0, 0.5], [1, 1, 0.12, 0.98, 0.5]];
    for (const b of boughs){
      const a = quad(t0, tc, t1, Math.min(1, b[0])), sx = b[1], end = [a[0] + sx * h * b[2], -h * (b[3] - 0.1 - 0.06 * r())], ctl = [a[0] + sx * h * b[2] * 0.55, -h * (b[3] + 0.14)];
      if (b[0] >= 1){ end[1] = -h * (b[3] - 0.02); ctl[0] = a[0] + sx * h * 0.03; ctl[1] = -h * (b[3] - 0.2); }
      strip(a, ctl, end, h * 0.034 * (1.25 - b[0] * 0.5), h * 0.008, 10);
      for (const u of [0.5, 0.74, 1]){ const p = quad(a, ctl, end, u); strand(p[0], p[1] + 1, h * (0.05 + r() * 0.12) * (b[0] >= 1 ? 0.6 : 1)); }
      const m = quad(a, ctl, end, 0.45), tw = [m[0] + sx * h * 0.07, m[1] - h * 0.1]; strip(m, [m[0] + sx * h * 0.01, m[1] - h * 0.07], tw, h * 0.014, h * 0.005, 6); gem(tw[0], tw[1] - h * 0.012, h * 0.014);
    }
    strip(t1, [t1[0] - h * 0.03, -h * 0.76], [t1[0], -h * 0.96], h * 0.04, h * 0.008, 8);
    gem(t1[0], -h * 0.995, h * 0.032);                              // the crystal at its top
    if (X){
      const p = quad(t0, tc, t1, 0.3), bw = h * 0.037;
      if (role === 'base'){ g.strokeStyle = '#c0202e'; g.lineWidth = h * 0.02; g.lineCap = 'butt'; g.beginPath(); g.moveTo(p[0] - bw, p[1] + h * 0.004); g.lineTo(p[0] + bw, p[1] - h * 0.004); g.stroke(); }
      X.bow(g, role, p[0], p[1], h * 0.052);
    }
    return tips;
  }

  window.IceLand = { relief, glacier, berg, fir, crystalTree };
})();
