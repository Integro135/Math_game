# Legacy: dinosaurs — `backgrounds/legacy/dinosaurs/`

**Nothing in this folder is loaded by the game.** It holds Volcano Valley v3 and its rigs, kept for reference and for parts worth reusing.
The live scene is in `backgrounds/dinosaurs/`.

Files:
- `dinosaurs3.bg.js`, `dinosaurs3.html`
- `rigs/` — `baby.js`, `bronto.js`, `dinos.html`, `parade.html`, `ptero.js`, `rig-common.js`, `stego.js`, `trex.js`, `trike.js`
- `tools/` — `_verify_dino3.py`, `_verify_dinos.py`

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## dinosaurs3.bg.js — volcano valley at dusk (LEGACY, unloaded since v10.25)

The 🦕 theme is served by **`dinosaurs3.bg.js`** — a canvas scene that draws
its own scenery and animates the from-scratch **`legacy/dinosaurs/rigs/`** (loaded on
demand by path-relative script injection, warmed during the intro splash via
`mod.preload()`). It replaced the old `dinosaurs2.bg.js` (SVG/WAAPI walkers),
which was deleted in 2026-09 (recoverable from git history).

**Scene:** a soft sunset sky on a slow DAY CYCLE (`DAY_SEC` 300 s: dusk → night
with twinkling stars, a crescent moon and Dubai-look shooting stars → dawn →
back to dusk; the looks are keyed along `tod` and interpolated), a low sun
setting behind two hazy snow-capped mountain ranges, drifting puffy clouds, a
**volcano on the RIGHT** trailing smoke, a rolling green valley floor with
ferns, round bushes, palms and rocks, a worn path, and swaying foreground grass.
Static layers (sky, scenery) are repainted only when the look changes; the
animals draw on their own layer sorted far → near; one gradient night veil
darkens the valley.

**Dinosaurs:** up to **2 ground dinosaurs** (trex, bronto, stego, trike — never
the same species twice in a row) roam across in two depths/sizes with random
coats (`L.pal` from each rig's `PALS`) and tints, pausing to play their
signature action (roar, graze, wag, charge) on a random schedule. **One
pterodactyl** flies past overhead, squawks, and may **LAY AN EGG** mid-flight:
it falls, bounces with a dust puff, rests, then HATCHES (BabyRig) and fades.
**Clicking a dinosaur plays its action AND recolours it**; clicking the egg
hatches it. The scene stays calm: 2 walkers + 1 flyer + ≤ 1 egg.

**The volcano's look — the ORIGINAL scene's cone, restored in 2026-09.** The
first canvas version was a pointed plum pyramid with long thin lava lines down
its flanks; it was replaced by a port of `dinosaurs2.bg.js`'s indigo volcano
(recovered from git history and redrawn on canvas in the same proportions):
a **truncated cone** with slightly concave flanks flaring to a broad base, a
**wide flat crater** (rim ≈ 0.34 of the base width) seen a little from above —
a dark rim ellipse with a lit far lip and a glowing **lava lake** inside that
breathes with the crater glow — and **short fat lava spills** over the near rim
that stop well above the ground (two left, one centre, two right; the thick
orange tongues carry a warm core, the thin ones are pale yellow). The right
flank is shaded and two soft gullies run down the face. Everything still takes
the hour's haze, except the rim, which stays dark so the crater reads at night.
Geometry lives in `VOL()` (base ≈ 0.615–0.935·W — narrowed in 2026-09 so the
cone stands as tall as it is wide, like the original, instead of sprawling
across the right half); the click hit-test follows the same cone.

**Volcano — two shows, clicks alternate:** odd clicks → an ERUPTION (a 3-2-1
countdown floats over the crater, then a lava fountain, crater glow, ash
cloud, screen shake); even clicks → a DESTRUCTIVE ASTEROID STORM: 16
fireballs with fire + smoke trails (the last one huge), each impact a
blinding flash + shockwave ring + embers and rock debris flung up + a burning
crater that flames, smokes and stays scorched for ~30 s, screen shake, a
white screen flash and ash haze over the sky; plants near an impact are
CHARRED (snapped palm, blackened bush, ash mound) and regrow after 30 s; a
resting egg nearby is startled into hatching. Every ground dinosaur BOLTS for
the nearest edge (a startled hop, legs pumping at ~3.6× speed, another hop
per nearby impact), the pterodactyl squawks and speeds off, and no newcomer
wanders in until the sky is quiet. Clicking the sun or the moon fast-forwards
the day to the next look.

**Ambient:** "rumi" (`characters/kpop/chibi-walker.js`, see the rumi paragraph above)
strolls the valley every 2–4 minutes, first after ~45 s–2¼ min of play — the
same cadence the old dinosaurs scene used. She is loaded on demand next to the
rigs, warmed by `preload()`, lives on her own overlay layer above the canvas,
is not counted against the dinosaur cap, and is stopped by `cleanup()`.
`_dino3.rumi()` forces an immediate stroll.

**Game position — the card hugs the LEFT so the volcano stays clear** (crater
≈ x0.775·W, left flank from ≈ 0.56·W): `game/skins/dinosaurs.skin.css` pins
`.wrap` to the LEFT (`max-width:min(700px, 50vw − 0.5cm)`; re-centres on
≤840px screens). Skin: `dinosaurs.skin.css` (warm dusk glass, sunset-gold /
grass-green accents). Aids: `dinosaurs`. Theme wiring: `_BG_THEMES.dinosaurs →
dinosaurs3`, `THEMES.dinosaurs`, `body.theme-dinosaurs`, the 🦕 menu button +
toggle-cycle entry (themes.js, index.html), and `dinosaurs.skin.css`. Dev
harness: `dinosaurs3.html` (Restart / Erupt / Storm / Egg / Night); verify via
`_verify_dino3.py` (STANDALONE or in-game mode). Test hooks: `window._dino3`
= `{ seek, erupt, boom, storm, egg, spawn, ptero, act, walkers, look, tod,
rumi, rumiLayer }`.

**legacy/dinosaurs/rigs/ — the from-scratch dinosaur rigs (used by dinosaurs3.bg.js).**
A new soft cartoon take on every dinosaur of the 🦕 theme, each drawn on
canvas in its own file on top of `rig-common.js` (`window.DinoRig`: named
`PALETTES` + `palette()`, `blob` smooth silhouettes, `taper` tubes for
tails/necks/horns, round-jointed `leg` with a flat clawed `foot`, big glossy
`eye`, `blink`, `brow`, `spots`, `stripes`, `rim` light, `heart`, `rings`,
`dust`): `trex.js` (TrexRig — roar: squat, head back, jaw + fangs, brows
knit, arms up, sound rings), `bronto.js` (BrontoRig — graze: the neck arcs
down to a fern and munches), `stego.js` (StegoRig — two staggered rows of
accent-coloured plates + cream tail spikes; wag: tail whip, plates shimmy
and glow), `trike.js` (TrikeRig — knobbed frill, three horns, parrot beak;
charge stance: head down + shake, pawing foot, dust, snorts), `ptero.js`
(PteroRig — FLYER: hovers above the ground line, side-view wing beats,
crest, beak; squawk), `baby.js` (BabyRig — the hatchling egg: rests closed
and rattles; hatch: lid swings open, baby rises with huge eyes + shell hat,
hands grip the rim, a heart floats). Shared API: `Rig.draw(ctx, L, t)` with
`L = {x, y, s, dir, ph, wt, moving, pose, pal, tint}` in one unit space
(feet on y = 0, facing +x; `pose` 0..1 plays the signature action; `pal`
picks a coat from the rig's `PALS`, `DEFAULT` names its own), plus
`HEIGHT`/`WIDTH` in units, `ACT_SECONDS`, and `FLYER` on the pterodactyl.
House style: everything in TRUE PROFILE — one big glossy eye under a heavy
brow (only the baby in its egg faces the viewer) — blush, cream belly panel
with soft stripes, back spots, warm rim light, no outlines. Workshops: `dinos.html` (one dinosaur at a time
on a BLANK studio backdrop; tabs, Walk/Act/Flip/Coat/BG/Size,
`?animal=stego`), `parade.html` (all of them side by side at one scale).
Verify via `_verify_dinos.py` (idle + mid-action stills of each, plus the
parade, to `c:\tmp\dino_rigs`). These rigs ARE the game's dinosaurs now:
`dinosaurs3.bg.js` loads them on demand.
