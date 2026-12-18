"""The REEF, painted again from scratch (backgrounds/reef/reef4.bg.js, the 🐠 theme):
a lush, deep reef — two coral masses framing a channel of sand, every colony
painted with light and shade, sea fans and soft corals swaying, real reef fish.
All of that richness is BAKED: the whole still picture is one opaque layer, the
moving light is one small masked layer, every creature is a FLIPBOOK (its
swimming loop rendered once, then one image blit per frame); only a creature in
the middle of its trick is drawn live. The scene tests run on the standalone
reef4.html harness (window._reef4 hooks); the last class opens the real game.
The cleaning station has its own file (test_reef_station.py).

The reef is TWO places (TestTwoWorlds): world 'a' (the coral garden — everything
above) and world 'b' (the canyon, with creatures of its own). Each stands as the
other's far reef — its real outline, small and in one tone, out in the blue — and
a tap on that far reef swims there: the world we leave becomes the far one."""
from pathlib import Path
import pytest
from helpers import GAME_URL, TIMEOUT

REEF = (Path(__file__).resolve().parent.parent / "backgrounds" / "reef" / "reef4.html").as_uri()
SAND = 800           # the sand line in design units


def _open(page):
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" and "font" not in m.text.lower() else None)
    page.goto(REEF)
    page.wait_for_function("!!window._reef4 && _reef4.ready() && _reef4.baked()", timeout=TIMEOUT)
    # the harness bar sits over the water — out of the way of the real taps below;
    # quality is pinned (headless frame gaps would step it down by themselves), the
    # clock is held and nothing happens on the schedule — each test brings its own
    page.evaluate("document.getElementById('bar').style.display = 'none'; _reef4.quality(2); _reef4.setSpeed(0); _reef4.auto(false)")
    page.wait_for_function("_reef4.perf().queue === 0 && _reef4.perf().books >= 10", timeout=TIMEOUT)
    return errs


def _hour(page, tod, name):
    page.evaluate(f"_reef4.setTod({tod})")
    page.wait_for_function(f"_reef4.phase() === '{name}'", timeout=5_000)


def _tap_when_free(page, hook):
    """A real tap on a target once no creature is swimming in front of it — or about
    to (they keep moving between the look and the tap, so the look takes a margin)."""
    page.wait_for_function(f"(() => {{ const p = _reef4.{hook}; return [[0, 0], [-24, 0], [24, 0], [0, -24], [0, 24]].every(d => _reef4.hitAt(p.x + d[0], p.y + d[1]) === null); }})()", timeout=30_000)
    xy = page.evaluate(f"_reef4.{hook}")
    page.mouse.click(xy["x"], xy["y"])


# ── the two worlds ───────────────────────────────────────────────────────────
A_KINDS = {"clown", "dory", "bfly", "ytang", "angel", "parrot", "gramma", "idol", "wrasse", "chromis", "fusil", "anthias",
           "octopus", "seahorse", "puffer", "crab", "jelly"}
B_KINDS = {"trigger", "foxface", "powder", "flame", "box", "mandarin", "grouper", "copper", "firefish", "jack", "damsel", "banggai",
           "lionfish", "moray", "eels", "cuttle", "ray", "hermit", "nudi"}


def _go(page):
    """To the other world at once (the journey itself has its own tests) — and wait until all of it is there."""
    assert page.evaluate("_reef4.travel({instant: true})") is True
    page.wait_for_function("!_reef4.travelling() && _reef4.baked() && _reef4.perf().queue === 0 && _reef4.perf().books >= 10", timeout=TIMEOUT)


def _far_spot(page):
    """A point where the far reef shows, once no creature swims in front of it (with a margin: they keep moving)."""
    h = page.wait_for_function("""(() => { const p = _reef4.farXY();
        return p && [[0, 0], [-20, 0], [20, 0], [0, -20], [0, 20]].every(d => _reef4.hitAt(p.x + d[0], p.y + d[1]) === null) ? p : null; })()""", timeout=30_000)
    return h.json_value()


# How well the far reef AS IT IS SHOWN matches each world's own standing shape (its reef layer and its plants, in
# colour, where they stand), carried to where the far reef stands: scaled by f about (px, py). For every column of
# the far reef's outline: is the world's outline there too, within a few units? → { a: [hits, columns], b: […] }
CREST = """(() => {
  const T = _reef4, F = T.far(), DW = T.layout().DW, n = 96, N = 384, far = T.farCrest(n), out = { far: F.world };
  for (const id of ['a', 'b']){
    const own = T.crest(id, N); let seen = 0, hit = 0;
    for (let i = 0; i < n; i++){
      if (far[i] === null) continue;
      const xw = ((i + 0.5) / n * DW - F.px * (1 - F.f)) / F.f; if (xw < DW * 0.16 || xw > DW * 0.84) continue;      // (its two ends melt into the water)
      const j = Math.min(N - 1, Math.floor(xw / DW * N)); let best = 1e9;
      for (let d = -2; d <= 2; d++){ const y = own[j + d]; if (y != null) best = Math.min(best, Math.abs(far[i] - (F.py * (1 - F.f) + F.f * y))); }
      if (best > 1e8) continue;
      seen++; if (best < 9) hit++;
    }
    out[id] = [hit, seen];
  }
  return out;
})()"""

# the frame's own pixels: how bright it is ON the far reef (well inside it, in the column where most of it shows) and in the
# open water just over its top — null while a creature is in the way of either
PIXELS = """(() => {
  const T = _reef4; let best = null;
  for (let x = 12; x < innerWidth - 12; x += 8){
    let top = 0; while (top < innerHeight && !T.hitFar(x, top)) top += 4;
    let run = 0; while (top + run < innerHeight && T.hitFar(x, top + run)) run += 4;
    if (run >= 48 && (!best || run > best.run) && T.whatAt(x, top + 30) === 'far' && T.whatAt(x, top - 30) === 'water') best = { x, top, run };
  }
  if (!best) return null;
  const p = { x: best.x, y: best.top + 30 }, up = { x: best.x, y: best.top - 30 };
  for (const q of [p, up]) for (const d of [[0, 0], [-14, 0], [14, 0], [0, -14], [0, 14]]) if (T.hitAt(q.x + d[0], q.y + d[1]) !== null) return null;
  const cv = document.querySelector('#stage canvas'), k = cv.width / innerWidth, c = cv.getContext('2d');
  const lum = q => { const d = c.getImageData(Math.round(q.x * k) - 2, Math.round(q.y * k) - 2, 5, 5).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1; return s / 25; };
  return { far: lum(p), water: lum(up), at: p };
})()"""

# counts what a page asks of the browser: animation frames, and the listeners a background lives on
SPY = """(() => {
  const raf = window.requestAnimationFrame.bind(window); window.__raf = 0;
  window.requestAnimationFrame = cb => { window.__raf++; return raf(cb); };
  window.__lis = { click: 0, resize: 0 };
  const da = document.addEventListener.bind(document), dr = document.removeEventListener.bind(document);
  document.addEventListener = function(t, f, o){ if (t === 'click') window.__lis.click++; return da(t, f, o); };
  document.removeEventListener = function(t, f, o){ if (t === 'click') window.__lis.click--; return dr(t, f, o); };
  const wa = window.addEventListener.bind(window), wr = window.removeEventListener.bind(window);
  window.addEventListener = function(t, f, o){ if (t === 'resize') window.__lis.resize++; return wa(t, f, o); };
  window.removeEventListener = function(t, f, o){ if (t === 'resize') window.__lis.resize--; return wr(t, f, o); };
})()"""


class TestPicture:
    def test_the_reef_is_laid_out(self, page):
        errs = _open(page)
        lay = page.evaluate("_reef4.layout()")
        DW = lay["DW"]
        assert not lay["narrow"]
        assert lay["left"]["x1"] < DW * 0.35 and lay["right"]["x0"] > DW * 0.65, "a coral mass on the left, another on the right — the middle is open sand under the game card"
        assert lay["station"]["x"] < lay["left"]["x1"] and lay["left"]["x1"] < lay["chest"]["x"] < lay["right"]["x0"]
        assert (lay["anemones"], lay["clams"], lay["stars"]) == (2, 2, 4)
        assert lay["corals"] >= 100 and lay["plants"] >= 14, "a dense reef: over a hundred painted colonies, the sea fans and soft corals swaying"
        assert page.evaluate("document.querySelectorAll('#stage canvas').length") == 1
        assert errs == []

    def test_the_day_is_a_gradient_not_a_repaint(self, page):
        errs = _open(page)
        bakes = page.evaluate("_reef4.perf().bakes")
        for tod, name in [(0.03, "dawn"), (0.16, "morning"), (0.36, "noon"), (0.55, "golden"),
                          (0.67, "sunset"), (0.77, "dusk"), (0.90, "night")]:
            _hour(page, tod, name)
        night = page.evaluate("_reef4.look()")
        assert night["glow"] == 1 and night["ovA"] > 0.5 and night["ray"] == 0, "night: a deep gradient over the frame, the reef's own light showing, no sun rays"
        _hour(page, 0.36, "noon")
        assert page.evaluate("_reef4.look().ovA") == 0, "by day there is no overlay at all"
        assert page.evaluate("_reef4.perf().bakes") == bakes, "a whole day went by and nothing was baked or repainted"
        # the clock runs by itself: speeded up, the morning turns to noon
        _hour(page, 0.16, "morning")
        page.evaluate("_reef4.setSpeed(40)")
        page.wait_for_function("_reef4.phase() === 'noon'", timeout=15_000)
        assert errs == []

    def test_tapping_the_bright_patch_of_surface_moves_to_the_next_hour(self, page):
        _open(page)
        _hour(page, 0.36, "noon")
        _tap_when_free(page, "sunXY()")
        page.wait_for_function("_reef4.phase() === 'golden' && _reef4.taps().hour === 1", timeout=6_000)


class TestCheapToRender:
    def test_every_creature_is_one_image_and_a_frame_paints_few_pixels(self, page):
        errs = _open(page)
        page.wait_for_timeout(1200)
        p = page.evaluate("_reef4.perf()")
        assert p["live"] == 0, "nobody is doing a trick: not one creature is drawn as vectors"
        assert p["cast"] >= 24, f"a full reef: {p['cast']} creatures"
        assert p["blits"] < 100, f"{p['blits']} image draws for the whole frame"
        assert p["screens"] < 4.8, f"by day a frame paints {p['screens']:.2f} screens of pixels"
        assert p["bookMP"] < 12, f"the flipbooks hold {p['bookMP']:.1f} megapixels"
        assert p["costEma"] < 6, f"{p['costEma']:.2f} ms of script per frame"
        _hour(page, 0.90, "night")
        page.wait_for_timeout(900)
        assert page.evaluate("_reef4.perf().screens") < 5.8, "at night: one more screen for the gradient, a quarter for the reef's own light"
        assert errs == []

    def test_only_a_creature_doing_its_trick_is_drawn_live(self, page):
        _open(page)
        assert page.evaluate("_reef4.act('octopus')") is True
        page.wait_for_function("_reef4.perf().live === 1", timeout=3_000)
        page.wait_for_function("_reef4.perf().live === 0 && _reef4.actors().find(a => a.kind === 'octopus').act === null", timeout=8_000)

    def test_a_lower_quality_tier_draws_less(self, page):
        _open(page)
        page.wait_for_timeout(800)
        full = page.evaluate("_reef4.perf()")
        assert page.evaluate("_reef4.quality(0)") == 0
        page.wait_for_timeout(900)
        low = page.evaluate("_reef4.perf()")
        assert low["Q"] == 0 and low["blits"] < full["blits"] and low["screens"] < full["screens"] - 0.3, "no rays, no caustics"
        assert page.evaluate("_reef4.quality(2)") == 2

    def test_nobody_orbits_a_target(self, page):
        _open(page)
        page.wait_for_timeout(8000)
        o = page.evaluate("_reef4.orbit()")
        assert o["arrived"] + o["passed"] > 10 and o["stale"] == 0, f"targets are retired by arriving or passing, never by timing out: {o}"

    def test_the_second_world_and_the_journey_are_as_cheap(self, page):
        errs = _open(page)
        a = page.evaluate("_reef4.perf()")
        assert a["parkedBooks"] >= 10, "the other world's flipbooks were baked in idle slices, before anyone asked to go there"
        _go(page)
        page.wait_for_timeout(1200)
        p = page.evaluate("_reef4.perf()")
        assert page.evaluate("_reef4.world()") == "b"
        assert p["live"] == 0, "world b: nobody is doing a trick, not one creature is drawn as vectors"
        assert p["cast"] >= 24, f"a full reef there too: {p['cast']} creatures"
        assert p["blits"] < 100, f"{p['blits']} image draws for the whole frame"
        assert p["screens"] < 4.8, f"by day a frame of world b paints {p['screens']:.2f} screens of pixels"
        assert p["bookMP"] < 12, f"the two worlds' flipbooks together hold {p['bookMP']:.1f} megapixels"
        assert p["costEma"] < 6, f"{p['costEma']:.2f} ms of script per frame"
        _hour(page, 0.90, "night")
        page.wait_for_timeout(900)
        assert page.evaluate("_reef4.perf().screens") < 5.8
        _hour(page, 0.36, "noon")
        # the journey: composed live from the two worlds' layers for a little over two seconds — and nothing is baked on the way
        bakes = page.evaluate("_reef4.perf().bakes")
        assert page.evaluate("_reef4.travel()") is True
        page.wait_for_function("!_reef4.travelling() && _reef4.world() === 'a'", timeout=10_000)
        t = page.evaluate("_reef4.perf()")
        assert t["bakes"] == bakes, "the journey baked nothing"
        assert t["tripFrames"] > 10 and t["tripMs"] < 6, f"a frame of the journey costs {t['tripMs']:.2f} ms of script ({t['tripFrames']} frames, the worst {t['tripMax']:.1f} ms)"
        assert errs == []


class TestCast:
    def test_the_residents(self, page):
        errs = _open(page)
        c = page.evaluate("_reef4.counts()")
        assert (c["clown"], c["dory"], c["bfly"], c["ytang"], c["angel"], c["parrot"], c["gramma"], c["idol"], c["wrasse"]) == (3, 1, 2, 2, 1, 1, 2, 2, 1)
        assert (c["chromis"], c["fusil"], c["anthias"]) == (8, 9, 7), "the school behind the sea fans, the far school, the cloud over the right-hand crest"
        assert (c["octopus"], c["seahorse"], c["puffer"], c["crab"], c["jelly"]) == (1, 1, 1, 2, 3)
        fish = page.evaluate("_reef4.actors()")
        assert all(a["y"] < SAND + 100 for a in fish) and all(0 < a["x"] < page.evaluate("_reef4.layout().DW") for a in fish if a["kind"] != "jelly")
        clowns = [a for a in fish if a["kind"] == "clown"]
        assert all(a["role"] == "clown" for a in clowns)
        far = [a for a in fish if a["kind"] == "fusil"]
        assert all(a["layer"] == -1 for a in far), "the far school is drawn behind the sun's rays"
        assert errs == []

    def test_tapping_a_fish_gets_a_trick(self, page):
        errs = _open(page)
        # wait until the parrotfish is in the clear (with a margin: it keeps swimming between the look and the tap)
        page.wait_for_function("(() => { const a = _reef4.fish().find(f => f.kind === 'parrot'); return [[0, 0], [-16, 0], [16, 0], [0, -16], [0, 16]].every(d => _reef4.hitAt(a.cx + d[0], a.cy + d[1]) === 'parrot'); })()", timeout=30_000)
        a = page.evaluate("_reef4.fish().find(f => f.kind === 'parrot')")
        page.mouse.click(a["cx"], a["cy"])
        page.wait_for_function("_reef4.fish().find(f => f.kind === 'parrot').act !== null", timeout=3_000)
        assert page.evaluate("_reef4.fish().find(f => f.kind === 'parrot').act") in ("dash", "roll")
        assert page.evaluate("_reef4.taps().cast") == 1 and page.evaluate("_reef4.bubbles()") > 0
        assert errs == []

    def test_the_tricks(self, page):
        errs = _open(page)
        # a barrel roll, hearts for the butterflyfish pair
        assert page.evaluate("_reef4.act('dory', 'roll')") is True and page.evaluate("_reef4.fish().find(f => f.kind === 'dory').act") == "roll"
        n = page.evaluate("_reef4.particles()")
        assert page.evaluate("_reef4.act('bfly')") is True and page.evaluate("_reef4.fish().find(f => f.kind === 'bfly' && f.act).act") == "hearts"
        page.wait_for_function(f"_reef4.particles() > {n}", timeout=3_000)
        # the octopus changes its coat and puffs ink
        coat = page.evaluate("_reef4.actors().find(a => a.kind === 'octopus').coat")
        assert page.evaluate("_reef4.act('octopus')") is True
        assert page.evaluate("_reef4.actors().find(a => a.kind === 'octopus').coat") != coat
        # the pufferfish balloons (drawn live while it does), a jellyfish flashes, a crab snaps
        for kind, act in (("puffer", "puff"), ("jelly", "pose"), ("crab", "pose"), ("seahorse", "pose")):
            assert page.evaluate(f"_reef4.act('{kind}')") is True
            a = page.evaluate(f"_reef4.actors().find(a => a.kind === '{kind}' && a.act)")
            assert a["act"] == act and a["live"]
        assert page.evaluate("_reef4.act('nobody')") is False
        assert errs == []

    def test_the_visitors_and_the_giants(self, page):
        errs = _open(page)
        assert page.evaluate("_reef4.visit('turtle', {dir: 1, y: 300})") == 1
        assert page.evaluate("_reef4.visit('turtle')") == 0, "one turtle at a time"
        assert page.evaluate("_reef4.visit('dolphin', {dir: -1})") == 2, "the dolphins come as a pair"
        assert page.evaluate("_reef4.visit('shark', {dir: 1, y: 400})") == 1
        t = page.evaluate("_reef4.actors().find(a => a.kind === 'turtle')")
        page.wait_for_function(f"_reef4.actors().find(a => a.kind === 'turtle').x > {t['x']} + 30", timeout=10_000)
        assert page.evaluate("_reef4.act('turtle')") is True and page.evaluate("_reef4.actors().find(a => a.kind === 'turtle').live")
        page.wait_for_function("!_reef4.actors().some(a => a.kind === 'dolphin')", timeout=30_000)          # they cross and are gone
        assert page.evaluate("_reef4.giant('whale', {dir: 1})") is True and page.evaluate("_reef4.giant('orca')") is False, "never two giants"
        g = page.evaluate("_reef4.giantNow()")
        assert g["kind"] == "whale" and g["y"] < 320, "high in the far water"
        assert errs == []

    def test_the_poop_gag(self, page):
        _open(page)
        n = page.evaluate("_reef4.particles()")
        assert page.evaluate("_reef4.poop()") is True and page.evaluate("_reef4.poops()") == 1
        assert page.evaluate("_reef4.particles()") == n + 1


class TestTaps:
    def test_an_anemone_sends_its_clownfish_darting(self, page):
        errs = _open(page)
        _tap_when_free(page, "anemXY(0)")
        page.wait_for_function("_reef4.taps().anemone === 1 && _reef4.bubbles() > 0", timeout=3_000)
        an = page.evaluate("_reef4.anemXY(0)")
        page.wait_for_function(f"_reef4.actors().filter(a => a.kind === 'clown').some(a => Math.hypot(a.cx - {an['x']}, a.cy - {an['y']}) > 150)", timeout=6_000)
        assert errs == []

    def test_a_clam_opens_on_its_pearl_and_the_chest_opens(self, page):
        errs = _open(page)
        _tap_when_free(page, "clamXY(0)")
        page.wait_for_function("_reef4.taps().clam === 1 && _reef4.clams()[0].open > 0.7", timeout=4_000)
        page.wait_for_function("_reef4.clams()[0].open < 0.4", timeout=10_000)                 # and closes again by itself
        _tap_when_free(page, "chestXY()")
        page.wait_for_function("_reef4.taps().chest === 1 && _reef4.chest().open > 0.7", timeout=4_000)
        assert errs == []

    def test_a_coral_a_sea_star_and_the_open_water(self, page):
        errs = _open(page)
        n = page.evaluate("_reef4.particles()")
        # a colony low on the left-hand reef's face (away from the station and from the cloud of anthias)
        i = page.evaluate("(() => { const n = _reef4.layout().corals, W = innerWidth, H = innerHeight; for (let i = 0; i < n; i++){ const p = _reef4.coralXY(i); if (p.x > W * 0.04 && p.x < W * 0.2 && p.y > H * 0.62 && p.y < H * 0.8) return i; } return -1; })()")
        assert i >= 0
        _tap_when_free(page, f"coralXY({i})")
        page.wait_for_function(f"_reef4.taps().coral === 1 && _reef4.particles() >= {n} + 10", timeout=3_000)      # a puff of spawn
        _tap_when_free(page, "starXY(0)")
        page.wait_for_function("_reef4.taps().star === 1", timeout=3_000)
        page.wait_for_function("!!window.ChibiWalker && _reef4.rumiLayer().children.length > 0", timeout=TIMEOUT)   # Rumi glides by
        b = page.evaluate("_reef4.bubbles()")
        _tap_when_free(page, "waterXY()")
        page.wait_for_function(f"_reef4.taps().water === 1 && _reef4.bubbles() > {b}", timeout=3_000)
        assert errs == []


class TestTwoWorlds:
    def test_a_tap_on_the_far_reef_swims_to_it(self, page):
        errs = _open(page)
        assert page.evaluate("_reef4.world()") == "a"
        far = page.evaluate("_reef4.far()")
        assert far["world"] == "b" and far["cells"] > 400 and far["crest"] >= 8, "the other reef stands far off in the channel, and enough of it shows to be tapped"
        xy = _far_spot(page)
        assert page.evaluate(f"_reef4.whatAt({xy['x']}, {xy['y']})") == "far"
        page.mouse.click(xy["x"], xy["y"])
        page.evaluate("_reef4.tripHold(0.3)")                                   # (held there, so that the taps below surely fall on the way)
        st = page.evaluate("({ on: _reef4.travelling(), w: _reef4.world(), taps: _reef4.taps(), trip: _reef4.trip(), n: _reef4.trips() })")
        assert st["on"] and st["taps"]["far"] == 1 and st["n"] == 1
        assert st["w"] == "a" and st["trip"]["from"] == "a" and st["trip"]["to"] == "b", "until we arrive we are still of the world we left"
        assert 1.5 <= st["trip"]["sec"] <= 2.5
        # on the way nothing answers: not the far reef again, not the open water, not the sun
        page.wait_for_timeout(200)
        for q in (xy, page.evaluate("_reef4.waterXY()"), page.evaluate("_reef4.sunXY()")):
            page.mouse.click(q["x"], q["y"])
        assert page.evaluate("_reef4.taps()") == st["taps"] and page.evaluate("_reef4.trips()") == 1
        assert page.evaluate("_reef4.travel()") is False, "nor can a second journey start"
        page.evaluate("_reef4.tripHold(null)")
        page.wait_for_function("!_reef4.travelling() && _reef4.world() === 'b'", timeout=10_000)
        assert page.evaluate("_reef4.far().world") == "a" and page.evaluate("_reef4.trip()") is None
        assert page.evaluate("_reef4.layout().world") == "b" and "lionfish" in page.evaluate("_reef4.counts()")
        assert page.evaluate("document.querySelectorAll('#stage canvas').length") == 1
        assert errs == []

    def test_the_far_reef_is_the_other_world_itself(self, page):
        errs = _open(page)
        _hour(page, 0.36, "noon")
        # from world a: the far reef has world b's own outline (its reef and its plants, where they stand) — not a's
        m = page.evaluate(CREST)
        assert m["far"] == "b" and m["b"][1] >= 12, m
        assert m["b"][0] >= 0.85 * m["b"][1], f"the far reef follows world b's outline: {m}"
        assert m["a"][0] <= 0.5 * m["a"][1], f"… and not world a's: {m}"
        # and it is really in the picture: where it shows the frame is darker than the water over its top
        h = page.wait_for_function(PIXELS, timeout=30_000)
        px = h.json_value()
        assert px["far"] < px["water"] - 12, px
        # after the journey the world we left is the far reef — the same formations, small and in one tone
        _go(page)
        m = page.evaluate(CREST)
        assert m["far"] == "a" and m["a"][1] >= 12, m
        assert m["a"][0] >= 0.85 * m["a"][1], f"the far reef follows world a's outline: {m}"
        assert m["b"][0] <= 0.5 * m["b"][1], f"… and not world b's: {m}"
        px = page.wait_for_function(PIXELS, timeout=30_000).json_value()
        assert px["far"] < px["water"] - 12, px
        assert errs == []

    def test_the_second_world_has_creatures_of_its_own(self, page):
        errs = _open(page)
        a = page.evaluate("_reef4.counts()")
        ka = page.evaluate("_reef4.layout().kinds")
        assert set(a) == A_KINDS and not (set(a) & B_KINDS)
        assert page.evaluate("[_reef4.visit('manta'), _reef4.visit('squid'), _reef4.giant('whaleshark'), _reef4.giant('mantas')]") == [0, 0, False, False], "world b's visitors do not come here"
        _go(page)
        b = page.evaluate("_reef4.counts()")
        assert set(b) == B_KINDS, "not one kind of creature lives in both worlds"
        assert (b["trigger"], b["foxface"], b["powder"], b["flame"], b["box"], b["mandarin"], b["grouper"], b["copper"], b["firefish"]) == (1, 2, 2, 2, 1, 2, 1, 2, 2)
        assert (b["jack"], b["damsel"], b["banggai"]) == (9, 8, 7), "the far school of jacks, the damselfish among the corals, the cardinalfish hanging in a cloud"
        assert (b["lionfish"], b["moray"], b["eels"], b["cuttle"], b["ray"], b["hermit"], b["nudi"]) == (1, 1, 1, 1, 1, 1, 2)
        lay = page.evaluate("_reef4.layout()")
        assert lay["world"] == "b" and lay["corals"] >= 100 and lay["plants"] >= 12, "as dense a reef"
        assert (lay["anemones"], lay["clams"]) == (0, 0) and lay["stars"] == 4
        assert len(set(lay["kinds"]) - set(ka)) >= 4 and len(set(ka) - set(lay["kinds"])) >= 4, f"other corals grow there: {lay['kinds']} / {ka}"
        fish = page.evaluate("_reef4.actors()")
        DW = lay["DW"]
        assert all(f["y"] < SAND + 100 for f in fish) and all(0 < f["x"] < DW for f in fish)
        assert all(f["layer"] == -1 for f in fish if f["kind"] == "jack"), "the far school is drawn behind the sun's rays"
        # the new rigs do their tricks, drawn live meanwhile
        for kind in ("lionfish", "moray", "eels", "cuttle", "ray", "hermit", "nudi"):
            assert page.evaluate(f"_reef4.act('{kind}')") is True
            x = page.evaluate(f"_reef4.actors().find(a => a.kind === '{kind}' && a.act)")
            assert x["act"] == "pose" and x["live"], kind
        # its own visitors and giants — and only those
        assert page.evaluate("[_reef4.visit('turtle'), _reef4.visit('dolphin'), _reef4.visit('shark'), _reef4.giant('whale')]") == [0, 0, 0, False]
        assert page.evaluate("_reef4.visit('manta', {dir: 1, y: 300})") == 1 and page.evaluate("_reef4.visit('squid', {dir: -1})") == 4, "a manta ray; a squad of reef squid"
        assert page.evaluate("_reef4.giant('whaleshark', {dir: 1})") is True and page.evaluate("_reef4.giantNow().kind") == "whaleshark"
        # the jar on the sand answers a tap
        _tap_when_free(page, "urnXY()")
        page.wait_for_function("_reef4.taps().urn === 1 && _reef4.bubbles() > 0", timeout=3_000)
        assert page.evaluate("_reef4.trips()") == 1 and not page.evaluate("_reef4.travelling()")
        assert errs == []

    def test_a_creature_or_a_thing_is_tapped_not_the_reef_behind_it(self, page):
        errs = _open(page)
        # a creature swimming right in front of the far reef: the tap is the creature's
        h = page.wait_for_function("""(() => { const a = _reef4.actors().find(a => !a.act && _reef4.hitFar(a.cx, a.cy) && _reef4.whatAt(a.cx, a.cy) === 'cast' && _reef4.hitAt(a.cx, a.cy) === a.kind);
            return a ? { x: a.cx, y: a.cy, kind: a.kind } : null; })()""", timeout=40_000)
        a = h.json_value()
        page.mouse.click(a["x"], a["y"])
        page.wait_for_function("_reef4.taps().cast === 1", timeout=3_000)
        assert page.evaluate("_reef4.taps().far") == 0 and not page.evaluate("_reef4.travelling()"), f"the {a['kind']} was tapped, not the reef behind it"
        # the things of this world: an anemone, the chest, the sun, the open water
        _tap_when_free(page, "anemXY(0)")
        _tap_when_free(page, "chestXY()")
        _tap_when_free(page, "sunXY()")
        _tap_when_free(page, "waterXY()")
        page.wait_for_function("(() => { const t = _reef4.taps(); return t.anemone === 1 && t.chest === 1 && t.hour === 1 && t.water === 1; })()", timeout=4_000)
        assert page.evaluate("_reef4.taps().far") == 0 and page.evaluate("_reef4.trips()") == 0 and page.evaluate("_reef4.world()") == "a"
        assert errs == []

    def test_the_way_back_and_each_world_waits_as_it_was_left(self, page):
        errs = _open(page)
        snap = "({ now: performance.now() / 1000, t: _reef4.worldTime(), counts: _reef4.counts(), lay: _reef4.layout(), who: _reef4.actors().map(a => [a.kind, a.x, a.y]) })"
        a0 = page.evaluate(f"(() => {{ const s = {snap}; _reef4.travel({{ instant: true }}); return s; }})()")      # world a as it is left
        page.wait_for_function("!_reef4.travelling() && _reef4.baked() && _reef4.perf().queue === 0", timeout=TIMEOUT)
        assert page.evaluate("_reef4.world()") == "b"
        page.wait_for_timeout(1500)
        # the way back is the same: the far reef — world a now — is tapped
        xy = _far_spot(page)
        b0 = page.evaluate(snap)
        page.mouse.click(xy["x"], xy["y"])
        page.wait_for_function("!_reef4.travelling() && _reef4.world() === 'a'", timeout=10_000)
        a1 = page.evaluate(snap)
        assert page.evaluate("_reef4.taps().far") == 1 and page.evaluate("_reef4.trips()") == 2
        assert a1["counts"] == a0["counts"], "everyone is still there"
        for k in ("corals", "plants", "anemones", "clams", "stars", "kinds", "station", "chest"):
            assert a1["lay"][k] == a0["lay"][k], k
        assert [w[0] for w in a1["who"]] == [w[0] for w in a0["who"]]
        # world a's clock stood still while we were away (it only woke for the second half of the journey back) …
        away = a1["now"] - a0["now"]
        assert away > 3.5 and 0 <= a1["t"] - a0["t"] < away - 1.4, f"{a1['t'] - a0['t']:.2f} s of world a's time went by in {away:.2f} s"
        # … so its creatures are about where they were
        moved = sorted(((w1[1] - w0[1]) ** 2 + (w1[2] - w0[2]) ** 2) ** 0.5 for w0, w1 in zip(a0["who"], a1["who"]))
        assert moved[len(moved) // 2] < 140, f"the median creature moved {moved[len(moved) // 2]:.0f} units"
        # and so did world b's, once we had left it
        page.wait_for_timeout(1500)
        b1 = page.evaluate(f"(() => {{ _reef4.travel({{ instant: true }}); return {snap}; }})()")
        assert b1["counts"] == b0["counts"] and 0 <= b1["t"] - b0["t"] < (b1["now"] - b0["now"]) - 1.4
        assert page.evaluate("document.querySelectorAll('#stage canvas').length") == 1
        assert errs == []


class TestFitAndLifecycle:
    def test_a_phone_gets_a_smaller_reef(self, page):
        page.set_viewport_size({"width": 390, "height": 844})
        errs = _open(page)
        lay = page.evaluate("_reef4.layout()")
        assert lay["narrow"] and lay["DW"] < 500 and lay["CS"] < 0.7
        assert (lay["anemones"], lay["clams"]) == (1, 1) and lay["plants"] >= 6
        c = page.evaluate("_reef4.counts()")
        assert c["chromis"] == 5 and c["clown"] == 1 and c["crab"] == 1 and "angel" not in c
        assert page.evaluate("_reef4.perf().cast") <= 27
        # back to a wide window: the full reef returns, baked again at the new size
        page.set_viewport_size({"width": 1280, "height": 800})
        page.wait_for_function("!_reef4.layout().narrow && _reef4.counts().chromis === 8 && _reef4.baked()", timeout=10_000)
        assert errs == []

    def test_restart_leaves_one_canvas_and_no_errors(self, page):
        errs = _open(page)
        page.evaluate("document.getElementById('restart').click()")
        page.wait_for_function("!!window._reef4 && _reef4.ready() && _reef4.baked()", timeout=TIMEOUT)
        page.wait_for_timeout(600)
        assert page.evaluate("document.querySelectorAll('#stage canvas').length") == 1
        assert page.evaluate("_reef4.perf().costEma") < 12
        assert errs == []

    def test_a_phone_travels_too(self, page):
        page.set_viewport_size({"width": 390, "height": 844})
        errs = _open(page)
        assert page.evaluate("_reef4.layout().narrow") and page.evaluate("_reef4.far().cells") > 60, "there the far reef stands smaller and to one side: it shows in the slit of a channel the narrow reef leaves"
        xy = _far_spot(page)
        assert xy["y"] > 844 * 0.55, "low down — under the game's card, which covers the water above the reef on a phone"
        page.mouse.click(xy["x"], xy["y"])
        page.wait_for_function("!_reef4.travelling() && _reef4.world() === 'b'", timeout=10_000)
        page.wait_for_function("_reef4.baked() && _reef4.perf().queue === 0", timeout=TIMEOUT)
        c = page.evaluate("_reef4.counts()")
        assert set(c) <= B_KINDS and (c["lionfish"], c["moray"], c["eels"], c["cuttle"], c["ray"], c["hermit"]) == (1, 1, 1, 1, 1, 1) and c["jack"] == 4
        assert page.evaluate("_reef4.perf().cast") <= 27
        back = page.evaluate("_reef4.farXY()")
        assert page.evaluate("_reef4.far().world") == "a" and back is not None and back["y"] > 844 * 0.55, "and the way back shows, low down too"
        m = page.evaluate(CREST)
        assert m["a"][0] >= 0.85 * m["a"][1] and m["b"][0] <= 0.5 * m["b"][1], f"the far reef is world a's outline: {m}"
        # a wide window again: we are still in world b, the full canyon and its whole cast, baked at the new size
        page.set_viewport_size({"width": 1280, "height": 800})
        page.wait_for_function("!_reef4.layout().narrow && _reef4.world() === 'b' && _reef4.counts().jack === 9 && _reef4.baked()", timeout=15_000)
        assert page.evaluate("_reef4.far().world") == "a" and page.evaluate("_reef4.farXY()") is not None
        assert errs == []

    def test_cleanup_leaves_nothing_running_in_either_world(self, page):
        page.add_init_script(SPY)
        errs = _open(page)
        assert page.evaluate("__lis") == {"click": 1, "resize": 1}
        _go(page)                                                               # in world b …
        assert page.evaluate("_reef4.travel()") is True                         # … and half-way back
        page.wait_for_function("_reef4.trip() && _reef4.trip().p > 0.25", timeout=5_000)
        page.evaluate("_reefStop()")                                            # the module's own cleanup
        n = page.evaluate("__raf")
        page.wait_for_timeout(700)
        assert page.evaluate("__raf") == n, "not one animation frame is asked for after cleanup"
        assert page.evaluate("__lis") == {"click": 0, "resize": 0}, "its listeners are gone"
        assert page.evaluate("typeof window._reef4") == "undefined" and page.evaluate("document.getElementById('stage').children.length") == 0
        # started again it is whole, and in the first world
        page.evaluate("_reefStart()")
        page.wait_for_function("!!window._reef4 && _reef4.ready() && _reef4.baked()", timeout=TIMEOUT)
        assert page.evaluate("_reef4.world()") == "a" and page.evaluate("_reef4.trips()") == 0 and set(page.evaluate("_reef4.counts()")) == A_KINDS
        assert page.evaluate("__lis") == {"click": 1, "resize": 1} and page.evaluate("document.querySelectorAll('#stage canvas').length") == 1
        assert errs == []


class TestInGame:
    def test_the_reef_theme_loads_the_rebuilt_reef(self, page):
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.evaluate("pickTheme('reef')")
        page.wait_for_function("!!window._reef4 && _reef4.ready() && _reef4.baked()", timeout=TIMEOUT)
        info = page.evaluate("""() => ({
            body: document.body.classList.contains('theme-reef'),
            skin: [...document.querySelectorAll('link[rel=stylesheet]')].some(l => (l.getAttribute('href') || '').endsWith('reef.skin.css')),
            stage: getComputedStyle(document.getElementById('stars-layer')).display,
            canvases: document.querySelectorAll('#stars-layer canvas').length,
            modules: Object.keys(window.BACKGROUNDS),
            scripts: [...document.scripts].flatMap(s => { const u = s.src || '', i = u.lastIndexOf('backgrounds/'); return i < 0 ? [u.split('/').slice(-2).join('/')] : [u.slice(i), u.slice(i + 12)]; }),
        })""")
        assert info["body"] and info["skin"] and info["stage"] == "block" and info["canvases"] == 1
        assert "reef4" in info["modules"] and "reef3" not in info["modules"] and "reef2" not in info["modules"], "the older reefs are not loaded"
        for f in ("painted.js", "jelly.js"):
            assert "reef/rigs/" + f in info["scripts"]
        assert "shared/kit.js" in info["scripts"]
        assert page.evaluate("_reef4.station().cleaner") is not None
        # another theme: the reef cleans up after itself; and back again
        page.evaluate("pickTheme('girls')")
        page.wait_for_function("document.body.classList.contains('theme-girls') && !window._reef4", timeout=TIMEOUT)
        page.evaluate("pickTheme('reef')")
        page.wait_for_function("!!window._reef4 && _reef4.ready()", timeout=TIMEOUT)
        assert page.evaluate("document.querySelectorAll('#stars-layer canvas').length") == 1
        assert errs == []

    def test_in_the_game_the_far_reef_beside_the_card_is_the_way_to_the_other_world(self, page):
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.on("console", lambda m: errs.append(m.text) if m.type == "error" and "reef" in m.text.lower() else None)     # (the reef logs a frame that threw)
        page.evaluate("pickTheme('reef')")
        page.wait_for_function("!!window._reef4 && _reef4.ready() && _reef4.baked()", timeout=TIMEOUT)
        page.evaluate("_reef4.auto(false)")
        for s in ("painted.js", "painted2.js", "jelly.js"):
            assert "reef/rigs/" + s in page.evaluate("[...document.scripts].flatMap(s => { const u = s.src || '', i = u.lastIndexOf('backgrounds/'); return i < 0 ? [u.split('/').slice(-2).join('/')] : [u.slice(i), u.slice(i + 12)]; })")
        # the game card is not the reef: a tap on it (on a bare part of it — nothing of the game is pressed) never travels
        pt = page.evaluate("""(() => { const b = document.querySelector('.wrap').getBoundingClientRect();
            for (let y = b.top + 4; y < b.bottom - 2; y += 6) for (let x = b.left + 4; x < b.right - 2; x += 6){
              const el = document.elementFromPoint(x, y);
              if (el && el.closest('.wrap') && !el.closest('button, a, input, select, textarea, label, [onclick], [role=button]')) return { x, y, what: _reef4.whatAt(x, y) };
            } return null; })()""")
        assert pt is not None and pt["what"] == "ui"
        page.mouse.click(pt["x"], pt["y"])
        page.wait_for_timeout(300)
        assert page.evaluate("_reef4.trips()") == 0 and not page.evaluate("_reef4.travelling()") and page.evaluate("_reef4.taps().far") == 0
        # beside or under the card the far reef shows: a tap there swims to it
        xy = _far_spot(page)
        assert page.evaluate(f"!document.elementFromPoint({xy['x']}, {xy['y']}).closest('.wrap')")
        page.mouse.click(xy["x"], xy["y"])
        page.wait_for_function("_reef4.taps().far === 1 && !_reef4.travelling() && _reef4.world() === 'b'", timeout=10_000)
        assert "lionfish" in page.evaluate("_reef4.counts()") and page.evaluate("document.querySelectorAll('#stars-layer canvas').length") == 1
        # another theme from the second world, in the middle of the journey back: nothing is left behind; the reef starts again in its first world
        assert page.evaluate("_reef4.travel()") is True
        page.wait_for_function("_reef4.trip() && _reef4.trip().p > 0.2", timeout=5_000)
        page.evaluate("pickTheme('girls')")
        page.wait_for_function("document.body.classList.contains('theme-girls') && !window._reef4", timeout=TIMEOUT)
        page.evaluate("pickTheme('reef')")
        page.wait_for_function("!!window._reef4 && _reef4.ready() && _reef4.baked()", timeout=TIMEOUT)
        assert page.evaluate("_reef4.world()") == "a" and page.evaluate("_reef4.trips()") == 0
        assert page.evaluate("document.querySelectorAll('#stars-layer canvas').length") == 1
        assert errs == []
