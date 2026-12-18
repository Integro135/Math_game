/* ── aurora/rigs/world.js — the painters of the CRYSTAL KINGDOM (aurora3.bg.js, 2026-12) ──
   The built things of the ice world: the ICE PALACE on its crag with the great
   stair, the lodge, the frozen fall, the floes, the ice sculptures and the
   sleigh.

   ONE PAINTER, THREE ROLES. Every painter is called up to three times with the
   same seed, so the three pictures register exactly:
     'base'  the thing in soft neutral light (the scene multiplies the hour's
             ambient colour over it),
     'mask'  white where the KEY light falls — the moon, the low sun, the rose
             of the alpenglow. The scene tints it and adds it on top, so a lit
             flank changes colour through the day and the shade does not,
     'glow'  white where the thing shines by itself (the light inside the
             palace's crystal, a window, a lantern) — tinted by the aurora.
   The light comes from the LEFT (the moon and the sun both ride the left sky).

   The mountains, the glacier, the firs, the crystal tree and the icebergs are
   in aurora/rigs/land.js.

   window.IceWorld = { rngOf, jag, noiseTile, icefall, palace, lodge, floe,
                       sculpture, sleigh, lancet, CRAG,
                       xmas: { LAMPS, star, ball, bow, wreath, swag, beads,
                               cane, gift, gifts } } */
(function(){
  'use strict';
  const PI = Math.PI, TAU = PI * 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  const W = a => 'rgba(255,255,255,' + a + ')';
  function rngOf(seed){ let s = seed >>> 0; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function lg(g, x0, y0, x1, y1, st){ const gr = g.createLinearGradient(x0, y0, x1, y1); for (const s of st) gr.addColorStop(s[0], s[1]); return gr; }
  function rg(g, x, y, r0, r1, st){ const gr = g.createRadialGradient(x, y, r0, x, y, r1); for (const s of st) gr.addColorStop(s[0], s[1]); return gr; }
  function path(g, pts, open){ g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); if (!open) g.closePath(); }
  // fill a polygon in the style that belongs to the role (null / 0 = nothing in that picture)
  function F(g, role, pts, b, m, gl){
    const s = role === 'base' ? b : role === 'mask' ? (typeof m === 'number' ? (m > 0 ? W(m) : null) : m) : (typeof gl === 'number' ? (gl > 0 ? W(gl) : null) : gl);
    if (!s) return; path(g, pts); g.fillStyle = s; g.fill();
  }
  // a broken line from a to b: midpoint displacement, the summit end stays sharp
  function jag(a, b, r, amp, n){
    let pts = [a, b];
    for (let k = 0; k < n; k++){
      const out = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++){
        const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, u = 0.35 + r() * 0.3, d = (r() - 0.5) * amp;
        out.push([p[0] + dx * u - dy / L * d, p[1] + dy * u + dx / L * d], q);
      }
      pts = out; amp *= 0.55;
    }
    return pts;
  }
  // a tiling fbm tile: white, the noise in the alpha
  function noiseTile(size, seed, oct, gain, curve){
    const r = rngOf(seed), data = new Float32Array(size * size); let amp = 1, tot = 0;
    for (let o = 0; o < oct; o++){
      const n = 4 << o, grid = new Float32Array(n * n); for (let i = 0; i < n * n; i++) grid[i] = r();
      for (let y = 0; y < size; y++){
        const fy = y / size * n, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), ya = (y0 % n) * n, yb = ((y0 + 1) % n) * n;
        for (let x = 0; x < size; x++){
          const fx = x / size * n, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), xa = x0 % n, xb = (x0 + 1) % n;
          data[y * size + x] += amp * lerp(lerp(grid[ya + xa], grid[ya + xb], sx), lerp(grid[yb + xa], grid[yb + xb], sx), sy);
        }
      }
      tot += amp; amp *= gain;
    }
    const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'), im = g.createImageData(size, size), d = im.data;
    for (let i = 0; i < size * size; i++){ let v = data[i] / tot; v = curve ? curve(v) : v; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255; d[i * 4 + 3] = v < 0 ? 0 : v > 1 ? 255 : v * 255; }
    g.putImageData(im, 0, 0); return cv;
  }

  // a frozen waterfall on a rock face: x,y = the foot's middle
  function icefall(g, role, o){
    const r = rngOf(o.seed || 11), w = o.w, h = o.h, x = o.x, y = o.y;
    const rock = jag([x - w * 0.62, y], [x - w * 0.5, y - h], r, 6, 3).concat(jag([x - w * 0.5, y - h], [x + w * 0.56, y - h * 0.96], r, 7, 3).slice(1), jag([x + w * 0.56, y - h * 0.96], [x + w * 0.7, y], r, 6, 3).slice(1));
    F(g, role, rock, lg(g, 0, y - h, 0, y, [[0, '#566a8c'], [1, '#33435f']]), 0.12, null);
    const n = Math.round(w / 9);
    for (let i = 0; i < n; i++){
      const cx = x - w * 0.42 + (i + 0.5) * (w * 0.86 / n) + (r() - 0.5) * 3, cw = 5 + r() * 6, top = y - h * (0.9 + r() * 0.08), len = h * (0.55 + r() * 0.42);
      const col = [[cx - cw / 2, top], [cx + cw / 2, top], [cx + cw * 0.32, top + len * 0.8], [cx, top + len], [cx - cw * 0.32, top + len * 0.8]];
      F(g, role, col, lg(g, cx - cw / 2, 0, cx + cw / 2, 0, [[0, '#f6fcff'], [0.45, '#bfe2f7'], [1, '#7fb4de']]), lg(g, cx - cw / 2, 0, cx + cw / 2, 0, [[0, W(0.85)], [0.5, W(0.2)], [1, W(0)]]), 0.16);
    }
    if (role === 'base'){ path(g, [[x - w * 0.56, y - h - 3], [x + w * 0.6, y - h * 0.96 - 3], [x + w * 0.56, y - h * 0.96 + 6], [x - w * 0.5, y - h + 6]]); g.fillStyle = '#fbfdff'; g.fill(); }
    else if (role === 'mask'){ path(g, [[x - w * 0.56, y - h - 3], [x + w * 0.6, y - h * 0.96 - 3], [x + w * 0.56, y - h * 0.96 + 3], [x - w * 0.5, y - h + 3]]); g.fillStyle = W(0.8); g.fill(); }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // DECEMBER — what is hung on the firs, the lodge and the palace for Christmas.
  // Every piece takes the role like a painter: in 'base' it has its own colours;
  // in 'mask' and 'glow' it is a HOLE cut in what is behind it (a red bow in
  // front of a moonlit wall is not a moonlit wall), so the three pictures still
  // register. Nothing here shines by itself: the painters hand the scene the
  // spots of their lamps — { x, y, c, r }, c an index into LAMPS — and the scene
  // twinkles a sprite on each.
  // ══════════════════════════════════════════════════════════════════════════
  const LAMPS = ['gold', 'red', 'blue', 'pink', 'green', 'white'];
  // [light, body, shade] of glass, ribbon and paper, by the same index (6 = violet)
  const BALL = [['#fff3b4', '#ffc531', '#d98a10'], ['#ff9a8e', '#e9323c', '#a01428'], ['#b4ecff', '#2ea9ea', '#1565ae'], ['#ffc9e6', '#ff66ae', '#c22d7a'],
                ['#b6f5c9', '#2fc06c', '#14783f'], ['#ffffff', '#f2f7ff', '#a9bedf'], ['#e6ceff', '#a45fea', '#6a2bb0']];
  function cut(g, role){ if (role === 'base') return false; g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.strokeStyle = 'rgba(0,0,0,0.88)'; return true; }
  const uncut = g => { g.globalCompositeOperation = 'source-over'; };
  // a gold star, R to its points
  function star(g, role, x, y, R){
    const pts = []; for (let i = 0; i < 10; i++){ const a = -PI / 2 + i * PI / 5, q = i % 2 ? R * 0.5 : R; pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
    path(g, pts); g.lineJoin = 'round'; g.lineWidth = R * 0.2;
    if (cut(g, role)){ g.fill(); g.stroke(); uncut(g); return; }
    g.strokeStyle = '#e39816'; g.stroke(); g.fillStyle = lg(g, x - R, y - R, x + R, y + R, [[0, '#fff6c4'], [0.5, '#ffcf3d'], [1, '#f5a81e']]); g.fill();
    path(g, pts.map(p => [x - R * 0.06 + (p[0] - x) * 0.46, y - R * 0.08 + (p[1] - y) * 0.46])); g.fillStyle = 'rgba(255,252,226,0.9)'; g.fill();
  }
  // a glass ball of colour c, r its radius; hang = the length of its thread (a lamp's bulb has none)
  function ball(g, role, x, y, r, c, hang){
    g.beginPath(); g.arc(x, y, r, 0, TAU);
    if (cut(g, role)){ g.fill(); uncut(g); return; }
    const B = BALL[c % BALL.length];
    g.fillStyle = rg(g, x - r * 0.35, y - r * 0.4, r * 0.1, r * 1.3, [[0, B[0]], [0.5, B[1]], [1, B[2]]]); g.fill();
    if (hang){ g.strokeStyle = 'rgba(250,224,150,0.95)'; g.lineWidth = Math.max(0.5, r * 0.18); g.beginPath(); g.moveTo(x, y - r); g.lineTo(x, y - r - hang); g.stroke(); g.fillStyle = '#f7d568'; g.fillRect(x - r * 0.3, y - r * 1.2, r * 0.6, r * 0.42); }
    if (r > 1.7){ g.fillStyle = W(0.9); g.beginPath(); g.ellipse(x - r * 0.36, y - r * 0.4, r * 0.27, r * 0.17, -0.6, 0, TAU); g.fill(); }
  }
  // a ribbon bow: (x, y) its knot, s half its width — two loops, two tails
  function bow(g, role, x, y, s, c){
    const B = BALL[c === undefined ? 1 : c];
    const loops = () => { g.beginPath(); for (const sx of [-1, 1]){ g.moveTo(x, y); g.bezierCurveTo(x + sx * s * 0.4, y - s * 0.85, x + sx * s * 1.1, y - s * 0.7, x + sx * s, y - s * 0.05); g.bezierCurveTo(x + sx * s * 1.05, y + s * 0.55, x + sx * s * 0.4, y + s * 0.45, x, y); } };
    const tails = () => { g.beginPath(); for (const sx of [-1, 1]){ g.moveTo(x, y); g.lineTo(x + sx * s * 0.8, y + s * 1.05); g.lineTo(x + sx * s * 0.44, y + s * 0.84); g.lineTo(x + sx * s * 0.24, y + s * 1.14); g.closePath(); } };
    if (cut(g, role)){ tails(); g.fill(); loops(); g.fill(); uncut(g); return; }
    tails(); g.fillStyle = B[2]; g.fill();
    loops(); g.fillStyle = lg(g, 0, y - s * 0.75, 0, y + s * 0.5, [[0, B[0]], [0.3, B[1]], [1, B[2]]]); g.fill();
    g.fillStyle = B[2]; for (const sx of [-1, 1]){ g.beginPath(); g.ellipse(x + sx * s * 0.54, y - s * 0.1, s * 0.2, s * 0.12, sx * 0.35, 0, TAU); g.fill(); }
    g.fillStyle = B[1]; g.beginPath(); g.arc(x, y, s * 0.25, 0, TAU); g.fill();
  }
  // a wreath of fir with red berries and a bow under it: R its outer radius
  function wreath(g, role, x, y, R){
    const rm = R * 0.74, lw = R * 0.52;
    g.lineWidth = lw; g.beginPath(); g.arc(x, y, rm, 0, TAU);
    if (cut(g, role)){ g.stroke(); uncut(g); bow(g, role, x, y + rm + R * 0.05, R * 0.62); return; }
    g.strokeStyle = '#17603a'; g.stroke();
    for (let i = 0; i < 14; i++){                                  // tufts of needles, the ones turned to the light brighter
      const a = i / 14 * TAU, c = Math.cos(a), s = Math.sin(a);
      g.fillStyle = c < -0.2 || s < -0.55 ? '#46ad62' : '#2a8448'; g.beginPath(); g.ellipse(x + c * rm, y + s * rm, lw * 0.52, lw * 0.3, a + 0.9, 0, TAU); g.fill();
    }
    g.fillStyle = '#f0403c'; for (const a of [-2.6, -1.57, -0.5, 0.45, 2.7]){ g.beginPath(); g.arc(x + Math.cos(a) * rm, y + Math.sin(a) * rm, R * 0.11, 0, TAU); g.fill(); }
    bow(g, role, x, y + rm + R * 0.05, R * 0.62);
  }
  // a rope of fir hung between two points, w thick; returns its lowest point (a lamp hangs there)
  function swag(g, role, x0, y0, x1, y1, sag, w){
    const mx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag * 2, tr = d => { g.beginPath(); g.moveTo(x0, y0 - d); g.quadraticCurveTo(mx, cy - d, x1, y1 - d); };
    g.lineCap = 'round'; g.lineWidth = w; tr(0);
    if (cut(g, role)){ g.stroke(); uncut(g); }
    else { g.strokeStyle = '#17603a'; g.stroke(); g.lineCap = 'butt'; g.setLineDash([w * 0.55, w * 0.7]); g.lineWidth = w * 0.6; g.strokeStyle = '#44a960'; tr(w * 0.17); g.stroke(); g.setLineDash([]); }
    return [mx, (y0 + y1) / 2 + sag];
  }
  // a string of gold beads between two points, r the bead (on the boughs of a fir)
  function beads(g, role, x0, y0, x1, y1, sag, r){
    const mx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag * 2, n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (r * 2.4)));
    if (cut(g, role)){ g.lineWidth = r * 1.7; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, cy, x1, y1); g.stroke(); uncut(g); return; }
    for (let k = 0; k < 2; k++){
      g.fillStyle = k ? 'rgba(255,250,214,0.85)' : '#f6b322'; g.beginPath();
      for (let i = 0; i <= n; i++){ const u = i / n, m = 1 - u, bx = m * m * x0 + 2 * m * u * mx + u * u * x1, by = m * m * y0 + 2 * m * u * cy + u * u * y1; if (k){ g.moveTo(bx, by - r * 0.3); g.arc(bx - r * 0.25, by - r * 0.3, r * 0.42, 0, TAU); } else { g.moveTo(bx + r, by); g.arc(bx, by, r, 0, TAU); } }
      g.fill();
    }
  }
  // a candy cane hung by its crook: (x, y) the top of the crook, s its length, dir ±1 the side the crook turns to
  function cane(g, role, x, y, s, dir){
    const r = s * 0.2, w = s * 0.17, tr = () => { g.beginPath(); g.moveTo(x, y + s); g.lineTo(x, y + r); g.arc(x + dir * r, y + r, r, dir > 0 ? PI : 0, dir > 0 ? TAU : PI, dir < 0); g.lineTo(x + dir * r * 2, y + r * 1.6); };
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (cut(g, role)){ g.lineWidth = w * 1.2; tr(); g.stroke(); uncut(g); return; }
    g.lineWidth = w * 1.5; g.strokeStyle = 'rgba(150,24,44,0.55)'; tr(); g.stroke();
    g.lineWidth = w; g.strokeStyle = '#ffffff'; tr(); g.stroke();
    g.lineCap = 'butt'; g.setLineDash([w * 0.8, w * 0.95]); g.strokeStyle = '#e9323c'; tr(); g.stroke(); g.setLineDash([]); g.lineCap = 'round';
  }
  // a wrapped present: (x, y) the middle of its foot, c its paper, rc its ribbon
  function gift(g, role, x, y, w, h, c, rc){
    if (cut(g, role)){ g.fillRect(x - w / 2, y - h, w, h); uncut(g); bow(g, role, x, y - h - w * 0.03, w * 0.3, rc); return; }
    const B = BALL[c], Rb = BALL[rc];
    g.fillStyle = lg(g, x - w / 2, 0, x + w / 2, 0, [[0, B[0]], [0.28, B[1]], [1, B[2]]]); g.fillRect(x - w / 2, y - h, w, h);
    g.fillStyle = 'rgba(10,20,60,0.14)'; g.fillRect(x - w / 2, y - h * 0.8, w, h * 0.07);                 // under the lid
    g.fillStyle = lg(g, x - w * 0.1, 0, x + w * 0.1, 0, [[0, Rb[0]], [0.5, Rb[1]], [1, Rb[2]]]); g.fillRect(x - w * 0.1, y - h, w * 0.2, h);
    bow(g, role, x, y - h - w * 0.03, w * 0.3, rc);
  }
  // a heap of presents in the snow: (x, y) the middle of its foot, s its size (1 = ~70 wide, ~44 high), n how many (2 … 4)
  function gifts(g, role, x, y, s, n){
    if (role === 'base'){ g.fillStyle = 'rgba(84,118,186,0.3)'; g.beginPath(); g.ellipse(x + 3 * s, y + 1.5 * s, 40 * s, 5 * s, 0, 0, TAU); g.fill(); }
    const L = [[2, -2, 22, 33, 3, 5], [-19, 0, 24, 22, 1, 0], [21, 0, 27, 17, 2, 5], [4, 3, 15, 13, 0, 1]];
    for (let i = 0; i < (n || 4); i++){ const b = L[i]; gift(g, role, x + b[0] * s, y + b[1] * s, b[2] * s, b[3] * s, b[4], b[5]); }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // THE ICE PALACE — unit space: (0,0) = the middle of its terrace, y up is
  // negative; the crag falls to the lake at y = +CRAG. The tallest tip stands
  // near y = −380. Returns its meta (windows, lights, beacon, tips, stair, and
  // xmas: the lamps of its December dress, in the order a wave runs along them).
  // ══════════════════════════════════════════════════════════════════════════
  const CRAG = 96;
  function lancet(g, x, y, w, h){ g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h * 0.58); g.quadraticCurveTo(x - w / 2, y - h * 0.9, x, y - h); g.quadraticCurveTo(x + w / 2, y - h * 0.9, x + w / 2, y - h * 0.58); g.lineTo(x + w / 2, y); g.closePath(); }
  function spire(g, role, S, meta, r){
    const y0 = S.y0 || 0, far = !!S.far, X = (px, py) => S.x + px - py * S.lean, P = (px, py) => [X(px, py), py + y0];
    const hw = S.w / 2, th = S.w * 0.42, c1 = -S.w * 0.2, c2 = S.w * 0.17, d1 = -S.w * 0.17, d2 = S.w * 0.145, H = -S.h;
    const bl = P(-hw, 0), b1 = P(c1, 0), b2 = P(c2, 0), br = P(hw, 0), tl = P(-th, H), t1 = P(d1, H), t2 = P(d2, H), tr = P(th, H), ap = P(S.w * 0.03, H - S.tip);
    const Y0 = y0 + H - S.tip, Y1 = y0, V = st => lg(g, 0, Y0, 0, Y1, st), k = far ? 0.72 : 1;
    F(g, role, [bl, b1, t1, tl], V(far ? [[0, '#d3e5f5'], [1, '#9dbfe2']] : [[0, '#f6fcff'], [0.5, '#dceffb'], [1, '#b4d8f3']]), 0.95 * k, V([[0, W(0.02)], [0.5, W(0.2 * k)], [1, W(0.5 * k)]]));
    F(g, role, [b1, b2, t2, t1], V(far ? [[0, '#a9c8e6'], [1, '#7ea9d6']] : [[0, '#bfdff5'], [0.5, '#9cc8ea'], [1, '#7db1df']]), 0.2 * k, V([[0, W(0.04)], [0.45, W(0.42 * k)], [1, W(0.95 * k)]]));
    F(g, role, [b2, br, tr, t2], V(far ? [[0, '#7fa5d2'], [1, '#5f88bd']] : [[0, '#8db5e0'], [0.5, '#6a98cf'], [1, '#4f7dba']]), 0, V([[0, W(0.02)], [0.5, W(0.22 * k)], [1, W(0.55 * k)]]));
    F(g, role, [tl, t1, ap], far ? '#e1eefa' : '#ffffff', 1 * k, 0.1);
    F(g, role, [t1, t2, ap], far ? '#b9d4ee' : '#cfe7f8', 0.3 * k, 0.16);
    F(g, role, [t2, tr, ap], far ? '#86abd6' : '#82acdb', 0, 0.06);
    if (role !== 'glow'){
      g.lineWidth = 0.7; g.strokeStyle = W(role === 'base' ? 0.55 : 0.4);
      g.beginPath(); g.moveTo(b1[0], b1[1]); g.lineTo(t1[0], t1[1]); g.lineTo(ap[0], ap[1]); g.moveTo(b2[0], b2[1]); g.lineTo(t2[0], t2[1]); g.lineTo(ap[0], ap[1]); g.moveTo(tl[0], tl[1]); g.lineTo(ap[0], ap[1]); g.stroke();
    }
    if (role === 'base'){                                         // planes inside the crystal
      g.strokeStyle = W(0.16); g.lineWidth = 0.6;
      for (let i = 0; i < 3; i++){ const a = P(c1 + 1, H * (0.15 + r() * 0.6)), b = P(c2 - 1, H * (0.2 + r() * 0.6)); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    } else for (let i = 0; i < 3; i++){ r(); r(); }
    // collars with snow on them
    for (const f of (S.collars || [])){
      const py = H * f, wv = lerp(hw, th, f) + 2.6;
      F(g, role, [P(-wv + 1, py + 2), P(wv - 1, py + 2), P(wv - 2.5, py + 8), P(-wv + 2.5, py + 8)], 'rgba(28,58,120,0.3)', 0, 0);
      F(g, role, [P(-wv, py + 2.2), P(wv, py + 2.2), P(wv, py - 2.4), P(-wv, py - 2.4)], lg(g, X(-wv, py), 0, X(wv, py), 0, [[0, '#f4fbff'], [0.5, '#cfe5f6'], [1, '#86add9']]), 0.55, 0.12);
      if (role !== 'glow'){ const a = P(-wv - 1, py - 2.2), b = P(wv + 1, py - 2.2), c = P(0, py - 9.5); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0] - wv * 0.5, c[1], c[0], c[1] + 1); g.quadraticCurveTo(c[0] + wv * 0.6, c[1] + 0.5, b[0], b[1]); g.closePath(); g.fillStyle = role === 'base' ? '#ffffff' : W(0.75); g.fill(); }
    }
    // lancet windows up the middle face
    for (let yy = S.w0 || 26; yy < S.h * 0.74; yy += S.gap || 40){
      const u = yy / S.h, px = lerp((c1 + c2) / 2, (d1 + d2) / 2, u), ww = (c2 - c1) * 0.5, wh = ww * 2.3, wx = X(px, -yy), wy = y0 - yy;
      if ((S.collars || []).some(f => Math.abs(f * S.h - yy - wh * 0.5) < wh * 0.75)) continue;
      if (role === 'base'){ lancet(g, wx, wy, ww, wh); g.fillStyle = far ? '#3a5f97' : '#234a86'; g.fill(); }
      meta.windows.push({ x: wx, y: wy, w: ww, h: wh, far });
    }
    meta.tips.push({ x: ap[0], y: ap[1], far });
    return ap;
  }
  function palace(g, role){
    const r = rngOf(4242), meta = { windows: [], lights: [], tips: [], xmas: [], crag: CRAG, box: [-300, -410, 240, CRAG] }, towers = [];
    // ── the crag ──
    const cl = jag([-222, CRAG], [-178, 4], r, 14, 4), cr = jag([186, 4], [232, CRAG], r, 14, 4), crag = cl.concat(cr);
    F(g, role, crag, lg(g, 0, 0, 0, CRAG, [[0, '#a9cdec'], [0.5, '#6f9fd0'], [1, '#3d6aa6']]), 0.1, lg(g, 0, 0, 0, CRAG, [[0, W(0.3)], [1, W(0.02)]]));
    if (role !== 'glow'){
      g.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < 22; i++){                                // its facets
        const fx = -200 + r() * 400, fy = 6 + r() * 76, fw = 26 + r() * 54, fh = 22 + r() * 46, n = r() * 2 - 1, sk = (r() - 0.5) * 26;
        const pl = [[fx, fy], [fx + fw, fy + (r() - 0.5) * 12], [fx + fw + sk, fy + fh], [fx + sk * 0.6, fy + fh + (r() - 0.5) * 10]];
        if (role === 'base'){ path(g, pl); g.fillStyle = n < -0.15 ? 'rgba(226,242,255,' + (0.2 + 0.3 * -n) + ')' : 'rgba(28,66,128,' + (0.12 + 0.26 * Math.abs(n)) + ')'; g.fill(); }
        else if (n < -0.15){ path(g, pl); g.fillStyle = W(0.25 + 0.45 * -n); g.fill(); }
      }
      g.fillStyle = lg(g, 0, CRAG - 26, 0, CRAG, [[0, 'rgba(20,50,104,0)'], [1, role === 'base' ? 'rgba(20,50,104,0.5)' : 'rgba(0,0,0,0)']]); g.fillRect(-240, CRAG - 26, 490, 28);
      g.globalCompositeOperation = 'source-over';
    } else for (let i = 0; i < 22; i++){ r(); r(); r(); r(); r(); r(); r(); r(); }
    // ── the back row of spires, the curtain wall, the front row ──
    const back = [{ x: -84, w: 27, h: 205, tip: 46, lean: -0.055, collars: [0.5] }, { x: 68, w: 25, h: 232, tip: 50, lean: 0.045, collars: [0.42] }, { x: -28, w: 23, h: 276, tip: 54, lean: -0.012, collars: [0.6] },
                  { x: 112, w: 21, h: 160, tip: 40, lean: 0.075 }, { x: -124, w: 21, h: 142, tip: 36, lean: -0.085 }, { x: 24, w: 20, h: 300, tip: 44, lean: 0.006 }];
    for (const S of back){ S.far = true; S.gap = 46; spire(g, role, S, meta, r); }
    // the wall: an arcade under a line of small crystals
    const wall = [[-150, 0], [-150, -58], [-136, -74], [-118, -60], [-100, -78], [-82, -62], [-62, -84], [62, -84], [82, -62], [100, -80], [118, -62], [136, -76], [150, -58], [150, 0]];
    F(g, role, wall, lg(g, -150, 0, 150, 0, [[0, '#cfe6f8'], [0.45, '#9fc9ec'], [1, '#5f8fc8']]), lg(g, -150, 0, 150, 0, [[0, W(0.7)], [0.4, W(0.2)], [1, W(0)]]), lg(g, 0, -84, 0, 0, [[0, W(0.04)], [1, W(0.3)]]));
    for (let i = 0; i < 9; i++){
      const ax = -128 + i * 32; if (Math.abs(ax) < 40) continue;
      if (role === 'base'){ lancet(g, ax, -8, 12, 34); g.fillStyle = '#27508c'; g.fill(); }
      meta.windows.push({ x: ax, y: -8, w: 12, h: 34, far: false, low: true });
    }
    const front = [{ x: -142, w: 23, h: 92, tip: 36, lean: -0.095, gap: 34 }, { x: 140, w: 23, h: 104, tip: 38, lean: 0.09, gap: 34 },
                   { x: -100, w: 31, h: 148, tip: 48, lean: -0.06, collars: [0.52] }, { x: 99, w: 31, h: 168, tip: 50, lean: 0.055, collars: [0.48] },
                   { x: -52, w: 39, h: 218, tip: 60, lean: -0.03, collars: [0.36, 0.7] }, { x: 51, w: 37, h: 246, tip: 62, lean: 0.026, collars: [0.4, 0.72] },
                   { x: 0, w: 56, h: 302, tip: 80, lean: 0, collars: [0.3, 0.56, 0.8], w0: 104, gap: 44 }];
    let keep = null;
    for (const S of front) keep = spire(g, role, S, meta, r);
    // flying bridges
    const bridge = (x0, y0, x1, y1, sag) => {
      if (role === 'glow') return;
      const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - sag;
      g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1);
      g.strokeStyle = role === 'base' ? '#9ec8ec' : W(0.25); g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(x0, y0 - 1.6); g.quadraticCurveTo(mx, my - 1.6, x1, y1 - 1.6); g.strokeStyle = role === 'base' ? '#f7fcff' : W(0.7); g.lineWidth = 1.6; g.stroke();
      if (role === 'base') for (let i = 1; i < 7; i++){ const u = i / 7, m = 1 - u, bx = m * m * x0 + 2 * m * u * mx + u * u * x1, by = m * m * y0 + 2 * m * u * my + u * u * y1; g.beginPath(); g.moveTo(bx - 1.2, by + 2); g.lineTo(bx, by + 6 + (i % 3) * 3); g.lineTo(bx + 1.2, by + 2); g.fillStyle = '#d9eefc'; g.fill(); }
    };
    bridge(-46, -150, -8, -172, 10); bridge(10, -196, 46, -176, 9); bridge(58, -120, 94, -104, 8); bridge(-96, -92, -58, -108, 8);
    // December on the towers: a rope of fir under a high collar, a bow at each end, a lamp at its lowest
    for (const t of [[front[6], 0.56], [front[6], 0.8], [front[4], 0.7], [front[5], 0.72]]){
      const S = t[0], py = -S.h * t[1], wv = lerp(S.w / 2, S.w * 0.42, t[1]) + 1.2, xa = S.x - wv - py * S.lean, xb = S.x + wv - py * S.lean;
      const m = swag(g, role, xa, py + 3.4, xb, py + 3.4, wv * 0.3, 2.8); for (const ex of [xa, xb]) bow(g, role, ex, py + 3.8, 3.6);
      ball(g, role, m[0], m[1] + 3, 1.9, 0); towers.push({ x: m[0], y: m[1] + 3, c: 0, r: 1.4 });
    }
    // ── the gatehouse and the great gate ──
    const gh = [[-40, 0], [-40, -62], [-28, -74], [0, -104], [28, -74], [40, -62], [40, 0]];
    F(g, role, gh, lg(g, -40, 0, 40, 0, [[0, '#f0f9ff'], [0.4, '#c3e0f6'], [1, '#7fb0de']]), lg(g, -40, 0, 40, 0, [[0, W(0.9)], [0.45, W(0.25)], [1, W(0)]]), lg(g, 0, -100, 0, 0, [[0, W(0.06)], [1, W(0.34)]]));
    F(g, role, [[-40, -62], [-28, -74], [0, -104], [0, -92], [-26, -66], [-40, -56]], '#ffffff', 0.9, 0);
    F(g, role, [[40, -62], [28, -74], [0, -104], [0, -92], [26, -66], [40, -56]], '#b9d8f2', 0.1, 0);
    if (role === 'base'){
      lancet(g, 0, 0, 34, 60); g.fillStyle = lg(g, 0, -60, 0, 0, [[0, '#ffe7a8'], [0.6, '#ffc96a'], [1, '#fff3cf']]); g.fill();
      g.strokeStyle = 'rgba(120,70,20,0.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -58); g.stroke();
      lancet(g, 0, 0, 40, 66); g.strokeStyle = '#f4fbff'; g.lineWidth = 2.4; g.stroke();
    } else if (role === 'glow'){ lancet(g, 0, 0, 34, 60); g.fillStyle = W(0.25); g.fill(); }
    meta.gate = { x: 0, y: -4, w: 34, h: 60 };
    wreath(g, role, 0, -80, 9.5);                                  // December: a great wreath over the gate, a small one on each pillar
    for (const sx of [-1, 1]){                                     // two slim pillars with lanterns
      F(g, role, [[sx * 46, 0], [sx * 46, -46], [sx * 50, -56], [sx * 54, -46], [sx * 54, 0]], lg(g, sx * 46, 0, sx * 54, 0, [[0, sx < 0 ? '#f6fcff' : '#cfe6f8'], [1, sx < 0 ? '#a7cdec' : '#6f9fd2']]), sx < 0 ? 0.7 : 0.1, 0.3);
      meta.lights.push({ x: sx * 50, y: -60, r: 1.5, warm: true });
      wreath(g, role, sx * 50, -15, 5.6);
    }
    // the terrace and its rail
    const ter = [[-176, 2], [-150, -4], [150, -4], [184, 2], [150, 9], [-150, 9]];
    F(g, role, ter, lg(g, 0, -4, 0, 9, [[0, '#ffffff'], [1, '#bcd9f2']]), 0.6, 0.12);
    if (role === 'base'){ g.fillStyle = 'rgba(255,214,140,0.5)'; g.beginPath(); g.ellipse(0, 3, 46, 5, 0, 0, TAU); g.fill(); }
    else if (role === 'glow'){ g.fillStyle = W(0.35); g.beginPath(); g.ellipse(0, 3, 50, 6, 0, 0, TAU); g.fill(); }
    // snow on the crag's shoulders, icicles under its lip
    if (role !== 'glow'){
      g.fillStyle = role === 'base' ? lg(g, 0, 0, 0, 22, [[0, '#ffffff'], [1, '#c5def4']]) : W(0.65);
      g.beginPath(); g.moveTo(-182, 6); g.quadraticCurveTo(-170, -6, -150, 6); g.quadraticCurveTo(-164, 18, -176, 22); g.quadraticCurveTo(-190, 14, -182, 6); g.fill();
      g.beginPath(); g.moveTo(150, 6); g.quadraticCurveTo(172, -6, 190, 6); g.quadraticCurveTo(196, 16, 184, 24); g.quadraticCurveTo(166, 18, 150, 6); g.fill();
    }
    for (let i = 0; i < 30; i++){
      const ix = -172 + i * 12.2 + (r() - 0.5) * 6, il = 8 + r() * 22, iw = 2 + r() * 2.6;
      F(g, role, [[ix - iw, 8], [ix + iw, 8], [ix, 8 + il]], lg(g, 0, 8, 0, 8 + il, [[0, '#eef8ff'], [1, 'rgba(170,214,246,0.55)']]), 0.3, 0.2);
    }
    // a rope of fir along the terrace's lip, from its right end to the gate (the stair carries it on), a bow at each joint, a lamp in each bay
    const lip = x => x < -30 ? 0.5 : x > 150 ? 7 - (x - 150) * 0.13 : 7, bays = [], hung = (m, c, sz) => { ball(g, role, m[0], m[1] + 3, 1.9, c); return { x: m[0], y: m[1] + 3, c, r: sz }; };
    for (let k = 0; k < 6; k++){ const xa = k ? -34 + k * 35.6 : -37, xb = -34 + (k + 1) * 35.6; bays.push(hung(swag(g, role, xa, lip(xa), xb, lip(xb), 5, 3), [1, 0, 3, 0, 1, 0][k], 1.4)); }
    for (let k = 1; k <= 6; k++) bow(g, role, -34 + k * 35.6, lip(-34 + k * 35.6) + 0.4, 3.9);
    for (let k = 5; k >= 0; k--) meta.xmas.push(bays[k]);
    // ── the great stair: sweeping down from the terrace to the lake on the left ──
    const SP = [[-52, 6], [-150, 10], [-168, 70], [-292, CRAG + 2]], n = 30;
    const at = u => { const m = 1 - u; return [m * m * m * SP[0][0] + 3 * m * m * u * SP[1][0] + 3 * m * u * u * SP[2][0] + u * u * u * SP[3][0], m * m * m * SP[0][1] + 3 * m * m * u * SP[1][1] + 3 * m * u * u * SP[2][1] + u * u * u * SP[3][1]]; };
    const wAt = u => lerp(30, 72, u * u * 0.6 + u * 0.4), Ls = [], Rs = [];
    for (let i = 0; i <= n; i++){ const p = at(i / n), w = wAt(i / n); Ls.push([p[0] - w * 0.5, p[1] - w * 0.06]); Rs.push([p[0] + w * 0.5, p[1] + w * 0.06]); }
    // the piers under it
    F(g, role, Rs.slice(4).concat([[Rs[n][0], CRAG + 2], [Rs[4][0], CRAG + 2]]), lg(g, 0, 10, 0, CRAG, [[0, 'rgba(160,205,240,0.8)'], [1, 'rgba(72,120,180,0.85)']]), 0, 0.1);
    if (role === 'base') for (let i = 0; i < 3; i++){ const ax = Rs[8 + i * 7][0] + 6, ah = CRAG - Rs[8 + i * 7][1] - 8; if (ah > 10){ lancet(g, ax, CRAG + 2, 15 - i * 1.5, ah); g.fillStyle = 'rgba(22,52,108,0.55)'; g.fill(); } }
    for (let i = 0; i < n; i++){
      const tread = [Ls[i], Rs[i], Rs[i + 1], Ls[i + 1]], u = i / n;
      F(g, role, tread, i % 2 ? '#f3faff' : '#dbeefb', 0.45, 0.05);
      const k = 0.3, ris = [[lerp(Ls[i][0], Ls[i + 1][0], 1 - k), lerp(Ls[i][1], Ls[i + 1][1], 1 - k)], [lerp(Rs[i][0], Rs[i + 1][0], 1 - k), lerp(Rs[i][1], Rs[i + 1][1], 1 - k)], Rs[i + 1], Ls[i + 1]];
      F(g, role, ris, 'rgba(90,140,200,' + (0.5 + 0.2 * u) + ')', 0, 0.2);
    }
    if (role !== 'glow'){                                          // the rails
      for (const side of [Ls, Rs]){
        g.beginPath(); g.moveTo(side[0][0], side[0][1] - 9); for (let i = 1; i <= n; i++) g.lineTo(side[i][0], side[i][1] - 9 - i * 0.18);
        g.strokeStyle = role === 'base' ? '#f8fcff' : W(side === Ls ? 0.8 : 0.3); g.lineWidth = 1.8; g.lineCap = 'round'; g.stroke();
        for (let i = 0; i <= n; i += 3){ g.beginPath(); g.moveTo(side[i][0], side[i][1]); g.lineTo(side[i][0], side[i][1] - 9 - i * 0.18); g.lineWidth = 1.5; g.strokeStyle = role === 'base' ? '#cfe6f8' : W(0.3); g.stroke(); }
      }
    }
    for (const side of [Ls, Rs]) for (let i = 0; i <= n; i += 6) meta.lights.push({ x: side[i][0], y: side[i][1] - 12 - i * 0.18, r: 1.3 + i * 0.03, warm: i % 12 === 0 });
    // … and down the near rail of the stair, post to post, a bow under every lantern
    for (let i = 0; i < n; i += 3){
      const u = i / n, a = Rs[i], b = Rs[i + 3], m = swag(g, role, a[0], a[1] - 8 - i * 0.18, b[0], b[1] - 8 - (i + 3) * 0.18, 3 + u * 3, 2.4 + u * 1.4);
      if (i % 6 === 3) meta.xmas.push(hung(m, [3, 0, 1, 0, 3][(i - 3) / 6], 1.4 + u * 0.5));
    }
    for (let i = 0; i <= n; i += 6) bow(g, role, Rs[i][0], Rs[i][1] - 7.4 - i * 0.18, 3.5 + i * 0.07);
    for (const t of towers) meta.xmas.push(t);
    // the beacon: a crystal on the highest tip, in December at the heart of a gold star
    const bx = keep[0], by = keep[1] - 9;
    if (role !== 'glow') star(g, role, bx, by - 2, 15); meta.xmas.push({ x: bx, y: by - 2, c: 0, r: 3.2 });
    F(g, role, [[bx, by - 15], [bx + 6.5, by], [bx, by + 11], [bx - 6.5, by]], '#e9f7ff', 0.5, 0.9);
    F(g, role, [[bx, by - 15], [bx + 6.5, by], [bx, by + 2]], '#a8d2f2', 0, 0.5);
    F(g, role, [[bx, by - 15], [bx - 6.5, by], [bx, by + 2]], '#ffffff', 1, 0.9);
    meta.beacon = { x: bx, y: by - 2 };
    meta.stair = { top: SP[0], foot: SP[3] };
    return meta;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // THE COSY CORNER
  // ══════════════════════════════════════════════════════════════════════════
  // a little timber lodge under a heavy roof of snow: (0,0) = the middle of its floor line; ~120 wide, ~110 high.
  // Returns its meta (windows, chimney, door, and xmas: the lamps of its December dress, in the order a wave runs along them).
  function lodge(g, role){
    const meta = { windows: [], chimney: [34, -104], door: [-8, 0], lantern: [-30, -40], xmas: [] };
    F(g, role, [[-56, 0], [-56, -50], [56, -50], [56, 0]], lg(g, 0, -50, 0, 0, [[0, '#8a5632'], [1, '#5e3820']]), lg(g, -56, 0, 56, 0, [[0, W(0.22)], [1, W(0)]]), 0);
    if (role === 'base'){
      g.strokeStyle = 'rgba(50,26,12,0.45)'; g.lineWidth = 1; for (let y = -42; y < 0; y += 9){ g.beginPath(); g.moveTo(-56, y); g.lineTo(56, y); g.stroke(); }
      for (const ex of [-56, 56]) for (let y = -46; y < 0; y += 9){ g.beginPath(); g.arc(ex, y, 4.2, 0, TAU); g.fillStyle = '#9a6238'; g.fill(); g.beginPath(); g.arc(ex, y, 1.6, 0, TAU); g.fillStyle = '#5a3319'; g.fill(); }
    }
    F(g, role, [[-56, -50], [0, -92], [56, -50]], lg(g, 0, -92, 0, -50, [[0, '#7a4a2a'], [1, '#6a3f22']]), 0, 0);
    F(g, role, [[28, -70], [28, -106], [42, -106], [42, -60]], lg(g, 28, 0, 42, 0, [[0, '#9aa3b4'], [1, '#5f6880']]), 0.3, 0);
    if (role !== 'glow'){                                          // the snow on the roof, in two slopes, and on the chimney
      g.fillStyle = role === 'base' ? lg(g, -70, 0, 4, 0, [[0, '#ffffff'], [1, '#e3f0fb']]) : W(0.9);
      g.beginPath(); g.moveTo(-70, -46); g.quadraticCurveTo(-40, -76, 0, -104); g.lineTo(3, -92); g.quadraticCurveTo(-30, -66, -62, -38); g.quadraticCurveTo(-72, -38, -70, -46); g.fill();
      g.fillStyle = role === 'base' ? lg(g, 0, 0, 70, 0, [[0, '#c9ddf2'], [1, '#9dbde0']]) : W(0.08);
      g.beginPath(); g.moveTo(70, -46); g.quadraticCurveTo(40, -76, 0, -104); g.lineTo(-3, -92); g.quadraticCurveTo(30, -66, 62, -38); g.quadraticCurveTo(72, -38, 70, -46); g.fill();
      g.fillStyle = role === 'base' ? '#ffffff' : W(0.7); g.beginPath(); g.ellipse(35, -107, 10, 4.5, 0, 0, TAU); g.fill();
      if (role === 'base') for (let i = 0; i < 12; i++){ const ix = -64 + i * 11.5, s = i < 6 ? -1 : 1, iy = -40 + Math.abs(ix) * -0.08; g.beginPath(); g.moveTo(ix - 1.6, iy); g.lineTo(ix + 1.6, iy); g.lineTo(ix + s * 0.2, iy + 5 + (i * 7 % 5) * 2); g.fillStyle = 'rgba(214,236,252,0.9)'; g.fill(); }
    }
    const win = (x, y, w, h) => {
      if (role === 'base'){ g.fillStyle = '#4a2a15'; g.fillRect(x - w / 2 - 2, y - h - 2, w + 4, h + 4); g.fillStyle = lg(g, 0, y - h, 0, y, [[0, '#ffd27a'], [1, '#ffab45']]); g.fillRect(x - w / 2, y - h, w, h);
        g.fillStyle = '#4a2a15'; g.fillRect(x - 0.8, y - h, 1.6, h); g.fillRect(x - w / 2, y - h / 2 - 0.8, w, 1.6); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y + 2, w / 2 + 3, 2.4, 0, 0, TAU); g.fill(); }
      else if (role === 'glow'){ g.fillStyle = W(0.5); g.fillRect(x - w / 2, y - h, w, h); }
      meta.windows.push({ x, y: y - h / 2, w, h });
    };
    win(26, -16, 20, 20); win(-36, -16, 16, 20); win(0, -62, 12, 12);
    if (role === 'base'){ lancet(g, -8, 0, 18, 34); g.fillStyle = '#4b2a15'; g.fill(); g.fillStyle = '#f2c14a'; g.beginPath(); g.arc(-3, -9, 1.4, 0, TAU); g.fill(); }
    // December: a wreath on the door, a rope of fir with two bows under the eaves, a string of lamps up the gable and a star at its peak
    const on = role !== 'glow', eave = t => { const m = 1 - t; return [m * m * 3 - 60 * m * t - 62 * t * t, -92 * m * m - 132 * m * t - 38 * t * t + 2.8]; };
    const lamp = (x, y, c, r, rb) => { if (on) ball(g, role, x, y, rb || 2.3, c); meta.xmas.push({ x, y, c, r }); };
    if (on){
      wreath(g, role, -8, -22.5, 7.5);
      for (let k = 0; k < 3; k++) swag(g, role, -54 + k * 36, -48, -18 + k * 36, -48, 5, 3.2);
      for (const sx of [-1, 1]) bow(g, role, sx * 18, -47.6, 4.3);
      if (role === 'base') for (const sx of [-1, 1]){ g.beginPath(); for (let i = 0; i <= 12; i++){ const p = eave(0.06 + i * 0.062); g.lineTo(sx * p[0], p[1] - 1.3 + (i % 2) * 1.1); } g.strokeStyle = 'rgba(26,44,34,0.75)'; g.lineWidth = 0.7; g.stroke(); }
    }
    for (let k = 4; k >= 0; k--){ const p = eave(0.14 + k * 0.155); lamp(p[0], p[1], [1, 0, 4, 3, 2][k], 1); }
    if (on) star(g, role, 0, -84, 5.6); meta.xmas.push({ x: 0, y: -84, c: 0, r: 1.8 });
    for (let k = 0; k < 5; k++){ const p = eave(0.14 + k * 0.155); lamp(-p[0], p[1], [4, 3, 2, 1, 0][k], 1); }
    for (let k = 0; k < 3; k++) lamp(-36 + k * 36, -42.6, 5, 0.8, 1.5);
    // the woodpile and the drift at the door
    if (role === 'base'){ for (let i = 0; i < 9; i++){ const lx = 68 + (i % 4) * 8 - (i > 3 ? 4 : 0) + (i > 6 ? 8 : 0), ly = -4 - (i > 3 ? 7 : 0) - (i > 6 ? 7 : 0); g.beginPath(); g.arc(lx, ly, 4, 0, TAU); g.fillStyle = '#a06a3c'; g.fill(); g.beginPath(); g.arc(lx, ly, 2, 0, TAU); g.fillStyle = '#d9a66c'; g.fill(); }
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(80, -19, 17, 4.5, 0, 0, TAU); g.fill(); }
    F(g, role, [[-90, 2], [-70, -8], [-40, -3], [40, -3], [70, -8], [104, 2], [60, 8], [-60, 8]], lg(g, 0, -8, 0, 8, [[0, '#ffffff'], [1, '#cfe2f5']]), 0.5, 0);
    if (on) gifts(g, role, 14, -2.4, 0.3, 3);                      // presents left by the door
    if (role === 'glow'){ g.fillStyle = rg(g, 6, 8, 0, 70, [[0, W(0.4)], [1, W(0)]]); g.beginPath(); g.ellipse(6, 8, 78, 16, 0, 0, TAU); g.fill(); }
    return meta;
  }
  // a flat floe: (x, y) its middle, w wide
  function floe(g, role, x, y, w, seed){
    const r = rngOf(seed), n = 9, top = [], th = w * 0.07;
    for (let i = 0; i <= n; i++){ const a = PI + i / n * PI; top.push([x + Math.cos(a) * w / 2 * (0.9 + r() * 0.14), y + Math.sin(a) * w * 0.1 * (0.8 + r() * 0.4)]); }
    for (let i = 0; i <= n; i++){ const a = i / n * PI; top.push([x + Math.cos(a) * w / 2 * (0.9 + r() * 0.14), y + Math.sin(a) * w * 0.1 * (0.8 + r() * 0.4)]); }
    F(g, role, top.map(p => [p[0], p[1] + th]), lg(g, 0, y, 0, y + th + w * 0.1, [[0, '#7fb6e0'], [1, '#2f6aa6']]), 0, 0.2);
    F(g, role, top, lg(g, x - w / 2, 0, x + w / 2, 0, [[0, '#ffffff'], [1, '#cfe4f6']]), lg(g, x - w / 2, 0, x + w / 2, 0, [[0, W(0.7)], [1, W(0.15)]]), 0);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // THINGS MADE OF MAGIC — ice sculptures (unit box: feet at (0,0), ~100 high), the sleigh
  // ══════════════════════════════════════════════════════════════════════════
  function sculpture(g, kind){
    const ice = (x0, x1) => lg(g, x0, 0, x1, 0, [[0, '#ffffff'], [0.4, '#c9ecff'], [1, '#6fb4ea']]);
    g.lineJoin = 'round';
    const plinth = () => { g.fillStyle = lg(g, -26, 0, 26, 0, [[0, '#f5fcff'], [1, '#7fb6e6']]); g.beginPath(); g.moveTo(-26, 0); g.lineTo(-20, -9); g.lineTo(20, -9); g.lineTo(26, 0); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-20, -10.5, 40, 2); };
    const edge = () => { g.strokeStyle = W(0.85); g.lineWidth = 1.2; g.stroke(); };
    plinth();
    if (kind === 'heart'){
      g.beginPath(); g.moveTo(0, -12); g.bezierCurveTo(-52, -52, -34, -104, 0, -72); g.bezierCurveTo(34, -104, 52, -52, 0, -12); g.closePath(); g.fillStyle = ice(-40, 40); g.fill(); edge();
      g.beginPath(); g.moveTo(0, -12); g.lineTo(0, -72); g.moveTo(0, -44); g.lineTo(-26, -70); g.moveTo(0, -44); g.lineTo(26, -70); g.strokeStyle = W(0.45); g.lineWidth = 0.9; g.stroke();
      g.fillStyle = W(0.8); g.beginPath(); g.ellipse(-19, -74, 7, 4, -0.7, 0, TAU); g.fill();
    } else if (kind === 'star'){
      g.beginPath(); for (let i = 0; i < 10; i++){ const a = -PI / 2 + i * PI / 5, R = i % 2 ? 19 : 46; g.lineTo(Math.cos(a) * R, -56 + Math.sin(a) * R); } g.closePath(); g.fillStyle = ice(-46, 46); g.fill(); edge();
      g.beginPath(); for (let i = 0; i < 5; i++){ const a = -PI / 2 + i * TAU / 5; g.moveTo(0, -56); g.lineTo(Math.cos(a) * 46, -56 + Math.sin(a) * 46); } g.strokeStyle = W(0.5); g.lineWidth = 0.9; g.stroke();
    } else if (kind === 'swan'){
      g.beginPath(); g.moveTo(-34, -12); g.bezierCurveTo(-44, -40, -8, -52, 22, -40); g.bezierCurveTo(40, -34, 40, -14, 24, -11); g.closePath(); g.fillStyle = ice(-40, 36); g.fill(); edge();
      g.beginPath(); g.moveTo(-30, -18); g.bezierCurveTo(-52, -44, -30, -62, -6, -42); g.bezierCurveTo(-22, -46, -30, -36, -18, -22); g.closePath(); g.fillStyle = lg(g, -50, 0, -6, 0, [[0, '#ffffff'], [1, '#a9d8f6']]); g.fill(); edge();
      g.beginPath(); g.moveTo(18, -38); g.bezierCurveTo(38, -58, 6, -78, 22, -96); g.bezierCurveTo(32, -104, 44, -96, 40, -86); g.lineTo(52, -82); g.lineTo(38, -80); g.bezierCurveTo(26, -76, 50, -54, 30, -30); g.closePath(); g.fillStyle = ice(8, 50); g.fill(); edge();
      g.fillStyle = '#2b5c9c'; g.beginPath(); g.arc(34, -92, 1.6, 0, TAU); g.fill();
    } else {                                                       // 'deer': a fawn
      g.beginPath(); g.moveTo(-26, -40); g.bezierCurveTo(-30, -62, 10, -66, 22, -52); g.bezierCurveTo(28, -44, 22, -36, 12, -36); g.lineTo(-18, -34); g.closePath(); g.fillStyle = ice(-30, 26); g.fill(); edge();
      for (const lx of [-20, -11, 9, 17]){ g.beginPath(); g.moveTo(lx - 3, -38); g.lineTo(lx + 3, -38); g.lineTo(lx + 1.6, -10); g.lineTo(lx - 1.6, -10); g.closePath(); g.fillStyle = ice(lx - 4, lx + 4); g.fill(); }
      g.beginPath(); g.moveTo(14, -50); g.bezierCurveTo(20, -66, 22, -74, 26, -80); g.lineTo(34, -78); g.bezierCurveTo(30, -66, 30, -56, 24, -44); g.closePath(); g.fillStyle = ice(12, 36); g.fill(); edge();
      g.beginPath(); g.ellipse(33, -84, 10, 7, -0.25, 0, TAU); g.fillStyle = ice(22, 44); g.fill(); edge();
      g.beginPath(); g.moveTo(27, -90); g.lineTo(22, -102); g.lineTo(31, -92); g.closePath(); g.fillStyle = '#eaf7ff'; g.fill();
      g.strokeStyle = '#dff2ff'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(31, -90); g.lineTo(34, -108); g.lineTo(42, -114); g.moveTo(34, -108); g.lineTo(30, -116); g.moveTo(36, -100); g.lineTo(43, -104); g.stroke();
      g.fillStyle = '#2b5c9c'; g.beginPath(); g.arc(37, -85, 1.5, 0, TAU); g.fill(); g.beginPath(); g.arc(43, -82, 1.3, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(-26, -46); g.lineTo(-33, -54); g.lineTo(-25, -52); g.closePath(); g.fillStyle = '#ffffff'; g.fill();
    }
  }
  // the reindeer's sleigh: (0,0) under its runners' middle, faces +x, ~110 long
  function sleigh(g){
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#e8c15a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-50, -2); g.lineTo(34, -2); g.bezierCurveTo(50, -2, 56, -14, 46, -22); g.stroke();
    g.lineWidth = 1.6; for (const x of [-34, 0, 28]){ g.beginPath(); g.moveTo(x, -2); g.lineTo(x, -12); g.stroke(); }
    g.beginPath(); g.moveTo(-52, -12); g.bezierCurveTo(-58, -40, -46, -50, -34, -48); g.lineTo(-30, -30); g.lineTo(18, -30); g.bezierCurveTo(22, -44, 34, -48, 40, -38); g.bezierCurveTo(34, -36, 34, -22, 40, -12); g.closePath();
    g.fillStyle = lg(g, 0, -50, 0, -10, [[0, '#d83c4c'], [1, '#8f1f33']]); g.fill(); g.strokeStyle = '#f2cf6a'; g.lineWidth = 1.8; g.stroke();
    g.fillStyle = '#f2cf6a'; g.beginPath(); g.arc(-8, -21, 3, 0, TAU); g.fill();
    g.fillStyle = '#fff6da'; g.beginPath(); g.arc(44, -38, 3.2, 0, TAU); g.fill();
  }

  window.IceWorld = { rngOf, jag, noiseTile, icefall, palace, lodge, floe, sculpture, sleigh, lancet, CRAG,
                      xmas: { LAMPS, star, ball, bow, wreath, swag, beads, cane, gift, gifts } };
})();
