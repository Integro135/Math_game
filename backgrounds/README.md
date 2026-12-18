# Backgrounds

The game's scenes. Every theme of the game is one **pack**: a canvas scene
module (`<pack>.bg.js`) that the game loads at run time, in a folder of its own
together with everything only that scene needs.

## The themes

| Theme | Key | Folder | Scene module | Harness | Tests |
|---|---|---|---|---|---|
| 🌌 Deep space | `galaxy` | [`space/`](space/README.md) | `space4.bg.js` | `space4.html` | `test_space4.py` |
| 🦄 Unicorn Valley | `girls` | [`unicorns/`](unicorns/README.md) | `unicorns4.bg.js` | `unicorns4.html` | `test_unicorns4.py` |
| 🐠 The coral reef | `reef` | [`reef/`](reef/README.md) | `reef4.bg.js` | `reef4.html` | `test_reef4.py`, `test_reef_station.py` |
| 🏙️ The city across the bay | `dubai` | [`dubai/`](dubai/README.md) | `dubai4.bg.js` | `dubai4.html` | `test_dubai4.py` |
| 🦁 The savanna | `savanna` | [`savanna/`](savanna/README.md) | `savanna2.bg.js` | `savanna2.html` | `test_savanna2.py` |
| 🦕 Volcano Valley | `dinosaurs` | [`dinosaurs/`](dinosaurs/README.md) | `dinosaurs4.bg.js` | `dinosaurs4.html` | `test_dinosaurs4.py` |
| ❄️ The crystal kingdom (the ice world) | `frozen` | [`aurora/`](aurora/README.md) | `aurora3.bg.js` | `aurora3.html` | `test_aurora3.py` |
| 🏝️ The island shore | `maldives` | [`maldives/`](maldives/README.md) | `maldives2.bg.js` | `maldives2.html` | — |
| 🍂 The golden grove | `autumn` | [`autumn/`](autumn/README.md) | `autumn.bg.js` | `autumn.html` | `test_autumn.py` |
| 🐱 The pet park | `petpark` | [`petpark/`](petpark/README.md) | `petpark.bg.js` | `petpark.html` | `test_petpark.py` |

Theme → pack is `_BG_THEMES` in `game/js/themes.js`. A pack's folder is its name
without the version digit (`space4` → `space/`); `game/js/bg-loader.js` finds
the module by that rule (`_bgFile`), so no path is written anywhere.

## What is where

| Folder | Holds |
|---|---|
| `<theme>/` (the ten above) | one scene: its module, its harness, its README, `rigs/`, `tools/` |
| [`shared/`](shared/README.md) | code that several scenes load: `kit.js` (the drawing kit), `critters.js` (bunnies, swans) |
| [`characters/`](characters/README.md) | guest characters that can visit any scene: the K-pop trio (`kpop/`), the ice sisters (`anna/`, `elza/`), `olaf/`, `princess/`, `pokemons/` |
| [`legacy/`](legacy/README.md) | retired scenes and their rigs. Nothing loads them |
| `tools/` | `_verify.py`: stills of any theme inside the real game |
| [`NEW_BACKGROUND_GUIDE.md`](NEW_BACKGROUND_GUIDE.md) | step by step: building a whole new pack (scene + skin + aids + wiring) |

Inside a theme folder:

| File | What it is |
|---|---|
| `<pack>.bg.js` | the scene module: the single source of truth, used by the game and by the harness |
| `<pack>.html` | thin dev harness: the scene alone in a browser, with buttons for its states |
| `README.md` | the scene's documentation: what is in it, timers, clicks, test hooks |
| `rigs/` | canvas rigs that only this scene draws (with their parade / dev pages) |
| `tools/` | dev scripts: stills, performance runs, bakes |

**Keeping it tidy**

- Nothing lies loose in `backgrounds/` except this file and the guide (`tests/test_layout.py` checks it).
- A file used by one scene lives in that scene's folder. Used by several: `shared/`. A character that can walk into any scene: `characters/`.
- A new version of a scene takes the old one's place in the theme folder; the old one moves to `legacy/<theme>/`.
- A scene loads its files relative to its own module (`BASE`, from `document.currentScript.src`), never by a path from the project root.
- Every folder has a `README.md`; a scene is documented in its own folder. In these docs, paths are written from `backgrounds/` (`shared/kit.js`, `reef/rigs/jelly.js`).

## How a background plugs into the game

The game side of the contract is `game/js/bg-loader.js` and `docs/architecture.md` §3.1:

```js
window.BACKGROUNDS = window.BACKGROUNDS || {};
window.BACKGROUNDS.<name> = {
  skin: '<name>',                 // → game/skins/<name>.skin.css (the game's look)
  aids: '<name>' | 'classic',     // → aids/<name>.aids.js (number-line/jar art)
  init({ stage }) {               // stage = the game's #stars-layer element
    /* mount everything inside stage */
    return function cleanup() { /* stop rAF, remove listeners & DOM */ };
  },
};
```

`loadBackground('<name>')` injects `backgrounds/<name>.bg.js`, swaps the skin
`<link>`, loads the aid variant, and runs the previous background's `cleanup()`.
Themes map to backgrounds in `applyTheme` (`game/js/themes.js`).

**Loading veil for slow scenes** (`game/js/bg-loader.js`): most backgrounds
appear instantly, but space2 compiles its WebGL2 ray-tracer and bakes the sky
before the first frame — up to ~20 s on a weak machine — which used to leave the
stage black with no sign of life. A scene marked `slowLoad: true` on its module
(and listed in `SLOW_BGS`, which also covers the very first load, before the
module object exists) gets a veil inside the stage: a dark space gradient, a
spinner, "טוֹעֲנִים אֶת הֶחָלָל…", and after 4 s a second line. The loader paints
it BEFORE calling `init()` (init is synchronous and would otherwise block the
paint), re-hangs it after the scene wipes the stage, and keeps it until the
scene calls `window.BG_LOADING.done()` from its first rendered frame — with a
45 s safety timeout, and a clear on theme-switch/unload. The veil is
`pointer-events:none` and lives in `#stars-layer`, so the game card stays
visible and playable while the backdrop loads. Scenes that don't opt in show no
veil at all.

**Responsive fit (2026-09-15).** The three 2026-09 scenes (reef2, dubai3,
maldives2) no longer cover-fit-and-crop a fixed 1600×900 design. The design
HEIGHT stays 900 and the design WIDTH follows the window's aspect
(`DW = round(900·W/H)`, clamped 400–2400; `S = H/900`, `OX = (W − DW·S)/2`),
so a phone gets a ~415-wide design, a portrait tablet ~675, a landscape tablet
~1200, a 16:9 desktop the original 1600 — nothing is cropped. Positions in the
code stay in 1600-space and go through an anchor: left things `x·k`, right
things `DW − (1600−x)·k`, middle things `DW/2 + (x−800)·k`, with
`k = min(1, DW/1600)` — positions slide toward their edge, sizes do not. reef2
additionally switches to a hand-composed NARROW layout below DW 1000
(`layoutNarrow`: one shelf each side, a stone in the middle, everything a
fraction of the width, fish homes and sizes in fractions too, 3 anemones);
dubai3 drops the Marina towers and the JBH below DW 820 and rebuilds the Burj
on the anchored axis (`layoutCity`); maldives2 drops its two medium palms
below DW 900 and shrinks the rest to half on a phone (`layoutBeach`). Each
rebuilds its layout in `resize()` when DW changes (an orientation flip), and
reports it through `_reef2.layout()` / `_dubai3.layout()` / `_mv2.layout()`.

---

## Porting checklist: standalone HTML → `.bg.js`

`savanna.bg.js` is the reference port — diff it against `savanna.html`'s harness
to see the seam. For each playground:

1. **Wrap the whole `<script>` body** in the module shape above. Everything that
   is global in the playground (`let CLOUDS…`, helper functions) moves inside
   `init`'s scope — the game loads several modules into one page, so top-level
   globals will collide.
2. **Create the canvas inside `stage`**, not on `document.body`:
   `stage.innerHTML=''` then `stage.appendChild(cv)`; keep
   `position:fixed;inset:0;width:100%;height:100%`.
3. **Move the click listener from the canvas to `document`** and filter out the
   game UI first (the game's form sits *above* the stage, so canvas clicks never
   fire). Copy the filter from `savanna.bg.js`:
   ```js
   if(e.target.closest('.wrap,button,input,#particles,.special-uni,#games-menu,#theme-menu,#sad-ov,#report-ov'))return;
   ```
4. **Keep references to every listener** (`resize`, `click`) and remove them in
   `cleanup()`; guard the rAF loop with a `stopped` flag and cancel the pending
   frame.
5. **Drop the harness chrome** — the Pause/Restart `#toggle` button belongs to
   the standalone page, not the scene.
6. **Add `game/skins/<name>.skin.css`** (palette / fonts / glass / `.wrap`
   position — see §3.2 of `docs/architecture.md` and the per-background "game column"
   notes below) and map a theme to `loadBackground('<name>')`.
7. **Keep a thin dev harness** (`<name>.html`) that just loads the module, like
   `savanna.html` — single source of truth, no copy-porting.

All scenes share the same internals, so the port is mechanical:
**static prerender** (offscreen canvas painted once per resize) + **dynamic
layer** (cheap per-frame draws) + **data arrays generated in an `init`/
`buildScene` step** + **envelope-driven actions** (smooth attack/decay factors,
never position jumps).

---

## Adding a new background

[`NEW_BACKGROUND_GUIDE.md`](NEW_BACKGROUND_GUIDE.md) walks through the whole pack: the scene module, the skin, the aid art, the harness and the wiring.
