# 🦁 The savanna — `backgrounds/savanna/`

The **savanna** theme of the game (`_BG_THEMES.savanna = 'savanna2'` in `game/js/themes.js`). Everything that belongs to this scene only is in this folder.

| What | Where |
|---|---|
| Scene module (the file the game loads) | `savanna2.bg.js` |
| Dev harness (open it in a browser) | `savanna2.html` |
| Its own rigs | `rigs/` — `cats.js`, `elephant.js`, `giraffe.js`, `ostrich.js`, `parade.html`, `zebra.js` |
| Loads from other folders | `../characters/kpop/chibi-walker.js` |
| The game's look over it | `game/skins/savanna.skin.css`, `aids/savanna.aids.js` |
| Tests | `tests/test_savanna2.py` |
| Dev scripts | `tools/` — `_verify_savanna2.py` |
| Earlier versions | `../legacy/savanna/` |

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

**savanna2.bg.js — the savanna, rebuilt from scratch (2026-11, v10.22).**
Harness: `savanna2.html` (seven hour keys, Pause, Fast ×20, a herd of each
kind, Roar, Trick, Birds, Restart); stills: `_verify_savanna2.py`. One canvas,
a responsive design space (`DH` 900, `DW` 400–2400 from the aspect ratio) and
five baked layers — sky strip, far (Kilimanjaro + hills), ground (plain,
waterhole, Pride Rock, baobab, acacias, termite mound), the front grass bank
and the vignette — repainted only when the look signature moves
(`repaintIfNeeded`). A day is `DAY_SEC` = 240 s through eight keys (`KEYS`:
dawn, morning, noon, golden, sunset, dusk, night ×2) with a hold at each;
sun and moon ride real arcs, stars + shooting stars + fireflies at night,
gold motes at dusk, clouds, bird flocks, pond glints and ripple rings.

THE CAST are the `savanna/rigs/` canvas rigs (below), loaded on demand
(`needScript`; `preload()` warms them). The PRIDE — lion, lioness, a teen
lioness and a cub — lives on Pride Rock: each paces its own range of the ridge
(`PRIDE_DEF`, `ridgeY`/`seatY`), the lion lingers at the tip of the ledge, a
smaller cat never settles on top of a bigger one (`crowded`), and two meeting
nose to nose raise a ❤️. HERDS (`KINDS`: zebra, ostrich, elephant, cheetah,
giraffe, lioness + real cubs) cross the plain in depth lanes, walking or at a
run, with young. Tricks on a schedule and on click: the rig's own `pose` (roar
/ yawn / pounce / crouch / bray / trumpet / long tongue / display squawk), a jump, the
cheetah's spin and the rarer fart (green puffs from `vent`); the lion's roar
shakes the ground layers. Clicks: an animal → a trick (the lion always roars),
the sun / moon / waterhole → the next hour, the baobab → a burst of birds, the
sky → a flock at that height.

Layout follows the screen: on a narrow stage (`DW` < 1000 — phones, portrait
tablets) the rock is LOW (`RKY` 0.38) so the pride stands below the game
panel, the cast shrinks (`PRS`, `HS`), the teen stays home under `DW` 560 and
only one herd crosses at a time; on a wide one the pride keeps to the clear
strip left of the game's `.wrap` panel when that strip can hold a lion
(`measureClear` → `clearX`). A frame governor draws every other frame on touch
devices and when frames run heavy. The K-pop trio (rumi, zoey, mira; `_sav2.trio()` sends them now) strolls the plain together every 2–4 min on
her own overlay layer. `window._sav2` exposes ready / tod / setTod / setSpeed /
phase / pride / herds / spawn / clearHerds / auto (false holds the scheduled
herds) / act / roaring / puffs / hearts / layout / perf and the click targets (`sunXY`, `moonXY`, `pondXY`, `baobabXY`,
`skyXY`) for the harness and the tests. Skin: `game/skins/savanna.skin.css`.
Aids: `savanna` (cheetah number-line rider + amber fruit jar). Tests:
`tests/test_savanna2.py` (the harness + one in-game class).

---

**savanna/rigs/ — the animals of savanna2.** `kit.js` (`window.SavKit`: the
shared palette, gradient, blob / taper / leg helpers, the one glossy eye, blush,
bowtie, ribbon, heart, sound rings) and one file per family: `cats.js`
(LionRig, LionessRig, CubRig, CheetahRig — one skeleton, four builds),
`zebra.js`, `giraffe.js`, `elephant.js`, `ostrich.js`. Every rig is
`{ draw(ctx, L, t), HEIGHT, WIDTH (half-width), STRIDE, RUN_STRIDE,
ACT_SECONDS }` and reads `L = { x, y, s, dir, ph, wt, moving, go, run, pose,
tint, lit, bowtie, ribbon }` — feet planted through stance, a real walk and a
real run per animal, lit by the hour through `L.lit`. House style: side view
with ONE eye, an open mouth is a real gap with a hinged jaw, no outlines, soft
gradients, lighter belly, rim light. `parade.html` lines them all up (still /
walk / run / pose).
