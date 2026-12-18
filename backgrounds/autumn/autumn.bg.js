/* ── Autumn — a golden grove in the first days of the rains ─────────────────
   window.BACKGROUNDS.autumn = { skin:'autumn', aids:'autumn', init({stage}) → cleanup }

   A small clearing in a grove at the turn of the season, seen from the
   path. Built from zero in 2026-10 and REPAINTED in 2026-12 (every element
   redrawn — see "THE REPAINT" below); nothing shared with the other scenes
   but the rabbits' rig (the unicorn valley's BunnyRig, in the grove's own
   coats). The snails and the rabbits were redone once more in v10.46.

   THE PICTURE, back to front (design space 1600×900, horizon HZ = 560, the
   design width follows the window's aspect — see the RESPONSIVE note in
   init; `S` maps design → screen):
   · the SKY — a five-stop sky of the hour, a sun with a soft limb and slow
     rays that deepens to orange as it sinks, a shaded moon in a halo, a
     baked star field with a Milky Way and a few live twinklers, a shooting
     star now and then, high cirrus, cumulus with a lit top and a shadowed
     belly (each coloured by the hour), the skeins of MIGRATING STORKS
     (autumn is the migration over Israel) flapping and gliding in V's
   · the FAR HILLS — four ranges fading into the haze: soft relief on the
     far two (a lit shoulder and a shaded one on every swell, by the side
     the light is on), a ragged wood line and drifts of autumn colour on
     the second, fields and hedges on the third, mist pooled in every
     valley, the two nearest wooded in autumn colours with dark conifers
   · the GROVE — tall deciduous trees on BOTH sides of the clearing (the
     game card sits centre, so the middle stays low and calm): leaning
     trunks with root toes, bark plates, knots, moss and lichen, curved
     tapering boughs, and CROWNS built from leaf clumps in a ramp of tones
     per tree (gold, amber, flame, ruby) — a dark heart, lit tops, backlit
     rim leaves — baked once into one atlas per tree; every clump breathes
     with the wind and its LEAVES LET GO one at a time — more in a gust; and
     every time the scene starts, one tree on each side stands BARE already
     — live swaying twigs with a few last leaves and an empty nest, a thick
     carpet beneath. An OWL lives in a hollow of the big left trunk: asleep
     by day, wide-eyed after dusk
   · the GROUND — a meadow going straw-gold with greener patches, tufted
     grass, seed heads, autumn crocuses (סתוונית) and sternbergias
     (חלמונית), a winding dirt path with stones, a weathered split-rail
     fence with a red creeper and a dewy web, pumpkins at its foot, a mossy
     fallen log, a leaf carpet that THICKENS where leaves land, mushrooms,
     acorns, cones and chestnuts, cast shadows and sun flecks under every
     crown, puddles after the rain
   · the SEA SQUILLS (חצב, Drimia maritima — THE flower of the Israeli
     autumn): a bulb half out of the ground, a tall bare stalk and a spike
     of white six-point stars spiralling up it, open at the bottom and
     still buds at the tip, swaying, bees at the open flowers by day
   · the SNAILS — garden snails crawling along the ground AND up the trunks,
     leaving a glistening trail: a shell that is a true logarithmic spiral
     (six colourways, every whorl a rolled tube, pigment bands, a pale lip,
     a gloss), a body that glides in a wave (the head reaches, the tail
     follows), two eye stalks with big glossy eyes that sway and blink, two
     feelers, a smile. A little one trails after its mother and a ladybird
     rides a shell. Tapped, the eyes go in first, the head after, the shell
     trembles — then ONE eye peeks out and looks about before the rest
   · the RABBITS — a doe with her two kits and a loner in the front of the
     clearing (the unicorn valley's canvas rig in hazel, russet, fawn, cocoa
     and ash, lit by the hour like everything else): they hop, the kits
     scurry to keep behind their mother, they nibble an autumn crocus, stand
     up tall to look about, and after dark huddle and sleep
   · the K-POP TRIO — rumi, zoey and mira (characters/kpop/chibi-walker.js)
     stroll through the clearing together every 2–4 minutes, the first
     after 1–3; tap one → hearts and a zap, a jump or a fly-off
   · the HEDGEHOG — trundles across with a leaf, an apple or a mushroom on
     its quills, stops to sniff the air; tap → it rolls into a ball
   · the RAIN (יורה, the first rain): a short shower every few minutes — an
     overcast rolls in, the light cools, two depths of streaks, splashes,
     the ground darkens, the sun comes back and a soft double RAINBOW
     stands over the hills while the last drops fall
   · drifting seed fluff, golden dust and long shafts in the low sun, wisps
     of mist, fireflies after dark

   THE HOUR (`lookAt(tod)`, DAY_SEC = 300): keyed looks — DAWN (mist in
   the clearing), MORNING, NOON (a high pale sun), GOLDEN HOUR (long light
   through the crowns, every rim leaf lit from behind), SUNSET, DUSK, NIGHT
   (moon, stars, fireflies, the crowns in moonlight). Click the sun or the
   moon → the clock tweens to the next key.

   CLICKS (document listener filtered by UI_SEL): a tree → a GUST, a burst
   of leaves lets go from that crown (a bare tree leafs up); a snail → it
   tucks in and peeks out; the hedgehog → it curls up; the owl → it hoots;
   a RABBIT → a startled leap in a puff of leaves and a heart, the others
   stand up to look (asleep, they wake); a sea squill → a puff of bees and
   petals; the ground → a mushroom pops up where you tapped; the sky → a
   skein of storks; a cloud → a shower.

   THE REPAINT (2026-12) — how it stays cheap:
   · everything still is painted ONCE per layout in neutral daylight
     (ground, trunks, crown atlases, props, squills, leaf sheet, storks)
     and only RE-LIT per look by `hourBlend` — soft-light gold, rain grey,
     and after dark a wash under a MULTIPLY that keeps the contrast: rose
     and mauve while the light is still warm (sunset, dusk, dawn), moon
     blue at night (blue over gold turned the crowns green)
   · every tree is ONE atlas (trunk + boughs + filler foliage, then a cell
     per clump) painted for the side its light comes from — the sun's by
     day, the moon's by night. When the light changes sides the tree is
     painted for the other side and cross-faded; both sides are kept
     unless the atlas is big (ATLAS_KEEP)
   · the re-light runs only when the light signature changes (not on every
     clock step) — one tree a frame, the dear ones (a new side) spaced
     out; a JUMP of the hour (a hook, the first look) re-lights the whole
     grove at once. The sky, the hills (cached Path2D) and the ground's
     shadows follow the sun on every step
   · per frame: sky + far band + ground band + front are the only layer
     blits (trunks are per-tree sprites, landed leaves are stamped into
     the ground), the crown clumps come from the tree's atlas, the storks
     from a pose atlas, stars / rainbow / mist / moon / sun are sprites;
     the live vector actors (snails, hedgehog, owl, rabbits) take their
     colours of the hour from a cache; the snail shells are sprites
   · backing store capped at 1.5× and ~2.4 MP; the rAF loop drops to every
     2nd display frame while frames run long (first 1.2 s and the frames
     that paint a tree excluded); a stream of resizes rebuilds the scene
     once, when it settles.
   Hooks: window._aut = BACKGROUNDS.autumn._test (trio() sends the trio across now).  */
(function(){
  'use strict';
  const doc = document, TAU = Math.PI * 2;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const IS_TOUCH = !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches);
  // the rabbits are the unicorn valley's canvas rig (shared/critters.js, on the
  // savanna kit) — each file is loaded once and shared with the worlds that use it
  // (the attributes are the ones THEY look for, so nothing loads twice)
  const BASE = (function(){ const sc = doc.currentScript; return sc && sc.src ? sc.src.replace(/[^/]*$/, '') : 'backgrounds/autumn/'; })();
  function needScript(globalName, file, attr, cb){
    if (window[globalName]){ cb(); return; }
    const ex = doc.querySelector('script[data-unirig="' + globalName + '"],script[data-savrig="' + globalName + '"],script[data-pprig="' + globalName + '"]');
    if (ex){ ex.addEventListener('load', cb); ex.addEventListener('error', cb); return; }
    const sc = doc.createElement('script');
    sc.src = BASE + file; sc.setAttribute(attr, globalName);
    sc.onload = cb; sc.onerror = cb;
    doc.head.appendChild(sc);
  }
  const needRigs = cb => needScript('SavKit', '../shared/kit.js', 'data-savrig', () => needScript('BunnyRig', '../shared/critters.js', 'data-unirig', cb));
  // the K-pop trio (backgrounds/characters/kpop/chibi-walker.js; rumi, zoey, mira) — loaded once, shared with the worlds that use it
  function needChibi(cb){
    if (window.ChibiWalker){ cb(); return; }
    const ex = doc.querySelector('script[data-chibi-walker]');
    if (ex){ ex.addEventListener('load', cb); ex.addEventListener('error', cb); return; }
    const sc = doc.createElement('script');
    sc.src = BASE + '../characters/kpop/chibi-walker.js'; sc.setAttribute('data-chibi-walker', '1');
    sc.onload = cb; sc.onerror = cb;
    doc.head.appendChild(sc);
  }

  function hexc(c){
    if (Array.isArray(c)) return c;
    if (c[0] === '#'){ const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    const m = c.match(/[\d.]+/g); return [+m[0], +m[1], +m[2]];
  }
  const rgb = (c, a) => a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  function lg(g, x0, y0, x1, y1, st){ const gr = g.createLinearGradient(x0, y0, x1, y1); for (const s of st) gr.addColorStop(s[0], s[1]); return gr; }
  function rg(g, x, y, r0, r1, st){ const gr = g.createRadialGradient(x, y, r0, x, y, r1); for (const s of st) gr.addColorStop(s[0], s[1]); return gr; }
  function makeRng(seed){ let s = seed >>> 0; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // 1-D value noise — the wind, the mist, the ridgelines (seeded)
  const hash1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function noise1(x){ const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash1(i), hash1(i + 1), u); }
  const vnoise = (seed, x) => noise1(x + seed * 57.31);
  function mkCanvas(w, h){ const cv = doc.createElement('canvas'); cv.width = Math.max(1, Math.round(w)); cv.height = Math.max(1, Math.round(h)); return cv; }

  // ══════════════════════════════════════════════════════════════════════════
  // THE HOUR — keyed looks, blended
  // ══════════════════════════════════════════════════════════════════════════
  const DAY_SEC = 300;
  // sky: top / mid / horizon colours · warm: warmth of the light · daylight 0..1 ·
  // haze: colour of the far hills · cl / cs: the lit and the shadowed side of a cloud
  const KEYS = [
    { at: 0.00, name: 'dawn',    top: '#5F65A2', mid: '#DDA2B4', hz: '#FFD8AC', daylight: 0.45, warm: 0.55, haze: '#9A8CB8', mist: 0.75, stars: 0.15, moon: 0.2, sunA: 0.6,  cl: '#FFE2D0', cs: '#B497B8' },
    { at: 0.12, name: 'morning', top: '#7FB0E6', mid: '#BFDCF4', hz: '#F3E9D4', daylight: 0.92, warm: 0.25, haze: '#9DAACB', mist: 0.25, stars: 0,    moon: 0,   sunA: 0.9,  cl: '#FFFFFF', cs: '#C2D0E6' },
    { at: 0.30, name: 'noon',    top: '#5E9FE6', mid: '#A9D0F6', hz: '#E9EBE0', daylight: 1.0,  warm: 0.15, haze: '#A3B2CF', mist: 0,    stars: 0,    moon: 0,   sunA: 1.0,  cl: '#FFFFFF', cs: '#C6D4E8' },
    { at: 0.50, name: 'golden',  top: '#7F9FD4', mid: '#F4C88C', hz: '#FFD88C', daylight: 0.88, warm: 0.85, haze: '#B49AB0', mist: 0.08, stars: 0,    moon: 0,   sunA: 1.0,  cl: '#FFF1D2', cs: '#D8A48E' },
    { at: 0.64, name: 'sunset',  top: '#4D4E96', mid: '#E9846A', hz: '#FFB85A', daylight: 0.62, warm: 1.0,  haze: '#8C6E98', mist: 0.1,  stars: 0.05, moon: 0.2, sunA: 0.95, cl: '#FFC596', cs: '#A4658C' },
    { at: 0.74, name: 'dusk',    top: '#23285C', mid: '#6C5A90', hz: '#DC8E6E', daylight: 0.32, warm: 0.6,  haze: '#5A4E7A', mist: 0.2,  stars: 0.55, moon: 0.7, sunA: 0.4,  cl: '#B48EB0', cs: '#4A4272' },
    { at: 0.84, name: 'night',   top: '#070D2A', mid: '#16214C', hz: '#34406E', daylight: 0.12, warm: 0.0,  haze: '#2A3058', mist: 0.3,  stars: 1.0,  moon: 1.0, sunA: 0,    cl: '#56649A', cs: '#222C5C' },
    { at: 0.95, name: 'night',   top: '#070D2A', mid: '#16214C', hz: '#34406E', daylight: 0.12, warm: 0.0,  haze: '#2A3058', mist: 0.35, stars: 1.0,  moon: 1.0, sunA: 0,    cl: '#56649A', cs: '#222C5C' },
  ];
  const HOLD = 0.35;   // fraction of each gap held on the key before blending to the next
  function lookAt(tod){
    tod = ((tod % 1) + 1) % 1;
    let i = KEYS.length - 1;
    for (let k = 0; k < KEYS.length; k++) if (KEYS[k].at <= tod) i = k;
    const A = KEYS[i], B = KEYS[(i + 1) % KEYS.length];
    const span = ((B.at - A.at) + 1) % 1 || 1;
    const w = smooth(clamp01(((tod - A.at) / span - HOLD) / (1 - HOLD)));
    return blend(A, B, w);
  }
  function blend(A, B, w){
    const o = { name: w < 0.5 ? A.name : B.name };
    for (const k in A){
      if (k === 'at' || k === 'name') continue;
      const a = A[k], b = B[k];
      o[k] = typeof a === 'number' ? lerp(a, b, w) : mixc(hexc(a), hexc(b), w);
    }
    return o;
  }
  // the rain cools and dims the whole look at once (never per layer — it doubles up)
  function rainify(L0, k){
    if (k <= 0) return L0;
    const L = Object.assign({}, L0), grey = [150, 158, 172], dark = [60, 66, 84];
    L.top = mixc(L0.top, dark, 0.55 * k); L.mid = mixc(L0.mid, grey, 0.6 * k); L.hz = mixc(L0.hz, grey, 0.5 * k);
    L.haze = mixc(L0.haze, grey, 0.45 * k);
    L.cl = mixc(L0.cl, [156, 162, 174], 0.7 * k); L.cs = mixc(L0.cs, [86, 92, 108], 0.8 * k);
    L.daylight = L0.daylight * (1 - 0.45 * k); L.warm = L0.warm * (1 - 0.7 * k); L.sunA = L0.sunA * (1 - 0.9 * k);
    L.stars = L0.stars * (1 - k); L.moon = L0.moon * (1 - 0.8 * k); L.mist = L0.mist + 0.25 * k;
    return L;
  }

  window.BACKGROUNDS = window.BACKGROUNDS || {};
  window.BACKGROUNDS.autumn = {
    skin: 'autumn',
    aids: 'autumn',
    preload(){ needRigs(function(){}); },
    init({ stage }){
      let stopped = false, rafId = 0, t0 = null, lastT = 0;
      stage.innerHTML = ''; stage.style.overflow = 'hidden';
      const canvas = doc.createElement('canvas');
      canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%';
      stage.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      const UI_SEL = '.wrap,button,input,select,textarea,#particles,.special-uni,#games-menu,#theme-menu,#fw-ov,#sad-ov,#report-ov,#settings-ov,#parent-ov';

      // ── the stage ──
      // RESPONSIVE: the design height is fixed at 900, the design WIDTH follows
      // the window's aspect so nothing is cropped (1600 on 16:9, ~1200 on a
      // landscape tablet, ~675 portrait, ~415 phone). Trees keep their 1600-space
      // x and go through AX(): left things hold to the left edge, right things to
      // the right, the middle compresses. Below DW 1000 the grove is re-planted by
      // layoutGrove(): one big tree each side, everything a fraction of the width.
      const DW0 = 1600, DH = 900, HZ = 560;
      let DW = DW0, AXK = 1, layoutDW = -1, narrow = false;
      const AX = x => x < 640 ? x * AXK : x >= 1000 ? DW - (DW0 - x) * AXK : DW / 2 + (x - 800) * AXK;
      const pickDPR = () => Math.max(0.75, Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6 / Math.max(1, innerWidth * innerHeight))));
      let DPR = pickDPR(), W = 0, H = 0, S = 1, OX = 0, OY = 0;
      let BK = 1, PK = 1;                     // bake scale (device px per design px) of the big sprites / of the small props
      const perf = { gapEma: 16.7, costEma: 0, halfRate: IS_TOUCH, frames: 0, drawn: 0 };
      const PROF = { frames: 0, repaints: 0, retints: 0 }; let profT = 0; const PMAX = {};
      const mark = k => { const n = performance.now(); const d = n - profT; PROF[k] = (PROF[k] || 0) + d; if (d > (PMAX[k] || 0)) PMAX[k] = d; profT = n; };

      // ── the clock ──
      let tod = 0.52, todSpeed = 1, todTween = null;        // boot: the golden hour — the grove at its best
      let L = lookAt(tod), lookKey = -1, tintSig = '';
      // the rain's state lives here so every painter can read it (the shower itself is further down)
      const RAIN = { phase: 'clear', k: 0, target: 0, t0: 0, dur: 16, nextAt: 95 + Math.random() * 60, rainbow: 0, count: 0 };
      let wet = 0;

      // ── layers: a BAND is a strip of the screen (design rows y0..y1) with its own canvas ──
      function makeBand(y0d, y1d, k){
        const sy0 = y0d == null ? 0 : Math.max(0, Math.floor(OY + y0d * S)), sy1 = y1d == null ? H : Math.min(H, Math.ceil(OY + y1d * S));
        const h = Math.max(1, sy1 - sy0), d = DPR * (k || 1), cv = mkCanvas(W * d, h * d);
        return { cv, cx: cv.getContext('2d'), sy0, h, d };
      }
      const toDesign = (B, g) => (g || B.cx).setTransform(B.d * S, 0, 0, B.d * S, B.d * OX, B.d * (OY - B.sy0));
      const toScreen = (B, g) => (g || B.cx).setTransform(B.d, 0, 0, B.d, 0, -B.d * B.sy0);
      const blit = B => ctx.drawImage(B.cv, 0, B.sy0, W, B.h);
      let skyL = null, farL = null, groundBase = null, groundL = null, frontL = null;

      // ── soft glow sprites ──
      const SPR = {};
      function sprite(name){
        if (SPR[name]) return SPR[name];
        const cv = mkCanvas(128, 128), g = cv.getContext('2d');
        const col = { white: '255,255,255', warm: '255,228,170', sun: '255,214,140', gold: '255,190,90', blue: '180,200,255', shade: '20,14,8', green: '190,255,120' }[name] || '255,255,255';
        g.fillStyle = rg(g, 64, 64, 0, 64, [[0, 'rgba(' + col + ',1)'], [0.3, 'rgba(' + col + ',0.4)'], [1, 'rgba(' + col + ',0)']]);
        g.fillRect(0, 0, 128, 128);
        return (SPR[name] = cv);
      }
      const glow = (g, name, x, y, r, a) => { if (a <= 0.003) return; g.globalAlpha = a > 1 ? 1 : a; g.drawImage(sprite(name), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };

      // ══════════════════════════════════════════════════════════════════════
      // THE LIGHT OF THE HOUR on anything painted in neutral daylight
      // ══════════════════════════════════════════════════════════════════════
      // on a canvas: gold soft-light at the golden hour, grey in the rain, and after
      // dark a wash toward moon-blue under a MULTIPLY (it keeps the picture's contrast)
      const NIGHT_WASH = [72, 88, 140], NIGHT_MUL = [88, 102, 190], DUSK_WASH = [150, 84, 96], DUSK_MUL = [208, 130, 118];
      // …while the light is still warm (sunset, dusk, dawn) the dark comes on rose and mauve, not blue — blue over gold turns the crowns green
      const duskK = () => clamp01(L.warm * L.daylight * 1.6), darkWash = () => mixc(NIGHT_WASH, DUSK_WASH, duskK()), darkMul = nk => mixc([255, 255, 255], mixc(NIGHT_MUL, DUSK_MUL, duskK()), nk);
      function hourBlend(g, x, y, w, h){
        g.globalAlpha = 1;
        if (L.warm > 0.02){
          g.globalCompositeOperation = 'soft-light'; g.fillStyle = rgb([255, 140, 40], 0.6 * L.warm); g.fillRect(x, y, w, h);
          g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgb([255, 176, 84], 0.09 * L.warm); g.fillRect(x, y, w, h);
        }
        if (RAIN.k > 0.02){ g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgb([104, 112, 128], 0.30 * RAIN.k); g.fillRect(x, y, w, h); }
        const nk = 1 - L.daylight;
        if (nk > 0.02){
          g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgb(darkWash(), 0.54 * nk); g.fillRect(x, y, w, h);
          g.globalCompositeOperation = 'multiply'; g.fillStyle = rgb(darkMul(nk)); g.fillRect(x, y, w, h);
        }
        g.globalCompositeOperation = 'source-over';
      }
      // a neutral sprite → its copy in the light of the hour (the alpha is restored: blend modes paint the empty pixels too)
      function tintSprite(src, dst){
        const g = dst.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        g.clearRect(0, 0, dst.width, dst.height); g.drawImage(src, 0, 0);
        hourBlend(g, 0, 0, dst.width, dst.height);
        g.globalCompositeOperation = 'destination-in'; g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-over';
        return dst;
      }
      // the same light on one colour — for everything drawn live as vectors
      function hourCol(c){
        if (L.warm > 0.02) c = mixc(c, [255, 166, 66], 0.17 * L.warm);
        if (RAIN.k > 0.02) c = mixc(c, [104, 112, 128], 0.30 * RAIN.k);
        const nk = 1 - L.daylight;
        if (nk > 0.02){ const m = darkMul(nk); c = mixc(c, darkWash(), 0.54 * nk); c = [c[0] * m[0] / 255, c[1] * m[1] / 255, c[2] * m[2] / 255]; }
        return c;
      }
      // which side the light comes from at design x, its colour and strength — the sun by day, the moon by night
      function lightSide(x){
        const sp = sunPos(tod);
        if (sp.up && L.sunA > 0.1) return { s: sp.x < x ? 1 : -1, col: mixc([255, 240, 200], [255, 190, 110], L.warm), a: 0.36 * L.sunA * L.daylight * (1 - 0.8 * RAIN.k), sh: 0.26 * (1 - 0.6 * RAIN.k), low: clamp01((sp.y - 200) / 330) };
        const mp = moonPos(tod);
        if (mp.up && L.moon > 0.1) return { s: mp.x < x ? 1 : -1, col: [176, 200, 255], a: 0.26 * L.moon, sh: 0.22, low: clamp01((mp.y - 200) / 330) };
        return { s: 1, col: [255, 255, 255], a: 0, sh: 0, low: 0 };
      }
      // ── the wind: one slow gust value every element leans to, plus a live gust ──
      let gustAmp = 0, gustT0 = -99, gustX = 0;
      function wind(t){ return 0.25 + 0.55 * noise1(t * 0.13) + 0.2 * noise1(t * 0.61 + 7); }
      // a tap's puff: it only pushes the leaves already falling right next to it;
      // the shake itself belongs to the ONE tree / squill that was tapped (kickOf)
      function gustAt(x, t, amp){ gustAmp = amp; gustT0 = t; gustX = x; }
      // how hard a tapped thing is still shaking: 1 at the tap, dying out in ~3 s
      function kickOf(o, t, rate){ return o.kickT == null ? 0 : Math.exp(-(t - o.kickT) * rate); }

      // ══════════════════════════════════════════════════════════════════════
      // THE SKY — sun, moon, stars, clouds, the storks, the far hills
      // ══════════════════════════════════════════════════════════════════════
      // the sun rises on the left at dawn and sets on the right (an autumn sun:
      // low all day); the moon follows the same arc through the night
      function arcPos(k, top){ const a = Math.PI * (1 - clamp01(k)); const x = DW / 2 + Math.cos(a) * DW * 0.4; const y = HZ - 30 - Math.sin(a) * top; return { x, y }; }
      function sunPos(tod){ const k = tod / 0.72; const p = arcPos(k, 400); p.up = tod < 0.74; return p; }
      function moonPos(tod){ const k = (tod - 0.72) / 0.30; const p = arcPos(k, 330); p.up = tod > 0.70 || tod < 0.02; return p; }

      // the star field, baked: a Milky Way, a few hundred stars in four tints, glints on the bright ones
      let starCv = null; const TWINK = [];
      function bakeStars(){
        const k = clamp(S * DPR, 0.75, 1.5), cv = mkCanvas(DW * k, 600 * k), g = cv.getContext('2d'), r = makeRng(77);
        g.scale(k, k);
        for (let i = 0; i < 28; i++){ const u = i / 27, x = DW * (0.1 + 0.72 * u) + (r() - 0.5) * 70, y = 20 + u * 500 + (r() - 0.5) * 50, rad = 70 + r() * 100; g.globalAlpha = 0.05 + r() * 0.06; g.drawImage(sprite('blue'), x - rad, y - rad, rad * 2, rad * 2); }
        g.globalAlpha = 1;
        g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath();
        for (let i = 0; i < 460; i++){ const u = r(), off = (r() + r() + r() - 1.5) * 96, x = DW * (0.1 + 0.72 * u) + off, y = 20 + u * 500 - off * 0.5 + (r() - 0.5) * 24, s = 0.35 + r() * 0.5; g.moveTo(x + s, y); g.arc(x, y, s, 0, TAU); }
        g.fill();
        const cols = ['255,255,255', '208,224,255', '255,244,214', '255,226,226'];
        for (let i = 0; i < 250; i++){
          const x = r() * DW, y = Math.pow(r(), 1.25) * 570, s = 0.5 + Math.pow(r(), 3) * 1.7, a = 0.45 + r() * 0.55;
          g.fillStyle = 'rgba(' + cols[(r() * 4) | 0] + ',' + a.toFixed(2) + ')'; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
          if (s > 1.5){ g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x - s * 3.4, y); g.lineTo(x + s * 3.4, y); g.moveTo(x, y - s * 3.4); g.lineTo(x, y + s * 3.4); g.stroke(); }
        }
        starCv = cv;
        TWINK.length = 0; for (let i = 0; i < (narrow ? 12 : 22); i++) TWINK.push({ x: r() * DW, y: r() * 400, s: 3 + r() * 4, ph: r() * TAU, f: 0.6 + r() * 2.2 });
      }
      const SHOOT = { on: false, t0: 0, x: 0, y: 0, vx: 0, vy: 0, n: 0 }; let nextShootAt = 16;
      function startShoot(t){ SHOOT.on = true; SHOOT.t0 = t; SHOOT.x = DW * (0.15 + Math.random() * 0.6); SHOOT.y = 30 + Math.random() * 170; SHOOT.vx = (Math.random() < 0.5 ? -1 : 1) * (240 + Math.random() * 170); SHOOT.vy = 110 + Math.random() * 90; SHOOT.n++; }
      function drawStars(g, t){
        const a = L.stars; if (a <= 0.01){ SHOOT.on = false; return; }
        g.globalAlpha = a; g.drawImage(starCv, 0, 0, DW, 600); g.globalAlpha = 1;
        const spr = sprite('white');
        for (const s of TWINK){ const tw = 0.5 + 0.5 * Math.sin(t * s.f + s.ph), rr = s.s * (0.7 + 0.5 * tw); g.globalAlpha = a * (0.25 + 0.75 * tw); g.drawImage(spr, s.x - rr, s.y - rr, rr * 2, rr * 2); }
        g.globalAlpha = 1;
        // a shooting star crosses now and then
        if (!SHOOT.on){ if (a > 0.6 && t > nextShootAt && RAIN.k < 0.1) startShoot(t); return; }
        const k = (t - SHOOT.t0) / 0.9; if (k >= 1){ SHOOT.on = false; nextShootAt = t + 14 + Math.random() * 26; return; }
        const x = SHOOT.x + SHOOT.vx * k, y = SHOOT.y + SHOOT.vy * k, tl = 0.24 * Math.min(1, k * 3), x0 = x - SHOOT.vx * tl, y0 = y - SHOOT.vy * tl, al = Math.sin(Math.PI * k) * a;
        const gr = g.createLinearGradient(x0, y0, x, y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,236,' + al.toFixed(3) + ')');
        g.strokeStyle = gr; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
        glow(g, 'white', x, y, 11, al * 0.9);
      }

      // the sun: a disc with a soft limb (a pale one high up, an orange one low down, cross-faded) + slow rays
      let sunHi = null, sunLo = null, sunRays = null, moonCv = null;
      function bakeSun(low){
        const cv = mkCanvas(256, 256), g = cv.getContext('2d');
        const c = low ? [[255, 246, 200], [255, 214, 124], [255, 170, 84]] : [[255, 255, 244], [255, 246, 196], [255, 228, 144]];
        g.fillStyle = rg(g, 128, 128, 0, 128, [[0, rgb(c[0])], [0.32, rgb(c[1])], [0.47, rgb(c[2])], [0.5, rgb(c[2], 0.6)], [0.56, rgb(c[2], 0.24)], [0.76, rgb(c[2], 0.07)], [1, rgb(c[2], 0)]]);
        g.fillRect(0, 0, 256, 256); return cv;
      }
      function bakeRays(){
        const cv = mkCanvas(256, 256), g = cv.getContext('2d'), r = makeRng(9);
        g.translate(128, 128);
        for (let i = 0; i < 18; i++){
          const a = i / 18 * TAU + (r() - 0.5) * 0.2, wd = 0.025 + r() * 0.04, len = 70 + r() * 58;
          g.fillStyle = rg(g, 0, 0, 30, len, [[0, 'rgba(255,236,180,.5)'], [1, 'rgba(255,236,180,0)']]);
          g.beginPath(); g.moveTo(Math.cos(a - wd) * 30, Math.sin(a - wd) * 30); g.lineTo(Math.cos(a) * len, Math.sin(a) * len); g.lineTo(Math.cos(a + wd) * 30, Math.sin(a + wd) * 30); g.closePath(); g.fill();
        }
        return cv;
      }
      function bakeMoon(){
        const cv = mkCanvas(160, 160), g = cv.getContext('2d'), R = 56, cx = 80, cy = 80;
        g.fillStyle = rg(g, cx - 14, cy - 16, 4, R * 1.15, [[0, '#FFFDF0'], [0.6, '#F2EEDC'], [1, '#D6D3C6']]); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
        g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
        g.fillStyle = 'rgba(166,168,176,.36)';
        for (const [x, y, rx, ry, a] of [[-18, -14, 17, 13, 0.3], [10, -22, 12, 9, -0.2], [-4, 12, 20, 13, 0.5], [22, 6, 10, 13, 0.1], [-26, 16, 8, 10, 0]]){ g.beginPath(); g.ellipse(cx + x, cy + y, rx, ry, a, 0, TAU); g.fill(); }
        g.strokeStyle = 'rgba(150,150,160,.34)'; g.lineWidth = 1.2; g.fillStyle = 'rgba(255,255,250,.5)';
        for (const [x, y, rr] of [[26, -28, 5], [-32, -2, 4], [14, 30, 6], [-10, 34, 3.5], [34, 18, 3]]){ g.beginPath(); g.arc(cx + x, cy + y, rr, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx + x - 1, cy + y - 1, rr * 0.5, 0, TAU); g.fill(); }
        g.fillStyle = rg(g, cx + R * 1.5, cy + R * 0.3, R * 0.9, R * 2.0, [[0, 'rgba(40,50,90,.5)'], [1, 'rgba(40,50,90,0)']]); g.fillRect(0, 0, 160, 160);
        g.restore(); return cv;
      }
      function drawSunMoon(g, t){
        const sp = sunPos(tod);
        if (sp.up && L.sunA > 0.01){
          const low = clamp01((sp.y - 200) / 330), lo = Math.max(low, L.warm * 0.8), rd = 34 + low * 10, D = rd * 4;      // 0 high … 1 at the horizon
          glow(g, 'warm', sp.x, sp.y, 270 + low * 130, L.sunA * (0.34 + 0.36 * L.warm));
          glow(g, 'sun', sp.x, sp.y, 130, L.sunA * 0.55);
          const ra = L.sunA * (0.5 - 0.3 * low) * (1 - RAIN.k);
          if (ra > 0.02){ g.save(); g.translate(sp.x, sp.y); g.rotate(t * 0.03); g.globalAlpha = ra; g.drawImage(sunRays, -rd * 3.4, -rd * 3.4, rd * 6.8, rd * 6.8); g.restore(); }
          if (lo < 0.98){ g.globalAlpha = L.sunA * (1 - lo); g.drawImage(sunHi, sp.x - D / 2, sp.y - D / 2, D, D); }
          if (lo > 0.02){ g.globalAlpha = L.sunA * (lo < 0.98 ? lo : 1); g.drawImage(sunLo, sp.x - D / 2, sp.y - D / 2, D, D); }
          g.globalAlpha = 1;
        }
        const mp = moonPos(tod);
        if (mp.up && L.moon > 0.01){
          glow(g, 'blue', mp.x, mp.y, 170, L.moon * 0.4);
          glow(g, 'white', mp.x, mp.y, 60, L.moon * 0.28);
          g.globalAlpha = L.moon; g.drawImage(moonCv, mp.x - 40, mp.y - 40, 80, 80); g.globalAlpha = 1;
        }
      }

      // clouds — each baked as a BODY (the shadowed mass) and a LIT cap; the hour colours the two apart
      const CLOUDS = []; let cloudTmp = null, overcastCv = null;
      function bakeCloud(seed, w, h, kind){
        const r = makeRng(seed), q = kind === 'cirrus' ? 0.5 : 0.75, bw = Math.max(8, Math.round(w * q)), bh = Math.max(8, Math.round(h * q));
        const body = mkCanvas(bw, bh), g = body.getContext('2d');
        if (kind === 'cirrus'){                                   // high streaks, combed by the wind
          for (let i = 0; i < 8; i++){
            const x = bw * (0.16 + 0.68 * r()), y = bh * (0.25 + 0.5 * r()), rx = bw * (0.2 + 0.2 * r()), ry = bh * (0.05 + 0.08 * r());
            g.save(); g.translate(x, y); g.rotate(-0.1 + (r() - 0.5) * 0.12); g.scale(rx, ry);
            g.fillStyle = rg(g, 0, 0, 0, 1, [[0, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
          }
          return { body, lit: null };
        }
        // a cumulus: three tiers of puffs heaped on a flat base — a wide row, a shorter one on it, a crown
        const puffs = [], base = bh * 0.86, n = 6 + Math.floor(r() * 3), m = 3 + Math.floor(r() * 2), lean = (r() - 0.5) * 0.16;
        const tier = (cnt, x0, x1, y, r0, r1) => { for (let i = 0; i < cnt; i++){ const u = cnt > 1 ? i / (cnt - 1) : 0.5, rad = bh * (r0 + (r1 - r0) * r()) * (0.82 + 0.3 * Math.sin(Math.PI * u)); puffs.push({ x: bw * (x0 + (x1 - x0) * u + (r() - 0.5) * 0.04), y: y(rad) + (r() - 0.5) * bh * 0.04, r: rad }); } };
        tier(1 + (r() < 0.5 ? 1 : 0), 0.42 + lean, 0.58 + lean, () => base - bh * 0.58, 0.2, 0.25);
        tier(m, 0.27 + lean * 0.6, 0.73 + lean * 0.6, () => base - bh * 0.36, 0.2, 0.27);
        tier(n, 0.11, 0.89, rad => base - rad * 0.66, 0.15, 0.2);
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(bw / 2, base - bh * 0.2, bw * 0.34, bh * 0.22, 0, 0, TAU); g.fill();
        for (const p of puffs){ g.fillStyle = rg(g, p.x, p.y, 0, p.r, [[0, 'rgba(255,255,255,1)'], [0.93, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]); g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
        g.globalCompositeOperation = 'destination-out';           // a flat, soft base
        g.fillStyle = lg(g, 0, base - bh * 0.03, 0, base + bh * 0.05, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); g.fillRect(0, base - bh * 0.03, bw, bh);
        g.globalCompositeOperation = 'source-over';
        // the LIT part: everything but the belly, and puff by puff (back to front) a shaded underside,
        // so the heap reads as rounded masses and the silhouette stays the lit colour all the way round
        const lit = mkCanvas(bw, bh), gl = lit.getContext('2d');
        gl.fillStyle = '#fff'; gl.fillRect(0, 0, bw, bh);
        for (const p of puffs){
          gl.globalCompositeOperation = 'destination-out';
          gl.fillStyle = rg(gl, p.x, p.y + p.r * 0.6, p.r * 0.1, p.r * 1.05, [[0, 'rgba(0,0,0,.44)'], [0.6, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,0)']]); gl.beginPath(); gl.arc(p.x, p.y + p.r * 0.6, p.r * 1.05, 0, TAU); gl.fill();
          gl.globalCompositeOperation = 'source-over';
          gl.fillStyle = lg(gl, 0, p.y - p.r, 0, p.y + p.r * 0.25, [[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,.7)'], [1, 'rgba(255,255,255,0)']]); gl.beginPath(); gl.arc(p.x, p.y, p.r * 0.985, 0, TAU); gl.fill();
        }
        gl.globalCompositeOperation = 'destination-out';
        gl.fillStyle = lg(gl, 0, base - bh * 0.34, 0, base, [[0, 'rgba(0,0,0,0)'], [0.6, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,.94)']]); gl.fillRect(0, base - bh * 0.34, bw, bh);
        gl.globalCompositeOperation = 'destination-in'; gl.drawImage(body, 0, 0);
        return { body, lit };
      }
      function buildClouds(){
        CLOUDS.length = 0; const r = makeRng(31), sc = clamp(DW / 1150, 0.55, 1), sun = sunPos(0.52);
        // nothing may sit on the open sky's tap point (a tap on a cloud is a shower, not storks) nor on
        // the sun of the first look when the scene starts
        const bad = (x, y, w, h) => (y < 150 && y + h > 96 && x < DW / 2 + 50 && x + w > DW / 2 - 120) || (y < sun.y + 70 && y + h > sun.y - 70 && x < sun.x + 90 && x + w > sun.x - 90);
        const add = (kind, x0, y, w, h, v, a, seed, span) => {
          let x = x0;
          if (kind !== 'cirrus'){ for (let i = 0; i < 12 && bad(x, y, w, h); i++) x = r() * (DW + span) - span / 2; if (bad(x, y, w, h)) x = -w - 60; }
          const b = bakeCloud(seed, w, h, kind); CLOUDS.push({ kind, x, y, w, h, v, a, body: b.body, lit: b.lit, cvT: mkCanvas(b.body.width, b.body.height) });
        };
        for (let i = 0; i < 3; i++) add('cirrus', r() * DW - 100, 14 + r() * 120, (430 + r() * 300) * sc, 76 + r() * 40, 1.5 + r() * 2, 0.55 + r() * 0.25, 300 + i, 0);
        for (let i = 0; i < 3; i++){ const w = (150 + r() * 120) * sc; add('cumulus', r() * (DW + 300) - 150, 330 + r() * 80, w, w * (0.38 + r() * 0.08), 3 + r() * 3, 0.8, 200 + i, 300); }   // small, low over the hills
        for (let i = 0; i < 4; i++){ const w = (300 + r() * 250) * sc; add('cumulus', r() * (DW + 400) - 200, 40 + r() * 190, w, w * (0.42 + r() * 0.1), 6 + r() * 7, 0.97, 100 + i, 400); }
        let mw = 8, mh = 8; for (const C of CLOUDS){ mw = Math.max(mw, C.body.width); mh = Math.max(mh, C.body.height); }
        cloudTmp = mkCanvas(mw, mh);
        // the overcast that rolls in with the rain: a ceiling of heavy bellies
        overcastCv = mkCanvas(512, 150); const g = overcastCv.getContext('2d'), ro = makeRng(57);
        for (let i = 0; i < 26; i++){ const x = ro() * 512, y = 10 + ro() * 70, rad = 46 + ro() * 50; g.fillStyle = rg(g, x, y - rad * 0.2, 0, rad, [[0, 'rgba(122,128,146,.95)'], [0.6, 'rgba(98,104,124,.8)'], [1, 'rgba(84,90,110,0)']]); g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); }
        g.fillStyle = lg(g, 0, 0, 0, 60, [[0, 'rgba(70,76,96,.9)'], [1, 'rgba(70,76,96,0)']]); g.fillRect(0, 0, 512, 60);
      }
      // the hour on the clouds: the body takes the shadow colour, the cap the lit colour
      function tintClouds(){
        const tg = cloudTmp.getContext('2d');
        for (const C of CLOUDS){
          const w = C.body.width, h = C.body.height, g = C.cvT.getContext('2d');
          g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.drawImage(C.body, 0, 0);
          g.globalCompositeOperation = 'source-in'; g.fillStyle = rgb(C.lit ? L.cs : mixc(L.cl, L.cs, 0.25)); g.fillRect(0, 0, w, h);
          if (C.lit){
            tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, w, h); tg.drawImage(C.lit, 0, 0);
            tg.globalCompositeOperation = 'source-in'; tg.fillStyle = rgb(L.cl); tg.fillRect(0, 0, w, h);
            g.globalCompositeOperation = 'source-atop'; g.drawImage(cloudTmp, 0, 0, w, h, 0, 0, w, h);
          }
          g.globalCompositeOperation = 'source-over';
        }
      }
      function drawClouds(g, t){
        const w = wind(t), day = L.daylight;
        for (const C of CLOUDS){
          C.x += (C.v + w * (C.kind === 'cirrus' ? 2 : 10)) * frameDt * (0.5 + 0.5 * day); if (C.x > DW + 220) C.x = -C.w - 100;
          g.globalAlpha = C.a * (C.kind === 'cirrus' ? (0.3 + 0.7 * day) * (1 - RAIN.k * 0.8) : 0.82 + 0.18 * day);
          g.drawImage(C.cvT, C.x, C.y, C.w, C.h);
        }
        if (RAIN.k > 0.02){ g.globalAlpha = Math.min(1, RAIN.k * 0.9) * (0.45 + 0.55 * day); const off = (t * 9) % 200; g.drawImage(overcastCv, -260 + off, -34, DW + 520, 250); }
        g.globalAlpha = 1;
      }

      // the storks — skeins crossing high up: each bird on its own beat, flapping a while and gliding a while
      const SKEINS = []; let nextSkeinAt = 14;
      function launchSkein(){
        const dir = Math.random() < 0.5 ? 1 : -1, n = 7 + Math.floor(Math.random() * 7), y = 80 + Math.random() * 150;
        const sp = 42 + Math.random() * 20, size = 0.8 + Math.random() * 0.5;
        const birds = [];
        for (let i = 0; i < n; i++){
          const side = i % 2 ? 1 : -1, rank = Math.ceil(i / 2);
          birds.push({ dx: -rank * 46 * dir, dy: side * rank * 19 * (i ? 1 : 0) + (i ? (Math.random() - 0.5) * 6 : 0), ph: Math.random() * TAU, f: 2.0 + Math.random() * 0.7, wob: Math.random() * TAU });
        }
        SKEINS.push({ x: dir > 0 ? -340 : DW + 340, y, dir, sp, size, birds, t0: lastT, ph: Math.random() * TAU });
      }
      // one white stork in side view (flying right): long neck and red bill out front, red legs
      // trailing, white wings with black flight feathers; `up` = the wing beat, 1 raised … −1 down
      function drawStork(g, x, y, s, up, dir, cw, cg, ck, cr){
        g.save(); g.translate(x, y); g.scale(dir * s, s);
        const wing = (u, far) => {
          const Ln = far ? 26 : 30, ty = -u * Ln, sw = 5 + 3 * Math.abs(u);
          g.fillStyle = far ? cg : cw;
          g.beginPath(); g.moveTo(7, -1); g.quadraticCurveTo(4, ty * 0.55 - 2, -sw + 2, ty - 1); g.lineTo(-sw - 7, ty * 0.92); g.quadraticCurveTo(-9, ty * 0.45 + 1, -8, 0); g.closePath(); g.fill();
          g.fillStyle = ck;
          g.beginPath(); g.moveTo(-1.5, ty * 0.42); g.quadraticCurveTo(-2, ty * 0.75, -sw + 2, ty - 1); g.lineTo(-sw - 7, ty * 0.92); g.quadraticCurveTo(-9, ty * 0.45 + 1, -8, 0); g.lineTo(-4, ty * 0.12); g.closePath(); g.fill();
        };
        wing(up * 0.85 + 0.08, true);
        g.strokeStyle = cr; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-11, 1.2); g.lineTo(-31, 3.2); g.moveTo(-11, 2); g.lineTo(-30, 4.6); g.stroke();
        g.fillStyle = ck; g.beginPath(); g.moveTo(-10, -2); g.lineTo(-19, -0.5); g.lineTo(-10, 2.5); g.closePath(); g.fill();
        g.fillStyle = cw; g.beginPath(); g.ellipse(0, 0, 12.5, 4.4, -0.05, 0, TAU); g.fill();
        g.beginPath(); g.moveTo(9, -3); g.quadraticCurveTo(18, -4.6, 27, -4.7); g.quadraticCurveTo(30.5, -3.4, 27, -1.6); g.quadraticCurveTo(18, -0.6, 9, 2.4); g.closePath(); g.fill();
        g.fillStyle = cr; g.beginPath(); g.moveTo(28.5, -4.3); g.lineTo(42, -2.4); g.lineTo(28.5, -1.9); g.closePath(); g.fill();
        g.fillStyle = ck; g.beginPath(); g.arc(26.6, -3.4, 0.8, 0, TAU); g.fill();
        wing(up, false);
        g.restore();
      }
      // …baked: STORK_N wing poses × the two headings in one atlas, re-lit with the hour like every other
      // sprite — a skein is a dozen blits a frame, not a hundred paths
      const STORK_N = 12, SCW = 82, SCH = 70; let storkCv = null, storkT = null, storkW = 0, storkH = 0;
      function bakeStorks(){
        storkW = Math.ceil(SCW * PK); storkH = Math.ceil(SCH * PK);
        storkCv = mkCanvas(STORK_N * storkW, 2 * storkH); storkT = mkCanvas(storkCv.width, storkCv.height);
        const g = storkCv.getContext('2d');
        for (let d = 0; d < 2; d++) for (let i = 0; i < STORK_N; i++){
          g.save(); g.beginPath(); g.rect(i * storkW, d * storkH, storkW, storkH); g.clip(); g.translate(i * storkW, d * storkH); g.scale(PK, PK);
          drawStork(g, d ? 46 : 36, 35, 1, -1 + 2 * i / (STORK_N - 1), d ? -1 : 1, '#F8F5EE', '#D4D4D6', '#2C2C32', '#DE422C');
          g.restore();
        }
      }
      function drawSkeins(g, t){
        if (!SKEINS.length) return;
        for (let i = SKEINS.length - 1; i >= 0; i--){
          const K = SKEINS[i]; K.x += K.dir * K.sp * frameDt;
          if ((K.dir > 0 && K.x > DW + 380) || (K.dir < 0 && K.x < -380)){ SKEINS.splice(i, 1); continue; }
          g.globalAlpha = 0.3 + 0.7 * L.daylight;
          for (const b of K.birds){
            const gl = smooth(clamp01(Math.sin(t * 0.33 + K.ph + b.wob * 0.15) * 2.4 - 1.1));               // 0 flapping … 1 gliding
            const up = lerp(Math.sin(t * b.f * Math.PI + b.ph), 0.24 + 0.05 * Math.sin(t * 1.3 + b.ph), gl);
            const pi = clamp(Math.round((up + 1) * 0.5 * (STORK_N - 1)), 0, STORK_N - 1), d = K.dir > 0 ? 0 : 1, s = K.size * 0.62;
            g.drawImage(storkT, pi * storkW, d * storkH, storkW, storkH, K.x + b.dx + Math.sin(t * 0.7 + b.wob) * 3 - (d ? 46 : 36) * s, K.y + b.dy + Math.sin(t * 0.9 + b.wob) * 2.5 - up * 1.5 - 35 * s, storkW / PK * s, storkH / PK * s);
          }
          g.globalAlpha = 1;
        }
      }

      // ── the baked sky (gradient + the glow of the hour) ──
      function paintSkyL(){
        const g = skyL.cx; toScreen(skyL); g.clearRect(0, 0, W, H);
        const hy = OY + HZ * S;
        g.fillStyle = lg(g, 0, 0, 0, hy, [[0, rgb(L.top)], [0.32, rgb(mixc(L.top, L.mid, 0.55))], [0.64, rgb(L.mid)], [0.86, rgb(mixc(L.mid, L.hz, 0.7))], [1, rgb(L.hz)]]);
        g.fillRect(0, 0, W, hy + 2); g.fillStyle = rgb(L.hz); g.fillRect(0, hy, W, H - hy);
        toDesign(skyL);
        const sp = sunPos(tod), X0 = -OX / S - 20, XW = W / S + 40;
        if (sp.up && L.sunA > 0.05){
          const a = L.sunA * (0.25 + 0.75 * L.warm), low = clamp01((sp.y - 200) / 330);
          g.fillStyle = rg(g, sp.x, sp.y, 0, 950, [[0, rgb([255, 214, 140], 0.55 * a)], [0.25, rgb([255, 180, 100], 0.28 * a)], [0.6, rgb([255, 150, 90], 0.08 * a)], [1, 'rgba(255,150,90,0)']]);
          g.fillRect(X0, -100, XW, HZ + 200);
          if (low * L.warm > 0.05){ g.fillStyle = lg(g, 0, HZ - 160, 0, HZ, [[0, 'rgba(255,190,110,0)'], [1, rgb([255, 198, 122], 0.36 * low * L.warm * L.sunA)]]); g.fillRect(X0, HZ - 160, XW, 162); }
        }
        const mp = moonPos(tod);
        if (mp.up && L.moon > 0.05){ g.fillStyle = rg(g, mp.x, mp.y, 0, 620, [[0, rgb([150, 170, 240], 0.22 * L.moon)], [0.5, rgb([120, 140, 220], 0.07 * L.moon)], [1, 'rgba(120,140,220,0)']]); g.fillRect(X0, -100, XW, HZ + 200); }
      }

      // ── the far hills — four ranges in the haze, the nearest two wooded ──
      // each range's own colour, how far above the horizon it sits, its height, the length of its swells
      const RSPEC = [
        { off: 104, amp: 100, wl: 520, ridged: 0.8, local: [128, 120, 162] },     // far mountains
        { off: 64,  amp: 60,  wl: 340, ridged: 0.4, local: [146, 128, 128] },
        { off: 34,  amp: 38,  wl: 250, ridged: 0,   local: [160, 130, 86] },      // a wooded hill
        { off: 8,   amp: 18,  wl: 290, ridged: 0,   local: [136, 114, 66] },      // the rise the near wood stands on
      ];
      function ridgeY(i, x){
        const R = RSPEC[i]; let n = (vnoise(i * 7 + 1, x / R.wl) + 0.4 * vnoise(i * 7 + 2, x / (R.wl * 0.4))) / 1.4;
        if (R.ridged) n = lerp(n, 1 - Math.abs(2 * n - 1), R.ridged);
        return HZ - R.off - n * R.amp - vnoise(i * 7 + 3, x / (R.wl * 0.16)) * R.amp * 0.12;
      }
      const RIDGES = [];
      function buildFar(){
        RIDGES.length = 0; const r = makeRng(99);
        for (let i = 0; i < 4; i++){
          const p = new Path2D(), crest = new Path2D(); p.moveTo(-20, HZ + 12);
          for (let x = -20; x <= DW + 20; x += 8){ const y = ridgeY(i, x); p.lineTo(x, y); if (x === -20) crest.moveTo(x, y + 1); else crest.lineTo(x, y + 1); }
          p.lineTo(DW + 20, HZ + 12); p.closePath();
          const R = { path: p, crest, groups: null, hi: null, dk: null, peaks: null, fringe: null, woods: null, fl: null, fd: null, hedge: null };
          const rf = makeRng(500 + i), SP = RSPEC[i];
          if (i < 2){
            // the lie of the land: every swell of the crest has a shoulder toward the light and one away from it
            const peaks = []; let y0 = ridgeY(i, -60), y1 = ridgeY(i, -48);
            for (let x = -36; x < DW + 60; x += 12){ const y2 = ridgeY(i, x); if (y1 < y0 && y1 <= y2) peaks.push({ x: x - 12, y: y1, w: SP.wl * (0.3 + rf() * 0.16), k: 0.7 + rf() * 0.3 }); y0 = y1; y1 = y2; }
            R.peaks = peaks;
          }
          if (i === 1){
            // a wood covers it: a ragged tree line along the crest and soft drifts of autumn colour down the slope
            const fr = new Path2D(), woods = [];
            for (let x = -20; x <= DW + 20; x += 4 + rf() * 5){ const rr = 2.2 + rf() * 3.2, y = ridgeY(1, x) + 1.5; fr.moveTo(x + rr, y); fr.arc(x, y, rr, 0, TAU); }
            for (let n = Math.round(DW / 46), k = 0; k < n; k++){ const cx = rf() * (DW + 40) - 20; woods.push({ x: cx, y: ridgeY(1, cx) + 12 + rf() * SP.amp * 0.8, rx: 34 + rf() * 70, ry: 7 + rf() * 10, c: (rf() * 3) | 0, a: 0.3 + rf() * 0.3 }); }
            R.fringe = fr; R.woods = woods;
          }
          if (i === 2){
            // fields below its wood: stubble and plough-land between hedges
            const fl = new Path2D(), fd = new Path2D(), hedge = new Path2D();
            for (let x = -40 + rf() * 80; x < DW + 20; ){
              const w = 70 + rf() * 150, d0 = 13 + rf() * 8, d1 = d0 + 14 + rf() * 22, sl = (rf() - 0.5) * 30, kind = rf(), P = kind < 0.4 ? fl : kind < 0.7 ? fd : null;
              if (P){
                for (let u = 0; u <= w; u += 10){ const xx = x + u, yy = ridgeY(2, xx) + d0; if (u === 0) P.moveTo(xx, yy); else P.lineTo(xx, yy); }
                for (let u = w; u >= 0; u -= 10){ const xx = x + u + sl; P.lineTo(xx, ridgeY(2, xx) + d1); }
                P.closePath();
              }
              for (const [hx, lean] of [[x, sl]]) for (let v = 0; v <= 1; v += 0.12){ const xx = hx + lean * v + (rf() - 0.5) * 2, yy = ridgeY(2, xx) + d0 + (d1 - d0) * v, rr = 1.5 + rf() * 1.5; hedge.moveTo(xx + rr, yy); hedge.arc(xx, yy, rr, 0, TAU); }
              x += w + 6 + rf() * 40;
            }
            R.fl = fl; R.fd = fd; R.hedge = hedge;
          }
          if (i >= 2){
            // the wood on it: small round crowns in three autumn colours, dark conifers between, a lit cap on each
            const groups = [new Path2D(), new Path2D(), new Path2D(), new Path2D()], hi = new Path2D(), dk = new Path2D(), big = i === 3;
            for (let x = -20; x <= DW + 20; x += (big ? 6 : 4) + r() * (big ? 9 : 5)){
              const y = ridgeY(i, x) + (big ? 5 : 2.5);
              if (r() < (big ? 0.13 : 0.08)){
                const hgt = (big ? 22 : 11) + r() * (big ? 18 : 8), wd = hgt * 0.3, P = groups[3];
                P.moveTo(x, y - hgt); P.lineTo(x + wd, y - hgt * 0.3); P.lineTo(x + wd * 0.55, y - hgt * 0.34); P.lineTo(x + wd * 1.15, y + 2); P.lineTo(x - wd * 1.15, y + 2); P.lineTo(x - wd * 0.55, y - hgt * 0.34); P.lineTo(x - wd, y - hgt * 0.3); P.closePath();
              } else {
                const rr = (big ? 6.5 : 3.4) + r() * (big ? 6.5 : 3), cy = y - rr * (0.7 + r() * 0.6), P = groups[(r() * 3) | 0];
                P.moveTo(x + rr, cy); P.arc(x, cy, rr, 0, TAU);
                P.moveTo(x - rr * 0.6 + rr * 0.7, cy + rr * 0.3); P.arc(x - rr * 0.6, cy + rr * 0.3, rr * 0.7, 0, TAU);
                P.moveTo(x + rr * 0.65 + rr * 0.66, cy + rr * 0.35); P.arc(x + rr * 0.65, cy + rr * 0.35, rr * 0.66, 0, TAU);
                hi.moveTo(x - rr * 0.25 + rr * 0.5, cy - rr * 0.35); hi.arc(x - rr * 0.25, cy - rr * 0.35, rr * 0.5, 0, TAU);
                if (big && r() < 0.6){ dk.moveTo(x, cy + rr * 0.7); dk.lineTo(x + (r() - 0.5) * 2, y + 4); }
              }
            }
            R.groups = groups; R.hi = hi; R.dk = dk;
          }
          RIDGES.push(R);
        }
      }
      function paintFarL(){
        const g = farL.cx; toDesign(farL);
        const X0 = -OX / S - 20, XW = W / S + 40, sp = sunPos(tod), day = 0.3 + 0.7 * L.daylight, lit = lightSide(DW / 2).s;
        g.clearRect(X0, HZ - 420, XW, 520);
        const WOOD = [[232, 176, 62], [222, 124, 46], [178, 66, 42], [56, 82, 58]];
        for (let i = 0; i < 4; i++){
          const R = RIDGES[i], k = i / 3, hzK = 0.74 - 0.5 * k;                       // how deep in the haze
          const col = mixc(hourCol(RSPEC[i].local), L.haze, hzK), foot = mixc(col, L.hz, 0.6 - 0.3 * k), yT = HZ - RSPEC[i].off - RSPEC[i].amp;
          const top = mixc(col, L.mid, 0.12 * (1 - k));
          if (R.fringe){ g.fillStyle = rgb(top); g.fill(R.fringe); }
          g.fillStyle = lg(g, 0, yT, 0, HZ, [[0, rgb(top)], [0.5, rgb(col)], [1, rgb(foot)]]);
          g.fill(R.path);
          if (R.peaks){                                                                 // soft relief: a lit shoulder and a shaded one on every swell
            const dark = mixc(col, [44, 40, 84], 0.55), lite = mixc(col, L.cl, 0.62), hgt = RSPEC[i].amp * 0.75 + 34;
            const blob = (x, y, rx, ry, c, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, rgb(c, a)], [0.5, rgb(c, a * 0.55)], [1, rgb(c, 0)]]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
            g.save(); g.clip(R.path);
            for (const Q of R.peaks){
              blob(Q.x + lit * Q.w * 0.5, Q.y + hgt * 0.5, Q.w * 0.62, hgt * 0.72, dark, 0.3 * Q.k);
              blob(Q.x - lit * Q.w * 0.42, Q.y + hgt * 0.34, Q.w * 0.56, hgt * 0.6, lite, 0.36 * day * Q.k);
            }
            if (R.woods) for (const Q of R.woods){
              const c = mixc(hourCol(WOOD[Q.c]), col, 0.5);
              g.save(); g.translate(Q.x, Q.y); g.scale(Q.rx, Q.ry); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, rgb(c, Q.a)], [0.5, rgb(c, Q.a * 0.6)], [1, rgb(c, 0)]]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
            }
            g.restore();
          }
          if (!R.fringe){ g.strokeStyle = rgb(mixc(col, L.cl, 0.5), 0.34 * day); g.lineWidth = 1.2; g.stroke(R.crest); }      // light along the crest
          if (R.fl){
            g.fillStyle = rgb(mixc(hourCol([232, 206, 128]), L.haze, hzK * 0.7), 0.75); g.fill(R.fl);
            g.fillStyle = rgb(mixc(hourCol([150, 110, 78]), L.haze, hzK * 0.7), 0.7); g.fill(R.fd);
            g.fillStyle = rgb(mixc(hourCol([92, 92, 54]), L.haze, hzK * 0.8)); g.fill(R.hedge);
          }
          if (R.groups){
            for (let c = 0; c < 4; c++){ g.fillStyle = rgb(mixc(hourCol(WOOD[c]), L.haze, hzK * 0.85)); g.fill(R.groups[c]); }
            g.fillStyle = rgb(mixc(hourCol([255, 226, 140]), L.haze, hzK * 0.7), 0.5 * day); g.fill(R.hi);
            if (i === 3){ g.strokeStyle = rgb(mixc(hourCol([74, 50, 36]), L.haze, hzK), 0.7); g.lineWidth = 1.3; g.stroke(R.dk); }
          }
          if (i < 3){                                                                   // mist pooled in the valley behind the next range
            const a = 0.2 + 0.5 * L.mist, y0 = HZ - RSPEC[i + 1].off - RSPEC[i + 1].amp * 0.5;
            g.fillStyle = lg(g, 0, y0 - 40, 0, y0 + 50, [[0, rgb(L.hz, 0)], [0.6, rgb(L.hz, a)], [1, rgb(L.hz, a * 0.6)]]); g.fillRect(X0, y0 - 40, XW, 90);
          }
        }
        // the light of the hour on the slopes under it
        if (sp.up && L.sunA * L.warm > 0.05){
          g.globalCompositeOperation = 'source-atop'; g.fillStyle = rg(g, sp.x, HZ - 60, 0, 640, [[0, rgb([255, 196, 116], 0.42 * L.warm * L.sunA)], [1, 'rgba(255,196,116,0)']]);
          g.fillRect(X0, HZ - 420, XW, 440); g.globalCompositeOperation = 'source-over';
        }
        g.fillStyle = lg(g, 0, HZ - 60, 0, HZ + 4, [[0, rgb(L.hz, 0)], [1, rgb(L.hz, 0.26 + 0.3 * L.mist)]]); g.fillRect(X0, HZ - 60, XW, 68);
      }
      // the mist lying in the clearing — one baked sheet of wisps, drawn in drifting bands
      let mistCv = null, rainbowCv = null;
      function bakeMist(){
        const cv = mkCanvas(512, 128), g = cv.getContext('2d'), r = makeRng(404);
        for (let i = 0; i < 24; i++){
          const x = 40 + r() * 432, y = 44 + r() * 40, rx = 60 + r() * 110, ry = 14 + r() * 22;
          g.save(); g.translate(x, y); g.scale(rx, ry); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, 'rgba(248,244,236,' + (0.16 + r() * 0.2).toFixed(2) + ')'], [1, 'rgba(248,244,236,0)']]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
        }
        return cv;
      }
      function drawMist(g, t, far){
        const a = L.mist * (0.45 + 0.55 * L.daylight) * 1.15; if (a < 0.02) return;
        const bands = far ? [[HZ - 44, 120, 0.6, 0]] : [[HZ + 20, 110, 0.9, 1], [HZ + 74, 140, 0.62, 2], [HZ + 146, 170, 0.4, 3]];
        const w = DW * 1.6 + 300;
        for (const [y, h, k, i] of bands){
          g.globalAlpha = Math.min(1, a * k);
          g.drawImage(mistCv, -150 - DW * 0.3 + (noise1(t * 0.05 + i * 3.7) - 0.5) * 260, y - h / 2 + Math.sin(t * 0.3 + i) * 5, w, h);
        }
        g.globalAlpha = 1;
      }
      // the rainbow after the rain, opposite the sun: a soft primary bow, a faint secondary outside it, fading at the feet
      const RB_R = 520, RB_O = RB_R + 100;
      function bakeRainbow(){
        const k = 0.5, cv = mkCanvas(RB_O * 2 * k, RB_O * k), g = cv.getContext('2d'); g.scale(k, k);
        const cx = RB_O, cy = RB_O;
        const bow = (r0, r1, a, rev) => {
          const cols = [[150, 90, 230], [70, 130, 255], [70, 205, 120], [255, 236, 80], [255, 160, 50], [255, 70, 70]]; if (rev) cols.reverse();
          const gr = g.createRadialGradient(cx, cy, r0, cx, cy, r1); gr.addColorStop(0, rgb(cols[0], 0));
          cols.forEach((c, i) => gr.addColorStop(0.14 + 0.72 * i / 5, rgb(c, a))); gr.addColorStop(1, rgb(cols[5], 0));
          g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r1, Math.PI, TAU); g.arc(cx, cy, r0, TAU, Math.PI, true); g.closePath(); g.fill();
        };
        g.fillStyle = rg(g, cx, cy, RB_R - 260, RB_R - 56, [[0, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.1)']]); g.beginPath(); g.arc(cx, cy, RB_R - 56, Math.PI, TAU); g.closePath(); g.fill();
        bow(RB_R - 60, RB_R, 0.95, false); bow(RB_R + 44, RB_R + 92, 0.3, true);
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = lg(g, 0, cy - 290, 0, cy - 150, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.8)']]); g.fillRect(0, cy - 290, RB_O * 2, 300);
        return cv;
      }
      function drawRainbow(g){
        const a = RAIN.rainbow * clamp01(L.daylight * 1.4); if (a < 0.01) return;
        const sp = sunPos(tod), cx = sp.x < DW / 2 ? DW * 0.78 : DW * 0.22, cy = HZ + 160;
        g.globalAlpha = a * 0.6; g.drawImage(rainbowCv, cx - RB_O, cy - RB_O, RB_O * 2, RB_O); g.globalAlpha = 1;
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE GROVE — every tree is ONE atlas painted in neutral daylight: its
      // trunk + boughs in the first cell, a cell per leaf clump after it. The
      // atlas exists per LIGHT SIDE (the form shading and the backlit rim are
      // part of the painting; the far side is painted the first time the sun or
      // the moon gets there) and is re-lit per look into T.atT. Per frame a
      // tree is one blit for its wood and one per clump, moved by the wind.
      // ══════════════════════════════════════════════════════════════════════
      const LEAF_COLS = [
        '#FFE14F', '#FFD23F', '#F7BE33', '#EFAA2A',   // yellows
        '#F5922B', '#F07E22', '#E86C1C', '#DF5B18',   // oranges
        '#D6472A', '#C73B27', '#B33222', '#A8622C',   // reds + a brown
      ].map(hexc);
      const PALS = { gold: [0, 1, 2, 3, 4, 5], amber: [2, 3, 4, 5, 6, 7], flame: [4, 5, 6, 7, 8, 9], ruby: [6, 7, 8, 9, 10, 11], mixed: [0, 2, 4, 6, 8, 10] };
      // a crown's tones, deep shade → sunlit, per colour
      const RAMPS = {
        gold:  [[150, 84, 14], [206, 132, 18], [240, 178, 30], [255, 210, 60], [255, 236, 130]],
        amber: [[142, 62, 12], [198, 98, 16], [234, 136, 26], [250, 172, 48], [255, 212, 106]],
        flame: [[130, 40, 14], [186, 62, 20], [226, 92, 30], [246, 134, 46], [255, 184, 96]],
        ruby:  [[104, 22, 22], [152, 32, 30], [198, 50, 38], [230, 88, 52], [252, 146, 94]],
        olive: [[78, 84, 22], [118, 124, 30], [164, 162, 44], [200, 192, 60], [232, 222, 112]],
      };
      const NEIGH = { gold: 'amber', amber: 'flame', flame: 'ruby', ruby: 'flame', olive: 'gold' };
      const TREES_WIDE = [
        { x: 175,  base: 848, h: 560, spread: 235, pal: 'amber', seed: 11, lean: 0.03 },
        { x: 425,  base: 778, h: 400, spread: 170, pal: 'gold',  seed: 23, lean: -0.05 },
        { x: 585,  base: 712, h: 250, spread: 108, pal: 'ruby',  seed: 37, lean: 0.02 },
        { x: 1015, base: 708, h: 240, spread: 104, pal: 'gold',  seed: 41, lean: -0.03 },
        { x: 1185, base: 782, h: 420, spread: 180, pal: 'flame', seed: 53, lean: 0.04 },
        { x: 1430, base: 852, h: 580, spread: 245, pal: 'mixed', seed: 67, lean: -0.02 },
      ];
      const TREES = [];
      // BARE TREES: every time the scene starts, one tree on each side of the
      // clearing has already let go of its leaves (bare twigs, a few last leaves
      // clinging, an old nest, a thick carpet beneath); the rest keep their crowns
      // (picked where a bare tree READS: the big front one at the edge, or the
      // small one beside the clearing — the middle pair hides behind the front
      // crowns. The narrow grove's back pair, seeds 23/53, stands in for 37/41.)
      const BARE = new Set([pick([11, 37]), pick([41, 67])]);
      const BARE_NARROW = new Set([...BARE].map(sd => ({ 37: 23, 41: 53 })[sd] || sd));
      const tintQ = [];
      function layoutGrove(){
        TREES.length = 0; tintQ.length = 0; narrow = DW < 1000;
        if (!narrow){ for (const T of TREES_WIDE) TREES.push(Object.assign({}, T, { x: AX(T.x) })); }
        else {
          const s = clamp(DW / 1000, 0.55, 1);
          TREES.push({ x: DW * 0.30, base: 742, h: 300 * s, spread: 122 * s, pal: 'gold',  seed: 23, lean: -0.04 });
          TREES.push({ x: DW * 0.70, base: 746, h: 310 * s, spread: 126 * s, pal: 'ruby',  seed: 53, lean: 0.03 });
          TREES.push({ x: DW * 0.10, base: 852, h: 520 * s, spread: 205 * s, pal: 'amber', seed: 11, lean: 0.03 });
          TREES.push({ x: DW * 0.90, base: 856, h: 540 * s, spread: 215 * s, pal: 'flame', seed: 67, lean: -0.02 });
        }
        TREES.sort((a, b) => a.base - b.base);   // far → near
        for (const T of TREES){ T.bare = (narrow ? BARE_NARROW : BARE).has(T.seed); buildTree(T); layoutAtlas(T); }
      }
      // one bough: a tapered arc that leaves outward and sweeps up to its end
      function bough(x0, y0, x1, y1, w0, w1, hw0, hw1){
        const dx = x1 - x0, dy = y1 - y0, sg = dx < 0 ? -1 : 1;
        return { x0, y0, x1, y1, w0, w1, hw0, hw1, cx: (x0 + x1) / 2 - sg * dy * 0.13, cy: (y0 + y1) / 2 + sg * dx * 0.13 };
      }
      const bq = (B, f) => { const u = 1 - f; return { x: u * u * B.x0 + 2 * u * f * B.cx + f * f * B.x1, y: u * u * B.y0 + 2 * u * f * B.cy + f * f * B.y1 }; };
      // the trunk: its centre line leans into the crown, its half-width flares at the root
      const trunkK = (T, y) => clamp01((T.base - y) / (T.base - T.topY));
      const trunkX = (T, y) => T.x + (T.topX - T.x) * Math.pow(trunkK(T, y), 1.25);
      const trunkHW = (T, y) => { const k = trunkK(T, y); return T.w0 * (0.48 + 0.26 * Math.pow(1 - k, 1.5) + (T.birch ? 0.3 : 0.58) * Math.exp(-k * 13)); };
      // the skeleton: trunk, boughs, limbs; lobes (the leaf clumps) at the limb ends
      function buildTree(T){
        const r = makeRng(T.seed), br = [], lobes = [];
        const w0 = T.h * 0.09, topY = T.base - T.h * 0.52, topX = T.x + T.lean * T.h;
        T.w0 = w0; T.topX = topX; T.topY = topY; T.birch = T.pal === 'gold';        // the golden ones are white-barked
        const n = 3 + Math.floor(r() * 2);
        for (let i = 0; i < n; i++){
          const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.1 + (r() - 0.5) * 0.3, len = T.h * (0.24 + r() * 0.1);
          const x1 = topX + Math.cos(a) * len, y1 = topY + Math.sin(a) * len;
          br.push(bough(topX, topY, x1, y1, w0 * 0.5, w0 * 0.22, w0 * 0.3, w0 * 0.14));
          lobes.push({ x: x1, y: y1 + T.spread * 0.05, r: T.spread * (0.42 + r() * 0.1), ph: r() * TAU });
          const m = 2 + Math.floor(r() * 2);
          for (let j = 0; j < m; j++){
            const a2 = a + (j / (m - 1) - 0.5) * 1.3 + (r() - 0.5) * 0.3, l2 = len * (0.55 + r() * 0.25);
            const x2 = x1 + Math.cos(a2) * l2, y2 = y1 + Math.sin(a2) * l2;
            br.push(bough(x1, y1, x2, y2, w0 * 0.22, w0 * 0.08, w0 * 0.14, w0 * 0.055));
            lobes.push({ x: x2, y: y2, r: T.spread * (0.3 + r() * 0.12), ph: r() * TAU });
          }
        }
        // the crown's heart over the trunk top, so no bough shows through the middle
        lobes.push({ x: topX, y: topY - T.spread * 0.35, r: T.spread * 0.55, ph: r() * TAU });
        T.branches = br; T.lobes = lobes;
        T.top = Math.min(...lobes.map(l => l.y - l.r)) - 20;
        // each clump's own colour (a tree turns in patches) and how much light reaches it
        const r2 = makeRng(T.seed * 17 + 3), mix = ['gold', 'amber', 'flame', 'olive', 'amber', 'gold', 'ruby'];
        for (const Lb of lobes){
          Lb.pal = T.pal === 'mixed' ? mix[(r2() * mix.length) | 0] : (r2() < 0.16 ? NEIGH[T.pal] : T.pal);
          Lb.sh = clamp((topY - T.spread * 0.15 - Lb.y) / T.spread * 0.26, -0.13, 0.13) + (r2() - 0.5) * 0.08;
        }
        T.order = lobes.map((_, i) => i).sort((a, b) => lobes[a].y - lobes[b].y);     // upper clumps first: each lit top lies on the shade of the one above
        // the crown's shaded depth: still masses behind the swaying clumps (painted with the wood, into its cell)
        T.fill = [];
        for (let i = 0; i < 4; i++) T.fill.push({ x: topX + (i - 1.5) * T.spread * 0.36 + (r2() - 0.5) * T.spread * 0.1, y: topY - T.spread * (0.1 + r2() * 0.3), r: T.spread * (0.4 + r2() * 0.1), pal: T.pal === 'mixed' ? mix[(r2() * mix.length) | 0] : T.pal, sh: -0.2 });
        // the owl's hollow, in the big left trunk
        T.hollow = null;
        if (T.seed === 11){ const y = T.base - (T.base - topY) * 0.4, hw = trunkHW(T, y); if (hw > 11) T.hollow = { x: trunkX(T, y), y, rx: hw * 0.56, ry: hw * 0.74 }; }
        T.twigs = []; T.cling = [];
        if (T.bare) buildTwigs(T, br);
      }
      // a bare tree's fine wood: from every limb, twigs fan out (two levels),
      // reaching up and out; a few last leaves cling to the tips
      function buildTwigs(T, br){
        const r = makeRng(T.seed * 13 + 5), up = -Math.PI / 2, w0 = T.w0;
        const hfOf = y => clamp01((T.base - y) / Math.max(1, T.h));
        const add = (x0, y0, a, len, w, lv, parent) => {
          const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
          const tw = { x0, y0, x1, y1, w, lv, parent, ph: r() * TAU, hf: hfOf(y1), dx: 0 };
          T.twigs.push(tw); return tw;
        };
        for (const B of br){
          const a = Math.atan2(B.y1 - B.y0, B.x1 - B.x0), l = Math.hypot(B.x1 - B.x0, B.y1 - B.y0), limb = B.w1 < w0 * 0.1;
          const n = limb ? 3 + Math.floor(r() * 2) : 2;
          for (let i = 0; i < n; i++){
            const f = limb ? (i === n - 1 ? 1 : 0.45 + r() * 0.5) : 0.6 + r() * 0.35;
            const p0 = bq(B, f);
            let a1 = a + (r() - 0.5) * 1.5; a1 = lerp(a1, up, 0.25);                 // they reach for the light
            const len1 = (limb ? l * 0.42 : l * 0.3) * (0.7 + r() * 0.5);
            const t1 = add(p0.x, p0.y, a1, len1, Math.max(1.4, w0 * 0.06), 1, null);
            const m = 2 + Math.floor(r() * 2);
            for (let j = 0; j < m; j++){
              const a2 = lerp(a1 + (j / (m - 1) - 0.5) * 1.2 + (r() - 0.5) * 0.3, up, 0.15);
              const t2 = add(t1.x1, t1.y1, a2, len1 * (0.45 + r() * 0.3), Math.max(0.8, w0 * 0.028), 2, t1);
              if (r() < 0.16) T.cling.push({ tw: t2, ci: pick(PALS[T.pal]), a: (r() - 0.5) * 0.8, s: 5.5 + r() * 3 });
            }
          }
        }
        T.twigs.sort((p, q) => p.lv - q.lv);   // parents first, so a child reads its parent's sway
      }
      // a bare tree, live: twigs sway with the wind (and its own tap), clinging leaves dangle
      function drawBare(g, t, T){
        const w = wind(t), kick = kickOf(T, t, 0.9);
        const sw = (hf, ph) => w * (3 + 5 * hf) + Math.sin(t * 1.1 + ph) * (1 + 1.5 * w) + (kick ? kick * (7 + 15 * hf) * Math.sin((t - T.kickT) * 4.6 - hf * 1.1) : 0);
        const wood = hourCol(T.birch ? [104, 76, 64] : [74, 52, 38]);
        g.save(); g.translate(OX, OY); g.scale(S, S); g.lineCap = 'round';
        for (let lv = 1; lv <= 2; lv++){
          g.strokeStyle = rgb(lv === 1 ? wood : mixc(wood, L.mid, 0.12));
          let lw = -1;
          g.beginPath();
          for (const tw of T.twigs){
            if (tw.lv !== lv) continue;
            const d0 = tw.parent ? tw.parent.dx : 0;
            tw.dx = sw(tw.hf, tw.ph) * (lv === 1 ? 0.55 : 1);
            if (tw.w !== lw){ if (lw !== -1){ g.stroke(); g.beginPath(); } lw = tw.w; g.lineWidth = tw.w; }
            g.moveTo(tw.x0 + d0, tw.y0); g.quadraticCurveTo((tw.x0 + tw.x1) / 2 + (d0 + tw.dx) * 0.5, (tw.y0 + tw.y1) / 2 - 2, tw.x1 + tw.dx, tw.y1);
          }
          g.stroke();
        }
        for (const C of T.cling){
          const x = C.tw.x1 + C.tw.dx, y = C.tw.y1, a = Math.PI / 2 + C.a + Math.sin(t * 2.3 + C.tw.ph) * 0.35 * (0.5 + w);
          const cx = x + Math.cos(a) * C.s, cy = y + Math.sin(a) * C.s, col = hourCol(LEAF_COLS[C.ci]);
          g.fillStyle = rgb(mixc(col, [40, 16, 8], 0.3)); g.beginPath(); leafPath(g, cx + 0.8, cy + 0.8, C.s, a); g.fill();
          g.fillStyle = rgb(col); g.beginPath(); leafPath(g, cx, cy, C.s * 0.9, a); g.fill();
        }
        g.restore();
      }
      // LEAF-UP: a tap on a bare tree brings its crown back — the clumps are
      // painted now (once), and over ~1.8 s they swell in one after another while
      // the bare twigs fade; from then on it is a leafy tree like the others (and
      // it stays leafy through a re-layout)
      const GROW_SEC = 1.8;
      function leafUp(T, t){
        T.bare = false; T.growT = t;
        layoutAtlas(T); tintTree(T, false);
        const twin = { 37: 23, 23: 37, 41: 53, 53: 41 }[T.seed];
        BARE.delete(T.seed); BARE_NARROW.delete(T.seed); if (twin){ BARE.delete(twin); BARE_NARROW.delete(twin); }
        groundDirty = true;                             // the ground repaints: a full crown's shadow
      }
      // one clinging leaf lets go (null when the tree has none left)
      function clingPoint(T){
        if (!T.cling.length) return null;
        const C = T.cling.splice(Math.floor(Math.random() * T.cling.length), 1)[0];
        return { x: C.tw.x1 + C.tw.dx, y: C.tw.y1 + 4 };
      }
      // one leaf of a crown: a pointed oval along its own axis (wd = how broad)
      function leafPath(g, x, y, s, a, wd){
        const c = Math.cos(a), sn = Math.sin(a), w = s * (wd || 0.55);
        g.moveTo(x + c * s, y + sn * s);
        g.quadraticCurveTo(x - sn * w, y + c * w, x - c * s, y - sn * s);
        g.quadraticCurveTo(x + sn * w, y - c * w, x + c * s, y + sn * s);
      }
      // ONE CLUMP, painted around (0,0) for light from `side` (+1 = from the left):
      // a handful of overlapping bosses give it a lumpy outline. First the shaded
      // mass, deeper on the far side; then broad leaves over it in clean zones of
      // tone — the light models every boss as a little sphere and the clump by
      // where it sits in the whole crown — dark ones first, lit ones on top, all
      // hanging outward and down; on the light side the edge leaves glow, and a
      // few strays break the silhouette
      function paintLobe(g, T, Lb, side, li){
        const r = makeRng(T.seed * 131 + li * 17 + 5), R = Lb.r, ramp = RAMPS[Lb.pal], acc = RAMPS[NEIGH[Lb.pal]];
        const lx = -side * 0.6, ly = -0.8;
        const crown = clamp(((Lb.x - T.topX) * lx + (Lb.y - (T.topY - T.spread * 0.25)) * ly) / (T.spread * 1.1), -1, 1);
        const sub = [{ x: 0, y: 0, r: R * 0.62 }], nb = 6 + ((r() * 3) | 0);
        for (let i = 0; i < nb; i++){ const a = i / nb * TAU + r() * 0.7, d = R * (0.38 + r() * 0.14); sub.push({ x: Math.cos(a) * d, y: Math.sin(a) * d * 0.92, r: R * (0.4 + r() * 0.14) }); }
        g.fillStyle = rgb(ramp[1]); g.beginPath(); for (const b of sub){ g.moveTo(b.x + b.r * 0.9, b.y); g.arc(b.x, b.y, b.r * 0.9, 0, TAU); } g.fill();
        const deep = mixc(ramp[0], [40, 14, 22], 0.35);
        for (const b of sub){
          g.fillStyle = rg(g, b.x - lx * b.r * 0.55, b.y - ly * b.r * 0.55, b.r * 0.15, b.r * 1.05, [[0, rgb(deep, 0.85)], [1, rgb(deep, 0)]]);
          g.beginPath(); g.arc(b.x, b.y, b.r * 0.9, 0, TAU); g.fill();
        }
        const sz = clamp(R * 0.082, 6, 10), n = Math.round(2.3 * R * R / (sz * sz));
        const tones = [[], [], [], [], [], [], [], [], [], []];           // five of its own, five of the accent colour
        let wsum = 0; for (const b of sub) wsum += b.r * b.r;
        for (let i = 0; i < n; i++){
          let pk = r() * wsum, b = sub[0]; for (const q of sub){ pk -= q.r * q.r; if (pk <= 0){ b = q; break; } }
          const a = r() * TAU, rr = Math.sqrt(r()) * b.r, ux = Math.cos(a) * rr, uy = Math.sin(a) * rr, x = b.x + ux, y = b.y + uy;
          const lit = 0.5 + 0.34 * (ux * lx + uy * ly) / b.r + 0.2 * (x * lx + y * ly) / R + 0.16 * crown + (r() - 0.5) * 0.16 + Lb.sh;
          const tn = lit < 0.2 ? 0 : lit < 0.38 ? 1 : lit < 0.6 ? 2 : lit < 0.8 ? 3 : 4;
          tones[(r() < 0.06 ? 5 : 0) + tn].push(x, y, sz * (0.75 + r() * 0.5), Math.atan2(uy + b.r * 0.9, ux * 0.8) + (r() - 0.5) * 1.3);
        }
        for (let tn = 0; tn < 5; tn++) for (const k of [tn, tn + 5]){
          const arr = tones[k]; if (!arr.length) continue;
          g.fillStyle = rgb(k < 5 ? ramp[tn] : acc[tn]); g.beginPath();
          for (let i = 0; i < arr.length; i += 4) leafPath(g, arr[i], arr[i + 1], arr[i + 2], arr[i + 3], 0.8);
          g.fill();
        }
        const inside = (x, y) => { for (const b of sub) if ((x - b.x) * (x - b.x) + (y - b.y) * (y - b.y) < b.r * b.r * 0.81) return true; return false; };
        // the edge, all the way round: glowing leaves toward the light, a dark leafy skirt away from it
        const la = Math.atan2(ly, lx), rim = [], stray = [], skirt = [], dstray = [];
        for (let i = 0, m = Math.round(R * 2.1); i < m; i++){
          const da = (r() - 0.5) * TAU, a = la + da, lit = Math.abs(da) < 1.8, d = R * (0.5 + r() * 0.58), ca = Math.cos(a), sa = Math.sin(a), x = ca * d, y = sa * d;
          const s1 = sz * (0.8 + r() * 0.4), a1 = lit ? a + (r() - 0.5) * 1.6 : Math.atan2(sa + 0.9, ca * 0.8) + (r() - 0.5) * 1.1, keep = r();
          if (!inside(x, y)){ if (keep < (lit ? 0.14 : 0.3) && inside(x - ca * R * 0.14, y - sa * R * 0.14)) (lit ? stray : dstray).push(x, y, s1, a1); continue; }
          if (!inside(x + ca * R * 0.14, y + sa * R * 0.14)) (lit ? rim : skirt).push(x, y, s1, a1);
        }
        const lay = (arr, col) => { if (!arr.length) return; g.fillStyle = rgb(col); g.beginPath(); for (let i = 0; i < arr.length; i += 4) leafPath(g, arr[i], arr[i + 1], arr[i + 2], arr[i + 3], 0.8); g.fill(); };
        lay(dstray, mixc(ramp[0], ramp[1], 0.5)); lay(skirt, ramp[1]); lay(stray, ramp[3]);
        lay(rim, mixc(ramp[4], [255, 250, 214], Lb.sh < -0.15 ? 0 : 0.3));
      }
      // THE WOOD of one tree for light from `side`: contact shadow, boughs, the
      // trunk as a shaded column with roots, bark (furrowed oak / white birch with
      // its dark eyes), knots, lichen, moss at the foot, the crown's shade on top
      function paintTrunk(g, T, side){
        const r = makeRng(T.seed * 7 + 3), w0 = T.w0, H = T.base - T.topY, birch = T.birch, u = clamp(T.h / 480, 0.5, 1.15);
        const bark = birch ? [226, 220, 206] : [118, 92, 68], dark = birch ? [124, 116, 116] : [54, 36, 27], light = birch ? [255, 253, 244] : [190, 158, 120];
        const hwB = trunkHW(T, T.base), gcx = T.x + (T.topX - T.x) * 0.25, lx = -side * 0.6, ly = -0.8;
        g.lineCap = 'round'; g.lineJoin = 'round';
        g.save(); g.translate(T.x, T.base + 5); g.scale(hwB * 2.05, 9 * u + 3);
        g.fillStyle = rg(g, 0, 0, 0, 1, [[0, 'rgba(26,16,10,.55)'], [0.5, 'rgba(26,16,10,.3)'], [1, 'rgba(26,16,10,0)']]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
        // boughs and limbs
        const hiP = new Path2D(), loP = new Path2D();
        g.fillStyle = rgb(mixc(bark, dark, T.bare ? (birch ? 0.3 : 0.2) : 0.55));
        for (const B of T.branches){
          const N = 7, cs = [];
          for (let i = 0; i <= N; i++){
            const f = i / N, p = bq(B, f), q0 = bq(B, Math.max(0, f - 0.03)), q1 = bq(B, Math.min(1, f + 0.03));
            let tx = q1.x - q0.x, ty = q1.y - q0.y; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
            cs.push(p.x, p.y, -ty, tx, lerp(B.hw0, B.hw1, f));
          }
          g.beginPath();
          for (let i = 0; i < cs.length; i += 5){ const x = cs[i] + cs[i + 2] * cs[i + 4], y = cs[i + 1] + cs[i + 3] * cs[i + 4]; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
          for (let i = cs.length - 5; i >= 0; i -= 5) g.lineTo(cs[i] - cs[i + 2] * cs[i + 4], cs[i + 1] - cs[i + 3] * cs[i + 4]);
          g.closePath(); g.fill();
          const mid = (N >> 1) * 5, sg = cs[mid + 2] * lx + cs[mid + 3] * ly > 0 ? 1 : -1;     // which edge faces the light
          for (let i = 0; i < cs.length; i += 5){
            const hx = cs[i] + sg * cs[i + 2] * cs[i + 4] * 0.5, hy = cs[i + 1] + sg * cs[i + 3] * cs[i + 4] * 0.5, dx = cs[i] - sg * cs[i + 2] * cs[i + 4] * 0.55, dy = cs[i + 1] - sg * cs[i + 3] * cs[i + 4] * 0.55;
            if (i){ hiP.lineTo(hx, hy); loP.lineTo(dx, dy); } else { hiP.moveTo(hx, hy); loP.moveTo(dx, dy); }
          }
        }
        g.strokeStyle = rgb(dark, 0.5); g.lineWidth = Math.max(1, w0 * 0.07); g.stroke(loP);
        g.strokeStyle = rgb(mixc(bark, light, 0.6), T.bare ? 0.7 : 0.34); g.lineWidth = Math.max(1, w0 * 0.06); g.stroke(hiP);
        // the trunk and its roots
        const p = new Path2D(), N = 16, ys = [];
        for (let i = 0; i <= N; i++) ys.push(T.base - H * Math.pow(i / N, 1.7));
        p.moveTo(T.x - hwB, T.base + 3);
        for (let i = 1; i <= N; i++) p.lineTo(trunkX(T, ys[i]) - trunkHW(T, ys[i]), ys[i]);
        for (let i = N; i >= 1; i--) p.lineTo(trunkX(T, ys[i]) + trunkHW(T, ys[i]), ys[i]);
        p.lineTo(T.x + hwB, T.base + 3);
        p.quadraticCurveTo(T.x + hwB * 0.74, T.base + 13 * u, T.x + hwB * 0.42, T.base + 5);
        p.quadraticCurveTo(T.x + hwB * 0.08, T.base + 14 * u, T.x - hwB * 0.3, T.base + 6);
        p.quadraticCurveTo(T.x - hwB * 0.66, T.base + 13 * u, T.x - hwB, T.base + 3);
        p.closePath();
        for (const sd of [-1, 1]){
          const rl = hwB * (0.4 + r() * 0.3);
          p.moveTo(T.x + sd * hwB * 0.72, T.base - hwB * 0.55); p.quadraticCurveTo(T.x + sd * hwB * 1.05, T.base - 3, T.x + sd * (hwB + rl), T.base + 7 * u);
          p.quadraticCurveTo(T.x + sd * hwB * 0.9, T.base + 10 * u, T.x + sd * hwB * 0.4, T.base + 4); p.closePath();
        }
        g.fillStyle = lg(g, gcx - side * hwB * 0.86, 0, gcx + side * hwB * 0.86, 0, [[0, rgb(mixc(bark, light, 0.5))], [0.2, rgb(light)], [0.5, rgb(bark)], [0.86, rgb(dark)], [1, rgb(mixc(dark, bark, 0.5))]]);
        g.fill(p);
        g.save(); g.clip(p);
        if (birch){
          g.fillStyle = lg(g, 0, T.base - H * 0.32, 0, T.base, [[0, 'rgba(74,62,58,0)'], [1, 'rgba(74,62,58,.5)']]); g.fillRect(T.x - hwB * 2.6, T.base - H * 0.32, hwB * 5.2, H * 0.32 + 20);
          g.strokeStyle = 'rgba(42,36,36,.78)';
          for (let i = 0, m = Math.round(26 + H * 0.12); i < m; i++){
            const y = T.base - r() * H, hw = trunkHW(T, y), x = trunkX(T, y) + (r() * 2 - 1) * hw * 0.9, l = 2 + r() * hw * 0.5;
            g.lineWidth = (0.7 + r() * 2.1) * u; g.beginPath(); g.moveTo(x - l, y + (r() - 0.5) * 2); g.lineTo(x + l, y + (r() - 0.5) * 2); g.stroke();
          }
          g.fillStyle = 'rgba(38,32,32,.88)';
          for (let i = 0; i < 3; i++){
            const y = T.base - H * (0.22 + 0.22 * i + r() * 0.1), x = trunkX(T, y) + (r() - 0.5) * trunkHW(T, y), e = 9 * u;
            g.beginPath(); g.moveTo(x - e, y + e * 0.55); g.quadraticCurveTo(x, y - e, x + e, y + e * 0.55); g.quadraticCurveTo(x, y - e * 0.1, x - e, y + e * 0.55); g.fill();
          }
        } else {
          const dk = new Path2D(), lt = new Path2D(), cr = new Path2D(), off = side * 2.2 * u;
          for (let i = 0, m = Math.round(30 * u + H * 0.07); i < m; i++){
            const y0 = T.base - 2 - r() * H * 0.98, len = (14 + r() * 44) * u, xx = (r() * 2 - 1) * 0.92, wob = (r() - 0.5) * 7 * u, yb = y0 - len;
            const xa = trunkX(T, y0) + xx * trunkHW(T, y0), xb = trunkX(T, yb) + xx * trunkHW(T, yb);
            dk.moveTo(xa, y0); dk.quadraticCurveTo((xa + xb) / 2 + wob, (y0 + yb) / 2, xb, yb);
            lt.moveTo(xa - off, y0); lt.quadraticCurveTo((xa + xb) / 2 + wob - off, (y0 + yb) / 2, xb - off, yb);
          }
          for (let i = 0; i < 16; i++){ const y = T.base - r() * H, hw = trunkHW(T, y), x = trunkX(T, y) + (r() * 2 - 1) * hw * 0.8, l = (2 + r() * 5) * u; cr.moveTo(x - l, y); cr.lineTo(x + l, y + (r() - 0.5) * 3); }
          g.strokeStyle = rgb(dark, 0.62); g.lineWidth = 2.3 * u; g.stroke(dk);
          g.lineWidth = 1.2 * u; g.strokeStyle = rgb(dark, 0.45); g.stroke(cr);
          g.strokeStyle = rgb(light, 0.3); g.stroke(lt);
          for (let i = 0, nk = 1 + (r() < 0.5 ? 1 : 0); i < nk; i++){
            const y = T.base - H * (0.14 + r() * 0.6), x = trunkX(T, y) + (r() - 0.5) * trunkHW(T, y) * 0.9, kr = (4 + r() * 4) * u;
            if (T.hollow && Math.abs(y - T.hollow.y) < T.hollow.ry + kr * 2 + 6) continue;
            g.fillStyle = rgb(dark, 0.85); g.beginPath(); g.ellipse(x, y, kr, kr * 1.3, 0, 0, TAU); g.fill();
            g.strokeStyle = rgb(light, 0.34); g.lineWidth = 1.2 * u; g.beginPath(); g.ellipse(x, y, kr * 1.5, kr * 1.9, 0, 0, TAU); g.stroke();
          }
        }
        g.fillStyle = birch ? 'rgba(150,160,120,.3)' : 'rgba(170,188,142,.42)'; g.beginPath();
        for (let i = 0; i < 10; i++){ const y = T.base - H * (0.12 + r() * 0.7), x = trunkX(T, y) + side * trunkHW(T, y) * (0.15 + r() * 0.75), s = (2 + r() * 5) * u; g.moveTo(x + s, y); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, TAU); }
        g.fill();
        const mx = T.x + side * hwB * 0.45;
        g.fillStyle = rg(g, mx, T.base - hwB * 0.15, 0, hwB * 1.15, [[0, 'rgba(94,128,44,.8)'], [0.6, 'rgba(110,138,52,.42)'], [1, 'rgba(110,138,52,0)']]); g.fillRect(T.x - hwB * 2.6, T.base - hwB * 1.4, hwB * 5.2, hwB * 1.4 + 18);
        g.fillStyle = 'rgba(166,190,84,.55)'; g.beginPath();
        for (let i = 0; i < 18; i++){ const x = mx + (r() - 0.5) * hwB * 1.3, y = T.base - r() * hwB * 0.75 + 4; g.moveTo(x + 1.7 * u, y); g.arc(x, y, 1.7 * u, 0, TAU); }
        g.fill();
        if (!T.bare){ g.fillStyle = lg(g, 0, T.topY, 0, T.topY + H * 0.5, [[0, 'rgba(34,16,12,.64)'], [1, 'rgba(34,16,12,0)']]); g.fillRect(T.x - T.spread, T.topY - 12, T.spread * 2, H * 0.5 + 12); }
        if (T.hollow){
          const O = T.hollow, a0 = side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
          g.fillStyle = rg(g, O.x, O.y + O.ry * 0.25, 1, O.ry * 1.1, [[0, '#120B08'], [0.75, '#20130D'], [1, '#3A2418']]); g.beginPath(); g.ellipse(O.x, O.y, O.rx, O.ry, 0, 0, TAU); g.fill();
          g.lineWidth = 2.8 * u; g.strokeStyle = rgb(mixc(bark, light, 0.6), 0.8); g.beginPath(); g.ellipse(O.x, O.y, O.rx + 1.5, O.ry + 1.5, 0, a0, a0 + Math.PI); g.stroke();
          g.strokeStyle = rgb(dark, 0.85); g.beginPath(); g.ellipse(O.x, O.y, O.rx + 1.5, O.ry + 1.5, 0, a0 + Math.PI, a0 + TAU); g.stroke();
        }
        g.restore();
        // an old nest in the first fork of a bare tree
        if (T.bare && T.branches.length){
          const B = T.branches[0], nx = B.x1, ny = B.y1 - B.hw1 - 1, nr = clamp(w0 * 0.42, 7, 19);
          g.fillStyle = 'rgba(52,36,24,.95)'; g.beginPath(); g.ellipse(nx, ny, nr, nr * 0.5, 0, 0, TAU); g.fill();
          for (let i = 0; i < 30; i++){
            const a = r() * TAU, d = r() * nr, x = nx + Math.cos(a) * d, y = ny + Math.sin(a) * d * 0.45, l = nr * (0.35 + r() * 0.45), an = (r() - 0.5) * 0.9;
            g.strokeStyle = rgb(mixc([92, 66, 42], [182, 146, 96], r()), 0.9); g.lineWidth = 0.9 + r() * 0.8;
            g.beginPath(); g.moveTo(x - Math.cos(an) * l, y - Math.sin(an) * l * 0.5); g.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l * 0.5); g.stroke();
          }
          g.fillStyle = 'rgba(28,18,12,.6)'; g.beginPath(); g.ellipse(nx, ny - nr * 0.14, nr * 0.6, nr * 0.2, 0, 0, TAU); g.fill();
        }
      }
      // where each piece of a tree lives in its atlas (shelves; the wood first)
      function layoutAtlas(T){
        let x0 = T.x - T.w0 * 3, x1 = T.x + T.w0 * 3, y0 = T.topY - 8;
        for (const B of T.branches){ const m = Math.max(B.hw0, T.w0 * 0.62) + 7; x0 = Math.min(x0, B.x1 - m, B.cx - m); x1 = Math.max(x1, B.x1 + m, B.cx + m); y0 = Math.min(y0, B.y1 - m, B.cy - m); }
        if (!T.bare) for (const F of T.fill){ const m = F.r * 1.12 + 15; x0 = Math.min(x0, F.x - m); x1 = Math.max(x1, F.x + m); y0 = Math.min(y0, F.y - m); }
        x0 = Math.floor(x0); y0 = Math.floor(y0);
        const cells = [{ ox: x0, oy: y0, w: Math.ceil((x1 - x0) * BK), h: Math.ceil((T.base + 20 - y0) * BK) }];
        if (!T.bare){
          const bySize = T.lobes.slice().sort((a, b) => b.r - a.r);
          for (const Lb of bySize){ const d = Math.ceil((Lb.r * 2.24 + 30) * BK); Lb.cell = { w: d, h: d }; cells.push(Lb.cell); }
        }
        let area = 0; for (const c of cells) area += (c.w + 2) * (c.h + 2);
        const maxW = Math.max(cells[0].w + 3, Math.min(2048, Math.ceil(Math.sqrt(area) * 1.25)));
        let x = 1, y = 1, rowH = 0, atW = 0;
        for (const c of cells){
          if (x + c.w + 1 > maxW && x > 1){ x = 1; y += rowH + 2; rowH = 0; }
          c.x = x; c.y = y; x += c.w + 2; rowH = Math.max(rowH, c.h); atW = Math.max(atW, x);
        }
        T.cell0 = cells[0]; T.atW = atW; T.atH = y + rowH + 1; T.at = {}; T.atT = null; T.atOld = null; T.side = 0;
      }
      function bakeTree(T, side){
        const cv = mkCanvas(T.atW, T.atH), g = cv.getContext('2d'), c0 = T.cell0, tb = performance.now();
        g.save(); g.beginPath(); g.rect(c0.x, c0.y, c0.w, c0.h); g.clip();
        g.translate(c0.x, c0.y); g.scale(BK, BK); g.translate(-c0.ox, -c0.oy); paintTrunk(g, T, side);
        if (!T.bare) T.fill.forEach((F, i) => { g.save(); g.translate(F.x, F.y); paintLobe(g, T, F, side, 100 + i); g.restore(); });
        g.restore();
        if (!T.bare) for (let i = 0; i < T.lobes.length; i++){
          const Lb = T.lobes[i], c = Lb.cell;
          g.save(); g.translate(c.x + c.w / 2, c.y + c.h / 2); g.scale(BK, BK); paintLobe(g, T, Lb, side, i); g.restore();
        }
        PROF.bakes = (PROF.bakes || 0) + 1; PMAX.bake = Math.max(PMAX.bake || 0, performance.now() - tb);
        return cv;
      }
      // the light of the hour on one tree (and, when the light has changed sides, a short cross-fade)
      function sideOf(T){ const Ls = lightSide(T.x); return Ls.a > 0.01 ? Ls.s : (T.side || 1); }
      // A tree keeps the atlas of BOTH light sides once each has been painted — unless the atlas is big
      // (a large screen at a high pixel ratio): then only the side in use is kept and a flip paints anew.
      const ATLAS_KEEP = 1.1e6;
      let lastBakeFrame = -99, bakedNow = false;
      const needsBake = T => !T.at[sideOf(T)];
      function tintTree(T, fade){
        const side = sideOf(T);
        if (!T.at[side]){
          T.at[side] = bakeTree(T, side); lastBakeFrame = perf.frames; bakedNow = true;
          const o = T.at[-side]; if (o && T.atW * T.atH > ATLAS_KEEP){ o.width = o.height = 1; delete T.at[-side]; }
        }
        if (fade && T.side && T.side !== side && T.atT && !T.atOld){ T.atOld = T.atT; T.atT = null; T.fadeT = lastT; }
        T.side = side;
        if (!T.atT) T.atT = mkCanvas(T.atW, T.atH);
        tintSprite(T.at[side], T.atT); PROF.retints++;
      }
      function queueTints(all){ for (const T of TREES) if ((all || sideOf(T) !== T.side) && tintQ.indexOf(T) < 0) tintQ.push(T); }
      function flushTints(){ while (tintQ.length) tintTree(tintQ.shift(), false); }

      // the grove, live, far → near: the wood, then every clump from the tree's
      // atlas, translated by the wind (never sheared)
      let crownsDrawn = 0;
      function drawGrove(g, t){
        const w = wind(t), q = S / BK; crownsDrawn = 0;
        for (const T of TREES){
          const A = T.atT; if (!A) continue;
          let old = null, fk = 1;
          if (T.atOld){ fk = clamp01((t - T.fadeT) / 0.9); if (fk >= 1){ T.atOld.width = T.atOld.height = 1; T.atOld = null; } else old = T.atOld; }
          const c0 = T.cell0, tx = OX + c0.ox * S, ty = OY + c0.oy * S;
          g.drawImage(A, c0.x, c0.y, c0.w, c0.h, tx, ty, c0.w * q, c0.h * q);
          if (old){ g.globalAlpha = 1 - fk; g.drawImage(old, c0.x, c0.y, c0.w, c0.h, tx, ty, c0.w * q, c0.h * q); g.globalAlpha = 1; }
          if (T === OWL.T) drawOwl(g, t);
          if (T.bare){ drawBare(g, t, T); continue; }
          const grow = T.growT == null ? 1 : clamp01((t - T.growT) / GROW_SEC);
          if (grow < 1){ g.globalAlpha = 1 - smooth(grow); drawBare(g, t, T); g.globalAlpha = 1; }
          const hk = 1 / Math.max(1, T.h), kick = kickOf(T, t, 0.9), nL = T.lobes.length;
          let li = 0;
          for (const i of T.order){
            const Lb = T.lobes[i], c = Lb.cell, sd = c.w * q;
            const hf = clamp01((T.base - Lb.y) * hk);                        // higher clumps swing more
            // (an untapped tree has no kickT — guard it, or 0 × NaN hides the crown)
            const ox = w * (4 + 6 * hf) + Math.sin(t * 1.1 + Lb.ph) * (1 + 1.5 * w) + (kick ? kick * (7 + 15 * hf) * Math.sin((t - T.kickT) * 4.6 - hf * 1.1) : 0),
                  oy = Math.sin(t * 0.8 + Lb.ph) * 1.2 * w + (kick ? kick * 2.5 * hf * Math.sin((t - T.kickT) * 6.1 + Lb.ph) : 0);
            if (grow < 1){
              // the clumps swell in one after another, from the top down
              const k = smooth(clamp01(grow * 1.6 - (li++ / nL) * 0.6)); if (k <= 0.01) continue;
              const sg = sd * (0.35 + 0.65 * k);
              g.globalAlpha = k;
              g.drawImage(A, c.x, c.y, c.w, c.h, OX + (Lb.x + ox) * S - sg / 2, OY + (Lb.y + oy) * S - sg / 2, sg, sg);
              g.globalAlpha = 1; crownsDrawn++; continue;
            }
            const sx = OX + (Lb.x + ox) * S - sd / 2, sy = OY + (Lb.y + oy) * S - sd / 2;
            if (sx === sx && sy === sy) crownsDrawn++;
            const px = Math.round(sx * DPR) / DPR, py = Math.round(sy * DPR) / DPR;
            g.drawImage(A, c.x, c.y, c.w, c.h, px, py, sd, sd);
            if (old){ g.globalAlpha = 1 - fk; g.drawImage(old, c.x, c.y, c.w, c.h, px, py, sd, sd); g.globalAlpha = 1; }
          }
        }
      }
      // a random point inside one of a tree's clumps — where a leaf lets go
      function crownPoint(T, Lb){
        Lb = Lb || pick(T.lobes); const a = Math.random() * TAU, rr = Math.sqrt(Math.random()) * Lb.r * 0.95;
        return { x: Lb.x + Math.cos(a) * rr, y: Lb.y + Math.sin(a) * rr * 0.9 };
      }
      function treeAt(dx, dy){
        for (let i = TREES.length - 1; i >= 0; i--){
          const T = TREES[i];
          for (const Lb of T.lobes) if (Math.hypot(dx - Lb.x, (dy - Lb.y) / 0.92) < Lb.r + 10) return T;
          if (dy > T.topY - 10 && dy < T.base + 6 && Math.abs(dx - trunkX(T, dy)) < trunkHW(T, dy) + 6) return T;
        }
        return null;
      }

      // ── THE OWL in the hollow: asleep by day (a tap → one sleepy eye), wide awake
      //    after dusk — it blinks, looks about, hoots now and then (and when tapped)
      const OWL = { on: false, T: null, x: 0, y: 0, s: 1, open: 0, blinkAt: 3, blink: -9, look: 0, lookTo: 0, lookAt: 2, hootT: -9, peekT: -9, hoots: 0, nextHoot: 12 };
      function layoutOwl(){
        const T = TREES.find(T => T.hollow);
        OWL.on = !!T; OWL.T = T || null;
        if (T){ OWL.x = T.hollow.x; OWL.y = T.hollow.y; OWL.s = T.hollow.rx / 15; }
      }
      const owlAwake = () => L.daylight < 0.45 && RAIN.k < 0.5;
      function updateOwl(t, dt){
        if (!OWL.on) return;
        const night = owlAwake(), want = night ? 1 : (t < OWL.peekT + 2.4 ? 0.6 : 0);
        OWL.open += (want - OWL.open) * Math.min(1, dt * 5);
        if (night){
          if (t > OWL.blinkAt){ OWL.blink = t; OWL.blinkAt = t + 2.5 + Math.random() * 4; }
          if (t > OWL.lookAt){ OWL.lookTo = pick([-1, 0, 0, 1]); OWL.lookAt = t + 2 + Math.random() * 4; }
          if (t > OWL.nextHoot){ OWL.hootT = t; OWL.hoots++; OWL.nextHoot = t + 16 + Math.random() * 22; }
        } else OWL.lookTo = 0;
        OWL.look += (OWL.lookTo - OWL.look) * Math.min(1, dt * 5);
      }
      function owlTap(t){ if (owlAwake()){ OWL.hootT = t; OWL.hoots++; OWL.nextHoot = t + 16 + Math.random() * 22; } else OWL.peekT = t; }
      const owlAt = (dx, dy) => OWL.on && Math.hypot(dx - OWL.x, dy - OWL.y) < 22 * OWL.s + 4;
      function drawOwl(g, t){
        const s = OWL.s, hoot = clamp01((t - OWL.hootT) / 1.1), hk = hoot < 1 ? Math.sin(Math.PI * hoot) : 0, night = owlAwake();
        const bright = c => mixc(hourCol(c), c, 0.55);                    // the eyes keep their colour after dark
        g.save(); g.setTransform(DPR * S, 0, 0, DPR * S, DPR * OX, DPR * OY); g.translate(OWL.x, OWL.y);
        g.save(); g.scale(s, s);
        g.beginPath(); g.ellipse(0, 0, 15, 19.8, 0, 0, TAU); g.clip();
        g.translate(0, 3 - hk * 2.5); g.rotate(OWL.look * 0.1);
        const plum = hourCol([150, 106, 64]), plumD = hourCol([98, 66, 40]), chest = hourCol([206, 172, 124]), disc = hourCol([232, 208, 170]);
        // the body, puffed when it hoots
        g.fillStyle = rgb(plum); g.beginPath(); g.ellipse(0, 17, 13 + hk * 1.5, 14, 0, 0, TAU); g.fill();
        g.fillStyle = rgb(chest); g.beginPath(); g.ellipse(0, 18, 8.5 + hk, 11, 0, 0, TAU); g.fill();
        g.strokeStyle = rgb(plumD, 0.8); g.lineWidth = 1; g.lineCap = 'round'; g.beginPath();
        for (const [x, y] of [[-4, 11], [0, 12.5], [4, 11], [-2, 16], [2, 16]]){ g.moveTo(x - 1.6, y); g.lineTo(x, y + 1.8); g.lineTo(x + 1.6, y); }
        g.stroke();
        // the head: ear tufts, the two pale discs of the face
        g.fillStyle = rgb(plumD); g.beginPath(); g.moveTo(-12, -8); g.lineTo(-10.5, -17); g.lineTo(-4, -11); g.closePath(); g.moveTo(12, -8); g.lineTo(10.5, -17); g.lineTo(4, -11); g.closePath(); g.fill();
        g.fillStyle = rgb(plum); g.beginPath(); g.ellipse(0, -2, 13.5, 11.5, 0, 0, TAU); g.fill();
        g.fillStyle = rgb(disc); g.beginPath(); g.ellipse(-5.6, -1.5, 6.4, 6.8, 0, 0, TAU); g.ellipse(5.6, -1.5, 6.4, 6.8, 0, 0, TAU); g.fill();
        g.strokeStyle = rgb(plumD, 0.55); g.lineWidth = 0.9; g.beginPath(); g.ellipse(-5.6, -1.5, 6.4, 6.8, 0, 0, TAU); g.moveTo(12, -1.5); g.ellipse(5.6, -1.5, 6.4, 6.8, 0, 0, TAU); g.stroke();
        // the eyes
        const bl = t - OWL.blink < 0.16 ? 0.1 : 1;
        for (const sd of [-1, 1]){
          const ex = sd * 5.6, ey = -1.8, op = (night ? OWL.open : (sd < 0 ? OWL.open : 0)) * bl;
          if (op > 0.12){
            g.fillStyle = rgb(bright([255, 198, 46])); g.beginPath(); g.ellipse(ex, ey, 4.5, 4.5 * op, 0, 0, TAU); g.fill();
            g.fillStyle = '#1A120C'; g.beginPath(); g.ellipse(ex + OWL.look * 1.5, ey, 2.5, Math.min(2.5, 4.3 * op), 0, 0, TAU); g.fill();
            g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(ex + OWL.look * 1.5 + 0.9, ey - 1, 0.8, 0, TAU); g.fill();
          } else {
            g.strokeStyle = rgb(plumD); g.lineWidth = 1.3; g.beginPath(); g.arc(ex, ey - 1.5, 3.4, 0.25, Math.PI - 0.25); g.stroke();
          }
        }
        g.fillStyle = rgb(bright([226, 168, 62])); g.beginPath(); g.moveTo(-1.8, 1.4); g.lineTo(1.8, 1.4); g.lineTo(0, 5.4 + hk * 1.4); g.closePath(); g.fill();
        g.restore();
        if (night && OWL.open > 0.5){ glow(g, 'gold', -5.6 * s, 1.2 * s, 9 * s, 0.22); glow(g, 'gold', 5.6 * s, 1.2 * s, 9 * s, 0.22); }
        // the hoot: three soft rings going out
        if (hk > 0){
          g.strokeStyle = rgb([255, 250, 230], 0.6 * hk); g.lineWidth = 1.6; g.lineCap = 'round';
          for (let i = 0; i < 3; i++){ const rr = (24 + i * 9 + hoot * 16) * s; g.beginPath(); g.arc(0, -2, rr, -0.55, 0.3); g.stroke(); }
        }
        g.restore();
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE GROUND — painted ONCE per layout in neutral daylight (groundBase:
      // meadow, rises, the winding path, tufted grass, seed heads, crocuses,
      // the fence and its creeper, squill bulbs, the log, pumpkins, the leaf
      // litter, mushrooms, acorns) and re-lit per look into groundL together
      // with what follows the sun: cast shadows, sun flecks, the horizon haze.
      // Leaves that land and mushrooms that grow are stamped into the base.
      // ══════════════════════════════════════════════════════════════════════
      const GH = DH - HZ;
      const pathX = y => { const k = (y - HZ) / GH; return DW * (0.44 + 0.06 * k) + Math.sin(k * 5 + 0.5) * Math.min(86, DW * 0.06) * (1 - 0.6 * k); };
      const pathW = y => 12 + 120 * Math.pow(clamp01((y - HZ) / GH), 1.6);
      let FENCE = null, LOG = null, groundDirty = false, groundKey = '';
      const SHROOMS = [], PUDDLES = [], CARPET0 = [], ACORNS = [], PUMPKINS = [];
      let neutral = false;                                   // painting into a neutral base: the colours are not lit yet
      const hc = c => neutral ? c : hourCol(c);
      function layoutGround(){
        SHROOMS.length = 0; PUDDLES.length = 0; CARPET0.length = 0; ACORNS.length = 0; PUMPKINS.length = 0;
        const r = makeRng(DW | 0);
        // the fence runs in from the right edge along the back of the clearing
        const fx0 = narrow ? DW * 0.62 : AX(1105), fy = narrow ? 690 : 700;
        FENCE = { x0: fx0, x1: DW + 30, y: fy, posts: [] };
        for (let x = fx0; x < DW + 30; x += narrow ? 70 : 92) FENCE.posts.push(x);
        for (const T of TREES){
          // mushrooms under the trees, clear of the roots
          const n = 1 + Math.floor(r() * 3);
          for (let i = 0; i < n; i++){
            const side = r() < 0.5 ? -1 : 1;
            const kr = r(); SHROOMS.push({ x: T.x + side * (T.w0 * 2.3 + r() * T.spread * 0.4), y: T.base + 6 + r() * 22, s: 0.7 + r() * 0.5, kind: kr < 0.4 ? 'agaric' : kr < 0.7 ? 'bolete' : 'fairy', k: 1, born: -9 });
          }
          // the carpet already lying under each crown
          const n2 = Math.round((narrow ? 90 : 170) * (T.bare ? 1.8 : 1) * clamp(T.spread / 170, 0.6, 1.3)), pal = PALS[T.pal];
          for (let i = 0; i < n2; i++){
            const a = r() * TAU, rr = Math.sqrt(r()) * T.spread * 0.95;
            CARPET0.push({ x: T.x + Math.cos(a) * rr, y: T.base + 4 + Math.sin(a) * rr * 0.22 + r() * 14, s: 0.3 + r() * 0.3, a: r() * TAU, c: pal[(r() * pal.length) | 0], shape: (r() * LEAF_SHAPES) | 0 });
          }
          // acorns, cones and chestnuts at the foot
          const n3 = 2 + Math.floor(r() * 3);
          for (let i = 0; i < n3; i++){ const kk = r(); ACORNS.push({ x: T.x + (r() * 2 - 1) * T.spread * 0.5, y: T.base + 12 + r() * 18, kind: kk < 0.5 ? 'acorn' : kk < 0.78 ? 'cone' : 'chestnut', s: 0.75 + r() * 0.5, a: (r() - 0.5) * 1.2 }); }
        }
        // leaves blown out across the clearing
        for (let i = 0, m = narrow ? 50 : 130; i < m; i++){
          const y = HZ + 24 + Math.pow(r(), 0.7) * (GH - 30);
          CARPET0.push({ x: r() * DW, y, s: (0.2 + r() * 0.3) * (0.45 + 0.75 * (y - HZ) / GH), a: r() * TAU, c: (r() * LEAF_COLS.length) | 0, shape: (r() * LEAF_SHAPES) | 0 });
        }
        // a mossy log lies in the grass on the left (wide scenes)
        LOG = narrow ? null : { x: AX(528), y: 838, len: clamp(DW * 0.105, 120, 170), r: 17 };
        // pumpkins by the fence — where no trunk's foot would cut one and no nearer trunk hides one
        const sizes = narrow ? [0.8, 0.58] : [1.05, 0.74, 0.6];
        for (let i = -1; i < 9 && PUMPKINS.length < sizes.length; i++){
          const x = fx0 - 14 + i * 46, y = fy + 18 + (i & 1) * 10, hw = 31 * sizes[PUMPKINS.length];
          if (x + hw > DW - 4) break;
          let ok = true;
          for (const T of TREES){
            if (T.base < y + 6){ if (T.base > y - 70 && Math.abs(x - T.x) < trunkHW(T, T.base) * 1.6 + hw) ok = false; }
            else if (Math.abs(x - trunkX(T, y - 12)) < trunkHW(T, y - 12) + hw * 0.7) ok = false;
          }
          if (ok) PUMPKINS.push({ x, y, s: sizes[PUMPKINS.length], kind: PUMPKINS.length });
        }
        // puddles on the path (they only show once it has rained)
        for (let i = 0; i < 3; i++){ const y = 760 + i * 44 + r() * 20; PUDDLES.push({ x: pathX(y) + (r() - 0.5) * pathW(y) * 0.5, y, rx: 26 + r() * 30, ry: 6 + r() * 4, a: r() * 6 }); }
        SHROOMS.sort((a, b) => a.y - b.y);
      }
      // a mushroom at its foot — fly agaric (red dome, white warts, a skirt), a
      // bolete (chestnut cap over ochre pores) or a 'fairy' cluster of three tiny
      // honey-coloured cones; unit space ≈ design px at s = 1 (a cap ~28 px wide);
      // k = growth 0..1 for the ones that pop on a tap
      function drawMushroom(g, m, k){
        const sc = m.s * (k < 1 ? (1.15 - 0.15 * k) * k : 1); if (sc <= 0.02) return;
        const dl = neutral ? 1 : L.daylight;
        g.save(); g.translate(m.x, m.y); g.scale(sc, sc);
        g.fillStyle = rgb([20, 14, 8], 0.26 * dl); g.beginPath(); g.ellipse(2, 1, 14, 3.4, 0, 0, TAU); g.fill();
        if (m.kind === 'fairy'){
          const stem = hc([238, 224, 194]), cap = hc([210, 152, 70]);
          for (const [ox, h, w, ph] of [[-7, 13, 5, 0.1], [2, 19, 6.5, -0.05], [8, 10, 4.2, 0.15]]){
            const tx = ox + ph * 10;
            g.strokeStyle = rgb(stem); g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(ox, 0); g.quadraticCurveTo(ox + ph * 20, -h * 0.5, tx, -h); g.stroke();
            g.fillStyle = lg(g, tx - w, -h - w, tx + w, -h, [[0, rgb(mixc(cap, [255, 232, 176], 0.45))], [1, rgb(mixc(cap, [80, 40, 10], 0.3))]]);
            g.beginPath(); g.moveTo(tx - w, -h + 1); g.quadraticCurveTo(tx, -h - w * 2.2, tx + w, -h + 1); g.quadraticCurveTo(tx, -h + 3, tx - w, -h + 1); g.fill();
          }
          g.restore(); return;
        }
        // the stem: a tapered column shaded on both sides, swollen at the foot
        const stem = hc([242, 232, 210]), stemD = mixc(stem, [120, 90, 60], 0.38);
        g.fillStyle = lg(g, -6, 0, 6, 0, [[0, rgb(stemD)], [0.42, rgb(stem)], [1, rgb(stemD)]]);
        g.beginPath(); g.moveTo(-5.5, 1); g.quadraticCurveTo(-6.5, -9, -3.6, -24); g.lineTo(3.6, -24); g.quadraticCurveTo(6.5, -9, 5.5, 1); g.quadraticCurveTo(0, 3.2, -5.5, 1); g.fill();
        if (m.kind === 'agaric'){
          g.fillStyle = rgb(stem); g.beginPath(); g.ellipse(0, -16.5, 5.8, 2.1, 0, 0, TAU); g.fill();                 // the skirt
          g.fillStyle = rgb(stemD, 0.5); g.beginPath(); g.ellipse(0, -16, 5.8, 1.5, 0, 0, Math.PI); g.fill();
          g.fillStyle = rgb(hc([242, 226, 200])); g.beginPath(); g.ellipse(0, -22, 13.8, 3.7, 0, 0, TAU); g.fill();   // the gills
          g.strokeStyle = rgb(stemD, 0.4); g.lineWidth = 0.6; g.beginPath(); for (let i = -4; i <= 4; i++){ g.moveTo(i * 2.9, -18.7); g.lineTo(i * 2.4, -23.5); } g.stroke();
          const red = hc([220, 46, 34]);
          g.fillStyle = rg(g, -4, -35, 1, 17, [[0, rgb(mixc(red, [255, 196, 170], 0.5))], [0.5, rgb(red)], [1, rgb(mixc(red, [90, 10, 20], 0.45))]]);
          g.beginPath(); g.moveTo(-14.5, -23); g.quadraticCurveTo(-14.5, -40.5, 0, -41.5); g.quadraticCurveTo(14.5, -40.5, 14.5, -23); g.quadraticCurveTo(0, -19.5, -14.5, -23); g.fill();
          g.fillStyle = rgb(hc([255, 251, 242]), 0.94);
          g.beginPath(); for (const [x, y, rx, ry] of [[-7, -31, 2.1, 1.6], [-1, -36.8, 1.9, 1.4], [5, -32, 2.3, 1.7], [9.5, -26.5, 1.6, 1.2], [-10.5, -25.5, 1.5, 1.1], [2, -27, 1.3, 1], [-4, -27.5, 1.1, 0.9], [7, -37, 1.2, 0.9]]){ g.moveTo(x + rx, y); g.ellipse(x, y, rx, ry, 0, 0, TAU); } g.fill();
          g.fillStyle = rgb([255, 255, 255], 0.26 * dl); g.beginPath(); g.ellipse(-5.5, -35.5, 5, 2.2, -0.5, 0, TAU); g.fill();   // the sheen
        } else {
          const tan = hc([156, 98, 48]);
          g.fillStyle = rgb(hc([220, 188, 116])); g.beginPath(); g.ellipse(0, -22, 13, 3.6, 0, 0, TAU); g.fill();   // the ochre pores
          g.fillStyle = rg(g, -3, -33, 1, 16, [[0, rgb(mixc(tan, [255, 222, 172], 0.48))], [0.55, rgb(tan)], [1, rgb(mixc(tan, [40, 20, 10], 0.48))]]);
          g.beginPath(); g.moveTo(-13.5, -23); g.quadraticCurveTo(-13.5, -38.5, 0, -38.5); g.quadraticCurveTo(13.5, -38.5, 13.5, -23); g.quadraticCurveTo(0, -19.5, -13.5, -23); g.fill();
          g.fillStyle = rgb([255, 255, 255], 0.22 * dl); g.beginPath(); g.ellipse(-4.5, -32.5, 4.8, 2.1, -0.5, 0, TAU); g.fill();
        }
        g.restore();
      }
      function drawAcorn(g, A){
        g.save(); g.translate(A.x, A.y);
        g.fillStyle = 'rgba(26,16,10,.24)'; g.beginPath(); g.ellipse(1.5, 4 * A.s, 9 * A.s, 2.6 * A.s, 0, 0, TAU); g.fill();
        g.rotate(A.a); g.scale(A.s, A.s);
        if (A.kind === 'acorn'){
          g.fillStyle = rg(g, -2, 0, 1, 9, [[0, rgb(hc([226, 180, 110]))], [0.6, rgb(hc([190, 140, 76]))], [1, rgb(hc([128, 86, 44]))]]); g.beginPath(); g.ellipse(0, 2.5, 5.6, 7.6, 0, 0, TAU); g.fill();
          g.fillStyle = rgb(hc([112, 76, 42])); g.beginPath(); g.ellipse(0, -3.5, 6.6, 4.4, 0, Math.PI, TAU); g.lineTo(6.6, -2.4); g.quadraticCurveTo(0, -0.4, -6.6, -2.4); g.closePath(); g.fill();
          g.strokeStyle = rgb(hc([78, 50, 28]), 0.7); g.lineWidth = 0.6; g.beginPath(); for (let i = -2; i <= 2; i++){ g.moveTo(i * 2.2 - 1, -6.4 + Math.abs(i) * 0.6); g.lineTo(i * 2.4 + 1, -3); } g.stroke();
          g.fillStyle = rgb(hc([92, 62, 34])); g.fillRect(-0.9, -10.5, 1.8, 3.4);
          g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-2, 1, 1.2, 3, 0.2, 0, TAU); g.fill();
        } else if (A.kind === 'cone'){
          for (let i = 0; i < 7; i++){
            const y = -11 + i * 3.3, w = 3.2 + Math.sin((i + 0.6) / 7 * Math.PI) * 5.2;
            g.fillStyle = rgb(hc(i & 1 ? [128, 90, 52] : [108, 74, 42])); g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y - 2.6, w, y); g.quadraticCurveTo(w * 0.5, y + 4.6, 0, y + 4.2); g.quadraticCurveTo(-w * 0.5, y + 4.6, -w, y); g.fill();
            g.strokeStyle = rgb(hc([188, 150, 100]), 0.6); g.lineWidth = 0.6; g.beginPath(); g.moveTo(-w * 0.8, y + 0.4); g.quadraticCurveTo(0, y - 1.8, w * 0.8, y + 0.4); g.stroke();
          }
        } else {
          // a chestnut in its split green husk
          g.fillStyle = rgb(hc([150, 164, 74])); g.beginPath(); g.arc(0, 0, 7.2, 0, TAU); g.fill();
          g.strokeStyle = rgb(hc([118, 134, 56])); g.lineWidth = 0.8; g.beginPath(); for (let i = 0; i < 14; i++){ const a = i / 14 * TAU; g.moveTo(Math.cos(a) * 6.4, Math.sin(a) * 6.4); g.lineTo(Math.cos(a) * 9.6, Math.sin(a) * 9.6); } g.stroke();
          g.fillStyle = rg(g, -1.5, -1.5, 0.5, 6, [[0, rgb(hc([176, 96, 50]))], [1, rgb(hc([96, 44, 24]))]]); g.beginPath(); g.ellipse(0.6, 0.6, 4.8, 4.2, 0.3, 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-0.8, -1, 1.5, 0.8, -0.5, 0, TAU); g.fill();
        }
        g.restore();
      }
      function drawPumpkin(g, P){
        const pale = P.kind === 2;
        const c = pale ? [236, 224, 190] : [236, 128, 38], cd = pale ? [168, 146, 106] : [168, 70, 22], cl = pale ? [255, 251, 234] : [255, 188, 88];
        g.save(); g.translate(P.x, P.y); g.scale(P.s, P.s);
        g.save(); g.translate(4, 1); g.scale(38, 7.5); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, 'rgba(26,16,10,.5)'], [1, 'rgba(26,16,10,0)']]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
        for (const [ox, rx] of [[-19.5, 11], [19.5, 11], [-10.5, 12.5], [10.5, 12.5], [0, 12]]){      // the ribs, outer ones first
          g.fillStyle = rg(g, ox - 5, -32, 2, 36, [[0, rgb(cl)], [0.42, rgb(c)], [1, rgb(cd)]]);
          g.beginPath(); g.ellipse(ox, -19, rx, 20 - Math.abs(ox) * 0.13, 0, 0, TAU); g.fill();
          g.strokeStyle = rgb(cd, 0.5); g.lineWidth = 1; g.stroke();
        }
        g.lineCap = 'round'; g.strokeStyle = '#6A6C36'; g.lineWidth = 5.2; g.beginPath(); g.moveTo(0, -38); g.quadraticCurveTo(1, -45, 7.5, -47.5); g.stroke();
        g.strokeStyle = '#9CA454'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-1.2, -39); g.quadraticCurveTo(-0.2, -45, 6, -48); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-9.5, -30, 3.4, 7.2, 0.35, 0, TAU); g.fill();
        g.restore();
      }
      function drawLog(g, G){
        const rr = G.r, l = G.len, r = makeRng(77);
        g.save(); g.translate(G.x, G.y); g.rotate(-0.045);
        g.save(); g.translate(4, 5); g.scale(l * 0.58, 10); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, 'rgba(26,16,10,.55)'], [1, 'rgba(26,16,10,0)']]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
        const body = new Path2D();
        body.moveTo(-l / 2, -rr * 2 + 2); body.lineTo(l / 2 - 6, -rr * 2); body.quadraticCurveTo(l / 2 + 5, -rr, l / 2 - 6, 0); body.lineTo(-l / 2, 2); body.quadraticCurveTo(-l / 2 - 10, -rr, -l / 2, -rr * 2 + 2); body.closePath();
        g.fillStyle = lg(g, 0, -rr * 2, 0, 2, [[0, '#AC8A64'], [0.3, '#8C6C4A'], [0.75, '#5C4230'], [1, '#3A281C']]); g.fill(body);
        g.save(); g.clip(body);
        const dk = new Path2D(), lt = new Path2D();
        for (let i = 0; i < 28; i++){ const x = -l / 2 + r() * l, y = -rr * 2 + r() * rr * 2, ln = 12 + r() * 30, wob = (r() - 0.5) * 4; dk.moveTo(x, y); dk.quadraticCurveTo(x + ln / 2, y + wob, x + ln, y + (r() - 0.5) * 2); lt.moveTo(x, y - 1.6); lt.quadraticCurveTo(x + ln / 2, y + wob - 1.6, x + ln, y - 1.6); }
        g.lineCap = 'round'; g.strokeStyle = 'rgba(46,30,20,.6)'; g.lineWidth = 2; g.stroke(dk); g.strokeStyle = 'rgba(218,184,140,.3)'; g.lineWidth = 1; g.stroke(lt);
        for (let i = 0; i < 9; i++){ const x = -l / 2 + r() * l * 0.9, w = 10 + r() * 22; g.save(); g.translate(x, -rr * 2 + 3); g.scale(w, 5 + r() * 5); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, 'rgba(104,140,50,.92)'], [0.7, 'rgba(112,144,54,.6)'], [1, 'rgba(112,144,54,0)']]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); }
        g.restore();
        const ex = l / 2 - 4;                                           // the sawn end and its rings
        g.fillStyle = '#D6B280'; g.beginPath(); g.ellipse(ex, -rr, 8.5, rr, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(140,100,60,.7)'; g.lineWidth = 1; for (const k of [0.78, 0.52, 0.26]){ g.beginPath(); g.ellipse(ex + 0.6, -rr, 8.5 * k, rr * k, 0, 0, TAU); g.stroke(); }
        g.strokeStyle = '#5C4230'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(ex, -rr, 8.5, rr, 0, 0, TAU); g.stroke();
        for (const [x, y, s2] of [[-l * 0.22, -rr * 0.9, 1], [-l * 0.14, -rr * 1.3, 0.72], [l * 0.12, -rr * 0.7, 0.85]]){   // bracket fungi on its flank
          g.fillStyle = lg(g, 0, y - 5 * s2, 0, y + 3 * s2, [[0, '#F6E6C4'], [0.6, '#E4AA5E'], [1, '#A86A34']]);
          g.beginPath(); g.ellipse(x, y, 9 * s2, 5 * s2, 0, Math.PI, TAU); g.lineTo(x + 9 * s2, y + 1.5 * s2); g.quadraticCurveTo(x, y + 4 * s2, x - 9 * s2, y + 1.5 * s2); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(255,250,230,.85)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 9 * s2, 5 * s2, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
        }
        g.restore();
      }
      // an autumn crocus: kind 0 = סתוונית (lilac, leafless), 1 = חלמונית (yellow, with its narrow leaves)
      function drawCrocus(g, x, y, sc, kind, tilt){
        const c = kind ? [[255, 240, 136], [255, 210, 44], [228, 158, 14]] : [[252, 240, 252], [228, 178, 232], [176, 112, 192]];
        g.save(); g.translate(x, y); g.rotate(tilt); g.scale(sc, sc); g.lineCap = 'round';
        if (kind){ g.strokeStyle = '#5E7A34'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-1, 0); g.quadraticCurveTo(-8, -9, -12, -1); g.moveTo(1, 0); g.quadraticCurveTo(9, -10, 13, -3); g.stroke(); }
        g.strokeStyle = kind ? '#A2B464' : '#EFE6EE'; g.lineWidth = 2.3; g.beginPath(); g.moveTo(0, 1); g.lineTo(0, -7); g.stroke();
        g.fillStyle = rgb(mixc(c[1], c[2], 0.55));
        for (const [px, a] of [[-3.4, -0.36], [3.4, 0.36]]){ g.save(); g.translate(px, -6); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4.6, -8, 0, -15); g.quadraticCurveTo(4.6, -8, 0, 0); g.fill(); g.restore(); }
        g.fillStyle = lg(g, 0, -20, 0, -5, [[0, rgb(c[2])], [0.45, rgb(c[1])], [1, rgb(c[0])]]);
        g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(-5.6, -12, 0, -20.5); g.quadraticCurveTo(5.6, -12, 0, -5); g.fill();
        g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-1.3, -12, 1.1, 4, 0, 0, TAU); g.fill();
        g.restore();
      }
      // a sea squill's bulb, half out of the ground in its papery tunic, last year's dry leaves around it
      function drawBulb(g, Sq){
        g.save(); g.translate(Sq.x, Sq.y); g.scale(Sq.s, Sq.s); g.lineCap = 'round';
        g.save(); g.translate(5, 3); g.scale(25, 5.6); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, 'rgba(30,20,10,.42)'], [1, 'rgba(30,20,10,0)']]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
        g.strokeStyle = '#B49A5C'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-18, -12, -28, 2); g.moveTo(3, 0); g.quadraticCurveTo(16, -14, 26, 1); g.moveTo(0, 0); g.quadraticCurveTo(-9, -19, -16, -8); g.stroke();
        g.strokeStyle = '#D8C288'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-4, -1); g.quadraticCurveTo(-18, -13, -27, 1); g.moveTo(4, -1); g.quadraticCurveTo(16, -15, 25, 0); g.stroke();
        g.fillStyle = rg(g, -4, -7, 1, 18, [[0, '#DAB282'], [0.55, '#AA7C50'], [1, '#6C4830']]);
        g.beginPath(); g.moveTo(-13, 2); g.quadraticCurveTo(-15.5, -10, -4, -13); g.quadraticCurveTo(0, -17.5, 4, -13); g.quadraticCurveTo(15.5, -10, 13, 2); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(90,58,34,.55)'; g.lineWidth = 0.9; g.beginPath(); for (const k of [-0.62, -0.22, 0.25, 0.66]){ g.moveTo(k * 13, 1); g.quadraticCurveTo(k * 12, -8, k * 3, -14.5); } g.stroke();
        g.restore();
      }
      const GRASS = [[224, 200, 120], [178, 168, 76], [122, 134, 56], [86, 102, 44], [152, 162, 66]];
      // one tuft, painted now (the seat of a post, a pumpkin, the log)
      function tuft(g, x, y, sc, r){
        g.lineCap = 'round';
        for (let b = 0, nb = 5 + ((r() * 4) | 0); b < nb; b++){
          const lean = (r() - 0.5) * 1.5, len = (10 + r() * 16) * sc, bx = x + (r() - 0.5) * 9 * sc;
          g.strokeStyle = rgb(GRASS[1 + ((r() * 4) | 0)]); g.lineWidth = (1.2 + r()) * sc;
          g.beginPath(); g.moveTo(bx, y); g.quadraticCurveTo(bx + Math.sin(lean) * len * 0.25, y - len * 0.6, bx + Math.sin(lean) * len, y - Math.cos(lean) * len); g.stroke();
        }
      }
      function paintFence(g, r){
        const F = FENCE, wood = [152, 124, 94], woodD = [92, 68, 50], woodL = [202, 178, 144];
        const P = F.posts.map(x => ({ x, tilt: (r() - 0.5) * 0.07, h: 70 + r() * 9, w: 7 + r() * 2.4, yr: [(r() - 0.5) * 5, (r() - 0.5) * 5] }));
        g.lineCap = 'round';
        // the rails, a span at a time: split timber, never quite level
        for (let i = 0; i < P.length; i++){
          const A = P[i], Bp = P[i + 1] || { x: F.x1 + 40, yr: [0, 0] };
          for (let k = 0; k < 2; k++){
            const ya = F.y - 54 + k * 26 + A.yr[k], yb = F.y - 54 + k * 26 + Bp.yr[k], th = 7.6;
            g.fillStyle = 'rgba(30,20,12,.16)'; g.beginPath(); g.moveTo(A.x, ya + th + 3); g.lineTo(Bp.x, yb + th + 3); g.lineTo(Bp.x, yb + th + 7); g.lineTo(A.x, ya + th + 7); g.fill();
            g.fillStyle = lg(g, 0, Math.min(ya, yb), 0, Math.max(ya, yb) + th, [[0, rgb(woodL)], [0.35, rgb(wood)], [1, rgb(woodD)]]);
            g.beginPath(); g.moveTo(A.x - 5, ya); g.lineTo(Bp.x + 5, yb); g.lineTo(Bp.x + 5, yb + th); g.lineTo(A.x - 5, ya + th); g.closePath(); g.fill();
            g.strokeStyle = rgb(woodD, 0.5); g.lineWidth = 0.8; g.beginPath();
            for (let q = 0; q < 2; q++){ const o = 2 + q * 2.6 + r(); g.moveTo(A.x + r() * 20, ya + o); g.lineTo(Bp.x - r() * 24, yb + o + (r() - 0.5)); }
            g.stroke();
            g.strokeStyle = 'rgba(255,244,220,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(A.x - 4, ya + 0.6); g.lineTo(Bp.x + 4, yb + 0.6); g.stroke();
          }
        }
        // the posts: a lit face and a shaded one, a slanted cut on top, grain, a knot
        for (const A of P){
          g.save(); g.translate(A.x, F.y + 4); g.rotate(A.tilt);
          g.save(); g.translate(3, 0); g.scale(A.w * 2, 3.6); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, 'rgba(28,18,10,.45)'], [1, 'rgba(28,18,10,0)']]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
          g.fillStyle = lg(g, -A.w, 0, A.w, 0, [[0, rgb(woodL)], [0.5, rgb(wood)], [0.56, rgb(mixc(wood, woodD, 0.55))], [1, rgb(woodD)]]);
          g.beginPath(); g.moveTo(-A.w, 0); g.lineTo(-A.w, -A.h + 5); g.lineTo(-A.w * 0.2, -A.h); g.lineTo(A.w, -A.h + 7); g.lineTo(A.w, 0); g.closePath(); g.fill();
          g.strokeStyle = rgb(woodD, 0.55); g.lineWidth = 0.8; g.beginPath();
          for (let q = 0; q < 3; q++){ const x = -A.w * 0.75 + q * A.w * 0.5, y0 = -6 - r() * 20; g.moveTo(x, y0); g.lineTo(x + (r() - 0.5) * 1.5, y0 - 14 - r() * 24); }
          g.stroke();
          g.fillStyle = rgb(woodD, 0.7); g.beginPath(); g.ellipse(-A.w * 0.3, -A.h * (0.3 + r() * 0.3), 1.6, 2.4, 0, 0, TAU); g.fill();
          g.strokeStyle = 'rgba(255,246,224,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-A.w + 0.6, -2); g.lineTo(-A.w + 0.6, -A.h + 5.5); g.lineTo(-A.w * 0.2, -A.h + 0.6); g.stroke();
          g.restore();
        }
        // a creeper turning red along the first spans
        const x0 = F.posts[0], span = (F.posts[1] || x0 + 80) - x0, stem = new Path2D(), groups = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
        stem.moveTo(x0 + 5, F.y - 4);
        stem.bezierCurveTo(x0 - 6, F.y - 24, x0 + 8, F.y - 44, x0 + 1, F.y - 58);
        const vy = x => F.y - 57 + Math.sin((x - x0) * 0.09) * 4.5;
        for (let x = x0; x <= x0 + span * 1.75; x += 6) stem.lineTo(x, vy(x));
        g.strokeStyle = '#6A4A32'; g.lineWidth = 1.5; g.stroke(stem);
        for (let i = 0; i < 46; i++){
          const onPost = i < 9, x = onPost ? x0 + (r() - 0.5) * 12 : x0 + r() * span * 1.75, y = onPost ? F.y - 8 - r() * 50 : vy(x) + (r() - 0.25) * 13, s = 3.6 + r() * 3;
          leafPath(groups[(r() * 4) | 0], x, y, s, Math.PI / 2 + (r() - 0.5) * 1.8);
        }
        const VC = [[200, 50, 40], [228, 100, 44], [160, 34, 46], [236, 150, 60]];
        for (let i = 0; i < 4; i++){ g.fillStyle = rgb(VC[i]); g.fill(groups[i]); }
      }
      function paintGroundBase(){
        const B = groundBase, g = B.cx; toDesign(B); neutral = true;
        const X0 = -OX / S - 12, XW = W / S + 24, r = makeRng(DW * 3 + 1), kOf = y => clamp01((y - HZ) / GH);
        // the meadow: straw far off, greener and deeper toward the front
        g.fillStyle = lg(g, 0, HZ, 0, DH, [[0, '#DCCB8C'], [0.12, '#D0BE7A'], [0.4, '#B8AA5E'], [0.75, '#98994C'], [1, '#78823E']]);
        g.fillRect(X0, HZ - 8, XW, GH + 24);
        // patches — greened by the first rain, still straw, bare earth
        const PT = [[104, 134, 58], [216, 188, 104], [152, 120, 72], [122, 142, 60], [228, 202, 122]];
        for (let i = 0, m = narrow ? 22 : 42; i < m; i++){
          const k = Math.pow(r(), 0.8), y = HZ + 8 + k * GH, x = r() * DW, rx = (60 + r() * 150) * (0.4 + k), c = PT[(r() * PT.length) | 0];
          g.save(); g.translate(x, y); g.scale(rx, rx * (0.1 + 0.12 * k)); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, rgb(c, 0.36)], [1, rgb(c, 0)]]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
        }
        // gentle rises: a lit crest, the fall behind it in shade
        for (const [y0, amp, a] of [[HZ + 30, 5, 0.12], [HZ + 92, 9, 0.13], [HZ + 186, 14, 0.13]]){
          g.beginPath(); g.moveTo(X0, y0 + 46);
          for (let x = X0; x <= X0 + XW + 24; x += 24) g.lineTo(x, y0 + (vnoise(y0, x / 260) - 0.5) * amp * 2);
          g.lineTo(X0 + XW + 24, y0 + 46); g.closePath();
          g.fillStyle = lg(g, 0, y0 - amp, 0, y0 + 46, [[0, rgb([64, 62, 28], a)], [1, 'rgba(64,62,28,0)']]); g.fill();
          g.strokeStyle = 'rgba(255,240,180,.16)'; g.lineWidth = 2; g.beginPath();
          for (let x = X0; x <= X0 + XW + 24; x += 24){ const y = y0 + (vnoise(y0, x / 260) - 0.5) * amp * 2 - 1.5; if (x === X0) g.moveTo(x, y); else g.lineTo(x, y); }
          g.stroke();
        }
        // the far field: fine dry stubble under the horizon
        for (let pass = 0; pass < 2; pass++){
          g.strokeStyle = pass ? 'rgba(244,226,160,.5)' : 'rgba(120,118,56,.4)'; g.lineWidth = 0.9; g.beginPath();
          for (let i = 0, m = Math.round(DW * 0.4); i < m; i++){ const y = HZ + 3 + Math.pow(r(), 1.6) * 110, x = r() * DW, l = 2 + kOf(y) * 16; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 2, y - l); }
          g.stroke();
        }
        // the dirt path winding up to the horizon: feathered verges, a worn middle, stones
        const dirt = [188, 154, 106], dirtD = [140, 108, 70], dirtL = [218, 190, 142];
        const edge = (sd, wk, y) => pathX(y) + sd * pathW(y) * wk * 0.5 + (vnoise(sd + 5, y / 38) - 0.5) * 18 * kOf(y);
        for (const [wk, col, a] of [[1.55, dirtD, 0.2], [1.2, dirt, 0.55], [1.0, dirt, 1], [0.55, dirtL, 0.5]]){
          g.fillStyle = rgb(col, a); g.beginPath(); g.moveTo(edge(-1, wk, HZ), HZ);
          for (let y = HZ; y <= DH + 12; y += 10) g.lineTo(edge(-1, wk, y), y);
          for (let y = DH + 12; y >= HZ; y -= 10) g.lineTo(edge(1, wk, y), y);
          g.closePath(); g.fill();
        }
        g.strokeStyle = rgb(dirtD, 0.3); g.lineCap = 'round';
        for (const sd of [-1, 1]){ g.beginPath(); for (let y = HZ + 30; y <= DH + 12; y += 10){ const x = pathX(y) + sd * pathW(y) * 0.2 + (vnoise(sd + 9, y / 50) - 0.5) * 6; g.lineWidth = 1 + 3 * kOf(y); if (y === HZ + 30) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
        for (let i = 0, m = narrow ? 16 : 30; i < m; i++){
          const y = HZ + 46 + r() * (GH - 46), k = kOf(y), x = pathX(y) + (r() - 0.5) * pathW(y) * 1.15, s = (1.6 + r() * 4.6) * (0.4 + 0.8 * k);
          g.fillStyle = 'rgba(60,44,30,.32)'; g.beginPath(); g.ellipse(x + s * 0.3, y + s * 0.4, s * 1.1, s * 0.5, 0, 0, TAU); g.fill();
          g.fillStyle = rgb(mixc([148, 138, 126], [196, 186, 170], r())); g.beginPath(); g.ellipse(x, y, s, s * 0.64, r(), 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,250,240,.4)'; g.beginPath(); g.ellipse(x - s * 0.25, y - s * 0.22, s * 0.45, s * 0.2, 0, 0, TAU); g.fill();
        }
        // grass: tufts of blades in five tones (straw … deep green), batched per tone and width; seed heads
        const LW = [0.9, 1.5, 2.3], tufts = GRASS.map(() => [new Path2D(), new Path2D(), new Path2D()]), roots = new Path2D(), stalks = new Path2D(), heads = new Path2D();
        const blade = (P, bx, y, lean, len) => { P.moveTo(bx, y); P.quadraticCurveTo(bx + Math.sin(lean) * len * 0.25, y - len * 0.6, bx + Math.sin(lean) * len, y - Math.cos(lean) * len); };
        for (let i = 0, m = Math.round(DW * 0.4); i < m; i++){
          const k = Math.pow(r(), 0.72), y = HZ + 12 + k * (GH - 2), x = r() * (DW + 40) - 20, sc = 0.3 + 0.95 * k, wc = k < 0.3 ? 0 : k < 0.65 ? 1 : 2;
          const tn = r() < 0.26 + 0.3 * (1 - k) ? 0 : 1 + ((r() * 4) | 0), nb = 4 + ((r() * 5) | 0), onPath = Math.abs(x - pathX(y)) < pathW(y) * 0.47;
          for (let b = 0; b < nb; b++){
            const lean = (r() - 0.5) * 1.4 + 0.12, len = (11 + r() * 22) * sc, bx = x + (r() - 0.5) * 9 * sc, hi = r() < 0.2;
            if (!onPath) blade(tufts[hi ? (tn ? 0 : 4) : tn][wc], bx, y, lean, len);
          }
          if (!onPath){ roots.moveTo(x + 7 * sc, y + 1); roots.ellipse(x, y + 1, 7 * sc, 2.2 * sc, 0, 0, TAU); }
        }
        g.fillStyle = 'rgba(52,58,24,.26)'; g.fill(roots);
        for (let tn = 0; tn < GRASS.length; tn++) for (let wc = 0; wc < 3; wc++){ g.strokeStyle = rgb(GRASS[tn], 0.92); g.lineWidth = LW[wc]; g.lineCap = wc < 2 ? 'butt' : 'round'; g.stroke(tufts[tn][wc]); }
        g.lineCap = 'round';
        for (let i = 0, m = narrow ? 24 : 54; i < m; i++){
          const k = 0.15 + r() * 0.85, y = HZ + k * GH, x = r() * DW, sc = 0.35 + 0.8 * k, lean = (r() - 0.5) * 0.5 + 0.14, len = (30 + r() * 34) * sc;
          if (Math.abs(x - pathX(y)) < pathW(y) * 0.6) continue;
          const tx = x + Math.sin(lean) * len, ty = y - Math.cos(lean) * len;
          blade(stalks, x, y, lean, len); heads.moveTo(tx + 2.2 * sc, ty); heads.ellipse(tx, ty - 3 * sc, 2.2 * sc, 6.5 * sc, lean, 0, TAU);
        }
        g.strokeStyle = 'rgba(206,180,104,.95)'; g.lineWidth = 1.1; g.stroke(stalks); g.fillStyle = '#E8CE86'; g.fill(heads);
        // autumn crocuses in little colonies
        for (let i = 0, m = narrow ? 6 : 13; i < m; i++){
          const k = 0.16 + r() * 0.8, y = HZ + k * GH, x = r() * DW, kind = r() < 0.55 ? 0 : 1, nf = 3 + ((r() * 5) | 0), sc = 0.42 + 0.72 * k;
          const skip = Math.abs(x - pathX(y)) < pathW(y) * 0.7 + 20 * sc || trunkBlock(x, y - 6);
          for (let j = 0; j < nf; j++){ const fx = x + (r() - 0.5) * 50 * sc, fy = y + (r() - 0.5) * 13 * sc, fs = sc * (0.8 + r() * 0.45), tl = (r() - 0.5) * 0.5; if (!skip) drawCrocus(g, fx, fy, fs, kind, tl); }
        }
        if (FENCE){ paintFence(g, r); for (const x of FENCE.posts) tuft(g, x + (r() - 0.5) * 8, FENCE.y + 6, 0.7, r); }
        for (const Sq of SQUILLS) drawBulb(g, Sq);
        if (LOG){ drawLog(g, LOG); for (let i = 0; i < 7; i++) tuft(g, LOG.x - LOG.len / 2 + r() * LOG.len, LOG.y + 3 + r() * 3, 0.95, r); }
        for (const P of PUMPKINS){ drawPumpkin(g, P); tuft(g, P.x - 26 * P.s, P.y + 3, 0.8, r); tuft(g, P.x + 24 * P.s, P.y + 2, 0.7, r); }
        // the leaf litter: every leaf lies flat with its own little shadow
        g.fillStyle = 'rgba(40,24,10,.22)'; g.beginPath();
        for (const lf of CARPET0){ const d = LEAF_D * lf.s; g.moveTo(lf.x + 1.5 + d * 0.36, lf.y + 1.6); g.ellipse(lf.x + 1.5, lf.y + 1.6, d * 0.36, d * 0.16, 0, 0, TAU); }
        g.fill();
        for (const lf of CARPET0) stampFlat(g, leafSheet, lf.x, lf.y, LEAF_D * lf.s, lf.a, lf.c, lf.shape, B);
        toDesign(B);
        for (const A of ACORNS) drawAcorn(g, A);
        for (const m of SHROOMS) if (m.k >= 1) drawMushroom(g, m, 1);
        neutral = false;
      }
      // a leaf lying on the ground (the sheet's cell, flattened in the ground plane)
      // (one setTransform — the band's design transform × translate · flatten · rotate — and one blit;
      //  the caller puts the design transform back when it has finished stamping)
      function stampFlat(g, sheet, x, y, d, rot, c, shape, B){
        const k = B.d * S, cs = Math.cos(rot) * k, sn = Math.sin(rot) * k;
        g.setTransform(cs, sn * 0.46, -sn, cs * 0.46, k * x + B.d * OX, k * y + B.d * (OY - B.sy0));
        g.drawImage(sheet, c * LPX, shape * LPX, LPX, LPX, -d / 2, -d / 2, d, d);
      }
      // the ground in the light of the hour: the base re-lit + what follows the sun
      function paintGroundL(){
        const B = groundL, g = B.cx, cw = B.cv.width, ch = B.cv.height;
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        g.drawImage(groundBase.cv, 0, 0);
        if (wet > 0.02){ g.fillStyle = rgb([46, 36, 34], 0.22 * wet); g.fillRect(0, 0, cw, ch); }     // wet earth is darker
        hourBlend(g, 0, 0, cw, ch);
        toDesign(B);
        const X0 = -OX / S - 12, XW = W / S + 24, sp = sunPos(tod), mp = moonPos(tod), sunny = sp.up && L.sunA > 0.1;
        let lx = null, sa = 0, low = 0;
        if (sunny){ lx = sp.x; low = clamp01((sp.y - 200) / 330); sa = 0.36 * L.daylight * L.sunA * (1 - 0.75 * RAIN.k); }
        else if (mp.up && L.moon > 0.1){ lx = mp.x; low = clamp01((mp.y - 200) / 330); sa = 0.22 * L.moon; }
        // the pool of low light on the grass under the sun / the moon
        if (sunny && L.warm > 0.05){ g.save(); g.translate(sp.x, HZ - 2); g.scale(DW * 0.6, 250); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, rgb([255, 220, 140], 0.34 * L.warm * L.sunA)], [1, 'rgba(255,220,140,0)']]); g.beginPath(); g.arc(0, 0, 1, 0, Math.PI); g.fill(); g.restore(); }
        else if (!sunny && mp.up && L.moon > 0.2){ g.save(); g.translate(mp.x, HZ - 2); g.scale(DW * 0.5, 230); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, rgb([150, 176, 255], 0.16 * L.moon)], [1, 'rgba(150,176,255,0)']]); g.beginPath(); g.arc(0, 0, 1, 0, Math.PI); g.fill(); g.restore(); }
        // every tree's shadow falls toward us and away from the light — long when it is low
        if (lx !== null && sa > 0.02){
          const r = makeRng(31), sh = [34, 22, 48], flecks = new Path2D();
          for (const T of TREES){
            const sdx = clamp((T.x - lx) / (DW * 0.6), -1, 1), len = T.h * (0.16 + 0.5 * low), a = sa * (T.bare ? 0.5 : 1), hwB = trunkHW(T, T.base);
            const ex = T.x + sdx * len * 0.9, ey = T.base + 6 + len * 0.42;
            g.fillStyle = lg(g, T.x, T.base, ex, ey, [[0, rgb(sh, a)], [1, rgb(sh, 0)]]);
            g.beginPath(); g.moveTo(T.x - hwB * 0.8, T.base + 4); g.lineTo(T.x + hwB * 0.8, T.base + 4); g.lineTo(ex + hwB * 1.3, ey); g.lineTo(ex - hwB * 1.3, ey); g.closePath(); g.fill();
            const cx = T.x + sdx * len * 1.15, cy = T.base + 10 + len * 0.5, rx = T.spread * (1.05 + 0.2 * low), ry = T.spread * (0.2 + 0.16 * low);
            g.save(); g.translate(cx, cy); g.scale(rx, ry);
            g.fillStyle = rg(g, 0, 0, 0, 1, [[0, rgb(sh, a * (T.bare ? 0.5 : 0.95))], [0.55, rgb(sh, a * (T.bare ? 0.3 : 0.6))], [1, rgb(sh, 0)]]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
            if (!T.bare) for (let i = 0; i < 7; i++){ const fx = cx + (r() - 0.5) * rx * 1.3, fy = cy + (r() - 0.5) * ry * 1.2, fr = 5 + r() * 12; flecks.moveTo(fx + fr, fy); flecks.ellipse(fx, fy, fr, fr * 0.3, 0, 0, TAU); }
          }
          g.fillStyle = sunny ? rgb([255, 232, 160], 0.2 * L.sunA * (0.4 + 0.6 * L.warm) * (1 - RAIN.k)) : rgb([190, 208, 255], 0.1 * L.moon);
          g.fill(flecks);
        }
        // a dew-strung spider web in the corner of the first post and the top rail (brightest in the morning)
        if (FENCE){
          const r = makeRng(8), px = FENCE.posts[0] + 6, py = FENCE.y - 48, wr = 34, wa = 0.2 + 0.36 * clamp01(1 - Math.abs(tod - 0.1) * 6) * L.daylight + 0.1 * L.moon;
          g.strokeStyle = rgb([255, 255, 255], wa); g.lineWidth = 0.8; g.beginPath();
          for (let i = 0; i < 7; i++){ const a = i / 6 * Math.PI / 2; g.moveTo(px, py); g.lineTo(px + Math.cos(a) * wr, py + Math.sin(a) * wr); }
          for (let k = 0.2; k <= 1; k += 0.16){ for (let i = 0; i <= 6; i++){ const a = i / 6 * Math.PI / 2, x = px + Math.cos(a) * wr * k * (i % 2 ? 0.96 : 1), y = py + Math.sin(a) * wr * k * (i % 2 ? 0.96 : 1); if (i) g.lineTo(x, y); else g.moveTo(x, y); } }
          g.stroke();
          g.fillStyle = rgb([255, 255, 255], Math.min(1, wa * 1.7)); g.beginPath(); for (let i = 0; i < 10; i++){ const a = r() * Math.PI / 2, k = 0.3 + r() * 0.7, x = px + Math.cos(a) * wr * k, y = py + Math.sin(a) * wr * k; g.moveTo(x + 1.1, y); g.arc(x, y, 1.1, 0, TAU); } g.fill();
        }
        // the far end of the meadow melts into the haze
        g.fillStyle = lg(g, 0, HZ, 0, HZ + 120, [[0, rgb(L.hz, Math.min(0.9, 0.6 + 0.25 * L.mist))], [0.35, rgb(L.hz, 0.26 + 0.2 * L.mist)], [1, rgb(L.hz, 0)]]);
        g.fillRect(X0, HZ - 8, XW, 130);
        groundDirty = false; PROF.grounds = (PROF.grounds || 0) + 1;
      }
      // the puddles, live: a mirror of the sky that only shows once it has rained
      function drawPuddles(g, t){
        if (wet < 0.02) return;
        const sky = mixc(L.mid, L.hz, 0.4), k = 0.55 + 0.45 * wet;
        for (const P of PUDDLES){
          g.fillStyle = rgb([40, 30, 24], 0.4 * wet); g.beginPath(); g.ellipse(P.x, P.y + 1, P.rx * k + 3, P.ry * k + 1.5, 0, 0, TAU); g.ellipse(P.x + P.rx * 0.55, P.y + 2, P.rx * k * 0.6 + 3, P.ry * k * 0.7 + 1.5, 0, 0, TAU); g.fill();
          g.fillStyle = lg(g, 0, P.y - P.ry, 0, P.y + P.ry, [[0, rgb(mixc(sky, [30, 34, 50], 0.35), 0.85 * wet)], [1, rgb(mixc(sky, [255, 255, 255], 0.15), 0.85 * wet)]]);
          g.beginPath(); g.ellipse(P.x, P.y, P.rx * k, P.ry * k, 0, 0, TAU); g.ellipse(P.x + P.rx * 0.55, P.y + 1, P.rx * k * 0.6, P.ry * k * 0.7, 0, 0, TAU); g.fill();
          g.strokeStyle = rgb([255, 255, 255], 0.4 * wet * (0.3 + 0.7 * L.daylight)); g.lineWidth = 1.1;
          g.beginPath(); g.ellipse(P.x - P.rx * 0.1, P.y - P.ry * 0.2, P.rx * 0.5, P.ry * 0.4, 0, Math.PI * 1.1, Math.PI * 1.8); g.stroke();
          if (RAIN.k > 0.2){ const ph = (t * 1.3 + P.a) % 1; g.strokeStyle = rgb([255, 255, 255], 0.35 * (1 - ph) * RAIN.k); g.beginPath(); g.ellipse(P.x + Math.sin(P.a + Math.floor(t * 1.3 + P.a) * 2.4) * P.rx * 0.4, P.y, P.rx * 0.35 * ph + 1, P.ry * 0.4 * ph + 0.4, 0, 0, TAU); g.stroke(); }
        }
      }
      // the mushrooms that are still growing (popped by a tap); a grown one is stamped into the ground
      function drawLiveShrooms(g, t){
        for (const m of SHROOMS){
          if (m.k >= 1 && m.born < 0) continue;              // already part of the ground
          m.k = clamp01((t - m.born) / 0.9);
          if (m.k >= 1 && m.born >= 0 && groundBase){
            m.born = -1; neutral = true; toDesign(groundBase); drawMushroom(groundBase.cx, m, 1); neutral = false; groundDirty = true;
          }
          drawMushroom(g, m, smooth(m.k));
        }
      }
      function popMushroom(x, y, t){
        const kr = Math.random(); SHROOMS.push({ x, y, s: 0.7 + Math.random() * 0.45, kind: kr < 0.5 ? 'agaric' : kr < 0.8 ? 'bolete' : 'fairy', k: 0, born: t });
        SHROOMS.sort((a, b) => a.y - b.y);
      }

      // ══════════════════════════════════════════════════════════════════════
      // FALLING LEAVES — a baked sheet (6 species × 12 colours) tumbling on the
      // wind; where one lands it is stamped into the ground and stays
      // ══════════════════════════════════════════════════════════════════════
      const LEAF_D = 44, LPX = 56, LEAF_SHAPES = 6;          // a leaf's size in design px at sz 1 · its cell in the sheet
      let leafSheet = null, leafSheetT = null;
      // k: 0 maple · 1 oak · 2 ginkgo · 3 birch (toothed) · 4 aspen (round) · 5 willow — stem down, centred
      function leafShape(g, k, s){
        const half = (wf, yt, yb, n) => {
          g.moveTo(0, yt * s);
          for (let i = 1; i < n; i++){ const u = i / n; g.lineTo(wf(u) * s, lerp(yt, yb, u) * s); }
          g.lineTo(0, yb * s);
          for (let i = n - 1; i > 0; i--){ const u = i / n; g.lineTo(-wf(u) * s, lerp(yt, yb, u) * s); }
          g.closePath();
        };
        g.beginPath();
        if (k === 0){
          const P = [[0, -1], [0.15, -0.62], [0.4, -0.8], [0.4, -0.42], [0.98, -0.46], [0.74, -0.1], [0.96, 0.12], [0.5, 0.18], [0.58, 0.58], [0.14, 0.4], [0, 0.7]];
          g.moveTo(0, -s); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0] * s, P[i][1] * s);
          for (let i = P.length - 2; i > 0; i--) g.lineTo(-P[i][0] * s, P[i][1] * s);
          g.closePath();
        } else if (k === 1) half(u => (0.16 + 0.44 * Math.pow(Math.sin(Math.PI * u), 0.7)) * (0.72 + 0.28 * Math.cos(u * TAU * 4.4 + 0.5)), -1, 0.9, 40);
        else if (k === 2){
          const cy = 0.55 * s, R = 1.3 * s;
          g.moveTo(0, cy);
          for (let i = 0; i <= 30; i++){ const a = -Math.PI + 0.42 + (Math.PI - 0.84) * i / 30, d = a + Math.PI / 2, rr = R * (1 + 0.035 * Math.sin(a * 17)) * (1 - 0.3 * Math.exp(-(d * d) / 0.012)); g.lineTo(Math.cos(a) * rr, cy + Math.sin(a) * rr); }
          g.closePath();
        } else if (k === 3) half(u => 0.64 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.6)), 0.9) * (1 + 0.08 * (((u * 12) % 1) < 0.5 ? 1 : -1)), -1, 0.86, 48);
        else if (k === 4) half(u => 0.88 * Math.pow(Math.max(0, 1 - Math.pow(2 * u - 1.08, 2)), 0.55) * (u < 0.12 ? u / 0.12 : 1), -0.96, 0.82, 30);
        else half(u => 0.25 * Math.sin(Math.PI * Math.pow(u, 0.8)), -1, 0.95, 20);
      }
      function bakeLeafSheet(){
        const cv = mkCanvas(LPX * LEAF_COLS.length, LPX * LEAF_SHAPES), g = cv.getContext('2d'), s = LEAF_D * 0.4;
        for (let k = 0; k < LEAF_SHAPES; k++) for (let c = 0; c < LEAF_COLS.length; c++){
          g.save(); g.translate(c * LPX + LPX / 2, k * LPX + LPX / 2); g.scale(LPX / LEAF_D, LPX / LEAF_D);
          const col = LEAF_COLS[c], edge = LEAF_COLS[Math.min(LEAF_COLS.length - 1, c + 2)], vein = mixc(col, [70, 24, 10], 0.5);
          // a leaf turns from its edges: paler at the heart, the next colour down at the rim
          g.fillStyle = rg(g, -s * 0.15, -s * 0.1, s * 0.1, s * 1.25, [[0, rgb(mixc(col, [255, 246, 200], 0.34))], [0.5, rgb(col)], [1, rgb(mixc(edge, [80, 26, 12], 0.22))]]);
          leafShape(g, k, s); g.fill();
          g.strokeStyle = rgb(vein, 0.4); g.lineWidth = 0.8; g.stroke();
          g.save(); g.clip();
          g.fillStyle = lg(g, -s, 0, s, 0, [[0, 'rgba(255,250,220,.2)'], [0.5, 'rgba(255,250,220,0)'], [0.5, 'rgba(60,20,8,.08)'], [1, 'rgba(60,20,8,.26)']]); g.fillRect(-s * 1.3, -s * 1.3, s * 2.6, s * 2.6);
          g.strokeStyle = rgb(vein, 0.62); g.lineWidth = 0.9; g.lineCap = 'round'; g.beginPath();
          if (k === 0){ for (const [x, y] of [[0, -0.86], [0.78, -0.4], [0.76, 0.1], [-0.78, -0.4], [-0.76, 0.1], [0.4, 0.5], [-0.4, 0.5]]){ g.moveTo(0, s * 0.42); g.lineTo(x * s, y * s); } }
          else if (k === 2){ for (let i = 0; i < 9; i++){ const a = -Math.PI + 0.55 + (Math.PI - 1.1) * i / 8; g.moveTo(0, s * 0.55); g.lineTo(Math.cos(a) * s * 1.18, s * 0.55 + Math.sin(a) * s * 1.18); } }
          else {
            const w = [0, 0.4, 0, 0.5, 0.66, 0.2][k];
            g.moveTo(0, s * 0.9); g.lineTo(0, -s * 0.84);
            for (let i = 0; i < 4; i++){ const y = s * (0.55 - i * 0.36); g.moveTo(0, y); g.lineTo(s * w, y - s * 0.3); g.moveTo(0, y); g.lineTo(-s * w, y - s * 0.3); }
          }
          g.stroke(); g.restore();
          g.strokeStyle = rgb(vein); g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, s * (k === 2 ? 0.5 : 0.84)); g.lineTo(s * 0.07, s * 1.18); g.stroke();   // the stem
          g.restore();
        }
        leafSheet = cv; leafSheetT = mkCanvas(cv.width, cv.height);
      }
      const LEAVES = [], MAX_LEAVES = IS_TOUCH ? 70 : 120;
      let leafAcc = 0, released = 0, landed = 0;
      function releaseLeaf(T, pt, burst){
        if (LEAVES.length >= MAX_LEAVES) return;
        pt = pt || crownPoint(T);
        LEAVES.push({ x: pt.x, y: pt.y, vx: (Math.random() - 0.5) * 20 + (burst ? (Math.random() - 0.5) * 120 : 0), vy: burst ? -20 - Math.random() * 60 : 0,
          rot: Math.random() * TAU, rv: (Math.random() - 0.5) * 6, ph: Math.random() * TAU, f: 2 + Math.random() * 3,
          tum: Math.random() * TAU, tv: 1.2 + Math.random() * 3,
          sz: (0.55 + Math.random() * 0.5) * (T.h / 560 * 0.5 + 0.5), shape: Math.floor(Math.random() * LEAF_SHAPES), c: pick(PALS[T.pal]),
          landY: T.base + 4 + Math.random() * 26 + (Math.random() < 0.3 ? 40 : 0), drift: 0.6 + Math.random() * 0.8 });
        released++;
      }
      function updateLeaves(t, dt){
        const w = wind(t);
        // a steady trickle, more in the wind, from every crown
        leafAcc += dt * (0.35 + 1.6 * w) * (narrow ? 0.6 : 1);
        while (leafAcc > 1){
          leafAcc -= 1; const T = pick(TREES); if (!T) continue;
          if (!T.bare) releaseLeaf(T);
          else if (Math.random() < 0.08){ const pt = clingPoint(T); if (pt) releaseLeaf(T, pt); }
        }
        for (let i = LEAVES.length - 1; i >= 0; i--){
          const lf = LEAVES[i];
          const flutter = Math.sin(t * lf.f + lf.ph);
          const gk = 1 + 3 * Math.exp(-Math.abs(lf.x - gustX) / 110) * clamp01(gustAmp) * Math.exp(-(t - gustT0) * 0.8);
          lf.vx += ((28 + 70 * w) * lf.drift * gk + flutter * 60 - lf.vx) * dt * 1.6;
          lf.vy += (34 + Math.abs(flutter) * 30 - lf.vy) * dt * 1.4;          // terminal fall, rocking slower on the up-flutter
          lf.x += lf.vx * dt; lf.y += lf.vy * dt; lf.rot += (lf.rv + flutter * 2.5) * dt; lf.tum += (lf.tv + flutter * 1.6) * dt;
          if (lf.y >= lf.landY || lf.x < -60 || lf.x > DW + 60){
            if (lf.y >= lf.landY) stampLeaf(lf);
            LEAVES.splice(i, 1);
          }
        }
      }
      // each leaf turns in the plane (rot) and tumbles over its own axis (tum) — one setTransform + one blit
      function drawLeaves(g){
        const sh = leafSheetT; if (!sh || !LEAVES.length) return;
        const k = DPR * S, ox = DPR * OX, oy = DPR * OY;
        for (const lf of LEAVES){
          const d = LEAF_D * lf.sz, c = Math.cos(lf.rot) * k, s = Math.sin(lf.rot) * k, fy = Math.cos(lf.tum);
          g.setTransform(c, s, -s * fy, c * fy, ox + k * lf.x, oy + k * lf.y);
          g.drawImage(sh, lf.c * LPX, lf.shape * LPX, LPX, LPX, -d / 2, -d / 2, d, d);
        }
        g.setTransform(k, 0, 0, k, ox, oy);
      }
      // a leaf that has landed joins the ground for good
      function stampLeaf(lf){
        landed++;
        if (!groundBase || !leafSheet) return;
        const g = groundBase.cx, d = LEAF_D * lf.sz * 0.8; toDesign(groundBase);
        g.fillStyle = 'rgba(40,24,10,.22)'; g.beginPath(); g.ellipse(lf.x + 1.5, lf.y + 1.6, d * 0.36, d * 0.16, 0, 0, TAU); g.fill();
        stampFlat(g, leafSheet, lf.x, lf.y, d, lf.rot, lf.c, lf.shape, groundBase);
        groundDirty = true;
      }

      // ── golden dust in the low sun, seed fluff on the wind, fireflies after dark ──
      const MOTES = [], FLUFF = [], FLIES = [];
      function buildParticles(){
        MOTES.length = 0; FLUFF.length = 0; FLIES.length = 0;
        const n = narrow ? 26 : 54;
        for (let i = 0; i < n; i++) MOTES.push({ x: Math.random() * DW, y: 200 + Math.random() * 600, s: 1 + Math.random() * 2.2, ph: Math.random() * TAU, v: 4 + Math.random() * 8, big: i % 7 === 0 });
        for (let i = 0; i < (narrow ? 4 : 8); i++) FLUFF.push({ x: Math.random() * DW, y: 300 + Math.random() * 450, ph: Math.random() * TAU, s: 5 + Math.random() * 5 });
        for (let i = 0; i < (narrow ? 13 : 26); i++) FLIES.push({ x: Math.random() * DW, y: 590 + Math.random() * 280, ph: Math.random() * TAU, f: 0.4 + Math.random() * 0.8, dx: Math.random() * TAU });
      }
      function drawMotes(g, t){
        const a = L.warm * L.sunA * L.daylight * 0.75; if (a < 0.02) return;
        const w = wind(t), spr = sprite('warm');
        g.fillStyle = rgb([255, 228, 156], a);
        g.beginPath();
        for (const m of MOTES){
          m.x += (m.v + w * 18) * frameDt; m.y += Math.sin(t * 0.7 + m.ph) * 6 * frameDt; if (m.x > DW + 10) m.x = -10;
          const tw = 0.5 + 0.5 * Math.sin(t * 2.3 + m.ph * 3);
          if (m.big){ const rr = m.s * 5 * (0.6 + 0.4 * tw); g.globalAlpha = a * 0.5 * tw; g.drawImage(spr, m.x - rr, m.y - rr, rr * 2, rr * 2); g.globalAlpha = 1; }
          else { g.moveTo(m.x + m.s * tw, m.y); g.arc(m.x, m.y, m.s * tw, 0, TAU); }
        }
        g.fill();
      }
      function drawFluff(g, t){
        const w = wind(t), a = 0.3 + 0.6 * L.daylight;
        g.strokeStyle = rgb([255, 255, 255], 0.6 * a); g.lineWidth = 0.5; g.fillStyle = rgb([255, 250, 240], 0.9 * a);
        for (const F of FLUFF){
          F.x += (10 + w * 30) * frameDt; F.y += (Math.sin(t * 0.5 + F.ph) * 8 - 2) * frameDt; if (F.x > DW + 20){ F.x = -20; F.y = 300 + Math.random() * 450; } if (F.y < 150) F.y = 700;
          g.beginPath(); for (let i = 0; i < 14; i++){ const an = i / 14 * TAU + t * 0.4 + F.ph; g.moveTo(F.x, F.y); g.lineTo(F.x + Math.cos(an) * F.s, F.y + Math.sin(an) * F.s); } g.stroke();
          g.beginPath(); g.arc(F.x, F.y, 1.4, 0, TAU); g.fill();
        }
      }
      function drawFireflies(g, t){
        const a = clamp01((0.45 - L.daylight) * 3) * (1 - RAIN.k); if (a < 0.02) return;
        const spr = sprite('green');
        g.fillStyle = 'rgb(236,255,170)';
        for (const F of FLIES){
          const x = F.x + Math.sin(t * 0.3 + F.dx) * 60 + Math.sin(t * 1.1 + F.ph) * 12, y = F.y + Math.cos(t * 0.25 + F.ph) * 30 + Math.sin(t * 1.7 + F.dx) * 6;
          const bl = Math.max(0, Math.sin(t * F.f * TAU + F.ph)); const k = bl * bl * a;
          if (k < 0.03) continue;
          g.globalAlpha = k * 0.75; g.drawImage(spr, x - 17, y - 17, 34, 34);
          g.globalAlpha = k; g.beginPath(); g.arc(x, y, 1.7, 0, TAU); g.fill();
        }
        g.globalAlpha = 1;
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE SEA SQUILLS (חצב) — a tall bare stalk from the bulb, a spike of
      // white stars baked as a sprite and rotated with the sway; bees by day
      // ══════════════════════════════════════════════════════════════════════
      const SQUILLS = [], BEES = [];
      function layoutSquills(){
        SQUILLS.length = 0; BEES.length = 0;
        const r = makeRng(DW * 5 + 9);
        const spots = narrow
          ? [[0.22, 820, 1.0], [0.80, 835, 0.9], [0.55, 745, 0.6]]
          : [[AX(330) / DW, 862, 1.05], [AX(300) / DW, 820, 0.8], [AX(690) / DW, 790, 0.72], [AX(1330) / DW, 866, 1.0], [AX(1270) / DW, 822, 0.78], [AX(1090) / DW, 775, 0.66], [AX(880) / DW, 735, 0.5]];
        for (const [fx, y, s] of spots){
          const Sq = { x: fx * DW + (r() - 0.5) * 20, y, s, h: (190 + r() * 60) * s, ph: r() * TAU, lean: (r() - 0.5) * 0.16, seed: Math.floor(r() * 1e6), spike: null, flowers: [] };
          bakeSpike(Sq); SQUILLS.push(Sq);
        }
        SQUILLS.sort((a, b) => a.y - b.y);
        for (let i = 0; i < (narrow ? 2 : 4); i++) BEES.push({ sq: i % SQUILLS.length, fi: 0, t0: -9, ph: r() * TAU, x: 0, y: 0, nx: 0, ny: 0, hold: 2 });
      }
      // one six-point star flower
      function starPath(g, x, y, r){
        for (let i = 0; i < 6; i++){
          const a = i / 6 * TAU - Math.PI / 2;
          g.moveTo(x, y); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.58, r * 0.26, a, 0, TAU);
        }
      }
      function bakeSpike(Sq){
        const r = makeRng(Sq.seed), sh = Sq.h * 0.48, s = Sq.s, w = 46 * s, pad = 12;
        const cwD = w + pad * 2, chD = sh + pad * 2, cv = mkCanvas(cwD * PK, chD * PK), g = cv.getContext('2d');
        g.scale(PK, PK); g.translate(cwD / 2, chD - pad);     // origin at the spike's foot, y up is negative
        g.save(); g.translate(0, -sh * 0.5); g.scale(w * 0.62, sh * 0.62); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, 'rgba(255,255,250,.2)'], [1, 'rgba(255,255,250,0)']]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
        g.lineCap = 'round';
        g.strokeStyle = lg(g, 0, 0, 0, -sh, [[0, '#847C62'], [0.45, '#8FA35A'], [1, '#AEC074']]); g.lineWidth = 3 * s; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -sh); g.stroke();
        // flowers: open at the foot, buds at the tip; every one on a short pedicel around the stalk
        const n = Math.round(sh / (5.2 * s)), fl = [];
        for (let i = 0; i < n; i++){
          const k = i / (n - 1), y = -k * sh, side = (i % 2 ? 1 : -1) * (0.5 + r() * 0.5), px = side * w * 0.42 * (1 - k * 0.55) * (0.7 + r() * 0.3);
          fl.push({ x: px, y: y + (r() - 0.5) * 3, open: k < 0.72 + r() * 0.1 ? 1 : 0, k });
        }
        // a second rank behind, so the spike is full all round
        const back = [];
        for (let i = 0; i < n; i++){ const k = (i + 0.5) / n; if (k > 0.74) break; back.push({ x: (r() - 0.5) * w * 0.5 * (1 - k * 0.5), y: -k * sh + (r() - 0.5) * 3 }); }
        g.fillStyle = '#DCDCCA'; g.beginPath(); for (const f of back) starPath(g, f.x, f.y, 4.6 * s); g.fill();
        g.strokeStyle = '#9DB06A'; g.lineWidth = 1.1 * s; g.beginPath(); for (const f of fl){ g.moveTo(0, f.y + 3 * s); g.lineTo(f.x * 0.9, f.y); } g.stroke();
        g.fillStyle = '#FBFAF4'; g.beginPath(); for (const f of fl) if (f.open) starPath(g, f.x, f.y, 5.4 * s); g.fill();
        g.strokeStyle = 'rgba(150,160,104,.6)'; g.lineWidth = 0.5 * s; g.beginPath();        // the green keel down each tepal
        for (const f of fl) if (f.open) for (let i = 0; i < 6; i++){ const a = i / 6 * TAU - Math.PI / 2; g.moveTo(f.x + Math.cos(a) * 1.4 * s, f.y + Math.sin(a) * 1.4 * s); g.lineTo(f.x + Math.cos(a) * 4.8 * s, f.y + Math.sin(a) * 4.8 * s); }
        g.stroke();
        g.fillStyle = 'rgba(176,196,120,.8)'; g.beginPath(); for (const f of fl) if (f.open){ g.moveTo(f.x + 1.5 * s, f.y); g.arc(f.x, f.y, 1.5 * s, 0, TAU); } g.fill();
        g.fillStyle = '#F0C84A'; g.beginPath(); for (const f of fl) if (f.open) for (let i = 0; i < 3; i++){ const a = i / 3 * TAU + f.k * 9, x = f.x + Math.cos(a) * 2.1 * s, y = f.y + Math.sin(a) * 2.1 * s; g.moveTo(x + 0.75 * s, y); g.arc(x, y, 0.75 * s, 0, TAU); } g.fill();
        // the buds: pale and upright, smaller and greener to the very tip
        for (const f of fl) if (!f.open){
          const bs = (1.25 - f.k * 0.55) * s;
          g.fillStyle = f.k > 0.9 ? '#C6D49A' : '#EEF0DE'; g.beginPath(); g.ellipse(f.x * 0.8, f.y, 1.9 * bs, 3.6 * bs, f.x * 0.02, 0, TAU); g.fill();
          g.strokeStyle = 'rgba(130,150,84,.7)'; g.lineWidth = 0.6 * s; g.beginPath(); g.moveTo(f.x * 0.8, f.y + 3 * bs); g.lineTo(f.x * 0.8, f.y - 3 * bs); g.stroke();
        }
        Sq.spike = cv; Sq.spikeT = mkCanvas(cv.width, cv.height); Sq.sh = sh; Sq.pad = pad; Sq.cwD = cwD; Sq.chD = chD;
        Sq.flowers = fl.filter(f => f.open);
      }
      function tintSquills(){ for (const Sq of SQUILLS) tintSprite(Sq.spike, Sq.spikeT); }
      // the pose of a squill at time t: the stalk bends with the wind, the tip lags
      function squillPose(Sq, t){
        const w = wind(t), kick = kickOf(Sq, t, 1.3);
        const bend = Sq.lean + w * 0.16 + Math.sin(t * 1.3 + Sq.ph) * 0.03 * (0.5 + w) + (kick ? kick * 0.22 * Math.sin((t - Sq.kickT) * 7) : 0);
        const h0 = Sq.h - Sq.sh, tipX = Sq.x + Math.sin(bend) * h0, tipY = Sq.y - Math.cos(bend) * h0;
        return { bend, tipX, tipY, cpx: Sq.x + Math.sin(bend) * h0 * 0.25, cpy: Sq.y - h0 * 0.55 };
      }
      function drawSquills(g, t){
        const dark = rgb(hourCol([104, 104, 78])), lite = rgb(hourCol([176, 190, 124]));
        g.lineCap = 'round';
        for (const Sq of SQUILLS){
          const P = squillPose(Sq, t), y0 = Sq.y - 11 * Sq.s;                 // the stalk leaves the top of the bulb
          g.strokeStyle = dark; g.lineWidth = 3.8 * Sq.s;
          g.beginPath(); g.moveTo(Sq.x, y0); g.quadraticCurveTo(P.cpx, P.cpy, P.tipX, P.tipY); g.stroke();
          g.strokeStyle = lite; g.lineWidth = 1.3 * Sq.s;
          g.beginPath(); g.moveTo(Sq.x - Sq.s, y0); g.quadraticCurveTo(P.cpx - Sq.s, P.cpy, P.tipX - Sq.s * 0.8, P.tipY); g.stroke();
          g.save(); g.translate(P.tipX, P.tipY); g.rotate(P.bend * 1.25);
          g.drawImage(Sq.spikeT, -Sq.cwD / 2, -(Sq.chD - Sq.pad), Sq.cwD, Sq.chD);
          g.restore();
          Sq.pose = P;
        }
      }
      // the bees: each hopping flower to flower by day; a tap sends them up in a puff
      function flowerXY(Sq, f){
        const P = Sq.pose || squillPose(Sq, lastT), c = Math.cos(P.bend * 1.25), s = Math.sin(P.bend * 1.25);
        return { x: P.tipX + f.x * c - f.y * s, y: P.tipY + f.x * s + f.y * c };
      }
      function updateBees(t, dt){
        const day = L.daylight > 0.5 && RAIN.k < 0.3;
        for (const B of BEES){
          const Sq = SQUILLS[B.sq]; if (!Sq) continue;
          if (!day){ B.away = clamp01((B.away || 0) + dt); continue; } else B.away = clamp01((B.away || 0) - dt * 0.5);
          if (t > B.t0 + B.hold){ B.fi = Math.floor(Math.random() * Sq.flowers.length); B.t0 = t; B.hold = 1.5 + Math.random() * 3; if (Math.random() < 0.15) B.sq = Math.floor(Math.random() * SQUILLS.length); }
          const f = Sq.flowers[B.fi] || Sq.flowers[0]; if (!f) continue;
          const tg = flowerXY(Sq, f), px = B.x;
          B.x += (tg.x + Math.sin(t * 7 + B.ph) * 2 - B.x) * Math.min(1, dt * 4); B.y += (tg.y - 3 + Math.cos(t * 9 + B.ph) * 1.5 - B.y) * Math.min(1, dt * 4);
          if (Math.abs(B.x - px) > 0.05) B.face = B.x > px ? 1 : -1;
        }
      }
      function drawBees(g, t){
        for (const B of BEES){
          const a = 1 - (B.away || 0); if (a < 0.05 || !B.x) continue;
          const fl = Math.sin(t * 60) * 0.5;
          g.save(); g.translate(B.x, B.y); g.scale((B.face || 1) * 1.3, 1.3); g.globalAlpha = a;
          g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-1, -3.2, 3.8, 1.7, -0.5 + fl, 0, TAU); g.ellipse(1.5, -3.2, 3.8, 1.7, 0.5 - fl, 0, TAU); g.fill();
          g.fillStyle = '#F4B41E'; g.beginPath(); g.ellipse(0, 0, 3.8, 2.6, 0, 0, TAU); g.fill();
          g.fillStyle = '#2A2016'; g.beginPath(); g.rect(-1.7, -2.3, 1.2, 4.6); g.rect(0.5, -2.3, 1.2, 4.6); g.fill();
          g.beginPath(); g.arc(3.6, -0.3, 1.5, 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-0.6, -1.3, 2, 0.7, 0, 0, TAU); g.fill();
          g.restore();
        }
      }
      function squillAt(dx, dy){
        for (const Sq of SQUILLS){ const P = Sq.pose; if (!P) continue; if (Math.abs(dx - lerp(Sq.x, P.tipX, 0.7)) < 30 * Sq.s + 10 && dy < Sq.y + 10 && dy > P.tipY - Sq.sh - 10) return Sq; }
        return null;
      }
      const PETALS = [];
      function squillTap(Sq, t){
        for (const B of BEES) if (B.sq === SQUILLS.indexOf(Sq)){ B.t0 = t; B.hold = 0.01; }
        const P = Sq.pose || squillPose(Sq, t);
        for (let i = 0; i < 16; i++) PETALS.push({ x: lerp(Sq.x, P.tipX, 0.8) + (Math.random() - 0.5) * 30, y: P.tipY - Math.random() * Sq.sh, vx: (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 60, t0: t, life: 1.2 + Math.random() * 0.8, r: Math.random() * TAU });
        Sq.kickT = t;
      }
      function drawPetals(g, t){
        if (!PETALS.length) return;
        const c = hourCol([252, 250, 242]);
        for (let i = PETALS.length - 1; i >= 0; i--){
          const p = PETALS[i], k = (t - p.t0) / p.life; if (k >= 1){ PETALS.splice(i, 1); continue; }
          p.vy += 60 * frameDt; p.x += p.vx * frameDt; p.y += p.vy * frameDt; p.r += frameDt * 3;
          g.fillStyle = rgb(c, 1 - k); g.beginPath(); g.ellipse(p.x, p.y, 3.6, 1.6 * Math.abs(Math.cos(p.r * 1.7)) + 0.4, p.r, 0, TAU); g.fill();
        }
      }

      // ── the small actors' sprites (snail shells, the hedgehog's coat walking and
      //    curled): painted once in neutral daylight, re-lit per look ──
      const PROP = {}; let propsCv = null, propsT = null;
      // A SNAIL'S SHELL is a true logarithmic spiral — every whorl SH_K of the one
      // outside it, coming over the top and down the front to the mouth — painted
      // as a rolled tube: a lit crest and a dark suture on every whorl, bands of
      // pigment running with it, growth lines across, a pale lip, one soft gloss.
      // Unit space: the spiral's centre at (0, 0), the snail facing +x.
      const SH_R = 16.5, SH_K = 0.6, SH_A0 = 0.95, SH_TURNS = 3.3, SH_W = 46, SH_H = 42, SH_CX = 21, SH_CY = 21.5;
      // the body colour · the shade in the sutures and at the apex · the bands' pigment · the bands [from, to, strength] across a whorl
      const SHELLS = [
        { c: [250, 170, 58],  d: [190, 96, 26],   b: [130, 62, 22],   bands: [[0.54, 0.68, 0.5]] },                                           // amber
        { c: [222, 98, 56],   d: [140, 46, 26],   b: [104, 36, 20],   bands: [[0.32, 0.40, 0.38], [0.60, 0.74, 0.5]] },                       // chestnut red
        { c: [253, 220, 98],  d: [212, 154, 44],  b: [112, 64, 28],   bands: [[0.24, 0.30, 0.7], [0.50, 0.60, 0.75], [0.78, 0.84, 0.7]] },    // a lemon grove snail, three dark bands
        { c: [252, 170, 168], d: [196, 96, 104],  b: [176, 74, 96],   bands: [[0.52, 0.66, 0.42]] },                                          // rose
        { c: [248, 234, 204], d: [186, 146, 100], b: [190, 112, 50],  bands: [[0.34, 0.42, 0.6], [0.60, 0.76, 0.62]] },                       // cream with caramel bands
        { c: [202, 168, 226], d: [126, 92, 168],  b: [246, 232, 255], bands: [[0.42, 0.54, 0.4]] },                                           // crocus mauve with a pale band
      ];
      // a point of the spiral: th = how far round from the lip, f = how far across the whorl toward the next one in
      const shellPt = (th, f) => { const r = SH_R * Math.pow(SH_K, th / TAU + f), a = SH_A0 - th; return [Math.cos(a) * r, Math.sin(a) * r]; };
      function shellRibbon(g, f0, f1, th0, th1){
        const n = Math.ceil((th1 - th0) / 0.09);
        g.beginPath();
        for (let i = 0; i <= n; i++){ const q = shellPt(th0 + (th1 - th0) * i / n, f0); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }
        for (let i = n; i >= 0; i--){ const q = shellPt(th0 + (th1 - th0) * i / n, f1); g.lineTo(q[0], q[1]); }
        g.closePath();
      }
      function shellLine(g, f, th0, th1){ g.beginPath(); for (let th = th0; th <= th1 + 1e-6; th += 0.08){ const q = shellPt(th, f); if (th > th0) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } }
      function paintShell(g, V){
        const TH = TAU * SH_TURNS, c = V.c, d = V.d, hi = mixc(c, [255, 246, 222], 0.55), ink = mixc(d, [40, 18, 8], 0.45);
        const outline = () => { g.beginPath(); for (let i = 0; i <= 80; i++){ const q = shellPt(TAU * i / 80, 0); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } g.closePath(); };
        // the body colour, deepening toward the apex
        outline(); g.fillStyle = rg(g, 0, 0, 1, SH_R, [[0, rgb(mixc(c, d, 0.6))], [0.4, rgb(mixc(c, d, 0.22))], [1, rgb(c)]]); g.fill();
        g.save(); outline(); g.clip();
        // every whorl a rolled tube: a lit crest, falling off into the suture on either side
        const NS = 12;
        for (let j = 0; j < NS; j++){
          const lit = Math.sin(Math.PI * Math.pow((j + 0.5) / NS, 0.72));
          shellRibbon(g, j / NS, (j + 1) / NS + 0.012, 0, TH);
          g.fillStyle = lit > 0.56 ? rgb(hi, (lit - 0.56) * 1.35) : rgb(d, (0.56 - lit) * 0.9);
          g.fill();
        }
        // the bands of pigment, running with the whorl
        for (const bd of V.bands){ shellRibbon(g, bd[0], bd[1], 0, TH); g.fillStyle = rgb(V.b, bd[2]); g.fill(); }
        // growth lines across the outer whorls, closer together toward the lip
        const r = makeRng(31);
        g.strokeStyle = rgb(d, 0.24); g.lineWidth = 0.45; g.lineCap = 'round'; g.beginPath();
        for (let th = 0.1; th < TAU * 1.7; th += 0.1 + th * 0.035 + r() * 0.05){ const a = shellPt(th - 0.05, 0.04), m = shellPt(th + 0.07, 0.5), e = shellPt(th - 0.02, 0.97); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1], e[0], e[1]); }
        g.stroke();
        // the sutures: a crisp line where each whorl tucks under the one outside it, finer toward the apex
        g.strokeStyle = rgb(ink, 0.85);
        let p0 = shellPt(TAU, 0);
        for (let th = TAU + 0.09; th <= TH + TAU; th += 0.09){ const q = shellPt(th, 0); g.lineWidth = 0.3 + 1.0 * Math.pow(SH_K, th / TAU - 1); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(q[0], q[1]); g.stroke(); p0 = q; }
        g.fillStyle = rgb(ink, 0.8); g.beginPath(); g.arc(0, 0, 1.25, 0, TAU); g.fill();
        // light from above and behind: a bloom on the shoulder, shade pooling low on the far side
        g.fillStyle = rg(g, -5.5, -7.5, 0, 15, [[0, 'rgba(255,250,235,.44)'], [0.5, 'rgba(255,250,235,.10)'], [1, 'rgba(255,250,235,0)']]); g.fillRect(-SH_CX, -SH_CY, SH_W, SH_H);
        g.fillStyle = rg(g, -3.5, -5.5, 9, 23, [[0, 'rgba(46,22,10,0)'], [1, 'rgba(46,22,10,.42)']]); g.fillRect(-SH_CX, -SH_CY, SH_W, SH_H);
        g.restore();
        // the lip of the mouth: a pale thickened rim
        const la = shellPt(0, 0.03), lm = shellPt(-0.1, 0.45), lb = shellPt(0, 0.86);
        g.lineCap = 'round';
        g.strokeStyle = rgb(ink, 0.42); g.lineWidth = 2.5; g.beginPath(); g.moveTo(la[0], la[1]); g.quadraticCurveTo(lm[0], lm[1], lb[0], lb[1]); g.stroke();
        g.strokeStyle = rgb(mixc(c, [255, 248, 232], 0.7)); g.lineWidth = 1.5; g.beginPath(); g.moveTo(la[0], la[1]); g.quadraticCurveTo(lm[0], lm[1], lb[0], lb[1]); g.stroke();
        // a soft edge all round, a rim of light over the top, and the gloss: a curved streak on the shoulder and a dot
        outline(); g.strokeStyle = rgb(ink, 0.62); g.lineWidth = 0.8; g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 0.9; shellLine(g, 0.035, 1.9, 3.9); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.9; shellLine(g, 0.2, 2.75, 3.5); g.stroke();
        const gd = shellPt(3.92, 0.22); g.fillStyle = 'rgba(255,255,255,.72)'; g.beginPath(); g.arc(gd[0], gd[1], 1.05, 0, TAU); g.fill();
      }
      let shellCv = null, shellT = null, SK = 1;
      function bakeShells(){
        SK = PK * 1.7;                                        // a shell is drawn bigger than life-size on a big snail: baked with room to spare
        shellCv = mkCanvas(SHELLS.length * SH_W * SK, SH_H * SK); shellT = mkCanvas(shellCv.width, shellCv.height);
        const g = shellCv.getContext('2d'); g.scale(SK, SK);
        SHELLS.forEach((V, i) => { g.save(); g.translate(i * SH_W + SH_CX, SH_CY); paintShell(g, V); g.restore(); });
      }
      // the hedgehog's coat: quills in three bands (dark shaft, tawny middle, pale tip), swept back
      function paintQuills(g, Q){
        g.lineCap = 'round';
        const pass = (col, lw, f0, sel) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (const q of Q) if (!sel || q.hi){ g.moveTo(q.x + q.dx * q.l * f0, q.y + q.dy * q.l * f0); g.lineTo(q.x + q.dx * q.l, q.y + q.dy * q.l); } g.stroke(); };
        pass('#38241A', 2.2, 0); pass('#8C6A46', 1.5, 0.36); pass('#EAD8B4', 1.2, 0.66); pass('#FFF8E6', 0.9, 0.82, true);
      }
      function paintHogDome(g){
        const r = makeRng(17), cx = -4, cy = -17, rx = 30, ry = 19, Q = [];
        g.fillStyle = rg(g, cx - 4, cy - 8, 2, 34, [[0, '#7C5838'], [0.7, '#523624'], [1, '#38241A']]);
        g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fill();
        for (let i = 0; i < 210; i++){
          const a = Math.PI * (0.88 + r() * 1.2), k = Math.sqrt(r()), ca = Math.cos(a), sa = Math.sin(a);
          let dx = ca - 0.8, dy = sa - 0.3; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
          Q.push({ x: cx + ca * rx * k * 0.95, y: cy + sa * ry * k * 0.95, dx, dy, l: 7 + 6 * k + r() * 3, hi: sa < -0.5 && r() < 0.45 });
        }
        Q.sort((p, q) => q.y - p.y);
        paintQuills(g, Q);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = lg(g, 0, cy + 4, 0, cy + ry + 6, [[0, 'rgba(30,18,10,0)'], [1, 'rgba(30,18,10,.5)']]); g.fillRect(-58, cy + 4, 104, ry + 8);
        g.globalCompositeOperation = 'source-over';
      }
      function paintHogBall(g){
        const r = makeRng(29), R = 24, Q = [];
        g.fillStyle = rg(g, -5, -7, 2, R * 1.2, [[0, '#7C5838'], [0.7, '#523624'], [1, '#38241A']]);
        g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
        // tucked in: a sliver of face, a closed eye, the nose
        g.fillStyle = '#E8C8A0'; g.beginPath(); g.ellipse(12, 10, 8, 5.6, 0.5, 0, TAU); g.fill();
        g.strokeStyle = '#2A1E18'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.arc(10, 8, 2.6, 0.3, Math.PI - 0.3); g.stroke();
        g.fillStyle = '#231A16'; g.beginPath(); g.arc(17.5, 13, 2.4, 0, TAU); g.fill();
        for (let i = 0; i < 230; i++){
          const a = r() * TAU, k = Math.sqrt(r()), ca = Math.cos(a), sa = Math.sin(a);
          if (Math.hypot(ca * R * k - 13, sa * R * k - 10) < 9) continue;
          let dx = ca + sa * 0.35, dy = sa - ca * 0.35; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
          Q.push({ x: ca * R * k * 0.94, y: sa * R * k * 0.94, dx, dy, l: 6 + 6 * k + r() * 3, hi: sa < -0.3 && r() < 0.45 });
        }
        paintQuills(g, Q);
      }
      function bakeProps(){
        const Wd = 104 + 88 + 8, Hd = 88;
        propsCv = mkCanvas(Wd * PK, Hd * PK); propsT = mkCanvas(propsCv.width, propsCv.height);
        const g = propsCv.getContext('2d'); g.scale(PK, PK);
        PROP.dome = { x: 0, y: 0, w: 104, h: 64 }; g.save(); g.translate(58, 56); paintHogDome(g); g.restore();
        PROP.ball = { x: 106, y: 0, w: 88, h: 88 }; g.save(); g.translate(106 + 44, 44); paintHogBall(g); g.restore();
        bakeShells();
      }
      const prop = (g, name, x, y) => { const c = PROP[name]; g.drawImage(propsT, c.x * PK, c.y * PK, c.w * PK, c.h * PK, x, y, c.w, c.h); };
      function heart(g, x, y, r, col){
        g.fillStyle = col; g.beginPath(); g.moveTo(x, y + r);
        g.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.95, y - r * 1.35, x, y - r * 0.45);
        g.bezierCurveTo(x + r * 0.95, y - r * 1.35, x + r * 1.7, y - r * 0.1, x, y + r); g.fill();
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE SNAILS — garden snails on the ground and up the trunks, a little one
      // trailing after its mother, a ladybird riding a shell; a tap tucks them
      // in — and one eye peeks out of the shell before the head dares
      // ══════════════════════════════════════════════════════════════════════
      const SNAILS = [];
      const climbMax = T => T.hollow ? 0.24 : 0.62;          // below the owl's door / below the crown
      const mkSnail = (o, r) => Object.assign({ dir: 1, s: 1, sp: 6, ph: r() * TAU, shell: 0, hide: 0, hideT: -9, pause: 0, trail: [], lastTrail: 0, look: 0,
        mv: 0, e1: 1, e2: 1, blinkT: -9, blinkAt: 1 + r() * 4, joy: 0, mum: null, mumHid: -9, bug: null }, o);
      function layoutSnails(){
        SNAILS.length = 0;
        const r = makeRng(DW * 11 + 7);
        const n = narrow ? 2 : 4, k = narrow ? 0.86 : 1;
        for (let i = 0; i < n; i++){
          const y = 745 + r() * 140; let x = r() * DW;
          for (let tries = 0; tries < 20 && blocked(x, y); tries++) x = r() * DW;
          // (a little smaller up the meadow, bigger by the path's near end — and always less than a rabbit)
          SNAILS.push(mkSnail({ kind: 'ground', x, y, dir: r() < 0.5 ? 1 : -1, s: (0.84 + r() * 0.2) * lerp(0.85, 1.12, (y - 745) / 140) * k, sp: 5 + r() * 5, shell: (i * 2 + Math.floor(r() * 2)) % SHELLS.length }, r));
        }
        SNAILS[0].bug = { th: 2.6, dir: 1, away: 0, awayT: -99 };          // a ladybird rides the first one's shell
        const M = SNAILS[1];                                              // …and a little one keeps close behind the second
        SNAILS.push(mkSnail({ kind: 'ground', baby: true, mum: M, x: M.x - M.dir * 33 * M.s, y: M.y + 3, dir: M.dir, s: M.s * 0.5, sp: M.sp * 1.3, shell: M.shell }, r));
        const climbers = [...TREES].sort((a, b) => b.h - a.h).slice(0, narrow ? 1 : 2);   // the tallest trunks
        for (const T of climbers){
          SNAILS.push(mkSnail({ kind: 'tree', T, k: Math.min(0.1 + r() * 0.4, climbMax(T) - 0.06), dir: 1, side: r() < 0.5 ? -1 : 1, s: (0.74 + r() * 0.2) * k, sp: 0.012 + r() * 0.008, shell: Math.floor(r() * SHELLS.length) }, r));
        }
      }
      // is (x, y) on a trunk? (the ground band in front of the root flares is free)
      function trunkBlock(x, y){
        for (const T of TREES) if (y < T.base + 6 && y > T.topY && Math.abs(x - trunkX(T, y)) < trunkHW(T, y) + 8) return true;
        return false;
      }
      // …or behind the log or a pumpkin?
      function blocked(x, y){
        if (trunkBlock(x, y)) return true;
        if (LOG && y > LOG.y - 48 && y < LOG.y + 10 && Math.abs(x - LOG.x) < LOG.len / 2 + 32) return true;
        for (const P of PUMPKINS) if (y > P.y - 54 * P.s && y < P.y + 10 && Math.abs(x - P.x) < 34 * P.s + 24) return true;
        return false;
      }
      // where a tree snail is: k = 0 at the foot … 1 at the trunk top, on one flank of the bark
      function snailPos(Sn, t){
        if (Sn.kind === 'ground') return { x: Sn.x, y: Sn.y, ang: 0, flip: Sn.dir };
        const T = Sn.T, y = T.base - Sn.k * (T.base - T.topY);
        return { x: trunkX(T, y) + Sn.side * trunkHW(T, y) * 0.9, y, ang: Sn.side * -Math.PI / 2 + T.lean * 0.5, flip: Sn.dir * Sn.side };
      }
      // the middle of its shell (where a finger aims)
      function snailHot(Sn, t){
        const P = snailPos(Sn, t), c = Math.cos(P.ang), sn = Math.sin(P.ang), u = -3 * P.flip * Sn.s, v = -17 * Sn.s;
        return { x: P.x + u * c - v * sn, y: P.y + u * sn + v * c };
      }
      function snailTap(Sn, t){ Sn.hideT = t; Sn.pause = 3; }
      // a rabbit landing right beside one sends it into its shell
      function scareSnails(x, y, rad, t){
        for (const Sn of SNAILS) if (Sn.kind === 'ground' && t > Sn.hideT + 8 && Math.abs(Sn.x - x) < rad && Math.abs(Sn.y - y) < 18) snailTap(Sn, t);
      }
      function updateSnails(t, dt){
        const rainy = RAIN.k > 0.3;                           // snails love the rain: out and about, quicker, smiling
        for (const Sn of SNAILS){
          const M = Sn.mum;
          if (M && M.hideT !== Sn.mumHid){ Sn.mumHid = M.hideT; if (M.hideT > t - 1) Sn.hideT = M.hideT + 0.3; }      // the little one follows its mother in, a moment later
          const hiding = t >= Sn.hideT && t < Sn.hideT + 2.6;
          Sn.hide += ((hiding ? 1 : 0) - Sn.hide) * Math.min(1, dt * (hiding ? 10 : 2.5));
          // the eyes go in first, in a blink, one after the other; the far one is the first out again —
          // it peeks from the mouth of the shell and looks about before the head follows
          const peek = hiding && t > Sn.hideT + 1.5;
          const e2T = hiding ? (peek ? 0.62 : 0) : 1, e1T = hiding || Sn.hide > 0.5 ? 0 : 1;
          Sn.e2 += (e2T - Sn.e2) * Math.min(1, dt * (e2T < Sn.e2 ? 18 : 3.5));
          Sn.e1 += (e1T - Sn.e1) * Math.min(1, dt * (e1T < Sn.e1 ? 12 : 4));
          Sn.joy += ((rainy || (!hiding && t < Sn.hideT + 7) ? 1 : 0) - Sn.joy) * Math.min(1, dt * 3);
          if (t > Sn.blinkAt){ Sn.blinkT = t; Sn.blinkAt = t + 2.2 + Math.random() * 4; }
          let moving = 0;
          if (Sn.pause > 0){ Sn.pause -= dt; Sn.look = Math.sin(t * 2) * 0.3; }
          else {
            Sn.look *= 0.9;
            if (!rainy && !M && Math.random() < dt * 0.06) Sn.pause = 1.5 + Math.random() * 3;
            const crawl = (1 - Sn.hide) * (0.6 + 0.4 * Math.sin(t * 2.2 + Sn.ph)) * (rainy ? 1.5 : 1);   // the foot's ripple
            if (M){
              const gap = M.x - M.dir * 33 * M.s - Sn.x;
              if (Math.abs(gap) > 2.5){ Sn.dir = gap > 0 ? 1 : -1; Sn.x += Sn.dir * Math.min(Sn.sp * crawl * dt, Math.abs(gap)); moving = 1; }
              else Sn.dir = M.dir;
              Sn.y = M.y + 3;
            } else if (Sn.kind === 'ground'){
              Sn.x += Sn.dir * Sn.sp * crawl * dt; moving = 1;
              if (Sn.x < 30){ Sn.dir = 1; } else if (Sn.x > DW - 30){ Sn.dir = -1; }
              else if (blocked(Sn.x + Sn.dir * 22 * Sn.s, Sn.y)){ Sn.dir = -Sn.dir; Sn.pause = 1 + Math.random(); }
              if (Math.random() < dt * 0.02) Sn.dir = -Sn.dir;
            } else {
              Sn.k += Sn.dir * Sn.sp * crawl * dt; moving = 1;
              if (Sn.k > climbMax(Sn.T)){ Sn.dir = -1; Sn.pause = 2; } else if (Sn.k < 0.02){ Sn.dir = 1; Sn.pause = 2; }
            }
          }
          Sn.mv += (moving * (1 - Sn.hide) - Sn.mv) * Math.min(1, dt * 4);
          // the ladybird flies off when its ride is startled, and comes back in a while
          const Bg = Sn.bug;
          if (Bg){
            if (hiding && Bg.awayT < Sn.hideT) Bg.awayT = Sn.hideT;
            const gone = t - Bg.awayT < 7;
            Bg.away += ((gone ? 1 : 0) - Bg.away) * Math.min(1, dt * (gone ? 2.6 : 0.9));
            if (Bg.away < 0.05){ Bg.th += Bg.dir * dt * 0.09; if (Bg.th > 3.5) Bg.dir = -1; else if (Bg.th < 2.0) Bg.dir = 1; }
          }
          // the slime trail: a point every so often, fading out
          if (t - Sn.lastTrail > 0.5){ const q = snailPos(Sn, t); Sn.trail.push({ x: q.x, y: q.y, t0: t }); Sn.lastTrail = t; if (Sn.trail.length > 26) Sn.trail.shift(); }
        }
      }
      // the hour's colours for the live vector actors — worked out when the light changes, not every frame
      let tintGen = 0;
      const SNC = { gen: -1 }, HGC = { gen: -1 };
      function snailCols(g){
        if (SNC.gen !== tintGen){
          SNC.gen = tintGen;
          const skin = hourCol([244, 200, 150]), skinD = mixc(skin, hourCol([138, 82, 50]), 0.6), skinL = mixc(skin, hourCol([255, 250, 236]), 0.5);
          SNC.skin = rgb(skin); SNC.skinD = rgb(skinD); SNC.skinM = rgb(mixc(skin, skinD, 0.4)); SNC.collar = rgb(mixc(skin, skinL, 0.6));
          SNC.spot = rgb(skinL, 0.62); SNC.edge = rgb(mixc(skinD, hourCol([92, 50, 30]), 0.45), 0.6); SNC.smile = rgb(mixc(skinD, hourCol([70, 30, 22]), 0.6)); SNC.mouth = rgb(hourCol([176, 70, 84]));
          SNC.eyeW = rgb(hourCol([255, 253, 248])); SNC.iris = rgb(hourCol([120, 74, 36])); SNC.pupil = rgb(hourCol([30, 20, 18]));
          SNC.blush = rgb(hourCol([246, 140, 146]), 0.5);
          SNC.bugR = rgb(hourCol([228, 50, 42])); SNC.bugK = rgb(hourCol([34, 24, 24])); SNC.bugW = rgb(hourCol([255, 255, 255]), 0.6);
          SNC.grad = lg(g, 0, -22, 0, 1, [[0, rgb(skinL)], [0.4, rgb(skin)], [1, rgb(mixc(skin, skinD, 0.75))]]);
        }
        return SNC;
      }
      function hogCols(){
        if (HGC.gen !== tintGen){
          HGC.gen = tintGen;
          HGC.face = hourCol([240, 210, 172]); HGC.faceD = hourCol([170, 124, 88]); HGC.skin = hourCol([118, 82, 60]);
          HGC.brow = [[rgb(hourCol([56, 36, 26])), 2.1, 0], [rgb(hourCol([140, 106, 70])), 1.5, 0.36], [rgb(hourCol([234, 216, 180])), 1.2, 0.66]];
          HGC.ear = rgb(hourCol([236, 164, 154]));
        }
        return HGC;
      }
      // the freckles on the neck and the tail (unit space, the foot on y = 0, facing +x)
      const SN_SPOTS = [[12.5, -11.5, 1.0], [15.2, -15.6, 0.8], [17.4, -6.8, 0.9], [20.8, -16.6, 0.7], [13.8, -5.2, 0.8], [-17, -4.6, 0.9], [-13.6, -6.6, 0.8], [-20, -2.6, 0.7]];
      // the ladybird, in the shell's own space: it walks the top of the outline, and flies off when the snail is startled
      function drawLadybird(g, Bg, t, C){
        const w = Bg.away; if (w > 0.97) return;
        const q = shellPt(Bg.th, -0.085), a = SH_A0 - Bg.th + Math.PI / 2, fly = w > 0.05;
        g.save();
        g.translate(q[0] - w * 30 + Math.sin(t * 9) * 5 * w, q[1] - w * 78 * (0.45 + 0.55 * w));
        g.rotate(a - (fly ? 0.5 * Math.min(1, w * 3) : 0)); if (Bg.dir > 0) g.scale(-1, 1);
        g.globalAlpha = 1 - smooth(clamp01((w - 0.55) / 0.4));
        g.strokeStyle = C.bugK; g.lineWidth = 0.6; g.lineCap = 'round'; g.beginPath();
        for (let i = -1; i <= 1; i++){ const sw = fly ? 0 : Math.sin(t * 14 + i * 2.1) * 0.6; g.moveTo(i * 1.9, -0.6); g.lineTo(i * 1.9 + sw, 0.9); }
        g.stroke();
        if (fly){ g.fillStyle = C.bugW; const fl = Math.sin(t * 46) * 0.6; for (const sd of [-1, 1]){ g.beginPath(); g.ellipse(-0.6, -4.4, 4.2, 1.6, sd * (0.9 + fl), 0, TAU); g.fill(); } }
        g.fillStyle = C.bugK; g.beginPath(); g.arc(3.1, -1.9, 1.5, 0, TAU); g.fill();
        g.fillStyle = C.bugR; g.beginPath(); g.ellipse(0, -2.2, 3.7, 2.9, 0, Math.PI, TAU); g.lineTo(3.7, -0.9); g.lineTo(-3.7, -0.9); g.closePath(); g.fill();
        g.fillStyle = C.bugK; g.beginPath(); for (const d of [[-1.7, -2.5, 0.75], [0.5, -3.7, 0.7], [1.5, -1.9, 0.6], [-0.4, -1.7, 0.55]]){ g.moveTo(d[0] + d[2], d[1]); g.arc(d[0], d[1], d[2], 0, TAU); } g.fill();
        g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-1.2, -4.1, 1.2, 0.5, -0.4, 0, TAU); g.fill();
        g.restore();
      }
      function drawSnail(g, Sn, t){
        const P = snailPos(Sn, t), s = Sn.s, dl = 0.4 + 0.6 * L.daylight;
        const hide = Sn.hide, out = 1 - smooth(hide), mv = Sn.mv, cp = t * 2.2 + Sn.ph;
        // the trail it leaves, glistening
        if (Sn.trail.length > 1){
          g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
          Sn.trail.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.lineTo(P.x, P.y);
          g.strokeStyle = rgb([255, 255, 255], 0.2 * dl); g.lineWidth = 4.6 * s; g.stroke();
          g.strokeStyle = rgb([255, 255, 255], 0.3 * dl); g.lineWidth = 1.5 * s; g.stroke();
          g.fillStyle = rgb([255, 255, 255], 0.7 * dl); g.beginPath(); for (const q of Sn.trail) if (Math.sin(q.t0 * 13 + t * 3) > 0.8){ g.moveTo(q.x + 1.3, q.y); g.arc(q.x, q.y, 1.3, 0, TAU); } g.fill();
        }
        const C = snailCols(g);
        g.save(); g.translate(P.x, P.y); g.rotate(P.ang); g.scale(P.flip * s, s);
        g.fillStyle = rgb([20, 14, 8], 0.26 * L.daylight); g.beginPath(); g.ellipse(0, 1.2, lerp(15, 25, out), 4, 0, 0, TAU); g.fill();
        // it glides in a slow wave — the head reaches, the tail follows; shut in, the whole front folds into the mouth of the shell
        const hA = Math.sin(cp) * 1.7 * mv, tA = Math.sin(cp - 2.1) * 1.8 * mv;
        const fx = v => 6 + (v + hA - 6) * out, fy = v => -7 + (v + 7) * out;
        const tx = lerp(-11, -24.5, out) + tA, toe = lerp(8, 19.5, out) + hA * out, span = toe - tx;
        // the frilled skirt of the foot, rippling back along the ground
        g.fillStyle = C.skinD; g.beginPath(); g.moveTo(tx, -0.6);
        for (let i = 1; i <= 8; i++){ const x = tx + span * i / 8; g.quadraticCurveTo(x - span / 16, 2.9 + Math.sin(t * 5 - i * 1.3 + Sn.ph) * 0.8 * out * (0.4 + 0.6 * mv), x, 0.9); }
        g.lineTo(toe - 1, -4); g.lineTo(tx + 3, -4); g.closePath(); g.fill();
        // the body: a tapering tail, the back under the shell, the neck rising to a round head
        g.fillStyle = C.grad; g.beginPath(); g.moveTo(tx, -0.9);
        g.bezierCurveTo(tx + 4, -4.8, -17, -8.6, -10, -9.6); g.lineTo(5, -9.6);
        g.bezierCurveTo(fx(9.5), fy(-9.8), fx(12.3), fy(-17.5), fx(16.2), fy(-20.6));
        g.bezierCurveTo(fx(20.6), fy(-22.8), fx(26.2), fy(-18.8), fx(25.2), fy(-12.8));
        g.bezierCurveTo(fx(24.6), fy(-8.6), fx(23.4), fy(-5), toe + 3, -2.4);
        g.quadraticCurveTo(toe + 3.4, 0.8, toe, 0.8);
        g.lineTo(tx + 2, 0.8); g.quadraticCurveTo(tx - 0.6, 0.6, tx, -0.9);
        g.closePath(); g.fill();
        g.strokeStyle = C.edge; g.lineWidth = 0.8; g.lineJoin = 'round'; g.stroke();
        if (out > 0.5){
          g.fillStyle = C.spot; g.globalAlpha = (out - 0.5) * 2; g.beginPath();
          for (const sp of SN_SPOTS){ const x = sp[0] > 0 ? fx(sp[0]) : sp[0] + tA * 0.5, y = sp[0] > 0 ? fy(sp[1]) : sp[1]; g.moveTo(x + sp[2], y); g.arc(x, y, sp[2], 0, TAU); }
          g.fill(); g.globalAlpha = 1;
        }
        // the mantle's collar at the mouth of the shell, then the shell — it rocks with the glide, and trembles when shut
        g.fillStyle = C.collar; g.beginPath(); g.ellipse(7.2, -7.8 + 2.4 * (1 - out), 5.4, 3.4, 0.95, 0, TAU); g.fill();
        g.save(); g.translate(-3, -19 + 3.6 * (1 - out));
        g.rotate(Math.sin(cp - 0.9) * 0.035 * mv + Math.sin(t * 15) * 0.07 * hide * Math.exp(-Math.max(0, t - Sn.hideT) * 0.9));
        g.drawImage(shellT, Sn.shell * SH_W * SK, 0, SH_W * SK, SH_H * SK, -SH_CX, -SH_CY, SH_W, SH_H);
        if (Sn.bug) drawLadybird(g, Sn.bug, t, C);
        g.restore();
        // the eye stalks (the far one first) with their big glossy eyes
        const lk = Sn.look, bk = t - Sn.blinkT, lid = bk < 0.16 ? Math.sin(bk / 0.16 * Math.PI) : 0;
        g.lineCap = 'round';
        for (let e = 0; e < 2; e++){
          const near = e === 1, ext = near ? Sn.e1 : Sn.e2; if (ext < 0.04) continue;
          const bx = fx(near ? 17.4 : 21.2), by = fy(near ? -21 : -21.4) + (1 - out) * 1.5, len = (near ? 15.5 : 14) * ext;
          const ang = (near ? -0.14 : 0.36) + lk * (near ? 1 : 0.8) + Math.sin(t * (near ? 1.25 : 1.05) + Sn.ph + e * 1.7) * 0.07 - Math.sin(cp) * 0.05 * mv;
          const ex = bx + Math.sin(ang) * len, ey = by - Math.cos(ang) * len, qx = bx + Math.sin(ang - 0.3) * len * 0.5, qy = by - Math.cos(ang - 0.3) * len * 0.55;
          g.strokeStyle = C.skinD; g.lineWidth = near ? 3.5 : 3.2; g.beginPath(); g.moveTo(bx, by + 1); g.quadraticCurveTo(qx, qy, ex, ey); g.stroke();
          g.strokeStyle = near ? C.skin : C.skinM; g.lineWidth = near ? 2.4 : 2.1; g.beginPath(); g.moveTo(bx, by + 1); g.quadraticCurveTo(qx, qy, ex, ey); g.stroke();
          const r = (near ? 4.6 : 4.1) * Math.min(1, ext * 1.6);
          g.fillStyle = C.skinD; g.beginPath(); g.arc(ex, ey, r + 0.8, 0, TAU); g.fill();
          g.fillStyle = C.eyeW; g.beginPath(); g.arc(ex, ey, r, 0, TAU); g.fill();
          const gx = ex + r * clamp(0.18 + lk * 0.5, -0.3, 0.3), gy = ey + r * 0.06;
          g.fillStyle = C.iris; g.beginPath(); g.arc(gx, gy, r * 0.68, 0, TAU); g.fill();
          g.fillStyle = C.pupil; g.beginPath(); g.arc(gx + r * 0.04, gy + r * 0.04, r * 0.42, 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(gx - r * 0.26, gy - r * 0.3, r * 0.24, 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(gx + r * 0.3, gy + r * 0.3, r * 0.1, 0, TAU); g.fill();
          if (lid > 0.02){ g.save(); g.beginPath(); g.arc(ex, ey, r + 0.4, 0, TAU); g.clip(); g.fillStyle = C.skin; g.fillRect(ex - r - 1, ey - r - 1, r * 2 + 2, (r * 2 + 1.4) * lid); g.restore(); }
        }
        if (out > 0.15){
          g.globalAlpha = clamp01((out - 0.15) * 3);
          // two short feelers testing the ground ahead, the smile (wide open when it is happy), a blush, the wet sheen
          g.strokeStyle = C.skinD; g.lineWidth = 1.8; g.beginPath();
          for (let i = 0; i < 2; i++){ const a = 0.3 + i * 0.5 + Math.sin(t * 7 + Sn.ph + i * 2) * 0.14, x0 = fx(24.6 - i * 0.9), y0 = fy(-10.2 + i * 2.6); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a) * 4.6 * out, y0 + Math.sin(a) * 4.6 * out); }
          g.stroke();
          const mx = fx(21.4), my = fy(-11.4);
          if (Sn.joy > 0.4){ g.fillStyle = C.mouth; g.beginPath(); g.arc(mx, my, 2.9, 0.1, Math.PI - 0.25); g.closePath(); g.fill(); }
          g.strokeStyle = C.smile; g.lineWidth = 1.15; g.beginPath(); g.arc(mx, my, 2.9, 0.1, Math.PI - 0.25); g.stroke();
          g.fillStyle = C.blush; g.beginPath(); g.ellipse(fx(17.4), fy(-11.8), 2.5, 1.7, 0, 0, TAU); g.fill();
          g.strokeStyle = rgb([255, 255, 255], 0.34 * dl); g.lineWidth = 1.1; g.beginPath(); g.moveTo(fx(11.6), fy(-13.5)); g.quadraticCurveTo(fx(13.6), fy(-19.6), fx(18.4), fy(-21.6)); g.stroke();
          g.globalAlpha = 1;
        }
        g.restore();
        // a heart when it comes out again
        if (hide > 0.02 && hide < 0.6 && t > Sn.hideT + 2.6){ const k = 0.6 - hide; heart(g, P.x, P.y - (40 + k * 24) * s, 6 * s * Math.min(1, k * 4), rgb([255, 110, 140], Math.min(1, k * 1.8))); }
      }
      function snailAt(dx, dy){
        for (let i = SNAILS.length - 1; i >= 0; i--){ const Sn = SNAILS[i], H = snailHot(Sn, lastT); if (Math.hypot(dx - H.x, dy - H.y) < 22 * Sn.s + 7) return Sn; }
        return null;
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE HEDGEHOG — trundles across the clearing with a leaf, an apple or a
      // mushroom on its quills; stops to sniff the air; a tap → a ball
      // ══════════════════════════════════════════════════════════════════════
      const HOG = { on: false, x: 0, y: 830, dir: 1, sp: 38, curl: 0, curlT: -9, leaf: 0, cargo: 0, t0: 0, roll: 0, phase: 0, sniff: 0, sniffT: -9, nextSniff: 0, blink: -9, blinkAt: 2 };
      let nextHogAt = 50;
      const hogS = () => narrow ? 0.82 : 1;
      function startHog(t){
        HOG.on = true; HOG.dir = Math.random() < 0.5 ? 1 : -1; HOG.x = HOG.dir > 0 ? -70 : DW + 70; HOG.y = 866 + Math.random() * 22; HOG.t0 = t;
        HOG.leaf = Math.floor(Math.random() * LEAF_COLS.length); HOG.cargo = Math.floor(Math.random() * 3);
        HOG.curl = 0; HOG.curlT = -9; HOG.roll = 0; HOG.sniff = 0; HOG.sniffT = -9; HOG.nextSniff = t + 3.6 + Math.random() * 4;
      }
      function updateHog(t, dt){
        if (!HOG.on){ if (t > nextHogAt) startHog(t); return; }
        const curling = t < HOG.curlT + 2.8;
        HOG.curl += ((curling ? 1 : 0) - HOG.curl) * Math.min(1, dt * (curling ? 9 : 3));
        if (HOG.curl > 0.8) HOG.roll += HOG.dir * dt * 3;                  // the ball rolls on a little
        if (!curling && t > HOG.nextSniff && HOG.x > 60 && HOG.x < DW - 60){ HOG.sniffT = t; HOG.nextSniff = t + 5 + Math.random() * 7; }
        const sniffing = !curling && t < HOG.sniffT + 1.4;
        HOG.sniff += ((sniffing ? 1 : 0) - HOG.sniff) * Math.min(1, dt * 7);
        if (t > HOG.blinkAt){ HOG.blink = t; HOG.blinkAt = t + 2 + Math.random() * 3.5; }
        const v = HOG.sp * (1 - HOG.curl) * (1 - HOG.sniff) * (RAIN.k > 0.4 ? 1.8 : 1);
        HOG.x += HOG.dir * v * dt + HOG.dir * HOG.curl * 10 * dt; HOG.phase += v * dt * 0.21;
        if ((HOG.dir > 0 && HOG.x > DW + 90) || (HOG.dir < 0 && HOG.x < -90)){ HOG.on = false; nextHogAt = t + 60 + Math.random() * 70; }
      }
      function drawHog(g, t){
        if (!HOG.on) return;
        const c = HOG.curl, s = hogS(), sn = HOG.sniff;
        g.save(); g.translate(HOG.x, HOG.y); g.scale(HOG.dir * s, s);
        g.fillStyle = rgb([20, 14, 8], 0.28 * L.daylight); g.beginPath(); g.ellipse(0, 3.5, lerp(38, 27, c), 6.5, 0, 0, TAU); g.fill();
        const HC = hogCols(), face = HC.face, faceD = HC.faceD, skin = HC.skin;
        g.translate(0, -Math.abs(Math.sin(HOG.phase * 2)) * 1.8 * (1 - c) * (1 - sn));
        if (c < 0.97){
          g.globalAlpha = 1 - c;
          // four short legs, stepping in turn
          for (let i = 0; i < 4; i++){
            const ph = HOG.phase * 2 + (i % 2) * Math.PI + (i < 2 ? 0 : 0.7), lx = (i < 2 ? -18 : 10) + (i % 2) * 6 + Math.sin(ph) * 4.6 * (1 - sn), ly = Math.max(0, -Math.cos(ph)) * 3.2 * (1 - sn);
            g.fillStyle = rgb(i % 2 ? mixc(face, faceD, 0.62) : mixc(skin, [20, 12, 8], 0.2));          // the near pair pale, the far pair in shade
            g.beginPath(); g.ellipse(lx, -2.6 - ly, 3.4, 5.4, 0, 0, TAU); g.fill();
            g.beginPath(); g.ellipse(lx + 2.4, 2 - ly, 4.7, 2.3, 0, 0, TAU); g.fill();
          }
          // the soft fur under the quills
          g.fillStyle = rgb(faceD); g.beginPath(); g.ellipse(-1, -10, 27, 8.4, 0, 0, TAU); g.fill();
          g.globalAlpha = 1;
        }
        if (c < 0.6){ g.globalAlpha = 1 - c / 0.6; prop(g, 'dome', -58, -56); g.globalAlpha = 1; }
        if (c > 0.3){ g.save(); g.translate(-2, -24); g.rotate(HOG.roll); g.globalAlpha = clamp01((c - 0.3) / 0.5); prop(g, 'ball', -44, -44); g.restore(); g.globalAlpha = 1; }
        if (c < 0.9){
          // what it carries home
          g.save(); g.globalAlpha = 1 - c; g.translate(-9, -37); g.rotate(-0.25 + Math.sin(t * 3) * 0.05 * (1 - sn));
          if (HOG.cargo === 0 && leafSheetT) g.drawImage(leafSheetT, HOG.leaf * LPX, 0, LPX, LPX, -15, -18, 30, 30);
          else if (HOG.cargo === 1){
            const red = hourCol([220, 52, 40]);
            g.fillStyle = rg(g, -2.5, -9, 1, 11, [[0, rgb(mixc(red, [255, 210, 190], 0.5))], [0.55, rgb(red)], [1, rgb(mixc(red, [80, 10, 16], 0.45))]]); g.beginPath(); g.arc(0, -6, 8.4, 0, TAU); g.fill();
            g.strokeStyle = rgb(hourCol([92, 62, 34])); g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -13.5); g.quadraticCurveTo(0.5, -17, 3, -18.5); g.stroke();
            g.fillStyle = rgb(hourCol([110, 160, 60])); g.beginPath(); g.ellipse(5.5, -17, 4, 1.9, -0.5, 0, TAU); g.fill();
            g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-3, -9, 1.6, 2.8, 0.5, 0, TAU); g.fill();
          } else { g.translate(0, 1); drawMushroom(g, { x: 0, y: 0, s: 0.5, kind: 'agaric' }, 1); }
          g.restore(); g.globalAlpha = 1;
        }
        if (c < 0.95){
          // the face: a pale pointed snout out of the quills (lifted when it sniffs), a round ear,
          // a bright bead of an eye that blinks, a twitching black nose
          const nz = Math.sin(t * 22) * 0.9 * sn + Math.sin(t * 9) * 0.25;
          g.globalAlpha = 1 - c;
          g.save(); g.translate(14, -17); g.rotate(-sn * 0.24);
          g.fillStyle = lg(g, 0, -14, 0, 15, [[0, rgb(mixc(face, [255, 255, 255], 0.18))], [1, rgb(mixc(face, faceD, 0.55))]]);
          g.beginPath(); g.moveTo(-4, -13); g.quadraticCurveTo(16, -12, 32, 5.5); g.quadraticCurveTo(34.5, 10.5, 29, 12); g.quadraticCurveTo(12, 17.5, -4, 15); g.quadraticCurveTo(-12, 1, -4, -13); g.fill();
          // the brow: the quills come down over the back of the head
          for (const [col, lw, f0] of HC.brow){
            g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath();
            for (let i = 0; i < 11; i++){ const u = i / 10, qx = -3.5 - 4.5 * Math.sin(Math.PI * u) + (i % 2) * 2.4, qy = -12 + u * 25, ql = 8.5 + (i % 3) * 1.6, dx = -0.9, dy = -0.42 + u * 0.5; g.moveTo(qx + dx * ql * f0, qy + dy * ql * f0); g.lineTo(qx + dx * ql, qy + dy * ql); }
            g.stroke();
          }
          g.fillStyle = rgb(faceD); g.beginPath(); g.ellipse(2, -11.5, 5.3, 5.7, -0.2, 0, TAU); g.fill();
          g.fillStyle = HC.ear; g.beginPath(); g.ellipse(2.5, -11, 2.8, 3.2, -0.2, 0, TAU); g.fill();
          if (t - HOG.blink < 0.13){ g.strokeStyle = '#2A1E18'; g.lineWidth = 1.4; g.lineCap = 'round'; g.beginPath(); g.arc(13.5, -1.8, 3, 0.2, Math.PI - 0.2); g.stroke(); }
          else {
            g.fillStyle = '#1E1612'; g.beginPath(); g.arc(13.5, -1.2, 3.6, 0, TAU); g.fill();
            g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(14.7, -2.5, 1.3, 0, TAU); g.arc(12.3, 0.1, 0.6, 0, TAU); g.fill();
          }
          g.fillStyle = rgb([244, 150, 150], 0.5); g.beginPath(); g.ellipse(18.5, 6, 3.3, 2.2, 0, 0, TAU); g.fill();
          g.strokeStyle = rgb(mixc(faceD, [60, 30, 20], 0.45)); g.lineWidth = 1.1; g.lineCap = 'round'; g.beginPath(); g.arc(24.5, 9.3, 3, 0.4, Math.PI * 0.85); g.stroke();
          g.fillStyle = '#231A16'; g.beginPath(); g.ellipse(32.5, 7 + nz, 3.6, 3.1, 0, 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(31.6, 5.8 + nz, 0.9, 0, TAU); g.fill();
          g.restore(); g.globalAlpha = 1;
        }
        g.restore();
      }
      function hogAt(dx, dy){ const s = hogS(); return HOG.on && Math.hypot(dx - HOG.x, dy - HOG.y + 19 * s) < 44 * s; }

      // ══════════════════════════════════════════════════════════════════════
      // THE RAIN (יורה) — a short shower every few minutes, then a rainbow
      // ══════════════════════════════════════════════════════════════════════
      const DROPS = [], RINGS = [];
      function startRain(t, len){ if (RAIN.phase !== 'clear') return; RAIN.phase = 'coming'; RAIN.t0 = t; RAIN.dur = len || 14 + Math.random() * 8; RAIN.count++; }
      const newDrop = d => { d.x = Math.random() * (DW + 300) - 150; d.far = Math.random() < 0.4; d.v = (620 + Math.random() * 260) * (d.far ? 0.72 : 1); d.l = 14 + Math.random() * 12; d.gy = d.far ? 570 + Math.random() * 110 : 640 + Math.random() * 260; return d; };
      function updateRain(t, dt){
        if (RAIN.phase === 'clear'){ if (t > RAIN.nextAt && L.daylight > 0.3) startRain(t); RAIN.target = 0; }
        else if (RAIN.phase === 'coming'){ RAIN.target = 1; if (t > RAIN.t0 + 5) { RAIN.phase = 'raining'; RAIN.t0 = t; } }
        else if (RAIN.phase === 'raining'){ RAIN.target = 1; if (t > RAIN.t0 + RAIN.dur){ RAIN.phase = 'fade'; RAIN.t0 = t; } }
        else if (RAIN.phase === 'fade'){ RAIN.target = 0; if (RAIN.k < 0.03 && t > RAIN.t0 + 14){ RAIN.phase = 'clear'; RAIN.nextAt = t + 150 + Math.random() * 90; RAIN.rainbow = 0; } }
        RAIN.k += (RAIN.target - RAIN.k) * Math.min(1, dt * 0.35);
        if (RAIN.k < 0.005 && RAIN.target === 0) RAIN.k = 0;
        // the rainbow stands while the rain thins and the sun is back
        const rbT = RAIN.phase === 'fade' ? clamp01((t - RAIN.t0 - 2) / 4) * clamp01(1 - (t - RAIN.t0 - 9) / 5) : 0;
        RAIN.rainbow += (rbT - RAIN.rainbow) * Math.min(1, dt * 1.5);
        wet = clamp01(wet + (RAIN.k > 0.3 ? dt * 0.12 : -dt * 0.012));
        // drops in two depths, falling with the wind; where one lands, a ring and a little crown of splash
        const want = Math.round(RAIN.k * (narrow ? 90 : 170));
        while (DROPS.length < want){ const d = newDrop({}); d.y = Math.random() * DH; DROPS.push(d); }
        if (DROPS.length > want) DROPS.length = want;
        const wx = wind(t) * 120;
        for (const d of DROPS){
          d.y += d.v * dt; d.x += wx * dt;
          if (d.y > d.gy){ if (Math.random() < 0.34 && RINGS.length < 90) RINGS.push({ x: d.x, y: d.gy, t0: t }); newDrop(d); d.y = -20 - Math.random() * 100; }
        }
        for (let i = RINGS.length - 1; i >= 0; i--) if (t - RINGS[i].t0 > 0.6) RINGS.splice(i, 1);
      }
      function drawRain(g, t){
        if (RAIN.k < 0.01) return;
        const wx = wind(t) * 120, day = 0.5 + 0.5 * L.daylight;
        g.lineCap = 'round';
        g.strokeStyle = rgb([212, 222, 240], 0.26 * RAIN.k * day); g.lineWidth = 0.9;
        g.beginPath(); for (const d of DROPS) if (d.far){ const k = d.l * 0.7 / d.v; g.moveTo(d.x, d.y); g.lineTo(d.x - wx * k, d.y - d.v * k); } g.stroke();
        g.strokeStyle = rgb([232, 240, 252], 0.42 * RAIN.k * day); g.lineWidth = 1.5;
        g.beginPath(); for (const d of DROPS) if (!d.far){ const k = d.l * 1.3 / d.v; g.moveTo(d.x, d.y); g.lineTo(d.x - wx * k, d.y - d.v * k); } g.stroke();
        g.strokeStyle = rgb([255, 255, 255], 0.5 * Math.max(RAIN.k, 0.3)); g.lineWidth = 1;
        g.beginPath();
        for (const r of RINGS){
          const k = (t - r.t0) / 0.6, sc = 0.45 + 0.85 * clamp01((r.y - HZ) / GH);
          g.moveTo(r.x + (7 * k + 1) * sc, r.y); g.ellipse(r.x, r.y, (7 * k + 1) * sc, (2.2 * k + 0.4) * sc, 0, 0, TAU);
          if (k < 0.45){ const h = Math.sin(k / 0.45 * Math.PI) * 6.5 * sc; g.moveTo(r.x - 2 * sc, r.y); g.lineTo(r.x - 4.2 * sc, r.y - h); g.moveTo(r.x + 2 * sc, r.y); g.lineTo(r.x + 4.6 * sc, r.y - h * 0.8); g.moveTo(r.x, r.y); g.lineTo(r.x, r.y - h * 1.25); }
        }
        g.stroke();
      }
      // ── the front layer (half resolution): the low sun's shafts through the crowns, the rain's veil, the vignette ──
      function paintFrontL(){
        const B = frontL, g = B.cx; toScreen(B); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
        const sp = sunPos(tod), ra = L.warm * L.sunA * L.daylight * (1 - RAIN.k);
        if (sp.up && ra > 0.05){
          toDesign(B); g.globalCompositeOperation = 'lighter';
          const r = makeRng(5), aim = Math.atan2(DH - sp.y, (sp.x < DW / 2 ? DW * 0.7 : DW * 0.3) - sp.x), len = 1500;
          for (let i = 0; i < 7; i++){
            const a0 = aim + (r() - 0.5) * 1.1, wd = 0.045 + r() * 0.07, st = 0.5 + r() * 0.5;
            for (const [wk, ak] of [[1, 0.15], [0.42, 0.17]]){            // a wide soft shaft with a brighter core
              g.fillStyle = rg(g, sp.x, sp.y, 30, len, [[0, rgb([255, 228, 164], ak * ra * st)], [0.45, rgb([255, 214, 144], ak * 0.45 * ra * st)], [1, 'rgba(255,200,120,0)']]);
              g.beginPath(); g.moveTo(sp.x, sp.y); g.lineTo(sp.x + Math.cos(a0 - wd * wk) * len, sp.y + Math.sin(a0 - wd * wk) * len); g.lineTo(sp.x + Math.cos(a0 + wd * wk) * len, sp.y + Math.sin(a0 + wd * wk) * len); g.closePath(); g.fill();
            }
          }
          g.globalCompositeOperation = 'source-over'; toScreen(B);
        }
        if (RAIN.k > 0.02){ g.fillStyle = rgb([150, 160, 178], 0.1 * RAIN.k); g.fillRect(0, 0, W, H); }
        // the vignette, warm by day and blue at night
        const vc = mixc([60, 30, 10], [4, 6, 24], 1 - L.daylight);
        g.fillStyle = rg(g, W / 2, H * 0.45, Math.min(W, H) * 0.45, Math.hypot(W, H) * 0.62, [[0, rgb(vc, 0)], [1, rgb(vc, 0.3 + 0.2 * (1 - L.daylight))]]);
        g.fillRect(0, 0, W, H);
      }

      // ── a look step: the sky, the hills, the shafts and the ground's shadows follow the
      //    clock; the painted sprites are re-lit only when the light itself has changed
      //    (trees one per frame — nobody sees six frames of stagger) ──
      let wetKey = -1, tintNum = null;
      function repaintIfNeeded(sync){
        const key = Math.floor(tod * KEYS.length * 24) * 16 + Math.round(RAIN.k * 12);
        if (key !== lookKey){
          lookKey = key; L = rainify(lookAt(tod), RAIN.k);
          paintSkyL(); paintFarL(); paintFrontL(); tintClouds();
          const d30 = Math.round(L.daylight * 30), w20 = Math.round(L.warm * 20), r12 = Math.round(RAIN.k * 12), sig = d30 + ':' + w20 + ':' + r12;
          if (sig !== tintSig){
            // a JUMP in the light (a hook, the first look) re-lights the whole grove at once — one tree a frame
            // is only for the slow drift of the day, where nobody can see the stagger
            if (!tintNum || Math.abs(d30 - tintNum[0]) > 2 || Math.abs(w20 - tintNum[1]) > 2 || Math.abs(r12 - tintNum[2]) > 1) sync = true;
            tintSig = sig; tintNum = [d30, w20, r12]; tintGen++; tintSprite(leafSheet, leafSheetT); tintSprite(propsCv, propsT); tintSprite(shellCv, shellT); tintSprite(storkCv, storkT); tintSquills(); queueTints(true);
          }
          else queueTints(false);
          groundDirty = true; PROF.repaints++;
        }
        const wk = Math.round(wet * 8); if (wk !== wetKey){ wetKey = wk; groundDirty = true; }
        if (sync) flushTints();
        else if (tintQ.length){
          // one tree a frame — and a tree that must first be PAINTED for the new side of the light waits
          // its turn: those are the dear ones, so they are spaced out
          const i = perf.frames - lastBakeFrame < 8 ? tintQ.findIndex(T => !needsBake(T)) : 0;
          if (i >= 0) tintTree(tintQ.splice(i, 1)[0], true);
        }
        if (groundDirty) paintGroundL();
      }
      function resize(){
        W = innerWidth; H = innerHeight; DPR = pickDPR();
        canvas.width = W * DPR; canvas.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        DW = Math.max(400, Math.min(2400, Math.round(DH * W / Math.max(1, H))));
        AXK = Math.min(1, DW / DW0);
        S = H / DH; OX = (W - DW * S) / 2; OY = 0;
        const bk = Math.round(clamp(S * DPR, 0.8, 1.25) * 8) / 8;
        if (!leafSheet){ bakeLeafSheet(); sunHi = bakeSun(false); sunLo = bakeSun(true); sunRays = bakeRays(); moonCv = bakeMoon(); mistCv = bakeMist(); rainbowCv = bakeRainbow(); }
        if (DW !== layoutDW || bk !== BK){
          layoutDW = DW; BK = PK = bk;
          layoutGrove(); layoutGround(); layoutSquills(); layoutSnails(); layoutBunnies(); layoutOwl(); buildParticles(); buildClouds(); buildFar(); bakeStars(); bakeProps(); bakeStorks();
          LEAVES.length = 0; PETALS.length = 0;
        }
        skyL = makeBand(null, HZ + 6, 0.5); farL = makeBand(HZ - 300, HZ + 10, 1); frontL = makeBand(null, null, 0.5);
        groundBase = makeBand(HZ - 4, null, 1); groundL = makeBand(HZ - 4, null, 1);
        paintGroundBase();
        lookKey = -1; tintSig = ''; repaintIfNeeded(true);
        warmTs = 0;
      }

      // ── the frame ──
      let frameDt = 0.016;
      function renderFrame(t){
        const dt = Math.min(0.05, Math.max(0.001, t - lastT)); lastT = t; frameDt = dt;
        profT = performance.now(); PROF.frames++;
        if (todTween){
          const k = clamp01((t - todTween.t0) / todTween.dur);
          tod = todTween.from + (todTween.to - todTween.from) * smooth(k);
          if (k >= 1){ tod = todTween.to % 1; todTween = null; }
        } else tod = (tod + dt / DAY_SEC * todSpeed) % 1;
        updateRain(t, dt);
        repaintIfNeeded(false);
        updateLeaves(t, dt); updateSnails(t, dt); updateHog(t, dt); updateBunnies(t, dt); updateBees(t, dt); updateOwl(t, dt);
        if (t > nextSkeinAt && L.daylight > 0.5){ launchSkein(); nextSkeinAt = t + 55 + Math.random() * 50; }
        mark('think');
        const K = DPR * S, EX = DPR * OX, EY = DPR * OY;
        ctx.globalAlpha = 1;
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0); blit(skyL);
        ctx.setTransform(K, 0, 0, K, EX, EY);
        drawStars(ctx, t); drawSunMoon(ctx, t); drawClouds(ctx, t); drawSkeins(ctx, t);
        mark('sky');
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0); blit(farL);
        ctx.setTransform(K, 0, 0, K, EX, EY); drawRainbow(ctx); drawMist(ctx, t, true);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0); blit(groundL);
        ctx.setTransform(K, 0, 0, K, EX, EY); drawMist(ctx, t, false); drawPuddles(ctx, t);
        mark('ground');
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0); drawGrove(ctx, t);
        mark('grove');
        ctx.setTransform(K, 0, 0, K, EX, EY);
        drawMotes(ctx, t);
        // the actors on the ground
        drawLiveShrooms(ctx, t);
        drawSquills(ctx, t); drawBees(ctx, t); drawPetals(ctx, t);
        drawActors(ctx, t);
        drawFluff(ctx, t); drawFireflies(ctx, t);
        drawLeaves(ctx);
        drawRain(ctx, t);
        mark('life');
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0); blit(frontL);
        mark('front');
      }
      let prevTs = null, lastDrawTs = 0, lastDecide = 0, calmSince = 0, frameErr = false, warmTs = 0;
      function frame(ts){
        if (stopped) return;
        if (t0 === null) t0 = ts;
        rafId = requestAnimationFrame(frame);
        if (!warmTs) warmTs = ts;
        const warming = ts - warmTs < 1200;
        if (warming){ perf.gapEma = 16.7; perf.costEma = 0; lastDecide = ts; calmSince = ts; }
        else if (prevTs !== null && !bakedNow) perf.gapEma += ((ts - prevTs) - perf.gapEma) * 0.08;     // a frame that painted a tree is no measure of the device
        prevTs = ts; perf.frames++; bakedNow = false;
        if (perf.halfRate && ts - lastDrawTs < perf.gapEma * 1.5) return;
        lastDrawTs = ts; perf.drawn++;
        const c0 = performance.now();
        try { renderFrame((ts - t0) / 1000); }
        catch (e){ if (!frameErr){ frameErr = true; console.error('autumn frame error', e); } }
        perf.costEma += ((performance.now() - c0) - perf.costEma) * 0.08;
        if (ts - lastDecide > 1500){
          lastDecide = ts;
          const heavy = perf.costEma > 8 || perf.gapEma > 21;
          if (heavy){ perf.halfRate = true; calmSince = ts; }
          else if (perf.costEma > 4.5 || perf.gapEma > 19) calmSince = ts;
          else if (perf.halfRate && !IS_TOUCH && ts - calmSince > 6000) perf.halfRate = false;
        }
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE RABBITS — a doe with her two kits and a loner, in the front of the
      // clearing. The rig is the unicorn valley's (BunnyRig: the hop with its
      // feet planted, standing tall, the binky, nibbling, dozing) in the coats
      // of the grove — hazel, russet, fawn, cocoa, ash — lit like every other
      // live actor here (`hourCol`, a ready-made palette per coat per light).
      // The doe wanders, the kits scurry to stay behind her, everyone nibbles
      // an autumn crocus now and then or stands up to look about; after dark
      // they huddle and sleep. A tap → a startled leap in a puff of leaves.
      // ══════════════════════════════════════════════════════════════════════
      const BUNNIES = [];
      let rigsReady = !!(window.SavKit && window.BunnyRig);
      const B_BAND = [862, 888];                             // in front of every trunk, the log and the pumpkins
      const B_FACE = { eyeW: [255, 253, 248], iris: [104, 62, 34], pupil: [28, 18, 16], line: [74, 52, 52], earIn: [246, 176, 180], earInD: [222, 142, 152],
                       nose: [238, 128, 150], heart: [255, 127, 168], stem: [122, 160, 78], petal: [214, 180, 240], petalC: [255, 212, 94] };
      const B_COATS = {
        hazel:  { coatL: [216, 188, 152], coat: [186, 152, 114], coatD: [148, 114, 82],  far: [126, 96, 68],   belly: [250, 240, 224], fluff: [255, 248, 236], tail: [255, 253, 246], whisk: [255, 246, 232] },
        russet: { coatL: [238, 174, 120], coat: [214, 138, 84],  coatD: [172, 100, 58],  far: [148, 82, 48],   belly: [255, 240, 220], fluff: [255, 246, 232], tail: [255, 253, 246], whisk: [255, 244, 228] },
        fawn:   { coatL: [255, 236, 204], coat: [246, 214, 166], coatD: [222, 180, 126], far: [204, 160, 110], belly: [255, 248, 234], fluff: [255, 251, 242], tail: [255, 254, 248], whisk: [255, 255, 255] },
        cocoa:  { coatL: [188, 140, 106], coat: [156, 108, 80],  coatD: [120, 80, 58],   far: [102, 66, 48],   belly: [242, 222, 200], fluff: [248, 232, 212], tail: [255, 247, 236], whisk: [255, 243, 228], iris: [78, 46, 26] },
        ash:    { coatL: [210, 208, 210], coat: [178, 174, 180], coatD: [142, 138, 150], far: [124, 120, 134], belly: [246, 243, 244], fluff: [250, 248, 250], tail: [255, 255, 255], whisk: [255, 255, 255], iris: [74, 70, 96] },
      };
      const BPALS = {};
      function bunnyPal(coat){
        const Pc = BPALS[coat] || (BPALS[coat] = { gen: -1, C: null });
        if (Pc.gen !== tintGen){
          Pc.gen = tintGen;
          const base = Object.assign({}, B_FACE, B_COATS[coat] || B_COATS.hazel), C = {};
          for (const k in base) C[k] = rgb(hourCol(base[k]));
          // the light along the top of the back: the sun's warmth by day, the moon's blue after dark
          const nk = clamp01((1 - L.daylight) * 1.15);
          C.rim = rgb(mixc(hourCol([255, 220, 160]), [164, 190, 244], nk), 0.5 - 0.12 * nk);
          C.blush = rgb([255, 110, 125], 0.26 * (0.45 + 0.55 * L.daylight));
          Pc.C = C;
        }
        return Pc.C;
      }
      function layoutBunnies(){
        BUNNIES.length = 0;
        if (!rigsReady) return;
        const R = window.BunnyRig, k = narrow ? 0.8 : 1, t = lastT;
        const mk = (role, coat, sc, x, y) => ({ role, coat, R, act: null, hops: 0, hopK: 0, x0: x, y0: y, y1: y, fast: 1, slept: false,
          nextHopAt: t + 1 + Math.random() * 4, nextActAt: t + 9 + Math.random() * 20, nibUntil: -9, nextNibAt: t + 2 + Math.random() * 7, wakeUntil: -9, mum: null, slot: 0,
          q: { x, y, s: sc * k, dir: Math.random() < 0.5 ? 1 : -1, ph: Math.random() * TAU, pal: null, hop: 0, pose: 0, nibble: 0, doze: 0 } });
        const mx = DW * (narrow ? 0.42 : 0.56 + Math.random() * 0.1), my = 868;
        const doe = mk('doe', 'hazel', 1.36, mx, my);
        BUNNIES.push(doe);
        (narrow ? [['russet', 0.8]] : [['russet', 0.82], ['fawn', 0.74]]).forEach((kc, i) => {
          const slot = (80 + i * 54) * k, kit = mk('kit', kc[0], kc[1], clamp(mx - doe.q.dir * slot, 30, DW - 30), my + 5 + i * 4);
          kit.mum = doe; kit.slot = slot; kit.q.dir = doe.q.dir; kit.nextActAt += 6 + i * 9;
          BUNNIES.push(kit);
        });
        if (!narrow) BUNNIES.push(mk('loner', Math.random() < 0.5 ? 'cocoa' : 'ash', 1.16, DW * (0.18 + Math.random() * 0.16), B_BAND[0] + Math.random() * 18));
      }
      // a few leaves off the carpet, kicked up by a leap — they fall back and land like any other
      function kickLeaves(x, y, n){
        if (!TREES.length) return;
        for (let i = 0; i < n && LEAVES.length < MAX_LEAVES; i++){
          const T = pick(TREES);
          LEAVES.push({ x: x + (Math.random() - 0.5) * 50, y: y - 4 - Math.random() * 12, vx: (Math.random() - 0.5) * 240, vy: -90 - Math.random() * 130,
            rot: Math.random() * TAU, rv: (Math.random() - 0.5) * 10, ph: Math.random() * TAU, f: 2 + Math.random() * 3, tum: Math.random() * TAU, tv: 2 + Math.random() * 4,
            sz: 0.3 + Math.random() * 0.24, shape: Math.floor(Math.random() * LEAF_SHAPES), c: pick(PALS[T.pal]), landY: y + 2 + Math.random() * 16, drift: 0.5 + Math.random() * 0.6 });
        }
      }
      function bunnyAct(b, type, t, delay){
        if (!b) return false;
        const R = b.R;
        b.hops = 0; b.hopK = 0; b.q.hop = 0; b.x0 = b.q.x; b.y0 = b.y1 = b.q.y;
        // 'pose' = the whole signature (stand tall, look about, a binky); 'binky' = startled: up in a blink, then the leap
        b.act = type === 'binky' ? { type, t0: t + (delay || 0), dur: 1.3, then: 3 } : { type: 'pose', t0: t + (delay || 0), dur: R.ACT_SECONDS || 3.2, then: 2 };
        return true;
      }
      function bunnyTap(b, t){
        b.wakeUntil = t + 14; b.q.doze = Math.min(b.q.doze, 0.25);
        bunnyAct(b, 'binky', t);
        kickLeaves(b.q.x, b.q.y, narrow ? 6 : 9);
        // the others wake and stand up to see what happened
        for (const o of BUNNIES) if (o !== b && Math.abs(o.q.x - b.q.x) < 320){
          o.wakeUntil = Math.max(o.wakeUntil, t + 12);
          if (!o.act) bunnyAct(o, 'pose', t, 0.25 + Math.random() * 0.5);
        }
      }
      function stepBunny(b, t, dt){
        const q = b.q, R = b.R, M = b.mum, hopLen = R.HOP * q.s;
        q.pal = bunnyPal(b.coat);
        const night = L.daylight < 0.3 && RAIN.k < 0.3;
        // a kit's place: behind its mother (closer in at night — they sleep in a huddle)
        const gap = M ? clamp(M.q.x - M.q.dir * b.slot * (night ? 0.7 : 1), 30, DW - 30) - q.x : 0;
        const sleepy = night && t > b.wakeUntil && !b.act && b.hops <= 0 && Math.abs(gap) < hopLen * 0.7;
        q.doze += ((sleepy ? 1 : 0) - q.doze) * Math.min(1, dt * (sleepy ? 0.8 : 4));
        if (sleepy) b.slept = true;
        else if (b.slept && !night){ b.slept = false; b.nextActAt = t + 0.6 + Math.random() * 2.5; }     // morning: up on its hind legs for a look, and a binky
        if (b.act){
          const A = b.act, u = clamp01((t - A.t0) / A.dur);
          q.nibble += (0 - q.nibble) * Math.min(1, dt * 8);
          q.pose = A.type === 'binky' ? (u < 0.13 ? 0.2 * u / 0.13 : 0.64 + 0.36 * (u - 0.13) / 0.87) : u;
          if (u >= 1){
            b.act = null; q.pose = 0; b.hops = A.then; b.hopK = 0; b.x0 = q.x; b.y0 = b.y1 = q.y; b.fast = 1.3;                        // …and away it hops
            if (!M && (q.x < 120 || q.x > DW - 120 || Math.random() < 0.5)) q.dir = q.x < 120 ? 1 : q.x > DW - 120 ? -1 : -q.dir;
            if (M) b.hops = 0;
          }
          return;
        }
        if (b.hops > 0){
          b.hopK += dt / (R.HOP_SECONDS || 0.6) * b.fast;
          const k = Math.min(1, b.hopK), e = R.hopX(k);
          q.hop = k; q.x = b.x0 + q.dir * hopLen * e; q.y = lerp(b.y0, b.y1, e);
          q.nibble += (0 - q.nibble) * Math.min(1, dt * 8);
          if (k >= 1){
            b.hops--; b.hopK = 0; b.x0 = q.x; b.y0 = q.y; q.hop = 0;
            scareSnails(q.x + q.dir * 12 * q.s, q.y, 34 * q.s, t);
            if ((q.dir > 0 && q.x > DW - 50) || (q.dir < 0 && q.x < 50)) b.hops = 0;
            if (b.hops <= 0){ b.fast = 1; b.nextHopAt = t + (M ? 0.3 + Math.random() * 0.9 : RAIN.k > 0.4 ? 0.4 + Math.random() : 2 + Math.random() * 6); }
          }
          return;
        }
        q.hop = 0;
        if (q.doze > 0.3){ q.nibble += (0 - q.nibble) * Math.min(1, dt * 6); return; }
        const nib = t < b.nibUntil && RAIN.k < 0.3;
        q.nibble += ((nib ? 1 : 0) - q.nibble) * Math.min(1, dt * 5);
        if (t > b.nextNibAt){ b.nibUntil = t + 2.5 + Math.random() * 3; b.nextNibAt = b.nibUntil + 5 + Math.random() * 12; }
        if (t < b.nextHopAt) return;
        if (M){
          // a kit keeps to its place behind its mother — a few quick hops whenever she has moved on
          if (Math.abs(gap) > hopLen * 0.7){
            q.dir = gap > 0 ? 1 : -1; b.hops = clamp(Math.round(Math.abs(gap) / hopLen), 1, 4); b.fast = Math.abs(gap) > 150 ? 1.45 : 1.15;
            b.hopK = 0; b.x0 = q.x; b.y0 = q.y; b.y1 = clamp(M.q.y + 3 + Math.random() * 7, B_BAND[0], B_BAND[1] + 4);
          } else {
            q.dir = M.q.dir; b.nextHopAt = t + 0.4 + Math.random();
            if (t > b.nextActAt && !nib && !night){ b.nextActAt = t + 26 + Math.random() * 30; bunnyAct(b, 'pose', t); }
          }
          return;
        }
        if (t > b.nextActAt && !nib && RAIN.k < 0.3){ b.nextActAt = t + 20 + Math.random() * 26; bunnyAct(b, 'pose', t); return; }
        if (q.x < 90) q.dir = 1; else if (q.x > DW - 90) q.dir = -1; else if (Math.random() < 0.3) q.dir = -q.dir;
        const room = Math.floor(((q.dir > 0 ? DW - 50 - q.x : q.x - 50)) / hopLen);
        b.hops = clamp((RAIN.k > 0.4 ? 3 : 1) + Math.floor(Math.random() * 3), 1, Math.max(1, room)); b.hopK = 0; b.x0 = q.x; b.y0 = q.y;
        b.y1 = clamp(q.y + (Math.random() - 0.5) * 18, B_BAND[0], B_BAND[1]); b.fast = RAIN.k > 0.4 ? 1.3 : 1;
      }
      function updateBunnies(t, dt){ for (const b of BUNNIES) stepBunny(b, t, dt); }
      function drawBunny(g, b, t){
        const q = b.q, s = q.s, u = clamp01((q.hop - 0.16) / 0.68), arc = q.hop ? 4 * u * (1 - u) : 0;
        g.fillStyle = rgb([20, 14, 8], 0.27 * L.daylight * (1 - 0.35 * arc));
        g.beginPath(); g.ellipse(q.x - q.dir * 3 * s, q.y + 2.5 * s, (31 - 7 * arc) * s, 5.6 * s, 0, 0, TAU); g.fill();
        b.R.draw(g, q, t);
        if (q.doze > 0.6){                                    // fast asleep
          const a = (q.doze - 0.6) / 0.4;
          g.fillStyle = rgb([214, 226, 255]); g.textAlign = 'center';
          for (let i = 0; i < 2; i++){
            const k = (t * 0.3 + i * 0.5 + q.ph) % 1;
            g.globalAlpha = a * Math.sin(Math.PI * k) * 0.85; g.font = 'bold ' + ((8 + 7 * k) * s).toFixed(1) + 'px "Trebuchet MS", Arial, sans-serif';
            g.fillText('z', q.x + q.dir * (20 + 12 * k) * s, q.y - (46 + 34 * k) * s);
          }
          g.globalAlpha = 1;
        }
      }
      function bunnyAt(dx, dy){
        let hit = null;
        for (const b of BUNNIES){ const q = b.q; if (Math.abs(dx - q.x) < 36 * q.s && dy > q.y - 74 * q.s && dy < q.y + 8 && (!hit || q.y > hit.q.y)) hit = b; }
        return hit;
      }
      // everyone on the ground, from the back to the front (the climbers are on their trunks, behind)
      const GQ = [], yOf = a => a.q ? a.q.y : a.y, byY = (a, b) => yOf(a) - yOf(b);
      function drawActors(g, t){
        GQ.length = 0;
        for (const Sn of SNAILS){ if (Sn.kind === 'tree') drawSnail(g, Sn, t); else GQ.push(Sn); }
        if (HOG.on) GQ.push(HOG);
        for (const b of BUNNIES) GQ.push(b);
        GQ.sort(byY);
        for (const a of GQ){ if (a === HOG) drawHog(g, t); else if (a.q) drawBunny(g, a, t); else drawSnail(g, a, t); }
      }

      // ── clicks ──
      function nextKeyFrom(v){ for (const K of KEYS) if (K.at > v + 0.01) return K.at; return KEYS[0].at + 1; }
      function tweenTo(to){ todTween = { from: tod, to, t0: lastT, dur: 2.2 }; }
      const taps = { tree: 0, snail: 0, hog: 0, bunny: 0, squill: 0, ground: 0, sky: 0, cloud: 0, owl: 0 };
      function gust(T, t){
        T.kickT = t; gustAt(T.x, t, 1);
        if (T.bare){ leafUp(T, t); taps.leafUp = (taps.leafUp || 0) + 1; }
        else { const n = narrow ? 14 : 22; for (let i = 0; i < n; i++) releaseLeaf(T, null, true); }
        taps.tree++;
      }
      function onClick(e){
        if (e.target.closest(UI_SEL)) return;
        const dx = (e.clientX - OX) / S, dy = (e.clientY - OY) / S, t = lastT;
        const sp = sunPos(tod), mp = moonPos(tod);
        if (sp.up && L.sunA > 0.18 && Math.hypot(dx - sp.x, dy - sp.y) < 90){ tweenTo(nextKeyFrom(tod)); return; }
        if (mp.up && L.moon > 0.1 && Math.hypot(dx - mp.x, dy - mp.y) < 70){ tweenTo(nextKeyFrom(tod)); return; }
        // on the ground, whoever stands nearest the viewer takes the tap (a rabbit, a snail or the hedgehog)
        const bn = bunnyAt(dx, dy), Sn = snailAt(dx, dy), hg = hogAt(dx, dy), gs = !!Sn && Sn.kind === 'ground';
        const front = Math.max(bn ? bn.q.y : -1, gs ? Sn.y : -1, hg ? HOG.y : -1);
        if (bn && bn.q.y >= front){ bunnyTap(bn, t); taps.bunny++; return; }
        if (owlAt(dx, dy)){ owlTap(t); taps.owl++; return; }
        if (Sn && (!gs || Sn.y >= front)){ snailTap(Sn, t); taps.snail++; return; }
        if (hg){ HOG.curlT = t; taps.hog++; return; }
        const Sq = squillAt(dx, dy); if (Sq){ squillTap(Sq, t); taps.squill++; return; }
        const T = treeAt(dx, dy); if (T){ gust(T, t); return; }
        for (const C of CLOUDS) if (C.kind !== 'cirrus' && dx > C.x && dx < C.x + C.w && dy > C.y && dy < C.y + C.h){ startRain(t); taps.cloud++; return; }
        if (dy < HZ - 120){ launchSkein(); taps.sky++; return; }
        if (dy > HZ + 40){ popMushroom(dx, Math.max(dy, HZ + 60), t); taps.ground++; }
      }

      resize();
      // a window being dragged fires a stream of resizes: the canvas stretches meanwhile and the scene is rebuilt once, when it settles
      let resizeTimer = 0;
      const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { resizeTimer = 0; if (!stopped) resize(); }, 140); };
      addEventListener('resize', onResize);
      doc.addEventListener('click', onClick);
      rafId = requestAnimationFrame(frame);
      needRigs(() => { rigsReady = !!(window.SavKit && window.BunnyRig); if (!stopped) layoutBunnies(); });

      // ── the K-pop trio — rumi, zoey and mira — stroll through the clearing together every few minutes
      //    (DOM walkers in an overlay above the canvas; a tap on one pops hearts and an action of hers)
      const trioLayer = doc.createElement('div');
      trioLayer.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden';
      stage.appendChild(trioLayer);
      const TRIO = { character: ['rumi', 'zoey', 'mira'], together: true, height: '19vh', bottom: '4.5vh', duration: 16000, zIndex: 7,
                     gapMin: 120000, gapMax: 240000 };
      let trioPatrol = null;
      needChibi(() => {
        if (stopped || !window.ChibiWalker) return;
        trioPatrol = window.ChibiWalker.patrol(trioLayer, Object.assign({}, TRIO, { startDelay: 60000 + Math.random() * 120000 }));   // first after 1–3 min
      });

      window._aut = BACKGROUNDS.autumn._test = {
        tod: () => tod,
        setTod: v => { tod = ((v % 1) + 1) % 1; todTween = null; lookKey = -1; },
        setSpeed: v => { todSpeed = v; },
        phase: () => L.name, look: () => L,
        seek: s => { t0 = (t0 === null ? 0 : t0); t0 -= (s - lastT) * 1000; lastT = s; },
        rain: len => { RAIN.phase = 'clear'; startRain(lastT, len); },
        rainAt: (k, phase) => { RAIN.k = RAIN.target = k; RAIN.phase = phase || (k > 0 ? 'raining' : 'clear'); RAIN.t0 = lastT; RAIN.dur = 60; if (k === 0){ DROPS.length = 0; RINGS.length = 0; RAIN.rainbow = 0; } lookKey = -1; },
        rainbow: k => { RAIN.rainbow = k; },
        wetAt: k => { wet = clamp01(k); },
        rainState: () => ({ phase: RAIN.phase, k: +RAIN.k.toFixed(2), rainbow: +RAIN.rainbow.toFixed(2), drops: DROPS.length, wet: +wet.toFixed(2), nextAt: +RAIN.nextAt.toFixed(1), count: RAIN.count }),
        wind: () => wind(lastT), gust: i => { const T = TREES[i == null ? Math.floor(Math.random() * TREES.length) : i]; if (T) gust(T, lastT); },
        sun: () => sunPos(tod), moon: () => moonPos(tod),
        trees: () => TREES.map(T => ({ x: Math.round(T.x), base: T.base, h: T.h, spread: T.spread, pal: T.pal, lobes: T.lobes.length, top: Math.round(T.top), bare: !!T.bare, twigs: T.twigs.length, cling: T.cling.length, side: T.side, birch: !!T.birch })),
        leaves: () => ({ falling: LEAVES.length, released, landed, max: MAX_LEAVES, shapes: LEAF_SHAPES }),
        snails: () => SNAILS.map(Sn => { const P = snailPos(Sn, lastT); return { kind: Sn.kind, baby: !!Sn.baby, x: Math.round(P.x), y: Math.round(P.y), dir: Sn.dir, s: +Sn.s.toFixed(2), shell: Sn.shell, hide: +Sn.hide.toFixed(2),
          eyes: [+Sn.e1.toFixed(2), +Sn.e2.toFixed(2)], k: Sn.k == null ? null : +Sn.k.toFixed(3), trail: Sn.trail.length, bug: Sn.bug ? +Sn.bug.away.toFixed(2) : null }; }),
        snailXY: i => { const Sn = SNAILS[i]; if (!Sn) return null; const H = snailHot(Sn, lastT); return { x: OX + H.x * S, y: OY + H.y * S }; },
        snailTap: i => { const Sn = SNAILS[i]; if (Sn) snailTap(Sn, lastT); }, shells: () => SHELLS.length, shellSheet: () => shellCv,
        squills: () => SQUILLS.map(Sq => ({ x: Math.round(Sq.x), y: Sq.y, h: Math.round(Sq.h), flowers: Sq.flowers.length, bend: Sq.pose ? +Sq.pose.bend.toFixed(3) : 0 })),
        squillXY: i => { const Sq = SQUILLS[i]; if (!Sq) return null; const P = Sq.pose || squillPose(Sq, lastT); return { x: OX + lerp(Sq.x, P.tipX, 0.7) * S, y: OY + (P.tipY - Sq.sh * 0.5) * S }; },
        bees: () => BEES.map(B => ({ sq: B.sq, x: Math.round(B.x), y: Math.round(B.y), away: +(B.away || 0).toFixed(2) })),
        hog: () => ({ on: HOG.on, x: Math.round(HOG.x), y: HOG.y, dir: HOG.dir, curl: +HOG.curl.toFixed(2), sniff: +HOG.sniff.toFixed(2), cargo: HOG.cargo, nextAt: +nextHogAt.toFixed(1) }),
        hogStart: xFrac => { startHog(lastT); if (xFrac != null){ HOG.x = DW * xFrac; HOG.dir = 1; } }, hogXY: () => ({ x: OX + HOG.x * S, y: OY + (HOG.y - 19 * hogS()) * S }),
        hogSniff: () => { HOG.sniffT = lastT; },
        owl: () => ({ on: OWL.on, x: Math.round(OWL.x), y: Math.round(OWL.y), awake: owlAwake(), open: +OWL.open.toFixed(2), hoots: OWL.hoots }),
        owlXY: () => OWL.on ? { x: OX + OWL.x * S, y: OY + OWL.y * S } : null,
        owlTap: () => { if (OWL.on) owlTap(lastT); return OWL.hoots; },
        shoot: () => { startShoot(lastT); return SHOOT.n; }, shooting: () => ({ on: SHOOT.on, n: SHOOT.n }),
        storks: () => SKEINS.map(K => ({ x: Math.round(K.x), y: Math.round(K.y), dir: K.dir, birds: K.birds.length })),
        skein: xFrac => { launchSkein(); if (xFrac != null){ const K = SKEINS[SKEINS.length - 1]; K.x = DW * xFrac; } },
        shrooms: () => SHROOMS.length, pop: (x, y) => popMushroom(x, y, lastT),
        treeXY: i => { const T = TREES[i]; if (!T) return null; const Lb = T.lobes[T.lobes.length - 1]; return { x: OX + Lb.x * S, y: OY + Lb.y * S }; },
        groundXY: () => ({ x: OX + DW * 0.5 * S, y: OY + 780 * S }),
        skyXY: () => ({ x: OX + DW * 0.5 * S, y: OY + 120 * S }),
        taps: () => Object.assign({}, taps),
        crownsDrawn: () => ({ drawn: crownsDrawn, lobes: TREES.reduce((n, T) => n + (T.bare ? 0 : T.lobes.length), 0) }),
        kicks: () => ({ trees: TREES.map(T => +kickOf(T, lastT, 0.9).toFixed(3)), squills: SQUILLS.map(Sq => +kickOf(Sq, lastT, 1.3).toFixed(3)) }),
        bunnies: () => BUNNIES.map(b => { const q = b.q; return { role: b.role, coat: b.coat, x: Math.round(OX + q.x * S), y: Math.round(OY + q.y * S), dx: Math.round(q.x), dy: Math.round(q.y), w: Math.round(2 * b.R.WIDTH * q.s * S), s: +q.s.toFixed(2), dir: q.dir,
          hops: b.hops, hop: +q.hop.toFixed(2), pose: +q.pose.toFixed(2), nibble: +q.nibble.toFixed(2), doze: +q.doze.toFixed(2), act: b.act ? b.act.type : null, fur: q.pal ? q.pal.coat : null }; }),
        bunnyXY: i => { const b = BUNNIES[i]; if (!b) return null; return { x: OX + b.q.x * S, y: OY + (b.q.y - 24 * b.q.s) * S }; },
        bunnyAct: (i, type) => i == null ? BUNNIES.map((b, j) => bunnyAct(b, type || 'pose', lastT, j * 0.3)).length : bunnyAct(BUNNIES[i], type || 'pose', lastT),
        bunnyHop: (i, n, dir) => { const b = BUNNIES[i]; if (!b || b.act) return false; if (dir) b.q.dir = dir; b.hops = n || 1; b.hopK = 0; b.x0 = b.q.x; b.y0 = b.y1 = b.q.y; return true; },
        layout: () => ({ DW, k: +AXK.toFixed(3), narrow, bk: BK, trees: TREES.map(T => Math.round(T.x)), squills: SQUILLS.map(Sq => Math.round(Sq.x)), fence: FENCE ? Math.round(FENCE.x0) : null,
          pumpkins: PUMPKINS.length, log: !!LOG, clouds: CLOUDS.length, ridges: RIDGES.length }),
        pending: () => tintQ.length,
        perf: () => ({ dpr: +DPR.toFixed(2), DW, halfRate: perf.halfRate, gapEma: +perf.gapEma.toFixed(1), costEma: +perf.costEma.toFixed(2), frames: perf.frames, drawn: perf.drawn, S: +S.toFixed(3) }),
        pmax: () => PMAX,
        trio(){                                               // send the trio across right now (harness / tests)
          if (!window.ChibiWalker) return false;
          if (trioPatrol){ try { trioPatrol.stop(); } catch (e){} }
          trioPatrol = window.ChibiWalker.patrol(trioLayer, Object.assign({}, TRIO, { startDelay: 0 }));
          return true;
        },
        trioLayer: () => trioLayer,
        prof: () => { const o = {}, cnt = { frames: 1, repaints: 1, retints: 1, bakes: 1, grounds: 1 }; for (const k in PROF) o[k] = cnt[k] ? PROF[k] : PROF[k] / Math.max(1, PROF.frames); return o; },
        profReset: () => { for (const k in PROF) delete PROF[k]; PROF.frames = 0; PROF.repaints = 0; PROF.retints = 0; },
      };

      return function cleanup(){
        stopped = true;
        if (rafId) cancelAnimationFrame(rafId);
        removeEventListener('resize', onResize); clearTimeout(resizeTimer);
        doc.removeEventListener('click', onClick);
        if (trioPatrol) trioPatrol.stop();
        BUNNIES.length = 0; SNAILS.length = 0;
        if (window._aut === BACKGROUNDS.autumn._test) delete window._aut;
        stage.innerHTML = '';
      };
    },
  };
})();
