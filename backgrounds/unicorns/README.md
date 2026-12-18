# 🦄 Unicorn Valley — `backgrounds/unicorns/`

The **girls** theme of the game (`_BG_THEMES.girls = 'unicorns4'` in `game/js/themes.js`). Everything that belongs to this scene only is in this folder.

| What | Where |
|---|---|
| Scene module (the file the game loads) | `unicorns4.bg.js` |
| Dev harness (open it in a browser) | `unicorns4.html` |
| Its own rigs | `rigs/` — `parade.html`, `unicorn.js` |
| Loads from other folders | `../characters/kpop/chibi-walker.js`, `../shared/critters.js`, `../shared/kit.js` |
| The game's look over it | `game/skins/unicorns.skin.css`, `aids/unicorns.aids.js` |
| Tests | `tests/test_unicorns4.py` |
| Dev scripts | `tools/` — `_verify_unicorns4.py` |
| Earlier versions | `../legacy/unicorns/` |

**The K-pop trio (v10.50).** Rumi, Zoey and Mira (`characters/kpop/`) wander across the grass
together every 2–4 minutes (first after 1–3), in the overlay `rumiLayer`; `_uni4.trio()` sends them now.

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## unicorns4.bg.js — Unicorn Valley 4 (the 🦄 theme, rebuilt from scratch, 2026-11, v10.24)

Theme `girls` → `unicorns4` (`_BG_THEMES`) — the game's default look. Harness:
`unicorns4.html` (seven hour keys, Pause, Fast ×20, Visitors, Flyer, Trick,
Magic, Restart); stills: `_verify_unicorns4.py`; tests: `tests/test_unicorns4.py`.
ONE canvas, no DOM actors: a responsive design space (`DH` 900, `DW` 400–2400)
and baked layers repainted only when the look signature moves
(`repaintIfNeeded`) — the sky strip, FAR (two lilac snow ranges, the castle
hill and the fairy-tale castle `paintCastle`), GROUND (three rolling flower
meadows `paintBand`, the crystal cliff `paintCliff`, the pond, blossom trees,
mushrooms, bushes), the front grass bank, five small flower sprites and the
vignette. A day is `DAY_SEC` = 240 s through eight keys (`KEYS`: dawn, morning,
noon, golden, sunset, dusk, night ×2): the sun rises behind the cliff and sets
behind the castle; at night the moon, stars, a baked aurora curtain, fireflies
and the castle windows come out and every horn glows.

Live: the rainbow (a baked half-disc behind the ranges; `shimmer`), clouds,
the waterfall (two scrolling streak sheets in the cut of the cliff, foam, mist;
rainbow water for 7 s), pond glints / ripples / a jumping fish, castle flags,
window lights, spire twinkles and fireworks (`ROCKETS`), swaying front flowers,
petals, butterflies, magic motes, and one capped particle pool (`FX`: star,
heart, spark, petal, puff).

THE CAST are the `unicorns/rigs/` canvas rigs (below): the resident MARE AND
HER FOAL wander the meadow (`stepFamily`; the foal gallops to catch up),
VISITING parties of one to three cross in a lane at a walk or a gallop in every
coat but the mare's (`spawnVisitors`), a winged FLYER crosses the sky on a
rainbow ribbon and a trail of stars (`spawnFlyer`, one at a time), BUNNIES hop
in the front grass and a SWAN with two cygnets glides round the pond. Tricks
(on a schedule and on a tap): a unicorn's horn-flare rear with a burst of stars
from `hornTip`, a leap that leaves a little rainbow (`ARCS`), a shower of
hearts, the rare sparkly toot; the flyer somersaults; a bunny stands up and
hops away; the swan beats her wings. Other taps: sun / moon → the next hour,
the falls → rainbow water, the pond → a fish, the castle → fireworks, a tree →
petals, a front flower → a nod, the rainbow → a shimmer, open sky → a shooting
star.

Narrow stages (`DW` < 1000) get a lower, narrower cliff (`CLY` 0.56), a smaller
castle, three trees, two bunnies, a swan with one cygnet, a smaller cast (`CS`)
and one visitor at a time. The frame governor draws every other frame on touch
devices and when frames run heavy. `window._uni4` exposes ready / tod / setTod /
setSpeed / phase / look / layout / perf / taps, the cast (everyone, family,
visitors, flyer, bunnies, swans, spawn, fly, clearVisitors, auto, act, hitAt,
hornXY, arcs), the effects (`fx.rainbow / rainbowFall / castle / fish / petals /
star`, fxCount, rockets, ripples, fishUp, shimmering, rainbowWater, shooting,
kicks) and the tap targets (`sunXY`, `moonXY`, `pondXY`, `fallsXY`, `castleXY`,
`rainbowXY`, `treeXY(i)`, `flowerXY(i)`, `skyXY`). Skin `unicorns`, aids
`unicorns`.

**unicorns/rigs/ — the valley's cast.** On the savanna kit
(`shared/kit.js`, loaded first): `unicorn.js` (UnicornRig — seven coats
`COATS`, a flowing rainbow mane and tail, `wings` + `fly`, `foal`, `glow`, walk
and a gallop with a flight phase, the magic-rear `pose`, `hornTip(L)`; draw a
foal at `FOAL_SCALE`) and `critters.js` (BunnyRig — five coats, `hop` 0..1 drawn
in place with `hopX(k)` for the caller's x, a stand-up `pose`, `nibble`, and since
v10.46 `doze` 0..1 — asleep: settled, ears back, eyes closed — and `pal`, a
ready-made palette for a scene that lights its cast its own way (the autumn grove);
both do nothing when absent;
SwanRig — a swan or a `cygnet`, clipped at the waterline, a wing-beat `pose`).
Dev pages: `parade.html`, `critters.html`. House style as the savanna rigs:
one eye in profile, no outlines.

The previous valley (`unicorns3.bg.js`, `unicorns3.html`, `unicorns/*.item.js`
— DOM unicorns and castle over a canvas) is LEGACY, unloaded (until v10.46
`autumn.bg.js` still borrowed `legacy/unicorns/items/bunny.item.js`; it now uses `BunnyRig`
like this valley). Its section follows.
