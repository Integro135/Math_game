/* ── aurora/rigs/cast.js — the CAST of the Crystal Kingdom and its DIRECTOR (aurora3.bg.js, 2026-12) ──
   Who lives on the lake, what they do, and who decides when.

   THE TWO SISTERS (aurora/rigs/people.js) are the stars — ELZA, the elder ('elder':
   wings, a purple cape, the ice magic; she hovers over the ice and leaves a wake
   of sparkles) and ANNA, the younger ('younger': copper braid, blue skirt, boots;
   her skates leave lines). They stand at the front of the ice, large, and a
   DIRECTOR gives them one ACT after another so the scene never stands still:
     wave      they come to the front and wave to the child
     skate     one sweeps over the far ice in a spiral and ends in a spin, the
               other follows, jumps with a full turn and cheers
     duet      hand in hand across the lake and back, a twirl under the arm
     magic     the elder raises an ICE SCULPTURE (swan, heart, star, deer) that
               stands for half a minute and melts into sparkle; a frost fern
               spreads under it
     ribbon    the elder throws a ribbon of aurora from her hand to the sky
     snowball  three throws: a hit, a duck, and one the elder bursts into sparkle
     snowman   Olaf drops into a heap of snow, the sisters pile it up, the
               elder's magic wakes him and he pops up again
     waltz     they dance round each other, skirts flying
     pet       the younger pets the bear cub (or the fox), who comes to her
     sleigh    they ride the reindeer sleigh round the palace and over the lake
     come      (a tap on the bare ice) the nearer sister skates to the spot
   A tap on a sister stops the act: she curtsies or twirls in sparkles and says
   a word; the other one cheers.
   At night the scene's veil dims the whole cast; relight() takes most of it off
   the two sisters again (LIFT) and puts a soft light behind them (AURA), so they
   are as bright as the snowman beside them at every hour.

   THE ANIMALS (aurora/rigs/animals.js) each live a small life of their own and
   answer a tap with a trick: the polar bear (sits, sniffs — stands up), her cub
   (belly slide, rolls a snowball, stands — slides), the arctic fox (trots,
   sits — the snow-dive pounce), the seals (clap, balance a snowball, slip into
   the water and slide out again), the orcas in the channel (cruise — breach,
   spyhop, tail slap), the narwhal (surfaces), the snowy owl (flies between its
   perches), the hares (hop), the two reindeer of the sleigh.

   OLAF is not drawn here: the scene mounts characters/olaf/olaf.js as it is and hands this
   file env.olaf (where he stands, walk on/off, hop, sway, flop, pop). Here he
   only gets a place — ambling along the front beside the younger sister.

   Everything is in the scene's design space (900 high). make(env) returns
   { layout, step(dt, auto), draw(g, layer), glow(g, layer), tap(x, y),
     call(x, y), act(name, arg), list(), idle(), destroy() }.

   window.IceCast = { make } */
(function(){
  'use strict';
  const PI = Math.PI, TAU = PI * 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const smooth = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
  const backOut = k => { k = clamp01(k) - 1; return 1 + k * k * (2.7 * k + 1.7); };
  const outQ = k => 1 - (1 - k) * (1 - k);

  function make(env){
    const IP = window.IcePeople, IA = window.IceAnimals, IW = window.IceWorld, POSE = IP.POSE, rnd = env.rnd, pick = env.pick;
    const SPK = ['spark', 'sparkC', 'sparkG', 'sparkP', 'sparkY'], KINDS = ['swan', 'heart', 'star', 'deer'];
    let DT = 0.016, T = 0, DW = 1440, FORM = 'wide', PS = 1, AS = 1, LN = { y0: 744, y1: 810 }, ZS = [[100, 900]], zi = 0, SLY = 612, WY = 596, R = null, dead = false, laid = false;

    // ── tiny coroutines: an act is a generator, stepped once a frame ──
    function* wait(sec){ let t = 0; while (t < sec){ yield; t += DT; } }
    function* tween(dur, fn, ez){ let t = 0; for (;;){ t += DT; const u = dur > 0 ? Math.min(1, t / dur) : 1; fn(ez ? ez(u) : u, u); if (u >= 1) return; yield; } }
    function* all(){ const gs = Array.prototype.slice.call(arguments), done = gs.map(() => false); for (;;){ let live = false; for (let i = 0; i < gs.length; i++){ if (done[i]) continue; if (gs[i].next().done) done[i] = true; else live = true; } if (!live) return; yield; } }

    const zone = () => ZS[Math.min(zi, ZS.length - 1)];
    const zx = u => { const z = zone(); return lerp(z[0], z[1], u); };
    const ly = v => lerp(LN.y0, LN.y1, v);
    const sAt = y => PS * env.depthK(y);
    const inZone = x => { const z = zone(); return clamp(x, z[0] + 20, z[1] - 20); };
    const sparkle = (x, y, n, o) => env.burst('spark', x, y, n, Object.assign({ v1: 80, g: -6, layer: 1 }, o || {}));

    // ══════════════════════════════════════════════════════════════════════
    // THE SISTERS
    // ══════════════════════════════════════════════════════════════════════
    const DEF = { lean: 0, bend: 0, crouch: 0, bob: 0, step: 0, lift: 0, flare: 0, hx: 0, ht: 0, gx: 0, gy: 0, joy: 0, smile: 0.55, open: 0, brow: 0, sk: 0, hr: 0, ck: 0 }, KEYS = Object.keys(DEF), A0 = [0.16, 0.14];
    function princess(who){
      const c = { aL: [0.16, 0.14], aR: [0.16, 0.14], turn: 0 }; for (const k of KEYS) c[k] = DEF[k];
      return { kind: 'princess', name: who, who, x: 0, y: 0, s: 1, dir: 1, air: 0, t: rnd(0, 9), pose: POSE.idle, pt: 0, c, P: { out: {} }, vx: 0, px: null, sk: 0, skv: 0, hr: 0, hrv: 0, ck: 0, ckv: 0,
               blinkAt: rnd(1, 4), blink: 0, pblink: 0, look: 'child', gone: false, trail: false, autoDir: false, mk: null, breathAt: rnd(2, 5), magic: 0, tapN: 0, ph: rnd(0, 6) };
    }
    const E = princess('elder'), Y = princess('younger');
    const sis = p => p === E ? Y : E;
    const setPose = (p, fn) => { p.pose = fn; p.pt = 0; };
    const topOf = p => p.P.out.top || [p.x, p.y - 210 * p.s];
    const handOf = p => p.P.out.handR || [p.x + p.dir * 30 * p.s, p.y - 150 * p.s];
    const say = (p, text) => { const t = topOf(p); env.bubble(t[0], t[1] - 2, text || env.say()); };
    const home = p => [zx(p === E ? 0.28 : 0.66), ly(p === E ? 0.62 : 0.86)];

    function stepPrincess(p, dt){
      p.t += dt; p.pt += dt; p.s = sAt(p.y);
      const src = p.pose(p.pt) || DEF, c = p.c, k = 1 - Math.exp(-dt * 13);
      let gx = 0, gy = 0, hx = 0;
      if (p.look && p.look !== 'child'){ const q = p.look === 'sis' ? sis(p) : p.look, d = clamp((q.x - p.x) / 150, -1, 1) * p.dir; gx = d * 0.9; hx = d * 0.4; gy = p.look === 'sis' ? 0 : (q.gy || 0); }
      for (let i = 0; i < KEYS.length; i++){ const key = KEYS[i]; let v = src[key]; if (v === undefined) v = key === 'gx' ? gx : key === 'gy' ? gy : key === 'hx' ? hx : DEF[key]; c[key] += (v - c[key]) * k; }
      const aL = src.aL || A0, aR = src.aR || A0;
      c.aL[0] += (aL[0] - c.aL[0]) * k; c.aL[1] += (aL[1] - c.aL[1]) * k; c.aR[0] += (aR[0] - c.aR[0]) * k; c.aR[1] += (aR[1] - c.aR[1]) * k;
      c.turn = src.turn || 0; p.pblink = src.blink ? 1 : 0;
      // how fast she moves → which way she looks, and how far skirt, hair and cloak trail behind
      if (p.px === null) p.px = p.x;
      const vx = clamp((p.x - p.px) / Math.max(dt, 0.004), -900, 900); p.px = p.x; p.vx += (vx - p.vx) * Math.min(1, dt * 9);
      if (p.autoDir && Math.abs(p.vx) > 24) p.dir = p.vx > 0 ? 1 : -1;
      const want = clamp(-p.vx / (250 * PS), -1, 1) * p.dir;
      p.skv += ((want - p.sk) * 70 - p.skv * 10) * dt; p.sk = clamp(p.sk + p.skv * dt, -1.3, 1.3);
      p.hrv += ((want * 1.15 - p.hr) * 30 - p.hrv * 4.6) * dt; p.hr = clamp(p.hr + p.hrv * dt, -1.4, 1.4);
      p.ckv += ((want - p.ck) * 24 - p.ckv * 5) * dt; p.ck = clamp(p.ck + p.ckv * dt, -1.3, 1.3);
      if (T > p.blinkAt) p.blinkAt = T + rnd(2.2, 5.4);
      p.blink = p.blinkAt - T < 0.13 ? 1 : 0;
      if (p.gone) return;
      // her breath in the cold; the lines Anna's skates leave, the sparkles under Elza (who flies)
      if (T > p.breathAt){ p.breathAt = T + rnd(2.8, 4.6); const m = p.P.out.mouth; if (m){ const el = p.who === 'elder'; env.part({ x: m[0] + p.dir * (el ? 24 : 10) * p.s, y: m[1] + (el ? 0 : 3) * p.s, vx: p.dir * 12, vy: -7, life: 1.5, r: (el ? 5.5 : 4.5) * p.s, spr: 'puff', a: 0.26, grow: 1.8, layer: 1 }); } }   // big heads: the puff starts small, clear of the face
      if (p.trail && p.air < 1){
        if (!p.mk) p.mk = [p.x, p.y];
        else if (Math.abs(p.x - p.mk[0]) + Math.abs(p.y - p.mk[1]) * 2 > 14){ const o = Math.sin(p.pt * 3.1) * 4 * p.s;
          if (p.who === 'elder') env.part({ x: p.x - p.dir * rnd(4, 30) * p.s, y: p.y - rnd(2, 30) * p.s, vx: -p.dir * rnd(4, 18), vy: rnd(4, 20), life: rnd(0.6, 1.1), r: rnd(3, 6.5) * p.s, spr: pick(['sparkC', 'spark', 'sparkP']), add: true, tw: 10, layer: 1 });
          else env.mark(p.mk[0], p.mk[1] + 1, p.x + o * 0.2, p.y + 1 + o * 0.2, 1.1, 0.34);
          p.mk[0] = p.x + o * 0.2; p.mk[1] = p.y + o * 0.2; }
      } else p.mk = null;
    }
    function paintPrincess(g, p){
      if (p.gone) return;
      const c = p.c, P = p.P, s = p.s, fly = p.who === 'elder', al = IP.alpha ? IP.alpha(p.who) : 1;      // al: her picture is fading in
      if (al > 0.01){
        g.fillStyle = 'rgba(20,38,92,' + ((fly ? 0.15 : 0.2) * al).toFixed(3) + ')'; g.beginPath(); g.ellipse(p.x + (fly ? 3 * s * p.dir : 0), p.y + 1, (fly ? 30 : 40) * s * (1 - Math.min(0.5, p.air * 0.006)), (fly ? 5.5 : 6.5) * s, 0, 0, TAU); g.fill();
        g.fillStyle = (fly ? 'rgba(126,92,204,' : 'rgba(58,92,190,') + (0.1 * al).toFixed(3) + ')'; g.beginPath(); g.ellipse(p.x, p.y + 28 * s, (fly ? 27 : 33) * s, 28 * s, 0, 0, TAU); g.fill();
      }
      P.x = p.x; P.y = p.y - p.air; P.s = s; P.dir = p.dir; P.t = p.t; P.aL = c.aL; P.aR = c.aR; P.turn = c.turn; P.blink = p.blink || p.pblink;
      for (let i = 0; i < KEYS.length; i++) P[KEYS[i]] = c[KEYS[i]];
      P.sk = c.sk + p.sk; P.hr = c.hr + p.hr; P.ck = c.ck + p.ck;
      IP.draw(g, p.who, P);
    }
    E.paint = g => paintPrincess(g, E); Y.paint = g => paintPrincess(g, Y);

    // ── how they get about ──
    function* glide(p, x, y, o){
      o = o || {}; const x0 = p.x, y0 = p.y, dist = Math.hypot(x - x0, (y - y0) * 2), dur = o.dur || clamp(dist / ((o.speed || 270) * Math.max(0.6, AS)), 0.4, 7);
      if (dist < 3) return;
      if (Math.abs(x - x0) > 8) p.dir = x > x0 ? 1 : -1;
      if (o.pose !== false) setPose(p, o.pose || POSE.glide);
      p.trail = true;
      yield* tween(dur, k => { p.x = lerp(x0, x, k); p.y = lerp(y0, y, k) + (o.by || 0) * Math.sin(k * PI); }, smooth);
      p.trail = false; if (o.pose !== false && !o.keep) setPose(p, POSE.idle);
    }
    // along a smooth curve through the points (the first one is where she is)
    function* along(p, pts, o){
      o = o || {}; const n = pts.length - 1, L = [0]; let len = 0;
      for (let i = 0; i < n; i++){ len += Math.hypot(pts[i + 1][0] - pts[i][0], (pts[i + 1][1] - pts[i][1]) * 2); L.push(len); }
      const dur = o.dur || Math.max(0.5, len / ((o.speed || 270) * Math.max(0.6, AS)));
      if (o.pose !== false) setPose(p, o.pose || POSE.glide);
      p.trail = true; p.autoDir = true;
      yield* tween(dur, (kk, k) => {
        const d = (o.ease === false ? k : smooth(k)) * len; let i = 0; while (i < n - 1 && L[i + 1] < d) i++;
        const u = clamp01((d - L[i]) / Math.max(1e-6, L[i + 1] - L[i])), a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(n, i + 2)];
        const cr = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
        p.x = cr(a[0], b[0], c[0], e[0]); p.y = cr(a[1], b[1], c[1], e[1]); if (o.on) o.on(k);
      });
      p.trail = false; p.autoDir = false;
    }
    function* curtsy(p, delay){ if (delay) yield* wait(delay); let u = 0; setPose(p, () => POSE.curtsy(u)); yield* tween(1.15, k => { u = k; }); setPose(p, POSE.idle); }
    function* spin(p, turns, dur){
      let u = 0; setPose(p, () => ({ turn: turns * smooth(u), aL: [2.7, 0.35], aR: [2.7, 0.35], flare: Math.sin(u * PI) * 0.95, smile: 1, joy: 1 }));
      yield* tween(dur, k => { u = k; if (Math.random() < 0.6) env.part({ x: p.x + rnd(-1, 1) * 50 * p.s, y: p.y - rnd(0, 170) * p.s, vy: -24, life: 0.8, r: rnd(4, 8), spr: pick(SPK), add: true, tw: 10, layer: 1 }); });
      setPose(p, POSE.idle);
    }
    function* jump(p, x, y){
      const x0 = p.x, y0 = p.y, h = 58 * p.s; let u = 0; if (Math.abs(x - x0) > 4) p.dir = x > x0 ? 1 : -1;
      setPose(p, () => ({ turn: smooth(u), aL: [1.9, 0.5], aR: [1.9, 0.5], flare: 0.7 * Math.sin(u * PI), smile: 1, open: 0.4 }));
      yield* tween(0.8, k => { u = k; p.x = lerp(x0, x, k); p.y = lerp(y0, y, k); p.air = Math.sin(k * PI) * h; });
      p.air = 0; env.burst('flake', p.x, p.y - 4, 8, { arc: [-PI, 0], v0: 30, v1: 90, g: 120, r: 5, layer: 1 }); sparkle(p.x, p.y - 20 * p.s, 8); setPose(p, POSE.glide);
    }

    // ── what the acts leave on the ice ──
    let SC = null, sculptN = 0, AVX = null, HEAP = null, skateLead = false, petN = 0, olafHold = false, olafWalk = false, olafSide = 1, olafSway = 8;
    const BALLS = [], SCSPR = {};
    let SLSPR = null;
    function bakeSprite(w, h, ox, oy, q, fn){ const c = document.createElement('canvas'); c.width = Math.ceil(w * q); c.height = Math.ceil(h * q); const g = c.getContext('2d'); g.setTransform(q, 0, 0, q, ox * q, oy * q); fn(g); return c; }
    const sculptSprite = kind => SCSPR[kind] || (SCSPR[kind] = bakeSprite(124, 126, 62, 123, 2.5, g => IW.sculpture(g, kind)));
    const SCD = { get y(){ return SC ? SC.y : -1; }, paint(g){
      if (!SC) return; const s = SC.s, gr = SC.grow, sy = backOut(gr) * (1 - 0.55 * SC.melt), sx = (0.5 + 0.5 * smooth(gr)) * (1 + 0.15 * SC.melt);
      g.fillStyle = 'rgba(20,38,92,0.16)'; g.beginPath(); g.ellipse(SC.x, SC.y + 1, 34 * s * sx, 5 * s, 0, 0, TAU); g.fill();
      g.globalAlpha = clamp01(gr * 3) * (1 - SC.melt); g.drawImage(sculptSprite(SC.kind), SC.x - 62 * s * sx, SC.y - 123 * s * sy, 124 * s * sx, 126 * s * sy); g.globalAlpha = 1; } };
    const HEAPD = { get y(){ return HEAP ? HEAP.y - 1 : -1; }, paint(g){
      if (!HEAP) return; const k = HEAP.k, w = 50 * PS * (0.55 + 0.45 * k), h = 70 * PS * k, x = HEAP.x, y = HEAP.y;
      g.fillStyle = 'rgba(20,38,92,0.16)'; g.beginPath(); g.ellipse(x, y + 1, w * 1.1, 5 * PS, 0, 0, TAU); g.fill();
      g.fillStyle = '#cfe0f6'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.6, y - h, x + 4, y - h); g.quadraticCurveTo(x + w * 0.75, y - h, x + w, y); g.closePath(); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.62, y - h, x, y - h); g.quadraticCurveTo(x + w * 0.4, y - h * 0.9, x + w * 0.5, y); g.closePath(); g.fill(); } };
    function paintBalls(g){
      for (let i = 0; i < BALLS.length; i++){ const b = BALLS[i], u = clamp01((T - b.t0) / b.dur), x = lerp(b.x0, b.x1, u), y = lerp(b.y0, b.y1, u) - b.h * 4 * u * (1 - u);
        g.fillStyle = '#c4d8f4'; g.beginPath(); g.arc(x, y, b.r, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - b.r * 0.2, y - b.r * 0.2, b.r * 0.78, 0, TAU); g.fill(); b.x = x; b.y = y; }
    }
    function stepProps(dt){
      for (let i = BALLS.length - 1; i >= 0; i--){ const b = BALLS[i]; if (T - b.t0 < b.dur && !b.dead) continue; BALLS.splice(i, 1);
        const x = b.dead && b.x !== undefined ? b.x : b.x1, y = b.dead && b.y !== undefined ? b.y : b.y1;
        if (b.dead){ sparkle(x, y, 16, { v1: 120, col: 'sparkC' }); env.burst('flake', x, y, 8, { v1: 90, g: 60, r: 6, layer: 1 }); }
        else { env.burst('puff', x, y, 6, { v1: 46, g: 30, r: 10, layer: 1, a: 0.8, life: 0.6 }); env.burst('flake', x, y, 6, { arc: [-PI, 0], v1: 80, g: 150, r: 4.5, layer: 1 }); }
        if (b.onEnd) b.onEnd(); }
      if (SC && (SC.melt > 0 || T > SC.until)){
        SC.melt += dt / (SC.fast ? 0.7 : 2.2); if (Math.random() < 0.6) env.part({ x: SC.x + rnd(-36, 36) * SC.s, y: SC.y - rnd(10, 100) * SC.s, vy: -rnd(20, 60), vx: rnd(-14, 14), life: 1.1, r: rnd(4, 8), spr: pick(['sparkC', 'spark', 'cyan']), add: true, tw: 9, layer: 1 });
        if (SC.melt >= 1) SC = null;
      }
    }

    // ══════════════════════════════════════════════════════════════════════
    // THE ACTS
    // ══════════════════════════════════════════════════════════════════════
    function* aWave(){
      yield* all(glide(E, zx(0.34), ly(0.9)), glide(Y, zx(0.62), ly(0.96)));
      E.dir = 1; Y.dir = -1; E.look = Y.look = 'child';
      setPose(E, POSE.wave); setPose(Y, t => POSE.wave(t + 0.4)); say(Y, 'שלום!');
      yield* wait(2.6);
      yield* all(curtsy(E), curtsy(Y, 0.25));
    }
    function* aSkate(){
      const L = skateLead ? Y : E, F = sis(L); skateLead = !skateLead;
      const z = zone(), a = z[0] + 30, w = z[1] - 30 - a, deep = FORM === 'wide' ? -1.6 : -0.5;
      L.look = F.look = null;
      const lead = function*(){
        let u = 0;
        yield* along(L, [[L.x, L.y], [a + w * 0.12, ly(0.3)], [a + w * 0.3, ly(deep)]], { speed: 300 });
        setPose(L, () => POSE.spiral(u));
        yield* along(L, [[L.x, L.y], [a + w * 0.56, ly(deep - 0.25)], [a + w * 0.86, ly(deep * 0.55)]], { speed: 240, pose: false, ease: false, on: k => { u = k; } });
        yield* along(L, [[L.x, L.y], [a + w * 0.92, ly(0.45)], [a + w * 0.64, ly(0.86)]], { speed: 280 });
        L.dir = 1; L.look = 'child'; yield* spin(L, 3, 2.1);
      };
      const follow = function*(){
        yield* wait(0.7);
        yield* along(F, [[F.x, F.y], [a + w * 0.3, ly(0.6)], [a + w * 0.1, ly(deep * 0.5)], [a + w * 0.36, ly(deep * 0.8)]], { speed: 300 });
        yield* jump(F, a + w * 0.52, ly(deep * 0.45));
        yield* along(F, [[F.x, F.y], [a + w * 0.52, ly(0.2)], [a + w * 0.32, ly(0.7)]], { speed: 270 });
        F.dir = 1; F.look = 'sis'; setPose(F, POSE.cheer); yield* wait(1.5); setPose(F, POSE.idle);
      };
      yield* all(lead(), follow());
      say(L, 'בואי נחליק!'); yield* wait(0.6);
    }
    // hand in hand: the one behind reaches forward (aR), the one ahead reaches back (aL)
    const HOLDF = t => ({ aR: [0.95, -0.1], aL: [0.7 + 0.25 * Math.sin(t * 3.1), 0.3], step: Math.sin(t * 3.1), lean: 0.07, bob: 1.5 * Math.abs(Math.sin(t * 3.1)), smile: 1 });
    const HOLDB = t => ({ aL: [0.95, -0.1], aR: [0.7 - 0.25 * Math.sin(t * 3.1), 0.3], step: Math.sin(t * 3.1), lean: 0.07, bob: 1.5 * Math.abs(Math.sin(t * 3.1)), smile: 1 });
    function* aDuet(){
      const z = zone(), a = z[0] + 40, b = z[1] - 40, D = 110, yy = ly(0.7), C = { x: a, y: yy, dir: 1 }, deep = FORM === 'wide' ? -0.9 : -0.2;
      yield* all(glide(E, a, yy), glide(Y, Math.min(b, a + D * sAt(yy)), yy));
      E.look = Y.look = 'sis';
      const place = dir => { const s = sAt(C.y), back = dir > 0 ? E : Y, lead = dir > 0 ? Y : E; back.x = C.x; back.y = C.y; lead.x = C.x + dir * D * s; lead.y = C.y; E.dir = Y.dir = dir; };
      setPose(E, HOLDF); setPose(Y, HOLDB); E.trail = Y.trail = true;
      yield* along(C, [[a, yy], [lerp(a, b, 0.45), ly(deep)], [b - D * PS, ly(0.5)]], { speed: 230, pose: false, on: () => place(1) });
      E.trail = Y.trail = false; setPose(E, POSE.idle); setPose(Y, POSE.idle); yield* wait(0.35);
      // … and back: now the elder is ahead
      C.x = Y.x; C.y = Y.y; setPose(Y, HOLDF); setPose(E, HOLDB); E.trail = Y.trail = true;
      const mx = (a + b) / 2;
      yield* along(C, [[C.x, C.y], [lerp(a, b, 0.7), ly(0.95)], [mx + D * PS * 0.5, ly(0.6)]], { speed: 230, pose: false, on: () => place(-1) });
      E.trail = Y.trail = false;
      // a twirl under her sister's arm
      E.dir = 1; Y.dir = -1; setPose(E, () => ({ aR: [2.45, 0.3], aL: [0.3, 0.2], smile: 1 }));
      yield* all(spin(Y, 2, 1.7), tween(1.7, k => { Y.x = lerp(Y.x, E.x + 84 * E.s, 0.1); }));
      say(Y, 'יחד!'); E.look = Y.look = 'child'; yield* glide(Y, E.x + 112 * E.s, Y.y, { dur: 0.5 }); Y.dir = -1;
      yield* all(curtsy(E), curtsy(Y, 0.2));
    }
    function* aMagic(kind){
      const z = zone(), sx = clamp(zx(0.5), z[0] + 150 * PS, z[1] - 150 * PS), sy = ly(-0.3), k = KINDS.indexOf(kind) >= 0 ? kind : KINDS[sculptN++ % 4];
      if (SC){ SC.until = 0; SC.fast = true; }
      yield* all(glide(E, sx - 132 * PS, ly(0.5)), glide(Y, sx + 128 * PS, ly(0.8)));
      E.dir = 1; Y.dir = -1; E.look = Y.look = { x: sx, gy: 0.1 };
      let u = 0; setPose(E, () => POSE.cast(u));
      yield* tween(0.75, q => { u = q * 0.5; E.magic = q; });
      let h = handOf(E); env.burst('flake', h[0], h[1], 14, { v0: 30, v1: 120, g: 30, r: 7, layer: 1 });
      SC = { kind: k, x: sx, y: sy, s: 1.75 * sAt(sy), grow: 0, melt: 0, until: T + 30 };
      env.fern(sx, sy + 4, 84 * PS);
      yield* tween(1.9, q => { SC.grow = q; h = handOf(E);
        const tx = sx + rnd(-20, 20) * SC.s, ty = sy - rnd(20, 100) * SC.s * q; env.part({ x: h[0], y: h[1], vx: (tx - h[0]) / 0.45, vy: (ty - h[1]) / 0.45, life: 0.45, r: rnd(4, 7), spr: pick(['sparkC', 'spark', 'cyan']), add: true, layer: 1 });
        if (Math.random() < 0.4) env.part({ x: tx, y: ty, vy: -18, life: 0.7, r: rnd(4, 8), spr: 'sparkC', add: true, tw: 10, layer: 1 }); });
      sparkle(sx, sy - 66 * SC.s, 18, { v1: 120 });
      setPose(Y, POSE.cheer); say(Y, pick(['איזה יופי!', 'קסם של קרח!']));
      yield* tween(0.55, q => { u = 0.5 + q * 0.5; E.magic = 1 - q; });
      E.look = 'child'; yield* curtsy(E); setPose(Y, POSE.idle);
    }
    function* aRibbon(){
      yield* all(glide(E, zx(0.4), ly(0.6)), glide(Y, zx(0.68), ly(0.85)));
      E.dir = 1; Y.dir = -1; E.look = { x: E.x, gy: -0.8 }; Y.look = { x: E.x, gy: -0.9 };
      let u = 0; setPose(E, () => { const q = POSE.cast(u); q.aL = [0.3 + 1.9 * Math.min(1, Math.sin(clamp01(u) * PI) * 1.6), 0.25]; return q; });
      yield* tween(0.8, q => { u = q * 0.5; E.magic = q; });
      const h = handOf(E); env.ribbon(h[0], h[1] - 8); env.burst('flake', h[0], h[1], 16, { v0: 30, v1: 130, g: 20, r: 7, layer: 1 });
      setPose(Y, () => ({ aR: [2.3, 0.2], aL: [0.3, 0.3], gy: -0.9, ht: -0.14, open: 0.5, brow: 0.9, smile: 0.8 })); say(Y, 'תראי את הזוהר!');
      yield* tween(2.5, () => { if (Math.random() < 0.5){ const hh = handOf(E); env.part({ x: hh[0] + rnd(-8, 8), y: hh[1], vy: -rnd(60, 160), vx: rnd(-20, 20), life: 1, r: rnd(4, 8), spr: pick(['sparkG', 'sparkP', 'sparkC']), add: true, tw: 8, layer: 1 }); } });
      yield* tween(0.6, q => { u = 0.5 + 0.5 * q; E.magic = 1 - q; });
      E.look = 'sis'; setPose(Y, POSE.cheer); yield* wait(1.1); setPose(Y, POSE.idle);
    }
    function* throwAt(a, b, how){
      let u = 0; setPose(a, () => POSE.scoop(u)); yield* tween(0.7, k => { u = k; });
      env.burst('flake', a.x + a.dir * 20 * a.s, a.y - 8, 5, { arc: [-PI, 0], v1: 60, g: 140, r: 4, layer: 1 });
      u = 0; setPose(a, () => POSE.windup(u)); yield* tween(0.45, k => { u = k * 0.6; });
      const h = handOf(a), duck = how === 'duck';
      const ball = { x0: h[0], y0: h[1], x1: duck ? b.x + a.dir * 130 * PS : b.x - a.dir * 12 * b.s, y1: duck ? b.y - 4 : b.y - 128 * b.s, h: (duck ? 30 : 46) * PS, t0: T, dur: duck ? 0.8 : 0.6, r: 7 * a.s };
      BALLS.push(ball);
      yield* all(tween(0.5, k => { u = 0.6 + 0.4 * k; }), (function*(){
        let v = 0;
        if (duck){ yield* wait(0.1); setPose(b, () => { const q = Math.sin(v * PI); return { crouch: 0.9 * q, bend: 0.22 * q, aL: [0.9, -1.3 * q], aR: [0.9, -1.3 * q], open: 0.5, joy: 1, smile: 1 }; }); yield* tween(0.95, k => { v = k; }); }
        else if (how === 'magic'){ yield* wait(0.12); setPose(b, () => ({ aR: [1.75, 0.15], aL: [0.3, 0.2], smile: 1, brow: 0.5 })); b.magic = 1; yield* wait(0.24); ball.dead = true; yield* tween(0.7, k => { b.magic = 1 - k; }); }
        else { yield* wait(0.6); setPose(b, () => { const q = Math.sin(v * PI); return { lean: -0.16 * q, joy: 1, open: 0.7, smile: 1, aL: [0.75, 0.4], aR: [0.75, 0.4], bob: 3 * Math.abs(Math.sin(v * 12)) }; }); yield* tween(1.0, k => { v = k; }); }
        setPose(b, POSE.idle);
      })());
      setPose(a, POSE.idle);
    }
    function* aSnowball(){
      yield* all(glide(E, zx(0.12), ly(0.7)), glide(Y, zx(0.88), ly(0.82)));
      E.dir = 1; Y.dir = -1; E.look = Y.look = 'sis';
      yield* throwAt(Y, E, 'hit'); yield* throwAt(E, Y, 'duck'); yield* throwAt(Y, E, 'magic');
      setPose(E, POSE.cheer); setPose(Y, POSE.cheer); say(E, 'יש!'); if (env.olaf.ready && !env.olaf.hidden) env.olaf.hop();
      yield* wait(1.3);
    }
    function* scoopTo(p){
      let u = 0; setPose(p, () => POSE.scoop(u)); yield* tween(0.8, k => { u = k; });
      if (HEAP) BALLS.push({ x0: p.x + p.dir * 30 * p.s, y0: p.y - 70 * p.s, x1: HEAP.x, y1: HEAP.y - 40 * PS * HEAP.k, h: 34 * PS, t0: T, dur: 0.45, r: 9 * p.s, onEnd: () => { if (HEAP) HEAP.k = Math.min(1, HEAP.k + 0.18); } });
      setPose(p, POSE.idle); yield* wait(0.3);
    }
    function* aSnowman(){
      const o = env.olaf; if (!o.ready || o.down){ yield* aWave(); return; }
      olafHold = true; o.set(o.x, false);
      const z = zone(), fy = ly(0.92), dx = 104 * PS, ox = clamp(o.x, Math.min(z[0] + dx, z[1] - dx), Math.max(z[1] - dx + 30, z[0] + dx)), x0 = o.x;
      if (Math.abs(ox - x0) > 4){ yield* tween(Math.abs(ox - x0) / (90 * Math.max(0.6, AS)), k => { o.set(lerp(x0, ox, k), true); }); o.set(ox, false); }
      E.look = Y.look = { x: ox, gy: 0.5 };
      o.flop(); HEAP = { x: ox, y: o.y - 2, k: 0.28 };
      setPose(Y, () => ({ aL: [1.5, -1.7], aR: [1.5, -1.7], open: 0.8, brow: 1, smile: 0 })); say(Y, 'אופס!');
      yield* wait(0.9);
      yield* all(glide(E, ox - dx, fy), glide(Y, ox + dx, fy));
      E.dir = 1; Y.dir = -1;
      for (let i = 0; i < 2; i++) yield* all(scoopTo(E), (function*(){ yield* wait(0.25); yield* scoopTo(Y); })());
      let u = 0; setPose(E, () => POSE.cast(u));
      yield* tween(0.9, k => { u = k * 0.5; E.magic = k; if (HEAP && Math.random() < 0.7){ const a = rnd(0, TAU); env.part({ x: HEAP.x + Math.cos(a) * 50 * PS, y: HEAP.y - 40 * PS + Math.sin(a) * 34 * PS, vx: -Math.sin(a) * 60, vy: Math.cos(a) * 40 - 20, life: 0.6, r: rnd(4, 7), spr: pick(['sparkC', 'spark']), add: true, layer: 1 }); } });
      o.pop(); const k0 = HEAP ? HEAP.k : 0;
      yield* tween(0.5, k => { if (HEAP) HEAP.k = k0 * (1 - k); u = 0.5 + 0.5 * k; E.magic = 1 - k; });
      HEAP = null; setPose(E, POSE.cheer); setPose(Y, POSE.cheer); say(Y, 'יש!'); env.after(1.0, () => { if (!dead) o.sway(); });
      yield* wait(1.9); olafHold = false;
    }
    function* aWaltz(){
      const z = zone(), cx0 = zx(0.5), cy = ly(0.55), Rr = 64, drift = Math.min(130 * PS, (z[1] - z[0]) * 0.2);
      yield* all(glide(E, cx0 - Rr * PS, cy), glide(Y, cx0 + Rr * PS, cy));
      E.dir = 1; Y.dir = -1; E.look = Y.look = 'sis';
      yield* all(curtsy(E), curtsy(Y, 0.15));
      let wz = 1; const W = t => ({ aR: [lerp(0.5, 1.35, wz), -0.25 * wz], aL: [1.1, 0.9], lean: 0.05 * Math.sin(t * 2.1), bob: 2 * Math.abs(Math.sin(t * 2.1)), flare: 0.55, smile: 1, ht: 0.08 * Math.sin(t * 2.1) });
      setPose(E, W); setPose(Y, W); E.trail = Y.trail = true; env.after(2.5, () => { if (!dead) env.surge(); });
      yield* tween(8.5, k => {
        const th = smooth(k) * TAU * 2.5, c = cx0 + Math.sin(k * TAU) * drift, r = Rr * sAt(cy), co = Math.cos(th), si = Math.sin(th);
        E.x = c - co * r; E.y = cy - si * r * 0.3; Y.x = c + co * r; Y.y = cy + si * r * 0.3; wz = Math.abs(co);
        if (Math.abs(co) > 0.12){ E.dir = co > 0 ? 1 : -1; Y.dir = -E.dir; }
        if (Math.random() < 0.35) env.part({ x: c + rnd(-1, 1) * r * 1.3, y: cy + rnd(-10, 6), vy: -rnd(10, 40), life: 0.9, r: rnd(3, 7), spr: pick(SPK), add: true, tw: 9, layer: 1 });
      });
      E.trail = Y.trail = false; E.dir = E.x < Y.x ? 1 : -1; Y.dir = -E.dir;
      yield* all(curtsy(E), curtsy(Y));
    }
    function* aPet(){
      const who = (petN++ % 2 ? FOX : CUB) || CUB || FOX; if (!who){ yield* aWave(); return; }
      const px = inZone(zx(0.46)), py = ly(-0.1); let there = false; AVX = px;
      who.held = true;
      trick(who, (function*(){ who.P = Object.assign({}, who.base); yield* walkTo(who, px, py, 130 * AS, 11); who.dir = -1; there = true; if (who === CUB) who.P.stand = 1; else who.P.sit = 1;
        while (who.held){ if (who === CUB) who.P.paw = 0.5 + 0.5 * Math.sin(T * 6); else who.P.tail = 0.4 * Math.sin(T * 7); yield; } who.P = Object.assign({}, who.base); })());
      yield* all(glide(Y, px - 84 * PS, ly(0.15)), glide(E, px + 130 * PS, ly(0.6)));
      Y.dir = 1; E.dir = -1; E.look = Y.look = { x: px, gy: 0.6 };
      let guard = 0; while (!there && guard < 9){ guard += DT; yield; }
      let u = 0; setPose(Y, () => POSE.pet(u));
      yield* tween(0.6, k => { u = k * 0.5; });
      yield* tween(2.8, k => { u = 0.5 + 0.02 * Math.sin(k * 40); if (Math.random() < 0.07) env.part({ x: who.x + rnd(-14, 14), y: who.y - 60 * who.s, vy: -34, vx: rnd(-8, 8), life: 1.2, r: 7, spr: 'pink', add: true, layer: 1 }); });
      yield* tween(0.5, k => { u = 0.5 + 0.5 * k; });
      who.held = false; Y.look = 'child'; setPose(Y, POSE.wave); yield* wait(1.3);
    }
    function* aSleigh(){
      if (!TR || TR.busy) return; TR.busy = true;
      const bx = TR.x - 20 * TR.ss, by = TR.y + 14;
      E.look = Y.look = null;
      yield* all(glide(E, bx - 30 * PS, by, { speed: 320 }), glide(Y, bx + 30 * PS, by + 5, { speed: 320 }));
      sparkle(TR.x, TR.y - 44 * TR.ss, 14, { v1: 110 }); E.gone = Y.gone = true; TR.riders = true;
      yield* wait(0.5);
      TR.moving = true; const v = 210 * Math.max(0.6, AS), x0 = TR.x, out = DW + TR.len + 40;
      const bells = () => { if (Math.random() < 0.25) env.part({ x: TR.x - 50 * TR.ss, y: TR.y - rnd(4, 30) * TR.ss, vx: -30, vy: -rnd(4, 20), life: 0.9, r: rnd(3, 6), spr: 'sparkY', add: true, tw: 10, layer: 1 }); };
      yield* tween((out - x0) / v * 1.3, k => { TR.x = lerp(x0, out, k * k); bells(); });
      TR.x = -TR.len - 40;
      yield* tween((TR.px + TR.len + 40) / v * 1.25, k => { TR.x = lerp(-TR.len - 40, TR.px, outQ(k)); bells(); });
      TR.moving = false; yield* wait(0.4);
      TR.riders = false; E.gone = Y.gone = false; E.x = bx - 30 * PS; E.y = by; Y.x = bx + 30 * PS; Y.y = by + 5; E.px = Y.px = null; sparkle(TR.x, TR.y - 44 * TR.ss, 12);
      TR.busy = false;
      const he = home(E), hy = home(Y); yield* all(glide(E, he[0], he[1]), glide(Y, hy[0], hy[1])); E.look = 'child'; Y.look = 'sis';
    }
    function* aCome(pt){
      const p = Math.abs(E.x - pt.x) < Math.abs(Y.x - pt.x) ? E : Y, q = sis(p), x = inZone(pt.x), y = clamp(pt.y, ly(FORM === 'wide' ? -1.4 : -0.3), ly(1));
      p.look = q.look = null;
      yield* all((function*(){ yield* glide(p, x, y, { speed: 340 }); p.look = 'child'; yield* spin(p, 1, 0.9); setPose(p, POSE.wave); })(),
                 (function*(){ yield* wait(0.3); yield* glide(q, inZone(x + (q.x > x ? 1 : -1) * 130 * PS), clamp(y + 8, ly(0), ly(1))); q.look = 'sis'; })());
      yield* wait(1.4);
    }
    function* aReact(p){
      const q = sis(p); p.look = 'child'; q.look = 'sis'; q.dir = p.x >= q.x ? 1 : -1;
      say(p); sparkle(p.x, p.y - 120 * p.s, 18, { v1: 120, g: 20 }); setPose(q, POSE.cheer);
      if (p.tapN++ % 2 === (p === E ? 0 : 1)) yield* curtsy(p); else yield* spin(p, 1, 1.0);
      setPose(q, POSE.idle); yield* wait(0.3);
    }
    const ACTS = { wave: aWave, skate: aSkate, duet: aDuet, magic: aMagic, ribbon: aRibbon, snowball: aSnowball, snowman: aSnowman, waltz: aWaltz, pet: aPet, sleigh: aSleigh, come: aCome, react: aReact };
    const ORDER = ['skate', 'magic', 'duet', 'snowball', 'waltz', 'pet', 'ribbon', 'snowman', 'sleigh', 'wave'];

    // ── the director ──
    let main = null, mainName = '', restAt = 1.2, lastAct = '', bag = [], firstDone = false, pendingCall = null, idleLook = 3;
    function settle(){ for (const p of [E, Y]){ p.air = 0; p.trail = false; p.autoDir = false; p.magic = 0; setPose(p, POSE.idle); } E.look = 'sis'; Y.look = 'child'; AVX = null; }
    function cancelMain(){
      main = null; mainName = ''; BALLS.length = 0; HEAP = null;
      for (const p of [E, Y]){ if (p.gone){ p.gone = false; const h = home(p); p.x = h[0]; p.y = h[1]; p.px = null; } }
      if (olafHold){ olafHold = false; if (env.olaf.ready && env.olaf.down) env.olaf.pop(); }
      if (TR){ TR.busy = false; TR.moving = false; TR.riders = false; TR.x = TR.px; }
      for (const a of ANIMALS) if (a.held){ a.held = false; a.co = null; a.busy = false; a.P = Object.assign({}, a.base); }
      settle();
    }
    function startMain(name, arg){ if (!ACTS[name]) return false; cancelMain(); if (ZS.length > 1 && name !== 'react' && name !== 'come' && name !== 'snowman' && Math.random() < 0.4) zi = (zi + 1) % ZS.length; mainName = name; main = ACTS[name](arg); return true; }
    function nextAct(){
      if (!firstDone){ firstDone = true; return 'wave'; }
      if (!bag.length){ bag = ORDER.slice(); for (let i = bag.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)), t = bag[i]; bag[i] = bag[j]; bag[j] = t; } if (bag[0] === lastAct) bag.push(bag.shift()); }
      return bag.shift();
    }
    function direct(auto){
      if (main){ let done = false; try { done = main.next().done; } catch (e){ console.error(e); done = true; cancelMain(); } if (done){ main = null; lastAct = mainName; mainName = ''; restAt = T + rnd(1.4, 3.2); settle(); } return; }
      if (pendingCall){ const pc = pendingCall; pendingCall = null; startMain('come', pc); return; }
      if (auto && T > restAt){ startMain(nextAct()); return; }
      if (T > idleLook){ idleLook = T + rnd(2.5, 5); const p = Math.random() < 0.5 ? E : Y; p.look = p.look === 'sis' ? 'child' : 'sis'; }
    }

    // ══════════════════════════════════════════════════════════════════════
    // THE ANIMALS
    // ══════════════════════════════════════════════════════════════════════
    const ANIMALS = [];
    let BEAR = null, CUB = null, FOX = null, OWL = null, NAR = null, TR = null;
    const SEALS = [], ORCAS = [], HARES = [];
    function animal(name, o){
      const a = Object.assign({ kind: 'animal', name, x: 0, y: 0, y0: 0, s: 1, s0: 1, dir: 1, air: 0, t: rnd(0, 9), bp: rnd(2.6, 4.6), base: {}, P: {}, co: null, busy: false, held: false, hw: 30, hh: 40, shw: 30, water: false, flat: false, n: 0 }, o);
      a.P = Object.assign({}, a.base); ANIMALS.push(a); return a;
    }
    const trick = (a, gen) => { a.co = gen; a.busy = true; };
    function* walkTo(a, x, y, speed, rate){
      const x0 = a.x, y0 = a.y, d = Math.hypot(x - x0, (y - y0) * 2); if (d < 2) return; if (Math.abs(x - x0) > 3) a.dir = x > x0 ? 1 : -1;
      a.P.walk = a.P.walk || 0; yield* tween(d / Math.max(4, speed), k => { a.x = lerp(x0, x, k); a.y = lerp(y0, y, k); a.P.walk += DT * (rate || 6); }); a.P.walk = undefined;
    }
    function paintLand(g, a, fn){
      const P = a.P; g.fillStyle = 'rgba(20,38,92,0.17)'; g.beginPath(); g.ellipse(a.x, a.y + 1, a.shw * a.s, Math.max(2, a.shw * a.s * 0.13), 0, 0, TAU); g.fill();
      P.x = a.x; P.y = a.y - a.air; P.s = a.s; P.dir = a.dir; P.t = a.t; P.blink = (a.t % a.bp) < 0.14 ? 1 : 0; fn(g, P);
    }
    const snowPuff = (x, y, n, r) => { env.burst('puff', x, y, n, { arc: [-PI, 0], v1: 50, g: 20, r: r || 10, layer: 1, a: 0.75, life: 0.7 }); env.burst('flake', x, y, n, { arc: [-PI, 0], v0: 20, v1: 90, g: 150, r: 4.5, layer: 1 }); };
    const splash = (x, y, k) => { env.burst('puff', x, y, Math.round(8 * k), { arc: [-PI * 0.9, -PI * 0.1], v0: 30, v1: 120 * k, g: 200, r: 9 * k, layer: 1, a: 0.85, life: 0.7 }); env.burst('flake', x, y, Math.round(8 * k), { arc: [-PI * 0.9, -PI * 0.1], v0: 40, v1: 150 * k, g: 260, r: 3.5, layer: 1 }); };

    function buildAnimals(){
      // the polar bear
      BEAR = animal('bear', { hw: 70, hh: 86, shw: 62,
        life: function*(){ const a = BEAR; for (;;){
          yield* walkTo(a, rnd(R.bear[0], R.bear[1]), R.bearY, 22 * AS, 4.2);
          const r = Math.random();
          if (r < 0.45){ a.P.sit = 1; yield* wait(rnd(4, 7)); a.P.sit = 0; }
          else if (r < 0.8){ yield* tween(rnd(2.5, 4), k => { a.P.sniff = Math.sin(k * PI); }); a.P.sniff = 0; }
          else yield* wait(rnd(1, 2.4)); } },
        trick: function*(){ const a = BEAR; a.P = { stand: 1 }; env.part({ x: a.x + a.dir * 34 * a.s, y: a.y - 96 * a.s, vx: a.dir * 26, vy: -10, life: 1.3, r: 10, spr: 'puff', a: 0.45, grow: 2, layer: 1 });
          yield* tween(2.4, k => { a.P.paw = 0.5 + 0.5 * Math.sin(k * 16); }); a.P = {}; },
        paint(g){ paintLand(g, BEAR, IA.bear); } });
      // her cub
      const cubSlide = function*(){ const a = CUB; a.P = { cub: true }; const room = a.dir > 0 ? R.bear[1] + 120 * AS - a.x : a.x - (R.bear[0] - 60 * AS); if (room < 200 * AS) a.dir = -a.dir;
        yield* walkTo(a, a.x + a.dir * 60 * AS, a.y, 120 * AS, 13); a.P.slide = 1; snowPuff(a.x, a.y - 4, 4, 7);
        const x0 = a.x, d = a.dir * 190 * AS; let lx = a.x;
        yield* tween(1.7, k => { a.x = x0 + d * outQ(k); if (Math.abs(a.x - lx) > 10){ env.mark(lx, a.y + 1, a.x, a.y + 1, 3, 0.3); lx = a.x; } if (k < 0.6 && Math.random() < 0.4) env.part({ x: a.x - a.dir * 20 * a.s, y: a.y - 3, vx: -a.dir * 30, vy: -20, g: 120, life: 0.5, r: 4, spr: 'flake', layer: 1 }); });
        yield* wait(0.7); a.P.slide = 0; };
      const cubBall = function*(){ const a = CUB; a.P = { cub: true }; const room = a.dir > 0 ? R.bear[1] + 100 * AS - a.x : a.x - (R.bear[0] - 40 * AS); if (room < 170 * AS) a.dir = -a.dir;
        const x0 = a.x, d = a.dir * 150 * AS; a.ball = { x: 0, y: a.y, r: 3 * AS }; a.P.walk = 0;
        yield* tween(5.2, k => { a.x = x0 + d * k; a.P.walk += DT * 8; a.ball.r = lerp(3, 15, k) * a.s / 0.56; a.ball.x = a.x + a.dir * (42 * a.s + a.ball.r); a.ball.rot = k * 9; });
        a.P.walk = undefined; a.P.sit = 1; yield* wait(rnd(3, 5)); a.P.sit = 0; if (a.ball){ snowPuff(a.ball.x, a.ball.y - a.ball.r, 6, 9); a.ball = null; } };
      const cubStand = function*(){ const a = CUB; a.P = { cub: true, stand: 1 }; yield* tween(2.6, k => { a.P.paw = 0.5 + 0.5 * Math.sin(k * 18); if (Math.random() < 0.06) env.part({ x: a.x + rnd(-20, 20), y: a.y - 90 * a.s, vy: 24, life: 1, r: 4, spr: 'flake', rot: 1, vr: 2, layer: 1 }); }); a.P = { cub: true }; };
      CUB = animal('cub', { base: { cub: true }, hw: 44, hh: 62, shw: 42,
        life: function*(){ const a = CUB; for (;;){ const r = Math.random();
          if (Math.abs(a.y - (R.bearY + 12)) > 4) yield* walkTo(a, clamp(a.x, R.bear[0], R.bear[1]), R.bearY + 12, 70 * AS, 9);
          if (r < 0.3) yield* cubSlide(); else if (r < 0.5) yield* cubBall(); else if (r < 0.64) yield* cubStand();
          else { yield* walkTo(a, clamp(BEAR.x + rnd(-110, 110) * AS, R.bear[0] - 30 * AS, R.bear[1] + 60 * AS), R.bearY + 12, 42 * AS, 7.5); a.P.sit = 1; yield* wait(rnd(2, 4)); a.P.sit = 0; } } },
        trick: function*(){ const a = CUB; if (a.ball){ snowPuff(a.ball.x, a.ball.y - a.ball.r, 6, 9); a.ball = null; } if (a.n++ % 2 === 0) yield* cubSlide(); else yield* cubStand(); },
        paint(g){ const a = CUB; paintLand(g, a, IA.bear); if (a.ball){ const b = a.ball; g.fillStyle = '#c4d8f4'; g.beginPath(); g.arc(b.x, b.y - b.r, b.r, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(b.x - b.r * 0.16, b.y - b.r * 1.16, b.r * 0.8, 0, TAU); g.fill();
          g.strokeStyle = 'rgba(150,180,225,0.6)'; g.lineWidth = 1; g.beginPath(); g.arc(b.x, b.y - b.r, b.r * 0.55, b.rot, b.rot + 1.6); g.stroke(); } } });
      CUB.slide = cubSlide; CUB.roll = cubBall; CUB.stand = cubStand;
      // the arctic fox
      const pounce = function*(){ const a = FOX; a.P = {}; const room = a.dir > 0 ? R.fox[1] - a.x : a.x - R.fox[0]; if (room < 80 * AS) a.dir = -a.dir;
        yield* tween(0.4, k => { a.P.pitch = 0.2 * k; a.P.tuck = 0.3 * k; });
        const x0 = a.x, d = a.dir * 70 * a.s;
        yield* tween(0.72, k => { a.x = x0 + d * k; a.air = Math.sin(k * PI) * 52 * a.s; a.P.pitch = lerp(-0.55, 1.15, k); a.P.tuck = Math.sin(k * PI); a.P.tail = -0.5; });
        a.air = 6 * a.s; snowPuff(a.x + a.dir * 34 * a.s, a.y - 2, 8, 11);
        yield* tween(0.9, k => { a.P.pitch = 1.15; a.P.tuck = 0.2; a.P.tail = 0.5 * Math.sin(k * 26); });
        yield* tween(0.25, k => { a.P.pitch = 1.15 * (1 - k); a.air = 6 * a.s * (1 - k); }); a.air = 0; a.P = {};
        env.burst('flake', a.x + a.dir * 30 * a.s, a.y - 40 * a.s, 8, { v1: 70, g: 120, r: 4, layer: 1 }); yield* wait(0.5); };
      FOX = animal('fox', { hw: 48, hh: 60, shw: 40,
        life: function*(){ const a = FOX; for (;;){
          yield* walkTo(a, rnd(R.fox[0], R.fox[1]), R.foxY, 58 * AS, 9);
          const r = Math.random();
          if (r < 0.45){ a.P.sit = 1; yield* tween(rnd(3, 6), k => { a.P.tail = 0.3 * Math.sin(k * 20); }); a.P.sit = 0; a.P.tail = 0; }
          else if (r < 0.75) yield* pounce(); else yield* wait(rnd(0.8, 2)); } },
        trick: pounce, pounce, reset(){ FOX.air = 0; }, paint(g){ paintLand(g, FOX, IA.fox); } });
      // the seals, on the ice at the channel's edge
      const mkSeal = i => { const a = animal('seal' + (i + 1), { hw: 50, hh: 50, shw: 44, dip: 0,
        clap: function*(){ yield* tween(0.3, k => { a.P.up = k; }); a.P.clap = 0; yield* tween(2.3, () => { a.P.clap += DT * 15; }); a.P.clap = undefined; yield* tween(0.3, k => { a.P.up = 1 - k; }); },
        ball: function*(){ yield* tween(0.3, k => { a.P.up = k; }); a.P.ball = 1; yield* tween(4, k => { a.P.ballY = Math.abs(Math.sin(k * 20)) * 16 * (1 - k * 0.5); });
          a.P.ball = 0; snowPuff(a.x + a.dir * 44 * a.s, a.y - 60 * a.s, 5, 7); yield* tween(0.3, k => { a.P.up = 1 - k; }); },
        dive: function*(){ const y0 = a.y, edge = WY + 5; a.P.up = 0; yield* tween(0.9, k => { a.y = lerp(y0, edge, k); a.P.wave = 1; }, smooth);
          splash(a.x, WY, 0.8); yield* tween(0.45, k => { a.dip = k; }); a.gone = true; yield* wait(rnd(1.6, 3));
          a.gone = false; splash(a.x, WY, 0.7); a.P.up = 0.6; yield* tween(0.5, k => { a.dip = 1 - k; }); a.dip = 0;
          let ly0 = a.y; yield* tween(0.9, k => { a.y = lerp(edge, y0, outQ(k)); a.P.up = 0.6 * (1 - k); if (a.y - ly0 > 3){ env.mark(a.x, ly0, a.x, a.y, 5, 0.2); ly0 = a.y; } }); a.P.wave = 0; },
        life: function*(){ for (;;){ a.P = {}; yield* wait(rnd(3, 8)); const r = Math.random(); if (r < 0.34) yield* a.clap(); else if (r < 0.62) yield* a.ball(); else if (r < 0.8) yield* a.dive(); else { a.P.up = 0.5; a.P.wave = 1; yield* wait(1.6); } } },
        reset(){ a.P = {}; a.dip = 0; a.gone = false; a.y = a.y0; },
        trick: function*(){ a.reset(); const n = a.n++ % 3; if (n === 0) yield* a.clap(); else if (n === 1) yield* a.ball(); else yield* a.dive(); },
        paint(g){ if (a.gone) return; if (a.dip > 0){ g.save(); g.beginPath(); g.rect(a.x - 80 * a.s, a.y - 120 * a.s, 160 * a.s, 120 * a.s + 2); g.clip(); const P = a.P; P.x = a.x; P.y = a.y + a.dip * 44 * a.s; P.s = a.s; P.dir = a.dir; P.t = a.t; IA.seal(g, P); g.restore(); } else paintLand(g, a, IA.seal); } }); SEALS.push(a); return a; };
      mkSeal(0); mkSeal(1);
      // the orcas in the channel
      const mkOrca = i => { const a = animal('orca' + (i + 1), { water: true, hw: 46, hh: 44, mode: 'fin', sink: 0, rot: 0, cy: 0,
        breach: function*(){ const s = a.s, Lx = 150 * s; if (a.dir > 0 ? a.x + Lx > R.orca[1] : a.x - Lx < R.orca[0]) a.dir = -a.dir;
          yield* tween(0.4, k => { a.sink = k; }); a.mode = 'body'; const x0 = a.x; let in1 = false, in2 = false;
          yield* tween(1.5, k => { a.x = x0 + a.dir * Lx * k; a.cy = WY + 40 * s - Math.sin(k * PI) * 104 * s; a.rot = lerp(-1.1, 1.1, k);
            if (!in1 && k > 0.1){ in1 = true; splash(x0 + a.dir * 20 * s, WY, 1.1); } if (!in2 && k > 0.82){ in2 = true; splash(a.x + a.dir * 30 * s, WY, 1.5); } });
          a.mode = 'fin'; a.sink = 1; yield* wait(0.7); yield* tween(0.6, k => { a.sink = 1 - k; }); },
        spyhop: function*(){ const s = a.s; yield* tween(0.4, k => { a.sink = k; }); a.mode = 'body'; a.rot = -PI / 2; splash(a.x, WY, 0.6);
          yield* tween(0.7, k => { a.cy = lerp(WY + 120 * s, WY + 18 * s, backOut(k)); }); a.open = 1;
          yield* tween(2.4, k => { a.rot = -PI / 2 + Math.sin(k * 9) * 0.09; a.cy = WY + 18 * s + Math.sin(k * 14) * 3 * s; }); a.open = 0;
          yield* tween(0.6, k => { a.cy = lerp(WY + 18 * s, WY + 124 * s, k * k); }); splash(a.x, WY, 0.5); a.mode = 'fin'; a.sink = 1; yield* wait(0.5); yield* tween(0.6, k => { a.sink = 1 - k; }); },
        slap: function*(){ const s = a.s; yield* tween(0.4, k => { a.sink = k; }); a.mode = 'body'; a.rot = 1.3;
          yield* tween(0.5, k => { a.cy = lerp(WY + 130 * s, WY + 58 * s, outQ(k)); });
          for (let n = 0; n < 2; n++){ yield* tween(0.16, k => { a.rot = lerp(1.3, 0.5, k); a.fl = 0.5 * k; }); splash(a.x - a.dir * 78 * s, WY, 1.2); yield* tween(0.5, k => { a.rot = lerp(0.5, 1.3, smooth(k)); a.fl = 0.5 * (1 - k); }); }
          yield* tween(0.5, k => { a.cy = lerp(WY + 58 * s, WY + 134 * s, k * k); }); a.mode = 'fin'; a.sink = 1; a.rot = 0; yield* wait(0.5); yield* tween(0.6, k => { a.sink = 1 - k; }); },
        life: function*(){ for (;;){
          const tx = rnd(R.orca[0], R.orca[1]), nd = tx > a.x ? 1 : -1;
          if (nd !== a.dir){ yield* tween(0.5, k => { a.sink = k; }); a.dir = nd; yield* tween(0.5, k => { a.sink = 1 - k; }); }
          const x0 = a.x; yield* tween(Math.abs(tx - x0) / (30 * Math.max(0.6, AS)) + 0.1, k => { a.x = lerp(x0, tx, k); a.sink = 0.12 + 0.12 * Math.sin(a.t * 1.3); });
          if (Math.random() < 0.45) yield* a.trick(); else yield* wait(rnd(0.5, 2)); } },
        reset(){ a.mode = 'fin'; a.open = 0; a.fl = 0; a.rot = 0; },
        trick: function*(){ a.reset(); const n = a.n++ % 3; if (n === 0) yield* a.breach(); else if (n === 1) yield* a.spyhop(); else yield* a.slap(); },
        paint(g){ const s = a.s;
          if (a.mode === 'fin'){ if (a.sink >= 0.98) return; g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.ellipse(a.x - a.dir * 16 * s, WY + 1, 44 * s, 2.2, 0, 0, TAU); g.fill();
            g.save(); g.translate(a.x, WY); g.scale(1, 1 - a.sink); IA.orcaFin(g, { x: 0, y: 0, s, dir: a.dir }); g.restore(); return; }
          g.save(); g.beginPath(); g.rect(a.x - 260 * s, WY - 320 * s, 520 * s, 320 * s); g.clip(); IA.orca(g, { x: a.x, y: a.cy, s, dir: a.dir, rot: a.rot, t: a.t, open: a.open, fluke: a.fl || 0 }); g.restore();
          g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(a.x, WY + 1, 40 * s, 2.4, 0, 0, TAU); g.fill(); } }); ORCAS.push(a); return a; };
      mkOrca(0); mkOrca(1);
      // the narwhal: now and then the head and the tusk
      NAR = animal('narwhal', { water: true, hw: 50, hh: 50, up: 0, sway: 0,
        rise: function*(spark){ const a = NAR; a.x = rnd(lerp(R.orca[0], R.orca[1], 0.55), R.orca[1]); a.dir = Math.random() < 0.5 ? 1 : -1; splash(a.x, WY, 0.5);
          yield* tween(0.8, k => { a.up = backOut(k); }); if (spark) sparkle(a.x + a.dir * 66 * a.s, WY - 60 * a.s, 12, { col: 'sparkC' });
          yield* tween(2.8, k => { a.sway = Math.sin(k * 12) * 0.1; }); yield* tween(0.7, k => { a.up = 1 - k * k; }); a.up = 0; },
        life: function*(){ for (;;){ yield* wait(rnd(12, 24)); yield* NAR.rise(false); } },
        trick: function*(){ NAR.up = 0; yield* NAR.rise(true); },
        paint(g){ const a = NAR, s = a.s; if (a.up < 0.02) return; g.save(); g.beginPath(); g.rect(a.x - 160 * s, WY - 200 * s, 320 * s, 200 * s); g.clip();
          IA.narwhal(g, { x: a.x - a.dir * 20 * s, y: WY + (1 - a.up) * 70 * s + 22 * s, s, dir: a.dir, rot: -0.62 + a.sway, t: a.t }); g.restore();
          g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(a.x, WY + 1, 30 * s, 2, 0, 0, TAU); g.fill(); } });
      // the snowy owl: the lodge's roof, the edge of the ice
      const flyTo = function*(i){ const a = OWL, p = R.perch[i], x0 = a.x, y0 = a.y, d = Math.hypot(p[0] - x0, p[1] - y0); a.dir = p[0] > x0 ? 1 : -1; a.P = { fly: 1 }; a.perch = i;
        yield* tween(Math.max(1.2, d / 150), k => { a.x = lerp(x0, p[0], k); a.y = lerp(y0, p[1], k) - Math.sin(k * PI) * (36 + d * 0.12); a.P.flap = Math.sin(a.t * 10); }, smooth); a.x = p[0]; a.y = p[1]; a.P = {}; };
      OWL = animal('owl', { hw: 26, hh: 52, shw: 0, perch: 0, flat: true,
        life: function*(){ const a = OWL; for (;;){ yield* tween(rnd(16, 30), () => { a.P.hx = Math.sin(a.t * 0.5) * 0.9; }); yield* flyTo(a.perch ? 0 : 1); } },
        trick: function*(){ const a = OWL; a.P = {}; say({ P: { out: { top: [a.x, a.y - 50 * a.s] } } }, 'הוּ־הוּ!'); yield* tween(0.9, k => { a.P.puff = Math.sin(k * PI * 2) > 0 ? 1 : 0; }); yield* flyTo(a.perch ? 0 : 1); },
        paint(g){ const a = OWL, P = a.P; P.x = a.x; P.y = a.y; P.s = a.s; P.dir = a.dir; P.t = a.t; P.blink = (a.t % a.bp) < 0.16 ? 1 : 0; IA.owl(g, P); } });
      // the hares at the lodge's feet
      const mkHare = i => { const a = animal('hare' + (i + 1), { hw: 22, hh: 36, shw: 15, flat: true,
        hops: function*(n, fast){ for (let j = 0; j < n; j++){ if (a.dir > 0 ? a.x > R.hare[1] - 30 : a.x < R.hare[0] + 30) a.dir = -a.dir; const x0 = a.x, d = a.dir * 36 * a.s;
          yield* tween(fast ? 0.3 : 0.42, k => { a.x = x0 + d * k; a.air = Math.sin(k * PI) * 13 * a.s; a.P.hop = Math.sin(k * PI); }); a.air = 0; a.P.hop = 0; yield* wait(fast ? 0.05 : 0.16); } },
        life: function*(){ for (;;){ a.P = {}; yield* wait(rnd(2, 5)); if (Math.random() < 0.4){ a.P.stand = 1; a.P.ear = 0.3; yield* wait(rnd(1.5, 3)); a.P = {}; } else { if (Math.random() < 0.4) a.dir = -a.dir; yield* a.hops(2 + Math.floor(Math.random() * 3)); } } },
        trick: function*(){ a.P = {}; yield* a.hops(4, true); a.P.stand = 1; a.P.ear = 0.3; yield* wait(1.4); a.P = {}; },
        paint(g){ paintLand(g, a, IA.hare); } }); HARES.push(a); return a; };
      mkHare(0); mkHare(1);
    }

    // ── the reindeer and the sleigh, waiting at the foot of the palace ──
    const RIDER = [{ out: {} }, { out: {} }];
    // standing still they are one picture, painted once (the two reindeer are the dearest thing to draw here)
    let TRC = null;
    const TRD = { get y(){ return TR ? TR.y : -1; }, paint(g){
      if (!TR) return;
      const still = !TR.moving && !TR.riders && TR.graze === 0 && (TR.t % 3.4) > 0.14 && ((TR.t + 1) % 3.4) > 0.14;
      if (!still){ paintTrain(g, TR.x, TR.y); return; }
      if (!TRC){ const q = Math.max(1, 2 * env.S), w = TR.len + 24, h = 150 * TR.rs + 16; TRC = { c: bakeSprite(w, h, 64 * TR.ss + 12, h - 8, q, gg => paintTrain(gg, 0, 0)), w, h, ox: 64 * TR.ss + 12, oy: h - 8 }; }
      g.drawImage(TRC.c, TR.x - TRC.ox, TR.y - TRC.oy, TRC.w, TRC.h); } };
    function paintTrain(g, x, y){
      const ss = TR.ss, rs = TR.rs;
      g.fillStyle = 'rgba(20,38,92,0.16)'; g.beginPath(); g.ellipse(x, y + 1, 58 * ss, 4 * ss, 0, 0, TAU); g.fill();
      for (let i = TR.n - 1; i >= 0; i--){ const rx = x + 70 * ss + 54 * rs + i * 86 * rs;
        g.fillStyle = 'rgba(20,38,92,0.16)'; g.beginPath(); g.ellipse(rx, y + 1, 40 * rs, 4 * rs, 0, 0, TAU); g.fill();
        g.strokeStyle = '#d8344a'; g.lineWidth = 1.6 * rs; g.beginPath(); g.moveTo(x + 46 * ss, y - 22 * ss); g.lineTo(rx + 6 * rs, y - 62 * rs); g.stroke();
        IA.reindeer(g, { x: rx, y, s: rs, dir: 1, t: TR.t + i * 1.7, walk: TR.moving ? TR.wp + i * 1.3 : undefined, head: TR.moving ? 0 : (i === 0 ? TR.graze : 0), harness: true, blink: ((TR.t + i) % 3.4) < 0.14 ? 1 : 0 }); }
      if (TR.riders) paintRiders(g, x, y);
      g.drawImage(SLSPR, x - 64 * ss, y - 58 * ss, 128 * ss, 64 * ss);
    }
    function paintRiders(g, x, y){
      const ss = TR.ss, ps = 0.5 * ss;
      g.save(); g.beginPath(); g.rect(x - 90 * ss, y - 400 * ss, 180 * ss, 371 * ss); g.clip();
      for (let i = 0; i < 2; i++){ const q = i === 0 ? POSE.wave(TR.t) : POSE.cheer(TR.t), P = RIDER[i]; Object.assign(P, q, { x: x + (i === 0 ? -33 : 11) * ss, y: y + 24 * ss, s: ps, dir: 1, t: TR.t, hr: -0.8, ck: -0.7, sk: 0, blink: 0 }); IP.draw(g, i === 0 ? 'elder' : 'younger', P); }
      g.restore();
    }

    // ══════════════════════════════════════════════════════════════════════
    // LAYOUT · STEP · DRAW · TAPS
    // ══════════════════════════════════════════════════════════════════════
    function layout(){
      DW = env.DW; FORM = env.form; LN = env.lane; PS = env.ps; AS = PS / 1.32; ZS = env.zones; zi = Math.min(zi, ZS.length - 1);
      const ch = env.ch, pal = env.pal, lod = env.lodge, cw = ch.x1 - ch.x0, far = 0.4 + 0.6 * AS;
      SLY = Math.max(ch.y1 + 10, pal.base + 10); WY = ch.y1 - 6;
      R = { bear: [ch.x0 + 30 * AS, ch.x0 + cw * 0.4], bearY: SLY + 30, fox: [ch.x0 + cw * 0.74, Math.min(DW - 40, ch.x1 + 60 * AS)], foxY: SLY + 42, sealX: [ch.x0 + cw * 0.56, ch.x0 + cw * 0.69], sealY: SLY + 10,
            orca: [ch.x0 + 70 * far, ch.x1 - 70 * far], hare: [18, Math.max(70, ch.x0 - 26)], hareY: env.SHORE + 12, perch: [[lod.x, lod.y - 103 * lod.s], [ch.x0 + cw * 0.06, SLY + 4]] };
      if (!ANIMALS.length) buildAnimals();
      const big = cw > 420;
      const put = (a, x, y, s, on) => { a.x = x; a.y = a.y0 = y; a.s = a.s0 = s; a.off = on === false; a.co = null; a.busy = false; a.held = false; a.air = 0; a.P = Object.assign({}, a.base); };
      put(BEAR, lerp(R.bear[0], R.bear[1], 0.6), R.bearY, 0.8 * AS); put(CUB, lerp(R.bear[0], R.bear[1], 0.2), R.bearY + 12, 0.56 * AS); CUB.ball = null;
      put(FOX, lerp(R.fox[0], R.fox[1], 0.4), R.foxY, 0.85 * AS);
      put(SEALS[0], R.sealX[0], R.sealY, 0.85 * AS); SEALS[0].dir = -1; put(SEALS[1], R.sealX[1], R.sealY + 4, 0.8 * AS, big); for (const s of SEALS){ s.dip = 0; s.gone = false; }
      put(ORCAS[0], lerp(R.orca[0], R.orca[1], 0.3), WY, 0.62 * far); put(ORCAS[1], lerp(R.orca[0], R.orca[1], 0.75), WY, 0.52 * far, big); for (const o of ORCAS){ o.mode = 'fin'; o.sink = 0; }
      put(NAR, R.orca[1], WY, 0.6 * far); NAR.up = 0;
      put(OWL, R.perch[0][0], R.perch[0][1], 0.62 * (0.5 + 0.5 * AS)); OWL.perch = 0;
      put(HARES[0], lerp(R.hare[0], R.hare[1], 0.3), R.hareY, 0.62 * (0.5 + 0.5 * AS)); put(HARES[1], lerp(R.hare[0], R.hare[1], 0.7), R.hareY + 8, 0.66 * (0.5 + 0.5 * AS), R.hare[1] - R.hare[0] > 150); HARES[1].dir = -1;
      // the sleigh and its reindeer
      const ss = 1.45 * AS, rs = 0.9 * AS, n = FORM === 'wide' ? 2 : 1, len = 70 * ss + 54 * rs + (n - 1) * 86 * rs + 62 * rs, px = DW - 20 - len;
      if (!SLSPR) SLSPR = bakeSprite(128, 64, 64, 58, 2.5, g => IW.sleigh(g));
      TRC = null;
      TR = { x: px, px, y: SLY, ss, rs, n, len: len + 64 * ss, t: TR ? TR.t : 0, wp: 0, moving: false, riders: false, busy: false, graze: 0, grazeAt: 4 };
      main = null; cancelMain(); pendingCall = null; SC = null;
      for (const p of [E, Y]){ const h = home(p); p.x = h[0]; p.y = h[1]; p.px = null; p.s = sAt(p.y); } E.dir = 1; Y.dir = -1;
      if (env.olaf.ready){ const z = zone(); env.olaf.set(clamp(Y.x + 104 * PS, z[0] + 20, z[1] - 10), false); }
      laid = true;
    }

    function step(dt, auto){
      if (dead || !laid) return; DT = dt; T += dt;
      direct(auto);
      stepPrincess(E, dt); stepPrincess(Y, dt); stepProps(dt);
      for (let i = 0; i < ANIMALS.length; i++){ const a = ANIMALS[i]; if (a.off) continue; a.t += dt;
        if (!a.co){ a.co = a.life(); a.busy = false; }
        let done = false; try { done = a.co.next().done; } catch (e){ console.error(e); done = true; a.P = Object.assign({}, a.base); }
        if (done){ a.co = null; a.busy = false; }
        if (!a.water && !a.flat) a.s = a.s0 * env.depthK(a.y) / env.depthK(a.y0); }
      if (TR){ TR.t += dt; if (TR.moving) TR.wp += dt * 9; else if (TR.t > TR.grazeAt){ const u = (TR.t - TR.grazeAt) / 5; TR.graze = u < 1 ? 0.62 * Math.sin(u * PI) : 0; if (u > 1) TR.grazeAt = TR.t + rnd(5, 12); } }
      // Olaf ambles along the front, beside the younger sister
      const o = env.olaf;
      if (o.ready && !o.hidden && !olafHold){
        const z = zone(), tx = clamp(Y.gone ? o.x : Y.x + olafSide * 104 * PS, z[0] + 10, z[1] + 20), d = tx - o.x;
        const clear = c => !(SC && Math.abs(c - SC.x) < 60 * SC.s) && !(AVX !== null && Math.abs(c - AVX) < 120 * PS);
        if (olafWalk){ if (Math.abs(d) < 8) olafWalk = false; }
        else if ((Math.abs(d) > 84 * PS || !clear(o.x)) && !Y.gone && Math.abs(Y.vx) < 60){
          // the side of her he is on already — unless there is no room there, or her sister stands there
          let sd = o.x >= Y.x ? 1 : -1; const ok = q => { const c = Y.x + q * 104 * PS; return c > z[0] + 10 && c < z[1] + 20 && Math.abs(c - E.x) > 80 * PS && clear(c); };
          if (!ok(sd) && ok(-sd)) sd = -sd; olafSide = sd; olafWalk = true; }
        if (olafWalk) o.set(o.x + Math.sign(d) * Math.min(Math.abs(d), 80 * Math.max(0.6, AS) * dt), true); else if (o.walking) o.set(o.x, false);
        if (!olafWalk && T > olafSway){ olafSway = T + rnd(9, 17); o.sway(); }
      }
    }

    const ORD = [];
    function draw(g, layer){
      if (dead || !laid || layer !== 1) return;
      for (let i = 0; i < ANIMALS.length; i++){ const a = ANIMALS[i]; if (a.water && !a.off) a.paint(g); }
      ORD.length = 0; ORD.push(TRD, SCD, HEAPD, E, Y);
      for (let i = 0; i < ANIMALS.length; i++){ const a = ANIMALS[i]; if (!a.water && !a.off) ORD.push(a); }
      for (let i = 1; i < ORD.length; i++){ const it = ORD[i], y = it.y; let j = i - 1; while (j >= 0 && ORD[j].y > y){ ORD[j + 1] = ORD[j]; j--; } ORD[j + 1] = it; }
      for (let i = 0; i < ORD.length; i++) ORD[i].paint(g);
      if (BALLS.length) paintBalls(g);
    }
    // ── THE SISTERS KEEP THEIR OWN LIGHT ──
    // The scene lays the hour's veil over the whole cast (a deep blue at night: everybody on canvas M is dimmed to
    // about half), and the snowman, who is DOM, gets none of it — so beside him the two stars of the scene looked dull.
    // Most of the veil is taken off them again: each sister is painted once more on a scratch canvas, whatever stands
    // IN FRONT of her is cut out of that picture, and it is laid back over the veiled one at LIFT (0 = as dark as the
    // animals, 1 = no veil at all; what is left ties them to the hour). By day there is no veil and nothing is done.
    const LIFT = 0.82, AURA = 0.3;
    let SCR = null, lifted = 0;
    function scratch(w, h){
      if (!SCR){ SCR = document.createElement('canvas'); SCR.width = SCR.height = 16; }
      if (SCR.width < w || SCR.height < h){ SCR.width = Math.max(SCR.width, w); SCR.height = Math.max(SCR.height, h); }
      const sg = SCR.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, w, h); return sg;
    }
    // about where a thing of the depth order is painted [x0, y0, x1, y1] — generous: it only says who may cover whom
    const rectOf = it => it === E || it === Y ? [it.x - 135 * it.s, it.y - it.air - 252 * it.s, it.x + 135 * it.s, it.y + 8 * it.s]
      : it === TRD ? (TR ? [TR.x - 96 * TR.ss, TR.y - 170 * Math.max(TR.rs, TR.ss), TR.x + TR.len, TR.y + 8] : null)
      : it === SCD ? (SC ? [SC.x - 76 * SC.s, SC.y - 128 * SC.s, SC.x + 76 * SC.s, SC.y + 6] : null)
      : it === HEAPD ? (HEAP ? [HEAP.x - 60 * PS, HEAP.y - 76 * PS, HEAP.x + 60 * PS, HEAP.y + 6] : null)
      : (b => [b[0] - b[2] * 2, b[1] - b[3] * 2, b[0] + b[2] * 2, b[1] + b[3] * 1.6])(boxOf(it));
    function relight(g){
      const L = env.look; lifted = 0;
      if (!L || !L.tint || L.tint[3] < 0.02 || !g.getTransform) return;
      const m = g.getTransform();
      const lift = (r, i, fn) => {
        const x0 = Math.floor(m.a * r[0] + m.e), y0 = Math.floor(m.d * r[1] + m.f), w = Math.ceil(m.a * (r[2] - r[0])) + 2, h = Math.ceil(m.d * (r[3] - r[1])) + 2;
        if (w < 4 || h < 4 || w > 4096 || h > 4096) return;
        const sg = scratch(w, h); sg.setTransform(m.a, 0, 0, m.d, m.e - x0, m.f - y0);
        fn(sg);
        sg.globalCompositeOperation = 'destination-out';                                   // … minus what stands in front of her
        for (let j = i + 1; j < ORD.length; j++){ const b = rectOf(ORD[j]); if (b && b[0] < r[2] && b[2] > r[0] && b[1] < r[3] && b[3] > r[1]) ORD[j].paint(sg); }
        sg.globalCompositeOperation = 'source-over';
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = LIFT; g.drawImage(SCR, 0, 0, w, h, x0, y0, w, h); g.restore(); lifted++;
      };
      for (let i = 0; i < ORD.length; i++){ const p = ORD[i];
        if ((p === E || p === Y) && !p.gone) lift(rectOf(p), i, sg => IP.draw(sg, p.who, p.P));
        else if (p === TRD && TR && TR.riders){ const ss = TR.ss;                              // in the sleigh: the two riders, minus the sleigh's side
          lift([TR.x - 92 * ss, TR.y - 130 * ss, TR.x + 92 * ss, TR.y - 27 * ss], i, sg => { paintRiders(sg, TR.x, TR.y); sg.globalCompositeOperation = 'destination-out'; sg.drawImage(SLSPR, TR.x - 64 * ss, TR.y - 58 * ss, 128 * ss, 64 * ss); }); }
      }
      // … and a soft light of her own BEHIND each of them (under everything on this canvas), as strong as the hour is dark
      const nk = Math.min(1, L.tint[3] / 0.44), spr = env.spr;
      g.save(); g.globalCompositeOperation = 'destination-over';
      for (const p of [E, Y]){ if (p.gone) continue; const al = IP.alpha ? IP.alpha(p.who) : 1, rx = 132 * p.s, ry = 150 * p.s;
        g.globalAlpha = AURA * nk * al * (0.9 + 0.1 * Math.sin(T * 1.3 + p.ph)); g.drawImage(p === E ? spr.cyan : spr.gold, p.x - rx, p.y - p.air - 112 * p.s - ry, rx * 2, ry * 2); }
      g.restore();
    }
    // what shines by itself (drawn after the hour's light has been laid over the cast)
    function glow(g, layer){
      if (dead || !laid || layer !== 1) return;
      relight(g);
      const L = env.look, spr = env.spr; g.globalCompositeOperation = 'lighter';
      if (SC){ const r = 86 * SC.s, a = (0.22 + 0.3 * (L ? L.glow || 0 : 0)) * SC.grow * (1 - SC.melt) * (0.85 + 0.15 * Math.sin(T * 2.2)); g.globalAlpha = clamp01(a); g.drawImage(spr.cyan, SC.x - r, SC.y - 60 * SC.s - r, r * 2, r * 2); }
      for (const p of [E, Y]){ if (p.gone) continue;
        if (p.magic > 0.02){ const h = handOf(p), r = 30 * p.s * p.magic; g.globalAlpha = 0.9 * p.magic; g.drawImage(spr.cyan, h[0] - r, h[1] - r, r * 2, r * 2); const r2 = 14 * p.s * (0.8 + 0.2 * Math.sin(T * 20)); g.drawImage(spr.sparkC, h[0] - r2, h[1] - r2, r2 * 2, r2 * 2); }
        const tw = Math.sin(T * 1.7 + p.ph); if (tw > 0.72){ const t = topOf(p), r = 9 * p.s; g.globalAlpha = (tw - 0.72) / 0.28; g.drawImage(spr.spark, t[0] - r, t[1] + 9 * p.s - r, r * 2, r * 2); } }
      if (TR && L){ const a = 0.25 + 0.6 * (1 - (L.day || 0)), r = 16 * TR.ss; g.globalAlpha = a; g.drawImage(spr.gold, TR.x + 44 * TR.ss - r, TR.y - 38 * TR.ss - r, r * 2, r * 2); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }

    // ── taps ──
    const boxOf = a => {
      if (a.kind === 'princess') return [a.x, a.y - 104 * a.s, 44 * a.s, 108 * a.s];
      if (a.water) return [a.x, WY - a.hh * a.s * 0.5, Math.max(26, a.hw * a.s), Math.max(22, a.hh * a.s * 0.5 + 8)];
      return [a.x, a.y - a.air - a.hh * a.s * 0.5, Math.max(24, a.hw * a.s), Math.max(20, a.hh * a.s * 0.5 + 3)];
    };
    const inBox = (b, x, y) => Math.abs(x - b[0]) <= b[2] && Math.abs(y - b[1]) <= b[3];
    const trBox = () => [TR.x + (TR.len - 64 * TR.ss) / 2 - 32 * TR.ss, TR.y - 44 * TR.rs, TR.len / 2, 50 * TR.rs];
    function tap(x, y){
      if (dead || !laid) return false;
      const o = env.olaf;
      if (o.ready && !o.hidden && Math.abs(x - o.x) < Math.max(24, o.w * 0.75) && y < o.y + 6 && y > o.y - o.h - 4){ if (!o.busy) o.hop(); return 'olaf'; }
      const hits = [];
      for (const p of [E, Y]) if (!p.gone && inBox(boxOf(p), x, y)) hits.push(p);
      for (const a of ANIMALS){ if (a.off || a.gone || (a === NAR && a.up < 0.4)) continue; if (inBox(boxOf(a), x, y)) hits.push(a); }
      if (SC && SC.grow > 0.9 && !SC.melt && Math.abs(x - SC.x) < 50 * SC.s && y < SC.y + 4 && y > SC.y - 120 * SC.s) hits.push({ kind: 'sculpture', y: SC.y });
      if (hits.length){
        hits.sort((a, b) => (b.water ? 0 : b.y) - (a.water ? 0 : a.y)); const a = hits[0];
        if (a.kind === 'sculpture'){ sparkle(SC.x, SC.y - 60 * SC.s, 20, { v1: 130, col: 'sparkC' }); SC.until = Math.min(SC.until, T + 6); return 'sculpture'; }
        if (a.kind === 'princess'){ startMain('react', a); return a.name; }
        if (!a.busy && !a.held){ if (a.reset) a.reset(); trick(a, a.trick()); } else sparkle(x, y, 6);
        return a.name;
      }
      if (TR && !TR.busy && inBox(trBox(), x, y)){ sparkle(TR.x + 44 * TR.ss, TR.y - 38 * TR.ss, 10, { col: 'sparkY' }); if (!E.gone) startMain('sleigh'); return 'sleigh'; }
      const ch = env.ch;
      if (x > ch.x0 && x < ch.x1 && y > ch.y0 - 8 && y < ch.y1 + 2){ let best = null; for (const a of ORCAS) if (!a.off && !a.busy && (!best || Math.abs(a.x - x) < Math.abs(best.x - x))) best = a; if (best) trick(best, best.trick()); else splash(x, WY, 0.5); return 'water'; }
      return false;
    }
    // a tap on the bare ice: one of the sisters comes skating
    function call(x, y){
      if (dead || !laid || E.gone || y < SLY + 20 || y > LN.y1 + 30) return false;
      const z = ZS.findIndex(q => x >= q[0] - 30 && x <= q[1] + 30); if (z < 0) return false;
      sparkle(x, y, 8, { col: 'sparkC', v1: 60 });
      if (!main || mainName === 'wave' || mainName === 'come'){ zi = z; startMain('come', { x, y }); } else if (z === zi) pendingCall = { x, y };
      return true;
    }
    function act(name, arg){
      if (dead || !laid) return false;
      if (name === 'stop' || name === 'idle'){ cancelMain(); restAt = T + 2; return true; }
      if (ACTS[name]){ if (name === 'react') arg = arg === 'younger' ? Y : E; if (name === 'come') arg = arg || { x: zx(0.5), y: ly(0.5) }; return startMain(name, arg); }
      const one = { bear: BEAR, cub: CUB, fox: FOX, owl: OWL, narwhal: NAR, seal: SEALS[0], seal2: SEALS[1], orca: ORCAS[0], orca2: ORCAS[1], hare: HARES[0], hare2: HARES[1] }[name];
      if (!one || one.off || one.held) return false;
      const fn = arg && typeof one[arg] === 'function' && ['life', 'paint', 'trick', 'reset'].indexOf(arg) < 0 ? one[arg] : one.trick;
      one.P = Object.assign({}, one.base); one.air = 0; if (one.reset) one.reset();
      trick(one, fn()); if (name === 'bear' && !arg && CUB && !CUB.held && !CUB.busy){ CUB.P = { cub: true }; trick(CUB, CUB.trick()); }
      return true;
    }
    function list(){
      const out = [], add = (name, kind, b, busy, hidden) => out.push({ name, kind, x: b[0], y: b[1], w: b[2] * 2, h: b[3] * 2, busy: !!busy, hidden: !!hidden });
      for (const p of [E, Y]) add(p.name, 'princess', boxOf(p), !!mainName, p.gone);
      for (const a of ANIMALS) if (!a.off) add(a.name, 'animal', boxOf(a), a.busy, a.gone || (a === NAR && a.up < 0.4));
      if (TR) add('sleigh', 'prop', trBox(), TR.busy, false);
      if (SC) add('sculpture', 'prop', [SC.x, SC.y - 60 * SC.s, 50 * SC.s, 60 * SC.s], false, false);
      return out;
    }
    const state = () => ({ act: mainName, last: lastAct, zone: zi, sculpture: SC ? SC.kind : '', heap: !!HEAP, balls: BALLS.length, riders: !!(TR && TR.riders), pending: !!pendingCall, lifted, lift: LIFT,
                           elder: { x: E.x, y: E.y, s: E.s, dir: E.dir, gone: E.gone, top: topOf(E) }, younger: { x: Y.x, y: Y.y, s: Y.s, dir: Y.dir, gone: Y.gone, top: topOf(Y) } });
    function destroy(){ dead = true; main = null; BALLS.length = 0; ANIMALS.length = 0; SC = null; HEAP = null; TR = null; SCR = null; }

    return { layout, step, draw, glow, tap, call, act, list, state, idle: () => !main, destroy };
  }

  window.IceCast = { make };
})();
