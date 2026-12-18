/* ── Reef 4 — the 🐠 underwater world, painted again from scratch (2026-11) ────
   Theme `reef` → this module (`_BG_THEMES`). Harness: reef4.html. Notes:
   backgrounds/README.md ("reef4.bg.js"). Tests: tests/test_reef4.py,
   tests/test_reef_station.py. Stills: _verify_reef4.py; cost: _perf_reef4.py.

   A lush, deep reef: two coral masses frame a channel of sand under the game
   card; every colony is painted with light and shade; sea fans, soft corals
   and anemones sway; real reef fish live in it. The rule that keeps it cheap:
   ALL OF THE RICHNESS IS BAKED.
     · the still picture is ONE opaque layer (water, far reef, sand, rock,
       ~170 coral colonies, the floor's things), painted once per window size;
       the same pass paints the night's own light (emissive) and the mask of
       where moving light may fall
     · every creature is a FLIPBOOK — its loop rendered once, then one image
       blit per frame; only a creature in the middle of its trick is drawn live
     · every swaying thing is a sprite bent into 15 frames; one blit on screen
     · the moving caustics are one small masked layer; the sun's rays are two
       baked fans cross-fading; the hour is one gradient over the frame
     · quality tiers (Q 2/1/0) drop passes first; only the lowest halves the rate

   THE REEF IS TWO PLACES (makeWorld): world 'a', the coral garden, and world
   'b', the canyon — other coral, other water, creatures of its own (rigs:
   reef/rigs/painted2.js). Each stands as the other's FAR REEF: its real reef
   layer and plants, small and in one tone, out in the blue of the channel. A
   tap on that far reef (and on nothing that answers taps itself) is a JOURNEY
   (travel): ~2.3 s composed live from the two worlds' own layers — the world
   we leave shrinks to its silhouette, the far one grows and takes its colours,
   haze and a rush of bubbles close over the middle. The world left behind is
   parked (clock, cast and books as they were) and wakes when we come back.
   Only the world we start in is baked at init; the other is made in 5 ms idle
   slices long before anyone can go there.

   Parts, in order: helpers and textures · rigs loader · shapes and the hour ·
   the stage, the layout, the water · rock · corals · swaying things · far reef
   and sand · the composition · the floor · baking and the living light · sway
   books · flipbooks · the fish painter and the species · the cast · visitors
   and giants · bubbles and the cleaning station · tricks · the frame · taps
   and hooks (window._reef4).                                                  */
(function(){
  'use strict';
  const doc = document, TAU = Math.PI * 2;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const IS_TOUCH = !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches);
  const BASE = (function(){ const sc = doc.currentScript; return sc && sc.src ? sc.src.replace(/[^/]*$/, '') : 'backgrounds/reef/'; })();

  // ── colour
  function hexc(c){
    if (Array.isArray(c)) return c;
    if (c[0] === '#'){ const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    const m = c.match(/[\d.]+/g); return [+m[0], +m[1], +m[2]];
  }
  const rgb = (c, a) => { c = hexc(c); return a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; };
  const mixc = (a, b, k) => { a = hexc(a); b = hexc(b); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
  const LIGHT = [226, 248, 255], SHADE = [18, 36, 96], DEEP = [10, 52, 122];      // the sun through water · the shadow's blue · the far water
  const lit = (c, k) => rgb(mixc(c, LIGHT, k));               // where the light lands
  const shd = (c, k) => rgb(mixc(c, SHADE, k));               // in shade: toward deep blue-violet
  function lg(g, x0, y0, x1, y1, st){ const gr = g.createLinearGradient(x0, y0, x1, y1); for (const s of st) gr.addColorStop(s[0], s[1]); return gr; }
  function rg(g, x, y, r0, r1, st){ const gr = g.createRadialGradient(x, y, r0, x, y, r1); for (const s of st) gr.addColorStop(s[0], s[1]); return gr; }
  function makeRng(seed){ let s = seed >>> 0; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function noise1(x){ const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); const h = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; return lerp(h(i), h(i + 1), u); }

  // ── small canvases
  function mkCanvas(w, h){ const cv = doc.createElement('canvas'); cv.width = Math.max(1, Math.round(w)); cv.height = Math.max(1, Math.round(h)); return cv; }
  // a soft copy of a canvas: down and up again (works everywhere; `k` = how soft)
  function softCopy(src, k){
    const w = Math.max(2, Math.round(src.width / k)), h = Math.max(2, Math.round(src.height / k));
    const a = mkCanvas(w, h), ga = a.getContext('2d'); ga.imageSmoothingEnabled = true; ga.imageSmoothingQuality = 'high'; ga.drawImage(src, 0, 0, w, h);
    const b = mkCanvas(src.width, src.height), gb = b.getContext('2d'); gb.imageSmoothingEnabled = true; gb.imageSmoothingQuality = 'high'; gb.drawImage(a, 0, 0, src.width, src.height);
    return b;
  }

  // ── TEXTURES, made once for the page (they do not depend on the window)
  // a seamless cloud of soft noise, mid-grey on average — laid over rock and sand
  // in soft-light it breaks every flat fill
  let TEX = null;
  function textures(){
    if (TEX) return TEX;
    const N = 256, r = makeRng(1234);
    const lat = p => { const a = new Float32Array(p * p); for (let i = 0; i < a.length; i++) a[i] = r(); return a; };
    const L4 = lat(4), L8 = lat(8), L16 = lat(16), L32 = lat(32), L64 = lat(64);
    const val = (Lt, p, x, y) => { const fx = x * p, fy = y * p, ix = Math.floor(fx), iy = Math.floor(fy), ux = fx - ix, uy = fy - iy, sx = ux * ux * (3 - 2 * ux), sy = uy * uy * (3 - 2 * uy);
      const a = Lt[(iy % p) * p + ix % p], b = Lt[(iy % p) * p + (ix + 1) % p], c = Lt[((iy + 1) % p) * p + ix % p], d = Lt[((iy + 1) % p) * p + (ix + 1) % p];
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; };
    const noise = mkCanvas(N, N), gn = noise.getContext('2d'), im = gn.createImageData(N, N);
    const grain = mkCanvas(N, N), gg = grain.getContext('2d'), ig = gg.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){
      const u = x / N, v = y / N, i = (y * N + x) * 4;
      const f = val(L4, 4, u, v) * 0.42 + val(L8, 8, u, v) * 0.27 + val(L16, 16, u, v) * 0.17 + val(L32, 32, u, v) * 0.09 + val(L64, 64, u, v) * 0.05;
      const c = clamp(Math.round(128 + (f - 0.5) * 300), 0, 255);
      im.data[i] = im.data[i + 1] = im.data[i + 2] = c; im.data[i + 3] = 255;
      const gr0 = clamp(Math.round(128 + (val(L64, 64, u, v) - 0.5) * 150 + (r() - 0.5) * 90), 0, 255);       // fine grain
      ig.data[i] = ig.data[i + 1] = ig.data[i + 2] = gr0; ig.data[i + 3] = 255;
    }
    gn.putImageData(im, 0, 0); gg.putImageData(ig, 0, 0);
    // caustics: the bright net light draws on the bottom — cell borders of two
    // scattered point sets (second-nearest minus nearest distance), seamless
    const C = 256, caust = mkCanvas(C, C), gc = caust.getContext('2d'), ic = gc.createImageData(C, C);
    const sets = [22, 60].map(n => { const P = []; for (let i = 0; i < n; i++) P.push(r(), r()); return P; });
    for (let y = 0; y < C; y++) for (let x = 0; x < C; x++){
      const u = x / C, v = y / C; let acc = 0;
      for (let s = 0; s < 2; s++){
        const P = sets[s]; let f1 = 9, f2 = 9;
        for (let k = 0; k < P.length; k += 2){
          let dx = Math.abs(u - P[k]), dy = Math.abs(v - P[k + 1]); if (dx > 0.5) dx = 1 - dx; if (dy > 0.5) dy = 1 - dy;
          const d = dx * dx + dy * dy; if (d < f1){ f2 = f1; f1 = d; } else if (d < f2) f2 = d;
        }
        const e = Math.sqrt(f2) - Math.sqrt(f1), w = s ? 0.035 : 0.06;                 // thin where the two distances meet
        acc += Math.pow(clamp01(1 - e / w), 2.2) * (s ? 0.45 : 1);
      }
      const i = (y * C + x) * 4; ic.data[i] = 255; ic.data[i + 1] = 255; ic.data[i + 2] = 255; ic.data[i + 3] = clamp(Math.round(acc * 235), 0, 255);
    }
    gc.putImageData(ic, 0, 0);
    return (TEX = { noise, grain, caust });
  }
  // lay a texture over what is already painted in the current path's clip (call inside save/clip)
  function texture(g, tex, mode, alpha, scale, x, y, w, h){
    const p = g.createPattern(tex, 'repeat');
    g.save(); g.globalCompositeOperation = mode; g.globalAlpha = alpha; g.scale(scale, scale); g.fillStyle = p; g.fillRect(x / scale, y / scale, w / scale, h / scale); g.restore();
  }

  // ── the hero rigs: the savanna kit first (shared helpers), then reef/rigs/ —
  //    each loaded once and shared across re-inits
  const RIG_FILES = [['SavKit', '../shared/kit.js'], ['TurtleRig', 'rigs/painted.js'], ['JellyRig', 'rigs/jelly.js'], ['LionfishRig', 'rigs/painted2.js']];     // painted.js holds seven creatures, painted2.js world b's nine
  function needScript(globalName, file, cb){
    if (window[globalName]){ cb(); return; }
    const ex = doc.querySelector('script[data-reefrig="' + globalName + '"]') ||
               (globalName === 'SavKit' && doc.querySelector('script[data-savrig="SavKit"], script[data-unirig="SavKit"], script[data-dinorig="SavKit"]'));
    if (ex){ if (ex.getAttribute('data-done')) cb(); else { ex.addEventListener('load', cb); ex.addEventListener('error', cb); } return; }   // a tag that already finished (or failed) will not fire again
    const s = doc.createElement('script');
    s.src = BASE + file; s.setAttribute('data-reefrig', globalName);
    s.onload = s.onerror = () => { s.setAttribute('data-done', '1'); cb(); };
    doc.head.appendChild(s);
  }
  function loadRigs(cb){
    needScript('SavKit', RIG_FILES[0][1], () => {
      let left = RIG_FILES.length - 1; if (!left){ cb(); return; }
      RIG_FILES.slice(1).forEach(([g, f]) => needScript(g, f, () => { if (--left === 0) cb(); }));
    });
  }
  // the roaming "rumi" character (backgrounds/characters/kpop/chibi-walker.js) — loaded once
  function needRumi(cb){
    if (window.ChibiWalker){ cb(); return; }
    const ex = doc.querySelector('script[data-chibi-walker]');
    if (ex){ ex.addEventListener('load', cb); ex.addEventListener('error', cb); return; }
    const s = doc.createElement('script');
    s.src = BASE + '../characters/kpop/chibi-walker.js'; s.setAttribute('data-chibi-walker', '1');
    s.onload = cb; s.onerror = cb;
    doc.head.appendChild(s);
  }

  // ── shape helpers
  // a lumpy closed outline round an ellipse (flatter underneath when `flat`)
  function blobPts(x, y, rx, ry, R, rough, n, flat){
    const P = []; n = n || 14;
    for (let i = 0; i < n; i++){
      const a = i / n * TAU, s = Math.sin(a), rr = 1 + (R() - 0.5) * rough * 2;
      P.push([x + Math.cos(a) * rx * rr, y + s * ry * rr * (flat && s > 0.3 ? 0.78 : 1)]);
    }
    return P;
  }
  function smoothClosed(g, P){
    const n = P.length; g.beginPath();
    g.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2);
    for (let i = 0; i < n; i++){ const a = P[i], b = P[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
    g.closePath();
  }
  function smoothOpen(g, P){
    g.beginPath(); g.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2);
    g.lineTo(P[P.length - 1][0], P[P.length - 1][1]);
  }
  // a soft ellipse of colour: a shadow on the ground, a pool of light
  function softEllipse(g, x, y, rx, ry, col, a){
    if (rx <= 0 || ry <= 0) return;
    g.save(); g.translate(x, y); g.scale(1, ry / rx);
    g.fillStyle = rg(g, 0, 0, 0, rx, [[0, rgb(col, a)], [0.55, rgb(col, a * 0.55)], [1, rgb(col, 0)]]);
    g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
  }
  // a round limb from a to b, w0 wide at a and w1 at b, shaded like a cylinder
  // lit from the upper left: a dark body, a lighter core pushed toward the light
  function limb(g, x0, y0, x1, y1, w0, w1, col, k){
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const quad = (a, b, o) => { g.beginPath(); g.moveTo(x0 + nx * (a + o), y0 + ny * (a + o)); g.lineTo(x1 + nx * (b + o), y1 + ny * (b + o)); g.lineTo(x1 - nx * (b - o), y1 - ny * (b - o)); g.lineTo(x0 - nx * (a - o), y0 - ny * (a - o)); g.closePath(); g.fill(); };
    g.fillStyle = shd(col, 0.34); quad(w0 / 2, w1 / 2, 0);
    g.beginPath(); g.arc(x1, y1, w1 / 2, 0, TAU); g.fill();
    const side = (nx * -0.6 + ny * -0.8) > 0 ? 1 : -1;      // which side of the limb faces the light
    g.fillStyle = rgb(col); quad(w0 * 0.36, w1 * 0.36, side * w0 * 0.1);
    g.fillStyle = lit(col, k === undefined ? 0.4 : k); quad(w0 * 0.16, w1 * 0.16, side * w0 * 0.2);
  }
  // sprinkle n dots inside a box (call inside a clip)
  function dots(g, R, n, x0, y0, x1, y1, r0, r1, col, a0, a1){
    g.fillStyle = col;
    for (let i = 0; i < n; i++){ g.globalAlpha = a0 + R() * (a1 - a0); g.beginPath(); g.arc(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), r0 + R() * (r1 - r0), 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // THE HOUR — keyed looks, blended. The reef is painted once in daylight; a
  // look is only: the gradient laid over the frame (its two colours and how
  // strong), how strong and warm the sun's rays are, the moon's, and how much
  // of the night's own light shows.
  // ══════════════════════════════════════════════════════════════════════════
  const DAY_SEC = 240;
  const KEYS = [
    { at: 0.00, name: 'dawn',    ovT: '#FF9E86', ovB: '#2A3A8C', ovA: 0.30, ray: 0.6,  warm: 0.75, moon: 0,    glow: 0.12, day: 0.75 },
    { at: 0.10, name: 'morning', ovT: '#FFFFFF', ovB: '#2A5AA6', ovA: 0.00, ray: 1.0,  warm: 0.1,  moon: 0,    glow: 0,    day: 1 },
    { at: 0.30, name: 'noon',    ovT: '#FFFFFF', ovB: '#2A5AA6', ovA: 0.00, ray: 0.92, warm: 0,    moon: 0,    glow: 0,    day: 1 },
    { at: 0.50, name: 'golden',  ovT: '#FFB85E', ovB: '#3A4A9E', ovA: 0.2,  ray: 0.9,  warm: 0.85, moon: 0,    glow: 0,    day: 0.9 },
    { at: 0.64, name: 'sunset',  ovT: '#FF7648', ovB: '#22186A', ovA: 0.42, ray: 0.6,  warm: 1,    moon: 0,    glow: 0.25, day: 0.6 },
    { at: 0.74, name: 'dusk',    ovT: '#40368E', ovB: '#0A0E40', ovA: 0.58, ray: 0.1,  warm: 0.6,  moon: 0.3,  glow: 0.7,  day: 0.34 },
    { at: 0.84, name: 'night',   ovT: '#0C1850', ovB: '#03061E', ovA: 0.7,  ray: 0,    warm: 0,    moon: 0.6,  glow: 1,    day: 0.12 },
    { at: 0.95, name: 'night',   ovT: '#0C1850', ovB: '#03061E', ovA: 0.7,  ray: 0,    warm: 0,    moon: 0.6,  glow: 1,    day: 0.12 },
  ];
  const HOLD = 0.35;   // fraction of each gap held on the key before blending to the next
  function lookAt(tod){
    tod = ((tod % 1) + 1) % 1;
    let i = KEYS.length - 1;
    for (let k = 0; k < KEYS.length; k++) if (KEYS[k].at <= tod) i = k;
    const A = KEYS[i], B = KEYS[(i + 1) % KEYS.length];
    const span = ((B.at - A.at) + 1) % 1 || 1;
    const w = smooth(clamp01(((tod - A.at) / span - HOLD) / (1 - HOLD)));
    const o = { name: w < 0.5 ? A.name : B.name };
    for (const k in A){ if (k === 'at' || k === 'name') continue; const a = A[k], b = B[k]; o[k] = typeof a === 'number' ? lerp(a, b, w) : mixc(a, b, w); }
    return o;
  }
  const noop = function(){};

  window.BACKGROUNDS = window.BACKGROUNDS || {};
  window.BACKGROUNDS.reef4 = {
    skin: 'reef',
    aids: 'reef',
    preload(){ loadRigs(noop); needRumi(noop); },
    init({ stage }){
      let stopped = false, rafId = 0, t0 = null, lastT = 0, warmTs = 0;
      stage.innerHTML = ''; stage.style.overflow = 'hidden';
      const canvas = doc.createElement('canvas');
      canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%';
      stage.appendChild(canvas);
      const ctx = canvas.getContext('2d', { alpha: false });
      const UI_SEL = '.wrap,button,input,select,textarea,#particles,.special-uni,#games-menu,#theme-menu,#fw-ov,#sad-ov,#report-ov,#settings-ov,#parent-ov';
      const TX = textures();

      // ── the stage ──
      // RESPONSIVE: the design height is fixed at 900, the design WIDTH follows
      // the window's aspect (1600 on 16:9, ~1200 on a landscape tablet, ~675
      // portrait, ~415 phone); AX() keeps left things at the left edge, right
      // things at the right, and compresses the middle. Below DW 1000 layout()
      // re-composes by hand. The backing store is capped (1.5× and 2.4 MP; less
      // on touch devices): this scene's cost is pixels filled.
      const DW0 = 1600, DH = 900, SAND = 800;
      let DW = DW0, AXK = 1, layoutDW = -1, narrow = false;
      const AX = x => x < 640 ? x * AXK : x >= 1000 ? DW - (DW0 - x) * AXK : DW / 2 + (x - 800) * AXK;
      const pickDPR = () => Math.max(0.75, Math.min(devicePixelRatio || 1, IS_TOUCH ? 1.25 : 1.5, Math.sqrt((IS_TOUCH ? 2.0e6 : 2.4e6) / Math.max(1, innerWidth * innerHeight))));
      let DPR = pickDPR(), W = 0, H = 0, S = 1, OX = 0, OY = 0, LD = 1;        // LD = layer pixels per design unit
      const perf = { gapEma: 16.7, costEma: 0, halfRate: IS_TOUCH, frames: 0, drawn: 0, bakes: 0, blits: 0, live: 0, cast: 0, fx: 0, area: 0, screens: 0, bakeMs: 0, idleMax: 0, tripN: 0, tripSum: 0, tripMax: 0 };
      const stepMs = {};                                      // what each baking step of each world cost, ms (for the harness)
      let Q = IS_TOUCH ? 1 : 2, qPin = null, qBadSince = 0, qGoodSince = 0, qClimbs = 0;
      let tod = 0.13, todSpeed = 1, todTween = null;        // boot: a bright morning
      let L = lookAt(tod), lookKey = -1;

      const SPR = {};
      const SPR_COL = { white: '255,255,255', warm: '255,226,170', aqua: '150,240,255', pink: '255,150,210', gold: '255,214,120', green: '170,255,190', blue: '150,190,255', ink: '40,30,70' };
      function sprite(name){
        if (SPR[name]) return SPR[name];
        const cv = mkCanvas(96, 96), g = cv.getContext('2d'), col = SPR_COL[name] || name;
        g.fillStyle = rg(g, 48, 48, 0, 48, [[0, 'rgba(' + col + ',1)'], [0.3, 'rgba(' + col + ',0.4)'], [1, 'rgba(' + col + ',0)']]);
        g.fillRect(0, 0, 96, 96);
        return (SPR[name] = cv);
      }
      const glow = (g, name, x, y, r, a) => { if (a <= 0.004) return; g.globalAlpha = a > 1 ? 1 : a; g.drawImage(sprite(name), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
      function makeLayer(w, h, dpr, opaque){
        const cv = mkCanvas(w * dpr, h * dpr);
        const cx = cv.getContext('2d', opaque ? { alpha: false } : undefined); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { cv, cx, w, h, dpr };
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE LAYOUT
      // ══════════════════════════════════════════════════════════════════════
      // two reef masses frame an open channel of sand: a tall coral BOMMIE on
      // the left, a PINNACLE with a swim-through on the right. Each is a height
      // profile (how far its top stands above the sand) over its own width.
      const LEFT = { x0: -30, x1: 520, k: 1 }, RIGHT = { x0: 1080, x1: 1630, k: 1 };
      const prof = P => u => { u = clamp01(u); for (let i = 1; i < P.length; i++) if (u <= P[i][0]){ const a = P[i - 1], b = P[i]; return lerp(a[1], b[1], smooth((u - a[0]) / (b[0] - a[0]))); } return P[P.length - 1][1]; };
      const SUN = { x: 0, y: -70 };                           // where the light comes from (above the surface, left of centre)
      let CS = 1;                                             // the cast's scale
      // where the OTHER world stands, far off in the blue: its whole reef at scale f,
      // its sand line on ay — the same thing as scaling it by f about (px, py)
      const FAR = { f: 0.45, ay: 762, px: 0, py: 0 };
      const SIL_EDGE = () => 0.1;                             // how much of a silhouette's width melts away at each of its two ends
      function layoutBase(){
        layoutDW = DW; narrow = DW < 1000;
        CS = clamp(DW / 1000, 0.62, 1);
        if (narrow){ LEFT.x0 = -20; LEFT.x1 = DW * 0.5; LEFT.k = 0.5; RIGHT.x0 = DW * 0.56; RIGHT.x1 = DW + 24; RIGHT.k = 0.52; }
        else { LEFT.x0 = -30; LEFT.x1 = Math.max(400, 520 * AXK); LEFT.k = 1; RIGHT.x0 = DW - Math.max(430, 550 * AXK); RIGHT.x1 = DW + 30; RIGHT.k = 1; }
        SUN.x = DW * (narrow ? 0.3 : 0.24);
        // (a narrow picture's own reef leaves only a slit of a channel, low down — and in the game the card covers the water above the reef:
        //  there the far reef stands smaller and to one side, so that its left-hand mass, sea fans and all, shows IN that slit)
        FAR.f = narrow ? 0.36 : 0.45; FAR.ay = narrow ? 700 : 762; FAR.px = DW * (narrow ? 0.64 : 0.5); FAR.py = (FAR.ay - FAR.f * SAND) / (1 - FAR.f);
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE WATER — deep blue under a bright skin, the sun's bloom, long rays
      // ══════════════════════════════════════════════════════════════════════
      const WATER = [[0, '#9BEBFA'], [0.05, '#4FC9EE'], [0.2, '#1E9BDA'], [0.45, '#1273C0'], [0.72, '#0B4F9E'], [1, '#093A82']];
      const waterAt = y => { const u = clamp01(y / DH); for (let i = 1; i < WATER.length; i++) if (u <= WATER[i][0]) return mixc(WATER[i - 1][1], WATER[i][1], (u - WATER[i - 1][0]) / (WATER[i][0] - WATER[i - 1][0])); return hexc(WATER[WATER.length - 1][1]); };
      // a fan of soft rays from the sun into a layer (white on clear); softened afterwards
      function rayFan(g, w, h, sx, sy, R, n, len, a0){
        for (let i = 0; i < n; i++){
          const a = 0.5 + (i + R() * 0.8) / n * 1.7, wd = 0.012 + R() * R() * 0.07, l = len * (0.6 + R() * 0.5), al = a0 * (0.35 + R() * 0.65);
          const ex = sx + Math.cos(a) * l, ey = sy + Math.sin(a) * l;
          g.fillStyle = lg(g, sx, sy, ex, ey, [[0, 'rgba(255,255,255,' + al + ')'], [0.35, 'rgba(255,255,255,' + al * 0.6 + ')'], [1, 'rgba(255,255,255,0)']]);
          g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a - wd) * l, sy + Math.sin(a - wd) * l); g.lineTo(sx + Math.cos(a + wd) * l, sy + Math.sin(a + wd) * l); g.closePath(); g.fill();
        }
      }
      function paintWater(g){
        g.fillStyle = lg(g, 0, 0, 0, DH, WATER.map(s => [s[0], s[1]])); g.fillRect(0, 0, DW, DH);
        // the water is not one flat sheet of colour: slow clouds of lighter and deeper blue
        g.save(); g.beginPath(); g.rect(0, 0, DW, DH); g.clip(); texture(g, TX.noise, 'soft-light', 0.5, 5.5, 0, 0, DW, DH); g.restore();
        // the sun: a wide bloom through the surface, a brighter heart
        g.fillStyle = rg(g, SUN.x, SUN.y, 30, 880, [[0, 'rgba(255,255,244,0.95)'], [0.16, 'rgba(214,250,255,0.62)'], [0.45, 'rgba(120,214,246,0.26)'], [1, 'rgba(60,160,230,0)']]);
        g.fillRect(0, 0, DW, DH);
        // long rays, painted into their own layer, softened, laid over in screen
        const rl = mkCanvas(DW * 0.25, DH * 0.25), gr = rl.getContext('2d'), R = makeRng(71);
        gr.scale(0.25, 0.25); rayFan(gr, DW, DH, SUN.x, SUN.y, R, 26, 1150, 0.55);
        g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.7; g.imageSmoothingQuality = 'high'; g.drawImage(softCopy(rl, 2.2), 0, 0, DW, DH); g.restore();
        // the skin of the sea: a bright band, wavelets catching the sun, their shadows
        g.fillStyle = lg(g, 0, 0, 0, 90, [[0, 'rgba(236,255,255,0.75)'], [0.4, 'rgba(190,244,255,0.25)'], [1, 'rgba(160,230,255,0)']]); g.fillRect(0, 0, DW, 90);
        const r = makeRng(17); g.lineCap = 'round';
        for (let i = 0, n = Math.round(DW / 9); i < n; i++){
          const x = r() * DW, d = r() * r(), y = 2 + d * 58, w = (14 + r() * 46) * (1 - d * 0.5), near = 1 - Math.min(1, Math.abs(x - SUN.x) / (DW * 0.6));
          g.strokeStyle = r() < 0.72 ? 'rgba(255,255,255,' + (0.2 + 0.6 * near * (1 - d)) + ')' : 'rgba(20,110,180,' + (0.12 + 0.2 * (1 - d)) + ')';
          g.lineWidth = (1 + r() * 2.6) * (1 - d * 0.6);
          g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.3, y + 3 + r() * 3, x, y + 1); g.quadraticCurveTo(x + w * 0.4, y - 2, x + w, y + 1.5); g.stroke();
        }
        // depth: the far water darkens toward the bottom corners
        g.fillStyle = rg(g, DW * 0.5, DH * 0.2, DH * 0.3, Math.max(DW, DH) * 0.85, [[0, 'rgba(6,30,90,0)'], [1, 'rgba(6,24,84,0.36)']]); g.fillRect(0, 0, DW, DH);
      }
      // ── the far water and the sand's two edges are the same in both worlds
      // the sand runs back between the two masses and sinks away into the blue
      const sandTop = x => 746 - 34 * Math.exp(-Math.pow((x - DW * 0.52) / (DW * 0.26), 2)) + 7 * noise1(x * 0.008 + 1.3);
      const sandFront = x => 842 + 10 * noise1(x * 0.007 + 5) - 6 * Math.sin(x * 0.004);
      const sandPath = (c, top) => { c.beginPath(); c.moveTo(-10, DH + 10); for (let x = -10; x <= DW + 10; x += 12) c.lineTo(x, top(x)); c.lineTo(DW + 10, DH + 10); c.closePath(); };
      // one far plane of reef: a ridge of mounds with a few shapes standing on it, in
      // one hazy tone (distance takes the colour); painted small and softened. It is
      // the reef BEYOND the far reef — nobody travels there
      function farPlane(g, base, amp, seed, tone, k){
        const R = makeRng(seed), f = 0.0026 + seed % 5 * 0.0006;
        const fy = x => base - amp * noise1(x * f + seed) - amp * 0.4 * noise1(x * f * 3.1 + seed * 2) - (x < DW * 0.5 ? (0.5 - x / DW) : (x / DW - 0.5)) * amp * 1.5;
        const cv = mkCanvas(DW / k, DH / k), c = cv.getContext('2d'); c.scale(1 / k, 1 / k);
        c.fillStyle = rgb(tone); c.strokeStyle = rgb(tone); c.lineCap = 'round';
        c.beginPath(); c.moveTo(-10, DH); for (let x = -10; x <= DW + 10; x += 14) c.lineTo(x, fy(x)); c.lineTo(DW + 10, DH); c.closePath(); c.fill();
        for (let i = 0, n = Math.round(DW / 120); i < n; i++){
          const x = (i + R()) * DW / n, y = fy(x) + 8, q = R(), s = 0.7 + R() * 0.9;
          if (q < 0.3){                                        // a sea fan
            for (let b = -4; b <= 4; b++){ c.lineWidth = 3.4 * s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + b * 8 * s, y - 34 * s, x + b * 15 * s, y - (70 - Math.abs(b) * 7) * s); c.stroke(); }
            c.lineWidth = 1.6 * s; for (let r0 = 1; r0 <= 4; r0++){ c.beginPath(); c.arc(x, y, 17 * r0 * s, Math.PI * 1.14, Math.PI * 1.86); c.stroke(); }
          } else if (q < 0.5){                                 // a table coral
            c.fillRect(x - 5 * s, y - 34 * s, 10 * s, 36 * s); c.beginPath(); c.ellipse(x, y - 36 * s, 46 * s, 9 * s, 0, 0, TAU); c.fill();
          } else if (q < 0.75){                                // a coral head, a smaller one beside it
            c.beginPath(); c.ellipse(x, y, 40 * s, 32 * s, 0, Math.PI, TAU); c.fill(); c.beginPath(); c.ellipse(x + 34 * s, y, 22 * s, 18 * s, 0, Math.PI, TAU); c.fill();
          } else {                                             // staghorn
            for (let b = -3; b <= 3; b++){ c.lineWidth = 5 * s; c.beginPath(); c.moveTo(x + b * 5 * s, y); c.lineTo(x + b * 15 * s, y - (52 - Math.abs(b) * 6) * s); c.stroke(); c.beginPath(); c.moveTo(x + b * 10 * s, y - 26 * s); c.lineTo(x + b * 10 * s + 12 * s, y - 46 * s); c.stroke(); }
          }
        }
        g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(softCopy(cv, 1.6), 0, 0, DW, DH); g.restore();
      }
      const farTone = () => mixc(waterAt(640), [8, 22, 66], 0.5);                    // the colour distance leaves a reef
      function paintFar(g){
        const w0 = waterAt(640);
        farPlane(g, narrow ? 640 : 676, 64, 3, mixc(mixc(w0, [8, 30, 84], 0.22), LIGHT, 0.06), 4);
        g.fillStyle = lg(g, 0, 540, 0, 800, [[0, rgb(w0, 0)], [1, rgb(w0, 0.46)]]); g.fillRect(0, 540, DW, 260);      // water between it and the far reef
      }
      // the water that lies between us and the far reef: it pales the far reef's feet
      const farHaze = g => {
        const w0 = waterAt(640);
        g.fillStyle = lg(g, 0, 600, 0, 810, [[0, rgb(w0, 0)], [1, rgb(w0, 0.34)]]); g.fillRect(0, 600, DW, 210);
      };
      // the water is one sea, but each world sees it in its own colour: world b's is
      // greener above and more violet in the deep — one gradient laid over the shared water
      function tint(g, w, k){
        if (!w.isB || k <= 0.004) return;
        g.save(); g.globalAlpha = k; g.fillStyle = lg(g, 0, 0, 0, DH, [[0, 'rgba(60,235,200,0.22)'], [0.4, 'rgba(14,150,160,0.16)'], [0.8, 'rgba(40,24,120,0.2)'], [1, 'rgba(46,20,110,0.26)']]); g.fillRect(0, 0, DW, DH); g.restore();
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE TWO WORLDS. The reef is two places, each the other's far backdrop:
      // world 'a' (the coral garden: a bommie and a pinnacle) and world 'b'
      // (the canyon: three coral towers and an arch). makeWorld(id) holds
      // EVERYTHING that belongs to one of them — its rock, colonies, sand,
      // floor, baked layers, sway books, flipbooks, cast, clock and taps — so
      // the world we are not in is simply parked: nothing of it is stepped or
      // drawn except its SILHOUETTE, which stands far off in the other's water.
      // A tap on that silhouette travels there (THE JOURNEY, further down).
      // ══════════════════════════════════════════════════════════════════════
      const WORLDS = {};
      const other = w => w === WORLDS.a ? WORLDS.b : WORLDS.a;
      let rigsReady = false, autoCast = true;
      const ORBIT = { arrived: 0, passed: 0, stale: 0 };       // how targets were retired (stale should stay 0)
      const TAPS = { cast: 0, station: 0, anemone: 0, clam: 0, chest: 0, star: 0, coral: 0, hour: 0, water: 0, far: 0, urn: 0 };
      const FLOOR_Y = 640;                                    // the floor's own layer starts here
      function makeWorld(ID){
      const isB = ID === 'b', me = { id: ID, isB, tOff: 0, parkedAt: isB ? 0 : null, cast: false, stage: 0, reefL: null, silL: null, floorL: null, glowL: null, maskL: null };
      let NOW = 0;                                            // this world's own clock: it stops while we are away
      // each mass is a height profile (how far its top stands above the sand) over its own
      // width. World a: a tall bommie, a pinnacle. World b: three towers, a wall with an ARCH in it.
      const LEFT_H = isB ? prof([[0, 330], [0.1, 496], [0.2, 520], [0.28, 300], [0.38, 250], [0.5, 430], [0.6, 440], [0.68, 220], [0.8, 170], [0.88, 250], [0.95, 120], [1, 0]])
                         : prof([[0, 400], [0.16, 452], [0.34, 470], [0.5, 392], [0.66, 318], [0.8, 200], [0.92, 86], [1, 0]]);
      const RIGHT_H = isB ? prof([[0, 250], [0.06, 356], [0.2, 400], [0.4, 440], [0.6, 500], [0.8, 530], [1, 480]])
                          : prof([[0, 0], [0.1, 120], [0.22, 250], [0.38, 356], [0.56, 512], [0.74, 548], [0.9, 492], [1, 470]]);
      const leftY = x => SAND - LEFT_H((x - LEFT.x0) / (LEFT.x1 - LEFT.x0)) * LEFT.k - 14 * noise1(x * 0.02 + 3);
      const rightY = x => SAND - RIGHT_H((x - RIGHT.x0) / (RIGHT.x1 - RIGHT.x0)) * RIGHT.k - 14 * noise1(x * 0.02 + 9);
      // world b's arch: an opening through the right-hand wall, standing on the sand
      const ARCH = { x: 0, w: 0, h: 0 };
      const archAt = () => { const w = RIGHT.x1 - RIGHT.x0; ARCH.x = RIGHT.x0 + w * 0.34; ARCH.w = w * 0.19; ARCH.h = 300 * RIGHT.k; };
      const inArch = (x, y, rx, ry) => isB && Math.pow((x - ARCH.x) / (ARCH.w + rx * 0.5), 2) + Math.pow((y - SAND - 20) / (ARCH.h + ry * 0.5), 2) < 1;

      // ══════════════════════════════════════════════════════════════════════
      // THE ROCK — reef limestone: piles of lumpy boulders, each lit from above,
      // grained, pitted, crusted with colour (world b: dark basalt, crusted in
      // orange, teal and violet)
      // ══════════════════════════════════════════════════════════════════════
      // painters take a bundle B = { g: the picture, e: the night's own light
      // (emissive, may be null), m: where moving light may fall (mask, may be null) }
      const SUNLIT = [255, 240, 206];
      const ROCK_TONES = isB ? ['#5A5870', '#4E5468', '#66607A', '#474C62', '#6C6880', '#525A6C', '#5E5674']
                             : ['#7C6A58', '#6A5E66', '#86705A', '#5E5462', '#8E7A60', '#74665E', '#6E6A52'];
      const CRUSTS = isB ? ['#E08A3C', '#3EA8A0', '#8E6AD0', '#E0B03C', '#D0607A', '#58B07C', '#4C8AD8', '#E8A0C0', '#C7C25A', '#B45CA8']
                         : ['#C97F9E', '#A988C8', '#D58A4A', '#D6B552', '#B85C62', '#7FA066', '#5EA69C', '#D79AB6', '#9FB25E', '#8E7CB4'];
      function crust(g, R, x, y, rx, ry){                      // a splash of living colour on the rock: coralline algae, a sponge, turf
        const col = CRUSTS[Math.floor(R() * CRUSTS.length)];
        for (let k = 0, n = 3 + Math.floor(R() * 4); k < n; k++){   // a few overlapping lobes make one ragged patch
          const px = x + (R() - 0.5) * rx * 1.5, py = y + (R() - 0.5) * ry * 1.3, qx = rx * (0.35 + R() * 0.6), qy = ry * (0.35 + R() * 0.6), P = blobPts(px, py, qx, qy, R, 0.42, 9);
          smoothClosed(g, P); g.fillStyle = lg(g, px - qx, py - qy, px + qx, py + qy, [[0, lit(col, 0.3)], [0.6, rgb(col)], [1, shd(col, 0.35)]]); g.globalAlpha = 0.5 + R() * 0.3; g.fill();
        }
        g.globalAlpha = 1;
        dots(g, R, Math.round(rx * ry / 10), x - rx, y - ry, x + rx, y + ry, 0.5, 1.5, lit(col, 0.55), 0.25, 0.7);
      }
      function boulder(B, x, y, rx, ry, R, far){
        const g = B.g, tone = ROCK_TONES[Math.floor(R() * ROCK_TONES.length)], P = blobPts(x, y, rx, ry, R, 0.26, 12, true);
        softEllipse(g, x + rx * 0.1, y + ry * 0.55, rx * 1.25, ry * 0.8, [10, 16, 52], 0.5);                 // the hollow it leaves behind and below
        smoothClosed(g, P);
        // a lit cap, a body that turns from the light, a deep underside
        g.fillStyle = lg(g, x - rx * 0.3, y - ry, x + rx * 0.2, y + ry, [[0, rgb(mixc(tone, SUNLIT, 0.46))], [0.2, rgb(mixc(tone, SUNLIT, 0.16))], [0.42, rgb(tone)], [0.72, shd(tone, 0.55)], [1, shd(tone, 0.84)]]);
        g.fill();
        g.save(); g.clip();
        texture(g, TX.noise, 'soft-light', 0.8, 0.5 + R() * 0.5, x - rx * 1.3, y - ry * 1.3, rx * 2.6, ry * 2.6);      // big soft blotches
        texture(g, TX.grain, 'soft-light', 0.4, 0.8, x - rx * 1.3, y - ry * 1.3, rx * 2.6, ry * 2.6);                  // grain
        const n = Math.round(rx * ry / 150);                   // pits and pocks
        for (let i = 0; i < n; i++){
          const px = x + (R() - 0.5) * rx * 1.8, py = y + (R() - 0.5) * ry * 1.7, pr = 1.2 + R() * R() * 5;
          g.fillStyle = shd(tone, 0.7); g.globalAlpha = 0.5; g.beginPath(); g.ellipse(px, py, pr, pr * 0.7, 0, 0, TAU); g.fill();
          g.fillStyle = lit(tone, 0.4); g.globalAlpha = 0.25; g.beginPath(); g.ellipse(px + pr * 0.3, py + pr * 0.5, pr * 0.9, pr * 0.3, 0, 0, TAU); g.fill();
        }
        g.globalAlpha = 0.45; g.strokeStyle = shd(tone, 0.8); g.lineCap = 'round';
        for (let i = 0; i < 2 + Math.round(rx / 40); i++){     // cracks
          const cx = x + (R() - 0.5) * rx * 1.4, cy = y + (R() - 0.4) * ry * 1.1, len = rx * (0.3 + R() * 0.5), a = R() * 1.2 - 0.6 + (R() < 0.5 ? 0 : 1.57);
          g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * len * 0.5 + (R() - 0.5) * 12, cy + Math.sin(a) * len * 0.5 + (R() - 0.5) * 12, cx + Math.cos(a) * len, cy + Math.sin(a) * len); g.stroke();
        }
        g.globalAlpha = 1;
        if (!far) for (let i = 0, k = Math.round(R() * 2.6 + rx / 60); i < k; i++){ const u = R() * 2 - 1, v = R() * 1.2 - 0.9; crust(g, R, x + u * rx * 0.8, y + v * ry * 0.7, 10 + R() * rx * 0.4, 6 + R() * ry * 0.3); }
        // the sun pools on its upper left shoulder; a cold glimmer from the open water low on one side
        softEllipse(g, x - rx * 0.3, y - ry * 0.72, rx * 0.8, ry * 0.42, SUNLIT, 0.26);
        softEllipse(g, x + rx * 0.72, y + ry * 0.1, rx * 0.36, ry * 0.5, [60, 140, 220], 0.14);
        g.restore();
        if (B.m){ smoothClosed(B.m, P); B.m.fillStyle = lg(B.m, 0, y - ry, 0, y + ry, [[0, 'rgba(255,255,255,0.7)'], [0.35, 'rgba(255,255,255,0.3)'], [0.8, 'rgba(255,255,255,0)']]); B.m.fill(); }
      }
      // a reef mass under a top profile fy(x): boulders scattered through it, a row
      // along the crest; returns them (y-sorted by the caller with everything else)
      function rockMass(x0, x1, fy, seed, size){
        const R = makeRng(seed), out = [];
        for (let x = x0; x <= x1; x += size * 0.7){
          const top = fy(x); if (top > SAND - 12) continue;
          for (let y = top, row = 0; y < SAND + 60; y += size * 0.62, row++){
            const xx = x + (R() - 0.5) * size * 0.7, yy0 = fy(xx); if (yy0 > SAND - 6) continue;
            const rx = size * (0.66 + R() * 0.6) * (row ? 1 + Math.min(0.5, row * 0.08) : 0.9), ry = rx * (0.55 + R() * 0.26);
            const yy = Math.max(yy0 + ry * 0.72, y + ry * 0.7 + (R() - 0.5) * size * 0.3), sd = 1 + Math.floor(R() * 1e9);
            if (inArch(xx, yy, rx, ry)) continue;              // world b: the arch is where no rock is
            out.push({ k: 'rock', x: xx, y: yy, rx, ry, seed: sd });
          }
        }
        return out;
      }
      // the hollows between boulders: a dark heart painted first, a little inside the pile's outline
      function rockBacking(g, items){
        g.fillStyle = '#1E2042';
        for (const it of items){ g.beginPath(); g.ellipse(it.x, it.y + it.ry * 0.2, it.rx * 0.96, it.ry * 0.96, 0, 0, TAU); g.fill(); }
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE CORALS — every colony painted with form: a base that turns from
      // the light, its own surface (grooves, polyps, ribs), a highlight, a
      // contact shadow. Each stands on (0, 0) and is about 130 wide at s = 1.
      // ══════════════════════════════════════════════════════════════════════
      const COR = { gold: '#C9A44A', olive: '#8FA85A', green: '#5FA873', teal: '#3E9E96', blue: '#5A7FD6', violet: '#8A68C8', magenta: '#C85A9E', pink: '#E07A9A',
                    salmon: '#E8846A', orange: '#E89044', red: '#D0504E', cream: '#E6D2A8', brown: '#9A6E52', lavender: '#B49AE0', yellow: '#E6C84A', rose: '#F0A0B8' };
      const NEON = ['#5CFFB0', '#5CE8FF', '#FF6AD8', '#FFB05C', '#B48CFF', '#F6FF6A'];
      const neonOf = col => { const c = hexc(col), i = (c[0] > c[2] ? (c[1] > c[0] * 0.75 ? 5 : c[1] > c[2] ? 3 : 2) : (c[1] > c[0] ? (c[2] > c[1] ? 1 : 0) : 4)); return NEON[i]; };
      // the night's own light: a soft body and bright specks, into the emissive layer
      function emitDots(e, R, n, x0, y0, x1, y1, col, r){
        if (!e) return;
        e.fillStyle = col;
        for (let i = 0; i < n; i++){ e.globalAlpha = 0.5 + R() * 0.5; e.beginPath(); e.arc(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), (r || 1.6) * (0.6 + R() * 0.8), 0, TAU); e.fill(); }
        e.globalAlpha = 1;
      }
      const maskFill = (m, top, bot) => { if (!m) return; m.fillStyle = lg(m, 0, top, 0, bot, [[0, 'rgba(255,255,255,0.95)'], [0.6, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0.08)']]); m.fill(); };
      function open3(B, x, y, s){ for (const c of [B.g, B.e, B.m]) if (c){ c.save(); c.translate(x, y); c.scale(s, s); } }
      function close3(B){ for (const c of [B.g, B.e, B.m]) if (c) c.restore(); }

      // BRAIN CORAL: a dome scored with meandering valleys; a christmas-tree worm or two
      function cBrain(B, x, y, s, col, R){
        const g = B.g; open3(B, x, y, s);
        softEllipse(g, 6, 2, 84, 17, [10, 16, 52], 0.55);
        const dome = c => { c.beginPath(); c.moveTo(-68, 2); c.bezierCurveTo(-74, -44, -40, -66, 0, -64); c.bezierCurveTo(42, -66, 76, -40, 68, 2); c.closePath(); };
        dome(g); g.fillStyle = rg(g, -24, -46, 6, 104, [[0, lit(col, 0.5)], [0.42, rgb(col)], [1, shd(col, 0.62)]]); g.fill();
        g.save(); g.clip(); g.lineCap = 'round'; g.lineJoin = 'round';
        for (let i = 0; i < 13; i++){                          // the valleys: each row wanders, breaks, doubles back
          const y0 = 0 - i * 5.4, ph = R() * 6;
          const pts = []; for (let xx = -74; xx <= 74; xx += 5) pts.push([xx, y0 - (1 - xx * xx / 5500) * (6 + i * 0.5) + Math.sin(xx * 0.33 + ph) * 2.4 + Math.sin(xx * 0.12 + ph * 2) * 2.8]);
          g.strokeStyle = shd(col, 0.5); g.globalAlpha = 0.55; g.lineWidth = 2.1; smoothOpen(g, pts); g.stroke();
          g.translate(0, -1.7); g.strokeStyle = lit(col, 0.6); g.globalAlpha = 0.42; g.lineWidth = 1.1; smoothOpen(g, pts); g.stroke(); g.translate(0, 1.7);
        }
        g.globalAlpha = 0.4; g.strokeStyle = shd(col, 0.46); g.lineWidth = 1.8;
        for (let i = 0; i < 34; i++){ const cx = -62 + R() * 124, cy = -6 - R() * 54, a = R() * TAU; g.beginPath(); g.arc(cx, cy, 2.6 + R() * 2.4, a, a + 2.4 + R() * 1.6); g.stroke(); }   // the turns between rows
        g.globalAlpha = 1;
        texture(g, TX.grain, 'soft-light', 0.5, 0.6, -80, -70, 160, 76);
        softEllipse(g, -26, -44, 36, 15, LIGHT, 0.38);
        g.fillStyle = lg(g, 0, -20, 0, 4, [[0, rgb(SHADE, 0)], [1, rgb(SHADE, 0.5)]]); g.fillRect(-80, -20, 160, 26);
        g.restore();
        for (let i = 0, n = 1 + Math.floor(R() * 3); i < n; i++){   // christmas-tree worms: two little spirals each
          const wx = -44 + R() * 88, wy = -22 - R() * 34, wc = [COR.yellow, COR.blue, COR.red, '#FFFFFF', COR.orange][Math.floor(R() * 5)];
          for (const d of [-3.2, 3.2]) for (let k = 0; k < 4; k++){ g.fillStyle = k % 2 ? lit(wc, 0.4) : rgb(wc); g.beginPath(); g.ellipse(wx + d, wy - k * 2.6, 4.4 - k * 0.95, 1.9, 0, 0, TAU); g.fill(); }
          if (B.e){ B.e.fillStyle = neonOf(wc); B.e.beginPath(); B.e.arc(wx, wy - 4, 5, 0, TAU); B.e.fill(); }
        }
        if (B.e){ dome(B.e); B.e.fillStyle = rgb(hexc(neonOf(col)), 0.088); B.e.fill(); emitDots(B.e, R, 40, -58, -56, 58, -4, neonOf(col), 1.5); }
        if (B.m){ dome(B.m); maskFill(B.m, -64, 2); }
        close3(B);
      }
      // TABLE CORAL: a plate of fine branchlets on a short stalk, seen a little from above
      function cTable(B, x, y, s, col, R, tip){
        const g = B.g; tip = tip || COR.lavender; open3(B, x, y, s);
        softEllipse(g, 8, 2, 70, 13, [10, 16, 52], 0.5);
        g.fillStyle = lg(g, -16, 0, 16, 0, [[0, lit(col, 0.2)], [0.5, rgb(col)], [1, shd(col, 0.6)]]);
        g.beginPath(); g.moveTo(-26, 2); g.bezierCurveTo(-20, -18, -34, -38, -52, -50); g.lineTo(50, -50); g.bezierCurveTo(26, -38, 16, -18, 24, 2); g.closePath(); g.fill();
        softEllipse(g, 0, -40, 96, 22, [10, 16, 52], 0.5);     // the plate's own shadow on its stalk
        const plate = (c, yy) => { c.beginPath(); c.ellipse(0, yy, 96, 25, 0, 0, TAU); };
        plate(g, -50); g.fillStyle = shd(col, 0.68); g.fill();                                                    // the underside
        plate(g, -55); g.fillStyle = rg(g, -30, -64, 6, 112, [[0, lit(col, 0.46)], [0.5, rgb(col)], [1, shd(col, 0.4)]]); g.fill();
        g.save(); g.clip();
        for (let i = 0; i < 1300; i++){                        // the surface: a carpet of tiny branchlets, paler toward the rim
          const a = R() * TAU, d = Math.sqrt(R()), px = Math.cos(a) * 92 * d, py = -55 + Math.sin(a) * 22.5 * d, edge = d > 0.72;
          g.fillStyle = edge && R() < 0.7 ? lit(tip, 0.1 + R() * 0.3) : (R() < 0.55 ? lit(col, 0.3 + R() * 0.2) : shd(col, 0.26)); g.globalAlpha = 0.5 + R() * 0.4;
          g.beginPath(); g.ellipse(px, py, 0.9 + R() * 0.9, 0.7 + R() * 0.5, 0, 0, TAU); g.fill();
        }
        g.globalAlpha = 1; softEllipse(g, -34, -62, 50, 10, LIGHT, 0.36); g.restore();
        g.lineCap = 'round';
        for (let i = 0; i < 70; i++){                          // the rim: little fingers reaching out, pale at their tips
          const a = 0.06 + i / 69 * (Math.PI - 0.12), px = Math.cos(a) * 95, py = -54 + Math.sin(a) * 25, len = 4 + R() * 5;
          g.strokeStyle = shd(col, 0.2); g.lineWidth = 2.2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len * 0.5 + 1.5); g.stroke();
          g.fillStyle = lit(tip, 0.3); g.beginPath(); g.arc(px + Math.cos(a) * len, py + Math.sin(a) * len * 0.5 + 1.5, 1.2, 0, TAU); g.fill();
        }
        if (B.e){ plate(B.e, -55); B.e.fillStyle = rgb(hexc(neonOf(tip)), 0.072); B.e.fill(); for (let i = 0; i < 34; i++){ const a = R() * TAU, d = 0.7 + R() * 0.3; B.e.fillStyle = neonOf(tip); B.e.globalAlpha = 0.5 + R() * 0.5; B.e.beginPath(); B.e.arc(Math.cos(a) * 94 * d, -55 + Math.sin(a) * 24 * d, 1.6, 0, TAU); B.e.fill(); } B.e.globalAlpha = 1; }
        if (B.m){ plate(B.m, -55); B.m.fillStyle = 'rgba(255,255,255,0.95)'; B.m.fill(); }
        close3(B);
      }
      // STAGHORN: a thicket of branching antlers, round in section, pale at the growing tips
      function cStag(B, x, y, s, col, R, tip){
        const g = B.g; tip = tip || '#EAF2FF'; open3(B, x, y, s);
        softEllipse(g, 6, 2, 74, 14, [10, 16, 52], 0.5);
        const tips = [];
        const grow = (x0, y0, a, len, w, d) => {
          const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
          limb(g, x0, y0, x1, y1, w, w * 0.74, col, 0.44);
          if (d > 0){ const n = d > 1 && R() < 0.35 ? 3 : 2; for (let i = 0; i < n; i++) grow(x1, y1, a + (i - (n - 1) / 2) * (0.62 + R() * 0.3) + (R() - 0.5) * 0.2, len * (0.66 + R() * 0.2), w * 0.74, d - 1); }
          else tips.push([x1, y1, w * 0.74]);
        };
        g.fillStyle = shd(col, 0.5); g.beginPath(); g.ellipse(0, 0, 34, 10, 0, Math.PI, TAU); g.fill();
        for (const a of [-2.42, -2.0, -1.57, -1.14, -0.72]) grow((a + 1.57) * 16, -3, a + (R() - 0.5) * 0.16, 34 + R() * 10, 12, 3);
        for (const tp of tips){ g.fillStyle = lit(tip, 0.1); g.beginPath(); g.arc(tp[0], tp[1], tp[2] * 0.5, 0, TAU); g.fill();
          if (B.e){ B.e.fillStyle = neonOf(tip === '#EAF2FF' ? col : tip); B.e.beginPath(); B.e.arc(tp[0], tp[1], tp[2] * 0.7, 0, TAU); B.e.fill(); }
          if (B.m){ B.m.fillStyle = 'rgba(255,255,255,0.8)'; B.m.beginPath(); B.m.arc(tp[0], tp[1], tp[2] * 1.4, 0, TAU); B.m.fill(); } }
        close3(B);
      }

      // PLATE CORAL: wavy shelves stacked up a slope, each lit on top, dark beneath
      function cPlate(B, x, y, s, col, R){
        const g = B.g; open3(B, x, y, s);
        softEllipse(g, 6, 2, 80, 15, [10, 16, 52], 0.5);
        for (let i = 0, n = 5; i < n; i++){
          const k = i / (n - 1), w = 78 - k * 30 + R() * 10, cx = (R() - 0.5) * 30, cy = -6 - i * 19, wav = 5 + R() * 4, ph = R() * 6;
          softEllipse(g, cx + 4, cy + 12, w * 0.9, 10, [10, 16, 52], 0.4);
          const shelf = (c, dy, th) => { c.beginPath();
            for (let j = 0; j <= 40; j++){ const a = j / 40 * TAU, sn = Math.sin(a), rr = 1 + Math.sin(a * 7 + ph) * 0.05 * (sn > 0 ? 1 : 0.3), xx = cx + Math.cos(a) * w * rr, yy = cy + dy + sn * (sn > 0 ? th : 5) * rr; if (j) c.lineTo(xx, yy); else c.moveTo(xx, yy); }
            c.closePath(); };
          shelf(g, 5, 15); g.fillStyle = shd(col, 0.62); g.fill();                                                // its thick underside
          shelf(g, 0, 11); g.fillStyle = lg(g, cx - w, cy - 6, cx + w, cy + 12, [[0, lit(col, 0.44)], [0.5, rgb(col)], [1, shd(col, 0.3)]]); g.fill();
          g.save(); g.clip();
          g.strokeStyle = lit(col, 0.5); g.globalAlpha = 0.4; g.lineWidth = 1;                                    // growth lines
          for (let j = 1; j < 5; j++){ g.beginPath(); g.ellipse(cx, cy - 4, w * j / 5, 14 * j / 5 + 2, 0, 0.1, Math.PI - 0.1); g.stroke(); }
          g.globalAlpha = 1; dots(g, R, 50, cx - w, cy - 6, cx + w, cy + 14, 0.5, 1.3, lit(col, 0.6), 0.3, 0.7);
          softEllipse(g, cx - w * 0.3, cy - 1, w * 0.5, 5, LIGHT, 0.34);
          g.restore();
          g.strokeStyle = lit(col, 0.62); g.lineWidth = 1.6; g.globalAlpha = 0.7; shelf(g, 0, 11); g.stroke(); g.globalAlpha = 1;     // the pale growing edge
          if (B.e){ shelf(B.e, 0, 11); B.e.strokeStyle = rgb(hexc(neonOf(col)), 0.26); B.e.lineWidth = 1.2; B.e.stroke(); B.e.fillStyle = rgb(hexc(neonOf(col)), 0.056); B.e.fill(); }
          if (B.m){ shelf(B.m, 0, 11); B.m.fillStyle = 'rgba(255,255,255,0.9)'; B.m.fill(); }
        }
        close3(B);
      }
      // TUBE SPONGES: a cluster of open pipes, ribbed, dark inside, pale at the lip
      function cTube(B, x, y, s, col, R){
        const g = B.g; open3(B, x, y, s);
        softEllipse(g, 6, 2, 62, 13, [10, 16, 52], 0.5);
        const tubes = [[-34, 58, 13, -0.16], [-10, 96, 16, -0.04], [18, 74, 15, 0.08], [40, 50, 12, 0.2], [2, 44, 13, 0.02]].sort((a, b) => b[1] - a[1]);
        for (const tb of tubes){
          const tx = tb[0] + (R() - 0.5) * 6, h = tb[1] * (0.85 + R() * 0.3), r = tb[2];
          g.save(); g.translate(tx, 0); g.rotate(tb[3]);
          const tube = c => { c.beginPath(); c.moveTo(-r * 0.86, 2); c.bezierCurveTo(-r * 1.05, -h * 0.5, -r * 0.9, -h * 0.9, -r, -h); c.lineTo(r, -h); c.bezierCurveTo(r * 0.9, -h * 0.9, r * 1.05, -h * 0.5, r * 0.86, 2); c.closePath(); };
          tube(g); g.fillStyle = lg(g, -r, 0, r, 0, [[0, lit(col, 0.36)], [0.3, rgb(col)], [0.72, shd(col, 0.36)], [1, shd(col, 0.62)]]); g.fill();
          g.save(); g.clip();
          g.strokeStyle = shd(col, 0.5); g.globalAlpha = 0.3; g.lineWidth = 1.2; for (let j = -3; j <= 3; j++){ g.beginPath(); g.moveTo(j * r * 0.26, 0); g.quadraticCurveTo(j * r * 0.3, -h * 0.5, j * r * 0.26, -h); g.stroke(); }   // ribs
          g.globalAlpha = 1; dots(g, R, Math.round(h * r / 22), -r, -h, r, 0, 0.6, 1.5, shd(col, 0.55), 0.25, 0.6);                                                                          // pores
          g.fillStyle = lg(g, 0, -h * 0.4, 0, 2, [[0, rgb(SHADE, 0)], [1, rgb(SHADE, 0.5)]]); g.fillRect(-r * 1.2, -h * 0.4, r * 2.4, h * 0.4 + 2);
          g.restore();
          g.fillStyle = lit(col, 0.5); g.beginPath(); g.ellipse(0, -h, r, r * 0.4, 0, 0, TAU); g.fill();            // the lip
          g.fillStyle = rg(g, 0, -h + 2, 1, r * 0.8, [[0, '#101636'], [1, shd(col, 0.75)]]); g.beginPath(); g.ellipse(0, -h + 1.2, r * 0.72, r * 0.27, 0, 0, TAU); g.fill();
          if (B.e){ B.e.save(); B.e.translate(tx, 0); B.e.rotate(tb[3]); B.e.strokeStyle = rgb(hexc(neonOf(col)), 0.4); B.e.lineWidth = 1.2; B.e.beginPath(); B.e.ellipse(0, -h, r, r * 0.4, 0, 0, TAU); B.e.stroke(); tube(B.e); B.e.fillStyle = rgb(hexc(neonOf(col)), 0.048); B.e.fill(); B.e.restore(); }
          if (B.m){ B.m.save(); B.m.translate(tx, 0); B.m.rotate(tb[3]); tube(B.m); maskFill(B.m, -h, 0); B.m.restore(); }
          g.restore();
        }
        close3(B);
      }
      // BARREL SPONGE: a great ribbed vase with a dark mouth
      function cBarrel(B, x, y, s, col, R){
        const g = B.g; open3(B, x, y, s);
        softEllipse(g, 8, 2, 78, 16, [10, 16, 52], 0.55);
        const body = c => { c.beginPath(); c.moveTo(-40, 2); c.bezierCurveTo(-74, -30, -70, -86, -50, -112); c.lineTo(50, -112); c.bezierCurveTo(70, -86, 74, -30, 40, 2); c.closePath(); };
        body(g); g.fillStyle = lg(g, -66, 0, 66, 0, [[0, lit(col, 0.34)], [0.3, rgb(col)], [0.7, shd(col, 0.4)], [1, shd(col, 0.7)]]); g.fill();
        g.save(); g.clip();
        for (let j = -6; j <= 6; j++){                         // deep ribs running up the barrel
          const u = j / 6.5, bx = u * 44, mx = u * 70, tx = u * 50;
          g.strokeStyle = shd(col, 0.66); g.globalAlpha = 0.5; g.lineWidth = 3.4; g.beginPath(); g.moveTo(bx, 2); g.bezierCurveTo(mx, -30, mx * 1.02, -86, tx, -112); g.stroke();
          g.strokeStyle = lit(col, 0.5); g.globalAlpha = 0.34; g.lineWidth = 1.6; g.beginPath(); g.moveTo(bx - 3, 2); g.bezierCurveTo(mx - 3.4, -30, mx * 1.02 - 3.4, -86, tx - 3, -112); g.stroke();
        }
        g.globalAlpha = 1; texture(g, TX.grain, 'soft-light', 0.6, 0.7, -80, -116, 160, 120);
        softEllipse(g, -34, -74, 22, 44, LIGHT, 0.26);
        g.fillStyle = lg(g, 0, -34, 0, 2, [[0, rgb(SHADE, 0)], [1, rgb(SHADE, 0.55)]]); g.fillRect(-80, -34, 160, 36);
        g.restore();
        g.fillStyle = lit(col, 0.42); g.beginPath(); g.ellipse(0, -112, 50, 15, 0, 0, TAU); g.fill();
        g.fillStyle = rg(g, 6, -108, 2, 44, [[0, '#0C1230'], [0.8, shd(col, 0.72)], [1, shd(col, 0.4)]]); g.beginPath(); g.ellipse(0, -110.5, 41, 11, 0, 0, TAU); g.fill();
        if (B.e){ B.e.strokeStyle = rgb(hexc(neonOf(col)), 0.34); B.e.lineWidth = 1.6; B.e.beginPath(); B.e.ellipse(0, -112, 50, 15, 0, 0, TAU); B.e.stroke(); body(B.e); B.e.fillStyle = rgb(hexc(neonOf(col)), 0.040); B.e.fill(); }
        if (B.m){ body(B.m); maskFill(B.m, -112, 2); }
        close3(B);
      }
      // BUBBLE CORAL: a heap of pearly beads, each with its own gleam
      function cBubble(B, x, y, s, col, R){
        const g = B.g; open3(B, x, y, s);
        softEllipse(g, 4, 2, 62, 12, [10, 16, 52], 0.5);
        const beads = [];
        for (let i = 0; i < 46; i++){ const a = R() * Math.PI, d = Math.sqrt(R()), bx = Math.cos(a) * 54 * d, by = -Math.sin(a) * 44 * d - 4; beads.push([bx, by, 8 + R() * 6 - d * 2]); }
        beads.sort((p, q) => q[1] - p[1] ? p[1] - q[1] : 0);
        for (const b of beads){
          g.fillStyle = rg(g, b[0] - b[2] * 0.3, b[1] - b[2] * 0.35, b[2] * 0.1, b[2] * 1.1, [[0, lit(col, 0.7)], [0.5, rgb(col)], [1, shd(col, 0.55)]]);
          g.beginPath(); g.arc(b[0], b[1], b[2], 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(b[0] - b[2] * 0.3, b[1] - b[2] * 0.38, b[2] * 0.24, b[2] * 0.15, -0.6, 0, TAU); g.fill();
          if (B.e){ B.e.fillStyle = rgb(hexc(neonOf(col)), 0.200); B.e.beginPath(); B.e.arc(b[0], b[1], b[2] * 0.8, 0, TAU); B.e.fill(); }
          if (B.m){ B.m.fillStyle = 'rgba(255,255,255,0.7)'; B.m.beginPath(); B.m.arc(b[0], b[1], b[2], 0, TAU); B.m.fill(); }
        }
        close3(B);
      }
      // LEATHER (toadstool) CORAL: a stalk, a broad folded cap furred with tiny polyps
      function cMush(B, x, y, s, col, R){
        const g = B.g; open3(B, x, y, s);
        softEllipse(g, 6, 2, 60, 12, [10, 16, 52], 0.5);
        g.fillStyle = lg(g, -18, 0, 18, 0, [[0, lit(col, 0.3)], [0.5, rgb(col)], [1, shd(col, 0.6)]]);
        g.beginPath(); g.moveTo(-17, 2); g.bezierCurveTo(-12, -20, -16, -38, -22, -50); g.lineTo(22, -50); g.bezierCurveTo(16, -38, 12, -20, 17, 2); g.closePath(); g.fill();
        const cap = (c, dy) => { c.beginPath(); c.moveTo(-70, -48 + dy);
          for (let j = 0; j <= 14; j++){ const u = j / 14; c.lineTo(-70 + u * 140, -48 + dy - Math.sin(u * Math.PI) * 30 - Math.sin(u * 15) * 2.5); }
          for (let j = 14; j >= 0; j--){ const u = j / 14; c.lineTo(-70 + u * 140, -48 + dy + Math.sin(u * Math.PI) * 12 + Math.sin(u * 11 + 1) * 4); }
          c.closePath(); };
        softEllipse(g, 0, -38, 72, 14, [10, 16, 52], 0.5);
        cap(g, 5); g.fillStyle = shd(col, 0.6); g.fill();
        cap(g, 0); g.fillStyle = rg(g, -24, -70, 6, 100, [[0, lit(col, 0.5)], [0.5, rgb(col)], [1, shd(col, 0.36)]]); g.fill();
        g.save(); g.clip();
        g.strokeStyle = lit(col, 0.7); g.lineWidth = 1.1; g.lineCap = 'round';
        for (let i = 0; i < 230; i++){ const px = -68 + R() * 136, py = -80 + R() * 44; g.globalAlpha = 0.4 + R() * 0.5; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (R() - 0.5) * 2, py - 2.6 - R() * 2.4); g.stroke(); }   // the fur of polyps
        g.globalAlpha = 1; softEllipse(g, -26, -68, 34, 10, LIGHT, 0.34);
        g.restore();
        if (B.e){ cap(B.e, 0); B.e.fillStyle = rgb(hexc(neonOf(col)), 0.080); B.e.fill(); emitDots(B.e, R, 70, -64, -78, 64, -40, neonOf(col), 1.3); }
        if (B.m){ cap(B.m, 0); B.m.fillStyle = 'rgba(255,255,255,0.9)'; B.m.fill(); }
        close3(B);
      }

      // ── world b's colonies ─────────────────────────────────────────────────
      // PILLAR CORAL: a stand of blunt columns, furred with polyps, the tallest in the middle
      function cPillar(B, x, y, s, col, R){
        const g = B.g; open3(B, x, y, s);
        softEllipse(g, 6, 2, 72, 14, [10, 16, 52], 0.5);
        const P = [[-46, 72, 12], [-23, 120, 14], [2, 152, 15], [27, 106, 13], [47, 64, 11], [-9, 62, 12], [15, 50, 11]].sort((a, b) => b[1] - a[1]);
        for (const p of P){
          const px = p[0] + (R() - 0.5) * 6, h = p[1] * (0.86 + R() * 0.28), r = p[2], lean = px / 60 * 0.13 + (R() - 0.5) * 0.06;
          for (const c of [g, B.e, B.m]) if (c){ c.save(); c.translate(px, 0); c.rotate(lean); }
          const pil = c => { c.beginPath(); c.moveTo(-r, 2); c.bezierCurveTo(-r * 1.14, -h * 0.4, -r * 0.98, -h * 0.8, -r * 0.82, -h + r * 0.5); c.quadraticCurveTo(0, -h - r * 0.72, r * 0.82, -h + r * 0.5); c.bezierCurveTo(r * 0.98, -h * 0.8, r * 1.14, -h * 0.4, r, 2); c.closePath(); };
          pil(g); g.fillStyle = lg(g, -r, 0, r, 0, [[0, lit(col, 0.44)], [0.34, rgb(col)], [0.74, shd(col, 0.4)], [1, shd(col, 0.66)]]); g.fill();
          g.save(); g.clip(); g.lineCap = 'round'; g.lineWidth = 1;
          for (let i = 0, n = Math.round(h * r / 8); i < n; i++){        // its fur of polyps: paler where the light lands
            const u = R() * 2 - 1, qx = u * r, qy = -R() * h; g.strokeStyle = u < 0.1 ? lit(col, 0.6) : shd(col, 0.24); g.globalAlpha = 0.3 + R() * 0.45;
            g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + u * 1.8, qy - 2.6); g.stroke();
          }
          g.globalAlpha = 1; softEllipse(g, -r * 0.3, -h + r * 0.5, r * 0.8, r * 0.8, LIGHT, 0.42);
          g.fillStyle = lg(g, 0, -h * 0.3, 0, 2, [[0, rgb(SHADE, 0)], [1, rgb(SHADE, 0.5)]]); g.fillRect(-r * 1.4, -h * 0.3, r * 2.8, h * 0.3 + 2);
          g.restore();
          if (B.e){ pil(B.e); B.e.fillStyle = rgb(hexc(neonOf(col)), 0.07); B.e.fill(); emitDots(B.e, R, Math.round(h / 8), -r * 0.8, -h, r * 0.8, -6, neonOf(col), 1.3); }
          if (B.m){ pil(B.m); maskFill(B.m, -h, 0); }
          for (const c of [g, B.e, B.m]) if (c) c.restore();
        }
        close3(B);
      }
      // ELKHORN: broad flat antlers reaching up and out, ridged, pale along their growing edges
      function cElk(B, x, y, s, col, R, tip){
        const g = B.g; tip = tip || '#FFF3D6'; open3(B, x, y, s);
        softEllipse(g, 6, 2, 82, 15, [10, 16, 52], 0.5);
        g.fillStyle = shd(col, 0.55); g.beginPath(); g.ellipse(0, 0, 30, 9, 0, Math.PI, TAU); g.fill();
        const blade = (c, len, w, wob) => { c.beginPath(); c.moveTo(-8, 2); c.bezierCurveTo(-10, -len * 0.34, -w * 1.04, -len * 0.5, -w, -len * 0.84);
          for (let k = 0; k < 4; k++){ const u1 = -w + (k + 1) * w * 0.5; c.quadraticCurveTo(u1 - w * 0.25, -len * (1.03 + wob[k]), u1, -len * (0.86 + (k === 3 ? -0.02 : wob[k] * 0.3))); }
          c.bezierCurveTo(w * 1.04, -len * 0.5, 10, -len * 0.34, 8, 2); c.closePath(); };
        const rows = [[-0.95, 84, 26, 0.3], [0.9, 80, 26, 0.3], [-0.2, 100, 28, 0.3], [-1.3, 96, 30, 0], [1.25, 92, 30, 0], [-0.62, 118, 34, 0], [0.55, 122, 34, 0], [0, 110, 30, 0]];   // lean · length · half width · how far back
        for (const b of rows){
          const a = b[0] + (R() - 0.5) * 0.12, len = b[1] * (0.9 + R() * 0.2), w = b[2], c0 = b[3] ? mixc(col, SHADE, b[3]) : hexc(col), wob = [R() * 0.08, R() * 0.08, R() * 0.08, R() * 0.08];
          for (const c of [g, B.e, B.m]) if (c){ c.save(); c.rotate(a); }
          blade(g, len, w, wob); g.fillStyle = lg(g, -w, 0, w, 0, [[0, lit(c0, 0.38)], [0.42, rgb(c0)], [1, shd(c0, 0.5)]]); g.fill();
          g.save(); g.clip(); g.lineCap = 'round';
          for (let k = -4; k <= 4; k++){ g.strokeStyle = shd(c0, 0.44); g.globalAlpha = 0.3; g.lineWidth = 1.6; g.beginPath(); g.moveTo(k * 1.4, 0); g.quadraticCurveTo(k * w * 0.16, -len * 0.5, k * w * 0.25, -len); g.stroke(); }     // ridges fanning from the foot
          g.globalAlpha = 1; dots(g, R, Math.round(len * w / 24), -w, -len, w, 0, 0.6, 1.4, lit(c0, 0.6), 0.25, 0.65);
          softEllipse(g, -w * 0.4, -len * 0.6, w * 0.5, len * 0.3, LIGHT, 0.26);
          g.fillStyle = lg(g, 0, -len * 1.08, 0, -len * 0.7, [[0, rgb(tip, 0.9)], [0.4, rgb(tip, 0.6)], [1, rgb(tip, 0)]]); g.fillRect(-w * 1.2, -len * 1.1, w * 2.4, len * 0.42);              // the pale growing edge
          g.fillStyle = lg(g, 0, -len * 0.3, 0, 2, [[0, rgb(SHADE, 0)], [1, rgb(SHADE, 0.5)]]); g.fillRect(-w * 1.2, -len * 0.3, w * 2.4, len * 0.3 + 2);
          g.restore();
          if (B.e){ blade(B.e, len, w, wob); B.e.fillStyle = rgb(hexc(neonOf(col)), 0.06); B.e.fill(); emitDots(B.e, R, 7, -w * 0.9, -len * 1.02, w * 0.9, -len * 0.86, neonOf(tip), 1.6); }
          if (B.m){ blade(B.m, len, w, wob); maskFill(B.m, -len, 0); }
          for (const c of [g, B.e, B.m]) if (c) c.restore();
        }
        close3(B);
      }
      // CABBAGE CORAL: thin ruffled leaves whorled one inside the other — a great stone rose
      function cRose(B, x, y, s, col, R){
        const g = B.g; open3(B, x, y, s);
        softEllipse(g, 6, 2, 82, 16, [10, 16, 52], 0.5);
        g.fillStyle = lg(g, -24, 0, 24, 0, [[0, shd(col, 0.34)], [1, shd(col, 0.72)]]); g.beginPath(); g.moveTo(-24, 2); g.quadraticCurveTo(-30, -16, -54, -26); g.lineTo(54, -26); g.quadraticCurveTo(30, -16, 24, 2); g.closePath(); g.fill();
        for (let i = 0, n = 6; i < n; i++){                    // the outer leaves first, each a little higher than the last
          const k = i / (n - 1), rx = 78 - k * 58, ry = 27 - k * 17, cy = -30 - k * 22, ph = R() * 6, lobes = 9 - i, dx = (R() - 0.5) * 8 * k;
          const leaf = (c, drop, grow) => { c.beginPath(); for (let j = 0; j <= 48; j++){ const a = j / 48 * TAU, rr = grow * (1 + Math.sin(a * lobes + ph) * 0.085 + Math.sin(a * 3 + ph * 2) * 0.04), xx = dx + Math.cos(a) * rx * rr, yy = cy + drop + Math.sin(a) * ry * rr; if (j) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.closePath(); };
          leaf(g, 9, 0.94); g.fillStyle = shd(col, 0.62); g.fill();                                           // the leaf's outer wall, in shade
          leaf(g, 0, 1); g.fillStyle = rg(g, dx - rx * 0.3, cy - ry * 0.7, 2, rx * 1.4, [[0, lit(col, 0.54)], [0.55, rgb(col)], [1, shd(col, 0.3)]]); g.fill();
          g.save(); g.clip();
          softEllipse(g, dx + 4, cy + ry * 0.25, rx * 0.8, ry * 0.78, SHADE, 0.62);                           // its hollow
          g.strokeStyle = lit(col, 0.5); g.globalAlpha = 0.3; g.lineWidth = 1;
          for (let j = 0; j < 22; j++){ const a = j / 22 * TAU; g.beginPath(); g.moveTo(dx + Math.cos(a) * rx * 0.6, cy + Math.sin(a) * ry * 0.6); g.lineTo(dx + Math.cos(a) * rx * 1.1, cy + Math.sin(a) * ry * 1.1); g.stroke(); }
          g.globalAlpha = 1; g.restore();
          g.strokeStyle = lit(col, 0.7); g.lineWidth = 1.5; g.globalAlpha = 0.75; leaf(g, 0, 1); g.stroke(); g.globalAlpha = 1;      // the pale rim
          if (B.e){ leaf(B.e, 0, 1); B.e.strokeStyle = rgb(hexc(neonOf(col)), 0.3); B.e.lineWidth = 1.2; B.e.stroke(); B.e.fillStyle = rgb(hexc(neonOf(col)), 0.045); B.e.fill(); }
          if (B.m){ leaf(B.m, 0, 1); B.m.fillStyle = 'rgba(255,255,255,0.85)'; B.m.fill(); }
        }
        close3(B);
      }
      // FINGER LEATHER CORAL: a soft hand of thick knobbly fingers, downy with polyps
      function cFinger(B, x, y, s, col, R){
        const g = B.g; open3(B, x, y, s);
        softEllipse(g, 6, 2, 66, 13, [10, 16, 52], 0.5);
        const tips = [];
        const grow = (x0, y0, a, len, w, d) => {
          const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
          limb(g, x0, y0, x1, y1, w, w * 0.86, col, 0.5);
          if (d > 0){ const n = R() < 0.5 ? 2 : 3; for (let i = 0; i < n; i++) grow(x1, y1, a + (i - (n - 1) / 2) * (0.5 + R() * 0.2) + (R() - 0.5) * 0.16, len * (0.62 + R() * 0.2), w * 0.8, d - 1); }
          else tips.push([x1, y1, w * 0.86]);
        };
        limb(g, 0, 2, 0, -26, 38, 30, col, 0.4);
        for (const a of [-2.3, -1.85, -1.4, -0.95]) grow((a + 1.6) * 14, -24, a + (R() - 0.5) * 0.14, 34 + R() * 12, 20, 2);
        for (const tp of tips){
          g.fillStyle = rg(g, tp[0] - tp[2] * 0.2, tp[1] - tp[2] * 0.25, 1, tp[2] * 0.7, [[0, lit(col, 0.7)], [1, rgb(col)]]); g.beginPath(); g.arc(tp[0], tp[1], tp[2] * 0.52, 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 7; i++){ const a = R() * TAU, d = R() * tp[2] * 0.5; g.beginPath(); g.arc(tp[0] + Math.cos(a) * d, tp[1] + Math.sin(a) * d, 0.8, 0, TAU); g.fill(); }
          if (B.e){ B.e.fillStyle = neonOf(col); B.e.globalAlpha = 0.8; B.e.beginPath(); B.e.arc(tp[0], tp[1], tp[2] * 0.4, 0, TAU); B.e.fill(); B.e.globalAlpha = 1; }
          if (B.m){ B.m.fillStyle = 'rgba(255,255,255,0.8)'; B.m.beginPath(); B.m.arc(tp[0], tp[1], tp[2] * 0.9, 0, TAU); B.m.fill(); }
        }
        close3(B);
      }
      // VASE SPONGE: a goblet with a wavy lip, ribbed outside, deep and dark within
      function cVase(B, x, y, s, col, R){
        const g = B.g; open3(B, x, y, s);
        softEllipse(g, 6, 2, 56, 12, [10, 16, 52], 0.5);
        const ph = R() * 6;
        const lip = c => { c.beginPath(); for (let j = 0; j <= 40; j++){ const a = j / 40 * TAU, rr = 1 + Math.sin(a * 6 + ph) * 0.045, xx = Math.cos(a) * 58 * rr, yy = -104 + Math.sin(a) * 17 * rr - Math.sin(a * 6 + ph) * 2.2; if (j) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.closePath(); };
        const body = c => { c.beginPath(); c.moveTo(-58, -104); c.bezierCurveTo(-56, -60, -22, -34, -16, 2); c.lineTo(16, 2); c.bezierCurveTo(22, -34, 56, -60, 58, -104); c.bezierCurveTo(40, -82, -40, -82, -58, -104); c.closePath(); };
        lip(g); g.fillStyle = rg(g, 8, -98, 2, 62, [[0, '#0C1230'], [0.7, shd(col, 0.74)], [1, shd(col, 0.42)]]); g.fill();                  // the far wall's inside, seen over the near lip
        body(g); g.fillStyle = lg(g, -56, 0, 56, 0, [[0, lit(col, 0.42)], [0.32, rgb(col)], [0.72, shd(col, 0.38)], [1, shd(col, 0.66)]]); g.fill();
        g.save(); g.clip();
        for (let j = -5; j <= 5; j++){ const u = j / 5.5;      // ribs
          g.strokeStyle = shd(col, 0.6); g.globalAlpha = 0.4; g.lineWidth = 2.4; g.beginPath(); g.moveTo(u * 15, 2); g.bezierCurveTo(u * 22, -34, u * 54, -60, u * 58, -100); g.stroke();
          g.strokeStyle = lit(col, 0.55); g.globalAlpha = 0.3; g.lineWidth = 1.2; g.beginPath(); g.moveTo(u * 15 - 2.4, 2); g.bezierCurveTo(u * 22 - 2.6, -34, u * 54 - 2.6, -60, u * 58 - 2.6, -100); g.stroke(); }
        g.globalAlpha = 1; dots(g, R, 70, -58, -100, 58, 0, 0.6, 1.6, shd(col, 0.6), 0.2, 0.5);
        softEllipse(g, -26, -66, 16, 34, LIGHT, 0.26);
        g.fillStyle = lg(g, 0, -30, 0, 2, [[0, rgb(SHADE, 0)], [1, rgb(SHADE, 0.55)]]); g.fillRect(-60, -30, 120, 32);
        g.restore();
        g.strokeStyle = lit(col, 0.62); g.lineWidth = 3; g.lineJoin = 'round'; lip(g); g.stroke();                                        // the lip all round
        if (B.e){ lip(B.e); B.e.strokeStyle = rgb(hexc(neonOf(col)), 0.4); B.e.lineWidth = 1.6; B.e.stroke(); body(B.e); B.e.fillStyle = rgb(hexc(neonOf(col)), 0.045); B.e.fill(); }
        if (B.m){ body(B.m); maskFill(B.m, -104, 2); }
        close3(B);
      }
      // SUN CORAL: a clump of orange cups, each a little flower of tentacles (they glow after dark)
      function cSun(B, x, y, s, col, R, tip){
        const g = B.g; tip = tip || '#FFD84A'; open3(B, x, y, s);
        softEllipse(g, 4, 2, 64, 12, [10, 16, 52], 0.5);
        const dome = c => { c.beginPath(); c.moveTo(-54, 2); c.bezierCurveTo(-58, -30, -30, -50, 0, -50); c.bezierCurveTo(30, -50, 58, -30, 54, 2); c.closePath(); };
        dome(g); g.fillStyle = rg(g, -18, -36, 4, 80, [[0, rgb(mixc(col, SHADE, 0.2))], [1, shd(col, 0.74)]]); g.fill();
        const cups = []; for (let i = 0; i < 15; i++){ const a = Math.PI * (0.06 + R() * 0.88), d = Math.sqrt(R()); cups.push([Math.cos(a) * 50 * d, -Math.sin(a) * 44 * d - 6, 9 + R() * 4 - d * 1.5]); }
        cups.sort((p, q) => p[1] - q[1]);
        g.lineCap = 'round';
        for (const c of cups){
          const r = c[2];
          g.fillStyle = lg(g, c[0] - r, 0, c[0] + r, 0, [[0, lit(col, 0.3)], [0.5, rgb(col)], [1, shd(col, 0.5)]]);                    // its short cup
          g.beginPath(); g.moveTo(c[0] - r * 0.7, c[1] + r * 1.1); g.lineTo(c[0] - r * 0.8, c[1]); g.lineTo(c[0] + r * 0.8, c[1]); g.lineTo(c[0] + r * 0.7, c[1] + r * 1.1); g.closePath(); g.fill();
          g.strokeStyle = rgb(tip); g.lineWidth = 1.7;
          for (let k = 0; k < 14; k++){ const a = k / 14 * TAU + R() * 0.2, len = r * (1.0 + R() * 0.5); g.globalAlpha = Math.sin(a) > 0 ? 1 : 0.78;
            g.beginPath(); g.moveTo(c[0] + Math.cos(a) * r * 0.4, c[1] + Math.sin(a) * r * 0.2); g.quadraticCurveTo(c[0] + Math.cos(a) * len * 0.8, c[1] + Math.sin(a) * len * 0.42 - 3, c[0] + Math.cos(a) * len, c[1] + Math.sin(a) * len * 0.5 - 1.6); g.stroke(); }
          g.globalAlpha = 1;
          g.fillStyle = rg(g, c[0], c[1], 0.5, r * 0.5, [[0, shd(col, 0.5)], [1, rgb(col)]]); g.beginPath(); g.ellipse(c[0], c[1], r * 0.46, r * 0.26, 0, 0, TAU); g.fill();            // the mouth
          if (B.e){ B.e.fillStyle = rgb(hexc(neonOf(tip)), 0.5); B.e.beginPath(); B.e.arc(c[0], c[1] - 1, r * 0.9, 0, TAU); B.e.fill(); }
          if (B.m){ B.m.fillStyle = 'rgba(255,255,255,0.75)'; B.m.beginPath(); B.m.arc(c[0], c[1], r * 1.2, 0, TAU); B.m.fill(); }
        }
        if (B.m){ dome(B.m); maskFill(B.m, -50, 2); }
        close3(B);
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE SWAYING THINGS — painted once each (fine detail is free here), then
      // bent into 15 baked frames (swayBook); on screen a plant is one blit.
      // Painters draw in their own units with (0, 0) at the foot.
      // ══════════════════════════════════════════════════════════════════════
      const SWAY_SIZE = { fan: [372, 300], soft: [200, 230], whip: [190, 330], grass: [190, 190], anemB: [300, 170], anemF: [300, 170], plume: [170, 270], wire: [230, 310], pen: [150, 230], tube: [300, 200] };
      const SWAY_AMP = { fan: 14, soft: 16, whip: 34, grass: 26, anemB: 16, anemF: 22, plume: 30, wire: 34, pen: 18, tube: 22 };
      const SWAY_COL = { fan: [[COR.red, COR.orange], [COR.violet, COR.lavender], [COR.yellow, COR.cream], [COR.magenta, COR.rose], ['#3E5CC8', '#BFD4FF'], ['#7A3EB8', '#E8C8FF'], ['#E0A82E', '#FFF0B8']],
                         soft: [[COR.pink, '#FFD9E6'], [COR.orange, '#FFE2C0'], [COR.violet, '#E9DCFF'], [COR.red, '#FFD0C8'], ['#3EB8A8', '#E6FFF6'], ['#E8B83A', '#FFF6CC']],
                         anem: [['#F3E7C2', '#C96AD8', '#B24A8E'], ['#CFF0C4', '#F06AA0', '#8A4AB4'], ['#F6D9E2', '#6AC8E0', '#C45A6E']] };
      function paintSway(g, kind, c, R){
        g.lineCap = 'round'; g.lineJoin = 'round';
        if (kind === 'fan'){                                  // a gorgonian: one plane of ever finer branches, a net between them, pale polyps
          const C = SWAY_COL.fan[c % SWAY_COL.fan.length], twigs = [];
          const grow = (x, y, a, len, w, d) => {
            const bend = (R() - 0.5) * 0.5, mx = x + Math.cos(a + bend) * len * 0.5, my = y + Math.sin(a + bend) * len * 0.5, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
            g.strokeStyle = d > 3 ? shd(C[0], 0.3) : d > 1 ? rgb(C[0]) : lit(C[1], 0.1); g.lineWidth = w;
            g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
            twigs.push([mx, my, ex, ey, d]);
            if (d > 0){
              const n = d > 2 ? 3 : 2;
              for (let i = 0; i < n; i++) grow(ex, ey, a + (i - (n - 1) / 2) * (0.5 + R() * 0.16) + (R() - 0.5) * 0.14, len * (0.7 + R() * 0.12), w * 0.66, d - 1);
              if (d > 1) grow(mx, my, a + (R() < 0.5 ? -1 : 1) * (0.7 + R() * 0.3), len * 0.6, w * 0.6, d - 2);
            }
          };
          g.strokeStyle = shd(C[0], 0.4); g.lineWidth = 11; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -34); g.stroke();
          for (const a of [-2.3, -1.92, -1.57, -1.22, -0.84]) grow(0, -30, a, 64, 7, 5);
          g.strokeStyle = lit(C[1], 0.05); g.globalAlpha = 0.3; g.lineWidth = 0.8;               // the fine net between neighbouring twigs
          for (let i = 0; i < twigs.length; i++){ const p = twigs[i]; for (let j = i + 1; j < Math.min(twigs.length, i + 30); j++){ const q = twigs[j], d2 = (p[2] - q[2]) * (p[2] - q[2]) + (p[3] - q[3]) * (p[3] - q[3]); if (d2 < 260 && d2 > 20){ g.beginPath(); g.moveTo(p[2], p[3]); g.lineTo(q[2], q[3]); g.stroke(); } } }
          g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,0.75)';
          for (const p of twigs) if (p[4] < 3 && R() < 0.6){ g.beginPath(); g.arc(p[0] + (R() - 0.5) * 3, p[1] + (R() - 0.5) * 3, 0.9, 0, TAU); g.fill(); }
        } else if (kind === 'soft'){                           // a soft coral tree: a glassy trunk, branches ending in spiky bunches
          const C = SWAY_COL.soft[c % SWAY_COL.soft.length];
          const trunk = (x0, y0, x1, y1, w) => { g.strokeStyle = rgb(mixc(C[0], [255, 240, 244], 0.7), 0.6); g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (R() - 0.5) * 12, (y0 + y1) / 2, x1, y1); g.stroke();
            g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = w * 0.3; g.beginPath(); g.moveTo(x0 - w * 0.2, y0); g.quadraticCurveTo((x0 + x1) / 2 - w * 0.2, (y0 + y1) / 2, x1 - w * 0.2, y1); g.stroke(); };
          trunk(0, 0, 0, -70, 20);
          const ends = [[-62, -122], [-34, -164], [0, -184], [36, -166], [64, -124], [-22, -112], [24, -110], [-66, -82], [66, -84], [-40, -58], [40, -60]];
          for (const e of ends) trunk((R() - 0.5) * 8, -52 - R() * 14, e[0] * 0.8, e[1] * 0.86, 8);
          for (const e of ends.concat([[0, -138], [-44, -142], [46, -144], [0, -84], [-20, -66], [22, -68]])){
            for (let k = 0; k < 9; k++){                       // a bunch: a few knobs, each a burst of spicules
              const bx = e[0] + (R() - 0.5) * 34, by = e[1] + (R() - 0.5) * 30, br = 8 + R() * 6;
              g.fillStyle = rg(g, bx - br * 0.3, by - br * 0.3, 1, br * 1.2, [[0, C[1]], [0.5, rgb(C[0])], [1, shd(C[0], 0.4)]]); g.beginPath(); g.arc(bx, by, br, 0, TAU); g.fill();
              g.strokeStyle = lit(C[0], 0.5); g.lineWidth = 1.1;
              for (let s = 0; s < 9; s++){ const a = R() * TAU; g.beginPath(); g.moveTo(bx + Math.cos(a) * br * 0.6, by + Math.sin(a) * br * 0.6); g.lineTo(bx + Math.cos(a) * br * 1.35, by + Math.sin(a) * br * 1.35); g.stroke(); }
            }
          }
        } else if (kind === 'whip'){                           // sea whips: long slender rods from one foot, dotted with polyps
          const col = [COR.red, COR.orange, COR.yellow, COR.magenta][c % 4];
          for (let i = 0; i < 9; i++){
            const lean = (i - 4) * 16 + (R() - 0.5) * 14, h = 200 + R() * 110, cx = lean * 0.3 + (R() - 0.5) * 20;
            g.strokeStyle = shd(col, 0.3); g.lineWidth = 5.4; g.beginPath(); g.moveTo((i - 4) * 4, 0); g.quadraticCurveTo(cx, -h * 0.55, lean, -h); g.stroke();
            g.strokeStyle = lit(col, 0.25); g.lineWidth = 2.2; g.beginPath(); g.moveTo((i - 4) * 4 - 1, 0); g.quadraticCurveTo(cx - 1, -h * 0.55, lean - 1, -h); g.stroke();
            g.fillStyle = 'rgba(255,246,230,0.8)';
            for (let k = 0; k < 16; k++){ const u = 0.12 + R() * 0.86, q = 1 - u, px = q * q * (i - 4) * 4 + 2 * q * u * cx + u * u * lean, py = 2 * q * u * (-h * 0.55) + u * u * -h; g.beginPath(); g.arc(px + (R() < 0.5 ? -3 : 3), py, 1.1, 0, TAU); g.fill(); }
          }
        } else if (kind === 'grass'){                          // seagrass: ribbons, each lit along one edge
          for (let i = 0; i < 17; i++){
            const x0 = -54 + i * 6.8 + (R() - 0.5) * 6, lean = (i - 8) * 5 + (R() - 0.5) * 26, h = 76 + R() * 96, w = 5 + R() * 3.4, tone = R();
            const colA = tone < 0.4 ? '#3F9A5C' : tone < 0.8 ? '#62B766' : '#8FCB6A';
            g.fillStyle = lg(g, 0, 0, 0, -h, [[0, shd(colA, 0.45)], [0.4, colA], [1, lit(colA, 0.34)]]);
            g.beginPath(); g.moveTo(x0 - w / 2, 0); g.quadraticCurveTo(x0 - w / 2 + lean * 0.3, -h * 0.6, x0 + lean, -h); g.quadraticCurveTo(x0 + w / 2 + lean * 0.42, -h * 0.56, x0 + w / 2, 0); g.closePath(); g.fill();
            g.strokeStyle = 'rgba(230,255,210,0.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, -2); g.quadraticCurveTo(x0 + lean * 0.34, -h * 0.58, x0 + lean, -h + 2); g.stroke();
          }
        } else if (kind === 'plume'){                          // a sea plume: feathery, every side-branch a row of fine pinnules
          const col = [COR.violet, COR.brown, COR.teal][c % 3];
          for (let i = 0; i < 5; i++){
            const lean = (i - 2) * 26 + (R() - 0.5) * 10, h = 170 + R() * 80, cx = lean * 0.4;
            g.strokeStyle = shd(col, 0.3); g.lineWidth = 3.4; g.beginPath(); g.moveTo((i - 2) * 5, 0); g.quadraticCurveTo(cx, -h * 0.55, lean, -h); g.stroke();
            g.strokeStyle = lit(col, 0.2); g.lineWidth = 1.2;
            for (let k = 0; k < 40; k++){ const u = 0.14 + k / 40 * 0.84, q = 1 - u, px = q * q * (i - 2) * 5 + 2 * q * u * cx + u * u * lean, py = 2 * q * u * (-h * 0.55) + u * u * -h, len = 16 * (1 - u * 0.6);
              for (const d of [-1, 1]){ g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + d * len * 0.6, py - 3, px + d * len, py - 8 - len * 0.2); g.stroke(); } }
          }
        } else if (kind === 'wire'){                           // wire corals (world b): long whips that end in a corkscrew
          const col = ['#B8D24A', '#F0A03C', '#E86A8A'][c % 3];
          for (let i = 0; i < 6; i++){
            const lean = (i - 2.5) * 22 + (R() - 0.5) * 16, h = 170 + R() * 110, x0 = (i - 2.5) * 5, turns = 2.2 + R() * 1.4, r0 = 9 + R() * 7, dir = R() < 0.5 ? -1 : 1, pts = [];
            for (let k = 0; k <= 60; k++){ const u = k / 60, sp = smooth((u - 0.52) / 0.48), a = sp * turns * TAU * dir;        // straight, then it winds
              pts.push([x0 + lean * u + Math.sin(a) * r0 * sp, -h * u + (1 - Math.cos(a)) * r0 * 0.5 * sp]); }
            g.strokeStyle = shd(col, 0.34); g.lineWidth = 4.6; smoothOpen(g, pts); g.stroke();
            g.strokeStyle = lit(col, 0.3); g.lineWidth = 1.8; g.translate(-0.9, 0); smoothOpen(g, pts); g.stroke(); g.translate(0.9, 0);
            g.fillStyle = 'rgba(255,250,224,0.85)'; for (let k = 6; k < 60; k += 2){ const p = pts[k]; g.beginPath(); g.arc(p[0] + (k % 4 ? -2.6 : 2.6), p[1], 1, 0, TAU); g.fill(); }
          }
        } else if (kind === 'pen'){                            // a sea pen (world b): one plump quill, its leaves in two rows
          const C = [['#F2A24A', '#FFE2B0'], ['#E67A9A', '#FFD6E2'], ['#B48CF0', '#EADCFF']][c % 3];
          g.strokeStyle = shd(C[0], 0.3); g.lineWidth = 12; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4, -30, 0, -52); g.stroke();                        // the bulb that holds it in the sand
          g.strokeStyle = lit(C[0], 0.2); g.lineWidth = 5; g.beginPath(); g.moveTo(-2, -2); g.quadraticCurveTo(-6, -30, -2, -50); g.stroke();
          for (let k = 0, n = 15; k < n; k++){
            const u = k / (n - 1), yy = -52 - u * 150, len = 54 * Math.sin(Math.PI * (0.12 + u * 0.88)) * (1 - u * 0.25) + 8, xx = Math.sin(u * 2.2) * 8;
            for (const d of [-1, 1]){
              g.fillStyle = lg(g, xx, yy, xx + d * len, yy - 16, [[0, shd(C[0], 0.2)], [0.5, rgb(C[0])], [1, C[1]]]);
              g.beginPath(); g.moveTo(xx, yy + 5); g.quadraticCurveTo(xx + d * len * 0.6, yy + 6, xx + d * len, yy - 18); g.quadraticCurveTo(xx + d * len * 0.4, yy - 12, xx, yy - 6); g.closePath(); g.fill();
              g.fillStyle = 'rgba(255,255,255,0.8)'; for (let q = 1; q <= 5; q++){ const v = q / 5.5; g.beginPath(); g.arc(xx + d * len * v, yy + 4 - v * v * 21, 1, 0, TAU); g.fill(); }
            }
          }
          const sp = []; for (let k = 0; k <= 10; k++){ const u = k / 10; sp.push([Math.sin(u * 2.2) * 8, -52 - u * 156]); }
          g.strokeStyle = shd(C[0], 0.25); g.lineWidth = 5; smoothOpen(g, sp); g.stroke();
          g.strokeStyle = lit(C[1], 0.2); g.lineWidth = 1.6; g.translate(-1, 0); smoothOpen(g, sp); g.stroke(); g.translate(1, 0);
        } else if (kind === 'tube'){                           // a tube anemone (world b): a leathery tube, a crown of long fine tentacles
          const C = [['#B48CF0', '#F4ECFF'], ['#58C8C0', '#EAFFF8'], ['#F08A6A', '#FFE9D8']][c % 3];
          g.fillStyle = lg(g, -16, 0, 16, 0, [[0, '#9A8E86'], [0.4, '#7A6E6C'], [1, '#463E4C']]); g.beginPath(); g.moveTo(-15, 0); g.lineTo(-12, -52); g.lineTo(12, -52); g.lineTo(15, 0); g.closePath(); g.fill();
          g.fillStyle = '#2A2238'; g.beginPath(); g.ellipse(0, -52, 12, 4.4, 0, 0, TAU); g.fill();
          for (let pass = 0; pass < 2; pass++) for (let i = 0, n = pass ? 30 : 34; i < n; i++){                // the long outer ring, then the short inner tuft
            const a = Math.PI * (1.02 + (i + R() * 0.8) / n * 0.96), len = (pass ? 40 : 96) + R() * (pass ? 20 : 44), droop = pass ? 4 : 26 + R() * 34;
            const ex = Math.cos(a) * len * (pass ? 0.5 : 1), ey = Math.min(-4, -52 + Math.sin(a) * len * (pass ? 1 : 0.62) + (pass ? 0 : droop * Math.abs(Math.cos(a))));
            g.strokeStyle = rgb(mixc(C[0], '#FFFFFF', pass ? 0.3 : 0), 0.9); g.lineWidth = pass ? 2.2 : 2.6; g.beginPath(); g.moveTo(Math.cos(a) * 8, -52); g.quadraticCurveTo(Math.cos(a) * len * 0.5, -52 + Math.sin(a) * len * 0.9, ex, ey); g.stroke();
            g.fillStyle = C[1]; g.beginPath(); g.arc(ex, ey, 1.9, 0, TAU); g.fill();
          }
        } else {                                               // an anemone: anemB = its column and the far tentacles, anemF = the near ones
          const C = SWAY_COL.anem[c % 3], front = kind === 'anemF';
          if (!front){
            g.fillStyle = lg(g, -70, 0, 70, 0, [[0, lit(C[2], 0.3)], [0.4, C[2]], [1, shd(C[2], 0.55)]]);
            g.beginPath(); g.moveTo(-50, 0); g.bezierCurveTo(-72, -16, -62, -40, -44, -44); g.lineTo(44, -44); g.bezierCurveTo(62, -40, 72, -16, 50, 0); g.closePath(); g.fill();
            g.fillStyle = shd(C[2], 0.3); for (let i = 0; i < 20; i++){ g.globalAlpha = 0.3; g.beginPath(); g.arc(-52 + R() * 104, -6 - R() * 32, 2 + R() * 2, 0, TAU); g.fill(); } g.globalAlpha = 1;   // the column's warts
            g.fillStyle = shd(C[0], 0.4); g.beginPath(); g.ellipse(0, -44, 60, 13, 0, 0, TAU); g.fill();
          }
          const n = front ? 42 : 46;
          for (let i = 0; i < n; i++){                         // each tentacle: a tapering curve that leans out and nods, a bulb at its tip
            const u = (i + R() * 0.8) / n, a = Math.PI * (1.04 + u * 0.92), reach = front ? 0.9 + R() * 0.5 : 0.5 + R() * 0.5, len = (front ? 62 : 84) + R() * 34;
            const bx = Math.cos(a) * 54 * (0.3 + R() * 0.7), by = -44 + (front ? 4 + R() * 8 : -R() * 6);
            const ex = bx + Math.cos(a) * len * reach, ey = by - len * (front ? 0.5 + R() * 0.3 : 0.86) + Math.abs(Math.cos(a)) * len * 0.34 + (front ? R() * 26 : 0);
            const mx = bx + Math.cos(a) * len * reach * 0.4, my = by - len * (front ? 0.62 : 0.7);
            const base = front ? C[0] : shd(C[0], 0.22), w0 = 8.4, w1 = 4.6;
            g.strokeStyle = shd(base, 0.34); g.lineWidth = w0; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
            g.strokeStyle = base; g.lineWidth = w0 * 0.66; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
            g.strokeStyle = lit(base, 0.5); g.lineWidth = w1 * 0.4; g.beginPath(); g.moveTo(bx - 1.2, by); g.quadraticCurveTo(mx - 1.4, my, ex - 1, ey); g.stroke();
            g.fillStyle = rg(g, ex - 1.6, ey - 1.8, 0.5, 6.4, [[0, lit(C[1], 0.6)], [0.6, C[1]], [1, shd(C[1], 0.4)]]); g.beginPath(); g.arc(ex, ey, 5.6, 0, TAU); g.fill();
          }
        }
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE SAND (its two edges, and the far reef beyond it, are shared: see above)
      // ══════════════════════════════════════════════════════════════════════
      // the whole floor is painted ONCE into its own sheet; the picture takes it twice
      // (behind the reef, then its front strip over the reef's feet) so no join shows.
      // World a's sand is golden; world b's is pale coral sand, lilac in its hollows
      const SAND_Y = 700; let sandL = null;
      function bakeSand(){
        sandL = makeLayer(DW, DH - SAND_Y, LD); const g = sandL.cx, R = makeRng(isB ? 43 : 41); g.translate(0, -SAND_Y);
        g.fillStyle = lg(g, 0, 712, 0, DH, isB ? [[0, '#3E8FBE'], [0.1, '#74B4CC'], [0.26, '#C2CFCB'], [0.55, '#ECE6DA'], [1, '#D9CEC8']]
                                               : [[0, '#4C8DC6'], [0.1, '#7FAFD0'], [0.26, '#C6C8B4'], [0.55, '#E6D7AE'], [1, '#D7BE8C']]); g.fillRect(0, SAND_Y, DW, 200);
        texture(g, TX.noise, 'soft-light', 0.6, 1.8, 0, SAND_Y, DW, 200); texture(g, TX.grain, 'soft-light', 0.5, 0.7, 0, SAND_Y, DW, 200);
        for (let i = 0; i < 34; i++){                          // low dunes: a lit back, a shaded lee
          const k = Math.pow(R(), 0.7), x = R() * DW, y = 736 + k * 160, rx = (90 + R() * 170) * (0.5 + k), ry = (7 + R() * 9) * (0.4 + k);
          softEllipse(g, x, y, rx, ry, [255, 246, 216], 0.16 + R() * 0.14); softEllipse(g, x + rx * 0.2, y + ry * 1.5, rx * 0.9, ry * 0.9, [96, 92, 132], 0.12 + R() * 0.1);
        }
        g.lineCap = 'round';
        for (let i = 0, n = Math.round(DW / 9); i < n; i++){   // ripple marks: short broken arcs, finer and closer far away
          const k = Math.pow(R(), 0.8), x = R() * DW, y = 730 + k * 170, len = (40 + R() * 130) * (0.35 + k), amp = (1 + R() * 2.4) * (0.3 + k), wl = TAU / (len * (0.9 + R())), ph = R() * 6;
          const pts = []; for (let u = 0; u <= 6; u++){ const xx = x + (u / 6 - 0.5) * len; pts.push([xx, y + Math.sin(xx * wl + ph) * amp]); }
          g.strokeStyle = 'rgba(126,104,96,' + (0.07 + k * 0.13) + ')'; g.lineWidth = 0.8 + k * 1.8; smoothOpen(g, pts); g.stroke();
          g.translate(0, -(1 + k * 1.6)); g.strokeStyle = 'rgba(255,252,236,' + (0.1 + k * 0.2) + ')'; g.lineWidth = 0.7 + k * 1.2; smoothOpen(g, pts); g.stroke(); g.translate(0, 1 + k * 1.6);
        }
        // rubble, shells, specks
        g.fillStyle = 'rgba(128,100,80,0.42)'; g.beginPath(); for (let i = 0, n = Math.round(DW / 2); i < n; i++){ const x = R() * DW, y = 736 + R() * 164, s = 0.7 + R() * 1.5; g.rect(x, y, s, s); } g.fill();
        g.fillStyle = 'rgba(255,255,246,0.5)'; g.beginPath(); for (let i = 0, n = Math.round(DW / 4); i < n; i++){ const x = R() * DW, y = 740 + R() * 160, s = 0.6 + R() * 1.2; g.rect(x, y, s, s); } g.fill();
        for (let i = 0, n = Math.round(DW / 40); i < n; i++){
          const x = R() * DW, k = R(), y = 748 + k * 146, s = 0.5 + k * 0.9, q = R();
          g.fillStyle = 'rgba(70,56,70,0.24)'; g.beginPath(); g.ellipse(x + 2 * s, y + 3 * s, 9 * s, 3 * s, 0, 0, TAU); g.fill();
          if (q < 0.5){ g.fillStyle = ['#F6EEE2', '#F2D6DC', '#D9D2E4', '#EADFC6'][Math.floor(R() * 4)]; g.beginPath(); g.ellipse(x, y, (4 + R() * 7) * s, (2.4 + R() * 3) * s, R() * 3, 0, TAU); g.fill(); }
          else if (q < 0.8){ const P = blobPts(x, y, 9 * s, 6 * s, R, 0.3, 7); smoothClosed(g, P); g.fillStyle = lg(g, x, y - 6 * s, x, y + 6 * s, [[0, '#C8BECF'], [1, '#7E7694']]); g.fill(); }
          else { g.fillStyle = ['#FFD8E0', '#FFE9CC', '#E6DCFF'][Math.floor(R() * 3)]; g.beginPath(); g.moveTo(x, y); for (let j = 0; j <= 6; j++){ const a = Math.PI + j / 6 * Math.PI; g.lineTo(x + Math.cos(a) * 9 * s, y + Math.sin(a) * 8 * s - (j % 2 ? 0 : 1.4)); } g.closePath(); g.fill(); }
        }
      }
      function paintSand(B, front){
        const g = B.g, top = front ? sandFront : sandTop;
        const path = c => { c.beginPath(); c.moveTo(-10, DH + 10); for (let x = -10; x <= DW + 10; x += 12) c.lineTo(x, top(x)); c.lineTo(DW + 10, DH + 10); c.closePath(); };
        if (!sandL || sandL.w !== DW || sandL.ld !== LD){ bakeSand(); sandL.w = DW; sandL.ld = LD; }
        g.save(); path(g); g.clip(); g.drawImage(sandL.cv, 0, SAND_Y, DW, DH - SAND_Y); g.restore();
        if (B.m){ path(B.m); B.m.fillStyle = 'rgba(255,255,255,0.9)'; B.m.fill(); }
      }
      // a sea star with five slender arms (the blue one of the reefs, or red), lying on the sand
      function cStar(B, x, y, s, col, R){
        const g = B.g; g.save(); g.translate(x, y); g.scale(s, s * 0.62); g.rotate(R() * TAU);
        softEllipse(g, 3, 6, 34, 30, [60, 40, 30], 0.3);
        for (let i = 0; i < 5; i++){
          g.save(); g.rotate(i / 5 * TAU + (R() - 0.5) * 0.2);
          g.fillStyle = lg(g, -6, 0, 6, 0, [[0, lit(col, 0.36)], [0.5, rgb(col)], [1, shd(col, 0.4)]]);
          g.beginPath(); g.moveTo(-6.4, 0); g.quadraticCurveTo(-5, -20, -2 + (R() - 0.5) * 6, -36); g.quadraticCurveTo(5, -20, 6.4, 0); g.closePath(); g.fill();
          g.fillStyle = lit(col, 0.6); for (let k = 1; k < 7; k++){ g.beginPath(); g.arc(-1.4, -k * 5, 0.9, 0, TAU); g.fill(); }
          g.restore();
        }
        g.fillStyle = rgb(col); g.beginPath(); g.arc(0, 0, 7.4, 0, TAU); g.fill();
        g.restore();
        if (B.e){ B.e.fillStyle = rgb(hexc(neonOf(col)), 0.6); B.e.beginPath(); B.e.arc(x, y, 14 * s, 0, TAU); B.e.fill(); }
      }
      // a sea urchin: a dark ball in a burst of spines
      function cUrchin(B, x, y, s, R){
        const g = B.g; g.save(); g.translate(x, y); g.scale(s, s);
        softEllipse(g, 2, 4, 24, 7, [40, 30, 50], 0.4);
        g.strokeStyle = '#2A2440'; g.lineCap = 'round'; g.lineWidth = 1.5;
        for (let i = 0; i < 46; i++){ const a = Math.PI + (i + R()) / 46 * Math.PI * 1.0 + (R() - 0.5) * 0.3, len = 14 + R() * 12; g.beginPath(); g.moveTo(Math.cos(a) * 6, Math.sin(a) * 6 - 4); g.lineTo(Math.cos(a) * len, Math.sin(a) * len - 4); g.stroke(); }
        g.fillStyle = rg(g, -3, -8, 1, 12, [[0, '#5A4A7E'], [1, '#1E1A30']]); g.beginPath(); g.ellipse(0, -4, 10, 8.4, 0, 0, TAU); g.fill();
        g.restore();
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE COMPOSITION — what grows where
      // ══════════════════════════════════════════════════════════════════════
      const CORALS_FN = { brain: cBrain, table: cTable, stag: cStag, plate: cPlate, tube: cTube, barrel: cBarrel, bubble: cBubble, mush: cMush,
                          pillar: cPillar, elk: cElk, rose: cRose, finger: cFinger, vase: cVase, sun: cSun };
      const KCOL = { brain: [COR.gold, COR.olive, COR.rose, COR.green, COR.salmon], table: [[COR.brown, COR.lavender], [COR.olive, COR.yellow], [COR.teal, '#EAF2FF'], [COR.salmon, COR.rose]],
                     stag: [[COR.blue, '#EAF2FF'], [COR.cream, COR.lavender], [COR.gold, '#FFF6DC'], [COR.violet, COR.rose]], plate: [COR.orange, COR.green, COR.violet, COR.gold, COR.salmon],
                     tube: [COR.yellow, COR.violet, COR.blue, COR.salmon], barrel: [COR.red, COR.brown, '#A8566A'], bubble: [COR.green, COR.cream, COR.rose], mush: [COR.rose, COR.cream, COR.olive],
                     pillar: ['#D2BE82', '#9FB06A', '#C9A070', '#6FB0A4'], elk: [['#D6A24C', '#FFF3D6'], ['#C98A5A', '#FFE7CF'], ['#B7B15A', '#F7F5C8']], rose: ['#7FB069', '#C9B458', '#B77FCB', '#5FA8A0'],
                     finger: ['#E8A6C0', '#C9B3EA', '#F0D08A', '#9FD4C0'], vase: ['#4C8FE0', '#C0589A', '#8E62D2'], sun: [['#F08A2C', '#FFD84A'], ['#E8584A', '#FFB05A'], ['#F2B233', '#FFF08A']] };
      let CORALS = [], PLANTS = [], ANEMS = [], ROCKS = [];               // baked colonies (tap targets) · live swaying things · anemones
      // heroes: [kind, u across the mass, v down its face (0 crest … 1 sand), size, colour index]; live = a swaying sprite
      const HERO_L = isB
        ? [['pillar', 0.15, 0, 1.3, 0], ['fan', 0.05, 0.05, 1.3, 4, 'live'], ['elk', 0.55, 0, 1.2, 0], ['fan', 0.46, 0.08, 1.15, 5, 'live'], ['rose', 0.3, 0.06, 1.05, 0], ['vase', 0.4, 0.3, 1.0, 0], ['sun', 0.2, 0.36, 0.95, 0],
           ['finger', 0.7, 0.06, 1.0, 0], ['wire', 0.88, 0, 0.9, 0, 'live'], ['pillar', 0.62, 0.42, 0.8, 1], ['rose', 0.1, 0.5, 0.9, 1], ['elk', 0.34, 0.62, 0.8, 1], ['soft', 0.78, 0.4, 0.7, 4, 'live'], ['sun', 0.52, 0.66, 0.8, 1],
           ['finger', 0.24, 0.76, 0.75, 1], ['vase', 0.9, 0.5, 0.7, 1], ['soft', 0.97, 0.7, 0.55, 5, 'live']]
        : [['table', 0.14, 0, 1.25, 0], ['stag', 0.36, 0, 1.05, 0], ['fan', 0.5, 0.02, 1.0, 0, 'live'], ['table', 0.66, 0.1, 1.05, 3, '', 'station'], ['brain', 0.5, 0.3, 1.1, 0], ['tube', 0.22, 0.34, 0.95, 0], ['plate', 0.44, 0.42, 1.0, 0],
                      ['soft', 0.86, 0.34, 0.74, 0, 'live'], ['barrel', 0.8, 0.5, 0.85, 0], ['bubble', 0.06, 0.4, 0.8, 0], ['mush', 0.3, 0.62, 0.8, 0], ['whip', 0.04, 0.02, 0.8, 1, 'live'], ['brain', 0.12, 0.7, 0.9, 2],
                      ['plume', 0.58, 0.5, 0.7, 0, 'live'], ['soft', 0.97, 0.62, 0.58, 1, 'live']];
      const HERO_R = isB
        ? [['den', 0.03, 0.66, 1, 0], ['elk', 0.05, 0, 1.0, 1], ['fan', 0.26, 0, 1.3, 6, 'live'], ['rose', 0.44, 0, 1.1, 2], ['wire', 0.6, 0, 1.0, 1, 'live'], ['pillar', 0.78, 0, 1.2, 1], ['sun', 0.36, 0.1, 0.9, 2],
           ['finger', 0.68, 0.24, 1.0, 2], ['vase', 0.9, 0.2, 1.0, 2], ['soft', 0.95, 0.02, 0.8, 4, 'live'], ['fan', 0.98, 0.38, 0.9, 4, 'live'], ['sun', 0.8, 0.5, 0.9, 0], ['elk', 0.66, 0.66, 0.8, 0],
           ['rose', 0.9, 0.72, 0.85, 3], ['pillar', 0.58, 0.44, 0.7, 2], ['soft', 0.72, 0.8, 0.6, 5, 'live']]
        : [['octo', 0.09, 0, 1, 0], ['fan', 0.3, 0.02, 1.15, 1, 'live'], ['stag', 0.58, 0, 1.15, 2], ['table', 0.44, 0.06, 1.1, 1], ['table', 0.84, 0.02, 1.0, 2], ['brain', 0.2, 0.3, 1.0, 3], ['tube', 0.52, 0.36, 1.0, 1],
                      ['plate', 0.72, 0.3, 1.05, 1], ['whip', 0.94, 0, 0.9, 0, 'live'], ['soft', 0.2, 0.22, 0.8, 2, 'live'], ['barrel', 0.36, 0.62, 0.9, 1], ['bubble', 0.62, 0.6, 0.8, 1], ['mush', 0.9, 0.44, 0.85, 1],
                      ['plume', 0.7, 0.12, 0.8, 1, 'live'], ['fan', 0.96, 0.4, 0.8, 2, 'live'], ['soft', 0.5, 0.78, 0.6, 3, 'live'], ['plate', 0.26, 0.64, 0.8, 2]];
      const FILL_KINDS = isB ? ['pillar', 'elk', 'rose', 'finger', 'vase', 'sun', 'rose', 'finger', 'brain', 'tube', 'sun'] : ['brain', 'stag', 'plate', 'tube', 'bubble', 'mush', 'table', 'stag', 'brain'];
      function composeMass(M, fy, rocks, heroes, seed){
        const R = makeRng(seed), used = new Set(), queue = rocks.map(b => ({ key: b.y, rock: b })), sc = narrow ? 0.62 : 1;
        const nearest = (tx, ty) => { let best = null, bd = 1e9; for (const b of rocks){ if (used.has(b) || b.y > SAND - 24) continue; const d = (b.x - tx) * (b.x - tx) + (b.y - b.ry * 0.6 - ty) * (b.y - b.ry * 0.6 - ty); if (d < bd){ bd = d; best = b; } } return best; };
        for (const h of heroes){
          const tx = M.x0 + h[1] * (M.x1 - M.x0), top = fy(tx), b = nearest(tx, top + h[2] * (SAND - top)); if (!b) continue;
          used.add(b);
          if (h[0] === 'octo'){ OCTO.x = b.x; OCTO.y = b.y - b.ry * 0.78; continue; }
          if (h[0] === 'den'){ DEN.x = b.x - b.rx * 0.34; DEN.y = b.y - b.ry * 0.3; DEN.on = true; continue; }      // world b: the moray's hole in the arch's leg (painted last; nothing grows over it)
          const ax = b.x, ay = b.y - b.ry * 0.66, s = h[3] * sc;
          if (h[5] === 'live') PLANTS.push({ k: h[0], c: h[4], x: ax, y: ay + 6, s, ph: R() * TAU });
          else { const pal = KCOL[h[0]][h[4] % KCOL[h[0]].length]; queue.push({ key: b.y + 0.01, coral: { k: h[0], x: ax, y: ay + 4, s, col: Array.isArray(pal) ? pal[0] : pal, tip: Array.isArray(pal) ? pal[1] : undefined, seed: 1 + Math.floor(R() * 1e9), tag: h[6] } }); }
        }
        const kinds = FILL_KINDS;
        for (const b of rocks){                               // the smaller colonies that fill the rest of the reef
          if (used.has(b) || b.y > SAND - 20 || R() > 0.8) continue;
          const k = kinds[Math.floor(R() * kinds.length)], pal = KCOL[k][Math.floor(R() * KCOL[k].length)], s = (0.3 + R() * 0.3) * sc * Math.min(1.3, b.rx / 56);
          if (DEN.on && Math.abs(b.x - DEN.x) < 84 * sc && b.y - b.ry * 0.64 > DEN.y - 34 * sc && b.y - b.ry * 0.64 < DEN.y + 110 * sc) continue;      // the moray's doorway is kept clear
          queue.push({ key: b.y + 0.01, coral: { k, x: b.x + (R() - 0.5) * b.rx * 0.5, y: b.y - b.ry * 0.64, s, col: Array.isArray(pal) ? pal[0] : pal, tip: Array.isArray(pal) ? pal[1] : undefined, seed: 1 + Math.floor(R() * 1e9) } });
        }
        return queue;
      }
      // the reef is painted back to front from one sorted queue of boulders and colonies —
      // so it can be painted a few at a time (the world we are not in is, in idle slices)
      let RQ = null, RQi = 0;
      function paintReef(B, until){                            // true when the reef is whole; false = call again (the clock passed `until`)
        const g = B.g;
        if (!RQ){
          const size = narrow ? 46 : 64;
          archAt(); DEN.on = false;
          const rl = rockMass(LEFT.x0, LEFT.x1, leftY, isB ? 311 : 301, size), rr = rockMass(RIGHT.x0, RIGHT.x1, rightY, isB ? 312 : 302, size);
          CORALS = []; PLANTS = []; ROCKS = rl.concat(rr);
          RQ = composeMass(LEFT, leftY, rl, HERO_L, isB ? 21 : 11).concat(composeMass(RIGHT, rightY, rr, HERO_R, isB ? 22 : 12));
          RQ.sort((a, b) => a.key - b.key); RQi = 0;
          rockBacking(g, rl.concat(rr));
        }
        while (RQi < RQ.length){
          const q = RQ[RQi++];
          if (q.rock) boulder(B, q.rock.x, q.rock.y, q.rock.rx, q.rock.ry, makeRng(q.rock.seed));
          else { const c = q.coral; CORALS_FN[c.k](B, c.x, c.y, c.s, c.col, makeRng(c.seed), c.tip); CORALS.push(c); }
          if ((RQi & 3) === 0 && RQi < RQ.length && performance.now() >= until) return false;
        }
        if (DEN.on){ const k = narrow ? 0.62 : 1;              // the moray's hole: a dark mouth in the rock, a worn lip under it
          softEllipse(g, DEN.x, DEN.y, 36 * k, 27 * k, [8, 8, 30], 0.9); g.fillStyle = '#0A0A22'; g.beginPath(); g.ellipse(DEN.x, DEN.y, 22 * k, 17 * k, 0, 0, TAU); g.fill();
          g.strokeStyle = 'rgba(190,180,210,0.34)'; g.lineWidth = 2.4 * k; g.beginPath(); g.ellipse(DEN.x, DEN.y + 1.5 * k, 23 * k, 18 * k, 0, 0.2, Math.PI - 0.2); g.stroke(); }
        RQ = null;
        return true;
      }
      // the light on the reef as a whole (painted INTO the reef's own pixels): its depths
      // darker, its sun side warmer, a still net of caustics on what faces up
      function lightReef(r){
        r.save(); r.globalCompositeOperation = 'source-atop';
        r.fillStyle = lg(r, 0, 260, 0, DH, [[0, 'rgba(10,14,70,0)'], [0.6, 'rgba(10,14,70,0.12)'], [1, 'rgba(8,10,64,0.32)']]); r.fillRect(0, 0, DW, DH);
        r.fillStyle = rg(r, SUN.x, SUN.y, 80, 1000, [[0, 'rgba(255,250,224,0.34)'], [0.5, 'rgba(210,244,255,0.14)'], [1, 'rgba(120,200,255,0)']]); r.fillRect(0, 0, DW, DH);
        r.globalAlpha = 0.2; r.scale(2.4, 2.4); r.fillStyle = r.createPattern(TX.caust, 'repeat'); r.fillRect(0, 0, DW / 2.4, 700 / 2.4);
        r.restore();
        r.save(); r.globalCompositeOperation = 'source-atop'; r.fillStyle = 'rgba(16,84,176,0.09)'; r.fillRect(0, 0, DW, DH); r.restore();      // the water's own colour over everything
      }
      // debug sheets, by the page's hash: every coral (#corals, #corals2), every fish (#fish, #fish2), every
      // swaying thing (#sway) — painted over the still instead of the reef; true if one was
      me.sheet = function(g){
        const B = { g, e: null, m: null }, h = location.hash, two = h.indexOf('2') >= 0;
        if (h.indexOf('corals') >= 0){
          paintWater(g);
          const kinds = Object.keys(CORALS_FN).slice(two ? 8 : 0, two ? 14 : 8), cols = two ? ['#D2BE82', '#D6A24C', '#7FB069', '#E8A6C0', '#4C8FE0', '#F08A2C'] : [COR.gold, COR.salmon, COR.blue, COR.orange, COR.yellow, COR.red, COR.green, COR.rose], R = makeRng(5);
          g.fillStyle = 'rgba(8,40,100,0.55)'; g.fillRect(0, 0, DW, DH);
          kinds.forEach((k, i) => { const n = two ? 3 : 4, x = (two ? 280 : 200) + (i % n) * (two ? 520 : 400), y = 400 + Math.floor(i / n) * 420; CORALS_FN[k](B, x, y, two ? 1.75 : 1.9, cols[i], R); });
          return true;
        }
        if (h.indexOf('fish') >= 0){
          paintWater(g); g.fillStyle = 'rgba(8,40,100,0.45)'; g.fillRect(0, 0, DW, DH);
          Object.keys(FISH).slice(two ? 12 : 0, two ? 24 : 12).forEach((k, i) => { g.save(); g.translate(210 + (i % 4) * 395, 190 + Math.floor(i / 4) * 270); g.scale(2.7, 2.7); paintFish(g, FISH[k], 0.9 + i, 0); g.restore(); });
          return true;
        }
        if (h.indexOf('sway') >= 0){
          paintWater(g);
          g.fillStyle = 'rgba(8,40,100,0.55)'; g.fillRect(0, 0, DW, DH);
          const list = two ? [['fan', 4], ['fan', 5], ['fan', 6], ['soft', 4], ['soft', 5], ['wire', 0], ['wire', 1], ['pen', 0], ['pen', 1], ['tube', 0]]
                           : [['fan', 0], ['fan', 1], ['soft', 0], ['soft', 2], ['whip', 0], ['grass', 0], ['plume', 0], ['anemB', 0], ['anemB', 1]];
          list.forEach((k, i) => { const x = 170 + (i % 5) * 320, y = 430 + Math.floor(i / 5) * 430; g.save(); g.translate(x, y); g.scale(1.3, 1.3); paintSway(g, k[0], k[1], makeRng(40 + i)); if (k[0] === 'anemB') paintSway(g, 'anemF', k[1], makeRng(90 + i)); g.restore(); });
          return true;
        }
        return false;
      };

      // ══════════════════════════════════════════════════════════════════════
      // THE FLOOR'S OWN THINGS — anemones, giant clams, the chest, sea stars,
      // urchins, grass, a few coral heads out on the sand; and the anchors the
      // cast uses (the cleaning station, the octopus's rock, the seahorse's blade)
      // ══════════════════════════════════════════════════════════════════════
      const CLAMS = [], STARS = [], VENTS = [];
      const CHEST = { x: 0, y: 0, s: 1 }, STATION = { x: 0, y: 0 }, SIGN = { x: 0, y: 0, w: 168, h: 62, foot: 0 }, OCTO = { x: 0, y: 0, s: 1 }, HORSE = { x: 0, y: 0, s: 1 };
      const DEN = { x: 0, y: 0 }, EELS = { x: 0, y: 0, s: 1 }, URN = { x: -9999, y: 0, s: 1 }, PENS = [];       // world b: the moray's hole, the garden eels' patch, the sunken jar, the sea pens
      const CORAL_R = { brain: 62, table: 92, stag: 64, plate: 60, tube: 46, barrel: 46, bubble: 50, mush: 54, pillar: 56, elk: 72, rose: 74, finger: 56, vase: 54, sun: 54 };      // tap radius
      const CORAL_T = { pillar: 150, elk: 126, vase: 112 };                                                           // tap height, where a colony stands taller than most (96)
      // world b's sunken jar: an old amphora on its side, half in the sand, crusted, a home for somebody
      function paintUrn(g){
        const s = URN.s;
        g.save(); g.translate(URN.x, URN.y); g.scale(s, s);
        softEllipse(g, 8, 4, 84, 15, [40, 30, 70], 0.42);
        g.rotate(-0.2);
        const clay = lg(g, 0, -46, 0, 6, [[0, '#D89A6A'], [0.45, '#B86E48'], [1, '#6E3E34']]);
        g.strokeStyle = '#8A5238'; g.lineWidth = 7; g.lineCap = 'round';                                                 // the far handle, the near one
        g.beginPath(); g.moveTo(28, -40); g.bezierCurveTo(44, -60, 66, -50, 60, -30); g.stroke();
        g.fillStyle = clay; g.beginPath(); g.moveTo(-70, -22); g.bezierCurveTo(-58, -56, 6, -60, 34, -40); g.bezierCurveTo(50, -36, 62, -36, 76, -40); g.lineTo(80, -6); g.bezierCurveTo(64, -8, 50, -6, 36, 0); g.bezierCurveTo(4, 14, -56, 10, -70, -22); g.closePath(); g.fill();
        g.save(); g.clip();
        texture(g, TX.grain, 'soft-light', 0.6, 0.7, -80, -64, 170, 84);
        g.strokeStyle = 'rgba(70,30,24,0.4)'; g.lineWidth = 1.4; for (const x of [-40, -22, -2, 18]){ g.beginPath(); g.moveTo(x, -60); g.quadraticCurveTo(x - 9, -22, x + 2, 14); g.stroke(); }     // the potter's rings
        g.fillStyle = 'rgba(255,236,200,0.5)'; g.beginPath(); g.ellipse(-22, -42, 30, 6, -0.14, 0, TAU); g.fill();
        for (const p of [[-50, -8, 12, '#5EA69C'], [-8, -2, 15, '#8E6AD0'], [24, -34, 9, '#E08A3C'], [-34, -44, 8, '#D0607A']]){ g.fillStyle = rgb(p[3], 0.75); g.beginPath(); g.ellipse(p[0], p[1], p[2], p[2] * 0.55, 0.3, 0, TAU); g.fill(); }   // what has grown on it
        g.restore();
        g.fillStyle = '#B06A46'; g.beginPath(); g.ellipse(78, -23, 7, 18, 0, 0, TAU); g.fill();                                                                      // the mouth's rim, the dark inside
        g.fillStyle = '#16102A'; g.beginPath(); g.ellipse(79, -23, 4.6, 14, 0, 0, TAU); g.fill();
        g.strokeStyle = '#A2603E'; g.lineWidth = 7; g.beginPath(); g.moveTo(30, -4); g.bezierCurveTo(46, 14, 68, 8, 62, -10); g.stroke();
        g.rotate(0.2);
        g.fillStyle = lg(g, 0, -8, 0, 10, [[0, '#F0E9DC'], [1, '#D6CBC4']]); g.beginPath(); g.moveTo(-92, 8); g.quadraticCurveTo(-60, -12, -24, 0); g.quadraticCurveTo(10, -8, 40, 6); g.quadraticCurveTo(0, 12, -92, 8); g.closePath(); g.fill();   // the sand drifted against it
        g.restore();
      }
      function paintChestBody(g){
        const s = CHEST.s;
        g.save(); g.translate(CHEST.x, CHEST.y); g.scale(s, s);
        softEllipse(g, 6, 0, 78, 14, [40, 30, 70], 0.45);
        g.fillStyle = lg(g, 0, -44, 0, 4, [[0, '#9A6840'], [0.5, '#7E5034'], [1, '#553426']]); g.beginPath(); g.roundRect(-48, -44, 96, 48, 5); g.fill();
        g.strokeStyle = 'rgba(40,22,16,0.4)'; g.lineWidth = 1.4; for (const y of [-32, -20, -8]){ g.beginPath(); g.moveTo(-46, y); g.lineTo(46, y + (y % 3)); g.stroke(); }      // planks
        g.fillStyle = lg(g, 0, -44, 0, 4, [[0, '#6E7486'], [1, '#3A3E52']]); for (const x of [-48, -6, 38]) g.fillRect(x, -44, 10, 48);                                   // iron bands
        g.fillStyle = '#C8CCDA'; for (const x of [-43, -1, 43]) for (const y of [-38, -22, -6]){ g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill(); }
        g.fillStyle = lg(g, 0, -34, 0, -12, [[0, '#FFE9A0'], [1, '#C8902C']]); g.beginPath(); g.roundRect(-9, -34, 18, 20, 4); g.fill(); g.fillStyle = '#4A2C1C'; g.beginPath(); g.arc(0, -26, 2.6, 0, TAU); g.fill(); g.fillRect(-1, -26, 2, 7);
        g.fillStyle = 'rgba(96,170,120,0.5)'; for (const p of [[-40, -10, 9], [30, -2, 12], [-20, 0, 8]]){ g.beginPath(); g.ellipse(p[0], p[1], p[2], p[2] * 0.5, 0, 0, TAU); g.fill(); }      // a little weed on it
        // the sand has drifted up against it; a few coins lie where they fell
        g.fillStyle = lg(g, 0, -8, 0, 8, [[0, '#EADBB2'], [1, '#D9C392']]); g.beginPath(); g.moveTo(-70, 6); g.quadraticCurveTo(-40, -8, -10, 0); g.quadraticCurveTo(24, -10, 66, 6); g.closePath(); g.fill();
        for (const p of [[-58, 3], [-50, 6], [56, 4], [22, 6]]){ g.fillStyle = '#B8862C'; g.beginPath(); g.ellipse(p[0], p[1] + 1, 5, 2.4, 0, 0, TAU); g.fill(); g.fillStyle = '#FFE27A'; g.beginPath(); g.ellipse(p[0], p[1], 5, 2.4, 0, 0, TAU); g.fill(); }
        g.restore();
      }
      // world b's floor: coral heads on pale sand, the sunken jar, sea pens and tube
      // anemones (swaying), cushion stars, urchins, the garden eels' patch
      function paintFloorB(B){
        const g = B.g, R = makeRng(78), a = LEFT.x1 - 30, b = RIGHT.x0 + 30, cx = u => a + (b - a) * u;
        ANEMS = []; CLAMS.length = 0; STARS.length = 0; PENS.length = 0;
        const F = narrow
          ? { urn: [DW * 0.8, 880, 0.52], star: [[DW * 0.16, 888, 0.6, 1], [DW * 0.56, 892, 0.56, 3]], urch: [[DW * 0.7, 866, 0.6]], eels: [DW * 0.4, 880, 0.6],
              pen: [[DW * 0.08, 872, 0.42, 0], [DW * 0.93, 868, 0.4, 2]], tube: [[DW * 0.5, 866, 0.34, 0]], head: [] }
          : { urn: [cx(0.62), 814, 0.9], star: [[cx(0.34), 886, 0.9, 1], [cx(0.66), 880, 0.8, 3], [cx(0.95), 888, 0.85, 4], [cx(0.5), 848, 0.6, 2]], urch: [[cx(0.3), 842, 0.8], [cx(0.02), 876, 1]], eels: [cx(0.42), 782, 0.74],
              pen: [[cx(0.08), 846, 0.62, 0], [cx(0.76), 852, 0.5, 1], [cx(0.93), 868, 0.6, 2]], tube: [[cx(0.2), 834, 0.5, 0], [cx(0.86), 826, 0.46, 1]],
              head: [[cx(0.22), 800, 0.5, 'rose', 0], [cx(0.84), 796, 0.5, 'finger', 1]] };
        for (const h of F.head){
          softEllipse(g, h[0] + 6, h[1] + 4, 70 * h[2] * 2, 16 * h[2] * 2, [30, 34, 90], 0.34);
          boulder(B, h[0], h[1] - 14 * h[2] * 2, 56 * h[2] * 2, 30 * h[2] * 2, makeRng(950 + h[0] | 0));
          const pal = KCOL[h[3]][h[4] % KCOL[h[3]].length], c = { k: h[3], x: h[0], y: h[1] - 30 * h[2] * 2, s: h[2], col: Array.isArray(pal) ? pal[0] : pal, tip: Array.isArray(pal) ? pal[1] : undefined, seed: 540 + h[0] | 0 };
          CORALS_FN[c.k](B, c.x, c.y, c.s, c.col, makeRng(c.seed), c.tip); CORALS.push(c);
        }
        for (const u of F.urch) cUrchin(B, u[0], u[1], u[2], R);
        F.star.forEach(s => { cStar(B, s[0], s[1], s[2], [COR.blue, COR.orange, '#B45CA8', '#E8C84A', COR.red][s[3]], R); STARS.push({ x: s[0], y: s[1], s: s[2], kick: 0 }); });
        URN.x = F.urn[0]; URN.y = F.urn[1]; URN.s = F.urn[2]; paintUrn(g);
        // the garden eels' patch (the rig paints each burrow's rim of thrown-up sand itself); a soft shade under the colony
        EELS.x = F.eels[0]; EELS.y = F.eels[1]; EELS.s = F.eels[2];
        softEllipse(g, EELS.x, EELS.y + 4, 96 * EELS.s, 20 * EELS.s, [60, 54, 110], 0.16);
        for (const p of F.pen){ softEllipse(g, p[0] + 3, p[1] + 2, 30 * p[2], 7 * p[2], [40, 34, 90], 0.36); PLANTS.push({ k: 'pen', c: p[3], x: p[0], y: p[1], s: p[2], ph: R() * TAU }); PENS.push({ x: p[0], y: p[1], s: p[2] }); }
        for (const p of F.tube){ softEllipse(g, p[0] + 4, p[1] + 2, 60 * p[2], 10 * p[2], [40, 34, 90], 0.36); PLANTS.push({ k: 'tube', c: p[3], x: p[0], y: p[1], s: p[2], ph: R() * TAU }); }
        VENTS.length = 0; VENTS.push({ x: URN.x + 76 * URN.s, y: URN.y - 40 * URN.s }); for (const c of CORALS) if ((c.k === 'vase' || c.k === 'tube') && c.s > 0.6 && VENTS.length < 5) VENTS.push({ x: c.x, y: c.y - 100 * c.s });
        // no cleaning station, chest or anemone here: their anchors stand well off the stage
        STATION.x = -9999; STATION.y = -9999; SIGN.x = -9999; SIGN.y = -9999; CHEST.x = -9999; CHEST.y = -9999; HORSE.x = -9999; OCTO.x = -9999;
      }
      function paintFloor(B){
        if (isB){ paintFloorB(B); return; }
        const g = B.g, R = makeRng(77), a = LEFT.x1 - 30, b = RIGHT.x0 + 30, cx = u => a + (b - a) * u;
        ANEMS = []; CLAMS.length = 0; STARS.length = 0;
        const F = narrow
          ? { anem: [[DW * 0.3, 874, 0.6, 0]], clam: [[DW * 0.69, 882, 0.56]], chest: [DW * 0.82, 876, 0.56], star: [[DW * 0.14, 888, 0.6, 0], [DW * 0.5, 890, 0.56, 1]], urch: [[DW * 0.72, 870, 0.6]],
              grass: [[DW * 0.06, 870, 0.4], [DW * 0.46, 868, 0.36], [DW * 0.94, 870, 0.4]], head: [] }
          : { anem: [[cx(0.1), 836, 1, 0], [cx(0.88), 814, 0.9, 1]], clam: [[cx(0.3), 860, 0.9], [cx(0.72), 848, 0.8]], chest: [cx(0.53), 802, 0.9],
              star: [[cx(0.2), 878, 0.9, 0], [cx(0.62), 872, 0.8, 1], [cx(0.44), 828, 0.6, 2], [cx(0.93), 886, 0.9, 0]], urch: [[cx(0.36), 808, 0.8], [cx(0.67), 798, 0.7], [cx(0.05), 874, 1]],
              grass: [[cx(0.0), 800, 0.5], [cx(0.2), 826, 0.46], [cx(0.99), 800, 0.5], [cx(0.8), 862, 0.56], [cx(0.4), 782, 0.36], [cx(0.66), 772, 0.4]],
              head: [[cx(0.24), 798, 0.5, 'brain', 4], [cx(0.77), 794, 0.5, 'mush', 0], [cx(0.47), 774, 0.36, 'stag', 1]] };
        for (const h of F.head){                               // a lump of rock out on the sand with one colony on it
          softEllipse(g, h[0] + 6, h[1] + 4, 70 * h[2] * 2, 16 * h[2] * 2, [30, 34, 90], 0.34);
          boulder(B, h[0], h[1] - 14 * h[2] * 2, 56 * h[2] * 2, 30 * h[2] * 2, makeRng(900 + h[0] | 0));
          const pal = KCOL[h[3]][h[4] % KCOL[h[3]].length], c = { k: h[3], x: h[0], y: h[1] - 30 * h[2] * 2, s: h[2], col: Array.isArray(pal) ? pal[0] : pal, tip: Array.isArray(pal) ? pal[1] : undefined, seed: 500 + h[0] | 0 };
          CORALS_FN[c.k](B, c.x, c.y, c.s, c.col, makeRng(c.seed), c.tip); CORALS.push(c);
        }
        for (const u of F.urch) cUrchin(B, u[0], u[1], u[2], R);
        F.star.forEach((s, i) => { cStar(B, s[0], s[1], s[2], [COR.blue, COR.red, COR.orange][s[3]], R); STARS.push({ x: s[0], y: s[1], s: s[2], kick: 0 }); });
        CHEST.x = F.chest[0]; CHEST.y = F.chest[1]; CHEST.s = F.chest[2]; paintChestBody(g);
        for (const c of F.clam){ softEllipse(g, c[0] + 3, c[1] + 3, 58 * c[2], 11 * c[2], [40, 30, 70], 0.4); CLAMS.push({ x: c[0], y: c[1], s: c[2], ph: R() * 6, open: 0.2, want: 0, until: 0 }); }
        for (const an of F.anem){ softEllipse(g, an[0] + 4, an[1] + 2, 84 * an[2], 15 * an[2], [30, 30, 84], 0.42); ANEMS.push({ x: an[0], y: an[1], s: an[2], c: an[3] }); }
        for (const p of F.grass) PLANTS.push({ k: 'grass', c: 0, x: p[0], y: p[1], s: p[2], ph: R() * TAU });
        VENTS.length = 0; VENTS.push({ x: CHEST.x + 30 * CHEST.s, y: CHEST.y - 46 * CHEST.s }); for (const c of CORALS) if ((c.k === 'barrel' || c.k === 'tube') && c.s > 0.7 && VENTS.length < 5) VENTS.push({ x: c.x, y: c.y - 70 * c.s });
        // the anchors
        const st = CORALS.find(c => c.tag === 'station') || CORALS.find(c => c.k === 'table') || CORALS[0], k = narrow ? 0.62 : 1;
        STATION.x = st.x; STATION.y = st.y - 52 * st.s;
        SIGN.w = 150 * k; SIGN.h = 54 * k; SIGN.x = clamp(STATION.x - SIGN.w / 2 - 30 * st.s, 6, DW - SIGN.w - 6); SIGN.y = Math.max(70, STATION.y - 128 * k); SIGN.foot = STATION.y + 6;
        const gr = F.grass[narrow ? 1 : 5];        // the seahorse's blade: clear of every tap target
        HORSE.s = narrow ? 0.62 : 0.85; HORSE.x = gr[0] + 34 * HORSE.s; HORSE.y = gr[1] - 54 * HORSE.s;
        OCTO.s = narrow ? 0.56 : 0.8;
      }
      // ── what moves by itself on the floor: the giant clams (they gape slowly; a
      //    tap opens one wide on its pearl) and the chest's lid
      function drawClams(g, t, dt){
        for (const c of CLAMS){
          if (c.until && t > c.until){ c.want = 0; c.until = 0; }
          const idle = 0.22 + 0.1 * Math.sin(t * 0.5 + c.ph);
          c.open += ((c.want ? 1 : idle) - c.open) * Math.min(1, dt * (c.want ? 5 : 2.2));
          const s = c.s, o = c.open, lift = 30 * o;
          g.save(); g.translate(c.x, c.y); g.scale(s, s);
          const shell = up => { g.beginPath(); g.moveTo(-44, 0); for (let i = 0; i < 5; i++) g.quadraticCurveTo(-44 + (i + 0.5) * 17.6, up * (11 + (i === 2 ? 4 : 0)), -44 + (i + 1) * 17.6, 0); g.bezierCurveTo(42, -up * 32, -42, -up * 32, -44, 0); g.fill(); };
          g.fillStyle = lg(g, 0, 0, 0, 26, [[0, '#E4D6C6'], [1, '#8E7A9E']]); g.save(); g.translate(0, -2); g.scale(1, -0.9); shell(-1); g.restore();          // the lower shell
          if (o > 0.08){                                       // the mantle: a wavy lip of electric blue, dotted; the dark inside; the pearl
            g.fillStyle = '#241A52'; g.beginPath(); g.ellipse(0, -4 - lift * 0.4, 38, 4 + lift * 0.5, 0, 0, TAU); g.fill();
            g.fillStyle = lg(g, -40, 0, 40, 0, [[0, '#2EE0D0'], [0.35, '#3A8CFF'], [0.7, '#7A5CF0'], [1, '#2EC8E8']]);
            g.beginPath(); for (let i = 0; i <= 12; i++){ const x = -38 + i * 6.33, y = -6 + Math.sin(i * 1.6 + t * 1.4) * 1.8; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.lineTo(38, 1); g.lineTo(-38, 1); g.closePath(); g.fill();
            g.fillStyle = 'rgba(200,255,250,0.8)'; for (let i = 0; i < 9; i++){ g.beginPath(); g.arc(-32 + i * 8, -2.4 + (i % 2), 1, 0, TAU); g.fill(); }
            if (o > 0.5){ const k = (o - 0.5) * 2; glow(g, 'white', 0, -10 - lift * 0.3, 20 * k, 0.7 * k); g.fillStyle = rg(g, -3, -13 - lift * 0.3, 1, 9, [[0, '#FFFFFF'], [1, '#E6D8F2']]); g.globalAlpha = k; g.beginPath(); g.arc(0, -10 - lift * 0.3, 7.5, 0, TAU); g.fill(); g.globalAlpha = 1; }
          }
          g.save(); g.translate(0, -6 - lift); g.fillStyle = lg(g, 0, -30, 0, 6, [[0, '#F4EADC'], [0.6, '#D6C2C0'], [1, '#A690B4']]); shell(1);                 // the upper shell, lifting
          g.strokeStyle = 'rgba(120,96,140,0.5)'; g.lineWidth = 1.6; for (let i = 1; i < 5; i++){ g.beginPath(); g.moveTo(-44 + i * 17.6, 0); g.quadraticCurveTo(-30 + i * 12, -14, -16 + i * 6.4, -22); g.stroke(); }
          g.strokeStyle = 'rgba(255,255,250,0.5)'; g.lineWidth = 1.2; for (let i = 0; i < 5; i++){ g.beginPath(); g.moveTo(-38 + i * 17.6, -3); g.quadraticCurveTo(-26 + i * 12.4, -14, -12 + i * 6.4, -21); g.stroke(); }
          g.restore(); g.restore();
        }
      }
      const chest = { open: 0, want: 0, until: 0, taps: 0 };
      function drawChestLid(g, t, dt){
        if (chest.until && t > chest.until){ chest.want = 0; chest.until = 0; }
        chest.open += (chest.want - chest.open) * Math.min(1, dt * 5);
        const s = CHEST.s, o = chest.open;
        g.save(); g.translate(CHEST.x, CHEST.y); g.scale(s, s);
        if (o > 0.05){                                         // gold inside, a glint dancing on it
          g.fillStyle = '#3A2018'; g.beginPath(); g.ellipse(0, -44, 44, 8 * o + 2, 0, 0, TAU); g.fill();
          g.fillStyle = lg(g, 0, -56, 0, -40, [[0, '#FFF2A0'], [1, '#E8A832']]); g.beginPath(); g.ellipse(0, -45, 38, 9 * o, 0, Math.PI, TAU); g.fill();
          glow(g, 'gold', Math.sin(t * 2.3) * 22, -50, 26 * o, 0.8 * o); glow(g, 'white', Math.sin(t * 3.1 + 1) * 16, -52, 10 * o, 0.9 * o);
        }
        g.translate(-48, -44); g.rotate(-o * 1.05);            // the lid swings up on its back edge
        g.fillStyle = lg(g, 0, -30, 0, 0, [[0, '#B07A4A'], [1, '#7A4C30']]); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(4, -34, 92, -34, 96, 0); g.closePath(); g.fill();
        g.fillStyle = lg(g, 0, -30, 0, 0, [[0, '#8C92A6'], [1, '#444860']]);
        for (const x of [0, 42, 86]){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 1, -(x === 42 ? 26 : 13)); g.lineTo(x + 10, -(x === 42 ? 26 : x ? 12 : 18)); g.lineTo(x + 10, 0); g.closePath(); g.fill(); }
        g.restore();
      }

      // ══════════════════════════════════════════════════════════════════════
      // BAKING — everything still is painted once, in STAGES, into this world's
      // own layers: the reef (rock and colonies, lit), its SILHOUETTE (what the
      // other world sees of it), the sand sheet, the floor (the reef's shade, the
      // front of the sand, the floor's things), the night's own light (emissive,
      // half size), where moving light may fall (mask, quarter size), two blurred
      // foreground corners. The still picture itself is composed from these by
      // composeStill (further down) — one opaque layer, shared by both worlds.
      // The first stage is always run at once (both silhouettes are needed for
      // either still); the world we are not in finishes its stages in idle slices.
      // ══════════════════════════════════════════════════════════════════════
      let litL = null, frontA = null, frontB = null;
      const LIT_TOP = 230, FRONT_W = 380, FRONT_H = 250;
      // what the other world sees of this one: the reef's own outline and its plants at
      // rest, in the one tone distance leaves, with a breath of the reef's modelling kept
      // this world's STANDING SHAPE in its own colours: the reef layer and every plant at rest
      // (the silhouette is cut out of exactly this; the tests hold the far reef against it)
      function drawShape(c){
        c.drawImage(me.reefL.cv, 0, 0, DW, DH);
        for (const p of PLANTS){
          const sz = SWAY_SIZE[p.k], b = SWAYB[p.k + p.c];
          if (b){ const f = SWAY_N >> 1; c.drawImage(b.cv, (f % b.cols) * b.cw, Math.floor(f / b.cols) * b.ch, b.cw, b.ch, p.x - b.uw * p.s / 2, p.y - b.uh * p.s + 2 * p.s, b.uw * p.s, b.uh * p.s); }     // its book's middle frame: the plant at rest
          else c.drawImage(swaySrc(p.k, p.c).cv, p.x - sz[0] * p.s / 2, p.y - sz[1] * p.s + 2 * p.s, sz[0] * p.s, sz[1] * p.s);
        }
      }
      me.drawShape = drawShape;
      function bakeSil(){                                      // one plant's sprite per call (the same sprite its sway book is made of); then the silhouette itself: true
        for (const p of PLANTS) if (!SWAYB[p.k + p.c] && !SWAY[p.k + p.c]){ swaySrc(p.k, p.c); return false; }
        const k = LD * 0.5, S0 = makeLayer(DW, DH, k), c = S0.cx, tone = isB ? farTone() : mixc(waterAt(640), [10, 14, 64], 0.66);       // (world a is seen through world b's paler, greener water: its tone is deeper, to stand as clearly)
        drawShape(c);
        c.globalCompositeOperation = 'source-in'; c.fillStyle = lg(c, 0, 220, 0, 860, [[0, rgb(mixc(tone, LIGHT, 0.12))], [1, rgb(tone)]]); c.fillRect(0, 0, DW, DH);
        c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.13; c.drawImage(me.reefL.cv, 0, 0, DW, DH);
        // a reef runs on past the picture's sides; seen small and far its two ends must not be straight cuts — they melt into the blue
        c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; const m = DW * SIL_EDGE();
        const melt = (x0, x1) => lg(c, x0, 0, x1, 0, [[0, 'rgba(0,0,0,1)'], [0.25, 'rgba(0,0,0,0.84)'], [0.5, 'rgba(0,0,0,0.5)'], [0.75, 'rgba(0,0,0,0.16)'], [1, 'rgba(0,0,0,0)']]);
        c.fillStyle = melt(0, m); c.fillRect(-2, 0, m + 2, DH);
        c.fillStyle = melt(DW, DW - m); c.fillRect(DW - m, 0, m + 2, DH);
        c.globalCompositeOperation = 'source-over';
        me.silL = S0;
        return true;
      }
      // the foreground: corals close to the eye, dark against the light and out of focus
      function corner(flip){
        const L0 = makeLayer(FRONT_W, FRONT_H, LD * 0.6), f = L0.cx, R = makeRng((flip ? 91 : 92) + (isB ? 10 : 0)), B = { g: f, e: null, m: null };
        if (flip){ f.translate(FRONT_W, 0); f.scale(-1, 1); }
        f.fillStyle = isB ? '#1E2248' : '#20264E'; f.beginPath(); f.moveTo(-10, FRONT_H + 6); f.lineTo(-10, 150); f.bezierCurveTo(60, 132, 130, 176, 200, 212); f.bezierCurveTo(260, 232, 320, 242, FRONT_W + 6, FRONT_H + 6); f.closePath(); f.fill();
        if (isB){ cElk(B, 80, 180, 1.0, '#C98A5A', R, '#FFE7CF'); cFinger(B, 16, 198, 0.9, '#C9B3EA', R); cRose(B, 196, 236, 0.76, '#5FA8A0', R); cSun(B, 286, 248, 0.7, '#F08A2C', R, '#FFD84A'); }
        else { cStag(B, 84, 178, 1.1, COR.violet, R, COR.rose); cTube(B, 18, 196, 0.9, COR.blue, R); cPlate(B, 190, 232, 0.8, COR.magenta, R); cBubble(B, 280, 246, 0.7, COR.teal, R); }
        f.setTransform(L0.dpr, 0, 0, L0.dpr, 0, 0); f.globalCompositeOperation = 'source-atop';
        f.fillStyle = lg(f, 0, 0, 0, FRONT_H, [[0, 'rgba(10,24,84,0.56)'], [1, 'rgba(6,14,58,0.84)']]); f.fillRect(0, 0, FRONT_W, FRONT_H);
        f.globalCompositeOperation = 'source-over';
        const soft = softCopy(L0.cv, 2.6), out = mkCanvas(L0.cv.width, L0.cv.height); out.getContext('2d').drawImage(soft, 0, 0);
        return { cv: out };
      }
      // the steps. Each does a bounded piece of work and says whether it is finished;
      // NEAR is what being IN this world needs, SIL what being seen from the other does
      const STEPS = {
        reef(until){                                           // the reef under its own light; the night's light and the light mask begin here
          if (!me.painting){ me.painting = true; me.glowL = makeLayer(DW, DH, LD * 0.5); me.maskL = makeLayer(DW, DH, LD * 0.25); me.reefL = makeLayer(DW, DH, LD); me.floorL = null; me.silL = null; RQ = null; }
          if (!paintReef({ g: me.reefL.cx, e: me.glowL.cx, m: me.maskL.cx }, until)) return false;
          lightReef(me.reefL.cx); me.painting = false;
          return true;
        },
        sand(){ bakeSand(); sandL.w = DW; sandL.ld = LD; return true; },
        floor(){                                               // the floor: the reef's shade at its feet, the front of the sand over them, the floor's things
          const F = makeLayer(DW, DH - FLOOR_Y, LD), g = F.cx, B = { g, e: me.glowL.cx, m: me.maskL.cx };
          g.translate(0, -FLOOR_Y);
          sandPath(B.m, sandTop); B.m.fillStyle = 'rgba(255,255,255,0.9)'; B.m.fill();
          for (const M of [LEFT, RIGHT]){ const cx = (Math.max(0, M.x0) + Math.min(DW, M.x1)) / 2, w = (Math.min(DW, M.x1) - Math.max(0, M.x0)) / 2; softEllipse(g, cx, 846, w * 1.08, 30, [16, 30, 90], 0.5); }
          paintSand(B, true);
          for (const M of [LEFT, RIGHT]) for (let x = Math.max(-20, M.x0 + 30); x < Math.min(DW + 20, M.x1 - 20); x += 44) softEllipse(g, x, sandFront(x) + 7, 70, 13, [28, 34, 92], 0.24);
          paintFloor(B);
          me.floorL = F;
          return true;
        },
        glow(){                                                // the glow: the sharp lights over their own soft halo; the caustics' layer
          const G = me.glowL, sharp = mkCanvas(G.cv.width, G.cv.height); sharp.getContext('2d').drawImage(G.cv, 0, 0);
          const g = G.cx; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, G.cv.width, G.cv.height);
          g.globalAlpha = 0.9; g.drawImage(softCopy(sharp, 7), 0, 0); g.globalAlpha = 0.8; g.drawImage(softCopy(sharp, 3), 0, 0); g.globalAlpha = 1; g.drawImage(sharp, 0, 0); g.restore();
          litL = makeLayer(DW, DH - LIT_TOP, LD * 0.5);
          return true;
        },
        corners(){ if (!frontA) frontA = corner(false); else frontB = corner(true); return !!frontB; },      // the foreground corners
        sil(){ return bakeSil(); },                            // the silhouette (after the reef; the floor's own plants join it if the floor is there by then)
      };
      const NEAR = ['reef', 'sand', 'floor', 'glow', 'corners'], SIL = ['reef', 'sil'], done = {};
      me.rebake = () => { for (const k in STEPS) done[k] = false; me.painting = false; RQ = null; frontA = frontB = null; me.silL = null; };
      // make what a list of steps makes, as far as `ms` of work allows (leave it out: all of it, now); true when it is all made
      function make(list, ms){
        const until = ms === undefined ? Infinity : performance.now() + ms;
        for (const k of list){
          while (!done[k]){
            const t = performance.now(); done[k] = STEPS[k](until); stepMs[ID + '.' + k] = (stepMs[ID + '.' + k] || 0) + performance.now() - t;
            if (performance.now() >= until) break;
          }
          if (!done[k] || performance.now() >= until) break;
        }
        return list.every(k => done[k]);
      }
      me.makeNear = ms => make(NEAR, ms); me.makeSil = ms => make(SIL, ms);
      me.nearDone = () => NEAR.every(k => done[k]); me.silDone = () => SIL.every(k => done[k]);
      me.baked = () => me.nearDone() && me.silDone();
      me.rebake();
      me.drawSandBack = (g, a) => { g.save(); sandPath(g, sandTop); g.clip(); g.globalAlpha = a; g.drawImage(sandL.cv, 0, SAND_Y, DW, DH - SAND_Y); g.restore(); };
      // k = how much of them shows (1 except on a journey: they sink away as we leave)
      function drawFront(g, k){
        const s = narrow ? 0.4 : 1, w = FRONT_W * s, h = FRONT_H * s, dy = (1 - k) * h * 0.7;
        if (k < 1) g.globalAlpha = k;
        g.drawImage(frontA.cv, -8 - (1 - k) * 60, DH - h + 6 + dy, w, h); g.drawImage(frontB.cv, DW - w + 8 + (1 - k) * 60, DH - h + 6 + dy, w, h); perf.blits += 2; perf.area += 2 * w * h;
        g.globalAlpha = 1;
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE LIVING LIGHT of one world — caustics that crawl over its reef and its
      // sand (and only there). The sun's rays and the hour's gradient belong to
      // the sea, not to a world: they are with THE FRAME, further down.
      // ══════════════════════════════════════════════════════════════════════
      // moving caustics: the caustic tile scrolled twice into a half-size layer, cut by
      // the mask so the light lands only on the reef's upturned faces and the sand
      let litFrame = 0;
      function updateLit(t){
        const c = litL.cx, k = litL.dpr, tw = 360, th = 360;
        c.setTransform(k, 0, 0, k, 0, -LIT_TOP * k); c.globalCompositeOperation = 'source-over'; c.clearRect(0, LIT_TOP, DW, DH - LIT_TOP);
        for (let p = 0; p < 2; p++){
          const ox = ((t * (p ? -15 : 21)) % tw + tw) % tw, oy = ((t * (p ? 7 : -5)) % th + th) % th;
          c.globalAlpha = p ? 0.6 : 0.9;
          for (let x = -ox; x < DW; x += tw) for (let y = LIT_TOP - oy; y < DH; y += th) c.drawImage(TX.caust, x, y, tw, th);
        }
        c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(me.maskL.cv, 0, 0, DW, DH);
        c.globalCompositeOperation = 'source-over';
      }
      function drawLit(g, t, k){                               // k = how much of this world shows (1 except on a journey)
        if (Q === 0 || L.day < 0.2 || k <= 0.02) return;
        if ((litFrame++ % (Q === 2 ? 2 : 4)) === 0) updateLit(t);
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.2 * clamp01((L.day - 0.2) * 1.5) * k;
        g.drawImage(litL.cv, 0, LIT_TOP, DW, DH - LIT_TOP); g.restore(); perf.blits++; perf.area += DW * (DH - LIT_TOP) * 0.5;
      }

      // ── the swaying things on screen: each sprite painted once, then SWAY_N bent
      //    frames of it (built out of 2-px slices, each pushed over by the square of
      //    its height); a plant is one plain blit of the frame the swell picks
      const SWAY = {}, SWAYB = {}, SWAY_N = 15;
      let swayBudget = 0;                                      // at most one sway book is built per frame
      // a plant's sprite, painted once: its sway book is made of it, and the world's silhouette uses it (whichever comes first paints it)
      function swaySrc(kind, c){
        const key = kind + c; if (SWAY[key]) return SWAY[key];
        const sz = SWAY_SIZE[kind], src = makeLayer(sz[0], sz[1], LD);
        src.cx.translate(sz[0] / 2, sz[1] - 2); paintSway(src.cx, kind, c, makeRng(kind.length * 31 + c * 7 + 5));
        return (SWAY[key] = src);
      }
      function swayBook(kind, c){
        const key = kind + c; if (SWAYB[key]) return SWAYB[key];
        if (swayBudget <= 0) return null;
        swayBudget--;
        const sz = SWAY_SIZE[kind], w = sz[0], h = sz[1], src = swaySrc(kind, c); delete SWAY[key];
        const A = SWAY_AMP[kind], ap = Math.ceil(A * LD), sw = src.cv.width, sh = src.cv.height, cw = sw + ap * 2, ch = sh;
        const cols = Math.max(1, Math.min(SWAY_N, Math.floor(2040 / cw))), rows = Math.ceil(SWAY_N / cols);
        const cv = mkCanvas(cols * cw, rows * ch), g = cv.getContext('2d');
        for (let f = 0; f < SWAY_N; f++){
          const lean = (f / (SWAY_N - 1) * 2 - 1) * ap, ox = (f % cols) * cw + ap, oy = Math.floor(f / cols) * ch;
          for (let y = 0; y < sh; y += 2){ const k = 1 - (y + 1) / sh; g.drawImage(src.cv, 0, y, sw, 2, ox + lean * k * k, oy + y, sw, 2); }
        }
        perf.bakes++;
        return (SWAYB[key] = { cv, cols, cw, ch, uw: w + A * 2, uh: h });
      }
      function drawSway(g, kind, c, x, y, s, cur){             // a plant standing on (x, y): cur = the swell, -1..1
        const b = swayBook(kind, c); if (!b) return;
        const f = Math.round((clamp(cur, -1, 1) * 0.5 + 0.5) * (SWAY_N - 1));
        g.drawImage(b.cv, (f % b.cols) * b.cw, Math.floor(f / b.cols) * b.ch, b.cw, b.ch, x - b.uw * s / 2, y - b.uh * s + 2 * s, b.uw * s, b.uh * s);
        perf.blits++; perf.area += b.uw * b.uh * s * s;
      }
      const current = (t, x, ph) => Math.sin(t * 0.8 + ph) * 0.6 + Math.sin(t * 0.33 + x * 0.004) * 0.4;      // the shared swell, -1..1

      // ══════════════════════════════════════════════════════════════════════
      // FLIPBOOKS — a creature's swimming loop, rendered once into a grid of
      // frames; after that a frame is ONE image blit.
      // ══════════════════════════════════════════════════════════════════════
      // a source = { n, box: [x0, y0, x1, y1] in the creature's own units, paint(g, wt) }
      const BOOKS = {}, BAKE_Q = [];
      function book(key, make, px){                            // px = bake resolution (layer pixels per unit); null until baked
        const b = BOOKS[key];
        if (b) return b.ready ? b : null;
        BOOKS[key] = { ready: false }; BAKE_Q.push({ key, make, px });
        return null;
      }
      function bakeOne(){                                      // one book per frame at most, so a busy boot never hitches
        const job = BAKE_Q.shift(); if (!job) return false;
        const src = job.make(); if (!src){ delete BOOKS[job.key]; return true; }
        const px = Math.max(0.3, Math.min(job.px, 2.2)), x0 = src.box[0], y0 = src.box[1];
        const cw = Math.ceil((src.box[2] - x0) * px) + 2, ch = Math.ceil((src.box[3] - y0) * px) + 2;
        const cols = Math.max(1, Math.min(src.n, Math.floor(2040 / cw))), rows = Math.ceil(src.n / cols);
        const cv = doc.createElement('canvas'); cv.width = cols * cw; cv.height = rows * ch;
        const g = cv.getContext('2d');
        const tmp = src.warp ? mkCanvas(cw, ch) : null, tg = tmp && tmp.getContext('2d');
        for (let k = 0; k < src.n; k++){
          const wt = k / src.n * TAU, ox = (k % cols) * cw, oy = Math.floor(k / cols) * ch;
          if (tmp){                                            // painted straight, then bent: each 2-px column slides up or down a little
            tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, cw, ch); tg.setTransform(px, 0, 0, px, -x0 * px + 1, -y0 * px + 1); tg.save(); src.paint(tg, wt); tg.restore();
            g.setTransform(1, 0, 0, 1, 0, 0);
            for (let sx = 0; sx < cw; sx += 2) g.drawImage(tmp, sx, 0, 2, ch, ox + sx, oy + src.warp(wt, x0 + (sx - 1) / px) * px, 2, ch);
            continue;
          }
          g.setTransform(px, 0, 0, px, ox - x0 * px + 1, oy - y0 * px + 1);
          g.save(); g.beginPath(); g.rect(x0, y0, (cw - 2) / px, (ch - 2) / px); g.clip();                 // a frame never bleeds into its neighbour
          src.paint(g, wt); g.restore();
        }
        Object.assign(BOOKS[job.key], { ready: true, cv, n: src.n, cols, cw, ch, px, x0: x0 - 1 / px, y0: y0 - 1 / px, uw: cw / px, uh: ch / px });
        perf.bakes++;
        return true;
      }
      // blit frame `wt` of a book at (x, y): u = design px per creature unit; fx / fy flip or squash it
      function drawBook(g, b, wt, x, y, u, fx, fy, blend){
        const fk = (((wt / TAU) % 1) + 1) % 1 * b.n, k = Math.floor(fk) % b.n;
        g.setTransform(BT * u * fx, 0, 0, BT * u * (fy === undefined ? 1 : fy), BT * x + BX, BT * y + BY);
        g.drawImage(b.cv, (k % b.cols) * b.cw, Math.floor(k / b.cols) * b.ch, b.cw, b.ch, b.x0, b.y0, b.uw, b.uh);
        perf.blits++; perf.area += b.uw * b.uh * u * u * Math.abs(fx);
        if (blend){                                            // an opaque creature in a slow loop: the next frame fades in over this one
          const f = fk - Math.floor(fk), k2 = (k + 1) % b.n, a0 = g.globalAlpha;
          if (f > 0.04){ g.globalAlpha = a0 * f; g.drawImage(b.cv, (k2 % b.cols) * b.cw, Math.floor(k2 / b.cols) * b.ch, b.cw, b.ch, b.x0, b.y0, b.uw, b.uh); g.globalAlpha = a0; perf.blits++; perf.area += b.uw * b.uh * u * u * Math.abs(fx); }
        }
      }
      // (baseT, the frame's base transform, is with THE FRAME: on a journey it also carries the zoom)

      // ══════════════════════════════════════════════════════════════════════
      // THE REEF FISH — one painter, the species as data (q42). Unit space: the
      // nose at +50, the tail's root at −38, facing +x; bh / bl = the body's
      // half heights above and below its axis. A fish is painted the way the
      // reef is: light from above (a pale sheen on the back, a shaded belly),
      // fins that are membranes with rays in them, an eye with an iris. The
      // loop is baked; the body's S-bend is put in afterwards, strip by strip.
      // ══════════════════════════════════════════════════════════════════════
      const topAt = (sp, x) => x > sp.px ? -sp.bh * Math.sqrt(Math.max(0, 1 - Math.pow((x - sp.px) / (52 - sp.px), 2.4))) : -lerp(sp.bh, sp.pd, smooth((sp.px - x) / (sp.px + 38)));
      const botAt = (sp, x) => x > sp.px ? sp.bl * Math.sqrt(Math.max(0, 1 - Math.pow((x - sp.px) / (52 - sp.px), 2.4))) : lerp(sp.bl, sp.pd, smooth((sp.px - x) / (sp.px + 38)));
      function fishBody(g, sp){
        const bh = sp.bh, bl = sp.bl, px = sp.px, pd = sp.pd, ny = sp.ny;
        g.beginPath(); g.moveTo(50, ny);
        g.bezierCurveTo(sp.hu[0], -bh * sp.hu[1], px + 24, -bh, px, -bh); g.bezierCurveTo(px - 26, -bh, -28, -pd - 4, -38, -pd);
        g.lineTo(-38, pd);
        g.bezierCurveTo(-28, pd + 4, px - 26, bl, px, bl); g.bezierCurveTo(px + 24, bl, sp.hl[0], bl * sp.hl[1], 50, ny);
        g.closePath();
      }
      // the tail fin: part 0 = its whole outline, 1 = the trailing edge alone, 2 = the upper and lower edges alone
      function tailPath(g, T, pd, part){
        const l = T.l, h = T.h, k = T.k;
        const tip = k === 'fan' ? [-l * 0.84, h * 0.82] : k === 'lyre' ? [-l * 1.3, h * 0.96] : k === 'lunate' ? [-l * 1.05, h] : [-l, h];
        const c1 = k === 'fan' ? [-l * 0.45, h * 0.95] : k === 'trunc' ? [-l * 0.5, h * 0.8] : k === 'lunate' ? [-l * 0.4, h * 0.7] : k === 'lyre' ? [-l * 0.5, h * 0.7] : [-l * 0.5, h * 0.55];
        g.beginPath();
        if (part !== 1){ g.moveTo(2, -pd); g.quadraticCurveTo(c1[0], -c1[1], tip[0], -tip[1]); } else g.moveTo(tip[0], -tip[1]);
        if (part !== 2){
          if (k === 'fan') g.quadraticCurveTo(-l * 1.14, 0, tip[0], tip[1]);
          else if (k === 'trunc') g.quadraticCurveTo(-l * 0.88, 0, tip[0], tip[1]);
          else if (k === 'lunate') g.quadraticCurveTo(-l * 0.46, 0, tip[0], tip[1]);
          else { const n = k === 'lyre' ? -l * 0.6 : -l * 0.44; g.quadraticCurveTo(n - l * 0.1, -h * 0.34, n, 0); g.quadraticCurveTo(n - l * 0.1, h * 0.34, tip[0], tip[1]); }
        } else g.moveTo(tip[0], tip[1]);
        if (part !== 1){ g.quadraticCurveTo(c1[0], c1[1], 2, pd); if (!part) g.closePath(); }
      }
      // a fin along the back (up = −1) or the belly (+1): F = { a, b: where its base starts and ends, h: height,
      // tip: how far its rear trails, k: its shape, col, rim, spot }
      function backFin(g, sp, F, up, fl){
        const n = 9, B = [], E = [];
        for (let i = 0; i < n; i++){
          const u = i / (n - 1), x = lerp(F.a, F.b, u), yb = up < 0 ? topAt(sp, x) : botAt(sp, x);
          let p = F.k === 'two' ? (u < 0.46 ? 0.4 + 0.5 * Math.sin(Math.PI * u / 0.46) : 0.4 + 0.6 * Math.sin(Math.PI * (u - 0.46) / 0.54 * 0.85 + 0.1))
                : F.k === 'low' ? smooth(u / 0.16) * (1 - 0.45 * u)
                : F.k === 'rise' ? smooth(u / 0.3) * (0.5 + 0.5 * u)
                : smooth(u / 0.3) * (1 - 0.12 * u);
          if (i === n - 1) p *= F.end === undefined ? 0.5 : F.end;
          B.push([x, yb]); E.push([x - F.tip * u * u + fl * u * 1.4, yb + up * F.h * p]);
        }
        const edge = () => { g.moveTo(E[0][0], E[0][1]); for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(E[i][0], E[i][1], (E[i][0] + E[i + 1][0]) / 2, (E[i][1] + E[i + 1][1]) / 2); g.lineTo(E[n - 1][0], E[n - 1][1]); };
        g.beginPath(); edge(); for (let i = n - 1; i >= 0; i--) g.lineTo(B[i][0], B[i][1] * 0.6); g.closePath();
        const y0 = up < 0 ? -sp.bh - F.h : sp.bl + F.h, y1 = up < 0 ? -sp.bh * 0.5 : sp.bl * 0.5;
        g.fillStyle = lg(g, 0, y0, 0, y1, [[0, rgb(mixc(F.col, '#FFFFFF', 0.28), 0.9)], [0.7, rgb(F.col, 0.97)], [1, rgb(F.col)]]); g.fill();
        if (!sp.tiny){ g.strokeStyle = rgb(mixc(F.col, '#FFFFFF', 0.55), 0.5); g.lineWidth = 0.7; g.beginPath(); for (let i = 1; i < n; i++){ g.moveTo(B[i][0], B[i][1]); g.lineTo(E[i][0], E[i][1]); } g.stroke(); }
        if (F.rim){ g.strokeStyle = F.rim; g.lineWidth = F.rw || 1.6; g.lineJoin = 'round'; g.beginPath(); edge(); g.stroke(); }
        if (F.spot){ const i = Math.round(F.spot[0] * (n - 1)), x = lerp(B[i][0], E[i][0], 0.62), y = lerp(B[i][1], E[i][1], 0.62); g.fillStyle = F.spot[2]; g.beginPath(); g.arc(x, y, F.spot[1], 0, TAU); g.fill(); }
      }
      function paintFish(g, sp, wt, gape){
        const bh = sp.bh, bl = sp.bl, pd = sp.pd, ny = sp.ny, fl = Math.sin(wt * 2), T = sp.tail, tw = 0.6 + 0.4 * Math.pow(Math.cos(wt - 2.4), 2);
        // the tail: it sweeps toward and away from the eye, so it narrows and leans
        g.save(); g.translate(-36, 0); g.rotate(Math.sin(wt - 2.6) * 0.15); g.scale(tw, 1);
        tailPath(g, T, pd, 0); g.fillStyle = lg(g, -T.l, 0, 4, 0, [[0, rgb(mixc(T.col, '#FFFFFF', 0.3), 0.86)], [0.7, rgb(T.col, 0.96)], [1, rgb(T.col)]]); g.fill();
        if (!sp.tiny){ g.strokeStyle = rgb(mixc(T.col, '#FFFFFF', 0.55), 0.5); g.lineWidth = 0.7; g.beginPath(); for (let i = -3; i <= 3; i++){ g.moveTo(0, i * pd * 0.3); g.lineTo(-T.l * 0.86, i / 3 * T.h * 0.78); } g.stroke(); }
        if (T.marg){ g.save(); tailPath(g, T, pd, 0); g.clip(); g.strokeStyle = T.marg; g.lineWidth = T.mw || 7; tailPath(g, T, pd, 2); g.stroke(); g.restore(); }
        if (T.rim){ g.save(); tailPath(g, T, pd, 0); g.clip(); g.strokeStyle = T.rim; g.lineWidth = T.rw || 3.4; tailPath(g, T, pd, 1); g.stroke(); g.restore(); }
        g.restore();
        // the fins behind the body: dorsal, anal, pelvic
        if (sp.dorsal) backFin(g, sp, sp.dorsal, -1, fl);
        if (sp.anal) backFin(g, sp, sp.anal, 1, -fl);
        if (sp.streamer){                                      // the long thread of its dorsal fin, trailing
          g.strokeStyle = sp.streamer; g.lineCap = 'round'; g.lineWidth = 2; g.beginPath(); g.moveTo(2, -bh - 14); g.bezierCurveTo(-8, -bh - 30, -26, -bh - 34 + fl * 2, -42, -bh - 26 + fl * 3); g.stroke();
          g.lineWidth = 1; g.beginPath(); g.moveTo(-41, -bh - 26.5 + fl * 3); g.quadraticCurveTo(-56, -bh - 18 + fl * 5, -64, -bh - 4 + fl * 7); g.stroke();
        }
        if (sp.spike){                                         // the firefish's long first ray, flicking
          g.strokeStyle = sp.spike; g.lineCap = 'round'; g.lineWidth = 1.9; g.beginPath(); g.moveTo(16, -bh + 1); g.quadraticCurveTo(13 + fl * 2, -bh - 14, 5 + fl * 5, -bh - 27); g.stroke();
        }
        { const yb = botAt(sp, 12), c = sp.pelv || (sp.anal ? sp.anal.col : sp.mid);
          g.fillStyle = rgb(c, 0.94); g.beginPath(); g.moveTo(15, yb - 3); g.quadraticCurveTo(9, yb + 11, -3, yb + 13 + fl); g.quadraticCurveTo(3, yb + 3, 4, yb - 3); g.closePath(); g.fill(); }
        // the body: its own colours from back to belly, its markings, then the light
        fishBody(g, sp); g.fillStyle = lg(g, 0, -bh, 0, bl, [[0, sp.back], [0.45, sp.mid], [1, sp.belly]]); g.fill();
        g.save(); fishBody(g, sp); g.clip();
        if (sp.pat) PAT[sp.pat](g, sp);
        if (!sp.tiny){                                         // scales: a faint net of small arcs
          g.strokeStyle = 'rgba(255,255,255,0.11)'; g.lineWidth = 0.7; g.beginPath();
          for (let r0 = 0, y = -bh + 3; y < bl; y += 5.2, r0++) for (let x = 22 - (r0 % 2) * 3; x > -36; x -= 6){ g.moveTo(x + 3.2 * Math.cos(-1), y + 3.2 * Math.sin(-1)); g.arc(x, y, 3.2, -1, 1); }
          g.stroke();
        }
        g.fillStyle = lg(g, 0, -bh, 0, bl, [[0, 'rgba(8,16,70,0.2)'], [0.16, 'rgba(8,16,70,0)'], [0.6, 'rgba(8,16,70,0)'], [1, 'rgba(10,18,84,0.36)']]); g.fillRect(-42, -bh - 2, 96, bh + bl + 4);
        softEllipse(g, 6, -bh * 0.52, 30, Math.max(3, bh * 0.24), [255, 255, 255], sp.sheen === undefined ? 0.42 : sp.sheen);                       // the sun along its back
        softEllipse(g, 34, -bh * 0.34, 9, Math.max(2.4, bh * 0.2), [255, 255, 255], 0.22);
        if (!sp.tiny){ g.strokeStyle = 'rgba(16,16,50,0.22)'; g.lineWidth = 1.1; g.beginPath(); g.arc(18, 0, Math.max(9, bl * 0.72), -1.05, 1.05); g.stroke(); }      // the gill cover
        if (!sp.tiny && !sp.beak && !gape){ g.strokeStyle = 'rgba(30,18,40,0.5)'; g.lineWidth = 1; g.lineCap = 'round'; g.beginPath(); g.moveTo(50, ny + 0.8); g.quadraticCurveTo(46.6, ny + 2.8, 43.4, ny + 1.6); g.stroke(); }
        g.restore();
        fishBody(g, sp); g.strokeStyle = rgb(mixc(sp.back, [10, 10, 40], 0.5), 0.4); g.lineWidth = 0.9; g.stroke();
        // the pectoral fin, fluttering
        g.save(); g.translate(17, bl * 0.2); g.rotate(0.55 + fl * 0.28);
        g.fillStyle = rgb(sp.pect || sp.mid, 0.8); g.beginPath(); g.moveTo(0, -1.4); g.quadraticCurveTo(-11, -8, -21, -1); g.quadraticCurveTo(-22, 5, -13, 7); g.quadraticCurveTo(-5, 6, 0, 2.6); g.closePath(); g.fill();
        if (sp.pectTip){ g.fillStyle = sp.pectTip; g.beginPath(); g.ellipse(-17, 1.6, 4.6, 5, 0, 0, TAU); g.fill(); }
        g.strokeStyle = 'rgba(255,255,255,0.42)'; g.lineWidth = 0.6; g.beginPath(); for (let i = 0; i < 5; i++){ g.moveTo(-1, 0.6); g.lineTo(-19 + i, -3.4 + i * 2.3); } g.stroke();
        g.restore();
        // the mouth (a beak, on the parrotfish), the eye
        if (sp.beak){ g.fillStyle = '#F6F0D2'; g.beginPath(); g.moveTo(50.5, ny); g.quadraticCurveTo(45, ny - 6.5, 40, ny - 2.4); g.lineTo(44.5, ny + 0.6); g.lineTo(40.5, ny + 3.6); g.quadraticCurveTo(45, ny + 7, 50.5, ny); g.fill(); }
        if (gape){ g.fillStyle = '#4A1626'; g.beginPath(); g.ellipse(47.4, ny + 1.6, 2.6 + gape * 2, 1.8 + gape * 3, 0, 0, TAU); g.fill(); }
        const ex = sp.ex, ey = sp.ey, er = sp.er;
        g.fillStyle = 'rgba(16,12,36,0.6)'; g.beginPath(); g.arc(ex, ey, er + 0.8, 0, TAU); g.fill();
        g.fillStyle = rg(g, ex - er * 0.2, ey - er * 0.3, er * 0.2, er, [[0, rgb(mixc(sp.iris, '#FFFFFF', 0.45))], [0.7, sp.iris], [1, rgb(mixc(sp.iris, '#201020', 0.45))]]); g.beginPath(); g.arc(ex, ey, er, 0, TAU); g.fill();
        g.fillStyle = '#0C0A1A'; g.beginPath(); g.arc(ex + er * 0.1, ey, er * 0.58, 0, TAU); g.fill();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(ex + er * 0.36, ey - er * 0.32, er * 0.24, 0, TAU); g.fill();
        g.globalAlpha = 0.5; g.beginPath(); g.arc(ex - er * 0.2, ey + er * 0.34, er * 0.12, 0, TAU); g.fill(); g.globalAlpha = 1;
      }

      // ── the species. len = design px nose to tail root at CS 1; the rest is the
      //    painter's data (see q41). `tiny` fish (the schools) skip the fine detail.
      const K0 = '#16121C';
      const FISH = {
        clown:   { len: 70,  bh: 21, bl: 21, px: 8,  hu: [47, 0.75], hl: [46, 0.7],  back: '#EE6418', mid: '#FF8626', belly: '#FFAE5C', iris: '#C8641E', pat: 'clown', pect: '#FF9434', ex: 35,
                   dorsal: { a: 30, b: -30, h: 11, tip: 4, k: 'two', col: '#FF8626', rim: K0, rw: 2 }, anal: { a: 0, b: -30, h: 10, tip: 4, col: '#FF8626', rim: K0, rw: 2 }, tail: { k: 'fan', l: 24, h: 17, col: '#FF8A2A', rim: K0, rw: 4 } },
        dory:    { len: 104, bh: 27, bl: 25, px: 6,  hu: [45, 0.7],  hl: [44, 0.62], back: '#1C48D8', mid: '#2A66F0', belly: '#4C8AFF', iris: '#2A2A40', pat: 'dory', pect: '#2A66F0', pectTip: '#FFD63A',
                   dorsal: { a: 28, b: -32, h: 9, tip: 3, col: '#2A5CE8', rim: '#10183A' }, anal: { a: 2, b: -32, h: 8, tip: 3, col: '#2A5CE8', rim: '#10183A' }, tail: { k: 'trunc', l: 26, h: 19, col: '#FFD63A', marg: '#10183A' } },
        ytang:   { len: 84,  bh: 33, bl: 31, px: 4,  hu: [38, 0.3],  hl: [38, 0.34], ny: 2, back: '#FFC410', mid: '#FFD92E', belly: '#FFEA70', iris: '#B8862A', pat: 'ytang', sheen: 0.5,
                   dorsal: { a: 26, b: -30, h: 17, tip: 10, col: '#FFD21E', rim: '#E6A810' }, anal: { a: 6, b: -30, h: 15, tip: 10, col: '#FFD21E', rim: '#E6A810' }, tail: { k: 'lunate', l: 22, h: 18, col: '#FFDA36', rim: '#E6A810', rw: 2 } },
        angel:   { len: 118, bh: 34, bl: 32, px: 6,  hu: [46, 0.72], hl: [45, 0.66], back: '#2038B0', mid: '#2A50CC', belly: '#3A66DA', iris: '#201C3A', pat: 'emperor', pect: '#F2C420',
                   dorsal: { a: 30, b: -30, h: 13, tip: 14, k: 'rise', col: '#F2C420', rim: '#EAF6FF', end: 0.7 }, anal: { a: 2, b: -30, h: 13, tip: 12, k: 'rise', col: '#2038B0', rim: '#58C0FF', end: 0.7 }, tail: { k: 'fan', l: 24, h: 18, col: '#F6C61E', rim: '#FFF0A0', rw: 2 } },
        bfly:    { len: 80,  bh: 32, bl: 30, px: 4,  hu: [36, 0.16], hl: [38, 0.3],  ny: 2, back: '#F4F4EC', mid: '#FFFFFF', belly: '#FFFDF2', iris: '#2A2430', pat: 'bfly', pect: '#FFF6D0',
                   dorsal: { a: 26, b: -30, h: 14, tip: 10, col: '#FFD026', rim: K0, rw: 1.2, spot: [0.8, 3.4, K0] }, anal: { a: 6, b: -30, h: 13, tip: 9, col: '#FFD026', rim: K0, rw: 1.2 }, tail: { k: 'fan', l: 20, h: 15, col: '#FFD83A', rim: 'rgba(255,255,255,0.8)', rw: 3 } },
        idol:    { len: 86,  bh: 36, bl: 34, px: 6,  hu: [34, 0.05], hl: [36, 0.2],  ny: 4, back: '#F6F2E4', mid: '#FFFFFF', belly: '#FFFFFF', iris: '#3A2A20', pat: 'idol', pect: '#3A3440', streamer: '#FFFFFF', top: 40, ey: -9,
                   dorsal: { a: 22, b: -30, h: 24, tip: 22, k: 'rise', col: '#F4F0E2', rim: K0, rw: 1.4, end: 0.4 }, anal: { a: 4, b: -30, h: 20, tip: 16, k: 'rise', col: '#2A2630', rim: '#FFFFFF', rw: 1.4, end: 0.4 }, tail: { k: 'trunc', l: 20, h: 15, col: '#1E1A24', rim: '#FFFFFF', rw: 3 } },
        parrot:  { len: 126, bh: 28, bl: 27, px: 12, hu: [50, 0.86], hl: [49, 0.8],  back: '#1AA898', mid: '#34C4AE', belly: '#92E6C8', iris: '#F0A040', pat: 'parrot', pect: '#5AD0E8', beak: 1,
                   dorsal: { a: 30, b: -30, h: 8, tip: 2, k: 'low', col: '#FF8FB8', rim: '#3AA6E6' }, anal: { a: -2, b: -30, h: 7, tip: 2, k: 'low', col: '#FF8FB8', rim: '#3AA6E6' }, tail: { k: 'lyre', l: 26, h: 20, col: '#2EBEAE', marg: '#FF8FB8', mw: 6 } },
        gramma:  { len: 58,  bh: 19, bl: 18, px: 10, hu: [46, 0.7],  hl: [45, 0.66], back: '#8A36DC', mid: '#A452F0', belly: '#B870F6', iris: '#3A2A50', pat: 'gramma', pect: '#C89AF6',
                   dorsal: { a: 28, b: -30, h: 8, tip: 4, k: 'low', col: '#B060F0', spot: [0.12, 2.2, K0] }, anal: { a: 0, b: -30, h: 7, tip: 4, k: 'low', col: '#FFD032' }, tail: { k: 'fan', l: 20, h: 13, col: '#FFD032' } },
        anthias: { len: 46,  bh: 17, bl: 16, px: 10, hu: [46, 0.7],  hl: [45, 0.66], back: '#FF6E2A', mid: '#FF944A', belly: '#FFC47E', iris: '#7A4AD0', pat: 'anthias', pect: '#FFB070', tiny: 1,
                   dorsal: { a: 26, b: -30, h: 9, tip: 4, k: 'low', col: '#FF8A3E', rim: '#C86AF0', rw: 1.2 }, anal: { a: 0, b: -30, h: 7, tip: 4, k: 'low', col: '#FF8A3E', rim: '#C86AF0', rw: 1.2 }, tail: { k: 'lyre', l: 22, h: 16, col: '#FF8436' } },
        chromis: { len: 40,  bh: 17, bl: 16, px: 8,  hu: [46, 0.72], hl: [45, 0.68], back: '#2EBAD2', mid: '#62DCE0', belly: '#BAF6EC', iris: '#2A6A8A', pect: '#8AE8E8', tiny: 1,
                   dorsal: { a: 26, b: -30, h: 7, tip: 3, k: 'low', col: '#4ACCE0' }, anal: { a: 0, b: -30, h: 6, tip: 3, k: 'low', col: '#4ACCE0' }, tail: { k: 'fork', l: 20, h: 14, col: '#56D2E2' } },
        fusil:   { len: 54,  bh: 13, bl: 12, px: 10, hu: [44, 0.6],  hl: [44, 0.56], back: '#2A7EDC', mid: '#62AEF0', belly: '#E6F2FA', iris: '#3A4A6A', pat: 'fusil', pect: '#9CCCF6', tiny: 1, ey: -2,
                   dorsal: { a: 22, b: -30, h: 5, tip: 2, k: 'low', col: '#4A96E6' }, anal: { a: -4, b: -30, h: 4, tip: 2, k: 'low', col: '#BFE0FA' }, tail: { k: 'fork', l: 22, h: 14, col: '#58A6EE', rim: '#18305A', rw: 3 } },
        wrasse:  { len: 62,  bh: 10, bl: 9.5, px: 10, hu: [44, 0.56], hl: [44, 0.5], back: '#7CC8FF', mid: '#EAF6FF', belly: '#FFFFFF', iris: '#3A3A50', pat: 'wrasse', pect: '#CFE8FF', ey: -2, er: 3.4,
                   dorsal: { a: 26, b: -32, h: 4.4, tip: 1, k: 'low', col: '#5AB0FF' }, anal: { a: -6, b: -32, h: 3.6, tip: 1, k: 'low', col: '#BFE0FF' }, tail: { k: 'fan', l: 18, h: 10, col: '#14182C', marg: '#4AA0FF', mw: 3 } },
        // ── world b's fish: the mandarinfish, the clown triggerfish, the powder-blue tang, the foxface, the flame
        //    angelfish, the copperband butterflyfish, the yellow boxfish, the Banggai cardinalfish, the blue
        //    damselfish, the far jacks, the firefish, the coral grouper
        mandarin:{ len: 58,  bh: 19, bl: 18, px: 12, hu: [48, 0.8],  hl: [47, 0.74], back: '#1E7AD8', mid: '#2A9AE0', belly: '#F0A23C', iris: '#E8452A', pat: 'mandarin', pect: '#2AB4E0', pelv: '#F08A2C', er: 5,
                   dorsal: { a: 26, b: -30, h: 16, tip: 8, k: 'two', col: '#F08A2C', rim: '#1E4AC8', rw: 1.6 }, anal: { a: 2, b: -30, h: 12, tip: 6, col: '#2A8AE0', rim: '#F0A23C', rw: 1.4 }, tail: { k: 'fan', l: 24, h: 18, col: '#F08A2C', rim: '#1E4AC8', rw: 3 } },
        trigger: { len: 120, bh: 30, bl: 31, px: 4,  hu: [42, 0.5],  hl: [42, 0.56], ny: 3, back: '#14141E', mid: '#16161F', belly: '#101018', iris: '#E8B43A', pat: 'trigger', pect: '#D8D2A0', ex: 26, ey: -13, er: 4.2, sheen: 0.24,
                   dorsal: { a: 4, b: -32, h: 13, tip: 2, k: 'low', col: '#E8E0A8', rim: '#16161F', rw: 1.4 }, anal: { a: -4, b: -32, h: 12, tip: 2, k: 'low', col: '#E8E0A8', rim: '#16161F', rw: 1.4 }, tail: { k: 'trunc', l: 24, h: 17, col: '#F0D84A', marg: '#14141E', mw: 5, rim: '#14141E', rw: 3 } },
        powder:  { len: 90,  bh: 31, bl: 29, px: 4,  hu: [40, 0.36], hl: [40, 0.4],  ny: 2, back: '#2E86E8', mid: '#48A2F2', belly: '#6ABAF6', iris: '#2A2030', pat: 'powder', pect: '#FFD83A', sheen: 0.5,
                   dorsal: { a: 26, b: -30, h: 14, tip: 8, col: '#FFD42A', rim: '#FFFFFF', rw: 1.2 }, anal: { a: 6, b: -30, h: 12, tip: 8, col: '#F4F8FF', rim: '#1A2A6A', rw: 1.2 }, tail: { k: 'lunate', l: 22, h: 18, col: '#EAF4FF', marg: '#16204A', mw: 4 } },
        foxface: { len: 92,  bh: 27, bl: 26, px: 4,  hu: [36, 0.1],  hl: [38, 0.3],  ny: 4, back: '#F2C418', mid: '#FFD92E', belly: '#FFE66A', iris: '#3A2A20', pat: 'foxface', pect: '#FFE66A', ey: -8,
                   dorsal: { a: 26, b: -30, h: 13, tip: 6, col: '#FFD21E', rim: '#C89A10', rw: 1.2 }, anal: { a: 6, b: -30, h: 11, tip: 6, col: '#FFD21E', rim: '#C89A10', rw: 1.2 }, tail: { k: 'fork', l: 22, h: 16, col: '#FFDA36' } },
        flame:   { len: 64,  bh: 23, bl: 22, px: 6,  hu: [45, 0.7],  hl: [44, 0.64], back: '#E8341E', mid: '#F4541E', belly: '#FA7A22', iris: '#2A1A20', pat: 'flame', pect: '#F47A2A',
                   dorsal: { a: 28, b: -30, h: 10, tip: 8, k: 'rise', col: '#E8341E', rim: '#3A6AF0', rw: 2, end: 0.7 }, anal: { a: 2, b: -30, h: 10, tip: 8, k: 'rise', col: '#E8341E', rim: '#3A6AF0', rw: 2, end: 0.7 }, tail: { k: 'fan', l: 20, h: 15, col: '#F4641E' } },
        copper:  { len: 82,  bh: 31, bl: 29, px: 2,  hu: [30, 0.0],  hl: [34, 0.14], ny: 3, back: '#F2F2EA', mid: '#FFFFFF', belly: '#FFFFFF', iris: '#2A2430', pat: 'copper', pect: '#FFF6E0', ex: 30, ey: -8,
                   dorsal: { a: 24, b: -30, h: 14, tip: 10, col: '#F6EEDC', rim: '#F08A2C', rw: 1.4, spot: [0.76, 4.2, K0] }, anal: { a: 4, b: -30, h: 13, tip: 9, col: '#F6EEDC', rim: '#F08A2C', rw: 1.4 }, tail: { k: 'trunc', l: 18, h: 14, col: '#F4F4F4' } },
        box:     { len: 58,  bh: 24, bl: 23, px: 12, hu: [52, 0.95], hl: [52, 0.92], ny: 4, back: '#F6C818', mid: '#FFDC32', belly: '#FFE96A', iris: '#3A3A30', pat: 'box', pect: '#FFE66A', er: 5.6, ex: 34, ey: -8, bend: 1.6,
                   dorsal: { a: -8, b: -28, h: 8, tip: 3, col: '#FFE050' }, anal: { a: -8, b: -28, h: 7, tip: 3, col: '#FFE050' }, tail: { k: 'fan', l: 18, h: 11, col: '#FFDC32', rim: '#C8A018', rw: 2 } },
        banggai: { len: 46,  bh: 19, bl: 17, px: 10, hu: [46, 0.74], hl: [45, 0.7],  back: '#C8CCD6', mid: '#E6E8EE', belly: '#F6F6F8', iris: '#16161E', pat: 'banggai', pect: '#E6E8EE', tiny: 1, er: 5,
                   dorsal: { a: 22, b: -28, h: 20, tip: 10, k: 'two', col: '#2A2A34', rim: '#FFFFFF', rw: 1 }, anal: { a: 0, b: -28, h: 14, tip: 10, col: '#2A2A34', rim: '#FFFFFF', rw: 1 }, tail: { k: 'fork', l: 26, h: 20, col: '#E0E2EA', marg: '#16161E', mw: 5 } },
        damsel:  { len: 38,  bh: 16, bl: 15, px: 8,  hu: [46, 0.72], hl: [45, 0.68], back: '#1038E0', mid: '#1E5CF6', belly: '#3A86FF', iris: '#101A4A', pat: 'damsel', pect: '#5AA0FF', tiny: 1,
                   dorsal: { a: 26, b: -30, h: 7, tip: 3, k: 'low', col: '#1E50F0' }, anal: { a: 0, b: -30, h: 6, tip: 3, k: 'low', col: '#1E50F0' }, tail: { k: 'fork', l: 20, h: 14, col: '#FFD42A' } },
        jack:    { len: 70,  bh: 17, bl: 15, px: 10, hu: [44, 0.6],  hl: [44, 0.56], back: '#6A8AA6', mid: '#B8CCD8', belly: '#EEF4F6', iris: '#D8B43A', pat: 'jack', pect: '#C8D6E0', tiny: 1, er: 4.6,
                   dorsal: { a: 14, b: -32, h: 8, tip: 4, k: 'low', col: '#5A7A96' }, anal: { a: 0, b: -32, h: 7, tip: 4, k: 'low', col: '#C8D6E0' }, tail: { k: 'fork', l: 26, h: 19, col: '#5A7A96', rim: '#2A3A50', rw: 2 } },
        firefish:{ len: 52,  bh: 10, bl: 9.5, px: 12, hu: [44, 0.6], hl: [44, 0.56], back: '#F6F0DC', mid: '#FFFDF2', belly: '#FFFFFF', iris: '#3A3A60', pat: 'firefish', pect: '#FFF6E0', spike: '#FFF2C0', top: 31, ey: -2, er: 3.6,
                   dorsal: { a: 4, b: -32, h: 7, tip: 2, k: 'low', col: '#F0602A', rim: '#8A1A2A', rw: 1 }, anal: { a: -4, b: -32, h: 6, tip: 2, k: 'low', col: '#F0602A', rim: '#8A1A2A', rw: 1 }, tail: { k: 'fan', l: 18, h: 11, col: '#B4222E', rim: '#5A0E1E', rw: 2 } },
        grouper: { len: 132, bh: 26, bl: 27, px: 12, hu: [50, 0.84], hl: [50, 0.9],  ny: 3, back: '#C8321E', mid: '#E4502A', belly: '#F08A5A', iris: '#C83A2A', pat: 'grouper', pect: '#E8643A', er: 5.2, ey: -9,
                   dorsal: { a: 28, b: -30, h: 10, tip: 4, k: 'two', col: '#C8321E', rim: '#3A8AF0', rw: 1.4 }, anal: { a: -2, b: -30, h: 9, tip: 4, col: '#C8321E', rim: '#3A8AF0', rw: 1.4 }, tail: { k: 'fan', l: 24, h: 18, col: '#D23E22', rim: '#3A8AF0', rw: 2.4 } },
      };
      for (const k in FISH){ const sp = FISH[k]; sp.pd = sp.pd || Math.min(6.5, sp.bh * 0.3); sp.ny = sp.ny || 1; sp.ex = sp.ex || 33; sp.ey = sp.ey === undefined ? -sp.bh * 0.24 : sp.ey; sp.er = sp.er || clamp(3.6 + sp.bh * 0.08, 4, 6.4); sp.bend = sp.bend || 3.2; }
      // the markings, painted inside the body's outline
      const PAT = {
        clown(g, sp){ const h = sp.bh * 1.3, B = [[23, 5.8, 0.12], [-4, 7.4, 0.04], [-31.5, 4.4, 0]];
          g.fillStyle = K0; for (const b of B){ g.beginPath(); g.ellipse(b[0], 0, b[1] + 2, h, b[2], 0, TAU); g.fill(); }
          g.fillStyle = '#FFFDF6'; for (const b of B){ g.beginPath(); g.ellipse(b[0], 0, b[1], h, b[2], 0, TAU); g.fill(); } },
        dory(g, sp){ const h = sp.bh;
          g.fillStyle = '#0E1430'; g.beginPath(); g.moveTo(36, -h * 0.26); g.bezierCurveTo(27, -h * 0.98, -10, -h * 1.06, -40, -sp.pd - 1); g.lineTo(-40, 2.4); g.bezierCurveTo(-24, 3, -18, h * 0.06, -4, h * 0.13);
          g.bezierCurveTo(8, h * 0.2, 20, h * 0.1, 24, -h * 0.12); g.bezierCurveTo(27, -h * 0.3, 31, -h * 0.3, 36, -h * 0.26); g.fill();
          g.fillStyle = lg(g, 0, -h * 0.6, 0, 0, [[0, '#3272F6'], [1, '#2458E0']]); g.beginPath(); g.ellipse(-3, -h * 0.37, 15, h * 0.2, -0.08, 0, TAU); g.fill(); },
        ytang(g, sp){ g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(26, -3); g.quadraticCurveTo(0, -8, -30, -2); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(-32, 0, 5, 1.6, 0, 0, TAU); g.fill(); },
        emperor(g, sp){ const h = sp.bh;
          g.strokeStyle = '#F6CE2A'; g.lineWidth = 2.5; for (let i = -6; i <= 6; i++){ g.beginPath(); g.moveTo(20, i * 5.6 - 2); g.bezierCurveTo(2, i * 6.4 - 5, -20, i * 6.2 - 4, -42, i * 4.2); g.stroke(); }
          g.fillStyle = '#DDECF4'; g.beginPath(); g.ellipse(48, 4, 19, h * 1.2, 0, 0, TAU); g.fill();
          for (const m of [[32, -4, 6.4, 1.2, 0.12], [19.5, 7, 5, 0.6, 0.1]]){ g.fillStyle = '#101A4A'; g.beginPath(); g.ellipse(m[0], m[1], m[2], h * m[3], m[4], 0, TAU); g.fill(); g.strokeStyle = '#3AB6FF'; g.lineWidth = 1.4; g.stroke(); } },
        bfly(g, sp){ const h = sp.bh;
          g.fillStyle = lg(g, 12, 0, -36, 0, [[0, 'rgba(255,212,40,0)'], [0.6, '#FFD428'], [1, '#FFC81E']]); g.fillRect(-42, -h - 2, 60, h * 2 + 4);
          g.strokeStyle = 'rgba(40,40,60,0.36)'; g.lineWidth = 1.1;
          for (let i = 0; i < 6; i++){ g.beginPath(); g.moveTo(22 - i * 7, -h); g.lineTo(34 - i * 7, -2); g.stroke(); }
          for (let i = 0; i < 8; i++){ g.beginPath(); g.moveTo(22 - i * 7, -4); g.lineTo(4 - i * 7, h); g.stroke(); }
          g.fillStyle = K0; g.beginPath(); g.ellipse(33, 0, 4.2, h * 1.2, 0.14, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(26.6, 0, 1.5, h * 1.1, 0.14, 0, TAU); g.fill(); },
        idol(g, sp){ const h = sp.bh;
          g.fillStyle = lg(g, 6, 0, -14, 0, [[0, 'rgba(255,226,110,0)'], [1, '#FFE272']]); g.fillRect(-14, -h - 2, 22, h * 2 + 4);
          g.fillStyle = K0; g.beginPath(); g.ellipse(23, 0, 9.5, h * 1.3, 0.1, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-22, 0, 9, h * 1.3, 0.16, 0, TAU); g.fill();
          g.fillStyle = '#FFD23C'; g.fillRect(-42, -9, 9, 18); g.fillStyle = '#FF8A2A'; g.beginPath(); g.ellipse(43, 0.5, 5.4, 2.6, -0.3, 0, TAU); g.fill(); },
        parrot(g, sp){ const h = sp.bh;
          g.strokeStyle = 'rgba(255,130,180,0.72)'; g.lineWidth = 1.3; for (let r0 = 0; r0 < 6; r0++) for (let c0 = 0; c0 < 9; c0++){ g.beginPath(); g.arc(24 - c0 * 8 - (r0 % 2) * 4, -h + 6 + r0 * 9.4, 5, -1, 1); g.stroke(); }
          g.fillStyle = 'rgba(255,214,90,0.5)'; g.beginPath(); g.ellipse(6, h * 0.56, 26, 7, 0, 0, TAU); g.fill();
          g.strokeStyle = '#FF86B4'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(42, -5); g.quadraticCurveTo(34, -9, 25, -5); g.moveTo(43, 8); g.quadraticCurveTo(35, 11, 27, 8); g.stroke(); },
        gramma(g, sp){ g.fillStyle = lg(g, 12, 0, -22, 0, [[0, 'rgba(255,208,50,0)'], [1, '#FFD032']]); g.fillRect(-42, -sp.bh - 2, 56, sp.bh * 2 + 4); g.strokeStyle = 'rgba(30,20,50,0.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(48, 0); g.lineTo(26, -8); g.stroke(); },
        anthias(g, sp){ g.strokeStyle = '#B45AF0'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(36, -1); g.lineTo(17, 6); g.stroke(); },
        fusil(g, sp){ g.strokeStyle = '#FFD83A'; g.lineWidth = 4; g.beginPath(); g.moveTo(40, -6); g.quadraticCurveTo(0, -9, -40, -3); g.stroke(); g.strokeStyle = 'rgba(210,236,255,0.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(38, -3); g.quadraticCurveTo(0, -5.6, -40, 0); g.stroke(); },
        wrasse(g, sp){ g.fillStyle = '#12162A'; g.beginPath(); g.moveTo(49, -0.6); g.quadraticCurveTo(0, -4.6, -40, -6.4); g.lineTo(-40, 5.4); g.quadraticCurveTo(0, 3, 49, 1.8); g.fill(); },
        // world b
        mandarin(g, sp){ const h = sp.bh; g.lineCap = 'round';                // orange ribbons wandering over the blue, each in a dark edge; a green cheek
          for (let i = -3; i <= 3; i++){ const pts = []; for (let x = 44; x >= -40; x -= 6) pts.push([x, i * h * 0.3 + Math.sin(x * 0.2 + i * 1.7) * 3.4]);
            g.strokeStyle = '#0E2A6A'; g.lineWidth = 4.4; smoothOpen(g, pts); g.stroke(); g.strokeStyle = '#FF9A2E'; g.lineWidth = 2.6; smoothOpen(g, pts); g.stroke(); }
          g.fillStyle = 'rgba(60,200,150,0.5)'; g.beginPath(); g.ellipse(34, -2, 12, h * 0.8, 0, 0, TAU); g.fill(); },
        trigger(g, sp){ const h = sp.bh;
          g.fillStyle = '#FFFFFF'; for (const p of [[20, 14, 8], [4, 20, 9], [-14, 18, 8.4], [-28, 10, 6.4], [10, 6, 6], [-6, 6, 6.6], [-20, 0, 5], [26, 24, 6], [-2, 30, 6]]){ g.beginPath(); g.ellipse(p[0], p[1], p[2], p[2] * 0.86, 0, 0, TAU); g.fill(); }    // the great white spots of its belly
          g.fillStyle = '#E8C83A'; g.beginPath(); g.ellipse(-4, -h * 0.74, 22, h * 0.36, 0.1, 0, TAU); g.fill();                    // the yellow saddle, netted with black
          g.fillStyle = '#14141E'; for (let i = 0; i < 18; i++){ const a = i * 2.4, d = 0.3 + (i % 5) / 6; g.beginPath(); g.arc(-4 + Math.cos(a) * 19 * d, -h * 0.74 + Math.sin(a) * h * 0.28 * d, 1.9, 0, TAU); g.fill(); }
          g.fillStyle = '#F6F2E0'; g.beginPath(); g.ellipse(37, -1, 2.6, h * 0.9, 0.3, 0, TAU); g.fill();                           // the pale band over its snout
          g.fillStyle = '#F0A02A'; g.beginPath(); g.ellipse(49, 3, 7, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#F6E27A'; g.beginPath(); g.ellipse(46, 3, 3, 4.6, 0, 0, TAU); g.fill(); },   // its painted mouth
        powder(g, sp){ const h = sp.bh;
          g.fillStyle = '#14162A'; g.beginPath(); g.ellipse(42, -2, 17, h * 0.9, 0.2, 0, TAU); g.fill();
          g.fillStyle = '#F6FAFF'; g.beginPath(); g.ellipse(36, h * 0.74, 15, h * 0.34, -0.3, 0, TAU); g.fill();
          g.fillStyle = '#FFD42A'; g.fillRect(-42, -8, 9, 16); },
        foxface(g, sp){ const h = sp.bh;
          g.fillStyle = '#FBFBF4'; g.beginPath(); g.ellipse(40, 2, 20, h * 1.2, 0.1, 0, TAU); g.fill();
          g.fillStyle = K0; g.beginPath(); g.moveTo(52, 2); g.quadraticCurveTo(40, -6, 30, -h - 2); g.lineTo(20, -h - 2); g.quadraticCurveTo(32, -8, 44, 6); g.closePath(); g.fill();       // from the snout up through the eye
          g.beginPath(); g.ellipse(24, h * 0.9, 13, h * 0.5, -0.2, 0, TAU); g.fill();                                                          // the dark chest
          g.fillStyle = 'rgba(30,24,20,0.5)'; g.beginPath(); g.ellipse(-14, -h * 0.5, 5, 4, 0, 0, TAU); g.fill(); },
        flame(g, sp){ const h = sp.bh;
          g.fillStyle = 'rgba(255,196,60,0.42)'; g.beginPath(); g.ellipse(2, 0, 26, h * 0.5, 0, 0, TAU); g.fill();
          g.fillStyle = '#16101A'; for (const b of [[18, 2.6, 0.9], [8, 2.4, 1.1], [-2, 2.2, 1.15], [-12, 2, 1.1], [-21, 1.6, 0.9]]){ g.beginPath(); g.ellipse(b[0], -1, b[1], h * b[2] * 0.72, 0.06, 0, TAU); g.fill(); } },
        copper(g, sp){ const h = sp.bh;
          for (const b of [[31, 3, 0.16], [14, 4.4, 0.1], [-6, 5, 0.06], [-24, 4.4, 0.04]]){ g.fillStyle = '#B4541A'; g.beginPath(); g.ellipse(b[0], 0, b[1] + 1.2, h * 1.3, b[2], 0, TAU); g.fill(); g.fillStyle = '#F6922E'; g.beginPath(); g.ellipse(b[0], 0, b[1], h * 1.3, b[2], 0, TAU); g.fill(); }
          g.fillStyle = K0; g.fillRect(-39, -8, 3.4, 16); },
        box(g, sp){ const h = sp.bh; g.fillStyle = K0;
          for (let i = 0; i < 26; i++){ const x = 40 - (i * 37 % 78), y = -h + 5 + (i * 23 % Math.round(h * 2 - 8)); g.beginPath(); g.arc(x, y, 1.9 + (i % 3) * 0.5, 0, TAU); g.fill(); } },
        banggai(g, sp){ const h = sp.bh; g.fillStyle = K0; for (const x of [31, 7, -21]){ g.beginPath(); g.ellipse(x, 0, 3.4, h * 1.3, 0.1, 0, TAU); g.fill(); }
          g.fillStyle = '#FFFFFF'; for (let i = 0; i < 12; i++){ g.beginPath(); g.arc(22 - (i * 29 % 56), -h * 0.6 + (i * 17 % Math.round(h * 1.5)), 1.3, 0, TAU); g.fill(); } },
        damsel(g, sp){ g.fillStyle = lg(g, -18, 0, -40, 0, [[0, 'rgba(255,212,42,0)'], [1, '#FFD42A']]); g.fillRect(-42, -sp.bh - 2, 26, sp.bh * 2 + 4); g.strokeStyle = 'rgba(8,14,60,0.7)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(48, 0); g.lineTo(22, -9); g.stroke(); },
        jack(g, sp){ g.strokeStyle = 'rgba(60,90,120,0.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(22, -3); g.quadraticCurveTo(0, -5, -38, 0); g.stroke(); g.fillStyle = 'rgba(20,30,50,0.7)'; g.beginPath(); g.arc(21, -6, 2, 0, TAU); g.fill(); },
        firefish(g, sp){ g.fillStyle = lg(g, 12, 0, -40, 0, [[0, 'rgba(255,170,60,0)'], [0.4, '#FF9A3A'], [0.72, '#E8452A'], [1, '#8A1A2A']]); g.fillRect(-42, -sp.bh - 2, 56, sp.bh * 2 + 4);
          g.fillStyle = 'rgba(255,226,110,0.6)'; g.beginPath(); g.ellipse(40, -1, 9, sp.bh * 0.7, 0, 0, TAU); g.fill(); },
        grouper(g, sp){ const h = sp.bh;
          for (let i = 0; i < 64; i++){ const x = 44 - (i * 41 % 84), y = -h + 3 + (i * 29 % Math.round(h * 2 - 4)); g.fillStyle = '#16307A'; g.beginPath(); g.arc(x, y, 2.3, 0, TAU); g.fill(); g.fillStyle = '#58C0FF'; g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill(); } },
      };
      const FISH_BOX = sp => [-(44 + sp.tail.l * 1.32), -(sp.bh + (sp.top || sp.dorsal.h + 4) + sp.bend + 3), 58, sp.bl + sp.anal.h + sp.bend + 8];
      // a fish's book: `haze` (0..1) = how much of the water's colour it has taken (the far schools)
      const fishBook = (kind, haze) => book('fish:' + kind + (haze ? ':h' : ''), () => { const sp = FISH[kind], box = FISH_BOX(sp);
        return { n: sp.tiny ? 8 : 10, box, warp: (wt, x) => { const k = clamp01((50 - x) / 96); return Math.sin(wt - k * 2.2) * sp.bend * k * k; },
                 paint: (g, wt) => { paintFish(g, sp, wt, 0); if (haze){ g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgb(waterAt(420), haze); g.fillRect(box[0], box[1], box[2] - box[0], box[3] - box[1]); g.globalCompositeOperation = 'source-over'; } } }; },
        FISH[kind].len / 100 * CS * LD * (haze ? 0.8 : 1.2));
      // a hero rig's book: frames rendered by its own draw (see reef/rigs/ — the cruise look is a pure function of wt)
      function rigBook(rigName, coat, size, extra, frames){
        const R = window[rigName]; if (!R || !R.BOX) return null;
        const box = extra && extra.puff && R.BOX_PUFF ? R.BOX_PUFF : R.BOX;
        return book(rigName + ':' + coat + (extra ? ':' + JSON.stringify(extra) : ''), () => ({ n: frames || R.FRAMES || 10, box,
          paint: (g, wt) => R.draw(g, Object.assign({ x: 0, y: 0, s: 1, dir: 1, wt, pose: 0, coat, tint: 1, lit: [1, 1, 1] }, extra || {}), 0) }), size / (R.LEN || 100) * LD * 1.1);
      }


      // ══════════════════════════════════════════════════════════════════════
      // THE CAST — who lives here, and how they move
      // ══════════════════════════════════════════════════════════════════════
      const ACTORS = [];                                       // everything that swims, sits or scuttles
      const castCap = () => (narrow ? 27 : 52) - (Q === 0 ? 10 : 0);
      const WATER_TOP = 110, WATER_BOT = SAND - 60;
      // a swimmer: steers toward a target inside its zone; the target is retired on
      // arrival, once it has been passed, or after a travel-time-scaled timeout —
      // so nobody can orbit a point it cannot turn tightly enough to reach
      function newTarget(a, t){
        const z = a.zone;
        a.tx = clamp(z.x + rnd(-1, 1) * z.rx, 30, DW - 30); a.ty = clamp(z.y + rnd(-1, 1) * z.ry, WATER_TOP, a.deep || SAND - 24);      // deep: a fish that lives right over the floor
        const d = Math.hypot(a.tx - a.x, a.ty - a.y);
        a.tMax = t + d / Math.max(20, a.speed) * 1.7 + 2.5; a.best = d; a.soft = false;
      }
      function steer(a, t, dt, sp){
        const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy) || 1;
        const goal = Math.max(26, 1.6 * sp / a.turn);
        if (d < goal){ ORBIT.arrived++; a.arrive ? a.arrive(a, t) : newTarget(a, t); }
        else if (d > a.best + 22 && d < 220){ ORBIT.passed++; a.arrive ? a.arrive(a, t) : newTarget(a, t); }
        else if (t > a.tMax){ if (!a.soft) ORBIT.stale++; newTarget(a, t); }
        if (d < a.best) a.best = d;
        const k = Math.min(1, a.turn * dt);
        a.vx += (dx / d * sp - a.vx) * k; a.vy += (dy / d * sp * 0.8 - a.vy) * k;
        a.x += a.vx * dt; a.y += a.vy * dt;
        if (Math.abs(a.vx) > 5) a.dir = a.vx > 0 ? 1 : -1;
        a.face += (a.dir - a.face) * Math.min(1, dt * 7);         // a turn thins the fish through zero
        a.wt += dt * TAU * (0.9 + Math.hypot(a.vx, a.vy) / Math.max(30, a.len) * 1.5);
      }
      function makeFish(kind, x, y, zone, o){
        o = o || {};
        const sp = FISH[kind], len = sp.len * CS * (o.k || 1);
        const a = { type: 'fish', kind, sp, len, u: len / 100, x, y, vx: 0, vy: 0, dir: Math.random() < 0.5 ? 1 : -1, face: 1, wt: Math.random() * TAU,
                    speed: (o.speed || 46) * CS, turn: o.turn || 2.2, zone, layer: o.layer === undefined ? 2 : o.layer, act: null, role: o.role || 'roam',
                    appear: 0, poopAt: rnd(40, 200), haze: o.haze || 0, lead: null, spots: null, cs: null, fy: 1, rot: 0, tx: x, ty: y, tMax: 0, best: 1e9 };
        a.face = a.dir; newTarget(a, 0); return a;
      }
      function makeRig(kind, rigName, size, x, y, o){
        o = o || {};
        const R = window[rigName]; if (!R) return null;
        const coat = o.coat || pick(R.COATS || ['']);
        return { type: 'rig', kind, rigName, R, coat, len: size, u: size / (R.LEN || 100), x, y, vx: 0, vy: 0, dir: o.dir || 1, face: o.dir || 1, wt: Math.random() * TAU,
                 speed: (o.speed || 30) * CS, turn: o.turn || 1.4, zone: o.zone || null, layer: o.layer === undefined ? 2 : o.layer, act: null, role: o.role || kind,
                 appear: 0, fy: 1, rot: 0, extra: o.extra || null, tx: x, ty: y, tMax: 0, best: 1e9, cps: o.cps || 0.5, frames: o.frames || 0, blend: !!o.blend };
      }
      const bookOf = a => a.type === 'fish' ? fishBook(a.kind, a.haze) : rigBook(a.rigName, a.coat, a.len, a.extra, a.frames);

      // ── the residents. Each keeps to its own part of the reef: the clownfish to
      //    their anemones, the tangs over the crests, the angelfish and the grammas
      //    along the reef's faces, a cloud of anthias over the right-hand crest, a
      //    school of chromis weaving behind the sea fans, a far school of fusiliers
      //    already the colour of the water, the wrasse at its station
      const CLEAN_KINDS = ['dory', 'bfly', 'ytang', 'angel', 'parrot', 'gramma', 'idol'];
      let school = null, wrasse = null, octo = null, horse = null, puffer = null;
      // ── world b's residents. The powder-blue tangs keep to the towers' tops, the
      //    flame angels to the reef's faces, the grouper to the shade of the arch; a
      //    clown triggerfish, a pair of foxfaces and a pair of copperbands have the
      //    open water; the boxfish and the mandarinfish stay low; firefish hover over
      //    the sand; a cloud of Banggai cardinals hangs by the arch, a school of blue
      //    damsels weaves round the towers, far jacks pass BEHIND the arch. The rigs
      //    (reef/rigs/painted2.js): a lionfish, the moray in its hole, the garden
      //    eels, a blue-spotted ray on the sand, a cuttlefish, nudibranchs, a hermit crab.
      let lion = null, moray = null, eels = null, ray = null, cuttle = null;
      function buildCastB(){
        ACTORS.length = 0; school = wrasse = octo = horse = puffer = null; lion = moray = eels = ray = cuttle = null;
        const lx0 = Math.max(0, LEFT.x0), lw = LEFT.x1 - lx0, lc = lx0 + lw * 0.5, rx1 = Math.min(DW, RIGHT.x1), rw = rx1 - RIGHT.x0, rc = RIGHT.x0 + rw * 0.5;
        const crestL = leftY(lx0 + lw * 0.2), crestR = rightY(rc);
        const open = { x: DW / 2, y: narrow ? 320 : 400, rx: DW * 0.46, ry: narrow ? 190 : 260 };
        const leftTop = { x: lx0 + lw * 0.36, y: crestL - 40, rx: lw * 0.5, ry: 80 }, rightTop = { x: rc, y: crestR - 60, rx: rw * 0.46, ry: 70 };
        const leftFace = { x: lc, y: (crestL + SAND) / 2 + 40, rx: lw * 0.46, ry: (SAND - crestL) * 0.3 }, rightFace = { x: rc + rw * 0.12, y: (crestR + SAND) / 2 + 30, rx: rw * 0.36, ry: (SAND - crestR) * 0.34 };
        const arch = { x: ARCH.x, y: SAND - ARCH.h * 0.42, rx: ARCH.w * 0.6, ry: ARCH.h * 0.22 }, low = { x: DW / 2, y: SAND - 50, rx: DW * 0.3, ry: 34 };
        const add = a => { if (a && ACTORS.length < castCap()) ACTORS.push(a); return a; };
        const group = (kind, n, x, y, zone, o) => {
          const lead = add(makeFish(kind, x, y, zone, o)); if (!lead) return null;
          const all = [lead];
          for (let i = 1; i < n; i++){ const f = add(makeFish(kind, x - i * 16, y + (i % 3 - 1) * 14, zone, Object.assign({}, o, { speed: o.speed * 1.1, k: (o.k || 1) * (0.84 + Math.random() * 0.26) })));
            if (f){ f.lead = lead; f.slot = { dx: -(14 + i * 12) * (o.k || 1), dy: ((i * 7) % 5 - 2) * 13 * (o.k || 1) }; all.push(f); } }
          return all;
        };
        add(makeFish('trigger', DW * 0.34, 380, open, { speed: 40, turn: 1.6 }));
        const f1 = add(makeFish('foxface', DW * 0.66, 430, open, { speed: 44 })), f2 = add(makeFish('foxface', DW * 0.68, 450, open, { speed: 50, k: 0.9 }));
        if (f1 && f2){ f2.follow = f1; f1.mate = f2; f2.mate = f1; }
        add(makeFish('powder', leftTop.x, leftTop.y, leftTop, { speed: 40 }));
        add(makeFish('flame', leftFace.x, leftFace.y, leftFace, { speed: 30, turn: 3 }));
        add(makeFish('box', DW * 0.5, SAND - 90, { x: DW / 2, y: SAND - 96, rx: DW * 0.34, ry: 50 }, { speed: 20, turn: 3 }));
        add(makeFish('mandarin', DW * 0.44, SAND - 44, low, { speed: 16, turn: 3.4 }));
        if (!narrow){
          add(makeFish('powder', rightTop.x, rightTop.y, rightTop, { speed: 40, k: 0.9 }));
          add(makeFish('grouper', arch.x, arch.y, arch, { speed: 14, turn: 1.3, role: 'lurk' }));
          const c1 = add(makeFish('copper', DW * 0.4, 300, { x: (DW / 2 + lc) / 2, y: 400, rx: DW * 0.3, ry: 190 }, { speed: 40 })), c2 = add(makeFish('copper', DW * 0.38, 320, open, { speed: 46, k: 0.9 }));
          if (c1 && c2) c2.follow = c1;
          add(makeFish('flame', rightFace.x, rightFace.y, rightFace, { speed: 30, turn: 3, k: 0.9 }));
          add(makeFish('mandarin', DW * 0.58, SAND - 40, low, { speed: 16, turn: 3.4, k: 0.86 }));
        }
        for (let i = 0; i < 2; i++){ const z = { x: EELS.x + (narrow ? 60 : 150) * (i ? 1 : -0.4), y: EELS.y - 40 - i * 10, rx: 30, ry: 12 }, f = add(makeFish('firefish', z.x, z.y, z, { speed: 14, turn: 4, role: 'hover', k: i ? 0.9 : 1 })); if (f){ f.deep = DH - 50; newTarget(f, 0); } }
        // the far jacks (they take the water's colour and pass behind the arch), the damsels round the towers, the cardinals by the arch
        group('jack', narrow ? 4 : Q === 2 ? 9 : 6, DW * 0.6, 250, { x: DW / 2, y: narrow ? 300 : 380, rx: DW * 0.56, ry: narrow ? 170 : 210 }, { speed: 58, layer: -1, role: 'school', haze: 0.46, k: 0.72 });
        school = group('damsel', narrow ? 4 : Q === 2 ? 8 : 6, lc, crestL - 30, { x: lc + lw * 0.1, y: crestL + 40, rx: lw * 0.6, ry: 120 }, { speed: 54, layer: 0, role: 'school' });
        for (let i = 0, n = narrow ? 3 : Q === 2 ? 7 : 5; i < n; i++) add(makeFish('banggai', ARCH.x + rnd(-1, 1) * ARCH.w, crestR - rnd(-10, 60), { x: ARCH.x + ARCH.w * 0.2, y: SAND - ARCH.h - (narrow ? 70 : 110), rx: ARCH.w * 1.3, ry: 46 }, { speed: 14, turn: 3, role: 'cloud', k: 0.8 + Math.random() * 0.35 }));
        if (rigsReady && window.LionfishRig){
          lion = add(makeRig('lionfish', 'LionfishRig', 150 * CS, lc + lw * 0.3, (crestL + SAND) / 2, { zone: { x: lx0 + lw * 0.62, y: narrow ? 560 : 540, rx: lw * 0.42, ry: narrow ? 70 : 130 }, speed: 12, turn: 1.1, cps: 0.42, frames: 16, blend: true }));
          if (lion) newTarget(lion, 0);
          moray = add(makeRig('moray', 'MorayRig', (narrow ? 104 : 164), DEN.x, DEN.y, { layer: 1, cps: 0.26, frames: 16, blend: true, dir: -1 }));
          const RAY_Y = 846, mkEels = () => { eels = add(makeRig('eels', 'EelsRig', 150 * EELS.s, EELS.x, EELS.y, { layer: 1, cps: 0.3, frames: 16, blend: true })); };
          if (EELS.y < RAY_Y) mkEels();                        // (what stands further back on the sand is drawn first)
          cuttle = add(makeRig('cuttle', 'CuttleRig', 120 * CS, DW * 0.62, 500, { zone: { x: DW * 0.56, y: narrow ? 440 : 520, rx: DW * 0.24, ry: 130 }, speed: 18, turn: 1.5, cps: 0.7, frames: 16 }));
          if (cuttle){ cuttle.nextFlash = rnd(40, 90); newTarget(cuttle, 0); }
          const c0 = narrow ? 30 : LEFT.x1 + 40, c1 = narrow ? DW - 30 : RIGHT.x0 - 40;
          ray = add(makeRig('ray', 'RayRig', 150 * CS, lerp(c0, c1, 0.3), RAY_Y, { layer: 1, speed: 26, cps: 0.5, frames: 16, blend: true }));
          if (ray){ ray.x0 = c0 + 40; ray.x1 = c1 - 40; ray.pauseUntil = 0; ray.base = RAY_Y; }
          if (EELS.y >= RAY_Y) mkEels();
          const h = add(makeRig('hermit', 'HermitRig', 64 * CS, lerp(c0, c1, 0.7), 882, { layer: 1, speed: 20, cps: 1.1 }));
          if (h){ h.dir = -1; h.pauseUntil = rnd(1, 4); h.x0 = c0; h.x1 = c1; }
          for (let i = 0, n = narrow ? 1 : 2; i < n; i++){ const s = add(makeRig('nudi', 'NudiRig', 58 * CS, lerp(c0, c1, i ? 0.86 : 0.14), 870 + i * 20, { layer: 1, speed: 5, cps: 0.5, frames: 16, blend: true })); if (s){ s.dir = i ? -1 : 1; s.face = s.dir; s.x0 = c0; s.x1 = c1; } }
        }
      }
      function buildCast(){
        if (isB){ buildCastB(); return; }
        ACTORS.length = 0; school = wrasse = octo = horse = puffer = null;
        const lx0 = Math.max(0, LEFT.x0), lw = LEFT.x1 - lx0, lc = lx0 + lw * 0.5, rx1 = Math.min(DW, RIGHT.x1), rw = rx1 - RIGHT.x0, rc = RIGHT.x0 + rw * 0.5;
        const crestL = leftY(lc), crestR = rightY(rc);
        const open = { x: DW / 2, y: narrow ? 320 : 400, rx: DW * 0.46, ry: narrow ? 190 : 260 };
        const leftTop = { x: lc, y: crestL - 70, rx: lw * 0.5, ry: 70 }, rightTop = { x: rc, y: crestR - 60, rx: rw * 0.46, ry: 70 };
        const leftFace = { x: lc, y: (crestL + SAND) / 2, rx: lw * 0.46, ry: (SAND - crestL) * 0.36 }, rightFace = { x: rc, y: (crestR + SAND) / 2 + 30, rx: rw * 0.44, ry: (SAND - crestR) * 0.34 };
        const add = a => { if (a && ACTORS.length < castCap()) ACTORS.push(a); return a; };
        const group = (kind, n, x, y, zone, o) => {             // a leader wanders, the rest hold loose slots behind it (one shared book)
          const lead = add(makeFish(kind, x, y, zone, o)); if (!lead) return null;
          const all = [lead];
          for (let i = 1; i < n; i++){ const f = add(makeFish(kind, x - i * 16, y + (i % 3 - 1) * 14, zone, Object.assign({}, o, { speed: o.speed * 1.1, k: (o.k || 1) * (0.84 + Math.random() * 0.26) })));
            if (f){ f.lead = lead; f.slot = { dx: -(14 + i * 12) * (o.k || 1), dy: ((i * 7) % 5 - 2) * 13 * (o.k || 1) }; all.push(f); } }
          return all;
        };
        // the clownfish keep to their anemones
        ANEMS.forEach((an, i) => { for (let k = 0; k < (i === 0 && !narrow ? 2 : 1); k++){ const z = { x: an.x, y: an.y - 96 * an.s, rx: 70 * an.s, ry: 34 * an.s }; const f = add(makeFish('clown', z.x, z.y, z, { role: 'clown', speed: 30, turn: 3, k: k ? 0.8 : 1 })); if (f){ f.anem = an; f.anemI = i; } } });
        add(makeFish('dory', DW * 0.3, 360, open, { speed: 62 }));
        const b1 = add(makeFish('bfly', DW * 0.7, 420, open, { speed: 44 })), b2 = add(makeFish('bfly', DW * 0.72, 440, open, { speed: 50, k: 0.9 }));
        if (b1 && b2){ b2.follow = b1; b1.mate = b2; b2.mate = b1; }
        add(makeFish('ytang', leftTop.x, leftTop.y, leftTop, { speed: 40 }));
        add(makeFish('gramma', leftFace.x, leftFace.y, leftFace, { speed: 30, turn: 3 }));
        if (!narrow){
          add(makeFish('ytang', rightTop.x, rightTop.y, rightTop, { speed: 40, k: 0.9 }));
          add(makeFish('angel', rightFace.x, rightFace.y, { x: (DW / 2 + rc) / 2, y: 470, rx: DW * 0.3, ry: 200 }, { speed: 38, turn: 1.6 }));
          add(makeFish('parrot', DW * 0.4, 600, { x: DW / 2, y: 610, rx: DW * 0.42, ry: 110 }, { speed: 36, turn: 1.6 }));
          const i1 = add(makeFish('idol', DW * 0.36, 300, { x: (DW / 2 + lc) / 2, y: 380, rx: DW * 0.3, ry: 190 }, { speed: 42 })), i2 = add(makeFish('idol', DW * 0.34, 320, open, { speed: 46, k: 0.9 }));
          if (i1 && i2) i2.follow = i1;
          add(makeFish('gramma', rightFace.x, rightFace.y, rightFace, { speed: 30, turn: 3, k: 0.9 }));
        }
        // the far school (it takes the water's colour: it is a long way off), the chromis behind the fans, the anthias over their crest
        group('fusil', narrow ? 5 : Q === 2 ? 9 : 6, DW * 0.6, 240, { x: DW / 2, y: narrow ? 260 : 270, rx: DW * 0.56, ry: 130 }, { speed: 52, layer: -1, role: 'school', haze: 0.46, k: 0.72 });
        school = group('chromis', narrow ? 5 : Q === 2 ? 8 : 6, lc, crestL - 60, { x: lc + lw * 0.2, y: crestL - 50, rx: lw * 0.62, ry: 96 }, { speed: 54, layer: 0, role: 'school' });
        for (let i = 0, n = narrow ? 4 : Q === 2 ? 7 : 5; i < n; i++) add(makeFish('anthias', rc + rnd(-1, 1) * rw * 0.3, crestR - rnd(20, 90), { x: rc - rw * 0.06, y: crestR - 56, rx: rw * 0.4, ry: 62 }, { speed: 20, turn: 3, role: 'cloud', k: 0.8 + Math.random() * 0.35 }));
        // the cleaner wrasse keeps its station
        wrasse = add(makeFish('wrasse', STATION.x + 30, STATION.y - 46, { x: STATION.x + 20, y: STATION.y - 50, rx: 34, ry: 18 }, { role: 'wrasse', speed: 30, turn: 4 }));
        if (rigsReady){
          octo = add(makeRig('octopus', 'OctopusRig', 124 * OCTO.s, OCTO.x, OCTO.y + 5 * OCTO.s, { layer: 1, cps: 0.24, frames: 16, blend: true }));
          horse = add(makeRig('seahorse', 'SeahorseRig', 96 * HORSE.s, HORSE.x + 4, HORSE.y, { layer: 1, cps: 0.35, frames: 16, blend: true }));
          puffer = add(makeRig('puffer', 'PufferRig', 92 * CS, DW * 0.66, 520, { zone: { x: DW * (narrow ? 0.6 : 0.6), y: narrow ? 420 : 560, rx: DW * 0.2, ry: 120 }, speed: 22, turn: 1.6, cps: 0.9 }));
          if (puffer){ puffer.puff = 0; puffer.puffUntil = 0; puffer.nextPuff = rnd(60, 150); newTarget(puffer, 0); }
          const c0 = narrow ? 30 : LEFT.x1 + 40, c1 = narrow ? DW - 30 : RIGHT.x0 - 40;
          for (let i = 0, n = narrow ? 1 : 2; i < n; i++){ const c = add(makeRig('crab', 'CrabRig', 70 * CS, lerp(c0, c1, (i + 0.5) / n), 868 + i * 16, { layer: 1, speed: 36, cps: 1.2 })); if (c){ c.dir = i ? -1 : 1; c.pauseUntil = rnd(1, 4); c.x0 = c0; c.x1 = c1; } }
          for (let i = 0, n = narrow || Q < 2 ? 2 : 3; i < n; i++){ const j = add(makeRig('jelly', 'JellyRig', (96 + i * 14) * CS, DW * [0.14, 0.88, 0.5][i], 300 + i * 110, { layer: 3, cps: 0.45, frames: 24, extra: { glow: 0.6 } })); if (j){ j.vy = -(12 + i * 3); j.ph = Math.random() * TAU; j.x0 = j.x; } }
        }
      }


      // ── the visitors: a turtle, a pair of dolphins, the friendly shark — each
      //    crosses now and then; and a GIANT (a whale or an orca) high in the far
      //    water, a baked silhouette with a slow tail
      let nextTurtleAt = 20, nextDolphinAt = 45, nextSharkAt = 70, nextGiantAt = 110, giant = null;
      const visiting = kind => ACTORS.some(a => a.kind === kind);
      function spawnVisitor(kind, t, o){
        if (!rigsReady || visiting(kind)) return null;
        o = o || {};
        const dir = o.dir || (Math.random() < 0.5 ? 1 : -1);
        const cfg = { turtle: ['TurtleRig', 190, 40, 0.34, [220, 520]], dolphin: ['DolphinRig', 250, 150, 1.1, [170, 420]], shark: ['SharkRig', 270, 70, 0.7, [260, 560]],
                      manta: ['MantaRig', 330, 46, 0.3, [200, 460]], squid: ['SquidRig', 92, 64, 0.9, [220, 520]] }[kind];        // world b: a manta ray, a squad of reef squid
        if (!cfg || !window[cfg[0]] || (kind === 'manta' || kind === 'squid') !== isB) return null;       // each world has its own visitors
        const out = [];
        for (let i = 0, n = kind === 'dolphin' && !narrow ? 2 : kind === 'squid' ? (narrow ? 3 : 4) : 1; i < n; i++){
          const sq = kind === 'squid', size = cfg[1] * CS * (i ? (sq ? 0.8 + 0.1 * (i % 3) : 0.84) : 1), y = o.y === undefined ? rnd(cfg[4][0], cfg[4][1]) : o.y;
          const a = makeRig(kind, cfg[0], size, dir > 0 ? -size * 0.7 - i * size * (sq ? 1.1 : 0.8) : DW + size * 0.7 + i * size * (sq ? 1.1 : 0.8), y + (sq ? ((i * 37) % 3 - 1) * 34 : i * 46), { dir, speed: cfg[2], cps: cfg[3], role: 'visitor', blend: kind !== 'dolphin' && !sq, frames: kind === 'turtle' || kind === 'manta' ? 16 : 0 });
          if (!a) return null;
          a.base = a.y; a.ph = Math.random() * TAU; a.gone = false; ACTORS.push(a); out.push(a);
        }
        return out;
      }
      function stepVisitor(a, t, dt){
        const sp = a.speed * (a.act && a.act.type === 'dash' ? 2.4 : 1);
        a.x += a.dir * sp * dt; a.face = a.dir;
        a.y = a.base + Math.sin(t * (a.kind === 'dolphin' ? 1.3 : 0.5) + a.ph) * (a.kind === 'dolphin' ? 34 : 16);
        a.vx = a.dir * sp; a.wt += dt * TAU * a.cps * (sp / a.speed);
        if (a.kind === 'shark' && !a.act){                    // the small fish give the shark room
          for (const f of ACTORS) if (f.type === 'fish' && f.role !== 'wrasse' && f.role !== 'clown' && !f.cs && Math.abs(f.x - a.x - a.dir * 80) < 150 && Math.abs(f.y - a.y) < 110 && t > (f.fledAt || 0) + 2){
            f.fledAt = t; f.tx = clamp(f.x + (f.x < a.x ? -1 : 1) * 190, 30, DW - 30); f.ty = clamp(f.y + (f.y < a.y ? -120 : 120), WATER_TOP, SAND - 30); f.tMax = t + 4; f.best = 1e9; f.boost = t + 1.2; f.soft = true; }
        }
        return a.dir > 0 ? a.x > DW + a.len : a.x < -a.len;
      }
      // the giants are painted here (they are far and hazy — a soft silhouette is enough)
      // world b's giants: a whale shark (spotted, its tail a tall blade) and a manta seen from a little below
      function paintGiantB(g, kind, wt){
        const hz = c => rgb(mixc(c, waterAt(210), 0.66)), fl = Math.sin(wt) * 0.2;
        if (kind === 'whaleshark'){
          const back = hz('#3E5A78'), belly = hz('#C8D8E4');
          g.save(); g.translate(-146, -2); g.rotate(fl);          // the tail: a tall crescent
          g.fillStyle = back; g.beginPath(); g.moveTo(14, 0); g.quadraticCurveTo(-26, -20, -58, -78); g.quadraticCurveTo(-34, -10, -44, 46); g.quadraticCurveTo(-18, 12, 14, 0); g.fill(); g.restore();
          g.fillStyle = lg(g, 0, -40, 0, 40, [[0, back], [0.6, back], [0.76, belly], [1, belly]]);                      // a long body, a broad blunt head
          g.beginPath(); g.moveTo(172, 2); g.bezierCurveTo(168, -26, 90, -44, -20, -34); g.bezierCurveTo(-90, -26, -130, -10, -150, -6 + fl * 26); g.lineTo(-150, 6 + fl * 26); g.bezierCurveTo(-100, 14, -30, 36, 70, 34); g.bezierCurveTo(140, 32, 172, 22, 172, 2); g.fill();
          g.fillStyle = back; g.beginPath(); g.moveTo(-10, -36); g.quadraticCurveTo(-26, -74, -46, -76); g.quadraticCurveTo(-40, -52, -54, -32); g.fill();                     // the dorsal fins
          g.beginPath(); g.moveTo(-96, -22); g.quadraticCurveTo(-104, -40, -116, -40); g.quadraticCurveTo(-112, -28, -118, -18); g.fill();
          g.save(); g.translate(84, 26); g.rotate(0.45 + Math.sin(wt + 1) * 0.1); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-24, 34, -74, 50); g.quadraticCurveTo(-40, 14, -26, -6); g.fill(); g.restore();
          g.fillStyle = hz('#EAF2F8'); for (let i = 0; i < 70; i++){ const x = 150 - (i * 53 % 270), y = -30 + (i * 31 % 40) * (1 - Math.abs(x) / 400); g.beginPath(); g.arc(x, y - 2, 2.1, 0, TAU); g.fill(); }      // its spots, in rows
          g.fillStyle = hz('#10182A'); g.beginPath(); g.arc(150, -4, 3, 0, TAU); g.fill();
          g.strokeStyle = 'rgba(20,30,50,0.4)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(171, 6); g.quadraticCurveTo(160, 12, 146, 12); g.stroke();
          for (let i = 0; i < 4; i++){ g.beginPath(); g.moveTo(112 - i * 8, -18); g.quadraticCurveTo(106 - i * 8, 0, 112 - i * 8, 16); g.stroke(); }                           // the gill slits
        } else {
          const back = hz('#2A3A52'), belly = hz('#E6EEF4'), up = -Math.sin(wt) * 40;
          g.fillStyle = belly; g.beginPath(); g.moveTo(120, 0); g.bezierCurveTo(70, -30, -10, -50 + up * 0.4, -70, -74 + up); g.bezierCurveTo(-56, -34, -70, -10, -110, 0);
          g.bezierCurveTo(-70, 10, -56, 28, -70, 60 - up * 0.5); g.bezierCurveTo(-10, 42, 70, 26, 120, 0); g.fill();
          g.fillStyle = back; g.beginPath(); g.moveTo(120, 0); g.bezierCurveTo(70, -30, -10, -50 + up * 0.4, -70, -74 + up); g.bezierCurveTo(-40, -44, -30, -18, 20, -6); g.closePath(); g.fill();      // the far wing shows its back
          g.strokeStyle = back; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-108, 0); g.quadraticCurveTo(-170, 6 + fl * 30, -216, -4 + fl * 60); g.stroke();                           // the whip of its tail
          g.fillStyle = back; g.beginPath(); g.moveTo(120, -6); g.quadraticCurveTo(150, -14, 156, -2); g.quadraticCurveTo(140, -2, 124, 4); g.fill();                                                  // its two horns
          g.beginPath(); g.moveTo(118, 8); g.quadraticCurveTo(146, 14, 150, 24); g.quadraticCurveTo(134, 18, 116, 14); g.fill();
          g.strokeStyle = 'rgba(30,44,70,0.35)'; g.lineWidth = 1.6; for (let i = 0; i < 5; i++){ g.beginPath(); g.moveTo(70 - i * 9, -4); g.lineTo(66 - i * 9, 10); g.stroke(); }
        }
      }
      const GIANT_U = { whale: 2.0, orca: 1.3, whaleshark: 2.1, mantas: 1.3 }, GIANT_SP = { whale: 26, orca: 44, whaleshark: 24, mantas: 34 };
      function paintGiant(g, kind, wt){
        if (kind === 'whaleshark' || kind === 'mantas'){ paintGiantB(g, kind, wt); return; }
        const fl = Math.sin(wt) * 0.22, orca = kind === 'orca';
        const hz = c => rgb(mixc(c, waterAt(210), 0.66)), back = hz(orca ? '#2A3048' : '#5E8AB4'), belly = hz(orca ? '#F4F6FA' : '#9CC0DC');
        g.save(); g.translate(-150, 0); g.rotate(fl);          // the flukes
        g.fillStyle = back; g.beginPath(); g.moveTo(10, 0); g.quadraticCurveTo(-30, -8, -64, -44); g.quadraticCurveTo(-44, -2, -64, 44); g.quadraticCurveTo(-30, 8, 10, 0); g.fill(); g.restore();
        g.fillStyle = lg(g, 0, -46, 0, 46, [[0, back], [0.56, back], [0.7, belly], [1, belly]]);
        g.beginPath(); g.moveTo(170, 6); g.bezierCurveTo(150, -40, 40, -52, -60, -34); g.bezierCurveTo(-110, -22, -140, -10, -152, -6 + fl * 30); g.lineTo(-152, 8 + fl * 30);
        g.bezierCurveTo(-110, 20, -40, 46, 60, 46); g.bezierCurveTo(130, 44, 164, 28, 170, 6); g.fill();
        g.fillStyle = back; g.beginPath();                     // dorsal fin (tall on the orca), the flipper
        if (orca){ g.moveTo(10, -44); g.quadraticCurveTo(-2, -100, -24, -108); g.quadraticCurveTo(-22, -70, -40, -40); }
        else { g.moveTo(-70, -32); g.quadraticCurveTo(-84, -48, -98, -46); g.quadraticCurveTo(-92, -36, -100, -26); }
        g.fill();
        g.save(); g.translate(70, 30); g.rotate(0.5 + Math.sin(wt + 1) * 0.12); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-20, 30, -66, 46); g.quadraticCurveTo(-34, 14, -22, -4); g.fill(); g.restore();
        if (orca){ g.fillStyle = belly; g.beginPath(); g.ellipse(118, -14, 20, 8, -0.2, 0, TAU); g.fill(); }                          // the eye patch
        else { g.strokeStyle = 'rgba(40,70,110,0.3)'; g.lineWidth = 1.6; for (let i = 0; i < 7; i++){ g.beginPath(); g.moveTo(150 - i * 4, 22 + i * 2); g.quadraticCurveTo(70, 36 + i * 1.4, 0, 34 + i); g.stroke(); } }   // throat pleats
        g.fillStyle = hz('#10182A'); g.beginPath(); g.arc(orca ? 134 : 126, orca ? -2 : 4, 3.4, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(20,30,50,0.4)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(168, 10); g.quadraticCurveTo(146, 18, 124, 14); g.stroke();
      }
      const giantBook = kind => book('giant:' + kind, () => ({ n: 8, box: [-222, -116, 178, 84], paint: (g, wt) => paintGiant(g, kind, wt) }), (GIANT_U[kind] || 2) * CS * LD * 0.7);
      function spawnGiant(t, kind, o){
        if (giant || (GIANT_U[kind] && (kind === 'whaleshark' || kind === 'mantas') !== isB)) return null;      // one at a time; each world has its own
        o = o || {};
        if (!GIANT_U[kind]) kind = isB ? (Math.random() < 0.6 ? 'whaleshark' : 'mantas') : (Math.random() < 0.6 ? 'whale' : 'orca');
        const dir = o.dir || (Math.random() < 0.5 ? 1 : -1), u = GIANT_U[kind] * CS;
        giant = { kind, dir, u, x: o.x !== undefined ? o.x : (dir > 0 ? -230 * u : DW + 230 * u), y: o.y === undefined ? rnd(150, 250) : o.y, wt: 0, sp: GIANT_SP[kind] * CS };
        return giant;
      }
      function drawGiant(g, t, dt){
        if (!giant) return;
        const b = giantBook(giant.kind);
        giant.x += giant.dir * giant.sp * dt; giant.wt += dt * TAU * 0.16;
        if (giant.dir > 0 ? giant.x > DW + 240 * giant.u : giant.x < -240 * giant.u){ giant = null; return; }
        if (!b) return;
        drawBook(g, b, giant.wt, giant.x, giant.y + Math.sin(t * 0.3) * 8, giant.u, giant.dir, 1, true);   // painted hazed: far away, the water takes most of its colour
        baseT(g);
      }

      // ── drawing an actor: its book frame (one blit), or — only in the middle
      //    of a trick — the live drawing
      function drawActor(g, a, t){
        if (a.act && a.act.live){                              // live: the rig's pose, or a posing fish with its mouth open
          g.save(); g.translate(a.x, a.y); if (a.rot) g.rotate(a.rot);
          if (a.type === 'rig') a.R.draw(g, Object.assign({ x: 0, y: 0, s: a.u, dir: a.face < 0 ? -1 : 1, wt: a.wt, pose: a.act.pose || 0, coat: a.coat, tint: 1, lit: [1, 1, 1] }, a.extra || {}, a.act.extra || {}), t);
          else { g.scale(a.u * (a.face < 0 ? -1 : 1), a.u * a.fy); paintFish(g, a.sp, a.wt, a.act.gape || 0); }
          g.restore(); perf.live++;
          return;
        }
        const b = bookOf(a); if (!b) return;
        if (a.appear < 1){ a.appear = Math.min(1, a.appear + 0.05); g.globalAlpha = a.appear; }
        if (a.rot){ g.save(); g.translate(a.x, a.y); g.rotate(a.rot); const k = Math.floor((((a.wt / TAU) % 1) + 1) % 1 * b.n) % b.n; g.scale(a.u * a.face, a.u * a.fy);
          g.drawImage(b.cv, (k % b.cols) * b.cw, Math.floor(k / b.cols) * b.ch, b.cw, b.ch, b.x0, b.y0, b.uw, b.uh); g.restore(); perf.blits++; }
        else { drawBook(g, b, a.wt, a.x, a.y, a.u, Math.abs(a.face) < 0.08 ? (a.face < 0 ? -0.08 : 0.08) : a.face, a.fy, a.blend && a.appear >= 1); baseT(g); }
        if (a.appear < 1) g.globalAlpha = 1;
        if (a.spots) drawSpots(g, a);
      }


      // ── bubbles and small particles: capped pools, each drawn as one batched path
      const BUB = [], FXP = [];
      const bubCap = () => Q === 2 ? 60 : Q === 1 ? 36 : 18;
      function bubbles(x, y, n, spread){
        for (let i = 0; i < n; i++){ if (BUB.length >= bubCap()) BUB.shift(); BUB.push({ x: x + rnd(-1, 1) * (spread || 10), y: y + rnd(-6, 6), r: rnd(2, 6.5), vy: rnd(40, 90), ph: Math.random() * TAU, t0: NOW, life: rnd(2, 4.5) }); }
      }
      function fxp(kind, x, y, o){
        if (FXP.length >= (Q === 0 ? 40 : 90)) FXP.shift();
        o = o || {};
        FXP.push({ kind, x, y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, t0: NOW, life: o.life || 1.4, c: o.c || '#FFFFFF', s: o.s || 1, own: o.own || null });
      }
      function drawBubbles(g, t, dt){
        if (BUB.length){
          g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath();
          for (let i = BUB.length - 1; i >= 0; i--){
            const b = BUB[i]; b.y -= b.vy * dt; const k = (t - b.t0) / b.life;
            if (k >= 1 || b.y < 6){ BUB.splice(i, 1); continue; }
            const x = b.x + Math.sin(t * 2.4 + b.ph) * 5; g.moveTo(x + b.r, b.y); g.arc(x, b.y, b.r, 0, TAU);
          }
          g.fill(); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1; g.stroke();
          g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath();
          for (const b of BUB){ const x = b.x + Math.sin(t * 2.4 + b.ph) * 5 - b.r * 0.35; g.rect(x, b.y - b.r * 0.45, b.r * 0.34, b.r * 0.34); }
          g.fill();
        }
        for (let i = FXP.length - 1; i >= 0; i--){
          const p = FXP[i], age = t - p.t0, k = age / p.life;
          if (k >= 1){ FXP.splice(i, 1); continue; }
          if (p.own && age < 1.1){ p.x = p.own.x - p.own.face * p.own.len * 0.42; p.y = p.own.y + 4; }                 // the poop strand trails its owner, then lets go
          else { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
          const a = k < 0.12 ? k / 0.12 : 1 - smooth((k - 0.12) / 0.88);
          g.globalAlpha = a; g.fillStyle = p.c;
          if (p.kind === 'heart'){ const r = 6.5 * p.s; g.beginPath(); g.moveTo(p.x, p.y + r * 0.9); g.bezierCurveTo(p.x - r * 1.5, p.y - r * 0.2, p.x - r * 0.7, p.y - r * 1.3, p.x, p.y - r * 0.45); g.bezierCurveTo(p.x + r * 0.7, p.y - r * 1.3, p.x + r * 1.5, p.y - r * 0.2, p.x, p.y + r * 0.9); g.fill(); }
          else if (p.kind === 'poop'){ g.beginPath(); g.roundRect(p.x - 6 * p.s, p.y, 12 * p.s, 3 * p.s, 1.5); g.fill(); }
          else if (p.kind === 'ink'){ g.globalAlpha = a * 0.7; g.beginPath(); g.arc(p.x, p.y, 12 * p.s * (0.6 + k * 1.6), 0, TAU); g.fill(); }
          else { g.beginPath(); g.arc(p.x, p.y, 2.6 * p.s, 0, TAU); g.fill(); }
        }
        g.globalAlpha = 1; perf.fx = FXP.length + BUB.length;
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE CLEANING STATION — the wrasse's coral head on the left shelf. Now
      // and then a fish turns spotty, comes over, hangs head-up with its mouth
      // open, and the wrasse picks the spots off one by one; the neon sign on
      // its post lights while a client is being cleaned.
      // ══════════════════════════════════════════════════════════════════════
      const station = { client: null, served: 0, taps: 0, nibbling: false, spot: null, nibbleAt: 0, nextAt: 22, sign: { lit: 0, on: false, t0: 0 } };
      const posePoint = () => ({ x: Math.min(DW - 40, STATION.x + 96 * CS), y: STATION.y - 84 * CS });
      function soil(f, hurry){                                 // a fish turns spotty; it wanders a little, then goes to be cleaned
        if (isB || !f || f.spots || station.client) return false;
        f.spots = []; const n = 5 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) f.spots.push({ ux: rnd(-26, 26), uy: rnd(-0.6, 0.6) * f.sp.bh, r: rnd(2.4, 3.6), k: 1 });
        station.client = f; f.cs = hurry ? 'going' : 'roaming'; f.csAt = NOW + (hurry ? 0 : rnd(3, 7)); f.hurry = !!hurry;
        return true;
      }
      function drawSpots(g, a){
        g.fillStyle = 'rgba(70,40,60,0.85)'; g.beginPath();
        const c = Math.cos(a.rot || 0), s = Math.sin(a.rot || 0), f = a.face < 0 ? -1 : 1;
        for (const p of a.spots){ if (p.k <= 0.02) continue; const lx = p.ux * a.u * f, ly = p.uy * a.u, x = a.x + lx * c - ly * s, y = a.y + lx * s + ly * c; g.moveTo(x + p.r * p.k, y); g.arc(x, y, p.r * p.k * Math.max(0.7, a.u), 0, TAU); }
        g.fill();
      }
      function stepStation(t, dt){
        if (isB) return;                                       // world b has no cleaning station
        const st = station, f = st.client, sg = st.sign;
        if (autoCast && !f && t > st.nextAt){ st.nextAt = t + rnd(28, 55); soil(pick(ACTORS.filter(a => a.type === 'fish' && CLEAN_KINDS.indexOf(a.kind) >= 0 && !a.act)), false); }
        if (f){
          const P = posePoint();
          if (f.cs === 'roaming' && t > f.csAt) f.cs = 'going';
          if (f.cs === 'going'){ f.tx = P.x; f.ty = P.y; f.tMax = t + 9; f.best = 1e9;
            if (Math.hypot(f.x - P.x, f.y - P.y) < 30){ f.cs = 'posing'; f.csAt = t; f.vx = f.vy = 0; f.act = { type: 'clean', live: true, gape: 1, t0: t, dur: 1e9 }; sg.on = true; sg.t0 = t; st.nibbleAt = t + 0.9; } }
          else if (f.cs === 'posing'){                         // head up, mouth open; the wrasse works from spot to spot
            f.x += (P.x - f.x) * Math.min(1, dt * 4); f.y += (P.y + Math.sin(t * 1.6) * 3 - f.y) * Math.min(1, dt * 4);
            f.rot += (-1.2 * (f.face < 0 ? -1 : 1) - f.rot) * Math.min(1, dt * 4); f.wt += dt * 4;
            const left = f.spots.filter(p => p.k > 0.02);
            if (!left.length){ f.cs = 'leaving'; f.csAt = t; f.act = null; f.spots = null; st.nibbling = false; st.spot = null; st.served++; sg.on = false; sg.t0 = t;
              fxp('heart', f.x, f.y - 30, { vy: -40, life: 1.6, c: '#FF7FA8', s: 1.3 }); bubbles(f.x, f.y, 4, 14); newTarget(f, t); }
            else if (t > st.nibbleAt){
              if (!st.spot || st.spot.k <= 0.02){ st.spot = left[0]; st.nibbling = true; }
              st.spot.k -= dt / 0.75;
              if (Math.random() < dt * 9){ const w = wrasse || f; fxp('crumb', w.x + w.face * 20, w.y, { vx: rnd(-14, 14), vy: rnd(10, 40), g: 30, life: 1.1, c: '#6A4660', s: 0.7 }); }
            }
          } else if (f.cs === 'leaving'){ f.rot += (0 - f.rot) * Math.min(1, dt * 5); if (t > f.csAt + 0.8){ f.rot = 0; f.cs = null; st.client = null; } }
        }
        // the neon sign: a flicker as it comes on, steady (with a wink) while the wrasse works, a flicker off
        const age = t - sg.t0;
        if (sg.on) sg.lit = age < 0.75 ? ((age * 13 % 1) < 0.55 ? 0.3 + age : 0.05) : 1;
        else sg.lit = sg.lit > 0 && age < 0.4 ? ((age * 15 % 1) < 0.5 ? 0.5 : 0) : 0;
        // the wrasse: to the spot it is working on, else its little dance over the coral head
        if (wrasse){
          if (f && f.cs === 'posing' && st.spot && st.spot.k > 0.02){
            const c = Math.cos(f.rot), s = Math.sin(f.rot), fs = f.face < 0 ? -1 : 1, lx = st.spot.ux * f.u * fs, ly = st.spot.uy * f.u;
            wrasse.tx = f.x + lx * c - ly * s - wrasse.len * 0.42 * (wrasse.x < f.x ? 1 : -1); wrasse.ty = f.y + lx * s + ly * c; wrasse.tMax = t + 5; wrasse.best = 1e9; wrasse.busy = true;
          } else if (wrasse.busy){ wrasse.busy = false; newTarget(wrasse, t); }
        }
      }
      // the sign itself (drawn after the hour's gradient: it is a light)
      function drawSign(g, t){
        const sg = station.sign, x = SIGN.x, y = SIGN.y, w = SIGN.w, h = SIGN.h, lit = sg.lit, wink = station.nibbling ? 0.75 + 0.25 * Math.sin(t * 9) : 1;
        g.fillStyle = '#5A4A6E'; g.fillRect(x + w / 2 - 3, y + h, 6, SIGN.foot - y - h);                           // the post
        g.fillStyle = 'rgba(30,26,60,0.88)'; g.beginPath(); g.roundRect(x, y, w, h, 12); g.fill();
        g.strokeStyle = lit > 0.05 ? 'rgba(255,120,200,' + (0.9 * lit) + ')' : 'rgba(150,130,180,0.5)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, h - 8, 9); g.stroke();
        if (lit > 0.05) glow(g, 'pink', x + w / 2, y + h / 2, w * 0.72, 0.4 * lit * wink);
        g.font = '700 ' + Math.round(h * 0.42) + 'px "Varela Round","Rubik","Arial",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = lit > 0.05 ? 'rgba(150,250,255,' + Math.min(1, lit * wink + 0.1) + ')' : 'rgba(120,130,170,0.55)';
        g.fillText('תחנת ניקוי', x + w / 2, y + h / 2 + 1);
        if (lit > 0.6) for (let i = 0; i < 3; i++){ const k = (t * 1.6 + i / 3) % 1; g.globalAlpha = (1 - k) * lit; g.strokeStyle = '#96FAFF'; g.lineWidth = 2; g.beginPath(); g.arc(x + w - 14 + i * 2, y - 6 - k * 22, 3 + i, 0, TAU); g.stroke(); }
        g.globalAlpha = 1;
      }


      // ── the tricks. A fish: a dash in a stream of bubbles, a barrel roll, hearts
      //    for the butterflyfish pair. A hero rig: its own pose, drawn live (the
      //    octopus also changes its colour and puffs ink; the dolphin does a flip;
      //    the pufferfish balloons).
      function startTrick(a, t, type){
        if (!a || a.act || a.cs) return false;
        if (a.type === 'fish'){
          type = type || (a.mate ? 'hearts' : Math.random() < 0.5 ? 'dash' : 'roll');
          if (type === 'hearts' && !a.mate) type = 'dash';
          a.act = { type, t0: t, dur: type === 'dash' ? 1.2 : type === 'roll' ? 0.8 : 1.6, last: 0 };
          if (type === 'dash'){ newTarget(a, t); a.boost = t + 1.2; }
          bubbles(a.x, a.y, 4, 12);
          return true;
        }
        const R = a.R;
        if (a.kind === 'puffer'){ a.act = { type: 'puff', live: true, t0: t, dur: 4.2, extra: { puff: 0 }, pose: 0 }; bubbles(a.x, a.y, 5, 16); return true; }
        a.act = { type: 'pose', live: true, t0: t, dur: R.ACT_SECONDS || 2, pose: 0, flip: (a.kind === 'dolphin' || a.kind === 'manta') && Math.random() < 0.6 };
        if (a.kind === 'cuttle' || a.kind === 'squid'){        // world b: the cuttlefish flashes through its colours and leaves a puff of ink; so does a squid
          if (a.kind === 'cuttle'){ const C = R.COATS || [a.coat]; a.nextCoat = C[(Math.max(0, C.indexOf(a.coat)) + 1) % C.length]; }
          for (let i = 0; i < 6; i++) fxp('ink', a.x - a.face * 40 * a.u, a.y, { vx: -a.face * rnd(20, 60), vy: rnd(-30, 20), life: rnd(1.3, 2.2), c: '#2E2648', s: rnd(0.7, 1.3) * Math.max(0.6, a.u) });
        } else if (a.kind === 'ray'){                          // the ray shakes itself out of the sand
          for (let i = 0; i < 9; i++) fxp('crumb', a.x + rnd(-50, 50) * a.u, a.y + 8, { vx: rnd(-40, 40), vy: rnd(-50, -14), g: 70, life: rnd(0.8, 1.5), c: '#EDE6D8', s: rnd(0.8, 1.6) });
        } else if (a.kind === 'nudi') fxp('heart', a.x, a.y - a.len * 0.6, { vy: -30, life: 1.6, c: '#FF7FA8', s: 1.1 });
        if (a.kind === 'octopus'){                             // a new colour, and a puff of ink
          const C = R.COATS || [a.coat]; a.coat = C[(Math.max(0, C.indexOf(a.coat)) + 1 + Math.floor(Math.random() * Math.max(1, C.length - 1))) % C.length];
          for (let i = 0; i < 7; i++) fxp('ink', a.x - a.face * 30 * a.u, a.y - 44 * a.u, { vx: -a.face * rnd(20, 70), vy: rnd(-40, 10), life: rnd(1.4, 2.4), c: '#3A2E5E', s: rnd(0.8, 1.5) });
        } else if (a.kind === 'seahorse' || a.kind === 'turtle') fxp('heart', a.x, a.y - a.len * 0.5, { vy: -34, life: 1.6, c: '#FF7FA8', s: 1.2 });
        bubbles(a.x + a.face * a.len * 0.3, a.y, a.kind === 'crab' ? 2 : 5, 14);
        return true;
      }
      function stepTrick(a, t, dt){
        const A = a.act; if (!A || A.type === 'clean') return;
        const p = (t - A.t0) / A.dur;
        if (p >= 1){ a.act = null; a.fy = 1; if (A.flip || A.type === 'roll') a.rot = 0; if (a.nextCoat){ a.coat = a.nextCoat; a.nextCoat = null; } return; }
        if (A.type === 'roll') a.fy = Math.cos(p * TAU);                               // over on its back and round again
        else if (A.type === 'dash'){ if (t - A.last > 0.09){ A.last = t; bubbles(a.x - a.face * a.len * 0.4, a.y, 1, 6); } }
        else if (A.type === 'hearts'){ if (t - A.last > 0.22){ A.last = t; const m = a.mate || a; fxp('heart', (a.x + m.x) / 2 + rnd(-14, 14), Math.min(a.y, m.y) - 16, { vx: rnd(-10, 10), vy: rnd(-56, -34), life: 1.5, c: pick(['#FF7FA8', '#FF9CC0', '#FFB8D4']), s: rnd(0.9, 1.5) }); } }
        else if (A.type === 'puff'){ A.extra.puff = p < 0.12 ? smooth(p / 0.12) : p > 0.86 ? 1 - smooth((p - 0.86) / 0.14) : 1; }
        else if (A.type === 'pose'){ A.pose = p; if (A.flip) a.rot = -a.face * smooth(clamp01((p - 0.1) / 0.6)) * TAU; }
      }
      // the poop gag: every fish goes once in a while — a strand trails, lets go, sinks, fades
      let poops = 0;
      function poop(a, t){ poops++; fxp('poop', a.x, a.y, { own: a, vy: 8, g: 22, life: 4.5, c: '#7A5A3C', s: Math.max(0.6, a.u) }); a.poopAt = t + rnd(150, 260); }

      function stepCast(t, dt){
        const P = posePoint();
        for (let i = ACTORS.length - 1; i >= 0; i--){
          const a = ACTORS[i];
          if (a.type === 'fish'){
            if (a.cs === 'posing'){ /* the station holds it */ }
            else if (a.slot && a.lead){                       // a schooling fish holds its slot behind the leader
              const ld = a.lead, gx = ld.x + a.slot.dx * ld.dir, gy = ld.y + a.slot.dy + Math.sin(t * 1.3 + i) * 5, k = Math.min(1, dt * 3.2);
              a.vx += ((gx - a.x) * 2.4 - a.vx) * k; a.vy += ((gy - a.y) * 2.4 - a.vy) * k; a.x += a.vx * dt; a.y += a.vy * dt;
              if (Math.abs(a.vx) > 8) a.dir = a.vx > 0 ? 1 : -1; a.face += (a.dir - a.face) * Math.min(1, dt * 7); a.wt += dt * TAU * (1.2 + Math.abs(a.vx) / 60);
            } else {
              if (a.follow && !a.cs && !(a.fledAt && t < a.fledAt + 2)){ const m = a.follow; a.tx = m.x - m.dir * 46 * CS; a.ty = m.y + 18 * CS; a.tMax = t + 9; a.best = 1e9; }
              if (a.role === 'clown' && !a.act){              // now and then it ducks into the tentacles
                if (!a.hideAt) a.hideAt = t + rnd(5, 14);
                if (t > a.hideAt){ a.hiding = t + 2.2; a.hideAt = t + rnd(8, 18); }
                if (a.hiding && t < a.hiding){ a.tx = a.anem.x + (a.x < a.anem.x ? -14 : 14); a.ty = a.anem.y - 44 * a.anem.s; a.tMax = t + 4; a.best = 1e9; a.soft = true; } else a.hiding = 0;
              }
              let sp = a.speed * ((a.boost && t < a.boost) || (a.cs === 'going' && a.hurry) ? 2.6 : 1) * (a.cs === 'going' ? 1.3 : 1);
              if (a.role === 'wrasse' && !a.busy) a.y += Math.sin(t * 6) * 9 * dt;     // its little dance
              steer(a, t, dt, sp);
            }
            if (autoCast && !a.act && !a.cs && t > a.poopAt && a.x > 40 && a.x < DW - 40) poop(a, t);
          } else if (a.role === 'visitor'){ if (stepVisitor(a, t, dt)){ ACTORS.splice(i, 1); continue; } }
          else if (a.kind === 'puffer'){ steer(a, t, dt, a.speed); if (autoCast && !a.act && t > a.nextPuff){ a.nextPuff = t + rnd(90, 170); startTrick(a, t); } }
          else if (a.kind === 'lionfish' || a.kind === 'cuttle'){   // world b: each drifts about its own water, unhurried
            const w0 = a.wt; steer(a, t, dt, a.speed); a.wt = w0 + dt * TAU * a.cps;
            if (a.kind === 'cuttle' && autoCast && !a.act && t > a.nextFlash){ a.nextFlash = t + rnd(70, 140); startTrick(a, t); }
          } else if (a.kind === 'ray'){                        // world b: it glides low over the sand, settles a while, lifts off again
            if (!a.act && t > a.pauseUntil){ a.x += a.dir * a.speed * dt; a.y += (a.base - 12 - Math.sin(t * 0.7) * 6 - a.y) * Math.min(1, dt * 2); a.wt += dt * TAU * a.cps;
              if (a.x > a.x1) a.dir = -1; else if (a.x < a.x0) a.dir = 1;
              if (autoCast && Math.random() < dt * 0.06) a.pauseUntil = t + rnd(3, 7);
            } else { a.y += (a.base + 4 - a.y) * Math.min(1, dt * 2); a.wt += dt * TAU * a.cps * 0.25; }
            a.face += (a.dir - a.face) * Math.min(1, dt * 3);
          } else if (a.kind === 'nudi'){                       // world b: the sea slug creeps, turns round at the reef's foot
            if (!a.act){ a.x += a.dir * a.speed * dt; if (a.x > a.x1) a.dir = -1; else if (a.x < a.x0) a.dir = 1; }
            a.face += (a.dir - a.face) * Math.min(1, dt * 2); a.wt += dt * TAU * a.cps;
          } else if (a.kind === 'crab' || a.kind === 'hermit'){ // sideways along the sand, a pause now and then (world b's hermit crab walks the same beat, head first)
            if (!a.act && t > a.pauseUntil){ a.x += a.dir * a.speed * dt; a.wt += a.R.STRIDE ? a.dir * TAU * a.speed * dt / (a.R.STRIDE * a.u) : dt * TAU * a.cps;      // its steps follow the ground
              if (a.x > a.x1) a.dir = -1; else if (a.x < a.x0) a.dir = 1;
              if (Math.random() < dt * 0.12){ a.pauseUntil = t + rnd(1.5, 4); if (Math.random() < 0.4) a.dir = -a.dir; } }
            a.face = a.kind === 'hermit' ? a.dir : 1;
          } else if (a.kind === 'jelly'){                      // it rises on its pulses, drifting; from the top it starts again below
            a.wt += dt * TAU * a.cps; a.y += a.vy * dt * (0.5 + 0.9 * Math.max(0, Math.sin(a.wt))); a.x = a.x0 + Math.sin(t * 0.21 + a.ph) * 34;
            if (a.y < -a.len){ a.y = DH + a.len; a.x0 = rnd(0.06, 0.94) * DW; }
          } else {                                             // the octopus on its rock, the seahorse by its blade
            a.wt += dt * TAU * a.cps;
            if (a.kind === 'seahorse'){ a.y = HORSE.y + Math.sin(t * 0.9) * 7; a.x = HORSE.x + 4 + Math.sin(t * 0.5) * 5; }
          }
          stepTrick(a, t, dt);
        }
        stepStation(t, dt);
        if (autoCast && t > nextVentAt && Q > 0){ nextVentAt = t + rnd(0.5, 1.5); const v = VENTS[Math.floor(t / 7) % Math.max(1, VENTS.length)]; if (v) bubbles(v.x, v.y, 1, 5); }
        if (autoCast && rigsReady){
          if (t > nextTurtleAt){ nextTurtleAt = t + rnd(50, 100); spawnVisitor(isB ? 'manta' : 'turtle', t); }
          if (t > nextDolphinAt){ nextDolphinAt = t + rnd(60, 120); spawnVisitor(isB ? 'squid' : 'dolphin', t); }
          if (t > nextSharkAt){ nextSharkAt = t + rnd(80, 150); if (!isB) spawnVisitor('shark', t); }
          if (t > nextGiantAt){ nextGiantAt = t + rnd(150, 280); spawnGiant(t); }
          if (t > nextTrickAt){ nextTrickAt = t + rnd(5, 12); startTrick(pick(ACTORS.filter(a => !a.act && !a.cs && a.role !== 'school' && a.role !== 'cloud' && a.x > 60 && a.x < DW - 60)), t); }
        }
        perf.cast = ACTORS.length + (giant ? 1 : 0);
      }
      let nextTrickAt = 8, nextVentAt = 3;
      function recast(){
        BUB.length = 0; FXP.length = 0; giant = null; station.client = null; station.nibbling = false; station.spot = null; station.sign.on = false; station.sign.lit = 0;
        buildCast();
      }

      // ── taps on this world's own things
      function hitActor(x, y){
        for (let i = ACTORS.length - 1; i >= 0; i--){
          const a = ACTORS[i], k = a.kind;
          if (k === 'moray'){ if (Math.abs(x - (a.x - a.len * 0.3)) < a.len * 0.36 && Math.abs(y - a.y) < a.len * 0.24) return a; continue; }          // only its head and neck, out of the hole
          if (k === 'eels'){ if (Math.abs(x - a.x) < a.len * 0.56 && y > a.y - a.len * 0.78 && y < a.y + 12) return a; continue; }
          const tall = k === 'jelly' || k === 'seahorse' ? 0.6 : k === 'ray' || k === 'nudi' ? 0.3 : a.type === 'rig' ? 0.42 : 0.34;
          const cy = k === 'octopus' ? a.y - a.len * 0.4 : k === 'crab' || k === 'hermit' ? a.y - a.len * 0.3 : k === 'nudi' ? a.y - a.len * 0.2 : a.y;
          if (Math.abs(x - a.x) < a.len * 0.52 + 8 && Math.abs(y - cy) < a.len * tall + 10) return a;
        }
        return null;
      }
      function tapStation(t){
        TAPS.station++; station.taps++; bubbles(STATION.x, STATION.y - 40, 8, 30);
        if (wrasse) wrasse.boost = t + 1;
        const f = station.client;
        if (f){ if (f.cs === 'roaming'){ f.cs = 'going'; } f.hurry = true; }
        else soil(pick(ACTORS.filter(a => a.type === 'fish' && CLEAN_KINDS.indexOf(a.kind) >= 0 && !a.act)), true);
      }
      // a tap at (x, y): true if something of this world answered it — a creature, the
      // station, an anemone, a clam, the chest (world b: the jar), a sea star, a colony.
      // Only what is left over reaches the frame: the sun, the far reef, the open water
      function whatAt(x, y){                                   // [what, which] — in the order a tap is answered
        if ((x > SIGN.x && x < SIGN.x + SIGN.w && y > SIGN.y && y < SIGN.y + SIGN.h) || (wrasse && Math.hypot(x - wrasse.x, y - wrasse.y) < 34)) return ['station'];
        const a = hitActor(x, y); if (a) return ['cast', a];
        if (Math.abs(x - STATION.x) < 70 * CS + 10 && y > STATION.y - 74 && y < STATION.y + 40) return ['station'];
        for (const an of ANEMS) if (Math.abs(x - an.x) < 92 * an.s && y > an.y - 116 * an.s && y < an.y + 6) return ['anemone', an];
        for (const c of CLAMS) if (Math.abs(x - c.x) < 52 * c.s && Math.abs(y - (c.y - 16 * c.s)) < 38 * c.s) return ['clam', c];
        if (Math.abs(x - CHEST.x) < 58 * CHEST.s && y > CHEST.y - 84 * CHEST.s && y < CHEST.y + 8) return ['chest'];
        if (Math.abs(x - URN.x) < 86 * URN.s && y > URN.y - 66 * URN.s && y < URN.y + 10) return ['urn'];
        for (const s of STARS) if (Math.hypot(x - s.x, (y - s.y) * 1.3) < 36 * s.s) return ['star', s];
        for (const c of CORALS) if (Math.abs(x - c.x) < CORAL_R[c.k] * c.s && y > c.y - (CORAL_T[c.k] || 96) * c.s && y < c.y + 6) return ['coral', c];
        return null;
      }
      me.whatAt = (x, y) => { const w = whatAt(x, y); return w ? w[0] : null; };
      me.tap = function(x, y){
        const t = NOW, w = whatAt(x, y); if (!w) return false;
        const k = w[0], o = w[1];
        if (k === 'station') tapStation(t);
        else if (k === 'cast'){
          TAPS.cast++;
          if (o.spots && o.cs === 'roaming'){ o.cs = 'going'; o.hurry = true; bubbles(o.x, o.y, 4, 12); }          // a spotty fish goes to the station now
          else startTrick(o, t);
        } else if (k === 'anemone'){
          TAPS.anemone++; bubbles(o.x, o.y - 70 * o.s, 6, 40);
          for (const f of ACTORS) if (f.anem === o){ f.hiding = 0; f.boost = t + 2; f.tx = clamp(o.x + rnd(-1, 1) * 220, 30, DW - 30); f.ty = clamp(o.y - rnd(120, 300), WATER_TOP, SAND - 40); f.tMax = t + 4; f.best = 1e9; f.darted = t; f.soft = true; }
        } else if (k === 'clam'){ TAPS.clam++; o.want = o.want ? 0 : 1; o.until = o.want ? t + 4 : 0; bubbles(o.x, o.y - 20, 4, 20); }
        else if (k === 'chest'){
          TAPS.chest++; chest.taps++; chest.want = 1; chest.until = t + 4.5; bubbles(CHEST.x, CHEST.y - 50 * CHEST.s, 12, 30);
          for (let i = 0; i < 6; i++) fxp('spark', CHEST.x + rnd(-30, 30), CHEST.y - 50, { vx: rnd(-30, 30), vy: rnd(-90, -40), g: 60, life: 1.2, c: '#FFE27A', s: 1.2 });
        } else if (k === 'urn'){                               // world b's jar: it breathes out a string of bubbles; the mandarinfish comes to look
          TAPS.urn++; bubbles(URN.x + 76 * URN.s, URN.y - 34 * URN.s, 10, 10);
          for (let i = 0; i < 5; i++) fxp('spark', URN.x + 70 * URN.s, URN.y - 30 * URN.s, { vx: rnd(10, 60), vy: rnd(-70, -20), g: 60, life: 1.1, c: '#BFF6FF', s: 1 });
          const m = ACTORS.find(f => f.kind === 'mandarin' && !f.act); if (m){ m.tx = clamp(URN.x + 100 * URN.s, 30, DW - 30); m.ty = URN.y - 44 * URN.s; m.tMax = t + 6; m.best = 1e9; m.boost = t + 1.6; m.soft = true; }
        } else if (k === 'star'){ TAPS.star++; o.kick = t; for (let i = 0; i < 5; i++) fxp('spark', o.x, o.y - 6, { vx: rnd(-50, 50), vy: rnd(-80, -30), g: 80, life: 1, c: '#FFF2A0' }); summonRumi(); }
        else if (k === 'coral'){                               // a coral lets go a puff of spawn
          TAPS.coral++;
          for (let i = 0; i < 12; i++) fxp('egg', o.x + rnd(-1, 1) * CORAL_R[o.k] * o.s * 0.7, o.y - rnd(20, 70) * o.s, { vx: rnd(-10, 10), vy: rnd(-46, -18), life: rnd(2, 3.4), c: pick(['#FFD0E2', '#FFF2B8', '#D8F6EC']), s: rnd(0.6, 1.1) });
        }
        return true;
      };

      // ── what THE FRAME (which belongs to both worlds) asks of this one
      function drawLayer(g, t, layer){ for (const a of ACTORS) if (a.layer === layer && !(a.hiding && layer === 2)) drawActor(g, a, t); }
      me.step = (t, dt) => { NOW = t; bakeOne(); swayBudget = 1; stepCast(t, dt); };
      me.drawFar = (g, t, dt, still) => {                      // 2 · the giant, far and high · 3 · the far school, already the water's colour
        drawGiant(g, t, dt); drawLayer(g, t, -1); baseT(g);
        if (isB && still && ARCH.w > 0){                       // world b: they pass BEHIND the arch — its own rock is laid back over them (a part of one layer)
          const x0 = Math.max(0, RIGHT.x0 - 30), x1 = Math.min(DW, ARCH.x + ARCH.w * 2.6), y0 = Math.max(0, SAND - ARCH.h - 250 * RIGHT.k), y1 = 772, k = me.reefL.dpr;
          g.drawImage(me.reefL.cv, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, x0, y0, x1 - x0, y1 - y0); perf.blits++; perf.area += (x1 - x0) * (y1 - y0);
        }
      };
      me.drawMid = (g, t) => {                                 // 5 · the school that weaves behind the fans · 6 · the swaying things
        drawLayer(g, t, 0); baseT(g);
        for (const an of ANEMS) drawSway(g, 'anemB', an.c, an.x, an.y, an.s, current(t, an.x, an.c));
        for (const a of ACTORS) if (a.hiding) drawActor(g, a, t);            //     a clownfish tucked between the tentacles
        baseT(g);
        for (const an of ANEMS) drawSway(g, 'anemF', an.c, an.x, an.y, an.s, current(t, an.x, an.c + 1));
        for (const p of PLANTS) drawSway(g, p.k, p.c, p.x, p.y, p.s, current(t, p.x, p.ph));
      };
      me.drawLit = drawLit;                                    // 7 · light crawling over the reef and the sand
      me.drawNear = (g, t, dt) => {                            // 8 · the clams, the chest's lid · 9 · on the bottom · 10 · the fish and the visitors
        if (!isB){ drawClams(g, t, dt); drawChestLid(g, t, dt); }
        drawLayer(g, t, 1); drawLayer(g, t, 2); baseT(g);
      };
      me.drawFront = drawFront;                                // 11 · the two foreground corners
      me.drawBubbles = drawBubbles;                            // 12 · bubbles, small particles
      me.drawGlow = (g, k) => {                                // 14 · the reef's own light
        if (L.glow > 0.02 && Q > 0 && k > 0.02){ g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = L.glow * 0.8 * k; g.drawImage(me.glowL.cv, 0, 0, DW, DH); g.restore(); perf.blits++; perf.area += DW * DH * 0.25; }
      };
      me.drawGlowers = (g, t) => { drawLayer(g, t, 3); baseT(g); if (!isB) drawSign(g, t); };     // 15 · what glows: the jellyfish, the sign
      // ── parking. A world we are not in keeps its cast, its clock and (memory allowing)
      //    its books exactly as they were; nothing of it is stepped until we are back
      me.park = t => { if (me.parkedAt === null) me.parkedAt = t; };
      me.resume = t => { if (me.parkedAt !== null){ me.tOff += t - me.parkedAt; me.parkedAt = null; } };
      me.recast = () => { recast(); me.cast = true; };
      me.reanchor = () => { for (const a of ACTORS) if (a.anem) a.anem = ANEMS[a.anemI] || a.anem; };
      me.castN = () => ACTORS.length + (giant ? 1 : 0);
      me.bubbles = bubbles;
      me.wantBooks = () => { for (const a of ACTORS) bookOf(a); };
      me.warm = () => {                                        // one bake, off stage: a flipbook, else a sway book (the journey calls this behind its curtain)
        if (bakeOne()) return true;
        swayBudget = 1;
        for (const an of ANEMS){ if (!SWAYB['anemB' + an.c]){ swayBook('anemB', an.c); return true; } if (!SWAYB['anemF' + an.c]){ swayBook('anemF', an.c); return true; } }
        for (const p of PLANTS) if (!SWAYB[p.k + p.c]){ swayBook(p.k, p.c); return true; }
        return false;
      };
      me.dropBooks = () => { for (const k in SWAYB) delete SWAYB[k]; for (const k in SWAY) delete SWAY[k]; for (const k in BOOKS) delete BOOKS[k]; BAKE_Q.length = 0; };
      me.queued = () => BAKE_Q.length;
      me.bookStats = () => { let px = 0, nb = 0; for (const k in BOOKS){ const b = BOOKS[k]; if (b.ready){ nb++; px += b.cv.width * b.cv.height; } } return { nb, px, queue: BAKE_Q.length, any: Object.keys(BOOKS).length > 0 }; };
      // ── this world's part of the hooks (window._reef4 forwards these to the world we are in)
      me.api = {
        actors: () => ACTORS.map(info),
        fish: () => ACTORS.filter(a => a.type === 'fish').map(info),
        counts: () => { const c = {}; for (const a of ACTORS) c[a.kind] = (c[a.kind] || 0) + 1; return c; },
        act(who, type){ const a = typeof who === 'number' ? ACTORS[who] : ACTORS.find(m => m.kind === who && !m.act && !m.cs) || ACTORS.find(m => m.kind === who); if (!a) return false; a.act = null; a.fy = 1; a.rot = 0; return startTrick(a, NOW, type); },
        visit(kind, o){ const v = spawnVisitor(kind, NOW, o); return v ? v.length : 0; },
        giant(kind, o){ return !!spawnGiant(NOW, kind, o); },
        giantNow: () => giant ? { kind: giant.kind, x: giant.x, y: giant.y } : null,
        station: () => { const f = station.client; return { x: STATION.x, y: STATION.y, cleaner: wrasse ? { x: wrasse.x, y: wrasse.y, nibbling: station.nibbling } : null, client: f ? { kind: f.kind, cs: f.cs } : null,
          dirty: ACTORS.filter(a => a.spots && a.spots.some(p => p.k > 0.02)).map(a => a.kind), served: station.served, taps: station.taps, sign: { lit: station.sign.lit, x: SIGN.x, y: SIGN.y, w: SIGN.w, h: SIGN.h } }; },
        soil(kind){ return soil(ACTORS.find(a => a.type === 'fish' && a.kind === kind && !a.spots), false); },
        poop(){ const f = ACTORS.find(a => a.type === 'fish' && !a.act && !a.cs); if (f) poop(f, NOW); return !!f; },
        poops: () => poops,
        clams: () => CLAMS.map(c => ({ open: c.open, want: c.want })), chest: () => ({ open: chest.open, want: chest.want, taps: chest.taps }),
        bubbles: () => BUB.length, particles: () => FXP.length,
        stationXY: () => XY(STATION.x, STATION.y - 6), signXY: () => XY(SIGN.x + SIGN.w / 2, SIGN.y + SIGN.h / 2),
        anemXY: i => { const an = ANEMS[i || 0]; return an ? XY(an.x, an.y - 20 * an.s) : null; },
        clamXY: i => { const c = CLAMS[i || 0]; return c ? XY(c.x, c.y - 16 * c.s) : null; },
        chestXY: () => XY(CHEST.x, CHEST.y - 30 * CHEST.s),
        urnXY: () => XY(URN.x, URN.y - 30 * URN.s),
        starXY: i => { const s = STARS[i || 0]; return XY(s.x, s.y); },
        coralXY: i => { const c = CORALS[i || 0]; return XY(c.x, c.y - 30 * c.s); },
        hitAt(cx, cy){ const a = hitActor((cx - OX) / S, (cy - OY) / S); return a ? a.kind : null; },
        worldTime: () => NOW,
        archXY: () => XY(ARCH.x, SAND - ARCH.h * 0.5), denXY: () => XY(DEN.x, DEN.y),
        anchors: () => ({ station: Object.assign({}, STATION), chest: Object.assign({}, CHEST), arch: Object.assign({}, ARCH), den: Object.assign({}, DEN), eels: Object.assign({}, EELS), urn: Object.assign({}, URN),
                          anemones: ANEMS.length, plants: PLANTS.length, corals: CORALS.length, clams: CLAMS.length, stars: STARS.length, kinds: Array.from(new Set(CORALS.map(c => c.k))).sort() }),
      };
      return me;
      }      // ── end of makeWorld

      // ── plankton: a handful of drifting specks (one batched path); at night they
      //    are the sea's own stars — drawn after the hour's gradient, glowing
      const MOTES = []; { const r = makeRng(5); for (let i = 0; i < 34; i++) MOTES.push({ u: r(), v: r(), ph: r() * TAU, f: 0.3 + r() * 0.8, s: 1 + r() * 1.6 }); }
      function drawPlankton(g, t, glowPass){
        const n = Q === 2 ? 34 : Q === 1 ? 20 : 10;
        if (!glowPass){
          g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath();
          for (let i = 0; i < n; i++){ const m = MOTES[i], x = ((m.u * DW + t * (6 + m.f * 8)) % (DW + 40)) - 20, y = 60 + m.v * (SAND - 100) + Math.sin(t * m.f + m.ph) * 16; g.rect(x, y, m.s, m.s); }
          g.fill();
        } else if (L.glow > 0.05){
          for (let i = 0; i < Math.min(n, 16); i++){ const m = MOTES[i], x = ((m.u * DW + t * (6 + m.f * 8)) % (DW + 40)) - 20, y = 60 + m.v * (SAND - 100) + Math.sin(t * m.f + m.ph) * 16;
            glow(g, i % 3 ? 'aqua' : 'green', x, y, 9 + m.s * 3, L.glow * (0.35 + 0.45 * Math.max(0, Math.sin(t * (0.6 + m.f) + m.ph)))); }
        }
      }


      // ══════════════════════════════════════════════════════════════════════
      // THE FRAME — a fixed, short list of things, in order
      // ══════════════════════════════════════════════════════════════════════
      let BT = 1, BX = 0, BY = 0;                              // the frame's base transform (set each frame; on a journey it also carries a world's zoom)
      const baseT = g => g.setTransform(BT, 0, 0, BT, BX, BY);
      const nextKeyFrom = v => { for (const K of KEYS) if (K.at > v + 0.01) return K.at; return KEYS[0].at + 1; };
      const nextHour = t => { todTween = { from: tod, to: nextKeyFrom(tod), t0: t, dur: 2.2 }; };
      // ── the sea's own light, the same in both worlds: the sun's rays (two baked
      //    fans, cross-fading) and the hour's gradient
      const RAY = [mkCanvas(256, 256), mkCanvas(256, 256)], gradeL = makeLayer(4, 64, 1);
      function bakeRays(){                                     // two different fans; the frame cross-fades between them
        const col = mixc([255, 255, 244], [255, 196, 120], L.warm), cs = (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0);
        for (let i = 0; i < 2; i++){
          const tmp = mkCanvas(128, 128), g = tmp.getContext('2d'), R = makeRng(200 + i * 17);
          for (let k = 0; k < 13; k++){
            const a = 0.42 + (k + R() * 0.8) / 13 * 1.4, wd = 0.014 + R() * R() * 0.06, l = 120 + R() * 60, al = 0.3 + R() * 0.5;
            g.fillStyle = lg(g, 30, -8, 30 + Math.cos(a) * l, -8 + Math.sin(a) * l, [[0, 'rgba(' + cs + ',' + al + ')'], [0.4, 'rgba(' + cs + ',' + al * 0.55 + ')'], [1, 'rgba(' + cs + ',0)']]);
            g.beginPath(); g.moveTo(30, -8); g.lineTo(30 + Math.cos(a - wd) * l, -8 + Math.sin(a - wd) * l); g.lineTo(30 + Math.cos(a + wd) * l, -8 + Math.sin(a + wd) * l); g.closePath(); g.fill();
          }
          const c = RAY[i].getContext('2d'); c.clearRect(0, 0, 256, 256); c.imageSmoothingQuality = 'high'; c.drawImage(softCopy(tmp, 2), 0, 0, 256, 256);
        }
      }
      function drawRays(g, t, night){
        if (Q === 0) return;
        const k = night ? L.moon * 0.5 : L.ray; if (k <= 0.02) return;
        const w = Math.min(DW * 1.05, 1500), h = 860, x0 = SUN.x - w * (30 / 128), sway = Math.sin(t * 0.17) * 18;
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < (Q === 2 ? 2 : 1); i++){
          g.globalAlpha = k * (night ? 0.16 : 0.2) * (0.55 + 0.45 * Math.sin(t * 0.43 + i * Math.PI));
          g.drawImage(RAY[i], x0 + (i ? -sway : sway), -50, w, h); perf.blits++; perf.area += Math.min(w, DW) * h;
        }
        g.restore();
      }
      function paintGrade(){
        const g = gradeL.cx; g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = lg(g, 0, 0, 0, 64, [[0, rgb(L.ovT)], [0.5, rgb(mixc(L.ovT, L.ovB, 0.6))], [1, rgb(L.ovB)]]); g.fillRect(0, 0, 4, 64);
        bakeRays();
      }
      let gradeSig = '';
      function updateLook(){
        const key = Math.floor(tod * KEYS.length * 24);
        if (key === lookKey) return;
        lookKey = key; L = lookAt(tod);
        const sig = rgb(L.ovT) + rgb(L.ovB) + L.warm.toFixed(2);
        if (sig !== gradeSig){ gradeSig = sig; paintGrade(); }       // two tiny canvases — never the reef itself
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE STILL PICTURE — one opaque layer for whichever world we are in,
      // COMPOSED (never painted) from the shared water and the worlds' own
      // layers: the water and the reef beyond · the OTHER world's silhouette,
      // small and far, its feet in haze · this world's water colour · its sand
      // · its reef · its floor. Five image blits; a journey ends with one.
      // ══════════════════════════════════════════════════════════════════════
      let cur = null, backL = null, bgL = null, farHit = null, farA = 0;      // farA: how much of the far reef has come out of the blue (it is baked after the world we are in)
      // world w's silhouette at s of its size about the far point (s = FAR.f: where it stands as the far reef)
      function drawSil(g, w, s, a){
        if (!w.silL || a <= 0.004) return;
        g.globalAlpha = a; g.drawImage(w.silL.cv, FAR.px * (1 - s), FAR.py * (1 - s), DW * s, DH * s); g.globalAlpha = 1;
        perf.blits++; perf.area += DW * DH * s * s * 0.5;
      }
      function composeStill(){
        const w = cur, g = bgL.cx;
        g.setTransform(bgL.dpr, 0, 0, bgL.dpr, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        if (w.sheet(g)){ farHit = null; return; }
        g.drawImage(backL.cv, 0, 0, DW, DH);
        drawSil(g, other(w), FAR.f, farA); farHaze(g); tint(g, w, 1);
        w.drawSandBack(g, 1);
        g.drawImage(w.reefL.cv, 0, 0, DW, DH);
        g.drawImage(w.floorL.cv, 0, FLOOR_Y, DW, DH - FLOOR_Y);
        if (farA >= 1) bakeFarHit(); else farHit = null;       // it can be gone to once it is all there
      }
      // where the far reef can be SEEN (and so tapped): its silhouette, less the sand,
      // this world's reef, its plants and its floor — a small map of yes and no, and
      // the points along its visible crest (where it glints)
      function bakeFarHit(){
        const k = 1 / 6, w = Math.ceil(DW * k), h = Math.ceil(DH * k), cv = mkCanvas(w, h), c = cv.getContext('2d', { willReadFrequently: true });
        c.scale(k, k); drawSil(c, other(cur), FAR.f, 1);
        c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';
        sandPath(c, sandTop); c.fill(); cur.drawShape(c); c.drawImage(cur.floorL.cv, 0, FLOOR_Y, DW, DH - FLOOR_Y);          // (the plants too: a tap on a sea fan is not a tap on what stands behind it)
        const d = c.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h); let n = 0;
        for (let i = 0; i < a.length; i++) if (d[i * 4 + 3] > 150){ a[i] = 1; n++; }
        const crest = [];
        for (let x = 2; x < w - 2; x += 3) for (let y = 1; y < h - 3; y++) if (a[y * w + x]){ if (a[(y + 2) * w + x]) crest.push([x / k, y / k]); break; }
        farHit = { w, h, k, a, n, crest, best: null };
      }
      function hitFar(x, y){                                   // is (x, y) on the far reef? (a finger's width of grace round its edge)
        const F = farHit; if (!F) return false;
        const cx = Math.round(x * F.k), cy = Math.round(y * F.k); let n = 0;
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++){ const px = cx + i, py = cy + j; if (px >= 0 && py >= 0 && px < F.w && py < F.h && F.a[py * F.w + px]) n++; }
        return n >= 5;
      }
      // the far reef's roomiest visible spots, best first (the hooks hand one to a test)
      function farSpots(){
        const F = farHit; if (!F) return [];
        if (!F.best){
          const out = [];
          for (let y = 3; y < F.h - 3; y++) for (let x = 3; x < F.w - 3; x++){
            if (!F.a[y * F.w + x]) continue;
            let n = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) n += F.a[(y + j) * F.w + x + i];
            if (n >= 24) out.push([n, x / F.k, y / F.k]);
          }
          out.sort((p, q) => q[0] - p[0]); F.best = out;
        }
        return F.best;
      }
      // now and then the far reef catches the light — a twinkle on its crest: it can be gone to
      let glintAt = 5, glint = null;
      function drawGlints(g, t){
        const F = farHit; if (!F || !F.crest.length || L.day < 0.2) return;
        if (!glint && t > glintAt){ const p = F.crest[Math.floor(Math.random() * F.crest.length)]; glint = { x: p[0], y: p[1] + 5, t0: t, dur: 1.7 }; }
        if (!glint) return;
        const k = (t - glint.t0) / glint.dur; if (k >= 1 || k < 0){ glint = null; glintAt = t + rnd(3.5, 8); return; }
        const a = Math.sin(Math.PI * k) * L.day; glow(g, 'aqua', glint.x, glint.y, 64, 0.34 * a); glow(g, 'white', glint.x, glint.y, 20 + 22 * a, 0.8 * a); perf.blits += 2;
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE JOURNEY — a tap on the far reef and we swim there. For a little
      // over two seconds the frame is composed live from the two worlds' own
      // layers: the world we leave shrinks toward the far point and gives up its
      // colours to its silhouette's one tone; the far reef grows from that same
      // point and takes its colours; the sand and the water's colour cross-fade;
      // a blue haze and a rush of bubbles close over the middle. There the two
      // reefs — both pure silhouettes by then, and the same size — change places
      // (which of them stands behind the sand), and the casts change over: the
      // world we left is parked, the one we reach wakes exactly as it was left.
      // Its last frame IS the new still. Taps are ignored on the way.
      // ══════════════════════════════════════════════════════════════════════
      const TRIP_SEC = 2.3, BOOK_CAP_MP = IS_TOUCH ? 9 : 14;   // megapixels of flipbooks kept for the two worlds together
      let trip = null, GL = null, GLx = null, trips = 0, lean = false, hold = null;      // hold: a journey frozen at one point of its way (the harness and the tests look at it)
      const easeIO = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      function midTrip(t){ trip.mid = true; trip.from.park(t); trip.to.resume(t); }
      function endTrip(){
        const T = trip; trip = null; cur = T.to; farA = 1; composeStill(); glint = null; glintAt = lastT + 4;
        // both worlds keep their flipbooks while there is room; past that the parked world's go (and are baked again behind the next journey's curtain)
        if ((T.from.bookStats().px + cur.bookStats().px) / 1e6 > BOOK_CAP_MP){ T.from.dropBooks(); lean = true; }
        warmTs = 0; idle = true;
      }
      function travel(o){
        if (trip || stopped || !cur) return false;
        const to = other(cur);
        cur.makeSil(); to.makeSil(); to.makeNear(); farA = 1;  // long done in idle slices — here only if the journey was asked for in the first seconds
        if (!to.cast) to.recast(); else to.reanchor();
        to.wantBooks();
        trip = { from: cur, to, t0: lastT, dur: TRIP_SEC, mid: false };
        trips++; perf.tripN = 0; perf.tripSum = 0; perf.tripMax = 0;
        if (o && o.instant){ midTrip(lastT); endTrip(); }
        return true;
      }
      // a reef on its way: its own colours under the veil v of its silhouette, s of its size; as it goes its feet sink behind the sand
      function reefAt(g, w, s, v){
        const ox = FAR.px * (1 - s), oy = FAR.py * (1 - s), ys = Math.min(DH, (lerp(DH, 750, v) - oy) / s);
        if (v < 0.995){ const R0 = w.reefL; g.drawImage(R0.cv, 0, 0, R0.cv.width, ys * R0.dpr, ox, oy, DW * s, ys * s); perf.blits++; perf.area += DW * ys * s * s; }
        if (v > 0.004){ const S0 = w.silL; g.globalAlpha = v; g.drawImage(S0.cv, 0, 0, S0.cv.width, ys * S0.dpr, ox, oy, DW * s, ys * s); g.globalAlpha = 1; perf.blits++; perf.area += DW * ys * s * s * 0.5; }
      }
      function floorAt(g, w, s, a){
        if (a <= 0.01) return;
        g.globalAlpha = a; g.drawImage(w.floorL.cv, FAR.px * (1 - s), FAR.py * (1 - s) + FLOOR_Y * s, DW * s, (DH - FLOOR_Y) * s); g.globalAlpha = 1; perf.blits++; perf.area += DW * (DH - FLOOR_Y) * s * s;
      }
      // the rush of bubbles: they stream out of the far point and past us, growing as they come
      function drawCurtain(g, e, h){
        if (h <= 0.02) return;
        const R = makeRng(977), n = Q === 0 ? 40 : 96, cx = FAR.px, cy = Math.min(FAR.py, 640) - 60, span = Math.hypot(DW, DH) * 0.66;
        glow(g, 'aqua', cx, cy, 420 + 320 * e, 0.4 * h); glow(g, 'white', cx, cy, 170 + 130 * e, 0.34 * h);
        if (Q > 0){                                            // fine streaks running out from the far point: we are moving
          g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.strokeStyle = 'rgba(200,240,255,' + (0.13 * h).toFixed(3) + ')';
          for (let w = 0; w < 3; w++){
            g.lineWidth = 1 + w * 1.3; g.beginPath();
            for (let i = 0; i < 12; i++){ const a = R() * TAU, sp = 0.6 + R(), u = (R() + e * sp * 1.6) % 1, r0 = (0.08 + u * 0.9) * span, r1 = r0 + (30 + R() * 110) * (0.3 + u * 1.4);
              g.moveTo(cx + Math.cos(a) * r0 * 1.25, cy + Math.sin(a) * r0 * 0.8); g.lineTo(cx + Math.cos(a) * r1 * 1.25, cy + Math.sin(a) * r1 * 0.8); }
            g.stroke();
          }
          g.restore();
        }
        g.lineWidth = 1.5; g.fillStyle = 'rgba(255,255,255,' + (0.22 * h).toFixed(3) + ')'; g.strokeStyle = 'rgba(255,255,255,' + (0.7 * h).toFixed(3) + ')'; g.beginPath();
        const hi = [];
        for (let i = 0; i < n; i++){
          const a = R() * TAU, sp = 0.5 + R(), u = (R() + e * (1.3 + sp)) % 1, d = (0.04 + u * u) * span, r = (1.6 + R() * 7.4) * (0.4 + u * 2.1);
          const x = cx + Math.cos(a) * d * 1.25, y = cy + Math.sin(a) * d * 0.8 - e * 70 * sp;
          g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); if (r > 5) hi.push(x - r * 0.36, y - r * 0.4, r * 0.24);
        }
        g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,255,255,' + (0.8 * h).toFixed(3) + ')'; g.beginPath(); for (let i = 0; i < hi.length; i += 3){ g.moveTo(hi[i] + hi[i + 2], hi[i + 1]); g.arc(hi[i], hi[i + 1], hi[i + 2], 0, TAU); } g.fill();     // each big bubble's own glint
      }
      function drawJourney(g, T, V, e, t, tw, dt){
        const D = T.from, A = T.to, f = FAR.f, sd = Math.pow(f, e), sa = Math.pow(f, 1 - e), first = !T.mid;
        const vD = smooth(e / 0.46), vA = 1 - smooth((e - 0.54) / 0.46);       // how far each reef has gone over to its silhouette
        const zs = first ? sd : sa, kV = 1 - (first ? vD : vA);                // the zoom and the presence of the world whose cast is on stage
        // the water and the reef beyond; the reef that is (for now) the far one; the water between; the water's colour
        g.drawImage(backL.cv, 0, 0, DW, DH); perf.blits++; perf.area += DW * DH;
        drawSil(g, first ? A : D, first ? sa : sd, 1); farHaze(g);
        tint(g, D, 1 - e); tint(g, A, e);
        // the sand: one world's under the other's
        D.drawSandBack(g, 1); if (e > 0.01) A.drawSandBack(g, smooth(e));
        // a layer of our own to compose a world's parts in, so that they can be cut and faded as one
        if (!GL || GL.width !== canvas.width || GL.height !== canvas.height){ GL = mkCanvas(canvas.width, canvas.height); GLx = GL.getContext('2d'); }
        const bt = BT, bx = BX, by = BY, zoom = () => { BT = bt * zs; BX = bx + bt * FAR.px * (1 - zs); BY = by + bt * FAR.py * (1 - zs); }, unzoom = () => { BT = bt; BX = bx; BY = by; };
        const group = (a, paint) => {
          const c = GLx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, GL.width, GL.height);
          paint(c);
          g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(GL, 0, 0); g.globalAlpha = 1; baseT(g); perf.blits++; perf.area += DW * DH;
        };
        // the reef that is (for now) the near one, with its floor. A reef runs on past the picture's sides: once it is smaller than the
        // picture its two ends would show as straight cuts — they are feathered away into the water instead
        const feather = c => {
          const m = DW * zs * (SIL_EDGE() + 0.04) * clamp01((1 - zs) / (1 - f) * 3); if (m <= 0.5) return;
          const x0 = FAR.px * (1 - zs), x1 = x0 + DW * zs; baseT(c); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out';
          c.fillStyle = lg(c, x0, 0, x0 + m, 0, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(-DW, 0, x0 + m + DW, DH);
          c.fillStyle = lg(c, x1 - m, 0, x1, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); c.fillRect(x1 - m, 0, DW * 2, DH);
          c.globalCompositeOperation = 'source-over';
        };
        group(1, c => { const N = first ? D : A, v = first ? vD : vA; baseT(c); reefAt(c, N, zs, v); floorAt(c, N, zs, 1 - v); feather(c); });
        drawRays(g, t, false);
        zoom(); baseT(g); V.drawLit(g, tw, kV * clamp01(1 - (1 - zs) * 5)); unzoom(); baseT(g);
        // the living things of the world on stage, zoomed with it
        const day = L.ovA < 0.15;
        if (kV > 0.01) group(kV, c => { zoom(); baseT(c); V.drawFar(c, tw, dt, false); V.drawMid(c, tw); V.drawNear(c, tw, dt); V.drawBubbles(c, tw, dt); if (day) V.drawGlowers(c, tw); unzoom(); feather(c); });
        V.drawFront(g, kV);
        drawPlankton(g, t, false);
        // the haze, the rush of bubbles
        const h = Math.pow(Math.sin(Math.PI * e), 0.8);
        g.fillStyle = rgb(mixc(waterAt(430), [200, 240, 255], 0.12), 0.86 * h); g.fillRect(0, 0, DW, DH); perf.area += DW * DH;
        drawCurtain(g, e, h);
        if (L.ovA > 0.012){ g.globalAlpha = L.ovA; g.drawImage(gradeL.cv, 0, 0, DW, DH); g.globalAlpha = 1; perf.blits++; perf.area += DW * DH; }
        zoom(); baseT(g); V.drawGlow(g, kV); unzoom(); baseT(g);
        if (!day && kV > 0.01) group(kV, c => { zoom(); baseT(c); V.drawGlowers(c, tw); unzoom(); });
      }
      function renderFrame(t){
        const dt = Math.min(0.05, Math.max(0.001, t - lastT)); lastT = t;
        if (todTween){
          const k = clamp01((t - todTween.t0) / todTween.dur);
          tod = lerp(todTween.from, todTween.to, smooth(k)) % 1;
          if (k >= 1) todTween = null;
        } else tod = (tod + dt / DAY_SEC * todSpeed) % 1;
        updateLook();
        let e = 0;
        if (trip){                                             // a journey: its halfway point, its end
          const p = hold !== null ? hold : clamp01((t - trip.t0) / trip.dur);
          if (!trip.mid && p >= 0.5) midTrip(t);
          if (p >= 1) endTrip(); else { e = easeIO(p); if (!trip.mid) trip.to.warm(); }
        }
        const T = trip, V = T ? (T.mid ? T.to : T.from) : cur, tw = t - V.tOff;     // the world on stage, and its own clock
        V.step(tw, dt);
        perf.blits = 0; perf.live = 0; perf.area = 0;

        const g = ctx;
        BT = DPR * S; BX = DPR * OX; BY = DPR * OY; baseT(g);
        g.globalAlpha = 1; g.imageSmoothingEnabled = true;
        if (T) drawJourney(g, T, V, e, t, tw, dt);
        else {
          g.drawImage(bgL.cv, 0, 0, DW, DH); perf.blits++; perf.area += DW * DH;                    // 1 · the whole still picture (opaque)
          V.drawFar(g, tw, dt, true);                                          // 2 · a giant, far and high · 3 · the far school, already the water's colour
          drawGlints(g, t);                                                    //     (a twinkle on the far reef, now and then)
          drawRays(g, t, false);                                               // 4 · the sun's rays
          V.drawMid(g, tw);                                                    // 5 · the school that weaves behind the fans · 6 · the swaying things
          V.drawLit(g, tw, 1);                                                 // 7 · light crawling over the reef and the sand
          V.drawNear(g, tw, dt);                                               // 8 · clams, the chest's lid · 9 · on the bottom · 10 · the fish and the visitors
          V.drawFront(g, 1);                                                   // 11 · the two foreground corners
          drawPlankton(g, t, false); V.drawBubbles(g, tw, dt);                 // 12 · specks, bubbles, small particles
          if (L.ovA > 0.012){ g.globalAlpha = L.ovA; g.drawImage(gradeL.cv, 0, 0, DW, DH); g.globalAlpha = 1; perf.blits++; perf.area += DW * DH; }   // 13 · the hour: one gradient over everything
          V.drawGlow(g, 1);                                                    // 14 · the reef's own light
          V.drawGlowers(g, tw);                                                // 15 · what glows: the jellyfish, the sign, the plankton, the moon
        }
        drawPlankton(g, t, true);
        drawRays(g, t, true);
        glow(g, 'white', SUN.x, 14, 150, 0.3 * L.ray * (0.8 + 0.2 * Math.sin(t * 1.7)));
        perf.screens += (perf.area / (DW * DH) - perf.screens) * 0.1;                  // how many screens of pixels this frame painted (averaged)
        perf.drawn++;
      }

      // ── the loop. First the QUALITY tier steps down (fewer passes, fewer
      //    things); only at the lowest tier is the frame rate halved.
      let prevTs = 0, lastDrawTs = 0, lastGov = 0, calmSince = 0, errLogged = false;
      function frame(ts){
        if (stopped) return;
        rafId = requestAnimationFrame(frame);
        if (t0 === null) t0 = ts;
        if (!warmTs) warmTs = ts;
        const warming = ts - warmTs < 1500 || !!trip || idle || cur.queued() > 0 || perf.drawn < 40;      // baking the books is a one-off — not a reason to drop quality; nor is a journey
        if (prevTs && !warming) perf.gapEma += ((ts - prevTs) - perf.gapEma) * 0.08;
        prevTs = ts; perf.frames++;
        if (warming){ perf.gapEma = 16.7; perf.costEma = 0; }
        if (perf.halfRate && ts - lastDrawTs < perf.gapEma * 1.5) return;
        lastDrawTs = ts;
        const c0 = performance.now(), onTrip = !!trip;
        try { renderFrame((ts - t0) / 1000); }
        catch (e){ if (!errLogged){ errLogged = true; console.error('reef4 frame error', e); } }
        const c1 = performance.now() - c0;
        if (onTrip){ perf.tripN++; perf.tripSum += c1; perf.tripMax = Math.max(perf.tripMax, c1); }      // what a frame of the journey costs (its own count: a journey is 'warming')
        if (!warming) perf.costEma += (c1 - perf.costEma) * 0.08;
        if (idle && !trip && perf.drawn > 24 && cur.queued() === 0){ const i0 = performance.now(); idle = idleWork(); perf.idleMax = Math.max(perf.idleMax, performance.now() - i0); }
        if (ts - lastGov > 1000 && !warming){
          lastGov = ts;
          const heavy = perf.costEma > 5 || perf.gapEma > 19.5, calm = perf.costEma <= 3 && perf.gapEma <= 18;
          if (qPin === null){
            if (heavy){ qGoodSince = 0; if (!qBadSince) qBadSince = ts; else if (ts - qBadSince > 3000){ qBadSince = 0; if (Q > 0) Q--; else perf.halfRate = true; } }
            else if (calm){ qBadSince = 0; if (!qGoodSince) qGoodSince = ts; else if (ts - qGoodSince > 12000){ qGoodSince = 0; if (perf.halfRate && !IS_TOUCH) perf.halfRate = false; else if (Q < 2 && qClimbs < 2){ Q++; qClimbs++; } } }
            else { qBadSince = 0; qGoodSince = 0; }
          }
        }
      }
      // IDLE WORK. Only the world we are in is baked at once (init stays as short as it
      // was with one world). Everything else is made a few ms at a time, a slice a frame,
      // once this world's own books are done — in this order: the OTHER world's reef and
      // silhouette (the far reef: it comes out of the blue as soon as it is there) · this
      // world's own silhouette · the rest of the other world's layers · (memory allowing)
      // its cast and their books — so a journey has nothing left to bake. false = all done
      let idle = true;
      const IDLE_MS = 5;
      function idleWork(){
        const o = other(cur), b = perf.bakes;
        if (!o.silDone()){ o.makeSil(IDLE_MS); perf.bakes = b; return true; }
        if (farA < 1){ if (perf.frames % 2 === 0){ farA = Math.min(1, farA + 0.1); composeStill(); } return true; }
        if (!cur.silDone()){ cur.makeSil(IDLE_MS); perf.bakes = b; return true; }
        if (!o.nearDone()){ o.makeNear(IDLE_MS); perf.bakes = b; return true; }
        if (!rigsReady || lean || cur.bookStats().px / 1e6 > BOOK_CAP_MP * 0.5) return false;
        if (perf.frames % 3) return true;                      // a book is a bigger piece of work: one every third frame
        if (!o.cast){ o.recast(); o.wantBooks(); return true; }
        const more = o.warm(); perf.bakes = b;
        return more;
      }
      function resize(){
        const b0 = performance.now();
        if (trip){ const T = trip; if (!T.mid) midTrip(lastT); trip = null; cur = T.to; }         // a journey under way simply arrives
        W = innerWidth; H = innerHeight; DPR = pickDPR();
        canvas.width = Math.max(1, Math.round(W * DPR)); canvas.height = Math.max(1, Math.round(H * DPR));
        DW = Math.max(400, Math.min(2400, Math.round(DH * W / Math.max(1, H)))); AXK = Math.min(1, DW / DW0);
        S = H / DH; OX = (W - DW * S) / 2; OY = 0; LD = DPR * S;
        const relaid = DW !== layoutDW, o = other(cur);
        if (relaid) layoutBase();
        cur.dropBooks(); o.dropBooks();                        // sprites and books are baked at the screen's resolution
        for (const k in stepMs) delete stepMs[k];
        backL = makeLayer(DW, DH, LD, true); paintWater(backL.cx); paintFar(backL.cx);
        bgL = makeLayer(DW, DH, LD, true); GL = GLx = null;
        cur.rebake(); o.rebake();
        cur.makeNear();                                        // the world we are in, whole and now; everything else in idle slices (idleWork)
        farA = 0; composeStill();
        perf.bakes++; perf.bakeMs = performance.now() - b0;
        gradeSig = ''; lookKey = -1; updateLook();
        if (relaid){ cur.recast(); o.cast = false; } else { cur.reanchor(); o.reanchor(); }
        warmTs = 0; idle = true; lean = false;
      }

      // ── taps. What is ALIVE or can be played with answers first (the world's own
      //    tap); then the sun; only then the far reef — and last the open water
      function onClick(e){
        if (stopped || !e.target || !e.target.closest || e.target.closest(UI_SEL)) return;
        if (trip) return;                                      // on the way nothing answers
        const x = (e.clientX - OX) / S, y = (e.clientY - OY) / S, t = lastT;
        if (cur.tap(x, y)) return;
        if (Math.abs(x - SUN.x) < DW * 0.17 && y < 76){ TAPS.hour++; nextHour(t); return; }
        if (hitFar(x, y)){ TAPS.far++; cur.bubbles(x, y, 5, 12); travel(); return; }
        if (y < SAND - 10){ TAPS.water++; cur.bubbles(x, y, 7, 14); }
      }

      // ── hooks for the harness and the tests
      const XY = (x, y) => ({ x: OX + x * S, y: OY + y * S });
      const info = a => ({ type: a.type, kind: a.kind, role: a.role, coat: a.coat || null, x: a.x, y: a.y, len: a.len, dir: a.dir, face: a.face, layer: a.layer, act: a.act ? a.act.type : null,
                           live: !!(a.act && a.act.live), cs: a.cs || null, spots: a.spots ? a.spots.filter(p => p.k > 0.02).length : 0, hiding: !!a.hiding, cx: OX + a.x * S, cy: OY + a.y * S });
      // the K-pop trio — rumi, zoey and mira — swim past together, in a loose V
      const RUMI_FLY = { mode: 'fly', direction: 'ltr', height: '30vh', bottom: '40%', duration: 3250, zIndex: 7, character: ['rumi', 'zoey', 'mira'], together: true };
      function summonRumi(){ if (stopped) return; needRumi(() => { if (stopped || !window.ChibiWalker || rumiLayer.querySelector('.chibi-walker')) return; window.ChibiWalker.group(rumiLayer, RUMI_FLY); }); }
      WORLDS.a = makeWorld('a'); WORLDS.b = makeWorld('b'); cur = WORLDS.a;
      // the top-most painted point of each of n columns (design units; null where a column is empty)
      function crestOf(draw, n){
        const k = 0.25, w = Math.ceil(DW * k), h = Math.ceil(DH * k), cv = mkCanvas(w, h), c = cv.getContext('2d', { willReadFrequently: true });
        c.scale(k, k); draw(c);
        const d = c.getImageData(0, 0, w, h).data, out = [];
        for (let i = 0; i < n; i++){ const x = Math.min(w - 1, Math.floor((i + 0.5) / n * w)); let y = 0; while (y < h && d[(y * w + x) * 4 + 3] < 128) y++; out.push(y < h ? y / k : null); }
        return out;
      }
      const hook = {
        ready: () => rigsReady,
        baked: () => !trip && !idle && cur.queued() === 0 && cur.bookStats().any,
        tod: () => tod,
        setTod(v){ tod = ((v % 1) + 1) % 1; todTween = null; lookKey = -1; },
        setSpeed(v){ todSpeed = v; },
        phase: () => L.name, look: () => L, time: () => lastT,
        quality(q){ if (q === undefined) return Q; if (q === null) qPin = null; else { qPin = Q = clamp(q | 0, 0, 2); perf.halfRate = false; } return Q; },
        auto(v){ autoCast = !!v; },
        taps: () => Object.assign({}, TAPS),
        orbit: () => Object.assign({}, ORBIT),
        sunXY: () => XY(SUN.x, 30), waterXY: () => XY(DW * 0.5, 150),
        // ── the two worlds
        world: () => cur.id,                                   // 'a' or 'b': the world we are in (on a journey: the one we left, until we arrive)
        travel(o){ return travel(o); },                        // go to the other world ({ instant: true } = be there at once); false on a journey
        travelling: () => !!trip,
        trip: () => trip ? { from: trip.from.id, to: trip.to.id, p: clamp01((lastT - trip.t0) / trip.dur), mid: trip.mid, sec: trip.dur } : null,
        trips: () => trips,
        tripHold(p){ if (p === null || p === undefined){ if (trip && hold !== null) trip.t0 = lastT - hold * trip.dur; hold = null; } else hold = clamp01(p); return hold; },      // freeze a journey at p of its way (null: let it go on)
        far: () => ({ world: other(cur).id, f: FAR.f, px: FAR.px, py: FAR.py, ay: FAR.ay, cells: farHit ? farHit.n : 0, share: farHit ? farHit.n / (farHit.w * farHit.h) : 0, crest: farHit ? farHit.crest.length : 0 }),
        hitFar(cx, cy){ return hitFar((cx - OX) / S, (cy - OY) / S); },
        // what a tap at a client point would reach: a thing of this world ('cast', 'station', 'coral', …), 'ui', 'hour', 'far', 'water' or null
        whatAt(cx, cy){
          const el = doc.elementFromPoint(cx, cy); if (el && el.closest && el.closest(UI_SEL)) return 'ui';
          const x = (cx - OX) / S, y = (cy - OY) / S, w = cur.whatAt(x, y);
          return w || (Math.abs(x - SUN.x) < DW * 0.17 && y < 76 ? 'hour' : hitFar(x, y) ? 'far' : y < SAND - 10 ? 'water' : null);
        },
        // a point of the far reef that a tap can reach now (client px), its roomiest first; null if there is none
        farXY(){
          for (const p of farSpots()){ const c = XY(p[1], p[2]); if (c.x > 6 && c.y > 6 && c.x < W - 6 && c.y < H - 6 && hook.whatAt(c.x, c.y) === 'far') return c; }
          return null;
        },
        crest(id, n){ const w = WORLDS[id || cur.id]; return w.reefL ? crestOf(c => w.drawShape(c), n || 64) : []; },            // a world's own reef and plants, in colour, where they stand
        farCrest(n){ return crestOf(c => drawSil(c, other(cur), FAR.f, 1), n || 64); },                                          // the far reef, as it is shown
        layout: () => Object.assign({ DW, narrow, CS, S, OX, OY, LD, left: Object.assign({}, LEFT), right: Object.assign({}, RIGHT), sun: SUN.x, world: cur.id }, cur.api.anchors()),
        perf: () => { const a = cur.bookStats(), b = other(cur).bookStats();
          return { dpr: DPR, DW, S, Q, pinned: qPin !== null, halfRate: perf.halfRate, gapEma: perf.gapEma, costEma: perf.costEma, frames: perf.frames, drawn: perf.drawn, bakes: perf.bakes, bakeMs: perf.bakeMs,
                   blits: perf.blits, live: perf.live, screens: perf.screens, cast: perf.cast, fx: perf.fx, books: a.nb, queue: a.queue, bookMP: (a.px + b.px) / 1e6, parkedBooks: b.nb, idle, idleMax: perf.idleMax, trips,
                   tripFrames: perf.tripN, tripMs: perf.tripN ? perf.tripSum / perf.tripN : 0, tripMax: perf.tripMax,
                   stepMs: Object.assign({}, stepMs) }; },
        rumi(){ summonRumi(); return !!window.ChibiWalker; },
        trio(){ summonRumi(); return !!window.ChibiWalker; },
        rumiLayer: () => rumiLayer,
      };
      // everything that belongs to ONE world (its cast, station, floor things, their tap points…) answers for the world we are in
      for (const k in WORLDS.a.api) if (!(k in hook)) hook[k] = function(){ return cur.api[k].apply(null, arguments); };
      window.BACKGROUNDS.reef4._test = hook;
      window._reef4 = hook;

      // ── the trio glides past in FLY mode every few minutes (an overlay above the canvas)
      const rumiLayer = doc.createElement('div');
      rumiLayer.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden';
      stage.appendChild(rumiLayer);
      let rumiPatrol = null;
      needRumi(() => {
        if (stopped || !window.ChibiWalker) return;
        rumiPatrol = window.ChibiWalker.patrol(rumiLayer, Object.assign({}, RUMI_FLY, { alternate: false, gapMin: 120000, gapMax: 240000, startDelay: 60000 + Math.random() * 120000 }));
      });

      resize();
      addEventListener('resize', resize);
      doc.addEventListener('click', onClick);
      rafId = requestAnimationFrame(frame);
      loadRigs(() => { if (stopped) return; rigsReady = !!window.SavKit; cur.recast(); other(cur).cast = false; idle = true; });

      return function cleanup(){
        stopped = true; trip = null;
        cancelAnimationFrame(rafId);
        removeEventListener('resize', resize);
        doc.removeEventListener('click', onClick);
        if (rumiPatrol){ try { rumiPatrol.stop(); } catch (e){} }
        if (window._reef4 === hook) delete window._reef4;
        if (window.BACKGROUNDS.reef4._test === hook) delete window.BACKGROUNDS.reef4._test;
        stage.innerHTML = '';
      };
    },
  };
})();
