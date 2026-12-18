# Legacy: savanna — `backgrounds/legacy/savanna/`

**Nothing in this folder is loaded by the game.** It holds the first savanna and its animal rigs, kept for reference and for parts worth reusing.
The live scene is in `backgrounds/savanna/`.

Files:
- `savanna.bg.js`, `savanna.html`
- `rigs/` — `animals.html`, `cats.js`, `elephant.js`, `giraffe.js`, `lion.html`, `lion.js`, `ostrich.js`, `parade.html`, `rig-common.js`, `zebra.js`

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

**savanna.bg.js — LEGACY (unloaded since v10.22): Pride Rock through a full DAY CYCLE.** Harness:
`savanna.html` (Morning/Noon/Afternoon/Night jump the clock, Pause, Fast ×20).
A whole day takes `DAY_SEC` = 240 s: MORNING (pink-violet dawn, sun rising
right of Pride Rock), NOON (blue sky, small white sun high up), AFTERNOON (the
golden sunset, big orange sun sinking right, warm-tinted animals), NIGHT (deep
blue, moon with craters, twinkling + shooting stars, fireflies, blue-tinted
animals). Each look is a keyframe (`LOOKS`); every colour is interpolated
across a 0.12-day window around each phase boundary and the sky + scenery
layers are repainted as the palette drifts (`repaintIfNeeded`). Sun and moon
travel real arcs (`sunP`/`moonP`), ground shadows lean away from the sun and
fade at night; the waterhole catches whichever is up. Clicking the SUN, the
MOON or the WATERHOLE (always reachable under the game panel) tweens the clock
to the next phase centre.

Animals are the `legacy/savanna/rigs/` rigs (below), loaded on demand relative to
the module file (`needScript`; `preload()` warms them during the intro): the
resident PRIDE on Pride Rock (flush to the left edge, drawn behind the plain so
herds pass in front) — lion, lioness, medium lioness + cub with ribbons —
paces the ridge in staggered patrol ranges via the shared `ridgeY`; HERDS
(`KINDS`: zebra, ostrich, elephant, cheetah, giraffe, lionesses) cross the plain
in depth lanes, 2–5 strong with young, per-individual tints, up to two at once.
Acts on a schedule and on click (document listener + game-UI filter): the rig's
signature `pose` (roar / yawn / crouch / bray / graze / trumpet / head-bury), a
jump, the cheetah's tail-chase spin, and (rarer, ~1/3 as often) the FART — an
embarrassed shimmy with soft green puffs drifting off the rear (`vent` per
kind); the lion's roar fires shockwave rings + a screen shake, the elephant's
trumpet sound rings; ❤️ when two pride members meet face to face. Animals are
drawn on their own layer and tinted with the hour (`source-atop`). Ambient:
drifting clouds (dimmed at night), bird flocks by day, golden dust motes at
sunset, swaying foreground grass, and "rumi" strolling the plain every 2–4 min
(first after 1–3 min; her own overlay layer, stopped by `cleanup()`). It exposed `window._sav2` (tod/setTod/setSpeed/
phase/pride/herd/spawn/act) — the name savanna2 now owns. Skin:
`game/skins/savanna.skin.css`. Aids: `savanna` (cheetah number-line rider +
amber fruit jar).

---

**legacy/savanna/rigs/ — the animal rigs of the LEGACY savanna.bg.js (savanna2 draws `savanna/rigs/`).**
A new soft cartoon take on every savanna animal, each drawn on canvas in its
own file on top of `rig-common.js` (`window.SavRig`: gradients, `fluff` lobe
rings, round-jointed `leg`, big `eye`, `blink`, `shade` tints): `lion.js`
(LionRig — halo mane, roar), `cats.js` (LionessRig with `ribbon` for the young
ones + yawn, CheetahRig — tear stripes, spots, ringed tail, crouch), `zebra.js`
(bray), `giraffe.js` (graze), `elephant.js` (trumpet), `ostrich.js` (head-bury).
Shared API: `Rig.draw(ctx, L, t)` with `L = {x, y, s, dir, ph, wt, moving, pose,
tint}` in one unit space (paws on y = 0, facing +x; `pose` 0..1 plays the
signature action), plus `HEIGHT`/`WIDTH` in units. House style: body in
profile, head turned three-quarters so both eyes show, heavy brows, no
outlines, no spikes, sunset palette. Workshops: `animals.html` (one animal at
a time; tabs, Walk/Act/Flip/BG/Size, `?animal=zebra`), `parade.html` (all of
them side by side at one scale), `lion.html` (the lion alone). The scene
picks up rig changes directly.
