/* ── The Crystal Kingdom — the ❄️ world: an ice palace under the aurora (2026-12) ──
   Written from nothing for the frozen theme (aurora2.bg.js is its unloaded
   predecessor). Three canvases and one DOM layer, a responsive design space
   (900 high, 400–2400 wide), everything still baked once and RE-LIT by the hour:

     canvas A   the sky strip (with its own mirror for the lake) → stars and the
                Milky Way → moon / low sun with halo and sundogs → shooting stars
                → the AURORA (aurora/rigs/sky.js: one-pixel rays in a narrow strip,
                stretched into silk) and its reflection → the LIT LAYER (three
                mountain ranges, glacier, frozen fall, the far shore with the
                lodge and the firs, the ICE PALACE on its crag, the lake's ice
                with the land mirrored under it, the open channel, icebergs)
                → the palace's inner light, windows, lanterns, beacon → skate
                marks and frost ferns → far snow
     canvas M   the living cast, sorted by depth, then one veil of the hour's
                light over all of them, then their sparkles
     DOM layer  the snowman (characters/olaf/olaf.js, the pure-CSS rig, used as it is)
     canvas B   the foreground snow bank with its firs, the crystal tree,
                glitter, near snow, diamond dust, speech bubbles

   LIGHT. The painters in aurora/rigs/world.js draw every still thing three times:
   'base' (neutral light), 'mask' (where the key light falls) and 'glow' (what
   shines by itself). relight() multiplies the hour's ambient over the base and
   adds the tinted mask; two lit layers are kept — the look we are leaving and
   the one we are coming to — and cross-faded, so a whole polar day
   (DAY_SEC = 240 s: dusk → night → the aurora's height → alpenglow → pale
   morning → sunset) costs two blits a frame. The next look is prepared a step a
   frame, ahead of time.

   THE CAST lives in aurora/rigs/cast.js (the two sisters — ANNA and ELZA, the
   vector characters of anna/ and elza/, posed as sprites by aurora/rigs/people.js —
   the arctic animals of aurora/rigs/animals.js, their director); this file gives
   it the stage: the layout, the particles, the marks on the ice, the bubbles.

   DECEMBER. The firs, the crystal tree, the lodge and the palace are dressed for
   Christmas (the kit is IceWorld.xmas in aurora/rigs/world.js; fir() and crystalTree()
   of aurora/rigs/land.js take o.deco): stars, garlands, wreaths, glass balls, candy
   canes and presents are baked with the land; their lamps (meta.xmas of lodge()
   and palace(), the light spots of every fir) go into FAIRY / FAIRYFG and twinkle
   as additive sprites. A tap on the palace, the lodge or a fir turns them all up
   for a moment (lampsUp).

   With the game (see layout()): the card covers the middle of the window, so
   the sisters' lane is the FRONT of the lake. A wide window pushes the snow
   bank down to a thin lip (BDY) and the lake comes forward under the card's
   foot; with the number pad docked in the middle (a touch tablet) the lane
   splits into two zones, left and right of the pad; on a touch phone the pad
   takes the bottom of the screen, so there the whole world is LIFTED and
   everything happens between the card and the pad. The scene publishes
   --ice-day (0 night … 1 day) on <html> (the frozen skin does not need it: its
   card is dark glass at every hour). A lost canvas context re-bakes every layer.

   The snowman is DOM, not canvas: the engine mounts characters/olaf/olaf.js as it is on a
   layer between canvas M and canvas B and moves it only from outside (wrapper
   transforms through WAAPI + the rig's own walk class): set / hop / sway /
   hide / pop / flop, see olafApi.

   Docs: backgrounds/README.md. Registers window.BACKGROUNDS.aurora3 (skin
   'frozen', aids 'frozen'); init({stage}) returns a cleanup.
   Hooks: window._aurora3 = BACKGROUNDS.aurora3._test (ready, tod, setTod, pace,
   look, layout, act, state, cast, olaf, lamps, tap, tapCss, surge, beam, firework,
   chime, shoot, fern, snow, wind, perf, mem, heal … the list is in the README).  */
(function(){
  'use strict';
  const doc = document, PI = Math.PI, TAU = PI * 2;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const BASE = (function(){ const sc = doc.currentScript; return sc && sc.src ? sc.src.replace(/[^/]*$/, '') : 'backgrounds/aurora/'; })();
  const noop = function(){};
  const UI_SEL = '.wrap,button,input,select,textarea,#particles,.special-uni,#games-menu,#theme-menu,#fw-ov,#sad-ov,#report-ov,#settings-ov,#parent-ov';
  const RIG_FILES = [['IceWorld', 'rigs/world.js'], ['IceLand', 'rigs/land.js'], ['IceSky', 'rigs/sky.js'], ['AnnaArt', '../characters/anna/anna.art.js'], ['ElzaArt', '../characters/elza/elza.art.js'], ['IcePeople', 'rigs/people.js'], ['IceAnimals', 'rigs/animals.js'],
                     ['IceCast', 'rigs/cast.js'], ['OlafArt', '../characters/olaf/olaf.js']];
  function needScript(globalName, file, cb){
    if (window[globalName]){ cb(); return; }
    const ex = doc.querySelector('script[data-icerig="' + globalName + '"]');
    if (ex){ ex.addEventListener('load', cb); ex.addEventListener('error', cb); return; }
    const s = doc.createElement('script');
    s.src = BASE + file; s.setAttribute('data-icerig', globalName);
    s.onload = cb; s.onerror = cb;
    doc.head.appendChild(s);
  }
  function loadRigs(cb){ let left = RIG_FILES.length; RIG_FILES.forEach(f => needScript(f[0], f[1], () => { if (--left === 0) cb(); })); }
  function lg(g, x0, y0, x1, y1, st){ const gr = g.createLinearGradient(x0, y0, x1, y1); for (const s of st) gr.addColorStop(s[0], s[1]); return gr; }
  function rg(g, x, y, r0, r1, st){ const gr = g.createRadialGradient(x, y, r0, x, y, r1); for (const s of st) gr.addColorStop(s[0], s[1]); return gr; }
  function hexc(c){ const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  const rgb = c => 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')';
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  const DH = 900, DW0 = 1600, DAY_SEC = 240;
  const SHORE = 550, LAKE_END = 878, LAYH = 882, MASKH = 640, M0 = 380;
  const SAY = ['שלום!', 'איזה יופי!', 'בואי נחליק!', 'קסם של קרח!', 'כל הכבוד!', 'יש!', 'ברר… קר!', 'אני אוהבת שלג!', 'תראי את הזוהר!', 'יחד!'];

  window.BACKGROUNDS = window.BACKGROUNDS || {};
  window.BACKGROUNDS.aurora3 = {
    skin: 'frozen', aids: 'frozen',
    preload(){ loadRigs(noop); },
    init(opts){
      const stage = opts.stage, bootAt = performance.now();
      stage.innerHTML = ''; stage.style.overflow = 'hidden';
      const IS_TOUCH = !!(window.matchMedia && (matchMedia('(pointer:coarse)').matches || (matchMedia('(hover:none)').matches && navigator.maxTouchPoints > 0)));
      let stopped = false, rafId = 0, ready = false, bootMs = 0, bakeMs = 0;
      const CANV = [];                                             // every canvas we own (for mem())
      const reg = c => { CANV.push(c); return c; };
      function mkStage(){ const c = doc.createElement('canvas'); c.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none'; stage.appendChild(c); watch(c); return reg(c); }
      function layer(w, h){ const c = doc.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); reg(c); return { c, g: c.getContext('2d'), w: c.width, h: c.height }; }
      let healAsked = false;
      function askHeal(e){ if (e && e.type === 'contextlost'){ e.preventDefault(); return; } healAsked = true; }
      function watch(cv){ cv.addEventListener('contextlost', askHeal); cv.addEventListener('contextrestored', askHeal); }

      const cvA = mkStage(), cvM = mkStage();
      const olafLayer = doc.createElement('div');
      // direction:ltr — the game page is RTL, where an absolutely positioned box with auto offsets starts at the RIGHT edge
      olafLayer.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden;direction:ltr';
      stage.appendChild(olafLayer);
      const cvB = mkStage();
      const gA = cvA.getContext('2d'), gM = cvM.getContext('2d'), gB = cvB.getContext('2d');

      // ════════════════════════════════════════════════════════════════════
      // LAYOUT
      // ════════════════════════════════════════════════════════════════════
      let W = 0, H = 0, DPR = 1, S = 1, K = 1, DW = DW0, AXK = 1, OX = 0, LIFT = 0, FORM = 'wide';
      let LANE, PS, PAL, TREE, ZONES, CH, LODGE, FIRE, BERGS, FIRS, FGFIRS, RANGE_FAR, RANGE_MID, GLAC, FALL, MOONR = 44;
      const AX = x => x < 640 ? x * AXK : x >= 1000 ? DW - (DW0 - x) * AXK : DW / 2 + (x - 800) * AXK;
      const pickDPR = () => Math.max(0.75, Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6 / Math.max(1, innerWidth * innerHeight))));
      const depthK = y => clamp(lerp(LANE.k0, 1, (y - LANE.y0) / Math.max(1, LANE.y1 - LANE.y0)), 0.5, 1.03);
      function layout(){
        const IW = window.IceWorld;
        W = innerWidth; H = innerHeight; DPR = pickDPR(); S = H / DH; K = S * DPR;
        DW = clamp(Math.round(DH * W / H), 400, 2400); AXK = Math.min(1, DW / DW0); OX = (W - DW * S) / 2;
        FORM = DW < 560 ? 'phone' : DW < 1000 ? 'tall' : 'wide';
        // on a touch phone the pad covers the bottom: lift the world so the lake fills the gap under the card
        LIFT = IS_TOUCH && FORM === 'phone' ? 44 : 0;
        const pad = IS_TOUCH;
        if (FORM === 'wide'){
          PS = pad ? 1.12 : clamp(1.24 * DW / 1300, 1.0, 1.24); LANE = { y0: 778, y1: 846, k0: 0.84 }; BDY = 36;
          const s = clamp(DW / 1500, 0.74, 1.05); PAL = { s, x: DW - 158 * s - 6, base: 564 };
          TREE = { x: AX(150), y: 872, h: 236 };
          ZONES = pad ? [[60, DW / 2 - 215], [DW / 2 + 215, DW - 150]] : [[Math.min(290, DW * 0.22), DW - 290]];
        } else if (FORM === 'tall'){
          BDY = 0;
          PS = pad ? 0.95 : 1.05; LANE = pad ? { y0: 630, y1: 706, k0: 0.84 } : { y0: 730, y1: 806, k0: 0.84 };
          PAL = { s: 0.66, x: DW - 0.66 * 158 - 2, base: 604 };
          TREE = pad ? { x: 54, y: 716, h: 170 } : { x: 70, y: 838, h: 210 };
          ZONES = [[70, DW - 70]];
        } else {
          BDY = 0;
          PS = pad ? 0.66 : 0.8; LANE = { y0: 740, y1: 806, k0: 0.86 };
          if (pad){ const y1 = clamp((H - 176) / S + LIFT - 3, 700, 770); LANE = { y0: y1 - 34, y1, k0: 0.86 }; }   // the pad is 176 css px of the bottom: feet just above it
          PAL = { s: 0.44, x: DW - 78, base: 604 };
          TREE = pad ? { x: 30, y: 668, h: 110 } : { x: 44, y: 838, h: 170 };
          ZONES = [[44, DW - 44]];
        }
        PAL.ty = PAL.base - IW.CRAG * PAL.s;
        MOONR = 30 + 16 * AXK;
        const wk = clamp(DW / 1500, 0.6, 1.1), mk = (ax, y, wl, wr, p) => ({ x: AX(ax), y, wl: wl * wk, wr: wr * wk, p: p || 0.92 });
        RANGE_FAR = { peaks: [mk(-40, 330, 200, 210), mk(150, 268, 210, 200), mk(360, 304, 180, 200), mk(560, 246, 220, 210, 0.86), mk(760, 292, 200, 200), mk(940, 238, 210, 220, 0.86),
                              mk(1130, 286, 190, 200), mk(1320, 252, 220, 210), mk(1500, 300, 190, 200), mk(1660, 276, 200, 200)],
          top: 176, foot: SHORE - 2, seed: 11, rough: 30, far: 0.34, hazeH: 100, kd: 10, snowy: 0.2,
          pal: { snowL: [240, 246, 255], snowS: [146, 170, 228], rockL: [166, 172, 204], rockS: [104, 122, 176], haze: [200, 216, 246] } };
        RANGE_MID = { peaks: [mk(230, 122, 330, 300, 0.84), mk(470, 226, 220, 240), mk(20, 236, 220, 230), mk(800, 338, 240, 240, 1), mk(1150, 232, 270, 480, 0.9), mk(1640, 340, 200, 200)],
          top: 60, foot: SHORE, seed: 23, rough: 44, far: 0, hazeH: 90, kd: 13,
          pal: { snowL: [255, 255, 255], snowS: [122, 152, 224], rockL: [142, 146, 172], rockS: [56, 70, 120], haze: [214, 228, 248] } };
        GLAC = { pts: [[AX(400), 420], [0, 0], [0, 0], [AX(412), SHORE - 3]], w0: 10 * wk, w1: 190 * wk, seed: 7 };
        FALL = { x: AX(92), y: SHORE + 2, w: 64 * clamp(wk, 0.7, 1), h: 112, seed: 11 };
        const ls = clamp(AXK * 1.05, 0.55, 0.95); LODGE = { x: AX(222), y: SHORE + 2, s: ls }; FIRE = { x: LODGE.x + 92 * ls, y: SHORE + 6, s: ls };
        CH = { x0: Math.max(40, AX(380)), x1: FORM === 'wide' ? PAL.x - 300 * PAL.s - 30 : DW - 30, y0: 562, y1: 602 };
        const cw = CH.x1 - CH.x0, bk = clamp(cw / 620, 0.5, 1);
        BERGS = [{ x: CH.x0 + cw * 0.2, y: 588, w: 118 * bk, h: 74 * bk, seed: 3 }, { x: CH.x0 + cw * 0.55, y: 584, w: 160 * bk, h: 100 * bk, seed: 8 }, { x: CH.x0 + cw * 0.84, y: 590, w: 86 * bk, h: 54 * bk, seed: 5 }];
        // the firs of the far shore (round the lodge, a thin line along the shore, a few at the palace's foot) and of the foreground
        const r = IW.rngOf(515); FIRS = [];
        for (const d of [-150, -112, -84, 78, 112, 146, 184]) FIRS.push({ x: LODGE.x + d * ls, y: SHORE - 2 + r() * 6, h: (62 + r() * 52) * ls, lights: true });
        for (let i = 0; i < 10; i++) FIRS.push({ x: DW * (0.3 + 0.4 * r()), y: SHORE - 6 + r() * 4, h: 20 + r() * 20 });
        if (FORM === 'wide') for (const d of [0, 30, 62]) FIRS.push({ x: PAL.x - 258 * PAL.s - d, y: SHORE + r() * 5, h: 40 + r() * 34 });
        FIRS.sort((a, b) => a.y - b.y);
        FGFIRS = FORM === 'wide' ? [{ x: DW - 118, y: 912, h: 128 }, { x: DW - 36, y: 906, h: 196 }, { x: 4, y: 908, h: 150 }] : [];
      }

      // ════════════════════════════════════════════════════════════════════
      // THE BAKE — everything still, painted once
      // ════════════════════════════════════════════════════════════════════
      let NOISE_A = null, NOISE_B = null, STRIPS = [], SAMESKY = [], STARS = null, CLOUDS = {}, MOON = null, SUN = null, HALO = null, AUR = null, CORONA = null, SPR = null;
      let BASEL = null, MASKL = null, T1 = null, T2 = null, LIT = [], REFL = null, MARKS = null, PMETA = null, PGLOW = [], PWIN = [], PLIGHTS = null, LGLOW = null,
          BANK = null, TREEB = null, TREEG = null, TREETIPS = [], FAIRY = [], FAIRYFG = [], GLINTS = [], TWINK = [], LITK = {};
      const PBOX = { x: -330, y: -440, w: 600, h: 550 };
      let keepN = 0;
      const STRIP_H = 830;
      function strip(Kk){
        const c = reg(doc.createElement('canvas')); c.width = 4; c.height = 256; const g = c.getContext('2d'), f = SHORE / STRIP_H;
        const top = hexc(Kk.top), mid = hexc(Kk.mid), hor = hexc(Kk.hor), gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, Kk.top); gr.addColorStop(0.5 * f, Kk.mid); gr.addColorStop(0.93 * f, Kk.hor); gr.addColorStop(f, Kk.hor);
        gr.addColorStop(f + (1 - f) * 0.36, rgb(mixc(hor, mid, 0.72))); gr.addColorStop(1, rgb(mixc(mid, top, 0.6)));
        g.fillStyle = gr; g.fillRect(0, 0, 4, 256); return c;
      }
      function tintOf(src, col){ const L2 = layer(src.width, src.height); L2.g.drawImage(src, 0, 0); L2.g.globalCompositeOperation = 'source-in'; L2.g.fillStyle = col; L2.g.fillRect(0, 0, L2.w, L2.h); return L2.c; }
      function shore(g, role){
        const pts = [];
        for (let x = -20; x <= DW + 24; x += 24){ const u = x / DW; pts.push([x, SHORE - 14 - 8 * Math.sin(u * 11 + 1) - 6 * Math.sin(u * 23 + 2) - (u < 0.34 ? 24 * Math.sin(u / 0.34 * PI) : 0)]); }
        const poly = pts.concat([[DW + 24, SHORE + 5], [-20, SHORE + 5]]);
        g.beginPath(); g.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) g.lineTo(poly[i][0], poly[i][1]); g.closePath();
        g.fillStyle = role === 'base' ? lg(g, 0, SHORE - 44, 0, SHORE + 5, [[0, '#ffffff'], [0.6, '#e2eefb'], [1, '#b9d2ee']]) : lg(g, 0, SHORE - 44, 0, SHORE + 5, [[0, 'rgba(255,255,255,0.7)'], [1, 'rgba(255,255,255,0.16)']]);
        if (role !== 'glow') g.fill();
        if (role === 'base'){                                      // the lee side of each drift
          g.save(); g.clip(); g.fillStyle = 'rgba(96,128,190,0.2)';
          for (let i = 2; i < pts.length - 2; i++) if (pts[i][1] < pts[i - 1][1] && pts[i][1] <= pts[i + 1][1]){ g.beginPath(); g.ellipse(pts[i][0] + 30, pts[i][1] + 12, 34, 9, 0.2, 0, TAU); g.fill(); }
          g.restore();
        }
      }
      // the firs, dressed for December (aurora/rigs/land.js): the near ones richly, the far ones with a star and bulbs. `into` takes the lamps
      // that twinkle at night — every bulb round the lodge and near the eye, further off one a tier, on the smallest only the star.
      // A lamp: { x, y, c (which sprite, LAMP), ph, r, k (how low it dims) }; lampsOf() takes a painter's own (meta.xmas), a wave running along them
      const LAMP = ['gold', 'red', 'cyan', 'pink', 'green', 'dot', 'sparkY'];
      let lampsUp = -9;                                            // a tap on a fir, the lodge or the palace turns every lamp up for a moment (by day too)
      const lampK = lw => Math.min(1, lw + Math.max(0, 1 - (T - lampsUp) / 2.5) * 0.7);
      const lampsOf = (list, x, y, s, into) => (list || []).forEach((p, j) => into.push({ x: x + p.x * s, y: y + p.y * s, c: p.c, ph: -j * 0.8, r: p.r * s, k: 0.4 }));
      function firs(g, role, list, into){
        const IW = window.IceWorld, r = IW.rngOf(808), near = list === FGFIRS;
        for (const f of list){
          const few = !near && !f.lights && f.h < 40, sp = window.IceLand.fir(g, role, f.x, f.y, f.h, r, { deco: near ? 2 : 1, few });
          if (!into || f.lights === false) continue;
          sp.forEach((p, j) => {
            if (p.x < -8 || p.x > DW + 8 || p.y > DH + LIFT + 4 || (!p.star && (few || (!near && !f.lights && j % 2)))) return;
            into.push({ x: p.x, y: p.y, c: p.c === undefined ? into.length % 4 : p.c, ph: into.length * 1.7, r: p.star ? (near ? p.star * 0.37 : p.star * 0.3 + 0.5) : near ? clamp(f.h / 130, 1, 1.5) : 1, k: p.star ? 0.7 : 0.4 });
            if (p.star && near) into.push({ x: p.x, y: p.y, c: 6, ph: into.length * 2.3, r: p.star * 0.3, k: 0 });      // a near star glints too
          });
        }
      }
      function lodgeAt(g, role){ g.save(); g.translate(LODGE.x, LODGE.y); g.scale(LODGE.s, LODGE.s); const m = window.IceWorld.lodge(g, role); g.restore(); return m; }
      function palaceAt(g, role){ g.save(); g.translate(PAL.x, PAL.ty); g.scale(PAL.s, PAL.s); const m = window.IceWorld.palace(g, role); g.restore(); return m; }
      function bergsAt(g, role){ const IW = window.IceLand; for (const b of BERGS) IW.berg(g, role, b.x, b.y, b.w, b.h, b.seed); }
      // the lake: a sheet of ice you can half see through (the sky and the land are mirrored under it), frost, cracks, the open channel
      function lakeIce(g){
        const IW = window.IceWorld, r = IW.rngOf(321), y0 = SHORE, h = LAKE_END - SHORE;
        g.fillStyle = lg(g, 0, y0, 0, LAKE_END, [[0, 'rgba(206,232,252,0.58)'], [0.22, 'rgba(158,206,244,0.40)'], [0.7, 'rgba(120,180,236,0.40)'], [1, 'rgba(150,200,244,0.55)']]);
        g.fillRect(-10, y0, DW + 20, h);
        g.save(); g.globalAlpha = 0.5; g.fillStyle = g.createPattern(NOISE_B, 'repeat'); g.transform(1, 0, 0, 0.42, 0, y0); g.fillRect(-10, 0, DW + 20, h / 0.42); g.restore();
        g.lineCap = 'round';                                       // cracks: fine far away, long and bold near
        for (let i = 0; i < 34; i++){
          const v = r() * r(), y = y0 + 54 + (h - 60) * (1 - v), k = (y - y0) / h, x = r() * DW, len = (30 + r() * 120) * (0.4 + k), a = (r() - 0.5) * 0.5;
          const pts = IW.jag([x, y], [x + Math.cos(a) * len, y + Math.sin(a) * len * 0.3], r, len * 0.1, 3);
          g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let j = 1; j < pts.length; j++) g.lineTo(pts[j][0], pts[j][1]);
          g.strokeStyle = 'rgba(255,255,255,' + (0.22 + 0.3 * r()) + ')'; g.lineWidth = 0.5 + k * 1.1; g.stroke();
          if (r() < 0.5){ const m = pts[2 + (r() * 3 | 0)]; g.beginPath(); g.moveTo(m[0], m[1]); g.lineTo(m[0] + (r() - 0.5) * len * 0.5, m[1] + (0.1 + r() * 0.16) * len); g.stroke(); }
        }
        // drifts of blown snow lying on the ice
        for (let i = 0; i < 16; i++){ const y = y0 + 50 + r() * (h - 70), k = (y - y0) / h, x = r() * DW, w = (40 + r() * 90) * (0.5 + k); g.fillStyle = rg(g, x, y, 0, w, [[0, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]); g.save(); g.translate(x, y); g.scale(1, 0.16); g.beginPath(); g.arc(0, 0, w, 0, TAU); g.fillStyle = rg(g, 0, 0, 0, w, [[0, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]); g.fill(); g.restore(); }
        // the channel: open water, the ice broken along its edge
        const top = [], bot = [], n = 22;
        for (let i = 0; i <= n; i++){ const u = i / n, x = lerp(CH.x0, CH.x1, u), pin = Math.sin(u * PI); top.push([x, lerp((CH.y0 + CH.y1) / 2, CH.y0, Math.pow(pin, 0.4)) + (r() - 0.5) * 3]); bot.push([x, lerp((CH.y0 + CH.y1) / 2, CH.y1, Math.pow(pin, 0.4)) + (r() - 0.5) * 5]); }
        const path = () => { g.beginPath(); g.moveTo(top[0][0], top[0][1]); for (const p of top) g.lineTo(p[0], p[1]); for (let i = n; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1]); g.closePath(); };
        g.globalCompositeOperation = 'destination-out'; path(); g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over';
        path(); g.fillStyle = lg(g, 0, CH.y0, 0, CH.y1, [[0, 'rgba(8,34,74,0.30)'], [1, 'rgba(4,20,52,0.52)']]); g.fill();
        g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(bot[i][0], bot[i][1] + 1); for (let i = n; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1] - 3.4); g.closePath(); g.fillStyle = 'rgba(70,140,205,0.9)'; g.fill();   // the thickness of the near edge
        g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(bot[i][0], bot[i][1] + 1); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.4; g.stroke();
        g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(top[i][0], top[i][1]); g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 1; g.stroke();
        for (let i = 0; i < 6; i++) IW.floe(g, 'base', lerp(CH.x0, CH.x1, 0.08 + 0.84 * r()), lerp(CH.y0 + 8, CH.y1 - 5, r()), 16 + r() * 26, 40 + i);
        for (const b of BERGS){ g.save(); g.translate(0, b.y * 2); g.scale(1, -1); g.globalAlpha = 0.22; g.transform(1, 0, 0, 0.5, 0, b.y * 0.5); window.IceLand.berg(g, 'base', b.x, b.y, b.w, b.h, b.seed); g.restore(); }
        // a line of snow where the shore meets the ice, a soft shade under it
        g.fillStyle = lg(g, 0, y0, 0, y0 + 16, [[0, 'rgba(60,100,170,0.34)'], [1, 'rgba(60,100,170,0)']]); g.fillRect(-10, y0 + 3, DW + 20, 14);
      }
      // the foreground: a bank of snow across the bottom of the picture, firs at its ends, footprints
      const BANK0 = 688;                                           // the layer's top: above the star of the tallest near fir
      let BDY = 0;                                                 // a wide window has room: the lake comes further forward, the bank is a thin lip
      const bankY = x => BDY + (824 - 30 * Math.pow(Math.abs(2 * x / DW - 1), 2) + 7 * Math.sin(x * 0.011 + 1) + 4 * Math.sin(x * 0.027 + 2));
      function paintBank(g){
        const IW = window.IceWorld, r = IW.rngOf(99), bot = DH + LIFT + 4;
        g.beginPath(); g.moveTo(-20, bot); for (let x = -20; x <= DW + 20; x += 16) g.lineTo(x, bankY(x)); g.lineTo(DW + 20, bot); g.closePath();
        g.fillStyle = lg(g, 0, 794, 0, bot, [[0, '#ffffff'], [0.3, '#e6f0fb'], [1, '#a9c5e8']]); g.fill();
        g.save(); g.clip();
        for (let i = 0; i < 12; i++){ const x = r() * DW, y = bankY(x) + 14 + r() * 50, w = 70 + r() * 130; g.fillStyle = rg(g, x, y, 0, w, [[0, 'rgba(120,150,210,0.2)'], [1, 'rgba(120,150,210,0)']]); g.beginPath(); g.ellipse(x, y, w, w * 0.2, 0, 0, TAU); g.fill(); }
        g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3; g.beginPath(); for (let x = -20; x <= DW + 20; x += 16) g.lineTo(x, bankY(x) + 1.5); g.stroke();
        // footprints wandering off toward the lake
        for (let i = 0; i < 16; i++){ const u = i / 15, x = DW * (0.56 + 0.2 * u) + Math.sin(u * 5) * 16, y = bankY(x) + 62 - u * 52, s = 1.25 - u * 0.5; g.fillStyle = 'rgba(96,128,190,0.36)'; g.beginPath(); g.ellipse(x + (i % 2 ? 7 : -7) * s, y, 6.5 * s, 3 * s, -0.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(x + (i % 2 ? 7 : -7) * s + 1.5, y + 2 * s, 6 * s, 1.6 * s, -0.2, 0, TAU); g.fill(); }
        g.restore();
        firs(g, 'base', FGFIRS, FAIRYFG);
        if (FGFIRS.length && IW.xmas) IW.xmas.gifts(g, 'base', DW - 198, bankY(DW - 198) + 40, 1.1);   // presents in the snow beside them
        GLINTS = []; for (let i = 0; i < 22; i++){ const x = r() * DW; GLINTS.push({ x, y: bankY(x) + 4 + r() * 46, ph: r() * TAU, w: 0.7 + r() * 1.8, s: 5 + r() * 9 }); }
      }
      function bake(){
        const t0 = performance.now(), IW = window.IceWorld, IS = window.IceSky, IL = window.IceLand;
        CANV.length = keepN || 3;                                  // keep the stage canvases and the stock sprites, forget the old bakes
        if (!SPR){
          const dot = reg(IS.glowDot(48)), dotH = reg(IS.glowDot(48, 0.5));
          SPR = { dot, puff: dotH, spark: IS.spark(40), flake: IS.flake(40), flake2: IS.flake(28, false), beam: reg(IS.beam(96, 256)),
                  gold: tintOf(dot, '#ffd98a'), cyan: tintOf(dot, '#9fe8ff'), pink: tintOf(dot, '#ffb0dc'), green: tintOf(dot, '#aaffc8'), violet: tintOf(dot, '#cdb0ff'), red: tintOf(dot, '#ff8a7a'),
                  sparkG: IS.spark(40, 'rgba(160,255,210,0.9)'), sparkP: IS.spark(40, 'rgba(255,170,230,0.9)'), sparkC: IS.spark(40, 'rgba(150,225,255,0.9)'), sparkY: IS.spark(40, 'rgba(255,226,150,0.9)') };
          AUR = new IS.Aurora(200, 128); CORONA = reg(IS.corona(640, 330)); reg(AUR.canvas);
          NOISE_A = reg(IW.noiseTile(128, 5, 4, 0.55, v => (v - 0.3) * 1.6)); NOISE_B = reg(IW.noiseTile(256, 9, 5, 0.6, v => Math.pow(clamp01((v - 0.42) * 3.2), 1.4)));
          keepN = CANV.length;
        }
        layout();
        for (const c of [cvA, cvB]){ c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); }
        cvM.style.top = ((M0 - LIFT) * S).toFixed(1) + 'px'; cvM.style.height = ((DH + LIFT - M0) * S).toFixed(1) + 'px';
        cvM.width = Math.round(W * DPR); cvM.height = Math.round((DH + LIFT - M0) * K);
        // the sky
        STRIPS = IS.KEYS.map(strip); SAMESKY = IS.KEYS.map((k, i) => { const n = IS.KEYS[(i + 1) % IS.KEYS.length]; return k.top === n.top && k.mid === n.mid && k.hor === n.hor; });
        LITK = {}; for (const k of IS.KEYS) if (!LITK[k.lit]) LITK[k.lit] = k;
        STARS = reg(IS.stars(DW, SHORE, Math.min(K, 1.5), IW.noiseTile(128, 17, 4, 0.6, v => clamp01((v - 0.36) * 3))));
        { const cl = IS.clouds(DW, 330, Math.min(K, 1) * 0.5, NOISE_B); CLOUDS = {}; for (const k of IS.KEYS){ const key = k.cloud.slice(0, 3).join(','); if (!CLOUDS[key]) CLOUDS[key] = tintOf(cl, 'rgb(' + key + ')'); } }
        MOON = reg(IS.moon(MOONR, K)); SUN = reg(IS.sun(26, Math.min(K, 1))); HALO = reg(IS.halo(170, Math.min(K, 1) * 0.5));
        TWINK = []; { const r = IW.rngOf(4); for (let i = 0; i < 22; i++) TWINK.push({ x: r() * DW, y: r() * SHORE * 0.8, w: 0.8 + r() * 2.4, ph: r() * TAU, s: 5 + r() * 7 }); }
        // the land, three times: base, mask, (the glow lives in sprites)
        BASEL = layer(DW * K, LAYH * K); MASKL = layer(DW * K / 2, MASKH * K / 2); T1 = layer(MASKL.w, MASKL.h); T2 = layer(MASKL.w, MASKL.h);
        FAIRY = []; FAIRYFG = [];
        const REL_FAR = IL.relief(Object.assign({ w: DW, sc: Math.min(K, 1.25) * 0.5 }, RANGE_FAR)), REL_MID = IL.relief(Object.assign({ w: DW, sc: Math.min(K, 1.25) * 0.8 }, RANGE_MID));
        const groups = [
          (g, role) => { if (role !== 'glow') g.drawImage(REL_FAR[role], 0, RANGE_FAR.top, DW, RANGE_FAR.foot - RANGE_FAR.top); },
          (g, role) => { if (role !== 'glow') g.drawImage(REL_MID[role], 0, RANGE_MID.top, DW, RANGE_MID.foot - RANGE_MID.top); IL.glacier(g, role, GLAC); },
          (g, role) => { shore(g, role); IW.icefall(g, role, FALL); firs(g, role, FIRS, g === BASEL.g ? FAIRY : null); lodgeAt(g, role); },   // (the base is painted twice: only the first pass counts the lamps)
          (g, role) => { PMETA = palaceAt(g, role); },
          (g, role) => bergsAt(g, role),
        ];
        const bg = BASEL.g, mg = MASKL.g, k2 = K / 2;
        groups.forEach((fn, gi) => {
          bg.setTransform(K, 0, 0, K, 0, 0);
          if (gi === 4) lakeIce(bg);                               // the ice goes under the icebergs
          fn(bg, 'base');
          for (const T of [T1, T2]){ T.g.setTransform(1, 0, 0, 1, 0, 0); T.g.globalCompositeOperation = 'source-over'; T.g.clearRect(0, 0, T.w, T.h); T.g.setTransform(k2, 0, 0, k2, 0, 0); }
          fn(T1.g, 'base'); fn(T2.g, 'mask');
          mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalCompositeOperation = 'destination-out'; mg.drawImage(T1.c, 0, 0); mg.globalCompositeOperation = 'source-over'; mg.drawImage(T2.c, 0, 0);
        });
        bg.setTransform(1, 0, 0, 1, 0, 0);
        // the palace's own light: the crystal's glow in three colours (each with its bloom), two sets of lit windows, the lanterns
        const sK = PAL.s * K, pw = PBOX.w * sK, ph = PBOX.h * sK, pT = g => g.setTransform(sK, 0, 0, sK, -PBOX.x * sK, -PBOX.y * sK);
        const glowW = layer(pw, ph); pT(glowW.g); IW.palace(glowW.g, 'glow');
        const small = layer(pw / 7, ph / 7); small.g.drawImage(glowW.c, 0, 0, small.w, small.h);
        PGLOW = ['#7dffc0', '#7fd2ff', '#d39bff'].map(col => { const c = tintOf(glowW.c, col), b = tintOf(small.c, col), g = c.getContext('2d'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.imageSmoothingEnabled = true; g.drawImage(b, 0, 0, c.width, c.height); return c; });
        CANV.splice(CANV.indexOf(glowW.c), 1); CANV.splice(CANV.indexOf(small.c), 1);
        const wr = IW.rngOf(61);
        PWIN = [0, 1].map(k => { const L2 = layer(pw, ph), g = L2.g; pT(g);
          for (const w of PMETA.windows){ if (wr() > (w.low ? 0.7 : 0.46)) continue; const warm = wr() < (w.low ? 0.9 : 0.62);
            IW.lancet(g, w.x, w.y, w.w, w.h); g.fillStyle = warm ? (w.far ? '#f5c877' : '#ffdf96') : '#c9f4ff'; g.fill();
            g.globalCompositeOperation = 'lighter'; g.globalAlpha = w.far ? 0.3 : 0.5; const R = w.h * 1.5; g.drawImage(warm ? SPR.gold : SPR.cyan, w.x - R, w.y - w.h / 2 - R, R * 2, R * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
          return L2.c; });
        { const L2 = layer(pw, ph), g = L2.g; pT(g); g.globalCompositeOperation = 'lighter';
          for (const l of PMETA.lights){ const R = l.r * 7; g.globalAlpha = 0.85; g.drawImage(l.warm ? SPR.gold : SPR.cyan, l.x - R, l.y - R, R * 2, R * 2); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(l.x, l.y, l.r * 0.8, 0, TAU); g.fill(); }
          const G = PMETA.gate; g.globalAlpha = 0.34; g.drawImage(SPR.gold, G.x - 46, G.y - 70, 92, 92); g.globalAlpha = 1; PLIGHTS = L2.c; }
        lampsOf(PMETA.xmas, PAL.x, PAL.ty, PAL.s, FAIRY);          // the lamps of its December dress twinkle with the firs'
        // the lodge's windows
        { const s = LODGE.s * K, L2 = layer(260 * s, 190 * s), g = L2.g; g.setTransform(s, 0, 0, s, 130 * s, 150 * s); const m = IW.lodge(g, 'glow');
          g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffc56e'; g.fillRect(-130, -150, 260, 190); g.globalCompositeOperation = 'lighter';
          for (const w of m.windows){ g.globalAlpha = 0.6; g.drawImage(SPR.gold, w.x - 26, w.y - 26, 52, 52); } g.globalAlpha = 1; LGLOW = L2.c;
          lampsOf(m.xmas, LODGE.x, LODGE.y, LODGE.s, FAIRY); }      // the lamps along its gable and its garland
        // the two lit layers, the mirror, the marks on the ice
        LIT = [layer(BASEL.w, BASEL.h), layer(BASEL.w, BASEL.h)]; LIT[0].lit = LIT[1].lit = null; BUILD = null;
        REFL = layer(DW * K / 2, (LAKE_END - SHORE) * K / 2); MARKS = layer(DW * K / 2, (LAKE_END - SHORE) * K / 2); MARKS.used = false;
        // the foreground
        BANK = layer(DW * K, (DH + LIFT - BANK0 + 6) * K); BANK.g.setTransform(K, 0, 0, K, 0, -BANK0 * K); paintBank(BANK.g);
        const th = TREE.h, tw = th * 1.5, tK = K;
        TREEB = layer(tw * tK, (th * 1.2) * tK); TREEB.g.setTransform(tK, 0, 0, tK, tw / 2 * tK, th * 1.12 * tK); TREETIPS = IL.crystalTree(TREEB.g, 'base', th, { deco: 1 });
        if (th >= 150 && IW.xmas) IW.xmas.gifts(TREEB.g, 'base', th * 0.34, th * 0.03, th / 250, 3);      // presents under the crystal tree
        { const L2 = layer(TREEB.w, TREEB.h); L2.g.setTransform(tK, 0, 0, tK, tw / 2 * tK, th * 1.12 * tK); IL.crystalTree(L2.g, 'glow', th, { deco: 1 });
          const sm = layer(TREEB.w / 6, TREEB.h / 6); sm.g.drawImage(L2.c, 0, 0, sm.w, sm.h); L2.g.setTransform(1, 0, 0, 1, 0, 0); L2.g.globalCompositeOperation = 'lighter'; L2.g.drawImage(sm.c, 0, 0, L2.w, L2.h); L2.g.drawImage(sm.c, 0, 0, L2.w, L2.h); CANV.splice(CANV.indexOf(sm.c), 1);
          TREEG = [tintOf(L2.c, '#9fe8ff'), tintOf(L2.c, '#b8ffd8'), tintOf(L2.c, '#dcc0ff')]; CANV.splice(CANV.indexOf(L2.c), 1); }
        fitOlaf();
        if (CAST && CAST.layout) CAST.layout();
        tintKey = '';
        bakeMs = performance.now() - t0;
      }

      // ════════════════════════════════════════════════════════════════════
      // THE HOUR and the RE-LIGHTING
      // ════════════════════════════════════════════════════════════════════
      let tod = 0.215, dayPace = 1, speed = 1, T = 0, L = null, BUILD = null, tintKey = '', tintStyle = '', dayPub = -1;
      function* relight(Ly, Kk){
        const g = Ly.g, w = Ly.w, h = Ly.h; Ly.lit = null;
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'copy'; g.drawImage(BASEL.c, 0, 0);
        g.globalCompositeOperation = 'multiply'; g.fillStyle = rgb(Kk.amb); g.fillRect(0, 0, w, h);
        yield;
        const tg = T1.g; tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalAlpha = 1; tg.globalCompositeOperation = 'copy'; tg.drawImage(MASKL.c, 0, 0); tg.globalCompositeOperation = 'source-in';
        tg.fillStyle = Kk.kTop ? lg(tg, 0, 0, 0, T1.h, [[0, rgb(Kk.key)], [0.3, rgb(Kk.key)], [0.74, 'rgba(' + Kk.key.join(',') + ',0.12)'], [1, 'rgba(' + Kk.key.join(',') + ',0.05)']]) : rgb(Kk.key);
        tg.fillRect(0, 0, T1.w, T1.h); tg.globalCompositeOperation = 'source-over';
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = Kk.kA; g.imageSmoothingEnabled = true; g.drawImage(T1.c, 0, 0, T1.w, T1.h, 0, 0, w, MASKH * K);
        g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(BASEL.c, 0, 0);
        yield;
        // the land, upside down under the ice
        const r2 = REFL.g, span = (LAKE_END - SHORE) / 0.62;
        r2.setTransform(1, 0, 0, 1, 0, 0); r2.globalCompositeOperation = 'source-over'; r2.globalAlpha = 1; r2.clearRect(0, 0, REFL.w, REFL.h);
        r2.save(); r2.scale(1, -1); r2.drawImage(Ly.c, 0, (SHORE - span) * K, w, span * K, 0, -REFL.h, REFL.w, REFL.h); r2.restore();
        r2.globalCompositeOperation = 'destination-in'; r2.fillStyle = lg(r2, 0, 0, 0, REFL.h, [[0, 'rgba(0,0,0,0.66)'], [0.5, 'rgba(0,0,0,0.3)'], [1, 'rgba(0,0,0,0.06)']]); r2.fillRect(0, 0, REFL.w, REFL.h);
        g.globalCompositeOperation = 'destination-over'; g.drawImage(REFL.c, 0, 0, REFL.w, REFL.h, 0, SHORE * K, w, (LAKE_END - SHORE) * K);
        g.globalCompositeOperation = 'source-over'; Ly.lit = Kk.lit;
      }
      const litLayer = name => LIT[0].lit === name ? LIT[0] : LIT[1].lit === name ? LIT[1] : null;
      function relightNow(Ly, name){ const it = relight(Ly, LITK[name]); while (!it.next().done); }
      function lighting(){
        const IS = window.IceSky; L = IS.lookAt(tod);
        const a = L.A.lit, b = L.B.lit;
        let la = litLayer(a);
        if (!la){ if (BUILD && BUILD.name === a){ while (!BUILD.it.next().done); la = BUILD.ly; BUILD = null; } else { const free = LIT[0].lit === b && !(BUILD && BUILD.ly === LIT[0]) ? LIT[1] : LIT[0]; if (BUILD && BUILD.ly === free) BUILD = null; relightNow(free, a); la = free; } }
        // the look we are coming to — or, during a hold, the one after it — is prepared a step a frame
        const want = b !== a ? b : IS.KEYS[(L.j + 1) % IS.KEYS.length].lit;
        if (want !== a && !litLayer(want) && !(BUILD && BUILD.name === want)){ const ly = la === LIT[0] ? LIT[1] : LIT[0]; BUILD = { name: want, ly, it: relight(ly, LITK[want]) }; }
        else if (BUILD && BUILD.it.next().done) BUILD = null;
        L.la = la; L.lb = b !== a ? litLayer(b) : null;
        const tk = L.tint.map((v, i) => i < 3 ? Math.round(v / 4) * 4 : Math.round(v * 50) / 50).join(',');
        if (tk !== tintKey){ tintKey = tk; tintStyle = 'rgba(' + tk + ')'; }
        const d = Math.round(L.day * 20) / 20; if (d !== dayPub){ dayPub = d; doc.documentElement.style.setProperty('--ice-day', String(d)); }
      }

      // ════════════════════════════════════════════════════════════════════
      // PARTICLES, MARKS, BUBBLES — the stage's effects, used by the cast too
      // ════════════════════════════════════════════════════════════════════
      const PARTS = [], LATER = [], BUBBLES = [], SHOOT = [], FERNS = [], RIBBONS = [];
      let surge = null, beam = null, chime = null, gustUntil = 0, nextGust = 14, nextShoot = 6, intensity = 1, snowOn = true, windBase = 12, fxCount = 0;
      const after = (sec, fn) => LATER.push({ at: T + sec, fn });
      // layer: 0 = behind the cast (canvas A), 1 = with the cast (M), 2 = in front (B)
      function part(o){ if (PARTS.length > 420) PARTS.shift(); o.t0 = T; o.life = o.life || 1; o.vx = o.vx || 0; o.vy = o.vy || 0; o.g = o.g || 0; o.r = o.r || 6; o.a = o.a === undefined ? 1 : o.a; o.layer = o.layer === undefined ? 1 : o.layer; PARTS.push(o); fxCount++; return o; }
      const SPARKS = ['spark', 'sparkC', 'sparkG', 'sparkP', 'sparkY'];
      function burst(kind, x, y, n, o){
        o = o || {};
        for (let i = 0; i < n; i++){
          const a = o.arc ? lerp(o.arc[0], o.arc[1], Math.random()) : rnd(0, TAU), sp = rnd(o.v0 === undefined ? 20 : o.v0, o.v1 || 90);
          part({ x: x + rnd(-1, 1) * (o.spread || 4), y: y + rnd(-1, 1) * (o.spread || 4), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: o.g === undefined ? 60 : o.g, drag: o.drag || 1.2,
                 life: rnd(0.6, 1.3) * (o.life || 1), r: rnd(0.6, 1.2) * (o.r || 7), spr: kind === 'flake' ? (i % 3 ? 'flake' : 'flake2') : kind === 'puff' ? 'puff' : kind === 'spark' ? (o.col || pick(SPARKS)) : kind,
                 rot: rnd(0, TAU), vr: kind === 'flake' ? rnd(-3, 3) : 0, layer: o.layer, add: kind !== 'puff' && kind !== 'flake', tw: kind === 'spark' ? rnd(6, 14) : 0, grow: kind === 'puff' ? 1.6 : 0, a: o.a });
        }
      }
      function firework(x, y){
        const col = pick([['sparkC', 'cyan'], ['sparkP', 'pink'], ['sparkG', 'green'], ['sparkY', 'gold']]), top = y - rnd(120, 210), dur = 0.75;
        part({ x, y, vx: rnd(-12, 12), vy: (top - y) / dur, life: dur, r: 5, spr: 'dot', add: true, layer: 0, trail: col[1] });
        after(dur, () => { const cx = x, cy = top;
          for (let i = 0; i < 34; i++){ const a = i / 34 * TAU + rnd(-0.05, 0.05), sp = (i % 2 ? 1 : 0.58) * rnd(70, 84); part({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 26, drag: 1.5, life: rnd(1.3, 1.9), r: i % 2 ? 7 : 5, spr: i % 3 === 0 ? 'flake' : col[0], add: i % 3 !== 0, layer: 0, tw: 9, rot: rnd(0, TAU), vr: rnd(-2, 2) }); }
          part({ x: cx, y: cy, life: 0.5, r: 60, spr: col[1], add: true, layer: 0, a: 0.8 }); });
      }
      function mark(x0, y0, x1, y1, wd, a){
        const g = MARKS.g, k = K / 2; g.setTransform(k, 0, 0, k, 0, -SHORE * k); g.globalCompositeOperation = 'source-over';
        g.strokeStyle = 'rgba(255,255,255,' + (a || 0.5) + ')'; g.lineWidth = wd || 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); MARKS.used = true; MARKS.fadeAt = MARKS.fadeAt || T + 1;
      }
      // a frost fern growing over the ice from (x, y): six arms, each feathered, flattened by the lake's perspective
      function fern(x, y, size){
        const segs = [], R = window.IceWorld.rngOf((x * 7 + y * 13) | 0);
        for (let a = 0; a < 6; a++){
          const ang = a * TAU / 6 + R() * 0.2, n = 9;
          for (let i = 0; i < n; i++){
            const u0 = i / n, u1 = (i + 1) / n, px = Math.cos(ang), py = Math.sin(ang) * 0.36;
            segs.push([u0, x + px * size * u0, y + py * size * u0, x + px * size * u1, y + py * size * u1, 1.6 - u0]);
            if (i > 0) for (const sd of [-1, 1]){ const b = ang + sd * 1.0, bl = size * 0.36 * (1 - u0) + 3; segs.push([u1, x + px * size * u1, y + py * size * u1, x + px * size * u1 + Math.cos(b) * bl, y + py * size * u1 + Math.sin(b) * bl * 0.36, 0.9]); }
          }
        }
        segs.sort((p, q) => p[0] - q[0]); FERNS.push({ segs, i: 0, t0: T, dur: 1.8 });
        burst('spark', x, y - 4, 8, { v1: 50, g: -20, layer: 1, col: 'sparkC' });
      }
      function bubble(x, y, text){ if (BUBBLES.length > 2) BUBBLES.shift(); BUBBLES.push({ x, y, text, t0: T }); }
      function doSurge(){ surge = { t0: T }; }
      function doBeam(){ if (beam && T - beam.t0 < 2.4) return; beam = { t0: T }; after(0.35, doSurge); const b = beaconXY(); burst('spark', b.x, b.y, 16, { v1: 80, g: 10, layer: 0 }); }
      function doShoot(){ SHOOT.push({ x: rnd(0.1, 0.9) * DW, y: rnd(20, 200), vx: rnd(-420, -260) * (Math.random() < 0.5 ? 1 : -1), vy: rnd(90, 170), t0: T, life: rnd(0.7, 1.1) }); }
      const beaconXY = () => ({ x: PAL.x + PMETA.beacon.x * PAL.s, y: PAL.ty + PMETA.beacon.y * PAL.s });
      function doChime(){
        if (chime && T - chime.t0 < 1.2) return; chime = { t0: T };
        const tips = TREETIPS.slice().sort((a, b) => a.x - b.x);
        tips.forEach((p, i) => after(i * 0.045, () => { const x = TREE.x + p.x, y = TREE.y + p.y + p.len; part({ x, y, life: 0.7, r: 13, spr: pick(['cyan', 'violet', 'green']), add: true, layer: 2 }); if (i % 2 === 0) part({ x, y, vy: 46, vx: rnd(-8, 8), g: 30, life: 1.2, r: 5, spr: pick(SPARKS), add: true, layer: 2, tw: 10 }); }));
      }
      function stepFx(dt){
        while (LATER.length){ let hit = -1; for (let i = 0; i < LATER.length; i++) if (LATER[i].at <= T){ hit = i; break; } if (hit < 0) break; const it = LATER.splice(hit, 1)[0]; try { it.fn(); } catch (e){ console.error(e); } }
        for (let i = PARTS.length - 1; i >= 0; i--){
          const p = PARTS[i], age = T - p.t0; if (age > p.life){ PARTS.splice(i, 1); continue; }
          if (p.drag){ const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; }
          p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt;
          if (p.trail && Math.random() < 0.7) part({ x: p.x, y: p.y, vx: rnd(-8, 8), vy: rnd(4, 26), life: 0.5, r: 4, spr: p.trail, add: true, layer: p.layer });
        }
        for (let i = FERNS.length - 1; i >= 0; i--){ const f = FERNS[i], u = (T - f.t0) / f.dur; while (f.i < f.segs.length && f.segs[f.i][0] <= u){ const s = f.segs[f.i++]; mark(s[1], s[2], s[3], s[4], s[5], 0.75); } if (f.i >= f.segs.length) FERNS.splice(i, 1); }
        if (MARKS.used && T > MARKS.fadeAt){ MARKS.fadeAt = T + 1.2; const g = MARKS.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(0, 0, MARKS.w, MARKS.h); }
        if (T > nextGust){ gustUntil = T + rnd(3, 6); nextGust = T + rnd(18, 40); }
        if (L.stars > 0.5 && T > nextShoot){ doShoot(); nextShoot = T + rnd(5, 13); }
      }
      function drawParts(g, layerNo){
        for (let i = 0; i < PARTS.length; i++){
          const p = PARTS[i]; if (p.layer !== layerNo) continue;
          const u = (T - p.t0) / p.life; let a = p.a * (u < 0.12 ? u / 0.12 : 1 - smooth((u - 0.4) / 0.6)); if (p.tw) a *= 0.55 + 0.45 * Math.sin(T * p.tw + i);
          if (a <= 0.01) continue; const r = p.r * (1 + (p.grow || 0) * u), sp = SPR[p.spr] || SPR.dot;
          g.globalAlpha = a > 1 ? 1 : a; g.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
          if (p.rot){ const c = Math.cos(p.rot) * r / 20, s = Math.sin(p.rot) * r / 20; g.save(); g.transform(c, s, -s, c, p.x, p.y); g.drawImage(sp, -20, -20, 40, 40); g.restore(); }
          else g.drawImage(sp, p.x - r, p.y - r, r * 2, r * 2);
        }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      }
      // the snow in the air: far specks, middle flakes (canvas A), big soft ones close to the eye (canvas B)
      const SNOW = [];
      function seedSnow(){ SNOW.length = 0; const n = IS_TOUCH ? 0.7 : 1; for (let i = 0; i < 62 * n; i++) SNOW.push({ z: 0, x: Math.random(), y: Math.random(), v: rnd(16, 30), s: rnd(0.9, 1.7), ph: rnd(0, TAU) }); for (let i = 0; i < 34 * n; i++) SNOW.push({ z: 1, x: Math.random(), y: Math.random(), v: rnd(34, 60), s: rnd(2.2, 4.2), ph: rnd(0, TAU) }); for (let i = 0; i < 12 * n; i++) SNOW.push({ z: 2, x: Math.random(), y: Math.random(), v: rnd(80, 130), s: rnd(6, 12), ph: rnd(0, TAU) }); }
      function drawSnow(g, near, dt){
        if (!snowOn) return; const gust = smooth((gustUntil - T) / 1.5) * smooth((T - (gustUntil - 5)) / 1.2), wind = windBase + gust * 150, hgt = DH + LIFT;
        g.fillStyle = '#ffffff';
        for (let i = 0; i < SNOW.length; i++){
          const f = SNOW[i]; if ((f.z === 2) !== near) continue;
          f.y += f.v * dt / hgt; f.x += (wind * (0.4 + f.z * 0.5) + Math.sin(T * 0.9 + f.ph) * 9) * dt / DW;
          if (f.y > 1.02){ f.y = -0.02; f.x = Math.random(); } if (f.x > 1.03) f.x -= 1.06; else if (f.x < -0.03) f.x += 1.06;
          const x = f.x * DW, y = f.y * hgt;
          if (f.z === 0){ g.globalAlpha = 0.6; g.fillRect(x, y, f.s, f.s); }
          else { g.globalAlpha = f.z === 1 ? 0.8 : 0.5; g.drawImage(f.z === 1 ? SPR.puff : SPR.dot, x - f.s, y - f.s, f.s * 2, f.s * 2); }
        }
        g.globalAlpha = 1;
      }

      // ════════════════════════════════════════════════════════════════════
      // OLAF — characters/olaf/olaf.js exactly as it is: the same wrapper, the same walk
      // class and the same hop on the inner .fzo-a as aurora2 used; this scene
      // only says where he stands and how tall he is.
      // ════════════════════════════════════════════════════════════════════
      const OLAF = { x: 0, y: 0, h: 0, w: 0, el: null, act: null, sc: null, walking: false, hidden: false, busy: false, flop: null, last: '' };
      function buildOlaf(){
        if (!window.OlafArt || OLAF.el || stopped) return;
        if (!doc.getElementById('ice-olaf-css')){ const st = doc.createElement('style'); st.id = 'ice-olaf-css'; st.textContent = window.OlafArt.css; doc.head.appendChild(st); }
        const wrap = doc.createElement('div'); wrap.className = 'fz-olaf'; wrap.style.left = '0'; wrap.style.top = '0';
        wrap.innerHTML = '<div class="fz-shadow"></div><div class="fzo-a"><div class="fzo-sc">' + window.OlafArt.html + '</div></div>';
        olafLayer.appendChild(wrap); OLAF.el = wrap; OLAF.act = wrap.querySelector('.fzo-a'); OLAF.sc = wrap.querySelector('.fzo-sc'); fitOlaf();
      }
      function fitOlaf(){
        if (!LANE) return;
        OLAF.h = clamp(200 * PS * 0.6, 64, 164); OLAF.w = OLAF.h * 120 / 310;
        if (!OLAF.x){ OLAF.x = (ZONES[0][0] + ZONES[0][1]) / 2 + 80; } OLAF.y = LANE.y1 + (LIFT ? 1 : 8); OLAF.x = clamp(OLAF.x, 30, DW - 30);
        if (!OLAF.el) return;
        const k = OLAF.h * S / window.OlafArt.nativeH;
        OLAF.el.style.height = (OLAF.h * S).toFixed(1) + 'px'; OLAF.el.style.width = (OLAF.w * S).toFixed(1) + 'px'; OLAF.sc.style.transform = 'scale(' + k.toFixed(4) + ')'; OLAF.last = '';
      }
      function placeOlaf(){
        if (!OLAF.el) return;
        const s = 'translate(' + (OX + (OLAF.x - OLAF.w / 2) * S).toFixed(1) + 'px,' + ((OLAF.y - LIFT - OLAF.h) * S).toFixed(1) + 'px)' + (OLAF.walking ? 'w' : '') + (OLAF.hidden ? 'h' : '');
        if (s === OLAF.last) return; OLAF.last = s;
        OLAF.el.style.transform = s.replace(/[wh]+$/, ''); OLAF.el.classList.toggle('fzo-walk', OLAF.walking); OLAF.el.style.visibility = OLAF.hidden ? 'hidden' : '';
      }
      function olafAnim(frames, ms){ if (!OLAF.act || !OLAF.act.animate || OLAF.busy) return false; OLAF.busy = true; const a = OLAF.act.animate(frames, { duration: ms, easing: 'ease-out' }); a.onfinish = () => { OLAF.busy = false; }; setTimeout(() => { OLAF.busy = false; }, ms + 150); return true; }
      const olafApi = {
        get ready(){ return !!OLAF.el; }, get x(){ return OLAF.x; }, get y(){ return OLAF.y; }, get h(){ return OLAF.h; }, get w(){ return OLAF.w; }, get busy(){ return OLAF.busy; }, get hidden(){ return OLAF.hidden; }, get down(){ return OLAF.hidden || !!OLAF.flop; }, get walking(){ return OLAF.walking; },
        set(x, walking){ OLAF.x = x; OLAF.walking = !!walking; }, hide(on){ OLAF.hidden = !!on; },
        hop(){ olafAnim([{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-16px) rotate(-4deg)', offset: 0.35 }, { transform: 'translateY(0) rotate(2deg)', offset: 0.7 }, { transform: 'translateY(0) rotate(0)' }], 620);
               burst('flake', OLAF.x, OLAF.y - OLAF.h * 0.8, 12, { arc: [-PI, 0], v0: 30, v1: 110, g: 90, r: 6, layer: 2 }); },
        // he rises out of a heap of snow (the same inner box the hop uses, squashed flat and let go)
        pop(){ if (OLAF.flop){ const f = OLAF.flop; OLAF.flop = null; f.done = true; try { f.a.cancel(); } catch (e){} OLAF.busy = false; }
               OLAF.hidden = false; olafAnim([{ transform: 'scale(1.25,0.02)' }, { transform: 'scale(0.9,1.12)', offset: 0.55 }, { transform: 'scale(1.05,0.95)', offset: 0.78 }, { transform: 'scale(1,1)' }], 900);
               burst('flake', OLAF.x, OLAF.y - OLAF.h * 0.4, 16, { arc: [-PI, 0], v0: 40, v1: 140, g: 120, r: 7, layer: 2 }); burst('puff', OLAF.x, OLAF.y - 8, 8, { arc: [-PI, 0], v1: 50, g: 0, r: 16, layer: 2, a: 0.7 }); },
        // he drops into a heap of snow and is gone (the sisters then build him again)
        flop(){ if (OLAF.hidden || OLAF.flop) return; burst('puff', OLAF.x, OLAF.y - OLAF.h * 0.3, 10, { arc: [-PI, 0], v1: 70, g: 20, r: 18, layer: 2, a: 0.8 });
                if (!OLAF.act || !OLAF.act.animate){ OLAF.hidden = true; return; } OLAF.busy = true;
                const a = OLAF.act.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.1,0.86) rotate(3deg)', offset: 0.35 }, { transform: 'scale(1.35,0.03)' }], { duration: 560, easing: 'ease-in', fill: 'forwards' });
                const f = OLAF.flop = { a, done: false }, end = () => { if (f.done) return; f.done = true; if (OLAF.flop === f){ OLAF.flop = null; OLAF.hidden = true; OLAF.busy = false; } try { a.cancel(); } catch (e){} };
                a.onfinish = end; setTimeout(end, 760); },
        sway(){ olafAnim([{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg)', offset: 0.2 }, { transform: 'rotate(7deg)', offset: 0.5 }, { transform: 'rotate(-5deg)', offset: 0.75 }, { transform: 'rotate(0)' }], 1100); },
      };

      // ════════════════════════════════════════════════════════════════════
      // THE FRAME
      // ════════════════════════════════════════════════════════════════════
      let CAST = null, frameNo = 0;
      const env = {
        DH, SHORE, get DW(){ return DW; }, get S(){ return S; }, get form(){ return FORM; }, touch: IS_TOUCH, AX, depthK,
        get lane(){ return LANE; }, get ps(){ return PS; }, get zones(){ return ZONES; }, get pal(){ return PAL; }, get pmeta(){ return PMETA; }, get ch(){ return CH; }, get lodge(){ return LODGE; },
        get fire(){ return FIRE; }, get tree(){ return TREE; }, get bergs(){ return BERGS; }, get look(){ return L; }, get T(){ return T; }, get spr(){ return SPR; },
        rnd, pick, after, part, burst, firework, mark, fern, bubble, surge: doSurge, beam: doBeam, shoot: doShoot, chime: doChime, olaf: olafApi, say: () => pick(SAY),
        ribbon(x, y){ RIBBONS.push({ x, y, t0: T }); after(0.5, doSurge); },
      };
      function sunMoon(g){
        if (L.moon > 0.01){
          let m = tod > 0.9 ? tod - 1 : tod; const u = clamp01((m + 0.06) / 0.68), x = lerp(AX(80), AX(360), u), y = 318 - 208 * Math.sin(PI * (0.08 + 0.84 * u)), r = MOONR * 1.3;
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = L.moon * 0.3; g.drawImage(SPR.dot, x - r * 5, y - r * 5, r * 10, r * 10);
          g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, L.moon * 1.2); g.drawImage(MOON, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; L.moonXY = [x, y, MOONR];
        } else L.moonXY = null;
        if (L.sun > 0.01){
          const u = clamp01((tod - 0.62) / 0.36), x = lerp(AX(262), AX(352), u), y = 250 - 142 * Math.sin(PI * (0.1 + 0.8 * u));
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = L.sun; g.drawImage(SUN, x - 117, y - 117, 234, 234);
          g.globalAlpha = L.sun * clamp01(L.day * 1.4 - 0.4) * 0.5; g.drawImage(HALO, x - 272, y - 272, 544, 544);
          g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; L.sunXY = [x, y, 30];
        } else L.sunXY = null;
      }
      function drawA(dt){
        const g = gA, IS = window.IceSky, pw = cvA.width;
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        const sy = -LIFT * K, sh = STRIP_H * K;
        g.drawImage(STRIPS[L.i], 0, 0, 4, 256, 0, sy, pw, sh);
        if (L.u > 0.004 && !SAMESKY[L.i]){ g.globalAlpha = L.u; g.drawImage(STRIPS[L.j], 0, 0, 4, 256, 0, sy, pw, sh); g.globalAlpha = 1; }
        g.setTransform(K, 0, 0, K, OX * DPR, -LIFT * K);
        if (L.stars > 0.01){
          g.globalAlpha = L.stars; g.drawImage(STARS, 0, 0, DW, SHORE);
          for (let i = 0; i < TWINK.length; i++){ const s = TWINK[i], a = Math.sin(T * s.w + s.ph); if (a < 0.2) continue; g.globalAlpha = L.stars * a; g.drawImage(SPR.spark, s.x - s.s, s.y - s.s, s.s * 2, s.s * 2); }
          g.globalAlpha = 1;
        }
        sunMoon(g);
        { const cx = Math.sin(T * 0.012) * 46 - 46, ca = L.A.cloud[3] * (L.A.cloud.slice(0, 3).join(',') === L.B.cloud.slice(0, 3).join(',') ? 1 : 1 - L.u), cb = L.B.cloud[3] * L.u;
          if (ca > 0.01){ g.globalAlpha = L.A.cloud.slice(0, 3).join(',') === L.B.cloud.slice(0, 3).join(',') ? lerp(L.A.cloud[3], L.B.cloud[3], L.u) : ca; g.drawImage(CLOUDS[L.A.cloud.slice(0, 3).join(',')], cx, 20, DW + 92, 330); }
          if (cb > 0.01 && L.A.cloud.slice(0, 3).join(',') !== L.B.cloud.slice(0, 3).join(',')){ g.globalAlpha = cb; g.drawImage(CLOUDS[L.B.cloud.slice(0, 3).join(',')], cx, 20, DW + 92, 330); } g.globalAlpha = 1; }
        for (let i = SHOOT.length - 1; i >= 0; i--){                 // shooting stars: a head and a tail of fading dots
          const s = SHOOT[i], u = (T - s.t0) / s.life; if (u > 1){ SHOOT.splice(i, 1); continue; }
          g.globalCompositeOperation = 'lighter'; const a = Math.sin(u * PI) * L.stars;
          for (let k = 0; k < 9; k++){ const tt = (T - s.t0) - k * 0.016; if (tt < 0) break; g.globalAlpha = a * (1 - k / 9); const r = 7 - k * 0.6; g.drawImage(SPR.dot, s.x + s.vx * tt - r, s.y + s.vy * tt - r, r * 2, r * 2); }
          g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        }
        // the aurora and its mirror
        const sk = surge ? Math.sin(clamp01((T - surge.t0) / 6) * PI) : 0; if (surge && T - surge.t0 > 6) surge = null;
        const level = Math.max(L.aur * intensity, sk * (0.9 - 0.55 * L.day)) + sk * 0.3;
        L.aurora = level;
        if (level > 0.02){
          if (AUR.stale || T - AUR.at > 0.045 || T < AUR.at){ AUR.step(T, level, sk); AUR.stale = false; AUR.at = T; }   // the curtains move slowly: ~20 steps a second is silk enough
          g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
          g.drawImage(AUR.canvas, -DW * 0.04, -60, DW * 1.08, 460);
          g.save(); g.translate(0, SHORE); g.scale(1, -0.55); g.globalAlpha = 0.6; g.drawImage(AUR.canvas, -DW * 0.04, -60 - SHORE, DW * 1.08, 460); g.restore();
          const co = clamp01((L.aur - 0.9) * 10) * (0.45 + 0.4 * Math.sin(T * 0.23)) * intensity + sk * 0.7;
          if (co > 0.02){ const cw = Math.max(DW * 1.05, 900); g.globalAlpha = Math.min(1, co); g.drawImage(CORONA, DW / 2 - cw / 2, -30, cw, 480); }
          g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        } else AUR.stale = true;
        // the land and the lake, in the light of the hour
        g.drawImage(L.la.c, 0, 0, DW, LAYH);
        if (L.lb && L.u > 0.004){ g.globalAlpha = L.u; g.drawImage(L.lb.c, 0, 0, DW, LAYH); g.globalAlpha = 1; }
        // the palace's inner light breathes with the aurora's colours; windows come and go; lanterns; the beacon
        const hue = AUR.hue, px = PAL.x + PBOX.x * PAL.s, py = PAL.ty + PBOX.y * PAL.s, pw2 = PBOX.w * PAL.s, ph2 = PBOX.h * PAL.s;
        const hg = level > 0.05 ? hue : [0.6, 0.7, 0.4], breath = 0.82 + 0.18 * Math.sin(T * 0.8), boost = 1 + (beam ? Math.sin(clamp01((T - beam.t0) / 2.4) * PI) * 0.8 : 0) + sk * 0.3;
        g.globalCompositeOperation = 'lighter';
        let best = 0; for (let k = 1; k < 3; k++) if (hg[k] > hg[best]) best = k;
        for (let k = 0; k < 3; k++){ const a = L.glow * hg[k] * 0.42 * breath * boost; if (a < 0.04) continue; g.globalAlpha = Math.min(1, a); g.drawImage(PGLOW[k], px, py, pw2, ph2); }
        g.save(); g.translate(0, PAL.base + 2); g.scale(1, -0.5); g.globalAlpha = Math.min(1, L.glow * 0.3 * breath * boost); g.drawImage(PGLOW[best], px, py - PAL.base - 2, pw2, ph2); g.restore();
        g.globalCompositeOperation = 'source-over';
        for (let k = 0; k < 2; k++){ const a = L.win * smooth(0.5 + 0.9 * Math.sin(T * (0.11 + k * 0.05) + k * 2.4)); if (a < 0.03) continue; g.globalAlpha = a; g.drawImage(PWIN[k], px, py, pw2, ph2); }
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp01(0.25 + L.win) * (0.86 + 0.14 * Math.sin(T * 2.3)); g.drawImage(PLIGHTS, px, py, pw2, ph2);
        const b = beaconXY(), br = (16 + 8 * Math.sin(T * 1.7)) * PAL.s * (0.6 + L.glow) * boost;
        g.globalAlpha = clamp01(0.35 + L.glow * 0.6); g.drawImage(best === 0 ? SPR.green : best === 1 ? SPR.cyan : SPR.violet, b.x - br * 2, b.y - br * 2, br * 4, br * 4); g.drawImage(SPR.spark, b.x - br, b.y - br, br * 2, br * 2);
        if (beam){ const u = (T - beam.t0) / 2.4; if (u > 1) beam = null; else { const a = Math.sin(u * PI), hh = (b.y + 60) * smooth(u * 3), bw = 120 * PAL.s; g.globalAlpha = a; g.drawImage(SPR.beam, b.x - bw / 2, b.y - hh, bw, hh); } }
        // the lodge: its windows, the fire by the door, smoke from the chimney, lights in the firs
        const lw = clamp01(0.3 + L.win), ls = LODGE.s;
        g.globalAlpha = lw * (0.9 + 0.1 * Math.sin(T * 5.1)); g.drawImage(LGLOW, LODGE.x - 130 * ls, LODGE.y - 150 * ls, 260 * ls, 190 * ls);
        const fl = 0.75 + 0.25 * Math.sin(T * 11) * Math.sin(T * 7.3), fr = 15 * ls;
        g.globalAlpha = 0.9; g.drawImage(SPR.gold, FIRE.x - fr * 2.6 * fl, FIRE.y - 8 * ls - fr * 2.6 * fl, fr * 5.2 * fl, fr * 5.2 * fl);
        g.globalAlpha = 1; g.drawImage(SPR.red, FIRE.x - fr * 0.8, FIRE.y - fr * (1.5 + 0.5 * fl), fr * 1.6, fr * (1.6 + 0.5 * fl)); g.drawImage(SPR.gold, FIRE.x - fr * 0.5, FIRE.y - fr * (1.0 + 0.4 * fl), fr, fr * (1.1 + 0.4 * fl));
        const lx = lampK(lw);
        for (let i = 0; i < FAIRY.length; i++){ const f = FAIRY[i], a = 0.5 + 0.5 * Math.sin(T * 1.6 + f.ph); g.globalAlpha = lx * (f.k + (1 - f.k) * a); const r = 4.5 * f.r; g.drawImage(SPR[LAMP[f.c]], f.x - r, f.y - r, r * 2, r * 2); }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        if (frameNo % 26 === 0 && FORM !== 'phone') part({ x: LODGE.x + 35 * ls, y: LODGE.y - 108 * ls, vx: rnd(4, 12), vy: -rnd(9, 15), life: 4.5, r: 6 * ls, spr: 'puff', grow: 1.8, a: 0.3, layer: 0 });
        // open water glints; marks on the ice
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 9; i++){ const u = (i * 0.618 + 0.13) % 1, x = lerp(CH.x0 + 20, CH.x1 - 20, u), y = lerp(CH.y0 + 9, CH.y1 - 6, (i * 0.37) % 1), a = Math.sin(T * (0.9 + i * 0.13) + i * 2); if (a < 0.1) continue; g.globalAlpha = a * (0.25 + 0.5 * (L.day + L.aurora * 0.5)); g.drawImage(SPR.dot, x - 16, y - 1.6, 32, 3.2); }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        if (MARKS.used) g.drawImage(MARKS.c, 0, SHORE, DW, LAKE_END - SHORE);
        drawParts(g, 0);
        drawSnow(g, false, dt);
      }
      function drawM(dt){
        const g = gM; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cvM.width, cvM.height);
        g.setTransform(K, 0, 0, K, OX * DPR, -M0 * K);
        if (CAST){ CAST.draw(g, 1); g.setTransform(1, 0, 0, 1, 0, 0); if (L.tint[3] > 0.01){ g.globalCompositeOperation = 'source-atop'; g.fillStyle = tintStyle; g.fillRect(0, 0, cvM.width, cvM.height); g.globalCompositeOperation = 'source-over'; } g.setTransform(K, 0, 0, K, OX * DPR, -M0 * K); if (CAST.glow) CAST.glow(g, 1); }
        drawParts(g, 1);
      }
      function drawB(dt){
        const g = gB; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cvB.width, cvB.height);
        g.setTransform(K, 0, 0, K, OX * DPR, -LIFT * K);
        g.drawImage(BANK.c, 0, BANK0, DW, DH + LIFT - BANK0 + 6);
        const th = TREE.h, tw = th * 1.5, tx = TREE.x - tw / 2, ty = TREE.y - th * 1.12;
        g.drawImage(TREEB.c, tx, ty, tw, th * 1.2);
        if (CAST) CAST.draw(g, 2);
        if (L.tint[3] > 0.01){ g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = tintStyle; g.fillRect(0, 0, cvB.width, cvB.height); g.globalCompositeOperation = 'source-over'; g.setTransform(K, 0, 0, K, OX * DPR, -LIFT * K); }
        // what shines: the crystal tree, the lights in the near firs, glitter on the snow, diamond dust
        g.globalCompositeOperation = 'lighter';
        const ck = chime ? Math.max(0, 1 - (T - chime.t0) / 1.6) : 0;
        { const hb = AUR.hue[0] > AUR.hue[2] ? (AUR.hue[0] > AUR.hue[1] ? 1 : 0) : (AUR.hue[2] > AUR.hue[1] ? 2 : 0); g.globalAlpha = clamp01((0.2 + 0.45 * L.glow) * (0.8 + 0.2 * Math.sin(T * 0.9)) + ck * 0.7); g.drawImage(TREEG[L.aurora > 0.05 ? hb : 0], tx, ty, tw, th * 1.2); }
        const lw = lampK(clamp01(0.3 + L.win));
        for (let i = 0; i < FAIRYFG.length; i++){ const f = FAIRYFG[i], a = 0.5 + 0.5 * Math.sin(T * 1.4 + f.ph); g.globalAlpha = lw * (f.k + (1 - f.k) * a); const r = 7 * f.r; g.drawImage(SPR[LAMP[f.c]], f.x - r, f.y - r, r * 2, r * 2); }
        for (let i = 0; i < GLINTS.length; i++){ const p = GLINTS[i], a = Math.sin(T * p.w + p.ph); if (a < 0.35) continue; g.globalAlpha = (a - 0.35) * 1.5 * (0.5 + 0.5 * L.day + 0.3 * L.aurora); g.drawImage(SPR.spark, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
        if (L.day > 0.5) for (let i = 0; i < 16; i++){ const a = Math.sin(T * (1.1 + i * 0.17) + i * 1.9); if (a < 0.5) continue; const x = ((i * 0.381 + T * 0.004 * (1 + i % 3)) % 1) * DW, y = 240 + ((i * 0.618 + T * 0.006) % 1) * 520, s = 4 + (i % 4) * 1.6; g.globalAlpha = (a - 0.5) * 2 * (L.day - 0.5) * 1.6; g.drawImage(SPR.spark, x - s, y - s, s * 2, s * 2); }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        if (CAST && CAST.glow) CAST.glow(g, 2);
        // the aurora ribbon the elder sister throws from her hand to the sky
        for (let i = RIBBONS.length - 1; i >= 0; i--){
          const rb = RIBBONS[i], u = (T - rb.t0) / 2.6; if (u > 1){ RIBBONS.splice(i, 1); continue; }
          g.globalCompositeOperation = 'lighter'; const n = 26, head = smooth(u * 1.6), a = 1 - smooth((u - 0.6) / 0.4);
          for (let k = 0; k < n; k++){ const v = k / n; if (v > head) break; const y = rb.y - v * (rb.y + 30), x = rb.x + Math.sin(v * 7 + T * 3) * (10 + 70 * v), r = 10 + 26 * v; g.globalAlpha = a * (0.7 - 0.4 * v); g.drawImage(k % 3 === 0 ? SPR.violet : k % 3 === 1 ? SPR.green : SPR.cyan, x - r, y - r, r * 2, r * 2); }
          g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        }
        drawParts(g, 2);
        drawSnow(g, true, dt);
        for (let i = BUBBLES.length - 1; i >= 0; i--){
          const bb = BUBBLES[i], u = (T - bb.t0) / 2.4; if (u > 1){ BUBBLES.splice(i, 1); continue; }
          const a = Math.min(1, u * 8) * (1 - smooth((u - 0.8) / 0.2)), fs = clamp(22 * PS, 15, 26); g.font = '700 ' + fs + 'px "Varela Round","Rubik","Heebo",Arial,sans-serif';
          const tw2 = g.measureText(bb.text).width + fs * 1.2, hh = fs * 1.8, bx = clamp(bb.x - tw2 / 2, 6, DW - tw2 - 6), by = bb.y - hh - 10 - 8 * smooth(u * 4), r = hh / 2;
          g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,0.96)'; g.beginPath(); g.moveTo(bx + r, by); g.arcTo(bx + tw2, by, bx + tw2, by + hh, r); g.arcTo(bx + tw2, by + hh, bx, by + hh, r); g.arcTo(bx, by + hh, bx, by, r); g.arcTo(bx, by, bx + tw2, by, r); g.closePath(); g.fill();
          g.beginPath(); g.moveTo(bb.x - 7, by + hh - 1); g.lineTo(bb.x, by + hh + 9); g.lineTo(bb.x + 7, by + hh - 1); g.closePath(); g.fill();
          g.fillStyle = '#27508c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(bb.text, bx + tw2 / 2, by + hh / 2 + 1); g.globalAlpha = 1;
        }
      }

      const perf = { gapEma: 16.7, costEma: 0, halfRate: IS_TOUCH, frames: 0, drawn: 0, heals: 0, relights: 0 };
      let prevTs = 0, lastDrawTs = 0, warmTs = 0, calmSince = 0, autoOn = true;
      function frame(ts){
        if (stopped) return; rafId = requestAnimationFrame(frame);
        if (!ready) return;
        if (healAsked){ healAsked = false; perf.heals++; bake(); warmTs = 0; if (window.IcePeople && window.IcePeople.heal) window.IcePeople.heal(); }
        perf.frames++;
        if (!warmTs) warmTs = ts;
        const warming = ts - warmTs < 1200;
        if (prevTs && !warming) perf.gapEma += ((ts - prevTs) - perf.gapEma) * 0.08;
        prevTs = ts;
        if (warming){ perf.gapEma = 16.7; perf.costEma = 0; }
        if (perf.halfRate && ts - lastDrawTs < perf.gapEma * 1.5) return;
        const dt = Math.min(0.05, lastDrawTs ? (ts - lastDrawTs) / 1000 : 0.016) * speed; lastDrawTs = ts;
        const c0 = performance.now();
        step(dt);
        const cost = performance.now() - c0;
        if (!warming) perf.costEma += (cost - perf.costEma) * 0.08;
        perf.drawn++;
        if (!warming){
          const heavy = perf.costEma > 11 || (!perf.halfRate && perf.gapEma > 27), calm = perf.costEma < 5 && perf.gapEma < 19 * (perf.halfRate ? 2 : 1);
          if (heavy){ perf.halfRate = true; calmSince = 0; }
          else if (calm && perf.halfRate && !IS_TOUCH){ if (!calmSince) calmSince = ts; else if (ts - calmSince > 6000){ perf.halfRate = false; calmSince = 0; } }
        }
        if (!bootMs) bootMs = performance.now() - bootAt;
      }
      function step(dt){
        frameNo++; T += dt; tod = (tod + dt / DAY_SEC * dayPace) % 1;
        lighting(); stepFx(dt);
        if (CAST) CAST.step(dt, autoOn);
        drawA(dt); drawM(dt); placeOlaf(); drawB(dt);
      }
      function resize(){ if (!ready) return; bake(); lastDrawTs = 0; }

      // ════════════════════════════════════════════════════════════════════
      // TAPS
      // ════════════════════════════════════════════════════════════════════
      function tapAt(x, y){
        const hit = CAST && CAST.tap(x, y); if (hit) return 'cast:' + hit;
        if (Math.abs(x - TREE.x) < TREE.h * 0.5 && y < TREE.y + 6 && y > TREE.y - TREE.h){ doChime(); return 'tree'; }
        const pk = PAL.s; if (x > PAL.x - 180 * pk && x < PAL.x + 190 * pk && y > PAL.ty - 400 * pk && y < PAL.base){ doBeam(); lampsUp = T; const n = 2 + (Math.random() * 2 | 0); for (let i = 0; i < n; i++) after(0.5 + i * 0.45, () => firework(PAL.x + rnd(-150, 110) * pk, PAL.ty - rnd(150, 300) * pk)); return 'palace'; }
        if (Math.abs(x - LODGE.x) < 80 * LODGE.s && y < LODGE.y + 8 && y > LODGE.y - 112 * LODGE.s){ lampsUp = T; burst('puff', LODGE.x + 35 * LODGE.s, LODGE.y - 108 * LODGE.s, 6, { arc: [-PI * 0.7, -PI * 0.3], v1: 40, g: -14, r: 10, layer: 0, a: 0.5, life: 2 }); burst('spark', FIRE.x, FIRE.y - 12, 10, { arc: [-PI * 0.8, -PI * 0.2], v1: 70, g: -30, col: 'sparkY', layer: 0 }); return 'lodge'; }
        for (const f of FGFIRS) if (Math.abs(x - f.x) < f.h * 0.3 && y > f.y - f.h && y < f.y){ lampsUp = T; burst('puff', x, y, 10, { arc: [0, PI], v1: 60, g: 160, r: 12, layer: 2, a: 0.8 }); burst('flake', x, y, 8, { arc: [0, PI], v1: 80, g: 120, layer: 2 }); return 'fir'; }
        if (y < SHORE - 60){ if (L.stars > 0.3){ doSurge(); doShoot(); } else { gustUntil = T + 5; burst('spark', x, y, 14, { v1: 120, g: 30, layer: 2 }); doSurge(); } return 'sky'; }
        if (CAST && CAST.call && CAST.call(x, y)) return 'call';
        burst('spark', x, y, 8, { v1: 60, g: -10, layer: 2, col: 'sparkC' }); return 'ice';
      }
      const onClick = e => {
        if (stopped || !ready) return;
        if (e.target.closest && e.target.closest(UI_SEL)) return;
        tapAt((e.clientX - OX) / S, e.clientY / S + LIFT);
      };
      doc.addEventListener('click', onClick);
      addEventListener('resize', resize);
      rafId = requestAnimationFrame(frame);
      loadRigs(() => {
        if (stopped || !window.IceWorld || !window.IceSky) return;
        bake(); seedSnow(); buildOlaf();
        if (window.IceCast && window.IcePeople && window.IceAnimals){ try { CAST = window.IceCast.make(env); CAST.layout(); } catch (e){ console.error(e); CAST = null; } }
        lighting(); ready = true;
      });

      const css = (x, y) => [OX + x * S, (y - LIFT) * S];
      const hooks = {
        ready: () => ready && perf.drawn > 1,
        tod: () => tod, phase: () => L ? L.name : '', look: () => L && { name: L.name, day: L.day, aur: L.aur, aurora: L.aurora, stars: L.stars, glow: L.glow, u: L.u, lit: [L.A.lit, L.B.lit] },
        setTod: v => { tod = ((+v % 1) + 1) % 1; BUILD = null; LIT[0].lit = LIT[1].lit = null; AUR.stale = true; lighting(); if (L.lb === null && L.A.lit !== L.B.lit){ const ly = L.la === LIT[0] ? LIT[1] : LIT[0]; relightNow(ly, L.B.lit); L.lb = ly; BUILD = null; } },
        setSpeed: v => { speed = Math.max(0, +v); }, pace: v => { dayPace = +v; }, auto: on => { autoOn = !!on; }, idle: () => !!(CAST && CAST.idle && CAST.idle()),
        intensity: v => { intensity = Math.max(0, +v || 0); }, snow: on => { snowOn = !!on; }, wind: v => { windBase = +v || 0; },
        surge: doSurge, beam: doBeam, shoot: doShoot, chime: doChime, firework: () => firework(PAL.x - 60 * PAL.s, PAL.ty - 200 * PAL.s), fern: (x, y) => fern(x || DW / 2, y || 700, 60),
        tap: (x, y) => tapAt(x, y), tapCss: (cx, cy) => tapAt((cx - OX) / S, cy / S + LIFT),
        act: (name, arg) => CAST && CAST.act ? CAST.act(name, arg) : false, state: () => CAST && CAST.state ? CAST.state() : null, cast: () => CAST && CAST.list ? CAST.list().map(a => Object.assign({}, a, { css: css(a.x, a.y) })) : [],
        olaf: () => ({ x: OLAF.x, y: OLAF.y, h: OLAF.h, w: OLAF.w, walking: OLAF.walking, hidden: OLAF.hidden, mounted: !!OLAF.el, css: css(OLAF.x, OLAF.y), hCss: OLAF.h * S }), hop: () => olafApi.hop(),
        layout: () => ({ W, H, DW, S, DPR: +DPR.toFixed(2), FORM, LIFT, PS, lane: LANE, zones: ZONES, touch: IS_TOUCH, palace: { x: PAL.x, top: PAL.ty - 392 * PAL.s, base: PAL.base, s: PAL.s, css: css(PAL.x, PAL.ty) },
                         tree: Object.assign({ css: css(TREE.x, TREE.y - TREE.h / 2) }, TREE), lodge: Object.assign({ css: css(LODGE.x, LODGE.y - 40 * LODGE.s) }, LODGE), beacon: css(beaconXY().x, beaconXY().y), channel: CH }),
        lamps: () => ({ far: FAIRY.map(f => [Math.round(f.x), Math.round(f.y), f.c]), near: FAIRYFG.map(f => [Math.round(f.x), Math.round(f.y), f.c]), up: T - lampsUp < 2.5 }),      // the Christmas lamps: [x, y, colour] in design space
        busy: () => ({ parts: PARTS.length, fx: fxCount, surge: !!surge, beam: !!beam, chime: !!chime, bubbles: BUBBLES.length, ferns: FERNS.length, marks: !!MARKS.used, shoot: SHOOT.length, ribbons: RIBBONS.length, building: !!BUILD }),
        perf: () => ({ dpr: +DPR.toFixed(2), halfRate: perf.halfRate, gapEma: +perf.gapEma.toFixed(1), costEma: +perf.costEma.toFixed(2), frames: perf.frames, drawn: perf.drawn, heals: perf.heals, bootMs: Math.round(bootMs), bakeMs: Math.round(bakeMs) }),
        mem: () => { let px = 0; for (const c of CANV) px += c.width * c.height; return { canvases: CANV.length, mb: +(px * 4 / 1048576).toFixed(1) }; },
        heal: () => { healAsked = true; },
        env: () => env,
      };
      window.BACKGROUNDS.aurora3._test = hooks; window._aurora3 = hooks;

      return function cleanup(){
        stopped = true;
        if (rafId) cancelAnimationFrame(rafId);
        removeEventListener('resize', resize);
        doc.removeEventListener('click', onClick);
        if (CAST && CAST.destroy) CAST.destroy();
        if (window.IcePeople && window.IcePeople.free) window.IcePeople.free();          // the sisters' sprites (made again when the scene comes back)
        stage.innerHTML = '';
        const st = doc.getElementById('ice-olaf-css'); if (st) st.remove();
        doc.documentElement.style.removeProperty('--ice-day');
        if (window._aurora3 === hooks) delete window._aurora3;
        if (window.BACKGROUNDS.aurora3._test === hooks) delete window.BACKGROUNDS.aurora3._test;
      };
    },
  };
})();
