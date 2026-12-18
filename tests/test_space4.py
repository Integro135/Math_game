"""The SPACE background, repainted to be beautiful (backgrounds/space/space4.bg.js, the 🌌
galaxy theme). The black hole is carried over unchanged from space2 (WebGL2 sky,
the dust, the feeding frenzy). Between it and the moving layer lies THE DEEP SKY —
a still painting on a canvas of its own (the Milky Way, nebulae, far galaxies,
thousands of stars) that costs nothing per frame and keeps clear of the hole. The
moving layer — worlds painted per pixel from noise with a real night side, the Sun,
galaxies, comets, the starship, the astronaut and the astronaut cat — is drawn from baked sprites, and a
test holds the frame's canvas-call count down. The scene tests run on the
standalone space4.html harness (window._space4 hooks); the last class opens the
real game."""
from pathlib import Path
import re
import pytest
from helpers import GAME_URL, TIMEOUT

SPACE = (Path(__file__).resolve().parent.parent / "backgrounds" / "space" / "space4.html").as_uri()
NIQQUD = re.compile(r"[\u0591-\u05C7]")

# counts every 2-D canvas call per animation frame (installed before the scene loads)
COUNTER = """(() => {
  const P = CanvasRenderingContext2D.prototype, C = window.__cc = { frames: 0, calls: {}, total: 0 };
  for (const m of ['fill','stroke','drawImage','fillRect','strokeRect','clearRect','clip','arc','ellipse','lineTo','rect','bezierCurveTo','quadraticCurveTo','createRadialGradient','createLinearGradient','save','restore','setTransform']){
    const f = P[m]; P[m] = function(){ C.calls[m] = (C.calls[m] || 0) + 1; C.total++; return f.apply(this, arguments); };
  }
  const raf = window.requestAnimationFrame; window.requestAnimationFrame = cb => raf(ts => { C.frames++; cb(ts); });
})();"""


def _open(page, counter=False):
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" and "font" not in m.text.lower() else None)
    if counter:
        page.add_init_script(COUNTER)
    page.goto(SPACE)
    page.wait_for_function("!!window._space4 && _space4.perf().frames > 10", timeout=60_000)
    page.evaluate("for (const id of ['toggle', 'cat']) document.getElementById(id).style.display = 'none'")
    return errs


def _plain(s):
    return NIQQUD.sub("", s)


# Follow one visit of the astronaut cat frame by frame, from the moment it is called until it is away again:
# the states it goes through, the faces it shows, what becomes of its toy, how near the hole it comes,
# and whether it ever strays from its patch of sky.
CAT_VISIT = """async (o) => {
  const S = _space4, W = innerWidth, H = innerHeight, t0 = performance.now();
  const r = {act: S.catVisit(o.act), states: [], eyes: {}, toys: [], minHole: 99, strayed: 0, offFrame: 0, hearts: 0, puffs: 0,
             minY: 1e9, maxY: -1e9, first: null, zone: null, k: S.cat().k, W, H};
  await new Promise(done => { const tick = () => {
    const c = S.cat();
    if (r.states[r.states.length - 1] !== c.state) r.states.push(c.state);
    if (c.on){
      if (!r.first) r.first = {x: c.x, y: c.y};
      r.zone = c.zone; r.minHole = Math.min(r.minHole, c.hole); r.hearts = Math.max(r.hearts, c.hearts); r.puffs = Math.max(r.puffs, c.puffs); r.eyes[c.eyes] = 1;
      if (c.state === 'act'){
        const m = 15 * c.k + 1, t = c.toy;
        const key = !t ? 'none' : t.kind === 'fish' ? 'fish' + t.left : t.kind === 'yarn' ? (t.held ? 'yarn-held' : 'yarn-free') : (t.on ? 'laser-on' : 'laser-off');
        if (r.toys[r.toys.length - 1] !== key) r.toys.push(key);
        if (c.x < c.zone.x0 - m || c.x > c.zone.x1 + m) r.strayed++;
        if (t && t.kind !== 'fish' && (t.x < c.zone.x0 - m || t.x > c.zone.x1 + m)) r.strayed++;
        if (c.x < 20 || c.x > W - 20 || c.y < 20 || c.y > H - 10) r.offFrame++;
        r.minY = Math.min(r.minY, c.y); r.maxY = Math.max(r.maxY, c.y);
      }
    }
    if ((c.state === 'away' && r.states.length > 1) || performance.now() - t0 > o.limit) done(); else requestAnimationFrame(tick);
  }; tick(); });
  r.end = S.cat(); r.eyes = Object.keys(r.eyes); r.kinds = S.targets().map(q => q.kind);
  return r;
}"""


def _ship_ready(page):
    """The starship is a baked sprite sheet (backgrounds/space/space4.ship.js) the scene loads beside itself;
    it never comes before the sheet is in."""
    page.wait_for_function("_space4.ship().ready", timeout=15_000)


def _tap(page, find, kind, tries=5):
    """Wait until the JS expression `find` gives a point {x, y, n: _space4.taps.total} where a tap reaches
    `kind`, click it, and check that the tap reached `kind`. The sky keeps moving between that check and the
    click (a satellite can swing in front of the Earth in the gap), so a tap that something else reached
    first is taken again, up to `tries` times."""
    got = []
    for _ in range(tries):
        q = page.wait_for_function(find, timeout=30_000).json_value()
        page.mouse.click(q["x"], q["y"])
        page.wait_for_function(f"_space4.taps.total > {q['n']}", timeout=3_000)
        got.append(page.evaluate("_space4.taps.last"))
        if got[-1] == kind:
            return q
    pytest.fail(f"{tries} taps meant for the {kind} reached {got}")


def _tap_kind(page, kind, index=0):
    """Tap the index-th target of a kind at its centre, once it is the first thing a tap there reaches."""
    return _tap(page, f"(() => {{ const q = _space4.targets().filter(q => q.kind === '{kind}')[{index}];"
                      f" return !!q && q.x > 4 && q.y > 4 && q.x < innerWidth - 4 && q.y < innerHeight - 4"
                      f" && _space4.hitAt(q.x, q.y) === '{kind}' && {{x: q.x, y: q.y, n: _space4.taps.total}}; }})()", kind)


class TestBlackHole:
    def test_the_black_hole_is_where_and_as_big_as_it_always_was(self, page):
        errs = _open(page)
        info = page.evaluate("({bh: _space4.bh, gl: _space4.gl, w: innerWidth, h: innerHeight, canvases: document.querySelectorAll('#stage canvas').length, dust: _space4.dust.length})")
        bh, w, h = info["bh"], info["w"], info["h"]
        assert bh["x"] == pytest.approx(w * 0.90) and bh["y"] == pytest.approx(h * 0.36)
        assert bh["r"] == pytest.approx(min(w, h) * 0.075) and bh["rE"] == pytest.approx(bh["r"] * 1.35)
        assert info["canvases"] == 3, "the WebGL sky, the still deep sky over it, the moving 2-D world on top"
        assert info["dust"] == 260 * 8, "the 260 simulated dust grains"
        gl = info["gl"]
        assert not gl["lost"] and gl["quality"] in ("potato", "low", "medium", "high") and gl["rw"] > 100
        p0 = gl["phi"]
        page.wait_for_function(f"_space4.gl.phi > {p0} + 0.05", timeout=10_000)          # the hole keeps precessing
        assert errs == []

    def test_tapping_the_black_hole_starts_a_feeding_frenzy(self, page):
        errs = _open(page)
        assert page.evaluate("_space4.surge") == 0 and not page.evaluate("_space4.rock()")
        _tap_kind(page, "bh")
        page.wait_for_function("_space4.surge > 0.6 && _space4.rock()", timeout=3_000)   # the disk and jets flare, a rock spirals in
        assert "חור שחור" in _plain(page.evaluate("_space4.fact"))
        page.wait_for_function("!_space4.rock() && _space4.tidal() >= 1", timeout=8_000)  # …and is drawn out into a streak
        page.wait_for_function("_space4.surge === 0", timeout=8_000)
        assert errs == []


class TestWorlds:
    def test_saturn_and_earth_spin_up_when_tapped(self, page):
        errs = _open(page)
        b = page.evaluate("_space4.bodies()")
        w, h = page.evaluate("[innerWidth, innerHeight]")
        assert b["saturn"]["on"] and b["earth"]["on"]
        assert b["saturn"]["x"] == pytest.approx(w * 0.17, abs=2) and b["earth"]["y"] == pytest.approx(h * 0.74, abs=2), "they open at their classic spots"
        assert b["saturn"]["r"] > b["earth"]["r"] * 1.5
        _tap_kind(page, "planet")
        page.wait_for_function("_space4.bodies().saturn.boost > 0", timeout=3_000)       # the envelope rises from 0 on the next frames
        assert "שבתאי" in _plain(page.evaluate("_space4.fact"))
        r0 = page.evaluate("_space4.bodies().earth.rot")
        _tap_kind(page, "earth", 1)                                                       # the globe itself (index 0 is its aurora)
        page.wait_for_function("_space4.bodies().earth.boost > 0", timeout=3_000)
        assert "כדור הארץ" in _plain(page.evaluate("_space4.fact"))
        assert all(o["lap"] for o in page.evaluate("_space4.orbiters()")), "the Moon and the satellites take an extra lap"
        page.wait_for_function(f"_space4.bodies().earth.rot > {r0} + 0.3", timeout=5_000)   # it visibly spins up
        assert errs == []

    def test_the_moon_and_the_satellites_circle_the_earth(self, page):
        _open(page)
        orb = page.evaluate("_space4.orbiters()")
        assert [o["kind"] for o in orb] == ["moon", "sat", "sat"]
        e = page.evaluate("_space4.bodies().earth")
        assert all(abs(o["x"] - e["x"]) < e["r"] * 3 and abs(o["y"] - e["y"]) < e["r"] * 3 for o in orb)
        x0 = orb[1]["x"]
        page.wait_for_function(f"Math.abs(_space4.orbiters()[1].x - {x0}) > 4", timeout=8_000)
        _tap_kind(page, "orbiter")
        assert any(o["lap"] for o in page.evaluate("_space4.orbiters()"))
        assert _plain(page.evaluate("_space4.fact")).startswith(("הירח", "לוין"))

    def test_a_satellite_behind_the_globe_cannot_be_tapped_through_it(self, page):
        """The Moon and the satellites spend part of every lap BEHIND the Earth. Their tap circles are wide (easy
        to catch on the open sky), so a tap on the globe's middle used to reach one hidden behind it about one
        time in five — the bubble named a satellite nobody could see. Where the globe covers one, a tap is a
        tap on the Earth."""
        errs = _open(page)
        res = page.evaluate("""() => new Promise(done => {
            const out = {hidden: 0, earth: 0, other: []}, t0 = performance.now();
            const tick = () => {
              const e = _space4.bodies().earth, orb = _space4.targets().filter(q => q.kind === 'orbiter');
              for (const q of orb) {
                if (!q.behind || Math.hypot(q.x - e.x, q.y - e.y) > e.r * 0.9) continue;                // not hidden by the globe
                if (orb.some(f => !f.behind && Math.hypot(q.x - f.x, q.y - f.y) <= f.r)) continue;     // one in FRONT may take it
                out.hidden++;
                const k = _space4.hitAt(q.x, q.y);
                if (k === 'earth') out.earth++; else out.other.push(k);
              }
              if (performance.now() - t0 < 9000) requestAnimationFrame(tick); else done(out);
            };
            requestAnimationFrame(tick);
        })""")
        assert res["hidden"] >= 5 and res["earth"] >= 5, res                                   # the fastest satellite hides once every 7.4 s
        assert "orbiter" not in res["other"], res
        # a real tap on the globe, right over a satellite hidden behind it
        _tap(page, """(() => { const e = _space4.bodies().earth;
            const q = _space4.targets().find(q => q.kind === 'orbiter' && q.behind && Math.hypot(q.x - e.x, q.y - e.y) < e.r * 0.8);
            return !!q && _space4.hitAt(q.x, q.y) === 'earth' && {x: q.x, y: q.y, n: _space4.taps.total}; })()""", "earth")
        assert "כדור הארץ" in _plain(page.evaluate("_space4.fact"))
        assert errs == []

    def test_every_world_passes_with_its_name_and_fact(self, page):
        errs = _open(page)
        page.evaluate("_space4.spawnAll()")
        page.wait_for_timeout(500)
        T = [q for q in page.evaluate("_space4.targets()") if q["kind"] == "passer"]
        names = [_plain(q["name"]) for q in T]
        assert len(T) == 8 and len(set(names)) == 8
        for n in ("חמה", "נגה", "מאדים", "צדק", "אורנוס", "נפטון", "פלוטו", "אסטרואיד"):
            assert n in names
        q = next(q for q in T if _plain(q["name"]) == "צדק")
        if page.evaluate(f"_space4.hitAt({q['x']}, {q['y']})") == "passer":
            page.mouse.click(q["x"], q["y"])
            page.wait_for_function("_space4.taps.last === 'passer'", timeout=3_000)
            assert "צדק" in _plain(page.evaluate("_space4.fact"))
        stats = page.evaluate("_space4.simulate(240)")                                   # four minutes of drifting
        assert stats["spawned"] >= 8 and stats["exited"] + stats["swallowed"] + stats["active"] == stats["spawned"]
        assert errs == []

    def test_the_wanderers_keep_clear_of_the_hole(self, page):
        _open(page)
        r = page.evaluate("_space4.simulateMovers(900)")                                 # fifteen minutes of roaming
        assert r["trips"] >= 3
        assert r["saturnClosest"] > 4.8 and r["earthClosest"] > 4.8, f"too close to the hole: {r}"


class TestSky:
    def test_galaxies_constellations_and_the_sun_answer_a_tap(self, page):
        errs = _open(page)
        assert len(page.evaluate("_space4.galaxies()")) == 3
        _tap_kind(page, "galaxy")
        page.wait_for_function("_space4.galaxies().some(g => g.boost > 0)", timeout=3_000)
        assert "גלקסיה" in _plain(page.evaluate("_space4.fact"))
        cons = page.evaluate("_space4.constellations()")
        assert [_plain(c["name"]) for c in cons] == ["הדבה הגדולה", "אוריון", "קסיופאה"]
        _tap_kind(page, "cons")
        page.wait_for_function("_space4.constellations().some(c => c.lit > 0)", timeout=3_000)
        # the Sun's centre is far below the screen — tap its limb
        limb = page.evaluate("({x: _space4.bodies().sun.x, y: innerHeight - 16})")
        assert page.evaluate(f"_space4.hitAt({limb['x']}, {limb['y']})") == "sun"
        page.mouse.click(limb["x"], limb["y"])
        page.wait_for_function("_space4.taps.last === 'sun' && _space4.bodies().sun.flare", timeout=3_000)
        assert "השמש" in _plain(page.evaluate("_space4.fact"))
        assert errs == []

    def test_a_tapped_star_goes_supernova_and_a_comet_tells_its_fact(self, page):
        errs = _open(page)
        i = page.evaluate("_space4.stars().findIndex(s => _space4.hitAt(s.x, s.y) === null && s.x > 30 && s.y > 30)")
        assert i >= 0
        s = page.evaluate(f"_space4.stars()[{i}]")
        page.mouse.click(s["x"], s["y"])
        page.wait_for_function("_space4.taps.last === 'star' && _space4.nova() !== null", timeout=3_000)
        n = page.evaluate("_space4.nova()")
        assert abs(n["x"] - s["x"]) < 1 and abs(n["y"] - s["y"]) < 1
        _tap_kind(page, "nova")
        assert "סופרנובה" in _plain(page.evaluate("_space4.fact"))
        page.wait_for_function("_space4.nova() === null", timeout=9_000)                  # it fades
        w, h = page.evaluate("[innerWidth, innerHeight]")
        page.evaluate(f"_space4.startComet({w * 0.5}, {h * 0.45})")
        _tap_kind(page, "comet")
        assert "שביט" in _plain(page.evaluate("_space4.fact"))
        assert errs == []

    def test_the_astronaut_somersaults(self, page):
        errs = _open(page)
        _tap_kind(page, "astro")
        assert page.evaluate("_space4.astronaut().spinning") and "אסטרונאוטית" in _plain(page.evaluate("_space4.fact"))
        page.wait_for_function("!_space4.astronaut().spinning", timeout=5_000)
        assert errs == []

    def test_the_astronaut_comes_and_goes(self, page):
        """2026-11-23 (the user: "make them arrive and leave — they needn't be there all the time"):
        the scene opens with the astronaut beside the Earth; after a while she floats off the screen
        on her jet pack (puffs behind her), is away for a while — no tap reaches her — and floats
        back in from off the screen to her place by the Earth."""
        errs = _open(page)
        a = page.evaluate("_space4.astronaut()")
        assert a["state"] == "here" and 15 < a["nextIn"] < 40, a
        assert page.evaluate("_space4.astroLeave()")
        page.wait_for_function("_space4.astronaut().state === 'out' && _space4.astronaut().puffs > 0", timeout=3_000)
        page.wait_for_function("_space4.astronaut().state === 'away'", timeout=10_000)
        a = page.evaluate("_space4.astronaut()")
        assert 25 < a["nextIn"] <= 55, a
        assert "astro" not in {q["kind"] for q in page.evaluate("_space4.targets()")}, "while she is away a tap can't reach her"
        assert page.evaluate("_space4.astroCome()")
        page.wait_for_function("_space4.astronaut().state === 'in' && _space4.astronaut().x > -900", timeout=2_000)
        a = page.evaluate("_space4.astronaut()")
        assert a["x"] < 10 or a["y"] < 10, f"she floats in from off the screen: {a}"
        page.wait_for_function("_space4.astronaut().state === 'here'", timeout=10_000)
        a = page.evaluate("_space4.astronaut()")
        assert a["visits"] == 1 and 15 < a["nextIn"] < 40, a
        assert "astro" in {q["kind"] for q in page.evaluate("_space4.targets()")}
        assert errs == []

    def test_the_starship_comes_by_itself(self, page):
        """2026-11-23: the starship (it replaced the patrolling rocket) is not always there — it is
        away between visits, and the first visit comes on its own a few seconds after the scene opens."""
        errs = _open(page)
        page.wait_for_function("_space4.ship().visits >= 1 && _space4.ship().state !== 'away'", timeout=30_000)
        assert errs == []

    def test_the_starships_visits_are_short(self, page):
        """2026-11-23 (later): it comes and goes — a visit is one to three worlds, never every world at once."""
        errs = _open(page)
        _ship_ready(page)
        page.evaluate("_space4.spawnAll()")
        page.wait_for_timeout(900)
        stops = [page.evaluate("_space4.shipVisit(false)") for _ in range(12)]
        assert all(1 <= n <= 3 for n in stops), stops
        assert errs == []

    def test_the_starship_lands_on_every_world_and_warps_out(self, page):
        """A visit: it warps in, flies to each world on screen in turn (nearest first), sets down on
        top of it (a flag is planted), lifts off for the next, and warps out at the end — never
        straying into the hole's neighbourhood. A tap while it flies: a barrel roll; landed: a hop."""
        errs = _open(page)
        _ship_ready(page)
        stops = page.evaluate("_space4.shipVisit(false)")
        assert 1 <= stops <= 3
        page.wait_for_function("_space4.ship().state === 'fly'", timeout=5_000)
        _tap_kind(page, "ship")
        assert page.evaluate("_space4.ship().rolling") and "חללית" in _plain(page.evaluate("_space4.fact"))
        page.wait_for_function("_space4.ship().state === 'landed'", timeout=15_000)
        _tap_kind(page, "ship")
        assert page.evaluate("_space4.ship().hopping")
        assert page.evaluate("_space4.ship().flags") >= 1
        assert page.evaluate("_space4.ship().yaw") in (15, 165), "landed, it shows its cruising three-quarter view (or its mirror)"
        page.wait_for_function("_space4.ship().state === 'away'", timeout=70_000)
        sh = page.evaluate("_space4.ship()")
        assert 1 <= sh["landings"] and 1 <= len(sh["landedOn"]) <= stops, sh
        assert len(set(sh["landedOn"])) == len(sh["landedOn"]), f"one landing per world: {sh['landedOn']}"
        assert sh["dives"] == 0 and sh["minHole"] > 3.2, sh
        assert sh["nextIn"] >= 30, f"then it is away a good while before it comes again: {sh}"
        assert errs == []

    def test_the_starship_is_a_baked_sheet_of_a_3d_model(self, page):
        """2026-11-23 (later): the ship is a 3-D model ray-marched offline (space4_ship_bake.html →
        space4.ship.js): four yaws (the game mirrors them for the other half of a turn) and the
        landing legs as a frame of their own. The scene loads the sheet from beside its own file."""
        errs = _open(page)
        _ship_ready(page)
        m = page.evaluate("(() => { const m = window.SPACE4_SHIP; return {yaws: m.yaws, legs: m.legs, cw: m.cw, ch: m.ch, ppu: m.ppu, el: m.el, webp: m.src.startsWith('data:image/webp;base64,'), kb: Math.round(m.src.length/1024)}; })()")
        assert m["yaws"] == [15, 40, 65, 90] and m["legs"] == 4 and m["webp"], m
        assert m["cw"] == round(2.4 * m["ppu"]) and m["kb"] < 200, m
        assert errs == []

    def test_the_starship_sometimes_falls_into_the_hole(self, page):
        """…and sometimes the tour ends in the black hole: a tightening spiral, and it is gone."""
        errs = _open(page)
        _ship_ready(page)
        assert page.evaluate("_space4.shipVisit(true)") >= 1
        page.wait_for_function("_space4.ship().state === 'spiral'", timeout=70_000)
        page.wait_for_function("_space4.ship().dives === 1 && _space4.ship().state === 'away'", timeout=8_000)
        assert page.evaluate("_space4.ship().landings") >= 1
        assert errs == []

    def test_empty_sky_scatters_travellers_and_hides_the_bubble(self, page):
        _open(page)
        _tap_kind(page, "planet")
        assert page.evaluate("_space4.fact") != ""
        pt = page.evaluate("""(() => { for (let i = 0; i < 400; i++){ const x = 40 + Math.random() * (innerWidth - 80), y = 40 + Math.random() * innerHeight * 0.6;
            if (_space4.hitAt(x, y) === null && _space4.stars().every(s => Math.hypot(s.x - x, s.y - y) > 30)) return {x, y}; } return null; })()""")
        assert pt is not None
        page.mouse.click(pt["x"], pt["y"])
        page.wait_for_function("_space4.taps.last === 'sky'", timeout=3_000)
        assert page.evaluate("_space4.fact") == "", "a tap on empty sky closes the fact bubble"


class TestAstronautCat:
    """2026-12-18 (the user: "in the space background add an astronaut cat that comes by now and then"):
    a ginger tabby in a space suit — its face behind a glass bubble, a ringed tail, a jet pack — is one
    more visitor, like the starship and the astronaut. It is away most of the time; it jets in from off
    the screen to a patch of bare sky beside the game (under it on a phone), does one of four things
    there, waves and jets off again. A tap: a happy spin, hearts and a "meow"."""

    def test_the_cat_is_away_at_first_and_comes_by_itself(self, page):
        errs = _open(page)
        c = page.evaluate("_space4.cat()")
        assert c["state"] == "away" and not c["on"] and c["act"] is None and c["toy"] is None, c
        assert c["sprites"], "its parts are baked with the scene, before it ever comes"
        assert 10 < c["nextIn"] <= 32, f"the first visit comes 20–32 s after the scene's first frame: {c}"
        assert c["acts"] == ["wave", "yarn", "fish", "laser"]
        assert "cat" not in {q["kind"] for q in page.evaluate("_space4.targets()")}, "while it is away a tap can't reach it"
        # the scheduler brings it (hurried along here: the hook only moves the time of the next visit)
        page.wait_for_function("_space4.ship().state === 'away'", timeout=70_000)
        assert page.evaluate("_space4.catSoon(0.3)")
        page.wait_for_function("_space4.cat().state === 'in'", timeout=5_000)
        c = page.evaluate("_space4.cat()")
        assert c["visits"] == 1 and c["act"] in c["acts"] and c["zone"], c
        assert not page.evaluate("_space4.catSoon(0)") and page.evaluate("_space4.catVisit()") is False, "it is here already"
        page.wait_for_function("_space4.cat().state === 'act'", timeout=8_000)
        c = page.evaluate("_space4.cat()")
        assert c["zone"]["x0"] - 16 <= c["x"] <= c["zone"]["x1"] + 16 and c["zone"]["y0"] - 30 <= c["y"] <= c["zone"]["y1"] + 30, c
        assert "cat" in {q["kind"] for q in page.evaluate("_space4.targets()")}
        assert errs == []

    def test_the_cat_waits_for_the_starship_to_go(self, page):
        """Two visitors at once would crowd the sky: while the starship is on its tour the cat's visit is put off."""
        errs = _open(page)
        _ship_ready(page)
        assert page.evaluate("_space4.shipVisit(false)") >= 1
        assert page.evaluate("_space4.catSoon(0)")
        page.wait_for_timeout(1500)
        c, ship = page.evaluate("_space4.cat()"), page.evaluate("_space4.ship().state")
        assert ship != "away" and c["state"] == "away" and 0 < c["nextIn"] <= 2.1, (ship, c)
        assert errs == []

    @pytest.mark.parametrize("act", ["wave", "yarn", "fish", "laser"])
    def test_a_visit_from_beginning_to_end(self, page, act):
        """It jets in from off the screen (puffs behind it), does its act — waves and somersaults · lets a ball of
        wool go, chases it, bats it and hugs it · paddles to three fish snacks and pockets them · stalks and pounces on
        a laser dot until the dot goes out — and jets off, and is then away for a good while. All of it beside the
        game's column, inside the frame and well away from the black hole."""
        errs = _open(page)
        r = page.evaluate(CAT_VISIT, {"act": act, "limit": 45_000})
        assert r["act"] == act and r["states"] == ["in", "act", "out", "away"], r
        f, z = r["first"], r["zone"]
        assert f["x"] < 0 or f["x"] > r["W"] or f["y"] < 0, f"it comes in from off the screen: {f}"
        assert r["puffs"] > 0, "its jet pack leaves puffs behind"
        assert z["x1"] <= r["W"] / 2 - 350 or z["x0"] >= r["W"] / 2 + 350, f"it plays beside the game's column, not behind it: {z}"
        assert r["strayed"] == 0 and r["offFrame"] == 0, r
        assert r["minHole"] > 3.8, f"it keeps well clear of the hole: {r['minHole']:.2f} hole radii"
        toys = [t for t in r["toys"] if t != "none"]
        if act == "wave":
            assert r["toys"] == ["none"] and "happy" in r["eyes"], r
        elif act == "yarn":
            assert toys == ["yarn-held", "yarn-free", "yarn-held"] and r["hearts"] >= 2 and "happy" in r["eyes"], r
        elif act == "fish":
            assert toys == ["fish3", "fish2", "fish1", "fish0"] and r["hearts"] >= 1 and "happy" in r["eyes"], r
        else:
            assert toys == ["laser-on", "laser-off"] and {"wide", "blink"} <= set(r["eyes"]), r
        e = r["end"]
        assert e["state"] == "away" and e["visits"] == 1 and e["x"] < -900 and e["toy"] is None and e["hearts"] == 0, e
        assert 49 <= e["nextIn"] <= 85, f"then it is away a good while before it comes again: {e}"
        assert "cat" not in r["kinds"]
        assert errs == []

    def test_the_cat_does_something_else_every_visit(self, page):
        """The four acts come out of a shuffled bag: all four before any comes again, and never the same twice running."""
        errs = _open(page)
        acts = []
        for _ in range(5):
            acts.append(page.evaluate("_space4.catVisit()"))
            assert page.evaluate("_space4.catLeave()")
            page.wait_for_function("_space4.cat().state === 'away'", timeout=10_000)
        assert sorted(acts[:4]) == ["fish", "laser", "wave", "yarn"] and acts[4] != acts[3], acts
        assert page.evaluate("_space4.cat().visits") == 5 and not page.evaluate("_space4.catLeave()")
        assert errs == []

    def test_a_tap_makes_the_cat_spin_and_meow(self, page):
        """A tap: it stops what it is doing, spins head over heels with a happy face, hearts float up, a "meow"
        bubble opens over its helmet — and the fact bubble (Félicette, the first cat in space) opens clear of both.
        Then it goes back to its game."""
        errs = _open(page)
        assert page.evaluate("_space4.catVisit('yarn')") == "yarn"
        page.wait_for_function("(() => { const c = _space4.cat(); return c.state === 'act' && !!c.toy && !c.toy.held; })()", timeout=10_000)
        page.wait_for_timeout(700)                                                       # the chase is on
        _tap_kind(page, "cat")
        c = page.evaluate("_space4.cat()")
        assert c["spinning"] and c["meow"] and c["hearts"] >= 3 and c["taps"] == 1, c
        page.wait_for_function("_space4.cat().eyes === 'happy'", timeout=1_000)
        fact = _plain(page.evaluate("_space4.fact"))
        assert "חתול אסטרונאוט" in fact and "פליסט" in fact, fact
        b = page.evaluate("(() => { const r = document.getElementById('gxy-fact').getBoundingClientRect(); return {top: r.top, bottom: r.bottom}; })()")
        assert b["bottom"] <= c["y"] - 84 * c["k"] or b["top"] >= c["y"] + 50 * c["k"], f"the fact bubble covers neither the cat nor its meow: {b} {c}"
        # while the meow shows, the cat and its wool stay where they were tapped
        held = page.evaluate("""async () => { const S = _space4, a = S.cat(), t0 = performance.now(); let d = 0, n = 0;
            await new Promise(done => { const tick = () => { const c = S.cat(); if (!c.meow || performance.now() - t0 > 4000) return done();
                d = Math.max(d, Math.hypot(c.x - a.x, c.y - a.y), Math.hypot(c.toy.x - a.toy.x, c.toy.y - a.toy.y)); n++; requestAnimationFrame(tick); }; tick(); });
            return {d, n, at: S.cat()}; }""")
        assert held["n"] > 5 and held["d"] < 1, held
        page.wait_for_function("!_space4.cat().spinning && !_space4.cat().meow", timeout=5_000)
        at = held["at"]
        page.wait_for_function(f"Math.hypot(_space4.cat().x - {at['x']}, _space4.cat().y - {at['y']}) > 4", timeout=5_000)   # …and on it plays
        assert page.evaluate("_space4.cat().state") == "act"
        assert errs == []

    def test_on_a_phone_the_cat_plays_below_the_game(self, page):
        """A phone has no bare sky beside the game: there the cat is smaller and keeps to the band under it."""
        page.set_viewport_size({"width": 390, "height": 844})
        errs = _open(page)
        r = page.evaluate(CAT_VISIT, {"act": "yarn", "limit": 45_000})
        assert r["states"] == ["in", "act", "out", "away"] and r["k"] == pytest.approx(0.68), r
        assert r["zone"]["y0"] >= 844 * 0.6 and r["minY"] > 844 * 0.55, f"under the game's card: {r['zone']} {r['minY']}"
        assert r["strayed"] == 0 and r["offFrame"] == 0 and r["minHole"] > 3.8, r
        assert errs == []


class TestDeepSky:
    def test_the_deep_sky_is_a_still_painting_that_keeps_clear_of_the_hole(self, page):
        errs = _open(page)
        info = page.evaluate("""() => {
            const cs = [...document.querySelectorAll('#stage canvas')], art = cs[1], g = art.getContext('2d'), bh = _space4.bh, k = art.width / innerWidth;
            const a = (x, y) => g.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data[3];
            let lit = 0; for (let i = 0; i < 400; i++) if (a(Math.random() * innerWidth * .6, Math.random() * innerHeight * .8) > 8) lit++;
            const before = art.toDataURL().length;
            return { n: cs.length, hole: a(bh.x, bh.y), disk: a(bh.x - bh.r * 3, bh.y), lit: lit / 400, perf: _space4.perf(), before };
        }""")
        assert info["n"] == 3, "the WebGL sky, the deep sky, the moving layer"
        assert info["hole"] == 0 and info["disk"] == 0, "nothing is painted over the hole or its disk"
        assert info["lit"] > 0.6, "away from the hole the sky is full of gas and stars"
        assert info["perf"]["deepSky"] and info["perf"]["skyMs"] < 500, "painted once, quickly"
        page.wait_for_timeout(700)
        assert page.evaluate("document.querySelectorAll('#stage canvas')[1].toDataURL().length") == info["before"], "frames go by and the painting is never touched"
        assert errs == []

    def test_every_world_has_a_night_side_away_from_the_sun(self, page):
        errs = _open(page)
        page.evaluate("_space4.spawnAll()")
        page.wait_for_timeout(900)
        r = page.evaluate("""() => {
            const cv = document.querySelectorAll('#stage canvas')[2], g = cv.getContext('2d'), k = cv.width / innerWidth, B = _space4.bodies(), s = B.saturn, sun = B.sun;
            const d = Math.hypot(sun.x - s.x, sun.y - s.y), ux = (sun.x - s.x) / d, uy = (sun.y - s.y) / d;
            const lum = (x, y) => { const p = g.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data; return p[0] + p[1] + p[2]; };
            return { day: lum(s.x + ux * s.r * .55, s.y + uy * s.r * .55), night: lum(s.x - ux * s.r * .8, s.y - uy * s.r * .8), on: s.on };
        }""")
        assert r["on"] and r["day"] > r["night"] * 2.5, f"Saturn's face toward the Sun is far brighter than the face away from it: {r}"
        assert errs == []


class TestTheHolePulls:
    def test_the_hole_swallows_what_flies_by_and_everything_a_tap_makes(self, page):
        errs = _open(page)
        e0 = page.evaluate("_space4.eaten()")
        # a tap on empty sky, far from the hole: a burst of bright particles leaves the spot…
        pt = page.evaluate("""(() => { for (let i = 0; i < 400; i++){ const x = innerWidth * (0.08 + Math.random() * 0.3), y = innerHeight * (0.1 + Math.random() * 0.5);
            if (_space4.hitAt(x, y) === null && _space4.stars().every(s => Math.hypot(s.x - x, s.y - y) > 30)) return {x, y}; } return null; })()""")
        assert pt is not None
        page.mouse.click(pt["x"], pt["y"])
        page.wait_for_function("_space4.taps.last === 'sky' && _space4.particles().tapped === 12", timeout=3_000)
        far = page.evaluate("Math.hypot(_space4.bh.x - %f, _space4.bh.y - %f) / _space4.bh.r" % (pt["x"], pt["y"]))
        assert far > 6, "the tap was a long way from the hole"
        # …they bend toward the hole (soon every one is nearer than where it began)…
        page.wait_for_function(f"_space4.particles().list.length > 0 && _space4.particles().list.every(s => s.d < {far})", timeout=14_000)
        # …one that is caught does not vanish at the rim (2026-11-23: it used to, in a flash that read as an explosion on
        # the hole): it is still there deep inside the shadow, well under one shadow radius from the centre, falling in…
        page.wait_for_function("_space4.particles().list.some(s => s.d < 0.8)", timeout=20_000)
        # …and the hole takes every one of them
        page.wait_for_function(f"_space4.eaten().tap === {e0['tap']} + 12 && _space4.particles().tapped === 0", timeout=20_000)
        # the particles that only fly across the screen are swallowed too, and replaced
        page.wait_for_function(f"_space4.eaten().n - _space4.eaten().tap >= {e0['n'] - e0['tap']} + 3", timeout=40_000)
        assert page.evaluate("_space4.particles().flying") in (10, 18)
        # a tap on the starship throws particles as well — the hole takes those too
        e1 = page.evaluate("_space4.eaten().tap")
        _ship_ready(page)
        page.evaluate("_space4.shipVisit(false)")
        page.wait_for_function("_space4.ship().state === 'landed'", timeout=15_000)
        _tap_kind(page, "ship")
        page.wait_for_function("_space4.particles().tapped > 0", timeout=3_000)
        page.wait_for_function(f"_space4.eaten().tap > {e1} && _space4.particles().tapped === 0", timeout=20_000)
        assert errs == []


class TestRenderingCost:
    """The reason for the redesign: the 2-D layer must stay cheap. The old layer
    issued ~3,300 canvas calls a frame; this one bakes everything into sprites."""

    def test_a_frame_is_a_few_hundred_canvas_calls_and_bakes_no_gradients(self, page):
        errs = _open(page, counter=True)
        page.wait_for_timeout(1500)                                                      # let the first bakes finish
        page.evaluate("(() => { const C = window.__cc; C.frames = 0; C.calls = {}; C.total = 0; })()")
        page.wait_for_function("window.__cc.frames >= 120", timeout=30_000)
        c = page.evaluate("window.__cc")
        f = c["frames"]
        per = {k: v / f for k, v in c["calls"].items()}
        # ~650 at full detail, most of them rect / lineTo segments inside a couple of dozen batched paths (the old layer: ~3,300)
        assert c["total"] / f < 900, f"{c['total'] / f:.0f} canvas calls a frame: {per}"
        assert per.get("fill", 0) + per.get("stroke", 0) < 60, "paths are batched: a few dozen fills and strokes a frame"
        assert per.get("createRadialGradient", 0) + per.get("createLinearGradient", 0) < 1, "no gradients are built per frame — everything soft is a baked sprite"
        assert per.get("clip", 0) < 1 and per.get("drawImage", 0) < 140
        assert errs == []

    def test_the_starships_visit_stays_cheap(self, page):
        """While the starship flies, lands and lifts off the frame stays within the same budget: its
        hull, flames, beam and lights are baked sprites, its trail four strokes — no gradient per frame."""
        errs = _open(page, counter=True)
        _ship_ready(page)
        page.evaluate("_space4.shipVisit(false)")
        page.wait_for_timeout(600)
        page.evaluate("(() => { const C = window.__cc; C.frames = 0; C.calls = {}; C.total = 0; })()")
        page.wait_for_function("window.__cc.frames >= 150", timeout=30_000)
        c = page.evaluate("window.__cc")
        f = c["frames"]
        per = {k: v / f for k, v in c["calls"].items()}
        assert page.evaluate("_space4.ship().state") != "away"
        assert c["total"] / f < 900, f"{c['total'] / f:.0f} canvas calls a frame: {per}"
        assert per.get("fill", 0) + per.get("stroke", 0) < 60 and per.get("drawImage", 0) < 140, per
        assert per.get("createRadialGradient", 0) + per.get("createLinearGradient", 0) < 1 and per.get("clip", 0) < 1, per
        assert errs == []

    def test_the_cats_visit_stays_cheap(self, page):
        """The astronaut cat is a dozen baked parts blitted at their joints (its toys, hearts, puffs and "meow"
        bubble are sprites too; the wool's thread is one stroke): chasing its wool, tapped, hearts flying, the
        frame stays within the same budget."""
        errs = _open(page, counter=True)
        assert page.evaluate("_space4.catVisit('yarn')") == "yarn"
        page.wait_for_function("(() => { const c = _space4.cat(); return c.state === 'act' && !!c.toy && !c.toy.held; })()", timeout=10_000)
        _tap_kind(page, "cat")
        page.evaluate("(() => { const C = window.__cc; C.frames = 0; C.calls = {}; C.total = 0; })()")
        page.wait_for_function("window.__cc.frames >= 240", timeout=30_000)
        c = page.evaluate("window.__cc")
        f = c["frames"]
        per = {k: v / f for k, v in c["calls"].items()}
        assert page.evaluate("_space4.cat().state") == "act" and page.evaluate("_space4.cat().taps") == 1
        assert c["total"] / f < 900, f"{c['total'] / f:.0f} canvas calls a frame: {per}"
        assert per.get("fill", 0) + per.get("stroke", 0) < 60 and per.get("drawImage", 0) < 140, per
        assert per.get("createRadialGradient", 0) + per.get("createLinearGradient", 0) < 1 and per.get("clip", 0) < 1, per
        assert errs == []

    def test_the_parade_of_every_world_stays_cheap_too(self, page):
        _open(page, counter=True)
        page.evaluate("_space4.spawnAll(); _space4.startNova(); _space4.flare()")
        page.wait_for_timeout(1200)
        page.evaluate("(() => { const C = window.__cc; C.frames = 0; C.calls = {}; C.total = 0; })()")
        page.wait_for_function("window.__cc.frames >= 90", timeout=30_000)
        c = page.evaluate("window.__cc")
        assert c["total"] / c["frames"] < 1300, f"{c['total'] / c['frames']:.0f} canvas calls a frame with eight worlds, a nova and a flare"
        p = page.evaluate("_space4.perf()")
        assert p["passers"] == 8 and p["ms2d"] < 8, p

    def test_the_last_resort_tier_thins_the_detail_out(self, page):
        _open(page)
        p = page.evaluate("_space4.perf()")
        if p["lite"]:
            assert p["deepSky"] and p["dust"] == 130 and p["travellers"] == 10, "the still painting stays: it is free"
        else:
            assert p["deepSky"] and p["dust"] == 260 and p["travellers"] == 18 and p["stars"] > 100


class TestFitAndLifecycle:
    def test_a_phone_keeps_the_hole_in_place_and_every_target_on_screen(self, page):
        page.set_viewport_size({"width": 390, "height": 844})
        errs = _open(page)
        bh = page.evaluate("_space4.bh")
        assert bh["x"] == pytest.approx(390 * 0.90) and bh["y"] == pytest.approx(844 * 0.36) and bh["r"] == pytest.approx(390 * 0.075)
        T = page.evaluate("_space4.targets()")
        kinds = {q["kind"] for q in T}
        assert {"bh", "planet", "earth", "galaxy", "cons", "sun", "astro", "orbiter"} <= kinds
        # a resize re-lays the scene for the new window
        page.set_viewport_size({"width": 1280, "height": 800})
        page.wait_for_function("Math.abs(_space4.bh.x - 1280 * 0.9) < 1 && Math.abs(_space4.bh.r - 800 * 0.075) < 1", timeout=8_000)
        assert errs == []

    def test_restart_leaves_three_canvases_and_no_errors(self, page):
        errs = _open(page)
        page.evaluate("document.getElementById('toggle').click()")
        page.wait_for_function("!!window._space4 && _space4.perf().frames > 5 && _space4.perf().frames < 400", timeout=60_000)
        assert page.evaluate("document.querySelectorAll('#stage canvas').length") == 3
        assert errs == []


class TestInGame:
    def test_the_galaxy_theme_loads_the_redesigned_scene(self, page):
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.evaluate("pickTheme('galaxy')")
        page.wait_for_function("!!window._space4 && _space4.perf().frames > 10", timeout=60_000)
        # the scene's first frame takes the loading screen down. The loader must know this scene is a slow one BY NAME
        # (its first load happens before the module object exists) — otherwise the screen waits for its 40 s safety timeout
        assert page.evaluate("SLOW_BGS.indexOf('space4') >= 0 && !!LOAD_LABELS.space4 && !!LOAD_STEPS.space4")
        page.wait_for_function("!BG_LOADING.showing()", timeout=5_000)
        info = page.evaluate("""() => ({
            body: document.body.classList.contains('theme-galaxy'),
            skin: [...document.querySelectorAll('link[rel=stylesheet]')].some(l => (l.getAttribute('href') || '').endsWith('space.skin.css')),
            stage: getComputedStyle(document.getElementById('stars-layer')).display,
            canvases: document.querySelectorAll('#stars-layer canvas').length,
            modules: Object.keys(window.BACKGROUNDS),
            bh: _space4.bh, w: innerWidth, h: innerHeight,
        })""")
        assert info["body"] and info["skin"] and info["stage"] == "block" and info["canvases"] == 3
        assert "space4" in info["modules"] and "space3" not in info["modules"] and "space2" not in info["modules"], "the older scenes are not loaded"
        assert info["bh"]["x"] == pytest.approx(info["w"] * 0.90) and info["bh"]["y"] == pytest.approx(info["h"] * 0.36)
        # a tap on the game's own controls is not a tap on the sky
        before = page.evaluate("_space4.taps.total")
        page.evaluate("document.querySelector('#ans, #ans1').click()")      # (a dispatched click: some exercises keep the box pulsing, never "stable" for a real one)
        assert page.evaluate("_space4.taps.total") == before
        # another theme: the scene cleans up after itself; and back again
        page.evaluate("pickTheme('girls')")
        page.wait_for_function("document.body.classList.contains('theme-girls') && !window._space4", timeout=TIMEOUT)
        page.evaluate("pickTheme('galaxy')")
        page.wait_for_function("!!window._space4 && _space4.perf().frames > 5", timeout=60_000)
        assert page.evaluate("document.querySelectorAll('#stars-layer canvas').length") == 3
        assert errs == []

    def test_the_astronaut_cat_plays_beside_the_game_and_answers_a_tap(self, page):
        """In the real game the cat keeps to the bare sky beside the game's column — where a tap reaches it —
        and it leaves with the scene when the theme changes."""
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.evaluate("pickTheme('galaxy')")
        page.wait_for_function("!!window._space4 && _space4.perf().frames > 10", timeout=60_000)
        page.wait_for_function("!BG_LOADING.showing()", timeout=5_000)
        assert page.evaluate("_space4.cat().state") == "away"
        assert page.evaluate("_space4.catVisit('wave')") == "wave"
        page.wait_for_function("_space4.cat().state === 'act'", timeout=10_000)
        g = page.evaluate("(() => { const r = document.querySelector('.wrap').getBoundingClientRect(); return {l: r.left, r: r.right, c: _space4.cat()}; })()")
        c = g["c"]
        assert c["x"] + 30 * c["k"] < g["l"] or c["x"] - 30 * c["k"] > g["r"], f"beside the column, not behind it: {g}"
        page.mouse.click(c["x"], c["y"])
        page.wait_for_function("_space4.taps.last === 'cat' && _space4.cat().spinning && _space4.cat().meow", timeout=3_000)
        assert "חתול אסטרונאוט" in _plain(page.evaluate("_space4.fact"))
        page.evaluate("pickTheme('girls')")
        page.wait_for_function("document.body.classList.contains('theme-girls') && !window._space4", timeout=TIMEOUT)
        assert errs == []
