"""The PET PARK (backgrounds/petpark/petpark.bg.js, the 🐱 theme): cats and dachshunds
in a playground built for animals — a slide, swings, a seesaw, a rainbow tunnel,
a sandbox, a tall cat tree, a goldfish on a spring, a hoop, a fountain, a bench
and a kennel — through a full day, with the unicorn valley's bunnies hopping in
the grass. Every animal is a canvas rig (petpark/rigs/pets.js, the bunny from
shared/critters.js) driven by a little behaviour script.
The scene tests run on the standalone petpark.html harness (window._pp hooks);
the last class opens the real game."""
from pathlib import Path
import pytest
from helpers import GAME_URL, TIMEOUT

PARK = (Path(__file__).resolve().parent.parent / "backgrounds" / "petpark" / "petpark.html").as_uri()
READY = "!!window._pp && _pp.ready() && _pp.pets().length > 0"
PLAY = ["slide", "swing", "seesaw", "tunnel", "sandbox", "catTree", "springer", "hoop", "fountain", "bench", "kennel"]
CAT_COATS = {"tabby", "ginger", "tuxedo", "white", "calico", "grey", "siamese"}
DOG_COATS = {"red", "blacktan", "cream", "dapple", "choco"}


def _watch(page):
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" and "font" not in m.text.lower() else None)
    return errs


def _open(page):
    errs = _watch(page)
    page.goto(PARK)
    page.wait_for_function(READY, timeout=TIMEOUT)
    # the harness bar and clock sit over the sky — out of the way of the real
    # taps below; the clock is held at a bright morning and nobody is sent to
    # play on the schedule — each test brings its own
    page.evaluate("""document.getElementById('bar').style.display = 'none'; document.getElementById('clock').style.display = 'none';
                     _pp.setSpeed(0); _pp.setTod(0.16); _pp.auto(false); _pp.idle()""")
    page.wait_for_function("_pp.phase() === 'morning' && _pp.perf().jobs === 0", timeout=5_000)
    return errs


def _hour(page, tod, name):
    page.evaluate(f"_pp.setTod({tod})")
    page.wait_for_function(f"_pp.phase() === '{name}'", timeout=5_000)


def _play(page, kind, who=None, goal=None):
    """Everybody drops what they were doing, then somebody (or `who`) is sent to `kind`."""
    w = f"'{who}'" if who else "undefined"
    g = f"'{goal}'" if goal else "undefined"
    assert page.evaluate(f"(_pp.idle(), _pp.pace(4), _pp.use('{kind}', {w}, {g}))") is True, f"somebody is free to go to the {kind}"


def _eq(kind):
    return f"_pp.equipment().find(e => e.kind === '{kind}')"


def _px(page, fx, fy):
    """The colour the scene painted at a fraction of the window."""
    return page.evaluate(f"""() => {{ const c = document.querySelector('#stage canvas'), g = c.getContext('2d');
        return [...g.getImageData(Math.round(c.width * {fx}), Math.round(c.height * {fy}), 1, 1).data]; }}""")


class TestPark:
    def test_the_playground_is_laid_out(self, page):
        errs = _open(page)
        lay = page.evaluate("_pp.layout()")
        kinds = page.evaluate("_pp.kinds()")
        assert not lay["narrow"] and lay["lift"] == 0
        assert sorted(kinds) == sorted(PLAY + ["lamp", "lamp"]), "every piece of the playground, and two lamps"
        eq = {e["kind"]: e for e in page.evaluate("_pp.equipment()")}
        assert eq["catTree"]["x"] < lay["DW"] * 0.2 and eq["slide"]["x"] > lay["DW"] * 0.75, "the tall pieces stand at the sides, clear of the game card"
        assert all(e["sprites"] > 0 for k, e in eq.items() if k != "seesaw"), "every piece has its still parts baked (the seesaw is all moving parts)"
        assert lay["trees"] == 9 and lay["flowers"] >= 20 and lay["bushes"] >= 6
        assert lay["zone"]["y0"] > 700, "the lawn the cast roams is the band below the game card"
        assert page.evaluate("document.querySelectorAll('#stage canvas').length") == 1
        page.wait_for_timeout(300)
        sky, lawn = _px(page, 0.5, 0.04), _px(page, 0.42, 0.93)
        assert sky[2] > sky[0] + 40, f"a blue morning sky, got {sky}"
        assert lawn[1] > lawn[0] and lawn[1] > lawn[2], f"a green lawn, got {lawn}"
        assert errs == []

    def test_the_day_runs_through_its_hours(self, page):
        errs = _open(page)
        for tod, name in [(0.03, "dawn"), (0.16, "morning"), (0.36, "noon"), (0.55, "golden"),
                          (0.67, "sunset"), (0.77, "dusk"), (0.90, "night")]:
            _hour(page, tod, name)
        page.wait_for_function("_pp.perf().jobs === 0", timeout=5_000)
        night = page.evaluate("""({sun: _pp.sunXY().up, moon: _pp.moonXY().up, win: _pp.look().win, stars: _pp.look().stars,
                                   dark: getComputedStyle(document.documentElement).getPropertyValue('--pp-night').trim()})""")
        assert not night["sun"] and night["moon"], "night: the moon is up, the sun is down"
        assert night["win"] == 1 and night["stars"] == 1, "the lamps, the string lights and the stars are out"
        assert night["dark"] == "1.00", "the skin is told how dark the park is"
        sky = _px(page, 0.5, 0.04)
        assert max(sky[:3]) < 110, f"a dark night sky, got {sky}"
        _hour(page, 0.36, "noon")
        assert page.evaluate("_pp.sunXY().up && !_pp.moonXY().up && _pp.look().win === 0")
        assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--pp-night').trim()") == "0.00"
        # the clock runs by itself: speeded up, the morning turns to noon
        _hour(page, 0.16, "morning")
        page.evaluate("_pp.setSpeed(40)")
        page.wait_for_function("_pp.phase() === 'noon'", timeout=15_000)
        assert errs == []

    def test_tapping_the_sun_or_the_moon_moves_to_the_next_hour(self, page):
        _open(page)
        _hour(page, 0.36, "noon")
        page.mouse.click(**{k: page.evaluate("_pp.sunXY()")[k] for k in ("x", "y")})
        page.wait_for_function("_pp.phase() === 'golden'", timeout=6_000)
        _hour(page, 0.90, "night")
        page.mouse.click(**{k: page.evaluate("_pp.moonXY()")[k] for k in ("x", "y")})
        page.wait_for_function("_pp.tod() > 0.94 || _pp.tod() < 0.05", timeout=6_000)
        assert page.evaluate("_pp.taps().hour") == 2

    def test_lost_canvas_pixels_are_baked_again(self, page):
        errs = _open(page)
        _hour(page, 0.36, "noon")
        assert page.evaluate("_pp.heal()") == 1
        # the browser's own signal (a GPU restart, a slept tab) does the same
        page.evaluate("document.querySelector('#stage canvas').dispatchEvent(new Event('contextrestored'))")
        page.wait_for_function("_pp.perf().heals === 2", timeout=5_000)
        page.wait_for_timeout(200)
        sky, lawn = _px(page, 0.5, 0.04), _px(page, 0.42, 0.93)
        assert sky[2] > sky[0] + 40 and lawn[1] > lawn[0] and lawn[1] > lawn[2], f"the park is all there again: {sky} {lawn}"
        assert all(e["sprites"] > 0 for e in page.evaluate("_pp.equipment()") if e["kind"] != "seesaw")
        assert errs == []


class TestCast:
    def test_cats_dachshunds_and_bunnies(self, page):
        errs = _open(page)
        cats, dogs, bun = page.evaluate("_pp.cats()"), page.evaluate("_pp.dogs()"), page.evaluate("_pp.bunnies()")
        assert [c["role"] for c in cats].count("cat") == 5 and [c["role"] for c in cats].count("kitten") == 1
        assert [d["role"] for d in dogs].count("dog") == 4 and [d["role"] for d in dogs].count("puppy") == 1
        assert len(bun) == 3 and sum(b["front"] for b in bun) == 2, "two bunnies in the front grass, one on the lawn"
        grown_cats = [c["coat"] for c in cats if not c["kid"]]; grown_dogs = [d["coat"] for d in dogs if not d["kid"]]
        assert len(set(grown_cats)) == 5 and set(grown_cats) <= CAT_COATS, "five cats, five coats"
        assert len(set(grown_dogs)) == 4 and set(grown_dogs) <= DOG_COATS, "four dachshunds, four coats"
        assert all(a["kid"] for a in cats + dogs if a["role"] in ("kitten", "puppy"))
        z = page.evaluate("_pp.layout().zone")
        assert all(z["x0"] - 5 <= a["x"] <= z["x1"] + 5 and z["y0"] - 5 <= a["y"] <= z["y1"] + 5 for a in cats + dogs), "everybody starts on the lawn"
        assert page.evaluate("_pp.everyone().length") == 14
        assert errs == []

    def test_every_animal_is_alive(self, page):
        """Left to themselves they wander, sit, wash, stretch, roll, nap and talk — nobody stands frozen."""
        errs = _open(page)
        page.evaluate("""() => { _pp.pace(4);
            const sig = p => [p.x, p.y, p.sit, p.lie, p.bow, p.dig, p.groom, p.sleep, p.look, p.spin].map(v => Math.round(v * 20)).join();
            window.__s0 = _pp.pets().map(sig); window.__moved = _pp.pets().map(() => false); window.__sig = sig; }""")
        page.wait_for_function("""() => { _pp.pets().forEach((p, i) => { if (__sig(p) !== __s0[i]) __moved[i] = true; }); return __moved.every(Boolean); }""",
                               timeout=40_000)
        # the rigs breathe, blink and swish on their own; here: a walker's legs really step
        page.wait_for_function("_pp.pets().some(p => p.go > 0.6)", timeout=20_000)
        page.wait_for_function("_pp.bunnies().some(b => b.hop > 0.2)", timeout=30_000)
        assert errs == []

    def test_a_tapped_pet_does_a_trick(self, page):
        errs = _open(page)
        for role in ("puppy", "kitten"):
            # stand her in the open, hold time still, tap her
            page.evaluate("_pp.pace(0.01)")
            spot = page.evaluate(f"""() => {{ for (let i = 0; i < 40; i++) {{ const p = _pp.lawnXY(); _pp.put('{role}', p.x, p.y, 1);
                const a = _pp.pets().find(x => x.role === '{role}'); if (_pp.hitAt(a.cx, a.cy) === '{role}') return {{x: a.cx, y: a.cy}}; }} return null; }}""")
            assert spot, f"the {role} can be reached"
            n = page.evaluate("_pp.taps().pet")
            page.mouse.click(spot["x"], spot["y"])
            me = f"_pp.pets().find(x => x.role === '{role}')"
            assert page.evaluate("_pp.taps().pet") == n + 1
            assert page.evaluate(f"{me}.doing") == "trick" and page.evaluate(f"{me}.trick") in ("jump", "flip", "love", "roll", "bow")
            page.evaluate("_pp.pace(4)")
            page.wait_for_function(f"{me}.doing !== 'trick'", timeout=15_000)
        # each trick by name: a jump leaves the ground, a flip turns right over, love brings hearts and a word
        page.evaluate("_pp.idle(); _pp.pace(3)")
        assert page.evaluate("_pp.act('dog', 'jump')") is True
        page.wait_for_function("_pp.pets().find(x => x.role === 'dog').yOff < -20", timeout=6_000)
        assert page.evaluate("_pp.act('cat', 'flip')") is True
        page.wait_for_function("Math.abs(_pp.pets().find(x => x.role === 'cat').spin) > 2", timeout=6_000)
        assert page.evaluate("_pp.act('kitten', 'love')") is True
        page.wait_for_function("_pp.bubbles() > 0 && _pp.fxCount() > 0", timeout=6_000)
        assert page.evaluate("_pp.act('puppy', 'bow')") is True
        page.wait_for_function("_pp.pets().find(x => x.role === 'puppy').bow > 0.6", timeout=6_000)
        assert errs == []

    def test_bunnies_hop_and_stand_up_when_tapped(self, page):
        errs = _open(page)
        page.evaluate("_pp.pace(3)")
        page.wait_for_function("_pp.bunnies().some(b => b.hop > 0.2)", timeout=30_000)
        i = page.evaluate("_pp.bunnies().findIndex(b => b.hop > 0)")
        x0 = page.evaluate(f"_pp.bunnies()[{i}].x")
        page.wait_for_function(f"Math.abs(_pp.bunnies()[{i}].x - {x0}) > 8", timeout=8_000)
        # a tap: she stands up tall (her pose), then hops away
        page.wait_for_function("""() => { const i = _pp.bunnies().findIndex(b => b.front && b.doing === 'idle' && _pp.hitAt(b.cx, b.cy) === 'bunny');
            if (i < 0) return false; _pp.pace(0.01); window.__b = i; return true; }""", timeout=30_000)
        b = page.evaluate("_pp.bunnies()[__b]")
        page.mouse.click(b["cx"], b["cy"])
        assert page.evaluate("_pp.taps().bunny") == 1 and page.evaluate("_pp.bunnies()[__b].doing") == "pose"
        page.evaluate("_pp.pace(3)")
        page.wait_for_function("_pp.bunnies()[__b].pose > 0.3", timeout=6_000)
        page.wait_for_function("_pp.bunnies()[__b].doing === 'hop'", timeout=12_000)
        assert errs == []


class TestPlayground:
    """Every piece gets used: `_pp.use(kind)` sends the nearest free animal over."""

    def test_the_slide(self, page):
        errs = _open(page)
        _play(page, "slide")
        page.wait_for_function("_pp.pets().some(p => p.held === 'slide')", timeout=20_000)
        top = page.evaluate(f"{_eq('slide')}.box[1]"); foot = page.evaluate(f"{_eq('slide')}.box[3]")
        # up the ramp to the tower (well above the lawn), a sit, then down the chute with the wind in her ears
        page.wait_for_function(f"_pp.pets().some(p => p.held === 'slide' && p.cy < {top + (foot - top) * 0.62})", timeout=20_000)
        page.wait_for_function("_pp.pets().some(p => p.held === 'slide' && p.wind > 0.5)", timeout=20_000)
        page.wait_for_function(f"!{_eq('slide')}.busy && !_pp.pets().some(p => p.held === 'slide')", timeout=20_000)
        assert errs == []

    def test_the_swings(self, page):
        errs = _open(page)
        _play(page, "swing")
        page.wait_for_function("_pp.pets().some(p => p.held === 'swing' && p.sit > 0.6)", timeout=20_000)
        page.wait_for_function(f"Math.max(...{_eq('swing')}.amp) > 0.45", timeout=15_000)     # higher and higher
        a = page.evaluate(f"{_eq('swing')}.th")
        page.wait_for_function(f"Math.abs({_eq('swing')}.th[1] - ({a[1]})) > 0.2 || Math.abs({_eq('swing')}.th[0] - ({a[0]})) > 0.2", timeout=5_000)
        # a second one takes the other seat
        assert page.evaluate("_pp.use('swing')") is True
        page.wait_for_function("_pp.pets().filter(p => p.held === 'swing').length === 2", timeout=20_000)
        assert page.evaluate("_pp.use('swing')") is False, "two seats, two riders"
        page.wait_for_function("!_pp.pets().some(p => p.held === 'swing')", timeout=30_000)    # … and a flying dismount
        assert errs == []

    def test_the_seesaw_takes_two(self, page):
        errs = _open(page)
        _play(page, "seesaw")
        page.wait_for_function("_pp.pets().filter(p => p.held === 'seesaw' && p.sit > 0.6).length === 2", timeout=25_000)
        ends = page.evaluate(f"_pp.pets().filter(p => p.held === 'seesaw').map(p => p.x - {_eq('seesaw')}.x)")
        assert ends[0] * ends[1] < 0, "one at each end"
        page.wait_for_function(f"{_eq('seesaw')}.phi > 0.14", timeout=8_000)
        page.wait_for_function(f"{_eq('seesaw')}.phi < -0.14", timeout=8_000)
        page.wait_for_function(f"!{_eq('seesaw')}.busy", timeout=30_000)
        assert errs == []

    def test_the_tunnel_and_the_very_long_dog(self, page):
        errs = _open(page)
        _play(page, "tunnel", "cat")
        page.wait_for_function(f"_pp.pets().some(p => p.held === 'tunnel' && p.hidden) && {_eq('tunnel')}.bulge", timeout=20_000)   # in she goes: the tunnel bulges
        page.wait_for_function(f"!{_eq('tunnel')}.busy", timeout=20_000)
        # a grown dachshund is so long that his head is out of one end while his tail is still out of the other
        _play(page, "tunnel", "dog")
        page.wait_for_function("_pp.pets().some(p => p.role === 'dog' && p.held === 'tunnel' && p.twin)", timeout=20_000)
        page.wait_for_function(f"!{_eq('tunnel')}.busy && !_pp.pets().some(p => p.twin || p.hidden)", timeout=20_000)
        assert errs == []

    def test_digging_in_the_sandbox_finds_something(self, page):
        errs = _open(page)
        _play(page, "sandbox")
        page.wait_for_function("_pp.pets().some(p => p.held === 'sandbox' && p.dig > 0.6) && _pp.fxCount() > 3", timeout=20_000)
        page.wait_for_function("_pp.pets().some(p => p.carry === 'bone' || p.carry === 'ball')", timeout=15_000)
        page.wait_for_function(f"!{_eq('sandbox')}.busy", timeout=20_000)
        assert errs == []

    def test_the_cat_tree(self, page):
        errs = _open(page)
        assert page.evaluate("_pp.use('catTree', 'dog')") is True and page.evaluate("_pp.pets().find(p => p.doing === 'catTree').type") == "cat", "the cat tree is for cats"
        # the pompom on its string gets batted about
        _play(page, "catTree", "cat", "toy")
        page.wait_for_function("_pp.pets().some(p => p.held === 'catTree' && p.bat > 0.4)", timeout=20_000)
        page.wait_for_function(f"Math.abs({_eq('catTree')}.toy) > 0.5", timeout=8_000)
        # all the way up to the bed on top, for a nap
        _play(page, "catTree", "cat", "top")
        box = page.evaluate(f"{_eq('catTree')}.box")
        page.wait_for_function(f"{_eq('catTree')}.bed && _pp.pets().some(p => p.held === 'catTree' && p.sleep > 0.6 && p.cy < {box[1] + (box[3] - box[1]) * 0.3})", timeout=25_000)
        page.wait_for_function("_pp.fxCount() > 0", timeout=8_000)                             # z z z
        page.wait_for_function(f"!{_eq('catTree')}.bed && !_pp.pets().some(p => p.held === 'catTree')", timeout=40_000)
        assert errs == []

    def test_the_spring_rider_and_the_hoop(self, page):
        errs = _open(page)
        _play(page, "springer")
        page.wait_for_function(f"_pp.pets().some(p => p.held === 'springer' && p.sit > 0.6) && {_eq('springer')}.amp > 0.15", timeout=20_000)
        page.wait_for_function(f"!{_eq('springer')}.busy", timeout=25_000)
        _play(page, "hoop")
        page.evaluate("_pp.pace(2)")
        foot = page.evaluate(f"{_eq('hoop')}.box[3]")
        page.wait_for_function(f"_pp.pets().some(p => p.held === 'hoop' && p.air > 0.5 && p.cy < {foot} - 40)", timeout=30_000)   # a flying leap through the ring
        page.evaluate("_pp.pace(4)")
        page.wait_for_function(f"!{_eq('hoop')}.busy", timeout=25_000)
        assert errs == []

    def test_the_fountain_the_bench_and_the_kennel(self, page):
        errs = _open(page)
        _play(page, "fountain", "cat")
        page.wait_for_function(f"_pp.pets().some(p => p.doing === 'fountain' && p.bat > 0.4) && {_eq('fountain')}.boost > 0.2", timeout=20_000)   # a paw in the water
        _play(page, "fountain", "dog")
        page.wait_for_function("_pp.pets().some(p => p.doing === 'fountain' && p.talk > 0.3)", timeout=20_000)                # a long drink
        _play(page, "bench")
        page.wait_for_function("_pp.pets().some(p => p.type === 'cat' && p.held === 'bench' && (p.sit > 0.6 || p.lie > 0.6))", timeout=20_000)
        _play(page, "kennel")
        page.wait_for_function("_pp.pets().some(p => p.type === 'dog' && p.doing === 'kennel' && p.wag > 0.6 && p.talk > 0.3)", timeout=20_000)   # supper
        assert errs == []

    def test_a_ball_is_fetched_and_friends_meet(self, page):
        errs = _open(page)
        page.evaluate("_pp.pace(3)")
        assert page.evaluate("_pp.throwBall()") is True
        assert len(page.evaluate("_pp.balls()")) == 1
        page.wait_for_function("_pp.pets().some(p => p.doing === 'fetch')", timeout=5_000)
        # a dachshund brings it back in his mouth; a cat bats it away again
        page.wait_for_function("_pp.pets().some(p => p.doing === 'fetch' && (p.carry === 'ball' || p.bat > 0.4))", timeout=25_000)
        page.evaluate("_pp.idle()")
        assert page.evaluate("_pp.social('chase')") is True
        page.wait_for_function("_pp.pets().filter(p => p.doing === 'chase' && p.run).length === 2", timeout=10_000)
        page.evaluate("_pp.idle()")
        assert page.evaluate("_pp.social('greet')") is True
        page.wait_for_function("_pp.pets().filter(p => p.doing === 'greet' && p.happy > 0.6).length === 2 && _pp.fxCount() > 0", timeout=25_000)   # nose to nose, and hearts
        assert errs == []

    def test_the_park_keeps_itself_busy(self, page):
        """Nobody has to tap anything: the director sends the animals to play."""
        errs = _open(page)
        page.evaluate("_pp.auto(true); _pp.pace(4); window.__seen = new Set()")
        page.wait_for_function("""() => { for (const p of _pp.pets()) if (p.doing !== 'idle') __seen.add(p.doing); return __seen.size >= 5; }""", timeout=60_000)
        assert errs == []


class TestTaps:
    def test_a_tap_on_a_piece_calls_somebody_over(self, page):
        errs = _open(page)
        page.evaluate("_pp.pace(0.01)")
        xy = page.evaluate("_pp.equipXY('slide')")
        assert page.evaluate(f"_pp.hitAt({xy['x']}, {xy['y']})") is None and page.evaluate(f"_pp.equipAt({xy['x']}, {xy['y']})") == "slide"
        page.mouse.click(xy["x"], xy["y"])
        assert page.evaluate("_pp.taps().equip") == 1
        assert page.evaluate("_pp.pets().filter(p => p.doing === 'slide').length") == 1
        assert page.evaluate("_pp.fxCount()") > 0, "a little burst of stars where the finger was"
        # busy already: a second tap gives it a push instead (here: the swing swings higher)
        page.evaluate("_pp.idle(); _pp.use('swing'); _pp.use('swing')")
        a0 = page.evaluate(f"{_eq('swing')}.amp")
        sw = page.evaluate("_pp.equipXY('swing')")
        if page.evaluate(f"_pp.hitAt({sw['x']}, {sw['y']})") is None and page.evaluate(f"_pp.equipAt({sw['x']}, {sw['y']})") == "swing":
            page.mouse.click(sw["x"], sw["y"])
            assert page.evaluate(f"{_eq('swing')}.amp")[0] > a0[0] + 0.2
        assert errs == []

    def test_a_tap_on_the_lawn_throws_a_ball(self, page):
        errs = _open(page)
        page.evaluate("_pp.pace(0.01)")
        xy = page.evaluate("_pp.lawnXY()")
        page.mouse.click(xy["x"], xy["y"])
        assert page.evaluate("_pp.taps().ball") == 1 and len(page.evaluate("_pp.balls()")) == 1
        assert page.evaluate("_pp.pets().filter(p => p.doing === 'fetch').length") == 1, "somebody is after it at once"
        assert errs == []

    def test_a_tap_on_a_flower_or_a_tree(self, page):
        errs = _open(page)
        page.evaluate("_pp.pace(0.01)")
        n = page.evaluate("_pp.layout().flowers")
        i = page.evaluate(f"""() => {{ for (let i = 0; i < {n}; i++) {{ const p = _pp.flowerXY(i); if (!_pp.hitAt(p.x, p.y) && !_pp.equipAt(p.x, p.y) && p.x > 20 && p.x < innerWidth - 20 && p.y < innerHeight - 4) return i; }} return -1; }}""")
        assert i >= 0
        xy = page.evaluate(f"_pp.flowerXY({i})"); b0 = page.evaluate("_pp.butterflies()")
        page.mouse.click(xy["x"], xy["y"])
        assert page.evaluate("_pp.taps().flower") == 1
        assert page.evaluate(f"_pp.kicks()[{i}]") > 0 and page.evaluate("_pp.butterflies()") > b0, "it shakes and butterflies fly up"
        t = page.evaluate("""() => { for (let i = 0; i < _pp.layout().trees; i++) { const p = _pp.treeXY(i); if (!_pp.hitAt(p.x, p.y) && !_pp.equipAt(p.x, p.y) && p.x > 20 && p.x < innerWidth - 20) return i; } return -1; }""")
        assert t >= 0
        xy = page.evaluate(f"_pp.treeXY({t})"); f0 = page.evaluate("_pp.fxCount()")
        page.mouse.click(xy["x"], xy["y"])
        assert page.evaluate("_pp.taps().tree") == 1 and page.evaluate("_pp.fxCount()") >= f0 + 10, "a flurry of petals"
        assert errs == []

    def test_a_tap_on_the_sky(self, page):
        errs = _open(page)
        xy = page.evaluate("_pp.skyXY()")
        page.mouse.click(xy["x"], xy["y"])
        assert page.evaluate("_pp.taps().sky") == 1
        assert page.evaluate("_pp.birds()") >= 5 and page.evaluate("_pp.balloon()") is not None, "birds, and the cat balloon sets out"
        # the balloon drifts in; a tap fires its burner and it rises
        page.evaluate("_pp.pace(8)")
        page.wait_for_function("(() => { const b = _pp.balloon(); return b && b.x > 80 && b.x < innerWidth - 80; })()", timeout=30_000)
        page.evaluate("_pp.pace(0.01)")
        b = page.evaluate("_pp.balloon()")
        page.mouse.click(b["x"], b["y"])
        assert page.evaluate("_pp.taps().balloon") == 1 and page.evaluate("_pp.balloon().puffing")
        page.evaluate("_pp.pace(3)")
        page.wait_for_function("_pp.balloon() && _pp.balloon().rise > 10", timeout=8_000)
        # by night the sky answers with a shooting star
        _hour(page, 0.90, "night")
        page.mouse.click(xy["x"], xy["y"])
        assert page.evaluate("_pp.taps().sky") == 2 and page.evaluate("_pp.shooting()")
        assert errs == []

    def test_taps_on_the_game_ui_are_left_alone(self, page):
        _open(page)
        page.evaluate("""() => { const b = document.createElement('button'); b.id = 'ui-probe'; b.textContent = 'x';
            b.style.cssText = 'position:fixed;left:40%;top:80%;width:200px;height:90px;z-index:50'; document.body.appendChild(b); }""")
        page.click("#ui-probe")
        assert sum(page.evaluate("_pp.taps()").values()) == 0, "a tap on a button never reaches the park"


class TestFitAndLifecycle:
    def test_a_phone_gets_a_smaller_park_and_cast(self, page):
        page.set_viewport_size({"width": 390, "height": 844})
        errs = _open(page)
        lay = page.evaluate("_pp.layout()")
        assert lay["narrow"] and lay["DW"] < 500 and lay["NS"] < 0.7
        assert sorted(page.evaluate("_pp.kinds()")) == sorted(["lamp", "lamp", "catTree", "slide", "swing", "seesaw", "sandbox", "hoop"])
        pets = page.evaluate("_pp.pets()")
        assert len(pets) == 7 and len(page.evaluate("_pp.bunnies()")) == 2, "three cats, two dachshunds, a kitten, a puppy; two bunnies"
        assert all(0 < a["cx"] < 390 and a["cy"] > 844 * 0.6 for a in pets)
        box = {e["kind"]: e["box"] for e in page.evaluate("_pp.equipment()")}
        assert all(b[0] > -30 and b[2] < 420 for b in box.values()), "every piece is on the screen"
        # the game's number pad docks over the bottom of a phone: there the whole
        # park is lifted so the lawn clears it (automatic on a touch device)
        assert lay["lift"] == 0
        assert page.evaluate("_pp.lift(164)") == 164
        page.wait_for_function(READY, timeout=TIMEOUT)
        lifted = page.evaluate("_pp.pets()")
        assert all(a["cy"] < 844 - 178 for a in lifted), "everybody plays above where the pad sits"
        page.wait_for_timeout(300)                                # a frame or two on the new canvas
        assert _px(page, 0.5, 0.985)[1] > 60, "and there is lawn all the way down"
        assert page.evaluate("_pp.lift(null)") == 0
        # an upright tablet has room for more
        page.set_viewport_size({"width": 768, "height": 1024})
        page.wait_for_function("_pp.kinds().length === 11 && _pp.kinds().includes('fountain') && _pp.kinds().includes('tunnel') && _pp.kinds().includes('springer')", timeout=5_000)
        # back to a wide window: the full park returns
        page.set_viewport_size({"width": 1280, "height": 800})
        page.wait_for_function("!_pp.layout().narrow && _pp.kinds().length === 13 && _pp.pets().length === 11 && _pp.bunnies().length === 3", timeout=5_000)
        assert errs == []

    def test_restart_leaves_one_canvas_and_no_errors(self, page):
        errs = _open(page)
        page.evaluate("_pp.auto(true); _pp.use('seesaw'); _pp.use('swing'); _pp.throwBall()")
        page.wait_for_timeout(400)
        first = page.evaluate("window.__first = _pp, 1")
        page.evaluate("document.getElementById('restart').click()")
        page.wait_for_function(READY + " && _pp !== window.__first", timeout=TIMEOUT)
        page.wait_for_timeout(1500)
        assert first == 1 and page.evaluate("document.querySelectorAll('#stage canvas').length") == 1
        assert page.evaluate("_pp.pets().length") == 11 and not page.evaluate("_pp.equipment().some(e => e.riders > 0)"), "a fresh cast, nobody left on a swing"
        assert page.evaluate("_pp.perf().costEma") < 12
        assert errs == []

    def test_cleanup_leaves_nothing_behind(self, page):
        errs = _open(page)
        page.evaluate("""() => { window.__raf = 0; const r = window.requestAnimationFrame; window.requestAnimationFrame = f => { __raf++; return r(f); };
                                 cleanup(); cleanup = null; }""")
        page.wait_for_timeout(500)
        left = page.evaluate("""({ hook: typeof window._pp, test: typeof BACKGROUNDS.petpark._test, canvases: document.querySelectorAll('#stage canvas').length,
                                   raf: __raf, night: document.documentElement.style.getPropertyValue('--pp-night') })""")
        assert left == {"hook": "undefined", "test": "undefined", "canvases": 0, "raf": 0, "night": ""}
        page.mouse.click(400, 500)                                # the tap listener is gone too: nothing throws
        assert errs == []


class TestInGame:
    def test_the_pet_park_theme_dresses_the_game(self, page):
        errs = _watch(page)
        assert page.evaluate("""[...document.querySelectorAll('#theme-menu .tm-item')].filter(b => b.getAttribute('onclick') === "pickTheme('petpark')").map(b => b.textContent.trim())""") == ["🐱"]
        page.evaluate("pickTheme('petpark')")
        page.wait_for_function(READY, timeout=TIMEOUT)
        page.wait_for_function("!!(window.AIDS && AIDS.variants.petpark && AIDS.current === AIDS.variants.petpark)", timeout=TIMEOUT)
        info = page.evaluate("""() => ({
            body: document.body.classList.contains('theme-petpark'),
            skin: [...document.querySelectorAll('link[rel=stylesheet]')].some(l => (l.getAttribute('href') || '').endsWith('petpark.skin.css')),
            stage: getComputedStyle(document.getElementById('stars-layer')).display,
            canvases: document.querySelectorAll('#stars-layer canvas').length,
            toggle: document.getElementById('theme-toggle').textContent,
            active: [...document.querySelectorAll('.tm-item.active')].map(b => b.getAttribute('onclick')),
            stored: localStorage.getItem('gameTheme'),
            scripts: [...document.scripts].flatMap(s => { const u = s.src || '', i = u.lastIndexOf('backgrounds/'); return i < 0 ? [u.split('/').slice(-2).join('/')] : [u.slice(i), u.slice(i + 12)]; }),
            primary: getComputedStyle(document.documentElement).getPropertyValue('--skin-primary').trim().toUpperCase(),
            ink: getComputedStyle(document.documentElement).getPropertyValue('--skin-text').trim().toUpperCase(),
            bunnies: _pp.bunnies().length, cats: _pp.cats().length, dogs: _pp.dogs().length,
        })""")
        assert info["body"] and info["skin"] and info["stage"] == "block" and info["canvases"] == 1
        assert info["toggle"] == "🐱" and info["active"] == ["pickTheme('petpark')"] and info["stored"] == "petpark"
        for src in ("backgrounds/petpark/petpark.bg.js", "petpark/rigs/pets.js", "petpark/rigs/park.js", "shared/critters.js", "shared/kit.js", "aids/petpark.aids.js"):
            assert src in info["scripts"], f"{src} is loaded"
        assert info["primary"] == "#FF8A3D" and info["ink"] == "#3A2618", "the skin's palette is in"
        assert info["cats"] >= 4 and info["dogs"] >= 3 and info["bunnies"] >= 2
        # another theme: the park cleans up after itself; and back again
        page.evaluate("pickTheme('savanna')")
        page.wait_for_function("document.body.classList.contains('theme-savanna') && !window._pp", timeout=TIMEOUT)
        assert page.evaluate("document.documentElement.style.getPropertyValue('--pp-night')") == ""
        page.evaluate("pickTheme('petpark')")
        page.wait_for_function(READY, timeout=TIMEOUT)
        assert page.evaluate("document.querySelectorAll('#stars-layer canvas').length") == 1
        # the theme toggle walks on from the park to the next theme
        page.evaluate("toggleTheme()")
        page.wait_for_function("!document.body.classList.contains('theme-petpark') && !window._pp", timeout=TIMEOUT)
        assert errs == []

    def test_the_aids_wear_the_park(self, page):
        errs = _watch(page)
        page.evaluate("pickTheme('petpark')")
        page.wait_for_function(READY + " && !!(window.AIDS && AIDS.variants.petpark && AIDS.current === AIDS.variants.petpark)", timeout=TIMEOUT)
        v = page.evaluate("""() => { const v = AIDS.variants.petpark, box = s => (s.match(/viewBox="([^"]+)"/) || [])[1];
            return { rider: v.numberLine.rider, hints: [v.numberLine.hintAdd, v.numberLine.hintSub, v.jar.hintAdd, v.jar.hintSub],
                     items: [0, 1, 2, 3, 4].map(i => v.jar.itemSVG(i)), boxes: [0, 1, 2, 3, 4].map(i => box(v.jar.itemSVG(i))),
                     jar: v.jar.containerSVG, garden: [0, 1, 2, 3, 4].map(i => v.jar.gardenSVG(i)), trail: v.numberLine.fx.trail }; }""")
        assert v["rider"].startswith("<svg") and v["trail"] == "🐾", "a little dachshund trots the number line, paw prints behind her"
        assert all(b and len(b.split()) == 4 for b in v["boxes"]) and len(set(v["boxes"])) >= 3, "every treat says its size; they are not all one shape"
        assert len(set(v["items"])) == 5 and len(set(v["garden"])) == 5 and 'class="ck-jar-bg"' in v["jar"]
        assert all(any("ְ" <= ch <= "ׇ" for ch in h) for h in v["hints"]), "the hints are vowelled Hebrew"
        # the number line: her picture rides it
        from helpers import enter_mode
        enter_mode(page, 20)
        page.evaluate("_unlockAids(); toggleAidMode('kang')")
        page.wait_for_function("getComputedStyle(document.getElementById('nl-panel')).display !== 'none' && !!document.querySelector('#nl-dot .kang svg')", timeout=TIMEOUT)
        assert page.evaluate("document.querySelector('#nl-dot .kang svg').getBoundingClientRect().width") > 30
        # the counting jar: the treat jar fills with treats
        page.evaluate("toggleAidMode('nl'); for (let i = 0; i < 4; i++) document.getElementById('pgm-btn-plus').click()")
        page.wait_for_function("document.querySelectorAll('#pgm-ck-jar .jst-item svg').length >= 4 && !!document.querySelector('#pgm-ck-jar svg.ck-jar-bg')", timeout=TIMEOUT)
        # right is green and wrong is red, whatever the skin
        col = page.evaluate("""() => { const i = document.querySelector('input.ans-inp'), out = {};
            i.style.transition = 'none';
            for (const c of ['ans-ok', 'ans-err']) { i.classList.add(c); out[c] = getComputedStyle(i).borderTopColor; i.classList.remove(c); } return out; }""")
        assert col == {"ans-ok": "rgb(61, 220, 132)", "ans-err": "rgb(255, 82, 82)"}
        assert errs == []

    def test_on_a_phone_the_park_is_lifted_clear_of_the_number_pad(self, browser_instance):
        ctx = browser_instance.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
        try:
            page = ctx.new_page()
            page.add_init_script("localStorage.setItem('introSplash','0'); localStorage.setItem('gameTheme','petpark')")
            errs = _watch(page)
            page.goto(GAME_URL)
            page.wait_for_function(READY, timeout=TIMEOUT)
            lay = page.evaluate("_pp.layout()")
            assert lay["narrow"] and 100 <= lay["lift"] <= 220, "a touch phone: the camera looks lower"
            pad = page.evaluate("(() => { const p = document.getElementById('game-numpad'); return p && p.classList.contains('np-show') ? p.getBoundingClientRect().top : 844 - 178; })()")
            page.evaluate("_pp.auto(false); _pp.idle()")
            page.wait_for_timeout(300)
            pets = page.evaluate("_pp.pets()")
            assert len(pets) == 7 and all(a["cy"] < pad for a in pets), "everybody is above the pad"
            zone_bottom = page.evaluate("_pp.layout().OY + _pp.layout().zone.y1 * _pp.layout().S")
            assert zone_bottom <= pad + 12, "the lawn they roam ends where the pad begins"
            assert errs == []
        finally:
            ctx.close()
