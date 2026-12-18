# 🦕 Volcano Valley — `backgrounds/dinosaurs/`

The **dinosaurs** theme of the game (`_BG_THEMES.dinosaurs = 'dinosaurs4'` in `game/js/themes.js`). Everything that belongs to this scene only is in this folder.

| What | Where |
|---|---|
| Scene module (the file the game loads) | `dinosaurs4.bg.js` |
| Dev harness (open it in a browser) | `dinosaurs4.html` |
| Its own rigs | `rigs/` — `bronto.js`, `dev_armored.html`, `dev_bipeds.html`, `dev_flyers.html`, `dev_giants.html`, `hatch.js`, `para.js`, `ptero.js`, `raptor.js`, `stego.js`, `trex.js`, `trike.js` |
| Loads from other folders | `../characters/kpop/chibi-walker.js`, `../shared/kit.js` |
| The game's look over it | `game/skins/dinosaurs.skin.css`, `aids/dinosaurs.aids.js` |
| Tests | `tests/test_dinosaurs4.py` |
| Dev scripts | `tools/` — `_verify_dinosaurs4.py` |
| Earlier versions | `../legacy/dinosaurs/` |

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## dinosaurs4.bg.js — Volcano Valley 4 (the 🦕 theme, rebuilt from scratch, 2026-11, v10.25)

Theme `dinosaurs` → `dinosaurs4` (`_BG_THEMES`). Harness: `dinosaurs4.html`
(seven hour keys, Pause, Fast ×20, a family of each kind, Ptero, Egg, Erupt,
Storm, Swimmer, Trick, Restart); stills: `_verify_dinosaurs4.py`; tests:
`tests/test_dinosaurs4.py`. ONE canvas, a responsive design space (`DH` 900,
`DW` 400–2400) and baked layers repainted only when the look signature moves
(`repaintIfNeeded`): the sky strip, FAR (two hazy ranges, a table mountain,
THE VOLCANO `paintVolcano`), GROUND (the jungle line, three meadows
`paintBand`, the lake, palms / tree ferns / cycads, rocks, fern clumps, a
fallen log), the front bank, four frond sprites and the vignette. The game
card hugs the LEFT in this theme (`game/skins/dinosaurs.skin.css`), so the
volcano stands on the RIGHT — crater at ~77 % of the width, its left foot at
~56 % (a test holds it clear of the card).

A day is `DAY_SEC` = 240 s through eight keys (`KEYS`: dawn, morning, noon,
golden, sunset, dusk, night ×2): the sun comes up on the right edge, passes
over the crater and sinks behind the volcano's left shoulder; `L.lava` makes
the fire light the cone at night; morning mist, stars, a moon, shooting stars,
fireflies.

Live: the volcano's fire (`drawVolcanoLive`: the lava lake, three glowing
streams with pulses running down `LAVA_CH`, a smoke plume, embers), the thread
of water down the table mountain, a far herd of long-neck silhouettes behind
the jungle line, far flocks of flyers, the lake (glints, ripples) with its
long-necked SWIMMER (`surface`: she comes up, looks about, squirts, sinks),
coconuts, dragonflies, pollen, and one capped particle pool (`FX`: lava,
spark, ash, dust, puff, drop, heart).

THE SHOWS — taps on the volcano alternate between them (`startShow`): an
ERUPTION (a 3-2-1 countdown over the crater, a lava fountain, lava bombs
thrown wide, an ash cloud, the ground shaking, `ERUPT_DUR` 8.2 s) and a METEOR
SHOWER (ten fiery streaks, flashes and dust beyond the ranges, `STORM_DUR`
7.6 s). Either way `panic()` sends every dinosaur for the nearest edge with a
startled hop and the pteranodon speeds away; nobody is spawned until the sky
has been quiet for 2.5 s (`showBusy`).

THE CAST are the `dinosaurs/rigs/` canvas rigs (below). Families (`KINDS`:
trex, raptor, bronto, para, stego, trike — `h` is the on-screen height, so the
species keep their true relative sizes) cross the valley in depth lanes at a
walk or a run with their young (`spawnHerd`; up to two families, one on a
narrow stage). Tricks on a schedule and on a tap: the rig's signature `pose`
(the T-rex's roar shakes the ground), a hop, the rarer fart (green puffs); a
tap also gives a new coat (`recolour`). The PTERANODON crosses the sky,
flapping and gliding, and may carry an EGG: it lets it go on the way (or when
tapped) — the egg falls, bounces, rests rocking, cracks and hatches, and the
BABY hops out and toddles off (`dropEgg` → `stepEgg` → `spawnBaby`); a tap on
a resting egg hatches it at once. Other taps: the lake → the swimmer (again:
she squirts), a palm → a coconut, the sun / moon → the next hour, the sky →
far flyers (a shooting star at night).

Narrow stages (`DW` < 1000) get a smaller volcano, four trees, a smaller cast
(`HS`) and small families. The frame governor draws every other frame on touch
devices and when frames run heavy. The K-pop trio (rumi, zoey and mira) strolls
the valley together every 2–4 min (first after ~45 s – 2¼ min; `_dino4.trio()`,
or the older `_dino4.rumi()`, forces one). `window._dino4`
exposes ready / tod / setTod / setSpeed / phase / look / layout / perf / taps,
the shows (erupt, storm, show, shows, nextShow, busy, shake), the cast
(everyone, herds, herd, spawn, clearHerds, auto, kinds, act, fly, ptero, lay,
egg, eggs, hatch, babies, roaring, panicked, hitAt), the lake (surface,
swimmer, ripples), coconuts / flocks / smoke / fxCount / shooting and the tap
targets (`sunXY`, `moonXY`, `volcanoXY`, `lakeXY`, `palmXY(i)`, `skyXY`). Skin
`dinosaurs`, aids `dinosaurs`.

**dinosaurs/rigs/ — the valley's cast.** On the savanna kit
(`shared/kit.js`, loaded first; three-bone IK legs with planted feet):
`trex.js` (TrexRig — pose ROAR), `raptor.js` (RaptorRig — a feathered sprinter,
pose CHIRP-HOP), `bronto.js` (BrontoRig — pose MUNCH AND CALL), `para.js`
(ParaRig — walks on four, runs on two, pose TRUMPET), `stego.js` (StegoRig —
pose PROUD WAG), `trike.js` (TrikeRig — pose SNORT AND STOMP), `ptero.js`
(PteroRig — in flight: `wt` wing beat, `glide`, `carry` + `feet(L)`, pose
SQUAWK) and `hatch.js` (EggRig — `wobble`, `crack`, `hatch`, `empty`; BabyRig —
the hatchling). Every ground rig is `{ draw(ctx, L, t), HEIGHT, WIDTH,
STRIDE, RUN_STRIDE, ACT_SECONDS, WALK_CPS, RUN_CPS, COATS, mouth(L) }` with
`L = { x, y, s, dir, ph, wt, moving, go, run, pose, tint, lit, coat }` — five
coats each. Dev pages: `dev_bipeds.html`, `dev_giants.html`,
`dev_armored.html`, `dev_flyers.html`. House style as the savanna rigs: one eye
in profile, a real mouth gap, no outlines.

The previous valley (`dinosaurs3.bg.js`, `dinosaurs3.html`, `legacy/dinosaurs/rigs/`) is
LEGACY, unloaded. Its section follows.
