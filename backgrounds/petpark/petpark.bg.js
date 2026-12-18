/* ── Pet Park — the 🐱 world: cats and dachshunds in their own playground (2026-12) ──
   One canvas, a responsive design space (900 high, 400–2400 wide) and a
   handful of baked layers, in the manner of unicorns4 / savanna2:

     sky strip → stars, a shooting star → sun / moon → clouds, a flock of
     birds, the CAT BALLOON → FAR layer (two ranges of hills, a line of far
     trees) → GROUND layer (the mown lawn, the hedge, blossom / apple / poplar
     trees, the white picket fence, the sandy path, daisies) → THE PLAYGROUND
     AND THE CAST, sorted by depth → the lamps' light, the bunting → front
     grass bank + swaying flowers → front bunnies → butterflies, fireflies,
     particles, speech bubbles → vignette.

   THE PLAYGROUND (painters in petpark/rigs/park.js, baked into sprites per
   look, the moving parts drawn live): a tall CAT TREE with a bed on top and a
   pompom on a string, a SLIDE with a cleated ramp, a pair of SWINGS, a SEESAW,
   a caterpillar TUNNEL, a SANDBOX, a goldfish SPRING RIDER, an agility HOOP, a
   FOUNTAIN, a BENCH, a KENNEL with a bowl, lamp posts.

   THE CAST (petpark/rigs/pets.js on the savanna kit, + the valley's bunnies
   from shared/critters.js): cats in seven coats and dachshunds in five,
   a kitten and a puppy, bunnies in the grass. Every one is a little coroutine:
   left alone she wanders, sits, washes, stretches, rolls on her back, naps,
   stalks a butterfly; a DIRECTOR keeps sending free ones to play — down the
   slide, on the swings, up and down on the seesaw in pairs, through the
   tunnel (the long dog sticks out of both ends), digging in the sand, up the
   cat tree to bat the pompom or to sleep in the bed, through the hoop, on the
   spring rider, a drink at the fountain, fetch, a chase, a nose-to-nose hello.

   A whole day is DAY_SEC = 240 s through eight keys (dawn, morning, noon,
   golden, sunset, dusk, night ×2). At night the lamps and the string lights
   come on, the fireflies come out and nearly everybody sleeps.

   Taps: an animal → a trick (a leap, a back-flip, a roll, a play-bow, hearts
   and a "meow" / "woof") · a bunny → stands tall and binkies away · a piece
   of the playground → the nearest free one runs over and plays on it · the
   lawn → a ball is thrown and somebody fetches it · a front flower →
   butterflies · a tree → a flurry of petals and birds · the sun / the moon →
   the next hour · the balloon → a puff of the burner · the open sky → a flock
   of birds and the balloon (a shooting star at night).

   With the game: on a touch phone / upright tablet the game's number pad docks
   over the bottom of the screen, so there the whole park is LIFTED (see LIFT)
   and the animals play in the gap between the card and the pad. The scene
   publishes --pp-night (0 day … 1 night) on <html> for its skin, which
   thickens its cream panes after dark. A lost canvas context (GPU restart, a
   slept tab) re-bakes every layer (heal).

   Docs: backgrounds/README.md. Registers window.BACKGROUNDS.petpark (skin
   'petpark', aids 'petpark'); init({stage}) returns a cleanup.
   Hooks: window._pp = BACKGROUNDS.petpark._test.  */
(function(){
  'use strict';
  const doc = document, PI = Math.PI, TAU = PI * 2;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const IS_TOUCH = !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches);
  const BASE = (function(){ const sc = doc.currentScript; return sc && sc.src ? sc.src.replace(/[^/]*$/, '') : 'backgrounds/petpark/'; })();
  const noop = function(){};

  // ── the rigs: the savanna kit first (shared helpers), then the park's own
  //    files and the valley's bunnies — each loaded once, shared with the other
  //    worlds (the attribute is the one THEY look for, so nothing loads twice)
  const RIG_FILES = [['SavKit', '../shared/kit.js', 'data-savrig'], ['PetCatRig', 'rigs/pets.js', 'data-pprig'],
                     ['PetParkKit', 'rigs/park.js', 'data-pprig'], ['BunnyRig', '../shared/critters.js', 'data-unirig']];
  function needScript(globalName, file, attr, cb){
    if (window[globalName]){ cb(); return; }
    const ex = doc.querySelector('script[data-pprig="' + globalName + '"],script[data-unirig="' + globalName + '"],script[data-savrig="' + globalName + '"]');
    if (ex){ ex.addEventListener('load', cb); ex.addEventListener('error', cb); return; }
    const s = doc.createElement('script');
    s.src = BASE + file; s.setAttribute(attr, globalName);
    s.onload = cb; s.onerror = cb;
    doc.head.appendChild(s);
  }
  function loadRigs(cb){
    const k = RIG_FILES[0];
    needScript(k[0], k[1], k[2], () => {
      let left = RIG_FILES.length - 1;
      RIG_FILES.slice(1).forEach(f => needScript(f[0], f[1], f[2], () => { if (--left === 0) cb(); }));
    });
  }

  function hexc(c){
    if (Array.isArray(c)) return c;
    if (c[0] === '#'){ const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    const m = c.match(/[\d.]+/g); return [+m[0], +m[1], +m[2]];
  }
  const rgb = (c, a) => a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const mulc = (a, b) => [a[0] * b[0] / 255, a[1] * b[1] / 255, a[2] * b[2] / 255];
  function lg(g, x0, y0, x1, y1, st){ const gr = g.createLinearGradient(x0, y0, x1, y1); for (const s of st) gr.addColorStop(s[0], s[1]); return gr; }
  function rg(g, x, y, r0, r1, st){ const gr = g.createRadialGradient(x, y, r0, x, y, r1); for (const s of st) gr.addColorStop(s[0], s[1]); return gr; }
  function makeRng(seed){ let s = seed >>> 0; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function noise1(x){ const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); const h = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; return lerp(h(i), h(i + 1), u); }
  const cub = (P, u) => { const m = 1 - u; return [m * m * m * P[0][0] + 3 * m * m * u * P[1][0] + 3 * m * u * u * P[2][0] + u * u * u * P[3][0],
                                                   m * m * m * P[0][1] + 3 * m * m * u * P[1][1] + 3 * m * u * u * P[2][1] + u * u * u * P[3][1]]; };

  // ══════════════════════════════════════════════════════════════════════════
  // THE HOUR — keyed looks, blended
  // ══════════════════════════════════════════════════════════════════════════
  const DAY_SEC = 240;
  // sky top / mid / horizon · glow round the sun · sun disc + radius · far and
  // near hills · the far tree line · lawn far / mid / near + its shade · the
  // path · cloud top / underside · tint = the light on painted things (the
  // playground, the trees, the flowers) · lit = the light the cast stands in ·
  // daylight, warm, stars, moon, sunA, win (the lamps and the string lights)
  const KEYS = [
    { at: 0.00, name: 'dawn',    top: '#8FA8E8', mid: '#F6B8C6', hz: '#FFE2B8', glow: '#FFD0B0', sun: '#FFE6B8', sunR: 60,
      hlF: '#B9C8E6', hlN: '#A6CFAE', tree: '#7FBF8E', gF: '#C2E6A2', gM: '#A6DC8E', gN: '#8AD080', gD: '#62B670', path: '#F6E2BC',
      cloud: '#FFF4F0', cloudS: '#F8C0C8', tint: '#FFEDE6', lit: '#FFE9E2', daylight: 0.82, warm: 0.5, stars: 0.04, moon: 0, sunA: 1, win: 0.2 },
    { at: 0.10, name: 'morning', top: '#4FA4EE', mid: '#9DD4FA', hz: '#E6F6FF', glow: '#FFF6D8', sun: '#FFF8D8', sunR: 50,
      hlF: '#B4D2EE', hlN: '#A2DBA4', tree: '#74C47E', gF: '#C8F0A2', gM: '#AAE68C', gN: '#8CDA7A', gD: '#5EBE68', path: '#FBEBC8',
      cloud: '#FFFFFF', cloudS: '#DCEBFA', tint: '#FFFFFF', lit: '#FFFFFF', daylight: 1, warm: 0.1, stars: 0, moon: 0, sunA: 1, win: 0 },
    { at: 0.30, name: 'noon',    top: '#3F9AEC', mid: '#8CCBFA', hz: '#DDF2FF', glow: '#FFFFFF', sun: '#FFFDE8', sunR: 44,
      hlF: '#B6D6F2', hlN: '#A4DEA2', tree: '#72C67C', gF: '#CAF2A0', gM: '#AAE88A', gN: '#8CDC78', gD: '#5EC066', path: '#FCEECC',
      cloud: '#FFFFFF', cloudS: '#D8E8FA', tint: '#FFFFFF', lit: '#FFFFFF', daylight: 1, warm: 0, stars: 0, moon: 0, sunA: 1, win: 0 },
    { at: 0.50, name: 'golden',  top: '#6FA0E0', mid: '#F8CFA8', hz: '#FFE4A0', glow: '#FFDC98', sun: '#FFEEB0', sunR: 60,
      hlF: '#C6C4DC', hlN: '#B8D494', tree: '#8ABE70', gF: '#DCEB94', gM: '#C2E080', gN: '#A4D270', gD: '#76B460', path: '#FFE6B4',
      cloud: '#FFF4E0', cloudS: '#F8C4A8', tint: '#FFEDD2', lit: '#FFEED6', daylight: 0.9, warm: 0.6, stars: 0, moon: 0, sunA: 1, win: 0.1 },
    { at: 0.64, name: 'sunset',  top: '#4E4AA6', mid: '#EE7FA0', hz: '#FFC074', glow: '#FF9C8C', sun: '#FFD488', sunR: 86,
      hlF: '#A886BE', hlN: '#9AA880', tree: '#6E9870', gF: '#C8C684', gM: '#AABA7A', gN: '#8CAA70', gD: '#648E66', path: '#F2C8A0',
      cloud: '#FFD6C8', cloudS: '#E8829C', tint: '#FFCDBC', lit: '#FFD6C6', daylight: 0.62, warm: 1, stars: 0.08, moon: 0.1, sunA: 1, win: 0.6 },
    { at: 0.74, name: 'dusk',    top: '#262A72', mid: '#6E5CB0', hz: '#E49AB0', glow: '#E894B0', sun: '#FFB8A0', sunR: 78,
      hlF: '#6E6CAE', hlN: '#5A8A8A', tree: '#44747A', gF: '#76A292', gM: '#609286', gN: '#4E827A', gD: '#3C6C70', path: '#A89EB8',
      cloud: '#BEA8D8', cloudS: '#8670B4', tint: '#B4A8DC', lit: '#C2B6E6', daylight: 0.36, warm: 0.5, stars: 0.5, moon: 0.7, sunA: 0.4, win: 0.95 },
    { at: 0.84, name: 'night',   top: '#0B0E3A', mid: '#1E2A6C', hz: '#44509C', glow: '#5A62B4', sun: '#FFB8A0', sunR: 70,
      hlF: '#3C4688', hlN: '#2C5870', tree: '#234A62', gF: '#3C7082', gM: '#306276', gN: '#28566A', gD: '#1E465E', path: '#5C6490',
      cloud: '#5460A4', cloudS: '#363E80', tint: '#7A88D0', lit: '#8A96DC', daylight: 0.12, warm: 0, stars: 1, moon: 1, sunA: 0, win: 1 },
    { at: 0.95, name: 'night',   top: '#0B0E3A', mid: '#1E2A6C', hz: '#44509C', glow: '#5A62B4', sun: '#FFB8A0', sunR: 70,
      hlF: '#3C4688', hlN: '#2C5870', tree: '#234A62', gF: '#3C7082', gM: '#306276', gN: '#28566A', gD: '#1E465E', path: '#5C6490',
      cloud: '#5460A4', cloudS: '#363E80', tint: '#7A88D0', lit: '#8A96DC', daylight: 0.12, warm: 0, stars: 1, moon: 1, sunA: 0, win: 1 },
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

  // ══════════════════════════════════════════════════════════════════════════
  // THE CAST — what they say, what they wear
  // ══════════════════════════════════════════════════════════════════════════
  const CAT_SAYS = ['מְיָאוּ!', 'מְיָאוּ מְיָאוּ!', 'פְּרְרְר…'], KIT_SAYS = ['מִיוּ!', 'מְיָאוּ!'];
  const DOG_SAYS = ['הַב הַב!', 'הַב!', 'ווּף!'], PUP_SAYS = ['הַב!', 'אַף אַף!'];
  const COLLARS = ['#F25C54', '#4FA8E8', '#5CC96B', '#FF8FBE', '#9B7BE8', '#FFB02E', '#35BDB2'];
  const BALL_COLS = ['#FF6B6B', '#FFC23F', '#4FA8E8', '#5CC96B', '#FF8FBE', '#9B7BE8'];
  const BOW = ['#FF8FB1', '#FFB27A', '#FFE27A', '#9BE8A8', '#8CCBFF', '#C4A2FF'];
  const PLAY = { slide: 1, swing: 1, seesaw: 1, tunnel: 1, sandbox: 1, catTree: 1, springer: 1, hoop: 1, fountain: 1, bench: 1, kennel: 1 };
  const PARTS = { catTree: ['catTree', 'catBed'], slide: ['slideBack', 'slideLip'], swing: ['swingBack', 'swingFront'], sandbox: ['sandBack', 'sandFront'],
                  tunnel: ['tunnelMouths', 'tunnel'], springer: ['springer'], hoop: ['hoopBack', 'hoopFront'], fountain: ['fountain'], lamp: ['lamp'],
                  bench: ['bench'], kennel: ['kennel'], seesaw: [] };

  window.BACKGROUNDS = window.BACKGROUNDS || {};
  window.BACKGROUNDS.petpark = {
    skin: 'petpark',
    aids: 'petpark',
    preload(){ loadRigs(noop); },
    init({ stage }){
      let stopped = false, rafId = 0, warmTs = 0;
      stage.innerHTML = ''; stage.style.overflow = 'hidden';
      const canvas = doc.createElement('canvas');
      canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%';
      stage.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      watch(canvas);
      const UI_SEL = '.wrap,button,input,select,textarea,#particles,.special-uni,#games-menu,#theme-menu,#fw-ov,#sad-ov,#report-ov,#settings-ov,#parent-ov';
      const FONT = "'Nunito','Segoe UI',Arial,sans-serif";

      // ── the stage ──
      // RESPONSIVE: the design height is fixed at 900, the design WIDTH follows
      // the window's aspect so nothing is cropped (1600 on 16:9, ~1200 on a
      // landscape tablet, ~675 portrait, ~415 phone). Things keep their 1600-space
      // x and go through AX(): left things hold to the left edge, right things to
      // the right, the middle compresses. Below DW 1000 layout() re-composes by
      // hand (fewer pieces, a smaller cast). The game's card covers the middle
      // of a desktop screen down to y ≈ 590, so the TALL pieces stand at the
      // sides and the rest of the fun is in the band below it.
      const DW0 = 1600, DH = 900, HZ = 560;
      let DW = DW0, AXK = 1, layoutDW = -1, narrow = false, NS = 1;
      // LIFT: on a phone or an upright tablet the game docks its number pad over
      // the bottom of the screen — right where the lawn is. There the whole park
      // is lifted this many design px (the camera looks lower: more lawn below,
      // less sky above) so the animals play in the gap between the card and the pad.
      let LIFT = 0, layoutLift = -1, forceLift = null;
      const AX = x => x < 640 ? x * AXK : x >= 1000 ? DW - (DW0 - x) * AXK : DW / 2 + (x - 800) * AXK;
      const pickDPR = () => Math.max(0.75, Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6 / Math.max(1, innerWidth * innerHeight))));
      let DPR = pickDPR(), W = 0, H = 0, S = 1, OX = 0, OY = 0;
      const perf = { gapEma: 16.7, costEma: 0, halfRate: IS_TOUCH, frames: 0, drawn: 0, repaints: 0, heals: 0, cast: 0, fx: 0 };

      // ── the clock: NOW / DT are the scene's own seconds (the coroutines read them) ──
      let tod = 0.13, todSpeed = 1, todTween = null, pace = 1;      // boot: a bright morning
      let NOW = 0, DT = 0.016, lastTs = 0;
      let L = lookAt(tod), lookKey = -1, LIT = [1, 1, 1];
      let PK = window.PetParkKit || null;

      // ── sprites + layers ──
      const SPR = {};
      const SPR_COL = { white: '255,255,255', warm: '255,232,176', gold: '255,196,120', pink: '255,160,205', blue: '176,196,255', green: '200,255,150' };
      function sprite(name){
        if (SPR[name]) return SPR[name];
        const cv = doc.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
        const col = SPR_COL[name] || name;
        g.fillStyle = rg(g, 64, 64, 0, 64, [[0, 'rgba(' + col + ',1)'], [0.3, 'rgba(' + col + ',0.4)'], [1, 'rgba(' + col + ',0)']]);
        g.fillRect(0, 0, 128, 128);
        return (SPR[name] = cv);
      }
      const glow = (g, name, x, y, r, a, ky) => { if (a <= 0.003) return; g.globalAlpha = a > 1 ? 1 : a; g.drawImage(sprite(name), x - r, y - r * (ky || 1), r * 2, r * 2 * (ky || 1)); g.globalAlpha = 1; };
      function makeLayer(w, h, dpr){
        const cv = doc.createElement('canvas');
        cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
        const cx = cv.getContext('2d'); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        watch(cv);
        return { cv, cx, w, h, dpr };
      }
      // A browser may throw a canvas's pixels away (the GPU process restarts, a
      // phone takes the memory back while the tab sleeps). Everything baked is
      // then blank, so: any canvas that says so → re-bake the lot a moment later.
      let healAt = 0;
      function watch(cv){ cv.addEventListener('contextlost', askHeal); cv.addEventListener('contextrestored', askHeal); }
      function askHeal(){ healAt = performance.now() + 250; }
      function tintSprite(src, dst, col, shadeCol){
        const g = dst.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
        g.clearRect(0, 0, dst.cv.width, dst.cv.height); g.drawImage(src.cv, 0, 0);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = shadeCol ? lg(g, 0, 0, 0, dst.cv.height, [[0, rgb(col)], [0.5, rgb(col)], [1, rgb(shadeCol)]]) : rgb(col);
        g.fillRect(0, 0, dst.cv.width, dst.cv.height);
        g.globalCompositeOperation = 'source-over';
      }
      // the hour's light on a painted colour (the playground, the trees, the flowers)
      const TC = new Map();
      const T = c => { let v = TC.get(c); if (!v){ if (TC.size > 900) TC.clear(); v = rgb(mulc(hexc(c), L.tint)); TC.set(c, v); } return v; };
      const TA = (c, a) => rgb(mulc(hexc(c), L.tint), a);
      const P = { T, TA };
      function rr(g, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
      let skyL = null, farL = null, groundL = null, frontL = null, vigL = null;
      const FAR_TOP = 380, GROUND_TOP = 270, FRONT_TOP = 836, FENCE_Y = 642;

      // ══════════════════════════════════════════════════════════════════════
      // THE LAYOUT — where every piece of the playground stands
      // ══════════════════════════════════════════════════════════════════════
      const ZONE = { x0: 40, x1: 1560, y0: 758, y1: 868 };       // the lawn the cast roams: far … near
      const depthS = y => (0.74 + 0.40 * clamp01((y - 690) / 180)) * NS;   // nearer = bigger
      let EQUIP = [], TREES = [], BUSHES = [], FLOWERS = [], DAISIES = [], PATH = null, PLAZA = null;
      const EQ = {};
      function initEq(E){
        const st = E.st = { last: -rnd(0, 30) };
        if (E.kind === 'swing'){ st.sw = [{ amp: 0.06, ampT: 0, ph: rnd(0, 6), th: 0 }, { amp: 0.09, ampT: 0, ph: rnd(0, 6), th: 0 }]; st.seat = [null, null]; st.claim = [null, null]; }
        else if (E.kind === 'catTree'){ st.toyA = 0.25; st.toyV = 0; st.bed = null; }
        else if (E.kind === 'seesaw'){ st.phi = 0.2; st.rest = 0.2; st.ses = null; }
        else if (E.kind === 'springer'){ st.rock = 0; st.amp = 0; st.ampT = 0; st.ph = 0; }
        else if (E.kind === 'fountain'){ st.boost = 0; st.at = { '-1': null, '1': null }; }
        else if (E.kind === 'tunnel'){ st.bulges = null; st.wob = 0; }
        E.busy = null; E.riders = [];
      }
      function addEq(kind, x, y, o){
        const E = Object.assign({ kind, x, y, s: depthS(y), f: 1, zb: 0, busy: null, riders: [], spr: {}, st: {} }, o || {});
        if (kind === 'fountain') E.zb = 16 * E.s;                // its basin comes forward of its foot
        if (kind === 'sandbox') E.solid = [x - 152 * E.s, y - 84 * E.s, x + 152 * E.s, y + 5];   // nobody walks THROUGH the sand: round the back
        initEq(E); EQUIP.push(E); if (!EQ[kind]) EQ[kind] = E; return E;
      }
      function layout(){
        layoutDW = DW; layoutLift = LIFT; narrow = DW < 1000;
        NS = narrow ? clamp(DW / 1000, 0.56, 0.8) : clamp(DW / 1500, 0.8, 1);
        EQUIP = []; for (const k in EQ) delete EQ[k];
        ZONE.x0 = 28 + 30 * NS; ZONE.x1 = DW - ZONE.x0;
        const r = makeRng(2612);
        if (narrow){
          const tab = DW >= 560;
          addEq('lamp', DW * 0.09, 700); addEq('lamp', DW * 0.91, 700);
          addEq('catTree', 8 + 126 * depthS(760), 760);
          addEq('slide', DW - 8 - 250 * depthS(756), 756);
          if (tab){
            addEq('fountain', DW * 0.37, 702);
            addEq('swing', DW * 0.44, 806); addEq('seesaw', DW * 0.74, 816);
            addEq('tunnel', DW * 0.24, 754); addEq('springer', DW * 0.13, 846); addEq('hoop', DW * 0.38, 862); addEq('sandbox', DW * 0.70, 872);
          } else {
            addEq('swing', DW * 0.47, 808); addEq('seesaw', DW * 0.70, 828);
            addEq('sandbox', DW * 0.30, 870); addEq('hoop', DW * 0.80, 868);
          }
          const k = NS / 0.8;
          TREES = [{ x: DW * 0.02, y: 660, s: 1.0 * k, v: 1 }, { x: DW * 0.30, y: 632, s: 0.72 * k, v: 0 }, { x: DW * 0.53, y: 630, s: 0.64 * k, v: 3 },
                   { x: DW * 0.75, y: 632, s: 0.70 * k, v: 2 }, { x: DW * 0.99, y: 662, s: 0.96 * k, v: 0 }];
        } else {
          addEq('lamp', AX(322), 700); addEq('lamp', AX(1075), 700);
          addEq('catTree', AX(150), 762);
          addEq('bench', AX(655), 706); addEq('fountain', AX(800), 702); addEq('kennel', AX(950), 708);
          addEq('tunnel', AX(410), 752); addEq('swing', AX(552), 768);
          addEq('slide', AX(1372), 756);
          addEq('seesaw', AX(840), 808);
          addEq('springer', AX(628), 856); addEq('hoop', AX(985), 856); addEq('sandbox', AX(1235), 870);
          TREES = [{ x: AX(26), y: 664, s: 1.28, v: 1 }, { x: AX(235), y: 634, s: 0.95, v: 0 }, { x: AX(450), y: 630, s: 0.82, v: 3 }, { x: AX(690), y: 632, s: 0.78, v: 2 },
                   { x: AX(905), y: 630, s: 0.8, v: 1 }, { x: AX(1125), y: 632, s: 0.86, v: 0 }, { x: AX(1300), y: 630, s: 0.9, v: 3 }, { x: AX(1480), y: 634, s: 1.0, v: 2 },
                   { x: AX(1588), y: 668, s: 1.26, v: 0 }];
          if (DW > 1900) TREES.push({ x: DW / 2 - 330, y: 631, s: 0.84, v: 0 }, { x: DW / 2 + 330, y: 631, s: 0.8, v: 3 });
        }
        TREES.forEach((t, i) => { t.seed = 3 + i * 7; t.s *= clamp(NS + 0.12, 0.7, 1); });
        TREES.sort((p, q) => p.y - q.y);
        // flowering bushes against the fence, big flowers along the front edge (they sway, live)
        BUSHES = [];
        const nb = Math.round(DW / 170), blooms = ['#FF8FBE', '#FFFFFF', '#FFD23F', '#C4A2FF', null, '#FF6F7D'];
        for (let i = 0; i < nb; i++) BUSHES.push({ x: DW * (i + 0.15 + r() * 0.7) / nb, y: 655 + r() * 10, s: (0.62 + r() * 0.4) * clamp(NS + 0.15, 0.7, 1), seed: 1 + Math.floor(r() * 999), bloom: blooms[Math.floor(r() * blooms.length)] });
        FLOWERS = [];
        const nf = Math.round(clamp(DW / 60, 8, 28));
        for (let i = 0; i < nf; i++) FLOWERS.push({ x: DW * (i + r()) / nf, y: 880 + LIFT + r() * 28, s: (0.62 + r() * 0.5) * clamp(DW / 900, 0.66, 1), v: Math.floor(r() * 6), ph: r() * TAU, f: r() < 0.5 ? -1 : 1, kick: 0 });
        FLOWERS.sort((p, q) => p.y - q.y);
        DAISIES = [];
        for (let i = 0, n = Math.round(DW / 20 * (1 + LIFT / 200)); i < n; i++) DAISIES.push({ x: r() * DW, y: 668 + r() * (200 + LIFT), c: r() < 0.6 ? '#FFFFFF' : r() < 0.5 ? '#FFE27A' : '#FFC1DC' });
        // the sandy path: from the little plaza round the fountain down to the front edge
        const F = EQ.fountain, px = F ? F.x : DW * 0.5, ex = narrow ? DW * 0.16 : AX(470);
        PATH = { P: [[px, 716], [px - 30 * NS, 790], [ex + 170 * NS, 800], [ex, 912 + LIFT]], w0: 26 * NS, w1: 78 * NS };
        PLAZA = F ? { x: F.x, y: F.y + 8 * F.s, rx: 168 * F.s, ry: 36 * F.s } : null;
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE SKY — sun, moon, stars, clouds, birds, the cat balloon
      // ══════════════════════════════════════════════════════════════════════
      function sunPos(v){
        const k = clamp01(v / 0.76);
        return { x: lerp(DW * 0.08, DW * 0.92, k), y: 480 - Math.pow(Math.sin(PI * k), 0.75) * (390 - LIFT), up: v < 0.80 };
      }
      function moonPos(v){
        const k = clamp01(((v - 0.70 + 1) % 1) / 0.32);
        return { x: lerp(DW * 0.05, DW * 0.24, k), y: 210 + LIFT - Math.sin(PI * k) * 120, up: v > 0.69 || v < 0.03 };
      }
      const STARS = []; { const r = makeRng(77); for (let i = 0; i < 140; i++) STARS.push({ x: r(), y: r() * r() * 0.95 + 0.01, s: 0.7 + r() * 1.7, ph: r() * TAU, f: 0.5 + r() * 2, c: r() < 0.25 ? '#FFE9C0' : r() < 0.4 ? '#CFE4FF' : '#FFFFFF', big: r() < 0.06 }); }
      function star4(g, x, y, r, a){
        if (a <= 0.01) return;
        g.globalAlpha = a > 1 ? 1 : a;
        g.beginPath();
        g.moveTo(x, y - r); g.quadraticCurveTo(x + r * 0.12, y - r * 0.12, x + r, y); g.quadraticCurveTo(x + r * 0.12, y + r * 0.12, x, y + r);
        g.quadraticCurveTo(x - r * 0.12, y + r * 0.12, x - r, y); g.quadraticCurveTo(x - r * 0.12, y - r * 0.12, x, y - r);
        g.fill(); g.globalAlpha = 1;
      }
      function drawStars(g, t){
        const a = L.stars; if (a <= 0.01) return;
        for (const s of STARS){
          const tw = 0.55 + 0.45 * Math.sin(t * s.f + s.ph), x = s.x * DW, y = LIFT + s.y * (HZ - 90 - LIFT * 0.5);
          g.fillStyle = s.c;
          if (s.big) star4(g, x, y, s.s * 3.4 * (0.7 + 0.3 * tw), a * tw);
          else { g.globalAlpha = a * tw; g.fillRect(x - s.s / 2, y - s.s / 2, s.s, s.s); }
        }
        g.globalAlpha = 1;
      }
      let shoot = null;
      function startShoot(t, x, y){ shoot = { t0: t, x: x === undefined ? rnd(0.2, 0.8) * DW : x, y: y === undefined ? LIFT + rnd(40, 200) : y, d: Math.random() < 0.5 ? -1 : 1 }; }
      function drawShoot(g, t){
        if (!shoot) return;
        const k = (t - shoot.t0) / 0.9; if (k >= 1){ shoot = null; return; }
        const x = shoot.x + shoot.d * 260 * k, y = shoot.y + 110 * k, a = Math.sin(k * PI);
        g.strokeStyle = lg(g, x, y, x - shoot.d * 120, y - 50, [[0, 'rgba(255,255,255,' + a + ')'], [1, 'rgba(255,255,255,0)']]);
        g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - shoot.d * 120, y - 50); g.stroke();
        g.fillStyle = '#FFFFFF'; star4(g, x, y, 9, a);
      }
      const raysL = makeLayer(256, 256, 1);
      function bakeRays(){
        const g = raysL.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 256, 256); g.setTransform(1, 0, 0, 1, 128, 128);
        for (let i = 0; i < 14; i++){
          const a0 = i / 14 * TAU, wd = 0.085 + (i % 3) * 0.03;
          g.fillStyle = rg(g, 0, 0, 20, 128, [[0, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']]);
          g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 128, a0 - wd, a0 + wd); g.closePath(); g.fill();
        }
      }
      bakeRays();
      function drawSun(g, t){
        const p = sunPos(tod); if (!p.up || L.sunA <= 0.01) return;
        const R = L.sunR, a = L.sunA;
        glow(g, 'pink', p.x, p.y, R * 5, 0.36 * a * L.warm);
        glow(g, 'warm', p.x, p.y, R * 3.4, 0.7 * a);
        g.save(); g.translate(p.x, p.y); g.rotate(t * 0.03); g.globalAlpha = a * (0.3 + 0.25 * L.daylight);
        g.drawImage(raysL.cv, -R * 4.2, -R * 4.2, R * 8.4, R * 8.4); g.restore(); g.globalAlpha = a;
        g.fillStyle = rg(g, p.x - R * 0.25, p.y - R * 0.3, R * 0.1, R * 1.05, [[0, '#FFFFFF'], [0.55, rgb(L.sun)], [1, rgb(mixc(L.sun, L.glow, 0.6))]]);
        g.beginPath(); g.arc(p.x, p.y, R, 0, TAU); g.fill();
        g.globalAlpha = 1;
      }
      const CRATERS = [[-0.3, -0.25, 0.2], [0.28, 0.1, 0.16], [-0.1, 0.38, 0.12], [0.34, -0.4, 0.09]];
      function drawMoon(g, t){
        const p = moonPos(tod); if (!p.up || L.moon <= 0.01) return;
        const R = 42, a = L.moon;
        glow(g, 'blue', p.x, p.y, R * 4.4, 0.5 * a);
        g.globalAlpha = a;
        g.fillStyle = rg(g, p.x - R * 0.3, p.y - R * 0.3, R * 0.1, R * 1.2, [[0, '#FFFFFF'], [0.7, '#F4F1E4'], [1, '#D6D2C8']]);
        g.beginPath(); g.arc(p.x, p.y, R, 0, TAU); g.fill();
        g.fillStyle = 'rgba(170,166,190,.3)';
        for (const c of CRATERS){ g.beginPath(); g.arc(p.x + c[0] * R, p.y + c[1] * R, c[2] * R, 0, TAU); g.fill(); }
        g.globalAlpha = 1;
      }
      // clouds: three fluffy heaps baked white once, recoloured per look
      const CLOUD_SRC = [], CLOUD_T = [], CLOUDS = [];
      for (let v = 0; v < 3; v++){ CLOUD_SRC.push(makeLayer(380, 170, 1)); CLOUD_T.push(makeLayer(380, 170, 1)); }
      function bakeClouds(){
        for (let v = 0; v < 3; v++){
          const g = CLOUD_SRC[v].cx, r = makeRng(900 + v * 31), n = 7 + v;
          g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 380, 170);
          g.fillStyle = '#FFFFFF';
          for (let i = 0; i < n; i++){
            const k = i / (n - 1), x = 50 + k * 280, hump = Math.sin(k * PI), rad = 26 + hump * (34 + r() * 24);
            g.beginPath(); g.arc(x, 112 - rad * 0.55 - hump * 14 * r(), rad, 0, TAU); g.fill();
          }
          g.beginPath(); g.ellipse(190, 116, 150, 30, 0, 0, TAU); g.fill();
        }
      }
      bakeClouds();
      { const r = makeRng(31);
        for (let i = 0; i < 6; i++) CLOUDS.push({ u: (i + r() * 0.7) / 6, y: 46 + r() * 230, s: 0.42 + r() * 0.5, v: i % 3, sp: 4 + r() * 7 }); }
      function drawClouds(g, dt){
        const cs = clamp(DW / 1100, 0.5, 1), span = DW + 520 * cs, n = narrow ? 4 : CLOUDS.length;
        for (let i = 0; i < n; i++){
          const c = CLOUDS[i];
          c.u = (c.u + c.sp * dt / span) % 1;
          const w = 380 * c.s * cs, h = 170 * c.s * cs;
          g.drawImage(CLOUD_T[c.v].cv, c.u * span - 420 * cs, c.y + LIFT * 0.8 - h / 2, w, h);
        }
      }
      // birds: a little flock crosses now and then (and whenever the sky is tapped)
      const BIRDS = []; let nextBirdsAt = 18;
      function flock(x, y, n, dir){
        dir = dir || (Math.random() < 0.5 ? -1 : 1);
        if (BIRDS.length > 24) return false;
        const x0 = x === undefined ? (dir > 0 ? -60 : DW + 60) : x, y0 = y === undefined ? LIFT + rnd(70, 300 - LIFT * 0.5) : y, sc = clamp(DW / 1200, 0.6, 1);
        for (let i = 0; i < (n || 5); i++){ const row = Math.ceil(i / 2), sd = i % 2 ? 1 : -1; BIRDS.push({ x: x0 - dir * row * 26 * sc, y: y0 + sd * row * 14 * sc, vx: dir * rnd(74, 86), vy: rnd(-6, 2), ph: rnd(0, TAU), s: rnd(0.8, 1.1) * sc }); }
        return true;
      }
      function drawBirds(g, t, dt){
        if (autoCast && t > nextBirdsAt){ nextBirdsAt = t + rnd(22, 50); if (L.daylight > 0.5) flock(); }
        g.strokeStyle = rgb(mixc([70, 74, 110], L.top, 0.25)); g.lineCap = 'round'; g.lineJoin = 'round';
        for (let i = BIRDS.length - 1; i >= 0; i--){
          const b = BIRDS[i]; b.x += b.vx * dt; b.y += (b.vy + Math.sin(t * 1.7 + b.ph) * 5) * dt;
          if (b.x < -160 || b.x > DW + 160 || b.y < -60){ BIRDS.splice(i, 1); continue; }
          const fl = Math.sin(t * 9 + b.ph), w = 9 * b.s;
          g.lineWidth = 2.2 * b.s; g.beginPath(); g.moveTo(b.x - w, b.y - fl * w * 0.6); g.quadraticCurveTo(b.x - w * 0.4, b.y - w * 0.3 - fl * 2, b.x, b.y); g.quadraticCurveTo(b.x + w * 0.4, b.y - w * 0.3 - fl * 2, b.x + w, b.y - fl * w * 0.6); g.stroke();
        }
      }
      // THE CAT BALLOON: a hot-air balloon with ears and a sleepy smile, a bunny in the basket
      let BAL = null, nextBalAt = 26;
      function launchBalloon(dir, y){
        if (BAL) return false;
        dir = dir || (Math.random() < 0.5 ? -1 : 1);
        const s = 0.95 * clamp(DW / 1300, 0.62, 1);
        BAL = { x: dir > 0 ? -70 * s : DW + 70 * s, y: LIFT * 0.8 + (y === undefined ? rnd(120, 250) : clamp(y - LIFT * 0.8, 90, 320)), vx: dir * 15, s, puff: -9, rise: 0 };
        return true;
      }
      function drawBalloon(g, t, dt){
        if (autoCast && !BAL && t > nextBalAt && L.daylight > 0.5){ nextBalAt = t + rnd(90, 150); launchBalloon(); }
        const B = BAL; if (!B) return;
        const pk = clamp01(1 - (t - B.puff) / 2.2);
        B.rise += (pk > 0 ? 34 : -6) * dt; B.rise = clamp(B.rise, 0, 70);
        B.x += B.vx * dt;
        if (B.x < -140 || B.x > DW + 140){ BAL = null; nextBalAt = Math.max(nextBalAt, t + 40); return; }
        g.save(); g.translate(B.x, B.y - B.rise + Math.sin(t * 0.8) * 5); g.scale(B.s, B.s); g.rotate(Math.sin(t * 0.6) * 0.035);
        g.strokeStyle = T('#8A6A4A'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-24, 38); g.lineTo(-11, 72); g.moveTo(24, 38); g.lineTo(11, 72); g.moveTo(0, 46); g.lineTo(0, 72); g.stroke();
        if (pk > 0.02){                                        // the burner
          const fl = 10 + 12 * pk + Math.sin(t * 40) * 3;
          g.fillStyle = 'rgba(255,170,60,' + (0.9 * pk) + ')'; g.beginPath(); g.moveTo(-5, 66); g.quadraticCurveTo(0, 66 - fl * 2, 5, 66); g.closePath(); g.fill();
          g.fillStyle = 'rgba(255,240,170,' + pk + ')'; g.beginPath(); g.moveTo(-2.4, 66); g.quadraticCurveTo(0, 66 - fl, 2.4, 66); g.closePath(); g.fill();
        }
        g.fillStyle = T('#FFFFFF');                           // the passenger: a white bunny peeking over
        g.beginPath(); g.ellipse(-3.4, 58, 2.8, 8.5, -0.16, 0, TAU); g.ellipse(3.6, 57, 2.8, 8.5, 0.2, 0, TAU); g.fill();
        g.beginPath(); g.arc(0, 68, 6.6, 0, TAU); g.fill();
        g.fillStyle = '#3A2A2E'; g.beginPath(); g.arc(2.6, 67, 1, 0, TAU); g.fill();
        g.fillStyle = lg(g, -14, 0, 14, 0, [[0, T('#D9A066')], [1, T('#B47E44')]]); rr(g, -14, 70, 28, 19, 4.5); g.fill();
        g.fillStyle = TA('#8A5A2E', 0.5); g.fillRect(-14, 76, 28, 2.2); g.fillRect(-14, 82, 28, 2.2);
        for (const sx of [-1, 1]){                             // the ears
          g.fillStyle = T('#F6A44E'); g.beginPath(); g.moveTo(sx * 46, -24); g.quadraticCurveTo(sx * 50, -52, sx * 40, -70); g.quadraticCurveTo(sx * 24, -62, sx * 14, -50); g.closePath(); g.fill();
          g.fillStyle = T('#FFC4C8'); g.beginPath(); g.moveTo(sx * 41, -34); g.quadraticCurveTo(sx * 43, -50, sx * 38, -60); g.quadraticCurveTo(sx * 29, -55, sx * 23, -47); g.closePath(); g.fill();
        }
        g.fillStyle = rg(g, -16, -22, 6, 70, [[0, T('#FFDDA8')], [0.55, T('#FFB868')], [1, T('#F0924A')]]);
        const env = () => { g.beginPath(); g.moveTo(0, 48); g.bezierCurveTo(-30, 46, -54, 20, -54, -8); g.bezierCurveTo(-54, -40, -30, -58, 0, -58); g.bezierCurveTo(30, -58, 54, -40, 54, -8); g.bezierCurveTo(54, 20, 30, 46, 0, 48); };
        env(); g.fill();
        g.save(); env(); g.clip();
        g.fillStyle = TA('#FFF6E4', 0.92); g.beginPath(); g.ellipse(0, 30, 34, 26, 0, 0, TAU); g.fill();              // the muzzle
        g.strokeStyle = TA('#D2782A', 0.85); g.lineWidth = 4; g.lineCap = 'round';                                    // tabby stripes
        g.beginPath(); g.moveTo(-10, -58); g.lineTo(-8, -40); g.moveTo(0, -60); g.lineTo(0, -38); g.moveTo(10, -58); g.lineTo(8, -40);
        g.moveTo(-56, -12); g.lineTo(-38, -9); g.moveTo(-54, 2); g.lineTo(-38, 1); g.moveTo(56, -12); g.lineTo(38, -9); g.moveTo(54, 2); g.lineTo(38, 1); g.stroke();
        g.restore();
        g.strokeStyle = '#4A3430'; g.lineWidth = 2.6; g.lineCap = 'round';                                             // two happy eyes
        g.beginPath(); g.arc(-20, -8, 8, PI * 1.15, PI * 1.85); g.stroke(); g.beginPath(); g.arc(20, -8, 8, PI * 1.15, PI * 1.85); g.stroke();
        g.fillStyle = T('#F08A8A'); g.beginPath(); g.moveTo(-5, 8); g.lineTo(5, 8); g.lineTo(0, 14); g.closePath(); g.fill();
        g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 14); g.quadraticCurveTo(-1, 22, -9, 21); g.moveTo(0, 14); g.quadraticCurveTo(1, 22, 9, 21); g.stroke();
        g.fillStyle = 'rgba(255,120,130,.3)'; g.beginPath(); g.ellipse(-33, 10, 8, 5, 0, 0, TAU); g.ellipse(33, 10, 8, 5, 0, 0, TAU); g.fill();
        g.strokeStyle = TA('#FFFFFF', 0.9); g.lineWidth = 1.1;
        g.beginPath(); for (const sx of [-1, 1]){ g.moveTo(sx * 14, 16); g.lineTo(sx * 44, 12); g.moveTo(sx * 14, 20); g.lineTo(sx * 43, 22); } g.stroke();
        g.restore();
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE SCENERY — baked per look
      // ══════════════════════════════════════════════════════════════════════
      function paintSky(){
        const g = skyL.cx;
        g.fillStyle = lg(g, 0, 0, 0, 256, [[0, rgb(L.top)], [0.5, rgb(L.mid)], [0.86, rgb(L.hz)], [1, rgb(mixc(L.hz, [255, 255, 255], 0.3))]]);
        g.fillRect(0, 0, 4, 256);
      }
      const hillFY = x => 488 - 64 * noise1(x * 0.0021 + 1.7) - 20 * noise1(x * 0.0083 + 4);
      const hillNY = x => 542 - 44 * noise1(x * 0.003 + 7.1) - 12 * noise1(x * 0.012 + 3);
      const lawnY = x => 600 + 8 * noise1(x * 0.004 + 2.2);
      function band(g, fy, colTop, colBase, y0, base){
        g.beginPath(); g.moveTo(-10, base);
        for (let x = -10; x <= DW + 10; x += 10) g.lineTo(x, fy(x));
        g.lineTo(DW + 10, base); g.closePath();
        g.fillStyle = lg(g, 0, y0, 0, base, [[0, rgb(colTop)], [1, rgb(colBase)]]); g.fill();
      }
      function paintFar(){
        const g = farL.cx;
        g.setTransform(farL.dpr, 0, 0, farL.dpr, 0, -FAR_TOP * farL.dpr);
        g.clearRect(0, FAR_TOP, DW, farL.h);
        band(g, hillFY, mixc(L.hlF, [255, 255, 255], 0.12), mixc(L.hlF, L.hz, 0.6), 410, 640);
        band(g, hillNY, mixc(L.hlN, [255, 255, 255], 0.08), mixc(L.hlN, L.gF, 0.7), 490, 664);
        const r = makeRng(88);
        for (let x = -20; x < DW + 30; x += 16 + r() * 34){
          const rad = 10 + r() * 15, y = hillNY(x) + 8 + r() * 14;
          g.fillStyle = rgb(mixc(L.tree, L.hlN, 0.15 + r() * 0.4));
          g.beginPath(); g.arc(x, y - rad * 0.8, rad, 0, TAU); g.arc(x + rad * 0.8, y - rad * 0.5, rad * 0.72, 0, TAU); g.fill();
        }
        band(g, x => 566 + 8 * noise1(x * 0.005 + 9), mixc(L.gF, L.hlN, 0.45), L.gF, 560, 664);
      }
      function paintGround(){
        const g = groundL.cx;
        g.setTransform(groundL.dpr, 0, 0, groundL.dpr, 0, -GROUND_TOP * groundL.dpr);
        g.clearRect(0, GROUND_TOP, DW, groundL.h);
        // the lawn, mown in stripes that run away to the far fence
        const BOT = DH + LIFT;
        const lawn = () => { g.beginPath(); g.moveTo(-10, BOT + 4); for (let x = -10; x <= DW + 10; x += 12) g.lineTo(x, lawnY(x)); g.lineTo(DW + 10, BOT + 4); g.closePath(); };
        lawn(); g.fillStyle = lg(g, 0, 598, 0, DH, [[0, rgb(L.gF)], [0.3, rgb(L.gM)], [0.78, rgb(L.gN)], [1, rgb(mixc(L.gN, L.gD, 0.45))]]); g.fill();
        g.save(); lawn(); g.clip();
        const VX = DW / 2, VY = 330, bw = 150 * clamp(NS + 0.12, 0.62, 1), kTop = (602 - VY) / (BOT - VY);
        g.fillStyle = rgb(mixc(L.gN, [255, 255, 255], 0.6), 0.2);
        for (let i = -17; i < 17; i += 2){
          const x0 = VX + i * bw, x1 = x0 + bw;
          g.beginPath(); g.moveTo(x0, BOT); g.lineTo(x1, BOT); g.lineTo(VX + (x1 - VX) * kTop, 602); g.lineTo(VX + (x0 - VX) * kTop, 602); g.closePath(); g.fill();
        }
        g.restore();
        // the hedge behind the fence
        const hedge = mixc(L.tree, L.gD, 0.4);
        g.fillStyle = lg(g, 0, 586, 0, 650, [[0, rgb(mixc(hedge, [255, 255, 255], 0.16))], [1, rgb(mixc(hedge, [10, 40, 50], 0.22))]]);
        g.beginPath(); g.moveTo(-20, 652);
        for (let x = -12; x <= DW + 30; x += 24) g.arc(x, 610 + 6 * noise1(x * 0.02), 16, PI, 0);
        g.lineTo(DW + 30, 652); g.closePath(); g.fill();
        if (PK){
          const tree = tr => { g.fillStyle = rgb(mixc(L.gD, [10, 30, 50], 0.5), 0.2); g.beginPath(); g.ellipse(tr.x, tr.y + 2, 70 * tr.s, 9 * tr.s, 0, 0, TAU); g.fill();
                               g.save(); g.translate(tr.x, tr.y); g.scale(tr.s, tr.s); PK.paint.tree(g, P, tr.v, tr.seed); g.restore(); };
          for (const tr of TREES) if (tr.y <= FENCE_Y) tree(tr);
          PK.paint.fence(g, P, -8, DW + 12, FENCE_Y, 46 * clamp(NS + 0.15, 0.72, 1));
          for (const tr of TREES) if (tr.y > FENCE_Y) tree(tr);
          for (const b of BUSHES){ g.save(); g.translate(b.x, b.y); g.scale(b.s, b.s); PK.paint.bush(g, P, b.seed, b.bloom); g.restore(); }
        }
        // the path and the little plaza round the fountain
        const sand = lg(g, 0, 700, 0, DH, [[0, rgb(mixc(L.path, L.gM, 0.22))], [1, rgb(L.path)]]), edge = rgb(mixc(L.path, L.gD, 0.4), 0.55);
        if (PLAZA){
          g.fillStyle = edge; g.beginPath(); g.ellipse(PLAZA.x, PLAZA.y + 2, PLAZA.rx + 3, PLAZA.ry + 3, 0, 0, TAU); g.fill();
          g.fillStyle = sand; g.beginPath(); g.ellipse(PLAZA.x, PLAZA.y, PLAZA.rx, PLAZA.ry, 0, 0, TAU); g.fill();
        }
        if (PATH){
          const pts = [];
          for (let i = 0; i <= 26; i++){ const u = i / 26, p = cub(PATH.P, u); pts.push([p[0], p[1], lerp(PATH.w0, PATH.w1, u * u)]); }
          const trace = grow => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0] - p[2] - grow, p[1]) : g.moveTo(p[0] - p[2] - grow, p[1])); for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0] + pts[i][2] + grow, pts[i][1]); g.closePath(); };
          g.fillStyle = edge; trace(3); g.fill();
          g.fillStyle = sand; trace(0); g.fill();
          const r = makeRng(41); g.fillStyle = rgb(mixc(L.path, [120, 90, 60], 0.3), 0.5);
          for (let i = 0; i < 46; i++){ const p = pts[2 + Math.floor(r() * 24)], k = (p[1] - 700) / 200; g.beginPath(); g.ellipse(p[0] + (r() - 0.5) * p[2] * 1.7, p[1] + (r() - 0.5) * 8, 1.6 + 2.2 * k, 1 + 1.2 * k, 0, 0, TAU); g.fill(); }
          if (PK) for (let i = 6; i < 26; i += 2){ const p = pts[i], k = depthS(p[1]) / NS * clamp(NS + 0.2, 0.75, 1); g.save(); g.translate(p[0] + (i % 4 ? -1 : 1) * p[2] * 0.3, p[1]); g.scale(1, 0.55); g.rotate(0.5 + (i % 4 ? -0.3 : 0.3)); PK.paw(g, 0, 0, 5.5 * k, rgb(mixc(L.path, [120, 90, 60], 0.45), 0.55)); g.restore(); }
        }
        // daisies and clover in the grass
        for (const d of DAISIES){
          const k = depthS(d.y) / NS * clamp(NS + 0.2, 0.75, 1);
          g.fillStyle = T(d.c); g.beginPath(); g.arc(d.x, d.y, 2.3 * k, 0, TAU); g.fill();
          g.fillStyle = T('#FFC93F'); g.beginPath(); g.arc(d.x, d.y, 0.95 * k, 0, TAU); g.fill();
        }
        const r2 = makeRng(57); g.lineCap = 'round';
        for (let i = 0, n = Math.round(DW / 9 * (1 + LIFT / 190)); i < n; i++){
          const x = r2() * DW, y = 664 + r2() * (190 + LIFT), k = depthS(y) / NS, h = (5 + r2() * 7) * k;
          g.strokeStyle = rgb(r2() < 0.5 ? mixc(L.gN, [255, 255, 255], 0.2) : L.gD, 0.55); g.lineWidth = 1.5 * k;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r2() - 0.5) * 5, y - h); g.moveTo(x + 3 * k, y); g.lineTo(x + 3 * k + (r2() - 0.5) * 5, y - h * 0.8); g.stroke();
        }
        // soft shade under every piece of the playground
        if (PK){
          g.fillStyle = rgb(mixc(L.gD, [10, 30, 50], 0.5), 0.2);
          for (const E of EQUIP){ const B = PK.GEO[E.kind].box, cx = E.x + (B[0] + B[2]) / 2 * E.s, rx = (B[2] - B[0]) / 2 * E.s * 0.94; g.beginPath(); g.ellipse(cx, E.y + E.zb * 0.6 + 2, rx, Math.max(5, rx * 0.085), 0, 0, TAU); g.fill(); }
        }
      }
      const frontY = x => 858 + 12 * noise1(x * 0.006 + 9) - 8 * Math.sin(x * 0.004);
      function paintFront(){
        const g = frontL.cx;
        g.setTransform(frontL.dpr, 0, 0, frontL.dpr, 0, -FRONT_TOP * frontL.dpr);
        g.clearRect(0, FRONT_TOP, DW, frontL.h);
        g.beginPath(); g.moveTo(-10, DH + 4);
        for (let x = -10; x <= DW + 10; x += 10) g.lineTo(x, frontY(x) + 22);
        g.lineTo(DW + 10, DH + 4); g.closePath();
        g.fillStyle = lg(g, 0, 868, 0, DH, [[0, rgb(mixc(L.gN, L.gD, 0.55))], [1, rgb(mixc(L.gD, [20, 50, 60], 0.3))]]); g.fill();
        const r = makeRng(404); g.lineCap = 'round';
        for (let i = 0, n = Math.round(DW / 6); i < n; i++){
          const x = r() * DW, y = frontY(x) + 26 + r() * 12, h = 12 + r() * 22, lean = (r() - 0.5) * 12;
          g.strokeStyle = rgb(r() < 0.5 ? mixc(L.gN, [255, 255, 255], 0.14) : L.gD, 0.92); g.lineWidth = 2 + r() * 1.6;
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * 0.3, y - h * 0.6, x + lean, y - h); g.stroke();
        }
      }
      // the big front flowers: six kinds, baked small per look, swaying live
      const FLW = [], FW = 64, FH = 90;
      for (let v = 0; v < 6; v++) FLW.push(makeLayer(FW, FH, 1.5));
      function paintFlower(v){
        const F = FLW[v], g = F.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, F.cv.width, F.cv.height);
        g.setTransform(F.dpr, 0, 0, F.dpr, FW / 2 * F.dpr, (FH - 4) * F.dpr);
        if (PK) PK.paint.flower(g, P, v);
      }
      function drawFlowers(g, t){
        for (const f of FLOWERS){
          const sw = Math.sin(t * 1.1 + f.ph) * 0.07 + Math.sin(t * 0.43 + f.x * 0.01) * 0.05 + (f.kick ? Math.sin((t - f.kick) * 14) * 0.3 * Math.max(0, 1 - (t - f.kick) / 0.9) : 0);
          g.save(); g.translate(f.x, f.y); g.rotate(sw); g.scale(f.s * f.f, f.s);
          g.drawImage(FLW[f.v].cv, -FW / 2, -FH + 4, FW, FH); g.restore();
        }
      }
      vigL = makeLayer(64, 64, 1);
      function bakeVig(){
        const g = vigL.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 64, 64);
        g.fillStyle = rg(g, 32, 30, 14, 46, [[0, 'rgba(30,40,70,0)'], [0.62, 'rgba(30,40,70,0.03)'], [1, 'rgba(24,32,64,0.26)']]);
        g.fillRect(0, 0, 64, 64);
      }
      bakeVig();

      // ── the playground's sprites: every still part baked once per look
      function bakeEquip(E){
        if (!PK) return;
        const B = PK.GEO[E.kind].box, ld = DPR * S, k = ld * E.s;
        for (const name of PARTS[E.kind] || []){
          let sp = E.spr[name];
          if (!sp){ sp = E.spr[name] = makeLayer((B[2] - B[0]) * E.s, (B[3] - B[1]) * E.s, ld); sp.x = B[0] * E.s; sp.y = B[1] * E.s; }
          const g = sp.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, sp.cv.width, sp.cv.height);
          g.setTransform(k, 0, 0, k, -B[0] * k, -B[1] * k);
          const fn = PK.paint[name];
          if (name === 'tunnel') fn(g, P, null, 0); else if (name === 'springer') fn(g, P, 0);
          else if (name === 'lamp' || name === 'kennel') fn(g, P, L.win); else fn(g, P);
        }
      }

      // a look is repainted over a few frames (one job each) so the hour never hitches
      let lookSig = '', JOBS = [], flushNext = false;
      function repaintIfNeeded(force){
        const key = Math.floor(tod * KEYS.length * 24);
        if (key === lookKey && !force) return;
        lookKey = key; L = lookAt(tod);
        const sig = rgb(L.top) + rgb(L.gN) + rgb(L.tint) + rgb(L.lit) + L.daylight.toFixed(3) + L.win.toFixed(2);
        if (sig === lookSig && !force) return;
        lookSig = sig; TC.clear();
        // the skin thickens its cream panes as the park goes dark (see petpark.skin.css)
        doc.documentElement.style.setProperty('--pp-night', clamp01((0.7 - L.daylight) / 0.55).toFixed(2));
        LIT = [Math.round(L.lit[0] / 255 * 50) / 50, Math.round(L.lit[1] / 255 * 50) / 50, Math.round(L.lit[2] / 255 * 50) / 50];
        const half = Math.ceil(EQUIP.length / 2);
        JOBS = [
          () => { paintSky(); paintFar(); for (let v = 0; v < 3; v++) tintSprite(CLOUD_SRC[v], CLOUD_T[v], L.cloud, L.cloudS); },
          paintGround,
          () => { paintFront(); for (let v = 0; v < 6; v++) paintFlower(v); },
          () => { for (let i = 0; i < half; i++) bakeEquip(EQUIP[i]); },
          () => { for (let i = half; i < EQUIP.length; i++) bakeEquip(EQUIP[i]); },
        ];
        perf.repaints++;
        if (force) flushJobs();
      }
      function flushJobs(){ while (JOBS.length) JOBS.shift()(); }
      function heal(){
        healAt = 0; perf.heals++;
        for (const k in SPR) delete SPR[k];
        bakeRays(); bakeClouds(); bakeVig();
        repaintIfNeeded(true);
      }
      function resize(){
        W = innerWidth; H = innerHeight; DPR = pickDPR();
        canvas.width = Math.max(1, Math.round(W * DPR)); canvas.height = Math.max(1, Math.round(H * DPR));
        DW = Math.max(400, Math.min(2400, Math.round(DH * W / Math.max(1, H)))); AXK = Math.min(1, DW / DW0);
        S = H / DH;
        LIFT = forceLift !== null ? forceLift : IS_TOUCH && DW < 1000 ? Math.round(clamp((W <= 480 ? 178 : 214) / S - 26, 100, 220)) : 0;   // the pad is 178 css px tall on a phone, 214 on a tablet
        OX = (W - DW * S) / 2; OY = -LIFT * S;
        if (DW !== layoutDW || LIFT !== layoutLift){ layout(); recast(); }
        else for (const E of EQUIP) E.spr = {};
        const ld = DPR * S;
        skyL = makeLayer(4, 256, 1);
        farL = makeLayer(DW, 664 - FAR_TOP, ld); groundL = makeLayer(DW, DH + LIFT - GROUND_TOP, ld); frontL = makeLayer(DW, DH - FRONT_TOP, ld);
        repaintIfNeeded(true); warmTs = 0;
      }

      // ══════════════════════════════════════════════════════════════════════
      // PARTICLES, SPEECH BUBBLES
      // ══════════════════════════════════════════════════════════════════════
      const FX = [];
      const fxCap = () => narrow || IS_TOUCH ? 110 : 190;
      function fx(kind, x, y, o){
        if (FX.length >= fxCap()) FX.shift();
        o = o || {};
        FX.push({ kind, x, y, vx: o.vx || 0, vy: o.vy || 0, g: o.g === undefined ? 60 : o.g, t0: NOW + (o.delay || 0), life: o.life || 1.2,
                  c: o.c || '#FFFFFF', s: o.s || 1, rot: Math.random() * TAU, vr: rnd(-3, 3), drag: o.drag || 0 });
      }
      function burst(kind, x, y, n, sp, o){
        o = o || {};
        for (let i = 0; i < n; i++){
          const a = o.arc ? o.arc[0] + Math.random() * (o.arc[1] - o.arc[0]) : Math.random() * TAU, v = sp * (0.35 + Math.random() * 0.65);
          fx(kind, x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g, life: (o.life || 1.2) * (0.7 + Math.random() * 0.5), c: o.c || pick(BOW),
                           s: (o.s || 1) * (0.6 + Math.random() * 0.7), delay: o.delay, drag: o.drag });
        }
      }
      function heartPath(g, r){ g.beginPath(); g.moveTo(0, r * 0.9); g.bezierCurveTo(-r * 1.5, -r * 0.2, -r * 0.7, -r * 1.3, 0, -r * 0.45); g.bezierCurveTo(r * 0.7, -r * 1.3, r * 1.5, -r * 0.2, 0, r * 0.9); }
      function drawFX(g, t, dt){
        for (let i = FX.length - 1; i >= 0; i--){
          const p = FX[i], age = t - p.t0;
          if (age < 0) continue;
          if (age >= p.life){ FX.splice(i, 1); continue; }
          p.vy += p.g * dt; if (p.drag){ const d = Math.max(0, 1 - p.drag * dt); p.vx *= d; p.vy *= d; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          const k = age / p.life, a = k < 0.15 ? k / 0.15 : 1 - smooth((k - 0.15) / 0.85);
          g.fillStyle = p.c;
          if (p.kind === 'star') star4(g, p.x, p.y, 7 * p.s * (0.6 + 0.4 * Math.sin(age * 9 + p.rot)), a);
          else if (p.kind === 'spark' || p.kind === 'sand'){ g.globalAlpha = a; g.beginPath(); g.arc(p.x, p.y, 2.4 * p.s, 0, TAU); g.fill(); g.globalAlpha = 1; }
          else if (p.kind === 'puff'){ g.globalAlpha = a * 0.55; g.beginPath(); g.arc(p.x, p.y, 9 * p.s * (0.6 + k), 0, TAU); g.fill(); g.globalAlpha = 1; }
          else if (p.kind === 'z'){ g.globalAlpha = a; g.font = 'italic 800 ' + Math.round(13 * p.s * (0.7 + 0.5 * k)) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('z', p.x + Math.sin(age * 2.4 + p.rot) * 4, p.y); g.globalAlpha = 1; }
          else { g.save(); g.translate(p.x, p.y); g.rotate(p.kind === 'heart' ? Math.sin(age * 3 + p.rot) * 0.3 : p.rot); g.globalAlpha = a;
            if (p.kind === 'heart'){ heartPath(g, 7 * p.s * (0.7 + 0.3 * Math.min(1, k * 4))); g.fill(); }
            else { g.scale(1, 0.55 + 0.45 * Math.sin(age * 5 + p.rot)); g.beginPath(); g.ellipse(0, 0, 6 * p.s, 3.4 * p.s, 0, 0, TAU); g.fill(); }
            g.restore(); g.globalAlpha = 1; }
        }
        perf.fx = FX.length;
      }
      const dustCol = () => rgb(mixc(L.gN, [255, 255, 255], 0.62));
      function puff(x, y, n){ for (let i = 0; i < n; i++) fx('puff', x + rnd(-10, 10), y - 3, { vx: rnd(-46, 46), vy: rnd(-34, -8), g: -6, life: rnd(0.45, 0.75), c: dustCol(), s: rnd(0.4, 0.7) * NS, drag: 1.5 }); }
      // speech bubbles: { a (an actor) | x, y } + text
      const SAY = [];
      function say(a, text, dur){
        for (let i = SAY.length - 1; i >= 0; i--) if (SAY[i].a === a) SAY.splice(i, 1);
        if (SAY.length > 5) SAY.shift();
        SAY.push({ a, text, t0: NOW, dur: dur || 1.3, w: 0 });
      }
      function drawBubbles(g){
        for (let i = SAY.length - 1; i >= 0; i--){
          const b = SAY[i], age = NOW - b.t0; if (age > b.dur){ SAY.splice(i, 1); continue; }
          let hx, hy, sc, dir = 1;
          if (b.a.q){ const a = b.a, q = a.q, K = a.kid ? a.R.KID : 1; sc = clamp(q.s / 0.9, 0.66, 1.12); dir = q.dir;
            hx = q.x + q.dir * a.R.WIDTH * q.s * K * 0.62; hy = q.y + a.yOff - a.R.HEIGHT * q.s * K - 8 * sc; }
          else { hx = b.a.x; hy = b.a.y; sc = b.a.s || 1; }
          const pop = Math.min(1, age / 0.14), k = sc * (0.6 + 0.4 * pop);
          g.save(); g.translate(clamp(hx, 46 * sc, DW - 46 * sc), Math.max(LIFT + 34 * sc, hy)); g.scale(k, k); g.globalAlpha = Math.min(1, (b.dur - age) / 0.25);
          g.font = '800 17px ' + FONT; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
          if (!b.w) b.w = Math.max(42, g.measureText(b.text).width + 24);
          g.fillStyle = 'rgba(255,255,255,0.96)'; rr(g, -b.w / 2, -40, b.w, 31, 14); g.fill();
          g.beginPath(); g.moveTo(-7, -10); g.lineTo(-dir * 5, 1); g.lineTo(7, -10); g.closePath(); g.fill();
          g.fillStyle = '#5B3A2E'; g.fillText(b.text, 0, -24);
          g.restore();
        }
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE CAST
      // ══════════════════════════════════════════════════════════════════════
      let rigsReady = false, autoCast = true, ACTOR_ID = 0, coErr = false;
      const ACTORS = [], BUNNIES = [], BALLS = [], BFLY = [];
      const EASE = ['sit', 'lie', 'bow', 'dig', 'air', 'groom', 'sleep', 'happy', 'pant', 'wag', 'wind', 'look'];
      const kOf = a => a.kid ? a.R.KID : 1;
      const petS = a => depthS(a.q.y);
      const topOf = a => a.q.y + a.yOff - a.R.HEIGHT * a.q.s * kOf(a);
      function makePet(type, coat, x, y, kid){
        const R = type === 'cat' ? window.PetCatRig : window.PetDogRig;
        const a = { type, role: kid ? (type === 'cat' ? 'kitten' : 'puppy') : type, R, kid: !!kid, id: ++ACTOR_ID, co: null, trick: null, trickName: null, doing: 'idle', hurry: false,
                    held: null, slot: null, hidden: false, clip: null, twin: null, yOff: 0, moving: false, tg: {}, talkUntil: 0, z: 0,
                    q: { x, y, s: 1, dir: Math.random() < 0.5 ? 1 : -1, ph: Math.random() * TAU, wt: Math.random() * TAU, go: 0, run: false, coat, kid: !!kid, lit: LIT,
                         collar: Math.random() < 0.78 ? pick(COLLARS) : null, sit: 0, lie: 0, bow: 0, dig: 0, air: 0, groom: 0, bat: 0, sleep: 0, happy: 0, talk: 0, pant: 0,
                         wag: 0, wind: 0, look: 0, tailUp: type === 'cat' ? 0.75 : 0.55, rot: 0, spin: 0, carry: null, carryCol: null } };
        a.q.s = petS(a); return a;
      }
      const speedOf = a => (a.q.run ? (a.type === 'cat' ? 215 : 195) : (a.type === 'cat' ? 54 : 48)) * a.q.s * (a.kid ? 0.84 : 1);
      // move by dx, dy: the walk phase follows the distance so the feet stay planted
      function moveBy(a, dx, dy){
        const q = a.q, d = Math.hypot(dx, dy);
        q.x += dx; q.y += dy;
        if (d > 0.0005){ a.moving = true; q.wt += TAU * d / ((q.run ? a.R.RUN_STRIDE : a.R.STRIDE) * q.s * kOf(a)); }
      }
      function walkAt(a, x, y){ moveBy(a, x - a.q.x, y - a.q.y); }
      function putAt(a, x, y){ a.q.x = x; a.q.y = y; }
      function hold(a, E, slot){ a.held = E; a.slot = slot; if (E.riders.indexOf(a) < 0) E.riders.push(a); a.q.s = E.s; }
      function unhold(a, y){
        const E = a.held; if (!E) return;
        const i = E.riders.indexOf(a); if (i >= 0) E.riders.splice(i, 1);
        a.held = null; a.slot = null; a.clip = null; a.twin = null; a.hidden = false; a.yOff = 0;
        const q = a.q; q.rot = 0; q.y = y === undefined ? E.y + 4 : y; q.s = petS(a);
      }
      function resetPose(a){ a.tg = {}; const q = a.q; q.run = false; q.rot = 0; q.spin = 0; q.bat = 0; a.yOff = 0; a.clip = null; a.twin = null; a.hidden = false; }
      function dropCo(a){
        if (a.co){ const c = a.co; a.co = null; try { c.return(); } catch (e){} }
        if (a.trick){ const c = a.trick; a.trick = null; a.trickName = null; try { c.return(); } catch (e){} }
        a.doing = 'idle'; a.hurry = false; resetPose(a);
      }
      // start a game for her. The coroutine is run to its first yield at once, so its
      // claims are made and its try / finally is entered before anything can drop it
      function begin(a, gen, doing, hurry){
        dropCo(a); a.co = gen; a.doing = doing; a.hurry = !!hurry;
        try { if (gen.next().done){ a.co = null; a.doing = 'idle'; a.hurry = false; } }
        catch (e){ if (!coErr){ coErr = true; console.error('petpark actor error', e); } dropCo(a); }
        return true;
      }

      // ── the coroutines' little verbs
      function* wait(sec){ const e = NOW + sec; while (NOW < e) yield; }
      function* tween(sec, fn){ const t0 = NOW; for (;;){ const k = sec <= 0 ? 1 : Math.min(1, (NOW - t0) / sec); fn(k); if (k >= 1) return; yield; } }
      function* goTo(a, x, y, o){
        o = o || {}; const q = a.q;
        q.run = !!o.run;
        for (;;){
          const dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy * 2.2);     // the lawn is foreshortened: up the screen is farther
          if (d < 1.5) break;
          const sp = speedOf(a) * (o.k || 1) * DT, k = Math.min(1, sp / d);
          if (Math.abs(dx) > 1.5) q.dir = dx > 0 ? 1 : -1;
          const F = a.held ? null : solidAt(q.x + dx * k + q.dir * 30 * q.s, q.y + dy * k, x, y);
          if (F){ const gy = F[1] - 4, sy = gy - q.y; moveBy(a, 0, Math.sign(sy) * Math.min(Math.abs(sy), sp * 0.6)); q.s = petS(a); }   // round the back of it
          else { moveBy(a, dx * k, dy * k); if (!a.held) q.s = petS(a); if (k >= 1) break; }
          yield;
        }
        q.run = false;
      }
      // the solid piece a step to (x, y) would walk into — unless that is where she is going
      function solidAt(x, y, tx, ty){
        for (const E of EQUIP){ const B = E.solid; if (B && x > B[0] && x < B[2] && y > B[1] && y < B[3] && !(tx > B[0] - 60 && tx < B[2] + 60 && ty > B[1] && ty < B[3] + 8)) return B; }
        return null;
      }
      function blocked(x, y){
        if (!PK) return false;
        for (const E of EQUIP){ const B = E.solid; if (B && x > B[0] - 30 && x < B[2] + 30 && y > B[1] - 6 && y < B[3] + 2) return true; }
        for (const E of EQUIP){ const B = PK.GEO[E.kind].box; if (Math.abs(y - E.y) < 18 * NS && x > E.x + B[0] * E.s - 24 && x < E.x + B[2] * E.s + 24) return true; }
        return false;
      }
      function freeSpot(nearX, span){
        for (let i = 0; i < 14; i++){
          const x = nearX === undefined ? rnd(ZONE.x0, ZONE.x1) : clamp(nearX + rnd(-span, span), ZONE.x0, ZONE.x1), y = rnd(ZONE.y0, ZONE.y1);
          if (!blocked(x, y)) return [x, y];
        }
        return [rnd(ZONE.x0, ZONE.x1), ZONE.y1 - 3];
      }
      const says = a => a.type === 'cat' ? (a.kid ? KIT_SAYS : CAT_SAYS) : (a.kid ? PUP_SAYS : DOG_SAYS);
      function talk(a, text){ a.talkUntil = NOW + 0.9; say(a, text || pick(says(a)), 1.35); }
      function zzz(a){ fx('z', a.q.x + a.q.dir * 20 * a.q.s, topOf(a) + 8 * a.q.s, { vx: a.q.dir * 7 + rnd(-4, 4), vy: -20, g: 0, life: 2.1, c: L.daylight < 0.4 ? '#DDE6FF' : '#FFFFFF', s: rnd(1, 1.5) * clamp(a.q.s, 0.6, 1.2) }); }
      function heartFx(a){ fx('heart', a.q.x + rnd(-26, 26) * a.q.s, topOf(a) + rnd(0, 20) * a.q.s, { vx: rnd(-14, 14), vy: rnd(-70, -40), g: -8, life: rnd(1.1, 1.7), c: pick(['#FF7FA8', '#FF9CC0', '#FFB8D4', '#FF6F8E']), s: rnd(0.9, 1.5) * clamp(a.q.s, 0.6, 1.2) }); }
      function dirt(a, col){ const q = a.q; fx('sand', q.x - q.dir * rnd(4, 20) * q.s, q.y - rnd(2, 12) * q.s, { vx: -q.dir * rnd(50, 150) * q.s, vy: rnd(-170, -60) * q.s, g: 430, life: rnd(0.4, 0.7), c: col, s: rnd(0.7, 1.3) * q.s }); }

      // ── on her own: a little life of wandering, sitting, washing, napping
      function* wander(a){ const p = Math.random() < 0.6 ? freeSpot(a.q.x, 380 * NS) : freeSpot(); yield* goTo(a, p[0], p[1], { run: Math.random() < 0.16 }); }
      function* sitAwhile(a){
        a.tg = { sit: 1 }; const e = NOW + rnd(3, 6.5);
        while (NOW < e){
          a.tg.look = rnd(-0.25, 0.7);
          if (a.type === 'dog'){ a.tg.wag = Math.random() < 0.6 ? 1 : 0; a.tg.pant = Math.random() < 0.5 ? 1 : 0; } else a.tg.wag = Math.random() < 0.35 ? 0.6 : 0;
          yield* wait(rnd(0.8, 1.6));
        }
        a.tg = {}; yield* wait(0.45);
      }
      function* groomSelf(a){ a.tg = { sit: 1 }; yield* wait(0.5); a.tg.groom = 1; yield* wait(rnd(2.6, 4.2)); a.tg.groom = 0; yield* wait(0.5); a.tg = {}; yield* wait(0.4); }
      function* pantWag(a){ a.tg = { pant: 1, wag: 1, happy: Math.random() < 0.4 ? 1 : 0, sit: Math.random() < 0.5 ? 1 : 0 }; if (Math.random() < 0.4) talk(a); yield* wait(rnd(2.2, 4)); a.tg = {}; yield* wait(0.4); }
      function* stretch(a){ a.tg = { bow: 1, tailUp: 1, wag: a.type === 'dog' ? 1 : 0.4 }; yield* wait(1.6); a.tg = {}; yield* wait(0.5); }
      function* bellyUp(a){                                    // down she goes, and over: a happy roll in the grass (twice, if it is a good one)
        const q = a.q, h = 9 * q.s * kOf(a), n = Math.random() < 0.45 ? 2 : 1, sg = Math.random() < 0.5 ? 1 : -1;
        a.tg = { lie: 1, happy: 1, wag: 1 };
        try {
          yield* wait(0.45);
          for (let i = 0; i < n; i++){
            yield* tween(0.78, k => { const e = smooth(k); q.spin = sg * TAU * e; a.yOff = -Math.sin(e * PI) * h; a.moving = true; q.wt += DT * 10; });
            q.spin = 0; a.yOff = 0; puff(q.x, q.y, 2);
            yield* wait(0.3);
          }
        } finally { q.spin = 0; a.yOff = 0; }
        a.tg = { happy: 1, wag: 1 }; yield* wait(0.5); a.tg = {}; yield* wait(0.3);
      }
      function* loaf(a){ a.tg = { lie: 1 }; const e = NOW + rnd(4, 8); while (NOW < e){ a.tg.look = rnd(-0.1, 0.5); a.tg.wag = Math.random() < 0.3 ? 0.5 : 0; yield* wait(rnd(1, 2)); } a.tg = {}; yield* wait(0.5); }
      function* nap(a, sec){
        a.tg = { lie: 1 }; yield* wait(0.6); a.tg.sleep = 1;
        const e = NOW + sec; let nz = NOW + 0.5;
        while (NOW < e){ if (NOW > nz){ nz = NOW + 1.5; zzz(a); } yield; }
        a.tg.sleep = 0; yield* wait(0.5); a.tg = {}; yield* wait(0.5);
      }
      function* sniffDig(a){                                   // a dog's nose finds something in the grass
        a.tg = { look: -1 }; const p = freeSpot(a.q.x, 200 * NS); yield* goTo(a, p[0], p[1], { k: 0.62 });
        a.tg = { dig: 1, wag: 1 }; const e = NOW + rnd(1.5, 2.3); let n = 0;
        while (NOW < e){ if (NOW > n){ n = NOW + 0.08; dirt(a, pick(['#9A7A4E', '#7E6A44', '#8CCB6E'])); } yield; }
        a.tg = { happy: 1, wag: 1 }; yield* wait(0.9); a.tg = {};
      }
      function nearestButterfly(x, y, maxD){ let best = null, bd = maxD; for (const b of BFLY){ if (b.gone) continue; const d = Math.hypot(b.x - x, (b.gy - y) * 2); if (d < bd){ bd = d; best = b; } } return best; }
      function* stalk(a){                                      // a cat creeps up on a butterfly and pounces
        const q = a.q, b = L.daylight > 0.5 ? nearestButterfly(q.x, q.y, 460 * NS) : null;
        if (!b){ yield* wander(a); return; }
        a.tg = { bow: 0.42, wag: 1, tailUp: 0.15 };
        yield* goTo(a, clamp(b.x - Math.sign(b.x - q.x || 1) * 74 * q.s, ZONE.x0, ZONE.x1), clamp(b.gy, ZONE.y0, ZONE.y1), { k: 0.6 });
        yield* wait(rnd(0.5, 1.1));
        const x0 = q.x, x1 = clamp(b.x, ZONE.x0, ZONE.x1); q.dir = x1 >= x0 ? 1 : -1; b.flee = NOW;
        a.tg = { air: 1 };
        try { yield* tween(0.5, k => { q.x = lerp(x0, x1, k); a.yOff = -Math.sin(k * PI) * 46 * q.s; }); } finally { a.yOff = 0; }
        a.tg = { look: 0.8, wag: 0.6 }; puff(q.x, q.y, 3); yield* wait(1); a.tg = {};
      }
      function* life(a){
        yield* wait(rnd(0, 1.2));
        for (;;){
          const night = L.daylight < 0.3, r = Math.random(), cat = a.type === 'cat';
          if (night && r < 0.72) yield* nap(a, rnd(14, 30));
          else if (r < 0.36) yield* wander(a);
          else if (r < 0.48) yield* sitAwhile(a);
          else if (r < 0.58) yield* (cat ? groomSelf(a) : pantWag(a));
          else if (r < 0.66) yield* stretch(a);
          else if (r < 0.73) yield* bellyUp(a);
          else if (r < 0.80) yield* loaf(a);
          else if (r < 0.85) yield* nap(a, rnd(6, 11));
          else if (r < 0.90){ a.tg = { look: 0.4 }; talk(a); yield* wait(1.3); a.tg = {}; }
          else yield* (cat ? stalk(a) : sniffDig(a));
          yield* wait(rnd(0.3, 1.3));
        }
      }

      // ── tricks: what a tap gets
      function* leap(a, flip){
        const q = a.q;
        a.tg = { bow: 0.55 }; yield* wait(0.16); a.tg = { air: 1, happy: 1 };
        try { yield* tween(flip ? 0.8 : 0.62, k => { a.yOff = -Math.sin(k * PI) * (flip ? 92 : 74) * q.s; if (flip) q.spin = -TAU * smooth(k); }); }
        finally { a.yOff = 0; q.spin = 0; }
        puff(q.x, q.y, 4); a.tg = { happy: 1, wag: 1 }; if (flip) burst('star', q.x, topOf(a), 6, 110, { g: 40, life: 0.9 });
        yield* wait(0.55);
      }
      const TRICKS = {
        jump: a => leap(a, false),
        flip: a => leap(a, true),
        love: function*(a){ a.tg = { sit: 1, happy: 1, wag: 1 }; talk(a); const e = NOW + 1.7; let n = 0; while (NOW < e){ if (NOW > n){ n = NOW + 0.2; heartFx(a); } yield; } },
        roll: a => bellyUp(a),
        bow: function*(a){ a.tg = { bow: 1, wag: 1, happy: 1, tailUp: 1 }; talk(a); yield* wait(1.4); },
      };
      const TRICK_NAMES = Object.keys(TRICKS);
      function startTrick(a, name, force){
        if (a.type === 'bunny'){ return bunnyPose(a); }
        if (!force && (a.held || a.hidden || a.doing !== 'idle')){ talk(a); for (let i = 0; i < 4; i++) heartFx(a); return true; }   // busy playing: a happy shout, without stopping
        if (a.trick && !force) return false;
        dropCo(a);
        name = TRICKS[name] ? name : pick(TRICK_NAMES);
        a.trickName = name;
        a.trick = (function*(){ yield* TRICKS[name](a); })();
        return true;
      }

      // ══════════════════════════════════════════════════════════════════════
      // THE PLAYGROUND — one coroutine per game
      // ══════════════════════════════════════════════════════════════════════
      const WX = (E, lx) => E.x + lx * E.s * E.f, WY = (E, ly) => E.y + ly * E.s;

      // up the ramp, a moment on top, and down the chute — wheee
      function* actSlide(a, E){
        const G = PK.GEO.slide, s = E.s, q = a.q;
        E.busy = a;
        try {
          const r0 = PK.rampPt(0), ang = Math.atan2(G.ramp[0][1] - G.ramp[1][1], Math.abs(G.ramp[1][0] - G.ramp[0][0]));
          yield* goTo(a, WX(E, r0[0] + 8), E.y + 4, { run: a.hurry });
          hold(a, E, 'front'); q.dir = -E.f; a.tg = { tailUp: 1 };
          yield* tween(1.7, k => { const p = PK.rampPt(k); walkAt(a, WX(E, p[0]), WY(E, p[1] - 5)); q.rot = -ang * smooth(Math.min(1, k * 7)) * smooth(Math.min(1, (1 - k) * 7)); });
          q.rot = 0; a.slot = 'mid';
          yield* tween(0.7, k => walkAt(a, WX(E, lerp(G.ramp[1][0], G.top[0] + 14, k)), WY(E, G.deck[1])));
          a.tg = { sit: 1, happy: 1 }; talk(a);
          yield* wait(0.8);
          a.tg = { sit: 0.75, wind: 1, happy: 1 };
          yield* tween(1.25, k => { const u = k * k * (0.55 + 0.45 * k), p = PK.slidePt(u); putAt(a, WX(E, p[0]), WY(E, p[1])); q.rot = Math.atan2(p[3], -p[2]) * smooth(Math.min(1, k * 5)); });
          a.slot = 'front'; a.tg = { air: 1, happy: 1 };
          const x0 = q.x, y0 = q.y, x1 = WX(E, G.end[0] - 66), y1 = E.y + 4, r1 = q.rot;
          yield* tween(0.36, k => { putAt(a, lerp(x0, x1, k), lerp(y0, y1, k) - Math.sin(k * PI) * 16 * s); q.rot = r1 * (1 - k); });
          unhold(a, y1); puff(q.x, q.y, 5); a.tg = { happy: 1, wag: 1 };
          yield* wait(0.9);
        } finally { if (E.busy === a) E.busy = null; unhold(a); }
      }

      // a hop onto the seat, higher and higher, and a flying dismount
      function* actSwing(a, E, i){
        const s = E.s, q = a.q, st = E.st, w = st.sw[i], drop = i ? 0 : 9 * s;
        st.claim[i] = a;
        const ride = () => { const p = PK.seatPos(i, w.th); putAt(a, WX(E, p[0]), WY(E, p[1]) + drop); q.rot = -w.th; };
        try {
          yield* goTo(a, WX(E, PK.seatPos(i, 0)[0] - 40), E.y + 5, { run: a.hurry });
          q.dir = E.f; hold(a, E, 'front'); a.tg = { air: 1 };
          const x0 = q.x, y0 = q.y;
          yield* tween(0.44, k => { const p = PK.seatPos(i, w.th); putAt(a, lerp(x0, WX(E, p[0]), k), lerp(y0, WY(E, p[1]) + drop, k) - Math.sin(k * PI) * 30 * s); });
          a.slot = 'seat'; st.seat[i] = a; a.tg = { sit: 1 }; w.ampT = 0.66;
          const e = NOW + rnd(9, 13);
          while (NOW < e){
            ride(); const vel = Math.cos(w.ph) * w.amp;
            a.tg.wind = clamp01(vel * 2.4); a.tg.happy = w.amp > 0.38 ? 1 : 0;
            if (e - NOW < 2.4) w.ampT = 0.24;
            yield;
          }
          const give = NOW + 2.6;
          while (!(w.th > w.amp * 0.55 && Math.cos(w.ph) > 0) && NOW < give){ ride(); yield; }
          st.seat[i] = null; a.slot = 'front'; a.tg = { air: 1, happy: 1 }; w.ampT = 0;
          const x1 = q.x, y1 = q.y, x2 = WX(E, PK.seatPos(i, 0)[0] + 124), y2 = E.y + 5, r1 = q.rot;
          yield* tween(0.48, k => { putAt(a, lerp(x1, x2, k), lerp(y1, y2, k * k) - Math.sin(k * PI) * 28 * s); q.rot = r1 * (1 - k); });
          unhold(a, y2); puff(q.x, q.y, 4); a.tg = { happy: 1, wag: 1 };
          yield* wait(0.8);
        } finally { if (st.claim[i] === a) st.claim[i] = null; if (st.seat[i] === a) st.seat[i] = null; w.ampT = 0; unhold(a); }
      }

      // two of them, one at each end: up … and down … and up
      function* actSeesaw(a, E, side, ses){
        const G = PK.GEO.seesaw, s = E.s, q = a.q, idx = side < 0 ? 0 : 1;
        const seat = () => { const phi = E.st.phi, c = Math.cos(phi), sn = Math.sin(phi), sx = side * G.seat, sy = -9; return [WX(E, G.pivot[0] + sx * c - sy * sn), WY(E, G.pivot[1] + sx * sn + sy * c)]; };
        try {
          yield* goTo(a, WX(E, side * (G.arm + 30)), E.y + 5, { run: a.hurry });
          q.dir = -side * E.f; hold(a, E, 'mid'); a.tg = { air: 1 };
          const x0 = q.x, y0 = q.y;
          yield* tween(0.42, k => { const p = seat(); putAt(a, lerp(x0, p[0], k), lerp(y0, p[1], k) - Math.sin(k * PI) * 22 * s); });
          ses.seated[idx] = true; a.tg = { sit: 1 };
          if (ses.seated[0] && ses.seated[1] && !ses.rocking){ ses.rocking = true; ses.t0 = NOW; ses.until = NOW + rnd(8, 11); }
          const alone = NOW + (ses.n > 1 ? 9 : 3.5);
          for (;;){
            const p = seat(); putAt(a, p[0], p[1]); q.rot = E.st.phi * q.dir * E.f;
            const up = -side * E.st.phi / G.max;                 // +1 = my end is high in the air
            a.tg.happy = up > 0.4 ? 1 : 0; a.tg.wind = clamp01(up); a.tg.wag = 1;
            if (ses.over || (ses.rocking ? NOW > ses.until : NOW > alone)) break;
            yield;
          }
          ses.over = true; ses.rocking = false; ses.seated[idx] = false;
          a.tg = { air: 1 }; const x1 = q.x, y1 = q.y, x2 = WX(E, side * (G.arm + 44)), y2 = E.y + 5, r1 = q.rot;
          yield* tween(0.42, k => { putAt(a, lerp(x1, x2, k), lerp(y1, y2, k) - Math.sin(k * PI) * 20 * s); q.rot = r1 * (1 - k); });
          unhold(a, y2); a.tg = { happy: 1, wag: 1 }; yield* wait(0.7);
        } finally { ses.seated[idx] = false; ses.over = true; if (--ses.n <= 0 && E.busy === ses){ E.busy = null; E.st.ses = null; } unhold(a); }
      }

      // in at one end … and out at the other. A grown dachshund is so long
      // that his head comes out of the far end while his tail is still outside
      function* actTunnel(a, E){
        const G = PK.GEO.tunnel, s = E.s, q = a.q, H = G.half * s, st = E.st;
        E.busy = a;
        try {
          const side = q.x >= E.x ? 1 : -1, v = -side, inX = E.x + side * H, outX = E.x - side * H, y = E.y + 1;
          yield* goTo(a, inX + side * 80 * s, y, { run: a.hurry });
          hold(a, E, 'in'); q.dir = v; q.y = y; a.tg = { bow: 0.5, wag: 1 }; a.clip = { x: inX, side };
          const half = a.R.WIDTH * q.s * kOf(a), long = a.type === 'dog' && !a.kid;
          const xa = q.x, xb = long ? inX - v * half * 0.12 : inX + v * (half + 8);
          yield* tween(Math.abs(xb - xa) / (74 * q.s), k => walkAt(a, lerp(xa, xb, k), y));
          if (long){
            a.twin = { x: q.x, clip: { x: inX, side } };
            putAt(a, outX - v * half, y); a.clip = { x: outX, side: v };
            const xc = q.x, xd = outX + v * half * 0.14;
            st.bulges = [-side * G.half * 0.45, 0, side * G.half * 0.45];
            yield* tween(0.75, k => walkAt(a, lerp(xc, xd, smooth(k)), y));
            a.tg = { pant: 1, happy: 1, look: 0.35, wag: 1 }; talk(a);
            yield* wait(1.6);
            const tw = a.twin, xe = tw.x, xf = inX + v * (half + 10);
            yield* tween(0.5, k => { tw.x = lerp(xe, xf, k); st.bulges = [-side * G.half * lerp(0.45, 0.7, k), -side * G.half * 0.1]; });
            a.twin = null;
          } else {
            a.hidden = true;
            yield* tween(1.3, k => { st.bulges = [lerp(side, -side, k) * G.half]; st.wob = Math.sin(k * 38) * 1.5; });
            a.hidden = false; putAt(a, outX - v * (half + 8), y); a.clip = { x: outX, side: v };
          }
          st.bulges = null; st.wob = 0; a.tg = { tailUp: 1 };
          const xg = q.x, xh = outX + v * (half + 44 * s);
          yield* tween(Math.abs(xh - xg) / (84 * q.s), k => walkAt(a, lerp(xg, xh, k), y));
          a.clip = null; unhold(a, y + 3); a.tg = { happy: 1, wag: 1 };
          yield* wait(0.8);
        } finally { if (E.busy === a) E.busy = null; st.bulges = null; st.wob = 0; unhold(a); }
      }

      // into the sand, dig dig dig — and a find!
      function* actSandbox(a, E){
        const G = PK.GEO.sandbox, s = E.s, q = a.q;
        E.busy = a;
        try {
          const side = q.x >= E.x ? 1 : -1;
          yield* goTo(a, WX(E, side * (G.w + 36)), E.y + 4, { run: a.hurry });
          q.dir = -side * E.f; hold(a, E, 'front'); a.tg = { air: 1 };
          const x0 = q.x, y0 = q.y, x1 = WX(E, G.spot[0] + side * 34), y1 = WY(E, G.spot[1]);
          yield* tween(0.46, k => { putAt(a, lerp(x0, x1, k), lerp(y0, y1, k) - Math.sin(k * PI) * 36 * s); if (k > 0.55) a.slot = 'mid'; });
          a.slot = 'mid'; a.tg = {};
          yield* tween(0.4, k => walkAt(a, lerp(x1, WX(E, G.spot[0] + side * 8), k), y1));
          a.tg = { dig: 1, tailUp: 1, wag: a.type === 'dog' ? 1 : 0.5 };
          const e = NOW + rnd(3, 4.2); let n = 0;
          while (NOW < e){ if (NOW > n){ n = NOW + 0.055; dirt(a, T(pick(['#F3D790', '#EBCB80', '#FBE8B4']))); } yield; }
          q.carry = a.type === 'dog' ? 'bone' : 'ball'; q.carryCol = pick(BALL_COLS);
          a.tg = { happy: 1, wag: 1, look: 0.5, tailUp: 1 }; burst('star', q.x + q.dir * 34 * s, q.y - 46 * s, 7, 110, { g: 40, life: 0.9, c: '#FFE27A' });
          yield* wait(1.1);
          a.tg = { air: 1 }; a.slot = 'front'; q.dir = side * E.f;
          const x2 = q.x, y2 = q.y, x3 = WX(E, side * (G.w + 46)), y3 = E.y + 5;
          yield* tween(0.46, k => putAt(a, lerp(x2, x3, k), lerp(y2, y3, k) - Math.sin(k * PI) * 36 * s));
          unhold(a, y3); a.tg = { tailUp: 1, happy: 1 };
          const p = freeSpot(q.x, 300 * NS); yield* goTo(a, p[0], p[1], { k: 1.5 });
          a.tg = { lie: 1, wag: 1 }; yield* wait(1.8);
        } finally { if (E.busy === a) E.busy = null; q.carry = null; unhold(a); }
      }

      // a cat's castle: shelf to shelf, the pompom to bat, the bed on top
      function* hop(a, x1, y1, h, dur){
        const q = a.q, x0 = q.x, y0 = q.y; if (Math.abs(x1 - x0) > 2) q.dir = x1 > x0 ? 1 : -1;
        a.tg.bow = 0.55; yield* wait(0.2); a.tg.bow = 0; a.tg.air = 1;
        yield* tween(dur || 0.44, k => putAt(a, lerp(x0, x1, k), lerp(y0, y1, k) - Math.sin(k * PI) * h));
        a.tg.air = 0;
      }
      function* actCatTree(a, E, goal){
        const G = PK.GEO.catTree, s = E.s, q = a.q, st = E.st;
        const at = p => [WX(E, p[0]), WY(E, p[1])];
        E.busy = a;
        try {
          yield* goTo(a, WX(E, G.ground[0] + 30), E.y + 4, { run: a.hurry });
          hold(a, E, 'mid'); a.tg = {};
          const up = [at(G.A)]; if (goal !== 'toy') up.push(at(G.B)); if (goal === 'top') up.push(at(G.C));
          for (const p of up){ yield* hop(a, p[0], p[1], 26 * s); yield* wait(0.24); }
          if (goal === 'toy'){
            q.dir = E.f; a.tg = { sit: 0.9, tailUp: 0.4, wag: 1 };
            for (let i = 0; i < 5; i++){
              yield* wait(rnd(0.3, 0.65));
              let hit = false;
              yield* tween(0.4, k => { q.bat = k; if (k > 0.42 && !hit){ hit = true; st.toyV += 5.2; } });
              q.bat = 0;
            }
            a.tg = { sit: 1, look: 0.3, happy: 1 }; yield* wait(1);
          } else if (goal === 'perch'){
            q.dir = E.f; a.tg = { sit: 1 }; yield* wait(0.9);
            a.tg.groom = 1; yield* wait(rnd(2.6, 4)); a.tg.groom = 0; a.tg.look = 0.4; a.tg.wag = 0.6; yield* wait(rnd(1.5, 3));
          } else {
            st.bed = a; q.dir = E.f; a.tg = { lie: 1 }; yield* wait(0.8); a.tg.sleep = 1;
            E.busy = null;                                     // asleep up there: the shelves below are free again
            const e = NOW + (L.daylight < 0.3 ? rnd(22, 40) : rnd(8, 14)); let nz = 0;
            while (NOW < e){ if (NOW > nz){ nz = NOW + 1.5; zzz(a); } yield; }
            while (E.busy && E.busy !== a) yield;
            E.busy = a; a.tg = {}; yield* wait(0.7); st.bed = null;
          }
          a.tg = {};
          const down = up.slice(0, -1).reverse();
          for (const p of down){ yield* hop(a, p[0], p[1], 12 * s, 0.4); yield* wait(0.2); }
          yield* hop(a, WX(E, G.ground[0] + 44), E.y + 4, 12 * s, 0.42);
          unhold(a, E.y + 4); puff(q.x, q.y, 3); a.tg = { tailUp: 1 };
          yield* wait(0.4);
        } finally { if (E.busy === a) E.busy = null; if (st.bed === a) st.bed = null; q.bat = 0; unhold(a); }
      }

      // the goldfish on a spring: boing, boing
      function* actSpringer(a, E){
        const G = PK.GEO.springer, s = E.s, q = a.q, st = E.st;
        const seat = () => { const c = Math.cos(st.rock), sn = Math.sin(st.rock), dx = G.seat[0] - G.pivot[0], dy = G.seat[1] - G.pivot[1]; return [WX(E, G.pivot[0] + dx * c - dy * sn), WY(E, G.pivot[1] + dx * sn + dy * c)]; };
        E.busy = a;
        try {
          yield* goTo(a, WX(E, -70), E.y + 5, { run: a.hurry });
          q.dir = E.f; hold(a, E, 'mid'); a.tg = { air: 1 };
          const x0 = q.x, y0 = q.y;
          yield* tween(0.46, k => { const p = seat(); putAt(a, lerp(x0, p[0], k), lerp(y0, p[1], k) - Math.sin(k * PI) * 32 * s); });
          a.tg = { sit: 1, happy: 1, wag: 1 }; st.ampT = 0.3;
          const e = NOW + rnd(6, 8.5);
          while (NOW < e){ const p = seat(); putAt(a, p[0], p[1]); q.rot = st.rock * q.dir * E.f; a.tg.wind = clamp01(Math.abs(st.rock) * 2.6); if (e - NOW < 1.2) st.ampT = 0; yield; }
          st.ampT = 0; a.tg = { air: 1 };
          const x1 = q.x, y1 = q.y, x2 = WX(E, 100), y2 = E.y + 5, r1 = q.rot;
          yield* tween(0.46, k => { putAt(a, lerp(x1, x2, k), lerp(y1, y2, k * k) - Math.sin(k * PI) * 28 * s); q.rot = r1 * (1 - k); });
          unhold(a, y2); puff(q.x, q.y, 3); a.tg = { happy: 1, wag: 1 }; yield* wait(0.7);
        } finally { if (E.busy === a) E.busy = null; st.ampT = 0; unhold(a); }
      }

      // a run-up and a flying leap through the ring
      function* actHoop(a, E){
        const s = E.s, q = a.q;
        E.busy = a;
        try {
          let side = q.x >= E.x ? 1 : -1; const y = E.y + 2, n = Math.random() < 0.55 ? 2 : 1;
          yield* goTo(a, clamp(E.x + side * 215 * s, 20, DW - 20), y, { run: a.hurry });
          for (let i = 0; i < n; i++){
            a.tg = { tailUp: 1 };
            yield* goTo(a, E.x + side * 88 * s, y, { run: true });
            hold(a, E, 'mid'); a.tg = { air: 1, happy: 1 }; q.dir = -side;
            const x0 = q.x, x1 = E.x - side * 88 * s;
            yield* tween(0.56, k => { putAt(a, lerp(x0, x1, k), y - Math.sin(k * PI) * 54 * s); q.rot = -Math.cos(k * PI) * 0.3; });
            unhold(a, y); a.tg = { tailUp: 1, happy: 1 }; puff(q.x, q.y, 3);
            burst('star', E.x, WY(E, PK.GEO.hoop.c[1]), 6, 120, { g: 50, life: 0.8 });
            yield* goTo(a, clamp(E.x - side * 205 * s, 20, DW - 20), y, { run: true });
            side = -side; if (i < n - 1) yield* wait(0.4);
          }
          a.tg = { happy: 1, wag: 1, pant: a.type === 'dog' ? 1 : 0 }; yield* wait(1);
        } finally { if (E.busy === a) E.busy = null; unhold(a); }
      }

      // a drink for a dog, a paw in the water for a cat
      function* actFountain(a, E, side){
        const G = PK.GEO.fountain, s = E.s, q = a.q, st = E.st;
        st.at[side] = a;
        try {
          yield* goTo(a, WX(E, side * G.rx * 0.62), E.y + 24 * s, { run: a.hurry });
          q.dir = -side * E.f;
          const wx = WX(E, side * G.rx * 0.2), wy = E.y - 22 * s;
          if (a.type === 'dog'){
            a.tg = { look: -0.9, bow: 0.3, wag: 1 }; const e = NOW + rnd(2.4, 3.4); let n = 0;
            while (NOW < e){ a.talkUntil = NOW + 0.1; if (NOW > n){ n = NOW + 0.3; fx('spark', wx + rnd(-8, 8), wy, { vx: rnd(-30, 30), vy: rnd(-70, -30), g: 260, life: 0.5, c: '#DFF7FF' }); } yield; }
            a.tg = { happy: 1, pant: 1, wag: 1 }; yield* wait(1.1);
          } else {
            a.tg = { sit: 0.9, look: -0.3 };
            for (let i = 0; i < 3; i++){
              yield* wait(rnd(0.4, 0.7)); let hit = false;
              yield* tween(0.4, k => { q.bat = k; if (k > 0.45 && !hit){ hit = true; st.boost = 1; burst('spark', wx, wy, 7, 90, { arc: [-2.7, -0.4], g: 260, life: 0.6, c: '#DFF7FF' }); } });
              q.bat = 0;
            }
            a.tg = { sit: 1, groom: 1 }; yield* wait(1.6);
          }
          a.tg = {};
        } finally { if (st.at[side] === a) st.at[side] = null; q.bat = 0; }
      }

      // a cat on the bench, in the sun
      function* actBench(a, E){
        const G = PK.GEO.bench, s = E.s, q = a.q;
        E.busy = a;
        try {
          const side = q.x >= E.x ? 1 : -1;
          yield* goTo(a, WX(E, side * 26), E.y + 5, { run: a.hurry });
          hold(a, E, 'mid'); a.tg = {};
          yield* hop(a, WX(E, G.seat[0] + side * 8), WY(E, G.seat[1] - 4), 20 * s);
          q.dir = Math.random() < 0.5 ? 1 : -1;
          if (Math.random() < 0.5){ a.tg = { lie: 1 }; yield* wait(1); a.tg.sleep = 1; const e = NOW + rnd(5, 9); let nz = 0; while (NOW < e){ if (NOW > nz){ nz = NOW + 1.5; zzz(a); } yield; } a.tg = {}; yield* wait(0.6); }
          else { a.tg = { sit: 1, look: 0.3 }; yield* wait(1.2); a.tg.groom = 1; yield* wait(rnd(2.4, 3.6)); a.tg = { sit: 1, wag: 0.6 }; yield* wait(rnd(1, 2)); a.tg = {}; }
          yield* hop(a, WX(E, side * 34), E.y + 5, 10 * s, 0.4);
          unhold(a, E.y + 5); yield* wait(0.3);
        } finally { if (E.busy === a) E.busy = null; unhold(a); }
      }

      // supper at the kennel
      function* actKennel(a, E){
        const s = E.s, q = a.q;
        E.busy = a;
        try {
          yield* goTo(a, WX(E, 91 - 56), E.y + 7, { run: a.hurry });
          q.dir = E.f;
          if (L.daylight < 0.3){ yield* goTo(a, WX(E, 4), E.y + 9, {}); q.dir = E.f; yield* nap(a, rnd(16, 30)); }
          else {
            a.tg = { look: -0.9, wag: 1, bow: 0.2 }; const e = NOW + rnd(2.6, 3.6); let n = 0;
            while (NOW < e){ a.talkUntil = NOW + 0.1; if (NOW > n){ n = NOW + 0.35; fx('sand', WX(E, 91) + rnd(-8, 8) * s, E.y - 16 * s, { vx: rnd(-30, 30), vy: rnd(-80, -40), g: 300, life: 0.5, c: T('#B98556'), s: s }); } yield; }
            a.tg = { happy: 1, pant: 1, wag: 1, sit: 1 }; yield* wait(1.3); a.tg = {};
          }
        } finally { if (E.busy === a) E.busy = null; }
      }

      // ── balls: thrown onto the lawn, fetched by a dog, batted about by a cat
      function throwBall(x, y, from){
        if (BALLS.length >= 3){ const i = BALLS.findIndex(b => b.state === 'rest' && !b.owner); if (i < 0) return null; BALLS.splice(i, 1); }
        y = clamp(y, ZONE.y0 - 26, ZONE.y1 + 6); x = clamp(x, 40, DW - 40);
        const dir = from !== undefined ? (x >= from ? 1 : -1) : (Math.random() < 0.5 ? -1 : 1), k = depthS(y);
        const b = { x: x - dir * 190 * k, gy: y, h: 150 * k, vx: dir * 230 * k, vh: 70 * k, col: pick(BALL_COLS), state: 'fly', rot: 0, restAt: 0, owner: null, z: 0 };
        BALLS.push(b);
        const dogs = freeList(a => a.type === 'dog'), cats = freeList(a => a.type === 'cat');
        const a = nearestTo(dogs.length && (Math.random() < 0.8 || !cats.length) ? dogs : cats, x, y);
        if (a) begin(a, a.type === 'dog' ? actFetch(a, b) : actBatBall(a, b), 'fetch', true);
        return b;
      }
      function stepBalls(dt){
        for (let i = BALLS.length - 1; i >= 0; i--){
          const b = BALLS[i], k = depthS(b.gy);
          if (b.state === 'fly'){
            b.vh -= 640 * k * dt; b.h += b.vh * dt; b.x += b.vx * dt; b.rot += b.vx * dt * 0.06;
            if (b.h <= 0){ b.h = 0; if (Math.abs(b.vh) > 70 * k){ b.vh = -b.vh * 0.55; b.vx *= 0.72; } else { b.vh = 0; b.state = 'roll'; } }
          } else if (b.state === 'roll'){
            b.x += b.vx * dt; b.rot += b.vx * dt * 0.06; b.vx *= Math.max(0, 1 - 2.4 * dt);
            if (Math.abs(b.vx) < 6){ b.state = 'rest'; b.restAt = NOW; }
          } else if (b.state === 'rest' && !b.owner && NOW - b.restAt > 24){ BALLS.splice(i, 1); continue; }
          if (b.x < 24 || b.x > DW - 24){ b.vx = -b.vx * 0.6; b.x = clamp(b.x, 24, DW - 24); }
        }
      }
      function drawBall(g, b){
        const k = depthS(b.gy), r = 9.5 * k, y = b.gy - b.h - r;
        g.fillStyle = 'rgba(30,50,60,' + (0.2 * (1 - clamp01(b.h / (160 * k)) * 0.6) * (0.5 + 0.5 * L.daylight)) + ')';
        g.beginPath(); g.ellipse(b.x, b.gy + 1, r * 1.1, r * 0.3, 0, 0, TAU); g.fill();
        g.fillStyle = rg(g, b.x - r * 0.3, y - r * 0.35, r * 0.1, r * 1.1, [[0, '#FFFFFF'], [0.3, T(b.col)], [1, T(b.col)]]);
        g.beginPath(); g.arc(b.x, y, r, 0, TAU); g.fill();
        g.save(); g.translate(b.x, y); g.rotate(b.rot); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.6 * k;
        g.beginPath(); g.arc(-r * 0.9, 0, r, -0.72, 0.72); g.stroke(); g.beginPath(); g.arc(r * 0.9, 0, r, PI - 0.72, PI + 0.72); g.stroke(); g.restore();
      }
      const gone = b => BALLS.indexOf(b) < 0;
      function* runAt(a, b, reach){                             // after a ball that will not keep still
        const q = a.q, give = NOW + 9;
        for (;;){
          if (gone(b) || NOW > give) return false;
          const sd = b.x >= q.x ? 1 : -1, tx = b.x - sd * reach, dx = tx - q.x, dy = b.gy - q.y, d = Math.hypot(dx, dy * 2);
          if (d < 8 && b.h < 34 * q.s && b.state !== 'carried') return true;
          q.run = d > 50 * q.s;
          const k = Math.min(1, speedOf(a) * DT / Math.max(d, 0.001));
          if (Math.abs(b.x - q.x) > 4) q.dir = sd;
          moveBy(a, dx * k, dy * k); q.s = petS(a);
          yield;
        }
      }
      function* actFetch(a, b){
        const q = a.q; b.owner = a;
        try {
          a.tg = { tailUp: 1 };
          const got = yield* runAt(a, b, a.R.mouth(q)[0] * q.s * 0.85);
          q.run = false; if (!got) return;
          b.state = 'carried'; q.carry = 'ball'; q.carryCol = b.col; a.tg = { happy: 1, wag: 1, tailUp: 1 };
          yield* wait(0.35);
          const p = freeSpot(q.x, 320 * NS);
          yield* goTo(a, p[0], Math.max(p[1], ZONE.y1 - 30), { k: 1.6 });
          q.carry = null; b.state = 'fly'; b.x = q.x + q.dir * a.R.mouth(q)[0] * q.s; b.gy = q.y + 2; b.h = 22 * q.s; b.vh = 60; b.vx = q.dir * 50;
          a.tg = { bow: 1, wag: 1, happy: 1, tailUp: 1 }; talk(a);
          yield* wait(1.6);
        } finally { q.run = false; if (b.owner === a) b.owner = null; if (b.state === 'carried'){ b.state = 'rest'; b.restAt = NOW; b.x = q.x; b.gy = q.y; b.h = 0; } q.carry = null; }
      }
      function* actBatBall(a, b){
        const q = a.q; b.owner = a;
        try {
          for (let i = 0; i < 3; i++){
            a.tg = { tailUp: 1 };
            const got = yield* runAt(a, b, 26 * q.s);
            q.run = false; if (!got) return;
            a.tg = { bow: 0.4, wag: 1 }; yield* wait(rnd(0.25, 0.5));
            let hit = false;
            yield* tween(0.36, k => { q.bat = k; if (k > 0.45 && !hit && !gone(b)){ hit = true; b.state = 'fly'; b.vx = q.dir * rnd(150, 240) * q.s; b.vh = rnd(120, 200) * q.s; b.h = Math.max(b.h, 2); } });
            q.bat = 0; yield* wait(0.3);
          }
          a.tg = { sit: 1, look: 0.2, wag: 0.6 }; yield* wait(1.4);
        } finally { q.run = false; q.bat = 0; if (b.owner === a) b.owner = null; }
      }

      // ── two together: a chase round the lawn, a nose-to-nose hello
      function* chaseLead(a, ses){
        try {
          for (let i = 0; i < 3; i++){
            let p = freeSpot(); for (let j = 0; j < 6 && Math.abs(p[0] - a.q.x) < Math.min(360 * NS, DW * 0.3); j++) p = freeSpot();
            yield* goTo(a, p[0], p[1], { run: true }); if (i < 2) yield* wait(rnd(0.12, 0.35));
          }
          ses.done = true; a.q.dir = ses.tail.q.x >= a.q.x ? 1 : -1; a.tg = { bow: 1, wag: 1, happy: 1, tailUp: 1 };
          yield* wait(1.5);
        } finally { ses.done = true; }
      }
      function* chaseTail(a, ses){
        const q = a.q, B = ses.lead;
        try {
          a.tg = { tailUp: 1, happy: 1 };
          while (!ses.done && B.doing === 'chase'){
            const tx = B.q.x - B.q.dir * 92 * q.s, ty = B.q.y + 3, dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy * 2);
            if (d > 5){ q.run = d > 36; const k = Math.min(1, speedOf(a) * 0.98 * DT / d); if (Math.abs(dx) > 3) q.dir = dx > 0 ? 1 : -1; moveBy(a, dx * k, dy * k); q.s = petS(a); }
            yield;
          }
          q.run = false; q.dir = B.q.x >= q.x ? 1 : -1; a.tg = { bow: 1, wag: 1, happy: 1, tailUp: 1 }; talk(a);
          fx('heart', (q.x + B.q.x) / 2, Math.min(topOf(a), topOf(B)) - 6, { vy: -46, g: -6, life: 1.5, c: '#FF7FA8', s: 1.5 * clamp(q.s, 0.6, 1.2) });
          yield* wait(1.5);
        } finally { q.run = false; }
      }
      function* greet(a, ses, side){
        const q = a.q;
        yield* goTo(a, ses.x + side * (a.R.WIDTH * q.s * kOf(a) + 5), ses.y + (side > 0 ? 2 : 0), { k: 1.2 });
        q.dir = -side; ses.n++;
        const give = NOW + 6; while (ses.n < 2 && NOW < give) yield;
        a.tg = { happy: 1, wag: 1, look: 0.15 };
        if (side < 0){ talk(a); for (let i = 0; i < 3; i++) fx('heart', ses.x + rnd(-10, 10), q.y - (70 + i * 6) * q.s, { vy: rnd(-56, -36), g: -6, life: 1.5, delay: i * 0.25, c: pick(['#FF7FA8', '#FFB8D4']), s: 1.2 * clamp(q.s, 0.6, 1.2) }); }
        yield* wait(2);
      }
      function social(kind){
        const fl = freeList(); if (fl.length < 2) return false;
        const a = pick(fl), b = nearestTo(fl.filter(x => x !== a), a.q.x, a.q.y);
        if (!b) return false;
        if (kind === 'chase' || (kind !== 'greet' && Math.random() < 0.6)){
          const ses = { lead: a, tail: b, done: false };
          begin(a, chaseLead(a, ses), 'chase'); begin(b, chaseTail(b, ses), 'chase');
        } else {
          const p = freeSpot((a.q.x + b.q.x) / 2, 60), ses = { x: p[0], y: p[1], n: 0 }, sa = a.q.x <= b.q.x ? -1 : 1;
          begin(a, greet(a, ses, sa), 'greet'); begin(b, greet(b, ses, -sa), 'greet');
        }
        return true;
      }

      // ── who is free, who is nearest; use(E): somebody comes over and plays on it
      function freeList(f){ return ACTORS.filter(a => a.doing === 'idle' && !a.trick && !a.held && (!f || f(a))); }
      function nearestTo(list, x, y){ let best = null, bd = 1e9; for (const a of list){ const d = Math.hypot(a.q.x - x, (a.q.y - y) * 2); if (d < bd){ bd = d; best = a; } } return best; }
      function use(E, who, hurry){
        if (!rigsReady || !PK || !E) return false;
        const k = E.kind, st = E.st, near = f => who || nearestTo(freeList(f), E.x, E.y);
        let a;
        if (k === 'slide' || k === 'tunnel' || k === 'sandbox' || k === 'hoop'){
          if (E.busy || !(a = near())) return false;
          return begin(a, (k === 'slide' ? actSlide : k === 'tunnel' ? actTunnel : k === 'sandbox' ? actSandbox : actHoop)(a, E), k, hurry);
        }
        if (k === 'springer'){
          if (E.busy || !(a = who || nearestTo(freeList(x => x.kid), E.x, E.y) || near(x => x.type === 'cat') || near())) return false;
          return begin(a, actSpringer(a, E), k, hurry);
        }
        if (k === 'catTree'){
          if (E.busy || !(a = who && who.type === 'cat' ? who : nearestTo(freeList(x => x.type === 'cat'), E.x, E.y))) return false;
          const goal = st.bed ? 'toy' : L.daylight < 0.3 ? 'top' : pick(['toy', 'toy', 'perch', 'top']);
          return begin(a, actCatTree(a, E, E.goal || goal), k, hurry);
        }
        if (k === 'swing'){
          const i = !st.claim[1] ? 1 : !st.claim[0] ? 0 : -1;
          if (i < 0 || !(a = near())) return false;
          return begin(a, actSwing(a, E, a.kid && !st.claim[0] ? 0 : i), k, hurry);
        }
        if (k === 'seesaw'){
          if (E.busy) return false;
          const fl = freeList(x => x !== who); a = who || nearestTo(fl, E.x, E.y); if (!a) return false;
          const b = nearestTo(fl.filter(x => x !== a), E.x, E.y);
          const ses = { seated: [false, false], rocking: false, over: false, n: b ? 2 : 1, t0: 0, until: 0 };
          const sa = b ? (a.q.x <= b.q.x ? -1 : 1) : (a.q.x <= E.x ? -1 : 1);
          E.busy = ses; st.ses = ses;
          begin(a, actSeesaw(a, E, sa, ses), k, hurry); if (b) begin(b, actSeesaw(b, E, -sa, ses), k, hurry);
          return true;
        }
        if (k === 'fountain'){
          if (!(a = near())) return false;
          let side = a.q.x >= E.x ? 1 : -1; if (st.at[side]) side = -side; if (st.at[side]) return false;
          return begin(a, actFountain(a, E, side), k, hurry);
        }
        if (k === 'bench'){ if (E.busy || !(a = who && who.type === 'cat' ? who : nearestTo(freeList(x => x.type === 'cat'), E.x, E.y))) return false; return begin(a, actBench(a, E), k, hurry); }
        if (k === 'kennel'){ if (E.busy || !(a = who && who.type === 'dog' ? who : nearestTo(freeList(x => x.type === 'dog'), E.x, E.y))) return false; return begin(a, actKennel(a, E), k, hurry); }
        return false;
      }
      // a tap on a piece that is already in use gives it a push instead
      function nudge(E){
        const st = E.st;
        if (E.kind === 'swing') for (const w of st.sw) w.amp = Math.min(0.8, w.amp + 0.28);
        else if (E.kind === 'catTree') st.toyV += 6;
        else if (E.kind === 'fountain') st.boost = 1;
        else if (E.kind === 'springer') st.amp = Math.max(st.amp, 0.26);
        else if (E.kind === 'seesaw' && !st.ses) st.rest = -st.rest;
      }

      // ── the director: keeps the playground busy
      let nextDirectAt = 1, nextBallAt = 34, bootUntil = 12;
      function direct(){
        if (!autoCast || !rigsReady || NOW < nextDirectAt) return;
        const night = L.daylight < 0.3, boot = NOW < bootUntil;
        nextDirectAt = NOW + (boot ? rnd(0.8, 1.6) : night ? rnd(7, 13) : rnd(2.2, 4.6));
        const busy = ACTORS.filter(a => a.doing !== 'idle').length;
        if (busy >= Math.min(ACTORS.length - 1, night ? 2 : narrow ? 4 : 7)) return;
        if (!night && !boot && Math.random() < 0.16){ social(); return; }
        const opts = EQUIP.filter(E => PLAY[E.kind] && (!night || E.kind === 'catTree' || E.kind === 'kennel' || E.kind === 'bench' || Math.random() < 0.2));
        opts.sort((p, q) => p.st.last - q.st.last);                 // whatever has stood empty longest goes first
        const some = shuffle(opts.slice(0, 5));
        for (const E of some) if (use(E, null, false)){ E.st.last = NOW; return; }
      }
      function stepEquip(dt){
        for (const E of EQUIP){
          const st = E.st;
          if (E.kind === 'swing') for (const w of st.sw){ w.amp += (w.ampT - w.amp) * Math.min(1, dt * (w.ampT > w.amp ? 0.9 : 0.45)); w.ph += dt * 2.7; w.th = w.amp * Math.sin(w.ph); }
          else if (E.kind === 'catTree'){ st.toyV += (-24 * st.toyA - 1.5 * st.toyV) * dt; st.toyA = clamp(st.toyA + st.toyV * dt, -1.3, 1.3); }
          else if (E.kind === 'fountain') st.boost = Math.max(0, st.boost - dt * 0.45);
          else if (E.kind === 'springer'){ st.amp += (st.ampT - st.amp) * Math.min(1, dt * 2.2); st.ph += dt * 7.4; st.rock = st.amp * Math.sin(st.ph); }
          else if (E.kind === 'seesaw'){
            const ses = st.ses, M = PK ? PK.GEO.seesaw.max : 0.2;
            let target = st.rest;
            if (ses && ses.rocking) target = M * clamp(Math.sin((NOW - ses.t0) * 3.1) * 1.9, -1, 1);
            else if (ses && ses.seated[0] !== ses.seated[1]) target = ses.seated[1] ? M : -M;
            const was = st.phi; st.phi += (target - st.phi) * Math.min(1, dt * 9);
            if (Math.abs(st.phi) > M * 0.93){ st.rest = st.phi > 0 ? M : -M; if (Math.abs(was) <= M * 0.93 && ses) puff(E.x + (st.phi > 0 ? 1 : -1) * 150 * E.s * E.f, E.y, 2); }
          }
        }
      }

      // ── bunnies (the valley's rig): they sit, nibble, hop a few hops along — a
      //    tap and one stands up tall, binkies and hops away
      function stepBunny(a, t, dt){
        const q = a.q, R = a.R; q.lit = LIT;
        if (a.act){
          const p = (t - a.act.t0) / a.act.dur;
          if (p >= 1){ a.act = null; q.pose = 0; a.hops = 3; a.hopK = 0; a.x0 = q.x; if (Math.random() < 0.5) q.dir = -q.dir; }
          else q.pose = p;
          return;
        }
        if (a.hops > 0){
          a.hopK += dt / (R.HOP_SECONDS || 0.5);
          const k = Math.min(1, a.hopK), e = R.hopX ? R.hopX(k) : k;
          q.hop = k; q.x = a.x0 + q.dir * (R.HOP || 40) * q.s * e;
          if (k >= 1){ a.hops--; a.hopK = 0; a.x0 = q.x; q.hop = 0; if (a.hops <= 0) a.nextHopAt = t + rnd(2, 7); }
        } else {
          q.hop = 0; q.nibble = 0.5 + 0.5 * Math.sin(t * 0.4 + q.ph) > 0.8 ? 1 : 0;
          if (t > a.nextHopAt){
            if (q.x < a.lo) q.dir = 1; else if (q.x > a.hi) q.dir = -1; else if (Math.random() < 0.35) q.dir = -q.dir;
            a.hops = 1 + Math.floor(Math.random() * 4); a.hopK = 0; a.x0 = q.x;
          } else if (autoCast && t > a.nextActAt){ a.nextActAt = t + rnd(16, 40); bunnyPose(a); }
        }
      }
      function bunnyPose(a){
        if (a.act) return false;
        a.act = { t0: NOW, dur: a.R.ACT_SECONDS || 3 }; a.hops = 0; a.q.hop = 0;
        return true;
      }

      // ── butterflies over the lawn by day (a cat may stalk one), fireflies by night
      function addButterfly(x, gy, o){
        if (BFLY.length >= (narrow ? 6 : 10)) return null;
        const b = Object.assign({ hx: x, x, y: gy - 60, gy, h: rnd(34, 92), ph: rnd(0, TAU), c: Math.floor(rnd(0, 6)), s: rnd(0.8, 1.15), sp: rnd(9, 20) * (Math.random() < 0.5 ? -1 : 1), flee: -9, away: 0, gone: false }, o || {});
        BFLY.push(b); return b;
      }
      function drawButterflies(g, t, dt){
        const day = clamp01((L.daylight - 0.25) * 1.8);
        for (let i = BFLY.length - 1; i >= 0; i--){
          const b = BFLY[i];
          b.hx += b.sp * dt; if (b.hx < 30){ b.hx = 30; b.sp = Math.abs(b.sp); } else if (b.hx > DW - 30){ b.hx = DW - 30; b.sp = -Math.abs(b.sp); }
          if (b.away){ b.h += 70 * dt; if (t > b.away){ BFLY.splice(i, 1); continue; } }
          const fl = clamp01(1 - (t - b.flee) / 2.4);
          b.x = b.hx + Math.sin(t * 0.9 + b.ph) * 42 * NS;
          b.y = b.gy - (b.h + Math.sin(t * 1.3 + b.ph) * 22 + Math.sin(t * 3.1 + b.ph) * 7 + fl * 120) * clamp(NS + 0.2, 0.7, 1);
          if (day <= 0.03) continue;
          const flap = Math.abs(Math.sin(t * 9 + b.ph)), s = b.s * clamp(NS + 0.25, 0.75, 1), a = day * (b.away ? clamp01((b.away - t) / 1.2) : 1);
          g.save(); g.translate(b.x, b.y); g.rotate(Math.sin(t * 1.3 + b.ph) * 0.3); g.globalAlpha = a;
          for (const sd of [-1, 1]){
            g.save(); g.scale(sd * (0.25 + 0.75 * flap), 1);
            g.fillStyle = BOW[b.c]; g.beginPath(); g.ellipse(7 * s, -4 * s, 8 * s, 6.5 * s, -0.5, 0, TAU); g.fill();
            g.fillStyle = BOW[(b.c + 2) % 6]; g.beginPath(); g.ellipse(6 * s, 4 * s, 5.5 * s, 4.6 * s, 0.5, 0, TAU); g.fill();
            g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(8 * s, -4.4 * s, 2 * s, 0, TAU); g.fill();
            g.restore();
          }
          g.fillStyle = '#5A3A4A'; g.beginPath(); g.ellipse(0, 0, 1.5 * s, 6 * s, 0, 0, TAU); g.fill();
          g.restore(); g.globalAlpha = 1;
        }
      }
      const AIR = []; { const r = makeRng(5); for (let i = 0; i < 26; i++) AIR.push({ u: r(), v: r(), ph: r() * TAU, f: 0.4 + r() * 0.9, b: 1 + r() * 2.2 }); }
      function drawFireflies(g, t){
        const night = clamp01(1 - L.daylight * 2.4); if (night <= 0.03) return;
        const n = narrow ? 12 : 24;
        for (let i = 0; i < n; i++){
          const f = AIR[i], x = f.u * DW + Math.sin(t * f.f * 0.5 + f.ph) * 70, y = 640 + f.v * 230 + Math.sin(t * f.f * 0.8 + f.ph * 2) * 30, a = night * Math.max(0, Math.sin(t * f.b + f.ph));
          glow(g, i % 3 ? 'green' : 'warm', x, y, 13, a * 0.9); if (a > 0.1){ g.globalAlpha = a; g.fillStyle = '#FFFFE0'; g.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); g.globalAlpha = 1; }
        }
      }

      // ── everybody on the stage
      function recast(){
        for (const a of ACTORS) dropCo(a);
        ACTORS.length = 0; BUNNIES.length = 0; BALLS.length = 0; FX.length = 0; SAY.length = 0; BFLY.length = 0; BIRDS.length = 0;
        for (const E of EQUIP) initEq(E);
        nextDirectAt = NOW + 0.8; bootUntil = NOW + 12; nextBallAt = NOW + rnd(26, 40);
        if (!rigsReady) return;
        const C = window.PetCatRig, D = window.PetDogRig, B = window.BunnyRig;
        const cc = shuffle(C.COATS.slice()), dc = shuffle(D.COATS.slice()), nc = narrow ? 3 : 5, nd = narrow ? 2 : 4;
        const add = (type, coat, kid) => { const p = freeSpot(); const a = makePet(type, coat, p[0], p[1], kid); ACTORS.push(a); return a; };
        for (let i = 0; i < nc; i++) add('cat', cc[i % cc.length], false);
        for (let i = 0; i < nd; i++) add('dog', dc[i % dc.length], false);
        add('cat', cc[nc % cc.length], true); add('dog', dc[nd % dc.length], true);
        if (B){
          const n = narrow ? 2 : 3, bc = B.COATS || ['snow'];
          for (let i = 0; i < n; i++){
            const front = i < 2, y = front ? 884 + LIFT + Math.random() * 10 : 700 + Math.random() * 26;
            const s = (front ? 56 : 50) / (B.HEIGHT || 68) * (front ? clamp(DW / 1000, 0.7, 1) : depthS(y) / 0.8) * rnd(0.92, 1.08);
            BUNNIES.push({ type: 'bunny', role: 'bunny', R: B, front, act: null, yOff: 0, hops: 0, hopK: 0, x0: 0, nextHopAt: NOW + rnd(1, 5), nextActAt: NOW + rnd(10, 30), z: 0,
                           lo: front ? 60 : DW * 0.56, hi: front ? DW - 60 : DW * 0.93, kid: false, id: ++ACTOR_ID,
                           q: { x: front ? DW * (i + 0.3 + Math.random() * 0.4) / 2 : DW * rnd(0.62, 0.88), y, s, dir: Math.random() < 0.5 ? 1 : -1, ph: Math.random() * TAU,
                                lit: LIT, coat: bc[(i * 2 + Math.floor(Math.random() * 2)) % bc.length], hop: 0, pose: 0, nibble: 0 } });
          }
        }
        for (let i = 0, n = narrow ? 3 : 5; i < n; i++) addButterfly(rnd(60, DW - 60), rnd(ZONE.y0 - 30, ZONE.y1 + 20));
      }
      function stepCast(t, dt){
        if (!rigsReady) return;
        direct();
        if (autoCast && t > nextBallAt){ nextBallAt = t + rnd(36, 70); if (L.daylight > 0.4 && !BALLS.length) throwBall(rnd(ZONE.x0 + 80, ZONE.x1 - 80), rnd(ZONE.y0 + 20, ZONE.y1)); }
        stepEquip(dt); stepBalls(dt);
        for (const a of ACTORS){
          a.moving = false;
          try {
            if (a.trick){ if (a.trick.next().done){ a.trick = null; a.trickName = null; resetPose(a); } }
            else { if (!a.co){ a.co = life(a); a.doing = 'idle'; } if (a.co.next().done){ a.co = null; a.doing = 'idle'; a.hurry = false; resetPose(a); } }
          } catch (e){ if (!coErr){ coErr = true; console.error('petpark actor error', e); } dropCo(a); }
          const q = a.q, tg = a.tg, k = Math.min(1, dt * 7);
          for (let i = 0; i < EASE.length; i++){ const key = EASE[i]; q[key] += ((tg[key] || 0) - q[key]) * (key === 'air' ? Math.min(1, dt * 12) : k); }
          q.tailUp += ((tg.tailUp === undefined ? (a.type === 'cat' ? 0.75 : 0.55) : tg.tailUp) - q.tailUp) * k;
          q.go += ((a.moving ? 1 : 0) - q.go) * Math.min(1, dt * 8);
          q.talk = t < a.talkUntil ? 0.55 + 0.45 * Math.sin(t * 17) : Math.max(0, q.talk - dt * 6);
          q.lit = LIT;
        }
        for (const b of BUNNIES) stepBunny(b, t, dt);
        perf.cast = ACTORS.length + BUNNIES.length;
      }
      function drawPet(g, a){
        const q = a.q, y = q.y; q.y = y + a.yOff;
        if (a.clip){ g.save(); g.beginPath(); if (a.clip.side > 0) g.rect(a.clip.x, -200, 6000, 1400); else g.rect(a.clip.x - 6000, -200, 6000, 1400); g.clip(); a.R.draw(g, q, NOW); g.restore(); }
        else a.R.draw(g, q, NOW);
        q.y = y;
      }
      function shadow(g, a){
        const q = a.q, w = a.R.WIDTH * q.s * kOf(a) * (a.type === 'bunny' ? 0.9 : 0.86), lift = clamp01(-a.yOff / (90 * q.s));
        g.fillStyle = 'rgba(24,46,60,' + (0.2 * (1 - lift * 0.55) * (0.5 + 0.5 * L.daylight)) + ')';
        g.beginPath(); g.ellipse(q.x, q.y + 2 * q.s, w * (1 - lift * 0.35), Math.max(2, w * 0.15), 0, 0, TAU); g.fill();
      }
      // one piece of the playground, with whoever is on it
      const spr = (g, E, name) => { const sp = E.spr[name]; if (sp) g.drawImage(sp.cv, E.x + sp.x, E.y + sp.y, sp.w, sp.h); };
      const live = (g, E, fn) => { g.save(); g.translate(E.x, E.y); g.scale(E.s * E.f, E.s); fn(); g.restore(); };
      const riders = (g, E, slot) => { for (let i = 0; i < E.riders.length; i++){ const a = E.riders[i]; if (a.slot === slot && !a.hidden) drawPet(g, a); } };
      const DRAW = {
        catTree(g, E){ spr(g, E, 'catTree'); riders(g, E, 'mid'); if (E.st.bed) spr(g, E, 'catBed'); live(g, E, () => PK.paint.catToy(g, P, E.st.toyA)); },
        slide(g, E){ spr(g, E, 'slideBack'); riders(g, E, 'mid'); spr(g, E, 'slideLip'); riders(g, E, 'front'); },
        swing(g, E){
          spr(g, E, 'swingBack');
          for (let i = 0; i < 2; i++){
            const a = E.st.seat[i], th = E.st.sw[i].th;
            if (i === 0){ if (a) drawPet(g, a); live(g, E, () => PK.paint.swingSeat(g, P, 0, th, 1)); }
            else { live(g, E, () => PK.paint.swingSeat(g, P, 1, th, 0)); if (a) drawPet(g, a); }
          }
          spr(g, E, 'swingFront'); riders(g, E, 'front');
        },
        seesaw(g, E){ live(g, E, () => PK.paint.seesaw(g, P, E.st.phi)); riders(g, E, 'mid'); },
        sandbox(g, E){ spr(g, E, 'sandBack'); riders(g, E, 'mid'); spr(g, E, 'sandFront'); riders(g, E, 'front'); },
        tunnel(g, E){
          spr(g, E, 'tunnelMouths');
          for (const a of E.riders){
            if (a.slot !== 'in' || a.hidden) continue;
            if (a.twin){ const x = a.q.x, c = a.clip; a.q.x = a.twin.x; a.clip = a.twin.clip; drawPet(g, a); a.q.x = x; a.clip = c; }
            drawPet(g, a);
          }
          if (E.st.bulges) live(g, E, () => PK.paint.tunnel(g, P, E.st.bulges, E.st.wob)); else spr(g, E, 'tunnel');
        },
        springer(g, E){ if (Math.abs(E.st.rock) > 0.004) live(g, E, () => PK.paint.springer(g, P, E.st.rock)); else spr(g, E, 'springer'); riders(g, E, 'mid'); },
        hoop(g, E){ spr(g, E, 'hoopBack'); riders(g, E, 'mid'); spr(g, E, 'hoopFront'); },
        fountain(g, E){ spr(g, E, 'fountain'); live(g, E, () => PK.paint.fountainWater(g, P, NOW, E.st.boost)); },
        lamp(g, E){ spr(g, E, 'lamp'); },
        bench(g, E){ spr(g, E, 'bench'); riders(g, E, 'mid'); },
        kennel(g, E){ spr(g, E, 'kennel'); },
      };
      const ORDER = [], byZ = (p, q) => p.z - q.z;
      function drawWorld(g){
        let n = 0;
        if (PK) for (const E of EQUIP){ E.z = E.y + E.zb; ORDER[n++] = E; }
        if (rigsReady){
          for (const a of ACTORS) if (!a.held && !a.hidden){ a.z = a.q.y + a.id * 0.001; ORDER[n++] = a; }
          for (const b of BUNNIES) if (!b.front){ b.z = b.q.y; ORDER[n++] = b; }
          for (const b of BALLS) if (b.state !== 'carried'){ b.z = b.gy; ORDER[n++] = b; }
        }
        ORDER.length = n; ORDER.sort(byZ);
        for (let i = 0; i < n; i++){
          const o = ORDER[i];
          if (o.kind) DRAW[o.kind](g, o);
          else if (o.q){ shadow(g, o); drawPet(g, o); }
          else drawBall(g, o);
        }
      }
      // the lamps' light and the strings of little flags between them
      function drawLights(g, t){
        if (!PK) return;
        const lamps = EQUIP.filter(E => E.kind === 'lamp'), win = L.win;
        const tops = lamps.map(E => [E.x, E.y - 206 * E.s]);
        const pts = [[-10, tops.length ? tops[0][1] - 40 : 520]].concat(tops, [[DW + 10, tops.length ? tops[tops.length - 1][1] - 40 : 520]]);
        g.save();
        for (let i = 0; i < pts.length - 1; i++){
          const a = pts[i], b = pts[i + 1], sc = clamp(NS + 0.1, 0.62, 1);
          g.save(); g.translate(a[0], a[1]); g.scale(sc, sc);
          PK.paint.bunting(g, P, 0, 0, (b[0] - a[0]) / sc, (b[1] - a[1]) / sc, 16 + Math.abs(b[0] - a[0]) / sc * 0.035, t, i * 3, win);
          g.restore();
        }
        g.restore();
        if (win > 0.02) for (const E of lamps){
          const fl = 0.92 + 0.08 * Math.sin(t * 5 + E.x);
          glow(g, 'warm', E.x, E.y - 178 * E.s, 86 * E.s, 0.7 * win * fl);
          glow(g, 'warm', E.x, E.y + 6, 190 * E.s, 0.3 * win * fl, 0.2);
        }
        const K = EQ.kennel; if (K && win > 0.3) glow(g, 'gold', K.x, K.y - 24 * K.s, 60 * K.s, 0.35 * win);
      }
      function drawFront(g){ if (rigsReady) for (const b of BUNNIES) if (b.front) drawPet(g, b); }

      // ══════════════════════════════════════════════════════════════════════
      // THE FRAME
      // ══════════════════════════════════════════════════════════════════════
      const nextKeyFrom = v => { for (const K of KEYS) if (K.at > v + 0.01) return K.at; return KEYS[0].at + 1; };
      const nextHour = t => { todTween = { from: tod, to: nextKeyFrom(tod), t0: t, dur: 2.2 }; };
      let repaintMs = 0;
      function renderFrame(dt){
        DT = dt; NOW += dt; const t = NOW;
        if (todTween){
          const k = clamp01((t - todTween.t0) / todTween.dur);
          tod = lerp(todTween.from, todTween.to, smooth(k)) % 1;
          if (k >= 1) todTween = null;
        } else tod = (tod + dt / DAY_SEC * todSpeed) % 1;
        const r0 = performance.now();
        repaintIfNeeded();
        if (flushNext){ flushNext = false; flushJobs(); } else if (JOBS.length) JOBS.shift()();
        repaintMs = performance.now() - r0;
        stepCast(t, dt);

        const g = ctx;
        g.setTransform(DPR * S, 0, 0, DPR * S, DPR * OX, DPR * OY);
        g.globalAlpha = 1; g.imageSmoothingEnabled = true;
        g.drawImage(skyL.cv, 0, LIFT, DW, 620);
        drawStars(g, t); drawShoot(g, t);
        const sp = sunPos(tod);
        if (sp.up) glow(g, 'pink', sp.x, Math.max(sp.y, HZ - 90), 600, 0.26 * L.warm * L.sunA);
        drawSun(g, t); drawMoon(g, t);
        drawClouds(g, dt);
        drawBalloon(g, t, dt);
        drawBirds(g, t, dt);
        g.drawImage(farL.cv, 0, FAR_TOP, DW, farL.h);
        g.drawImage(groundL.cv, 0, GROUND_TOP, DW, groundL.h);
        drawWorld(g);
        drawLights(g, t);
        g.drawImage(frontL.cv, 0, FRONT_TOP + LIFT, DW, frontL.h);
        drawFlowers(g, t);
        drawFront(g);
        drawButterflies(g, t, dt);
        drawFireflies(g, t);
        drawFX(g, t, dt);
        drawBubbles(g);
        g.drawImage(vigL.cv, 0, LIFT, DW, DH);
        perf.drawn++;
      }
      // the frame loop, with the governor: a slow device drops to every other
      // frame (touch devices start there) and comes back only when it is calm
      let prevTs = 0, lastDrawTs = 0, lastGov = 0, calmSince = 0, errLogged = false;
      function frame(ts){
        if (stopped) return;
        rafId = requestAnimationFrame(frame);
        if (!warmTs) warmTs = ts;
        const warming = ts - warmTs < 1200;
        if (prevTs && !warming) perf.gapEma += ((ts - prevTs) - perf.gapEma) * 0.08;
        prevTs = ts; perf.frames++;
        if (warming){ perf.gapEma = 16.7; perf.costEma = 0; }
        if (perf.halfRate && ts - lastDrawTs < perf.gapEma * 1.5) return;
        const dt = Math.min(0.05, Math.max(0.001, (ts - (lastTs || ts - 16)) / 1000)) * pace;
        lastTs = ts; lastDrawTs = ts;
        const c0 = performance.now();
        if (healAt && c0 >= healAt){ try { heal(); } catch (e){ healAt = 0; } }
        try { renderFrame(dt); }
        catch (e){ if (!errLogged){ errLogged = true; console.error('petpark frame error', e); } }
        if (!warming) perf.costEma += ((performance.now() - c0 - repaintMs) - perf.costEma) * 0.08;
        if (ts - lastGov > 1500){
          lastGov = ts;
          const heavy = perf.costEma > 8 || perf.gapEma > 21, calm = perf.costEma <= 4.5 && perf.gapEma <= 19;
          if (heavy){ perf.halfRate = true; calmSince = 0; }
          else if (calm && perf.halfRate && !IS_TOUCH){ if (!calmSince) calmSince = ts; else if (ts - calmSince > 6000){ perf.halfRate = false; calmSince = 0; } }
          else calmSince = 0;
        }
      }

      // ══════════════════════════════════════════════════════════════════════
      // TAPS
      // ══════════════════════════════════════════════════════════════════════
      const TAPS = { pet: 0, bunny: 0, equip: 0, ball: 0, flower: 0, tree: 0, hour: 0, balloon: 0, sky: 0 };
      const treeTop = tr => ({ x: tr.x, y: tr.y - (tr.v === 3 ? 200 : 170) * tr.s, r: (tr.v === 3 ? 70 : 88) * tr.s });
      function petalFlurry(tr){
        const p = treeTop(tr), cols = tr.v === 1 ? ['#FFC1DC', '#FF9CC8', '#FFFFFF'] : ['#9CE072', '#6CCB62', '#C8F29A'];
        for (let i = 0; i < 20; i++) fx('petal', p.x + rnd(-p.r, p.r), p.y + rnd(-p.r, p.r) * 0.6, { vx: rnd(-30, 70), vy: rnd(10, 60), g: 26, life: rnd(2.2, 3.6), c: T(pick(cols)), s: rnd(0.8, 1.3), drag: 0.4 });
        if (L.daylight > 0.4) flock(p.x, p.y - p.r * 0.4, 3);
      }
      // the frontmost animal under a point: the front bunnies, then whoever is drawn last
      function hitCast(x, y){
        const hit = (a, pad) => { const q = a.q, K = kOf(a), w = a.R.WIDTH * q.s * K + pad, h = a.R.HEIGHT * q.s * K + pad; return Math.abs(x - q.x) < w && y > q.y + a.yOff - h && y < q.y + a.yOff + pad; };
        for (const b of BUNNIES) if (b.front && hit(b, 12)) return b;
        let best = null, bz = -1e9;
        for (const a of ACTORS){ if (a.hidden && !a.twin) continue; const z = a.held ? a.held.y + a.held.zb + 0.5 : a.q.y; if (z > bz && hit(a, 8)){ bz = z; best = a; } }
        for (const b of BUNNIES) if (!b.front && b.q.y > bz && hit(b, 12)){ bz = b.q.y; best = b; }
        return best;
      }
      function hitEquip(x, y){
        if (!PK) return null;
        let best = null;
        for (const E of EQUIP){
          const B = PK.GEO[E.kind].box;
          if (x > E.x + B[0] * E.s && x < E.x + B[2] * E.s && y > E.y + B[1] * E.s && y < E.y + B[3] * E.s && (!best || E.y + E.zb > best.y + best.zb)) best = E;
        }
        return best;
      }
      function tapActor(a){
        if (a.type === 'bunny'){ TAPS.bunny++; if (bunnyPose(a)) burst('heart', a.q.x, a.q.y - a.R.HEIGHT * a.q.s, 3, 60, { arc: [-2.4, -0.7], g: -10, life: 1.2, c: '#FF9CC8' }); return; }
        TAPS.pet++; startTrick(a);
      }
      function tapEquip(E, x, y){
        TAPS.equip++;
        burst('star', x, y, 6, 100, { g: 40, life: 0.8 });
        if (!use(E, null, true)) nudge(E); else E.st.last = NOW;
      }
      const FX_DO = {
        birds(){ return flock(); },
        balloon(){ return launchBalloon(); },
        puffBalloon(){ if (!BAL) return false; BAL.puff = NOW; return true; },
        star(x, y){ startShoot(NOW, x, y); },
        butterflies(x, y){ for (let i = 0; i < 3; i++) addButterfly((x === undefined ? DW / 2 : x) + rnd(-20, 20), (y === undefined ? 880 : y) + 30, { h: rnd(30, 60), away: NOW + rnd(7, 10), sp: rnd(14, 30) * (Math.random() < 0.5 ? -1 : 1) }); },
      };
      function onClick(e){
        if (stopped || !e.target || !e.target.closest || e.target.closest(UI_SEL)) return;
        const x = (e.clientX - OX) / S, y = (e.clientY - OY) / S, t = NOW;
        if (rigsReady){ const a = hitCast(x, y); if (a){ tapActor(a); return; } }
        if (BAL){ const by = BAL.y - BAL.rise; if (Math.abs(x - BAL.x) < 64 * BAL.s && y > by - 76 * BAL.s && y < by + 96 * BAL.s){ TAPS.balloon++; BAL.puff = t; say({ x: BAL.x, y: by - 70 * BAL.s, s: 1 }, 'מְיָאוּ!', 1.4); burst('heart', BAL.x, by, 5, 80, { arc: [-2.6, -0.5], g: -8, life: 1.4, c: '#FF8FB1' }); return; } }
        const sp = sunPos(tod), mp = moonPos(tod);
        if ((sp.up && L.sunA > 0.2 && Math.hypot(x - sp.x, y - sp.y) < L.sunR + 30) || (mp.up && L.moon > 0.3 && Math.hypot(x - mp.x, y - mp.y) < 70)){ TAPS.hour++; nextHour(t); return; }
        const E = hitEquip(x, y);
        if (E){ tapEquip(E, x, y); return; }
        if (y > 760 + LIFT){                                   // (a tall flower's head stands well above its foot)
          let best = null, bd = 46;
          for (const f of FLOWERS){ const d = Math.hypot(x - f.x, y - (f.y - 50 * f.s)); if (d < bd){ bd = d; best = f; } }
          if (best){ TAPS.flower++; best.kick = t; FX_DO.butterflies(best.x, best.y - 40 * best.s); burst('star', best.x, best.y - 60 * best.s, 5, 90, { g: 30, life: 0.9, s: 0.9 }); return; }
        }
        if (y > 664){ TAPS.ball++; if (rigsReady) throwBall(x, y); burst('star', x, y, 4, 70, { g: 30, life: 0.7, s: 0.8 }); return; }
        for (let i = TREES.length - 1; i >= 0; i--){ const p = treeTop(TREES[i]); if (Math.hypot(x - p.x, (y - p.y) * 0.9) < p.r){ TAPS.tree++; petalFlurry(TREES[i]); return; } }
        if (y < HZ){
          TAPS.sky++;
          if (L.daylight > 0.4){ flock(x < DW / 2 ? -60 : DW + 60, y, 5, x < DW / 2 ? 1 : -1); if (!BAL) launchBalloon(x < DW / 2 ? 1 : -1, y); }
          else startShoot(t, x, y);
          burst('star', x, y, 5, 70, { g: 20, life: 0.9, c: '#FFFFFF' });
        }
      }

      // ══════════════════════════════════════════════════════════════════════
      // HOOKS for the harness and the tests
      // ══════════════════════════════════════════════════════════════════════
      const XY = (x, y) => ({ x: OX + x * S, y: OY + y * S });
      const everyone = () => ACTORS.concat(BUNNIES);
      const info = a => {
        const q = a.q, K = kOf(a), pet = a.type !== 'bunny';
        return { type: a.type, role: a.role, coat: q.coat, kid: !!a.kid, x: q.x, y: q.y, s: q.s, dir: q.dir, go: q.go || 0, run: !!q.run, wt: q.wt || 0,
                 doing: pet ? (a.trick ? 'trick' : a.doing) : (a.act ? 'pose' : a.hops > 0 ? 'hop' : 'idle'), trick: a.trickName || null, held: a.held ? a.held.kind : null,
                 hidden: !!a.hidden, twin: !!a.twin, yOff: a.yOff, rot: q.rot || 0, spin: q.spin || 0, carry: q.carry || null, collar: q.collar || null,
                 sit: q.sit || 0, lie: q.lie || 0, bow: q.bow || 0, dig: q.dig || 0, air: q.air || 0, groom: q.groom || 0, bat: q.bat || 0, sleep: q.sleep || 0, happy: q.happy || 0,
                 talk: q.talk || 0, pant: q.pant || 0, wag: q.wag || 0, wind: q.wind || 0, hop: q.hop || 0, pose: q.pose || 0, front: !!a.front,
                 cx: OX + q.x * S, cy: OY + (q.y + a.yOff - a.R.HEIGHT * q.s * K * 0.5) * S };
      };
      const who = w => { const all = everyone(); return typeof w === 'number' ? all[w] : all.find(m => m.role === w || m.type === w); };
      const eqInfo = E => { const B = PK ? PK.GEO[E.kind].box : [-20, -40, 20, 0], c = XY(E.x + (B[0] + B[2]) / 2 * E.s, E.y + B[1] * E.s * 0.45);
        return { kind: E.kind, x: E.x, y: E.y, s: E.s, busy: !!E.busy || E.riders.length > 0, riders: E.riders.length, cx: c.x, cy: c.y,
                 box: [OX + (E.x + B[0] * E.s) * S, OY + (E.y + B[1] * E.s) * S, OX + (E.x + B[2] * E.s) * S, OY + (E.y + B[3] * E.s) * S],
                 phi: E.st.phi, th: E.st.sw ? E.st.sw.map(w => w.th) : undefined, amp: E.st.sw ? E.st.sw.map(w => w.amp) : E.st.amp, toy: E.st.toyA, boost: E.st.boost, bed: !!E.st.bed,
                 bulge: !!E.st.bulges, sprites: Object.keys(E.spr).length }; };
      const hook = {
        ready: () => rigsReady && !!PK,
        tod: () => tod,
        setTod(v){ tod = ((v % 1) + 1) % 1; todTween = null; lookKey = -1; flushNext = true; },
        setSpeed(v){ todSpeed = v; },
        pace(v){ if (v !== undefined) pace = clamp(+v || 1, 0, 8); return pace; },   // the scene's time scale (the tests hurry a game along)
        phase: () => L.name,
        look: () => L,
        time: () => NOW,
        heal(){ heal(); return perf.heals; },
        lift(v){ forceLift = v === undefined || v === null ? null : clamp(+v || 0, 0, 220); resize(); return LIFT; },   // force the phone lift (null = automatic)                 // what a lost canvas context triggers: every baked layer again
        taps: () => Object.assign({}, TAPS),
        fx: FX_DO,
        fxCount: () => FX.length, bubbles: () => SAY.length, birds: () => BIRDS.length, butterflies: () => BFLY.length, shooting: () => !!shoot,
        balloon: () => BAL ? Object.assign(XY(BAL.x, BAL.y - BAL.rise), { rise: BAL.rise, puffing: NOW - BAL.puff < 2.2 }) : null,
        kicks: () => FLOWERS.map(f => f.kick ? Math.max(0, 1 - (NOW - f.kick) / 0.9) : 0),
        everyone: () => everyone().map(info),
        pets: () => ACTORS.map(info),
        cats: () => ACTORS.filter(a => a.type === 'cat').map(info),
        dogs: () => ACTORS.filter(a => a.type === 'dog').map(info),
        bunnies: () => BUNNIES.map(info),
        equipment: () => EQUIP.map(eqInfo),
        kinds: () => EQUIP.map(E => E.kind),
        balls: () => BALLS.map(b => Object.assign({ state: b.state, h: b.h, owner: b.owner ? b.owner.role : null }, XY(b.x, b.gy - b.h))),
        auto(v){ autoCast = !!v; },                           // false: nobody is sent to play and nothing comes by on the schedule
        idle(){ for (const a of ACTORS) dropCo(a); BALLS.length = 0; },   // everybody drops what she is doing
        put(w, cx, cy, dir){ const a = who(w); if (!a) return false; if (a.type !== 'bunny') dropCo(a); a.q.x = (cx - OX) / S; a.q.y = (cy - OY) / S; if (dir) a.q.dir = dir; if (a.type !== 'bunny') a.q.s = petS(a); else a.x0 = a.q.x; return true; },
        // act(who, trick): who = an index into everyone() or 'cat' | 'dog' | 'kitten' | 'puppy' | 'bunny'; trick = jump | flip | love | roll | bow
        act(w, trick){ const a = who(w); return a ? startTrick(a, trick, true) : false; },
        // use(kind, who?, goal?): somebody (or that one) runs over and plays on it
        use(kind, w, goal){ const E = EQ[kind]; let a = w === undefined || w === null ? null : who(w); if (!E || (a && a.type === 'bunny')) return false; E.goal = goal; const ok = use(E, a, true); E.goal = null; if (ok) E.st.last = NOW; return ok; },
        social(kind){ return social(kind); },
        throwBall(cx, cy){ const b = cx === undefined ? throwBall(DW / 2, ZONE.y1 - 20) : throwBall((cx - OX) / S, (cy - OY) / S); return !!b; },
        hitAt(cx, cy){ const a = hitCast((cx - OX) / S, (cy - OY) / S); return a ? a.role : null; },
        equipAt(cx, cy){ const E = hitEquip((cx - OX) / S, (cy - OY) / S); return E ? E.kind : null; },
        equipXY(kind){ const E = EQ[kind]; if (!E || !PK) return null; const B = PK.GEO[kind].box; return XY(E.x + (B[0] + B[2]) / 2 * E.s, E.y + B[1] * E.s * 0.5); },
        sunXY: () => { const p = sunPos(tod); return Object.assign(XY(p.x, p.y), { up: p.up && L.sunA > 0.2 }); },
        moonXY: () => { const p = moonPos(tod); return Object.assign(XY(p.x, p.y), { up: p.up && L.moon > 0.3 }); },
        treeXY: i => { const p = treeTop(TREES[i || 0]); return XY(p.x, p.y); },
        flowerXY: i => { const f = FLOWERS[i || 0]; return XY(f.x, f.y - 50 * f.s); },
        skyXY: () => XY(DW * 0.5, 60 + LIFT),
        // a point of bare lawn, by the same rules as onClick: nobody there, no balloon, no toy, no flower head
        lawnXY(){
          const bare = (x, y) => !(rigsReady && hitCast(x, y)) && !hitEquip(x, y) && !(BAL && Math.abs(x - BAL.x) < 70 * BAL.s && y > BAL.y - BAL.rise - 80 * BAL.s && y < BAL.y - BAL.rise + 100 * BAL.s)
                                 && !(y > 760 + LIFT && FLOWERS.some(f => Math.hypot(x - f.x, y - (f.y - 50 * f.s)) < 48));
          for (let i = 0; i < 80; i++){ const x = rnd(ZONE.x0 + 30, ZONE.x1 - 30), y = rnd(690, 830); if (bare(x, y)) return XY(x, y); }
          for (let y = 680; y < 860; y += 8) for (let x = ZONE.x0 + 20; x < ZONE.x1 - 20; x += 16) if (bare(x, y)) return XY(x, y);
          return XY(DW / 2, 690);
        },
        layout: () => ({ DW, narrow, NS, S, OX, OY, lift: LIFT, zone: Object.assign({}, ZONE), trees: TREES.length, flowers: FLOWERS.length, bushes: BUSHES.length, equipment: EQUIP.length }),
        perf: () => ({ dpr: DPR, DW, S, halfRate: perf.halfRate, gapEma: perf.gapEma, costEma: perf.costEma, frames: perf.frames, drawn: perf.drawn,
                       repaints: perf.repaints, heals: perf.heals, cast: perf.cast, fx: perf.fx, jobs: JOBS.length }),
      };
      window.BACKGROUNDS.petpark._test = hook;
      window._pp = hook;

      resize();
      addEventListener('resize', resize);
      doc.addEventListener('click', onClick);
      rafId = requestAnimationFrame(frame);
      loadRigs(() => {
        if (stopped) return;
        PK = window.PetParkKit || null;
        rigsReady = !!(window.SavKit && window.PetCatRig && window.PetDogRig && PK);
        recast(); repaintIfNeeded(true);
      });

      return function cleanup(){
        stopped = true;
        cancelAnimationFrame(rafId);
        removeEventListener('resize', resize);
        doc.removeEventListener('click', onClick);
        for (const a of ACTORS) dropCo(a);
        ACTORS.length = 0; BUNNIES.length = 0; JOBS = [];
        doc.documentElement.style.removeProperty('--pp-night');
        if (window._pp === hook) delete window._pp;
        if (window.BACKGROUNDS.petpark._test === hook) delete window.BACKGROUNDS.petpark._test;
        stage.innerHTML = '';
      };
    },
  };
})();
