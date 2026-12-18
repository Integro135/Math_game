# Legacy: dubai — `backgrounds/legacy/dubai/`

**Nothing in this folder is loaded by the game.** It holds Dubai at golden hour (dubai3), kept for reference and for parts worth reusing.
The live scene is in `backgrounds/dubai/`.

Files:
- `dubai3.bg.js`, `dubai3.html`
- `tools/` — `_verify_dubai3.py`

> Paths in the text below are written from `backgrounds/` (for example `shared/kit.js`), as in all the background docs.
> The text was one long file until the 2026-12 tidy-up: where it says "above", "below" or "this file" about another
> scene, look in that scene's own folder.

---

## dubai3.bg.js — Dubai at golden hour (LEGACY art, unloaded since v10.34 — its engine and shows live on in dubai4)

Theme `dubai` → `dubai3` (`_BG_THEMES`). Harness `dubai3.html` (Golden / Blue
hour / Night, LED show, Fountain, Fireworks, Spin wheel, Heli, Plane, Dolphin,
Sail wash, Museum, Horn, Shooting star, Restart); verify with
`_verify_dubai3.py` (eight stills + restart + perf); skin
`game/skins/dubai.skin.css`; aids `dubai`. Built in 2026-09 with nothing shared
with the two older Dubai scenes, which were deleted once this one shipped.

**Stage.** Design space 1600×900, waterline `HZ = 790`, cover-fitted and
bottom-anchored (`S`, `OX`, `OY`; `toDesign()` for hit-tests). The sun sets low
LEFT of centre (`SUNX/SUNY = 520/782`), so every west face is warm and every
east face is cool blue — the one rule that makes the glass read as glass. The
game card sits centre (skin `max-width:700`), so the heroes stand at the sides
and the middle skyline is kept low.

**The hour** (`look(t)`, `DAY_PERIOD 260`): three keys — golden hour, blue
hour, night — blended with holds (`KEYS`; sky bands, glow, haze, warm/cool
light, glass tint, `lights`, `stars`, `sun`, water, `sunPath`); `L.night` is
the 0..1 darkness. The still city repaints per look-key (24 per cycle, ~11 s).

**The city, left → right.** `paintAlArab` — the BURJ AL ARAB on its island,
seen from the beach with the sea on the LEFT: the tapering silver MAST up the
seaward edge and past the top (red beacon, and the radar rings of the
interception alert leave from here), the white fabric WINGS warm on the sun
side, the blue GLASS CURTAIN WALL down the middle mirroring the dusk with a
sky sheen, floor lines that strengthen toward the foot, the ATRIUM FABRIC WALL
glowing through it (`atriumPath`, drawn LIVE in `drawAlArabLive` so a click
recolours it and the whole sail flares — and it pulses RED while the alert is
up), the white X-BRACED exoskeleton along the billowing trailing edge with its
rim light and the leading-edge seam, the HELIPAD on its cantilevered arm to
the sea (green edge light, and the helicopter lands on it), AL MUNTAHA
cantilevered landward, the island with its lit sea wall and the causeway on
piers to the shore; `paintJBH` — the breaking-wave
Jumeirah Beach Hotel beside it; the Marina cluster (`tower()` entries) with
AIN DUBAI (`paintAinStatic` legs + podium + Bluewaters, the wheel itself is
live) in front on the water; downtown middle low: the Emirates Towers (`crown:
'twin'`), the MUSEUM OF THE FUTURE (`paintMuseum` — a real hole cut with an
even-odd fill, calligraphy ribbons clipped to the ring); the BURJ KHALIFA; at
its feet the Address towers, the Sky View pair + bridge, the Dubai Mall front,
the FOUNTAIN LAKE (`LAKE`, a dark mirror with rim lamps); the golden DUBAI
FRAME far right (`paintFrame`); the promenade, SZR road and palms
(`paintShore`, `paintPalm`, none on the sail's water or over the lake); two
hazy far layers (`paintFar`); horizon haze over everything far.

**The Burj Khalifa** (`BURJ`, `buildBurj`, `paintLobe`, `paintBurj`,
`burjBody`/`burjSpire`/`burjPath`). Drawn the way the real one is built: the
Y-plan's three wings end in ROUND noses, so from the lake the tower is a bundle
of slender cylinders stepping up toward the core in a spiral. `BURJ.lobes` —
nine west lobes and nine east lobes as `[left edge, width, height]` (the east
steps lower, so the setbacks spiral) plus the 14-px core to 545 — painted in
height order so each taller inner lobe stands in front of the one outside it.
`paintLobe` shades each as a cylinder lit from the west (highlight at 22%,
dark far edge, a sky-coloured rim) with a flat lit terrace cap, a warm line
under its lip and a shadow beneath. Clipped to the union: the glass MIRRORS THE
SKY (blue up high, the sunset glow toward the horizon), floor bands every
3.4 px with a heavier one each mechanical floor, a hair of light down each nose
(the vertical fins), haze at the foot, and lit windows (`BURJ.wins`, fixed to
lobes) as it darkens. The core steps into the mast: six cylinders `BURJ.spire`
of falling width with their own caps and bands, then the needle; three red
beacons. A lit podium (the mall/hotel base) sits at its feet. The first cut was
a single stepped silhouette with one gradient — it read as a flat pine tree;
the round-nosed bundle is what makes it the Burj.

**Generic towers** (`paintTower`): two faces (lit west, shaded east return),
glass sheen, floor spandrels (`floor` per tower), mullions, a window grid whose
density follows `L.lights` (`winCool` biases a tower blue), a podium with
shopfronts, crowns `flat | spire | crown | slant | twin`, eight glass palettes
(`pal`). Each records its roof beacon (`_beacon`).

**Water** (`paintWater` + `buildRefl`): the deep gradient in the city layer;
the mirror is a ½-res layer rebuilt with each repaint — the finished city
sliced 3 px at a time and re-drawn below the waterline with a per-slice
horizontal wobble and depth fade (`0.72·(1−k·0.75)`), then the sun's path,
clipped to a fan with soft sides and a depth fade.

**Living** (`drawLiving`, design coords): scheduled BURJ LED SHOW (`startShow`
— bands racing up the tower in the show's palette, shimmer cells, a white
finale pulse with rings leaving the spire, its light on the lake; every 150 s
for 16 s), the FOUNTAIN (`startFountain` — 17 lit jets in three choreographies:
a wave from the centre, a chase, a breathing crown; every 180 s for 24 s),
FIREWORKS (`fireworks()` — rocket rise, 64-spark bursts under gravity with
twinkle-out, their light on the water; five every 120 s), AIN DUBAI turning
with a colour-cycling rim and 48 lit capsules (`spinWheel` → 5-s spin-up with
a rainbow rim), the fleet (`BOATS` — dhow with a lateen sail, yacht, abra,
speedboat; wakes, nav lights, their smear on the water; `blinkUntil` horn),
the A380 (`PLANE`, contrail, port/starboard/strobe), the helicopter to the Al
Arab helipad (`HELI`: in, hover, land, wait, away), THE INTERCEPTION SHOW
(below), dusk birds (two flocks,
fade with night), night shooting stars, 44 SZR cars (white toward, red away),
sun glints on the water at golden hour, 40 twinkling stars, roof and spire
beacons, Burj windows switching, the sail's live wash, museum rings
(`museumRing`), dolphins (`dolphin(t, x)` — arc + splash), tower boosts.

**Clicks** (`onClick`, design coords, UI filter `UI_SEL`): the Burj → LED show
(70%) or fireworks; a boat → horn-blink; the wheel → spin-up; the left sky → the drone show;
the UFO → it drops its catch and bolts; an incoming rocket → it is destroyed early; the Burj Al Arab → a new sail colour AND it scrambles
the interception show; the Museum → a colour ring; the lake → the fountain;
any tower → its windows flare for 5 s; open water → a dolphin; the upper sky
→ a firework at the click.

**The UFO** (`UFO`, `startUfo`, `updateUfo`, `drawUfo`, `ufoRelease`). A
saucer — dark hull, lit rim, a glass dome, nine rim lights chasing round it,
a soft underglow and a slow wobble — slides in from one side, picks a BOAT in
the open middle water (deliberately clear of both heroes: the sail on the left
and the Burj Khalifa on the right) or the HELICOPTER if one is flying, hangs
above it, and opens a TRACTOR BEAM: a cone of coloured light with bands
travelling down it, dust motes drawn UP it, and a pool of light where it lands
on the water. Its catch rises spinning and tilting into the hull, there is a
white flash as it is swallowed, and the saucer shoots off; the boat sails back
in from the edge a while later, the helicopter returns on its next run. States
`arrive → open → lift → gulp → leave`, every ~2–2.5 min. CLICK IT and it drops
everything and bolts (`flee`). Test hook `ufo()`, or `ufo('heli')` / `ufo('boat')`
to force the target.

**Everything else moves too.** What is baked into the still city cannot move,
so each remaining element is animated as an overlay drawn over it: `drawPalms`
(the palms left the static layer — trunks bend to a shared `wind(t)` gust and
every frond trails on its own lag), `drawWinLife` (a cell per ~26 px of every
tower switching on and off on its own slow phase, warm or cool), `drawFarLife`
(16 red aircraft beacons blinking out of step on the far skyline), `drawDrift`
(four cirrus drifting on the high wind), `drawFrameLive` (a light running up
one leg of the Dubai Frame, across the bridge and down the other, the glass
bridge breathing), `drawMuseumLive` (light flowing along the Museum's
calligraphy ribbons, the void's rim breathing), `drawShoreLife` (rings
crossing the fountain lake, every promenade lamp flickering on its own),
`drawSailLife` (the Burj Al Arab's exoskeleton lighting up rung by rung after
dark, the JBH's windows twinkling). Together they cost about 0.5 ms a frame.

**The sun and the moon ride the hour** (`sunAt(ph)`, `moonAt(ph)`,
`drawSunMoon`). They are drawn LIVE, between the sky blit and the city blit —
not into the still layer. That layer is rebuilt only on a look-key change, 24
times a cycle, so painting them there made both TELEPORT every ~11 s; live they
glide a few pixels a frame and still pass behind the skyline. The still layer is
split in two for it (`skyL` the sky alone, `cityL` the city over a transparent
sky) and the water mirror is built from a scratch composite of the two
(`mirL`, once per repaint). The sun's broad glow travels with it; the crescent
is baked once (`moonSprite`) since it is now drawn every frame. Both are
placed on an arc from the day phase instead of being pinned: the sun starts
high right of centre (a ROUND disc — it only squashes by refraction in the
last 90 px above the waterline, and its halo shares that aspect), sinks left
through the golden hour, drops below the
waterline for the night and climbs back; the moon runs the opposite way, rising
as the sun sets. Everything keyed on the sun follows it — its glow, the disc
(which flattens and reddens as it meets the haze), the path on the water and
the glints.

**New-year fireworks on the Burj** (`NY`, `startNY`, `nyFire`, `drawNY`). The
real show does not launch from the ground: gold fires straight OUT OF THE
TOWER'S FLANKS at a dozen heights at once. Fifteen heights × both sides, each
emitter placed on the tower's own silhouette (`burjHalfWidthAt` walks
`BURJ.lobes` for the half-width at any height) and firing on its own ~1.2–2.3 s
beat for the whole 22 s, plus six shells over the spire. Each spark is drawn as
a STREAK along its own motion with a hot head — a field of dots reads as dust —
and every jet flashes at the mouth. A curtain pours down the facade. Watch the
range: an early cut threw sparks ~1000 design px sideways and they scattered
across the whole picture as a haze; they are short and fast-falling now.

**The drone show** (`DR`, `SHAPES`, `shapePoint`, `startDrones`, `drawDrones`).
44 drones climb out of the left horizon, form a STAR → HEART → PALM → RING and
morph between them, each easing to its own point with a drift so the figure
breathes, then fly away over the sea. Each is a REAL MACHINE, not a dot
(`drawDrone`): a body with skids, four arms in an X, four rotor discs blurred by
their own spin, a white strobe out of step with its neighbours, and the coloured
belly light that actually paints the figure — the swarm is 44 on a wider ring
rather than 64 on a tight one precisely so each one is big enough to read. Parked in the LEFT pocket of sky on
purpose: the game card sits in the middle, so a formation there would be hidden
behind it. Click that patch of sky to call it.

**The interception show** (`MIS`, `startMissiles`, `launchInterceptor`,
`popMissile`, `drawRocket`, `drawMissiles`, `shakeAmp`). A SALVO of one to
three rockets dives in from the right on grey smoke (drawn rockets — body,
nose cone, fins, a hot exhaust plume and a glowing nose — not emoji). As the
first crosses x≈1340 the Burj Al Arab's mast raises the ALERT: radar rings
expand from it for `ALERT_LEN` and the atrium wall pulses red. When a rocket
closes past x≈1020 an INTERCEPTOR leaves the mast in a white flash and a bloom
of smoke; it builds speed (90 → 460) and CURVES onto its target under a
turn-rate limit (3.4 rad/s), so it banks through a real pursuit curve instead
of tracking in a straight line — with a second rocket in the salvo the two
interceptors cross. Within 22 px it kills: a white flash over the whole
picture (0.22 s), a fireball, a DOUBLE shockwave (a fast warm ring and a
slower blue one), a 110-spark burst through `FW`, 14 pieces of burning debris
falling under gravity on their own smoke, ten smoke puffs that drift and thin
over 3.4 s, the burst's light on the water, and a SHAKE of the whole frame
(`shakeAmp`, a damped 0.6 s wobble applied to the city blit, the mirror blit
and the living transform together). A rocket that gets through and reaches the
waterline explodes there anyway. Runs every 3–4.5 min, on an Al Arab click,
and a click on a rocket destroys it early. The scene costs nothing while it is
idle (empty arrays).

**Performance** (house rules): backing store `pickDPR` (1.5× and ~2.4 MP);
the still city is ONE full-screen layer (`cityL`) repainted per look-key; the
mirror a ½-res layer (`reflL`); glows are sprites (`sprite()` / `glow()`);
per-frame gradients memoised (`lgc`/`rgc`, cleared on repaint); the rAF loop
paces itself (every 2nd display frame while frames run long, back after 6
quiet seconds; touch starts there). `_dubai3.perf()` → `{dpr, halfRate,
gapEma, costEma, frames, drawn, S}`; `prof()` → per-section ms (`city`,
`water`, `living`, `repaints`). Measured ~1.3 ms of script per frame with the
show, fountain and fireworks all running.

**Test hooks** `window._dubai3 = BACKGROUNDS.dubai3._test = { seek(ph),
look(), show(), fountain(), fireworks(), spin(), horn(), heli(), dolphin(),
wash(), missile(), ny(), drones(), ufo(kind?), museum(), plane(), shoot(), boats(), burj(),
lobes(), busy(), perf(),
prof(), profReset() }` — `seek` moves the clock AND pushes the schedules so a
seek doesn't fire every show at once.
