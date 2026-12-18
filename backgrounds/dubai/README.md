# 🏙️ The city across the bay — `backgrounds/dubai/`

The **dubai** theme of the game (`_BG_THEMES.dubai = 'dubai4'` in `game/js/themes.js`). Everything that belongs to this scene only is in this folder.

| What | Where |
|---|---|
| Scene module (the file the game loads) | `dubai4.bg.js` |
| Dev harness (open it in a browser) | `dubai4.html` |
| The game's look over it | `game/skins/dubai.skin.css`, `aids/dubai.aids.js` |
| Tests | `tests/test_dubai4.py` |
| Dev scripts | `tools/` — `_verify_dubai4.py` |
| Earlier versions | `../legacy/dubai/` |

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## dubai4.bg.js — the city, recreated: a skyline across a wide bay (the 🏙️ theme, 2026-11, v10.34)

Theme `dubai` → `dubai4` (`_BG_THEMES`); skin and aids `dubai`. Harness
`dubai4.html` (the same buttons as dubai3.html); stills `_verify_dubai4.py`;
tests `tests/test_dubai4.py` (10 — the scene had none before). Asked for with
"recreate from scratch the city background. make deep changes. make it as
beautifull as possible."

**What is carried over, untouched.** The ENGINE and the SHOWS are
`dubai3.bg.js`'s, copied VERBATIM by line range (`c:\tmp\city\build.py` checks
each range against the text it must start with): the hour (`look`, `KEYS`,
the per-look-key repaint), the sun and the moon, the Burj Khalifa's lobes and
its LED / new-year shows, the Burj Al Arab and its live sail, the JBH, Ain
Dubai, the Museum, the Frame, the shore and the fountain lake, the living
overlays, the UFO, the drone show, the interception show, fireworks, the
fountain, traffic, birds, dolphins, taps, the pacing loop and every hook (now
`window._dubai4`). All of that is documented in the `dubai3.bg.js` section below
and still holds.

**The deep changes** (parts `c:\tmp\city\parts\c*.js`):
- **The composition: a wide bay.** `HZ` 790 → **690**: nearly a third of the
  frame is water (it was an eighth). To give it the room the skyline is drawn
  a little smaller — `BK = 0.86` scales the Burj's lobes and mast, the sail
  (`ALARAB.h` 244), the wheel (`AIN.r` 98) — and the sun / moon arcs were
  re-centred so they still set at the waterline. Everything keyed on `HZ`
  followed by itself.
- **The towers are not alike** (`paintTower`, `towerFace`, `buildCity`): six
  face SHAPES — `box · step` (three setbacks) `· taper · round` (a domed top)
  `· twist` (edges that swing, slanted floor lights) `· sail` (one bulging
  edge) — on eighteen towers; the glass mirrors the sky from zenith to sunset
  and darkens to the street, the sun lies across it from the west, floors and
  mullions and windows are batched (three window colours = three paths, where
  dubai3 set a fill style per window); after dark every tower wears a band of
  coloured light at its crown, a line of it down one edge and a soft halo
  (`ACCENT`, by `seed`).
- **The sky** (`paintSky`): the hour's five colours, then four long bands of
  CLOUD — a 640×128 scratch canvas filled dusk-above / lit-below, cut by a
  noise tile stretched sideways (`destination-in`), faded top and bottom, and
  stretched across the frame — so the sunset has clouds burning from below;
  stars in three batched paths.
- **The far city** (`paintFar`): three ranks of silhouettes (spires, setbacks,
  slanted roofs), nearer ones darker, their lights coming on with the evening.
- **The water** (`paintWater`, `buildRefl`): its own colour with long ripples
  (noise laid in `soft-light`, stretched flat); the mirror slices are now cut
  on whole device rows of the ½-res layer (dubai3's `slice + 0.5` overlap
  showed as scanlines once the water was deep); the same mirror drawn again
  stretched 2.4× in `lighter` so every light leaves a streak down the water;
  the sun's path as a fan of eighteen soft rows (the clipped fan had hard
  edges and a dark wedge).
- **The near shore** (`foreL`, `paintFore`, `forePalm`): a layer over the bottom
  42 % of the frame, blitted AFTER everything that moves — palms in the two
  bottom corners (a tapering trunk, each frond a feather: a rib with a serrated
  blade), dark against the bright water with the sun along their western
  edges, and lanterns on a line slung from each. Boats pass behind it.
- **The fleet, repainted** (`BOATS`, `drawBoats`): seven boats on lanes from the
  far shore to close by, scaled by depth (`boatScale`) and drawn far-to-near —
  a wooden dhow (upswept prow, stern castle, a lateen sail full of the last
  light, lanterns from the masthead), a white yacht (raked bow, three decks of
  glass, a radar arch), an abra (canopy on posts, heads along the bench), a
  speedboat throwing spray.
- **The plane and the helicopter, repainted** (`drawPlane`, `drawHeli`): an
  airliner with a line of windows, engines, a coloured tail and winglet; a red
  helicopter with a glass nose, tail rotor, skids and a rotor disc.

**Traps.** The still city repaints on every look-key (24 per cycle), so every
painter here must stay cheap: batch into paths, never one fill style per
window. A static layer drawn over the water must be blitted after the
reflection layer or the mirror paints over it — hence `foreL`. Scaling the
skyline means scaling GEOMETRY (`BK` inside `buildBurj`), not the canvas: the
live shows read the same lobes.
