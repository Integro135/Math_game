"""The CRYSTAL KINGDOM (backgrounds/aurora/aurora3.bg.js, the ❄️ frozen theme): the ice
world made again from nothing — a slow day over a mirror lake (blue hour, deep
night with the aurora, alpenglow, a pale polar morning, sunset), mountain ranges
with real light on them, an ice palace lit from inside on its crag, a lodge, a
crystal tree that chimes. Two sisters are the stars — ELZA (the elder) and ANNA
(the younger): the vector characters of backgrounds/characters/elza/ and backgrounds/characters/anna/,
cut into rig layers (*.art.js) and posed as sprites by aurora/rigs/people.js. A
director (aurora/rigs/cast.js) gives them one act after another — skating,
hand in hand, the elder's ice magic, an aurora ribbon, a snowball fight, building
the snowman again, a waltz, petting the cub, a reindeer sleigh ride — and the
arctic animals (aurora/rigs/animals.js) live round them. Olaf is characters/olaf/olaf.js exactly
as it was, on his own layer.
The scene tests run on the standalone aurora3.html harness (window._aurora3
hooks); the last class opens the real game."""
from pathlib import Path
import pytest
from helpers import GAME_URL, TIMEOUT, enter_mode

ICE = (Path(__file__).resolve().parent.parent / "backgrounds" / "aurora" / "aurora3.html").as_uri() + "?bare"
READY = "!!window._aurora3 && _aurora3.ready() && _aurora3.cast().length > 0"
ACTS = ["wave", "skate", "duet", "magic", "ribbon", "snowball", "snowman", "waltz", "pet", "sleigh"]
WIDE_CAST = {"elder", "younger", "bear", "cub", "fox", "seal1", "seal2", "orca1", "orca2", "narwhal", "owl", "hare1", "hare2", "sleigh"}


def _watch(page):
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" and "font" not in m.text.lower() else None)
    return errs


def _open(page, size=(1280, 800), tod=0.14):
    """The harness at a held hour, the director told to wait: each test brings its own act."""
    errs = _watch(page)
    if size:
        page.set_viewport_size({"width": size[0], "height": size[1]})
    page.goto(ICE)
    page.wait_for_function(READY, timeout=TIMEOUT)
    page.evaluate(f"_aurora3.auto(false); _aurora3.act('stop'); _aurora3.pace(0); _aurora3.setTod({tod})")
    page.wait_for_function("_aurora3.idle()", timeout=5_000)
    return errs


def _who(page, name):
    return page.evaluate(f"_aurora3.cast().find(a => a.name === '{name}')")


def _run(page, name, arg=None, speed=6):
    """Start an act at speed; the caller waits for what it wants to see."""
    a = "undefined" if arg is None else repr(arg)
    assert page.evaluate(f"(_aurora3.setSpeed({speed}), _aurora3.act('{name}', {a}))") is True, f"the act '{name}' starts"


def _end(page, name):
    page.wait_for_function("_aurora3.idle()", timeout=40_000)
    assert page.evaluate("_aurora3.state().last") == name
    page.evaluate("_aurora3.setSpeed(1)")


def _sisters_away(page):
    """The sisters ride off in the sleigh, so a tap meant for an animal cannot land on one of them."""
    _run(page, "sleigh")
    page.wait_for_function("_aurora3.state().riders", timeout=20_000)
    page.evaluate("_aurora3.setSpeed(1)")


# average colour of a small square of the back canvas (sky, land, lake), in CSS px
PX = """(x, y) => { const cv = document.querySelector('#stage canvas'), k = cv.width / innerWidth, g = cv.getContext('2d');
  const d = g.getImageData(Math.round(x * k) - 2, Math.round(y * k) - 2, 5, 5).data; let r = 0, gg = 0, b = 0;
  for (let i = 0; i < d.length; i += 4){ r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; return [r / n, gg / n, b / n]; }"""


class TestPicture:
    def test_the_scene_stands_on_three_canvases_and_olafs_layer(self, page):
        errs = _open(page)
        kids = page.evaluate("[...document.getElementById('stage').children].map(e => e.tagName)")
        assert kids == ["CANVAS", "CANVAS", "DIV", "CANVAS"], "sky/land/lake · the cast · Olaf's own layer · the snow bank and what is near the eye"
        top = page.evaluate("[...document.querySelectorAll('#stage canvas')].map(c => Math.round(c.getBoundingClientRect().top))")
        assert top[0] == 0 and top[1] > 200 and top[2] == 0, "the cast's canvas is a band over the lake only"
        perf, mem = page.evaluate("_aurora3.perf()"), page.evaluate("_aurora3.mem()")
        assert 0 < perf["bakeMs"] < 4000 and 0 < perf["bootMs"] < 6000 and perf["heals"] == 0
        assert mem["canvases"] > 20 and mem["mb"] < 90, f"everything still is baked once: {mem}"
        assert errs == []

    def test_the_day_goes_round_and_most_of_it_is_night(self, page):
        errs = _open(page)
        names = page.evaluate("(() => { const o = []; for (let i = 0; i < 48; i++){ _aurora3.setTod((i + 0.5) / 48); o.push(_aurora3.phase()); } return o; })()")
        assert set(names) == {"dusk", "night", "aurora", "alpenglow", "morning", "sunset"}
        dark = sum(1 for n in names if n in ("night", "aurora")) / len(names)
        assert dark > 0.5, f"night with the aurora is more than half of the cycle: {dark:.2f}"
        w, h = page.evaluate("[innerWidth, innerHeight]")
        sky = {}
        for tod in (0.14, 0.78):
            page.evaluate(f"_aurora3.setTod({tod}); _aurora3.snow(false)")
            page.wait_for_timeout(350)
            sky[tod] = (sum(page.evaluate(f"({PX})({w * 0.5}, {h * 0.03})")), page.evaluate("document.documentElement.style.getPropertyValue('--ice-day')"), page.evaluate("_aurora3.look()"))
        assert sky[0.14][0] < 200 and sky[0.78][0] > 330, f"a deep night sky, a pale polar morning: {sky[0.14][0]:.0f} → {sky[0.78][0]:.0f}"
        assert float(sky[0.14][1]) == 0 and float(sky[0.78][1]) == 1, "the hour is published for the skin"
        assert sky[0.14][2]["stars"] > 0.8 and sky[0.78][2]["stars"] < 0.1 and sky[0.78][2]["day"] > 0.9
        assert errs == []

    def test_every_peak_has_a_lit_flank_and_a_shaded_one(self, page):
        errs = _open(page)
        page.evaluate("_aurora3.snow(false)")
        page.wait_for_timeout(400)
        w, h = page.evaluate("[innerWidth, innerHeight]")
        row = page.evaluate(f"(() => {{ const f = {PX}; const o = []; for (let i = 0; i < 140; i++) o.push(f({w} * (0.03 + 0.72 * i / 140), {h} * 0.47).reduce((a, b) => a + b, 0)); return o; }})()")
        assert max(row) - min(row) > 170, f"moonlit snow and blue shade side by side: {min(row):.0f}..{max(row):.0f}"
        steps = sum(1 for a, b in zip(row, row[1:]) if abs(a - b) > 60)
        assert steps >= 4, "several ridges cross that one line"
        assert errs == []

    def test_the_aurora_builds_at_night_and_surges_on_demand(self, page):
        errs = _open(page, tod=0.37)
        assert page.evaluate("_aurora3.phase()") == "aurora" and page.evaluate("_aurora3.look().aur") > 0.5
        w, h = page.evaluate("[innerWidth, innerHeight]")
        page.evaluate("_aurora3.snow(false)")
        page.wait_for_timeout(500)
        lit = page.evaluate(f"(() => {{ const f = {PX}; let m = 0; for (let i = 0; i < 30; i++){{ const p = f({w} * (0.2 + 0.5 * i / 30), {h} * 0.22); m = Math.max(m, p[1]); }} return m; }})()")
        assert lit > 110, f"green light in the sky: {lit:.0f}"
        page.evaluate("_aurora3.surge()")
        assert page.evaluate("_aurora3.busy().surge") is True
        page.evaluate("_aurora3.setTod(0.78)")
        assert page.evaluate("_aurora3.look().aur") < 0.05, "no aurora in daylight"
        assert errs == []

    def test_the_lake_mirrors_the_lit_palace(self, page):
        errs = _open(page)
        page.evaluate("_aurora3.snow(false)")
        page.wait_for_timeout(400)
        lay = page.evaluate("_aurora3.layout()")
        px, base = lay["palace"]["css"][0], lay["palace"]["base"] * lay["S"]
        palace = sum(page.evaluate(f"({PX})({px}, {base - 150 * lay['S']})"))
        mirror = sum(page.evaluate(f"({PX})({px}, {base + 90 * lay['S']})"))
        plain = sum(page.evaluate(f"({PX})({lay['W'] * 0.55}, {base + 150 * lay['S']})"))
        assert palace > 420, f"the palace shines from inside at night: {palace:.0f}"
        assert mirror > plain + 40, f"and the ice under it carries its light: {mirror:.0f} against {plain:.0f}"
        assert errs == []

    def test_a_tap_on_the_palace_sends_up_the_beacon_and_ice_fireworks(self, page):
        errs = _open(page)
        lay = page.evaluate("_aurora3.layout()")
        before = page.evaluate("_aurora3.busy().fx")
        assert page.evaluate(f"_aurora3.tapCss({lay['palace']['css'][0]}, {lay['palace']['css'][1] - 60})") == "palace"
        assert page.evaluate("_aurora3.busy().beam") is True
        page.wait_for_function(f"_aurora3.busy().fx > {before} + 60 && _aurora3.busy().surge", timeout=6_000)      # the rockets burst; the aurora answers
        assert errs == []

    def test_the_crystal_tree_chimes_and_the_sky_answers_a_tap(self, page):
        errs = _open(page)
        lay = page.evaluate("_aurora3.layout()")
        assert page.evaluate(f"_aurora3.tapCss({lay['tree']['css'][0]}, {lay['tree']['css'][1]})") == "tree" and page.evaluate("_aurora3.busy().chime") is True
        assert page.evaluate(f"_aurora3.tapCss({lay['lodge']['css'][0]}, {lay['lodge']['css'][1]})") == "lodge"
        assert page.evaluate(f"_aurora3.tapCss({lay['W'] * 0.5}, {lay['H'] * 0.08})") == "sky"
        b = page.evaluate("_aurora3.busy()")
        assert b["surge"] and b["shoot"] >= 1, "at night a tap on the sky brings a surge and a shooting star"
        assert errs == []

    def test_lost_canvas_pixels_are_baked_again(self, page):
        errs = _open(page)
        page.evaluate("_aurora3.heal()")
        page.wait_for_function("_aurora3.perf().heals === 1 && _aurora3.ready()", timeout=TIMEOUT)
        page.wait_for_timeout(300)
        assert {a["name"] for a in page.evaluate("_aurora3.cast()")} == WIDE_CAST and page.evaluate("_aurora3.olaf().mounted")
        assert errs == []


# how many pixels of her own colours each sister shows on the cast's canvas (CSS px²): Anna's copper hair, Elza's cream hair …
# mean brightness (max of R, G) of the polar bear's opaque pixels on the cast canvas (the one the night veil covers)
BEAR_LIGHT = """(() => { const cv = document.querySelectorAll('#stage canvas')[1], bx = cv.getBoundingClientRect(), k = cv.width / bx.width, g = cv.getContext('2d'), a = _aurora3.cast().find(a => a.name === 'bear'), S = _aurora3.layout().S;
    const d = g.getImageData(Math.round((a.css[0] - a.w * S / 2 - bx.left) * k), Math.round((a.css[1] - a.h * S / 2 - bx.top) * k), Math.round(a.w * S * k), Math.round(a.h * S * k)).data; let m = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200){ m += Math.max(d[i], d[i + 1]); n++; } return n ? m / n : 0; })()"""

SISTER_HUES = """(() => { const cv = document.querySelectorAll('#stage canvas')[1], bx = cv.getBoundingClientRect(), k = cv.width / bx.width, g = cv.getContext('2d'), S = _aurora3.layout().S, out = {};
  for (const a of _aurora3.cast().filter(a => a.kind === 'princess')){ const w = a.w * S * 2.4, h = a.h * S * 1.1;
    const d = g.getImageData(Math.round((a.css[0] - w / 2 - bx.left) * k), Math.round((a.css[1] - h / 2 - bx.top) * k), Math.round(w * k), Math.round(h * k)).data, n = { copper: 0, blue: 0, purple: 0, cream: 0 };
    for (let i = 0; i < d.length; i += 4){ if (d[i + 3] < 200) continue; const r = d[i], gg = d[i + 1], b = d[i + 2];
      if (r > 160 && gg > 50 && gg < 150 && b < 90 && r > gg + 60) n.copper++; if (b > 110 && b > r + 50 && b > gg + 25) n.blue++;
      if (r > 90 && b > 100 && gg < r - 25 && gg < b - 40) n.purple++; if (r > 205 && gg > 185 && b > 120 && b < gg - 12 && r > b + 30) n.cream++; }
    for (const c in n) n[c] = Math.round(n[c] / (k * k)); out[a.name] = n; }
  return out; })()"""


class TestSisters:
    def test_anna_and_elza_stand_large_at_the_front(self, page):
        errs = _open(page, tod=0.8)                                                    # a pale morning: their own colours
        S = page.evaluate("_aurora3.layout().S")
        e, y = _who(page, "elder"), _who(page, "younger")
        assert e["kind"] == y["kind"] == "princess" and not e["hidden"] and not y["hidden"]
        assert e["h"] * S > 205 and y["h"] * S > 205, f"taller on the screen than the old pair (195 px): {e['h'] * S:.0f}, {y['h'] * S:.0f}"
        assert e["css"][0] < y["css"][0] and 0 < e["css"][0] < 1280 and e["css"][1] + e["h"] * S / 2 < 760
        # who they are: the elder is Elza, the younger is Anna — the art of elza/ and anna/, every rig layer a sprite
        page.wait_for_function("IcePeople.alpha('elder') === 1 && IcePeople.alpha('younger') === 1", timeout=TIMEOUT)
        info = page.evaluate("""(() => ({ who: IcePeople.WHO, old: 'LOOK' in IcePeople, elza: ElzaArt.layers.map(l => l.n), anna: AnnaArt.layers.map(l => l.n),
            floe: /floe/i.test(JSON.stringify(ElzaArt)), cape: ElzaArt.cape.keys[0].length,
            spr: [Object.keys(IcePeople._rigs.elza.spr).length, Object.keys(IcePeople._rigs.anna.spr).length] }))()""")
        assert info["who"] == {"elder": "elza", "younger": "anna"} and not info["old"], "the scene's first two princesses are gone"
        assert {"wingL", "wingR", "cape", "skirt", "braid", "head"} <= set(info["elza"]) and {"legL", "legR", "skirt", "armL", "armR", "head"} <= set(info["anna"])
        assert not info["floe"], "Elza brings no ice floe of her own: she hovers over the lake"
        assert info["cape"] == 9 and info["spr"] == [len(info["elza"]) + 32, len(info["anna"]) + 1], "the head twice (eyes shut), the cape in 32 frames of its wave"
        # … and they are really painted on the cast's canvas: copper hair over a blue skirt; cream hair, a purple cape
        hue = page.evaluate(SISTER_HUES)
        assert hue["younger"]["copper"] > 600 and hue["younger"]["blue"] > 1500 and hue["younger"]["purple"] < 200, f"Anna: {hue['younger']}"
        assert hue["elder"]["cream"] > 600 and hue["elder"]["purple"] > 1200 and hue["elder"]["copper"] < 200, f"Elza: {hue['elder']}"
        srcs = page.evaluate("[...document.scripts].map(s => s.getAttribute('src') || '')")
        for f in ("aurora/rigs/people.js", "characters/anna/anna.art.js", "characters/elza/elza.art.js"):
            assert any(s.endswith(f) for s in srcs), f"{f} is loaded"
        assert not any("characters/princess/princess.js" in s for s in srcs), "their own rig, not the old one"
        assert errs == []

    def test_at_night_the_sisters_keep_their_own_light(self, page):
        """The user: "Anna and Elza lack brightness — in colour they are darker than Olaf". The night's veil dims the
        whole cast to about half; most of it is lifted off the two sisters again (cast.js, relight)."""
        errs = _open(page, tod=0.8)
        page.wait_for_function("IcePeople.alpha('elder') === 1 && IcePeople.alpha('younger') === 1", timeout=TIMEOUT)
        page.wait_for_timeout(300)
        day, st, bright = page.evaluate(SISTER_HUES), page.evaluate("_aurora3.state()"), page.evaluate(BEAR_LIGHT)
        assert st["lifted"] == 0 and 0.6 <= st["lift"] <= 1, "by day there is no veil, so nothing to lift"
        page.evaluate("_aurora3.setTod(0.2)")                                          # deep night
        page.wait_for_function("_aurora3.look().day === 0 && _aurora3.state().lifted === 2", timeout=10_000)
        page.wait_for_timeout(300)
        night = page.evaluate(SISTER_HUES)
        assert night["younger"]["copper"] > 0.6 * day["younger"]["copper"] > 300, f"Anna's hair is still copper at night: {night['younger']} / {day['younger']}"
        assert night["elder"]["cream"] > 0.5 * day["elder"]["cream"] > 250, f"Elza's hair is still light at night: {night['elder']} / {day['elder']}"
        # the animals stay in the night's light: the bear is no brighter than the veil lets it be
        dark = page.evaluate(BEAR_LIGHT)
        # (under the veil a white bear reads 0.73..0.89 of its daylight, the night's tint varies; lifted like the sisters it would keep ~0.95)
        assert 60 < dark < 0.93 * bright, f"the polar bear is white, and under the veil (its mean brightness, night / day): {dark:.0f} / {bright:.0f}"
        # in the sleigh too: the riders are lifted
        _run(page, "sleigh")
        page.wait_for_function("_aurora3.state().riders && _aurora3.state().lifted === 1", timeout=20_000)
        _end(page, "sleigh")
        assert errs == []

    def test_elza_hovers_on_her_wings_and_anna_stands_on_the_ice(self, page):
        errs = _open(page)
        page.wait_for_function("IcePeople.alpha('elder') === 1 && IcePeople.alpha('younger') === 1", timeout=TIMEOUT)        # their sprites are made, and faded in
        out = page.evaluate("""(() => { const cv = document.createElement('canvas'); cv.width = 360; cv.height = 300; const g = cv.getContext('2d'), r = {};
            for (const who of ['elder', 'younger']){
              const P = o => { const p = Object.assign({ x: 180, y: 280, s: 1, dir: 1, t: 0 }, o); g.clearRect(0, 0, 360, 300); IcePeople.draw(g, who, p); return p.out; };
              const low = () => { const d = g.getImageData(0, 0, 360, 300).data; for (let y = 299; y >= 0; y--) for (let x = 0; x < 360; x++) if (d[(y * 360 + x) * 4 + 3] > 128) return 280 - y; return 999; };
              const idle = P(IcePeople.POSE.idle(0)), feet = low(), up = P(IcePeople.POSE.cheer(0.1)), bow = P({ crouch: 1 }), feetBow = low(), left = P(Object.assign(IcePeople.POSE.idle(0), { dir: -1 }));
              r[who] = { top: 280 - idle.top[1], feet, feetBow, hand: 280 - idle.handR[1], handUp: 280 - up.handR[1], topBow: 280 - bow.top[1], mirror: (idle.handR[0] - 180) + (left.handR[0] - 180) }; }
            return r; })()""")
        e, y = out["elder"], out["younger"]
        assert 195 < y["top"] < 215 and 200 < e["top"] < 225, f"about as tall as the rig the cast was written for: {y['top']:.0f}, {e['top']:.0f}"
        assert y["feet"] <= 1.5, f"Anna's boots are on the ice ({y['feet']})"
        assert 6 <= e["feet"] <= 14 and e["feetBow"] <= 2, f"Elza hovers over it ({e['feet']}) and comes down for a curtsy ({e['feetBow']})"
        for who, o in out.items():
            assert o["handUp"] > o["hand"] + 30 and o["topBow"] < o["top"] - 8 and abs(o["mirror"]) < 0.5, f"{who}: a cheer lifts the hand, a curtsy lowers the head, facing left is the mirror picture: {o}"
        # lost canvas pixels: every sprite is painted again; the scene leaving: the sprites are let go, and made again when they are asked for
        page.evaluate("_aurora3.heal()")
        page.wait_for_function("_aurora3.perf().heals === 1 && IcePeople._rigs.elza.busy", timeout=5_000)
        page.wait_for_function("!IcePeople._rigs.elza.busy && IcePeople._rigs.elza.q > 0 && !IcePeople._rigs.anna.busy && IcePeople._rigs.anna.q > 0", timeout=TIMEOUT)
        assert page.evaluate("(IcePeople.free(), Object.keys(IcePeople._rigs).length)") == 0
        page.wait_for_function("IcePeople.ready('elder') && IcePeople.ready('younger')", timeout=TIMEOUT)
        assert errs == []

    def test_the_art_modules_are_cut_from_the_design_pages(self):
        """anna.art.js / elza.art.js are generated: after an edit of anna.html or elza.html run backgrounds/characters/_mk_sister_art.py."""
        import subprocess
        import sys
        tool = Path(__file__).resolve().parent.parent / "backgrounds" / "characters" / "_mk_sister_art.py"
        r = subprocess.run([sys.executable, str(tool), "--check"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=120)
        assert r.returncode == 0, r.stdout[-600:] + r.stderr[-600:]

    @pytest.mark.parametrize("name", ACTS)
    def test_every_act_plays_to_its_end(self, page, name):
        errs = _open(page)
        _run(page, name)
        assert page.evaluate("_aurora3.state().act") == name and not page.evaluate("_aurora3.idle()")
        _end(page, name)
        s = page.evaluate("_aurora3.state()")
        assert not s["elder"]["gone"] and not s["younger"]["gone"] and s["balls"] == 0 and not s["heap"] and not s["riders"]
        lay = page.evaluate("_aurora3.layout()")
        for who in ("elder", "younger"):
            assert lay["zones"][0][0] - 40 <= s[who]["x"] <= lay["zones"][0][1] + 40 and lay["lane"]["y0"] - 130 <= s[who]["y"] <= lay["lane"]["y1"] + 2, f"{who} ends on the front ice"
        assert errs == []

    def test_skating_leaves_lines_on_the_ice_and_goes_deep(self, page):
        errs = _open(page)
        lane = page.evaluate("_aurora3.layout().lane")
        _run(page, "skate")
        page.wait_for_function(f"_aurora3.state().elder.y < {lane['y0']} - 60 && _aurora3.state().elder.s < _aurora3.layout().PS * 0.75", timeout=20_000)    # far over the lake she is smaller
        page.wait_for_function("_aurora3.busy().marks", timeout=20_000)               # Anna's skates, following her: Elza flies and leaves only sparkles
        _end(page, "skate")
        assert errs == []

    def test_the_elders_magic_raises_an_ice_sculpture_that_melts(self, page):
        errs = _open(page)
        _run(page, "magic", "heart")
        page.wait_for_function("_aurora3.state().sculpture === 'heart' && _aurora3.busy().marks", timeout=20_000)      # the frost fern spreads under it
        _end(page, "magic")
        sc = _who(page, "sculpture")
        assert sc and sc["h"] > 150, "it stands on the ice, as tall as her shoulder"
        # a second one: the next kind in the round, and the first is let go
        _run(page, "magic")
        page.wait_for_function("_aurora3.state().sculpture === 'swan'", timeout=20_000)
        _end(page, "magic")
        assert page.evaluate(f"_aurora3.tapCss({sc['css'][0]}, {sc['css'][1]})") == "cast:sculpture"
        page.evaluate("_aurora3.setSpeed(8)")
        page.wait_for_function("_aurora3.state().sculpture === ''", timeout=30_000)                                    # it melts into sparkle
        assert errs == []

    def test_the_ribbon_the_snowballs_and_the_sleigh(self, page):
        errs = _open(page)
        _run(page, "ribbon")
        page.wait_for_function("_aurora3.busy().ribbons > 0", timeout=20_000)
        page.wait_for_function("_aurora3.busy().surge", timeout=10_000)                                                # the sky answers her
        _end(page, "ribbon")
        _run(page, "snowball")
        page.wait_for_function("_aurora3.state().balls > 0", timeout=20_000)
        _end(page, "snowball")
        _run(page, "sleigh")
        page.wait_for_function("_aurora3.state().riders && _aurora3.state().elder.gone && _aurora3.state().younger.gone", timeout=20_000)
        x0 = _who(page, "sleigh")["x"]
        page.wait_for_function(f"Math.abs(_aurora3.cast().find(a => a.name === 'sleigh').x - {x0}) > 300", timeout=20_000)   # away round the palace, back over the lake
        _end(page, "sleigh")
        assert abs(_who(page, "sleigh")["x"] - x0) < 2, "the sleigh is back where it waits"
        assert errs == []

    def test_a_tapped_sister_curtsies_and_says_a_word(self, page):
        errs = _open(page)
        e = _who(page, "elder")
        assert page.evaluate(f"_aurora3.tapCss({e['css'][0]}, {e['css'][1]})") == "cast:elder"
        assert page.evaluate("_aurora3.state().act") == "react"
        page.wait_for_function("_aurora3.busy().bubbles === 1", timeout=3_000)
        page.evaluate("_aurora3.setSpeed(6)")
        _end(page, "react")
        # a tap stops whatever they were doing
        _run(page, "waltz", speed=1)
        page.wait_for_timeout(600)
        got = page.evaluate("(() => { const y = _aurora3.cast().find(a => a.name === 'younger'); return _aurora3.tapCss(y.css[0], y.css[1]); })()")
        assert got == "cast:younger" and page.evaluate("_aurora3.state().act") == "react"
        page.evaluate("_aurora3.setSpeed(6)")
        _end(page, "react")
        assert errs == []

    def test_a_tap_on_the_bare_ice_calls_a_sister_over(self, page):
        errs = _open(page)
        lay = page.evaluate("_aurora3.layout()")
        x, y = lay["zones"][0][0] + 150, lay["lane"]["y1"] - 20                       # open ice: nobody stands there
        assert page.evaluate(f"_aurora3.tap({x}, {y})") == "call" and page.evaluate("_aurora3.state().act") == "come"
        page.evaluate("_aurora3.setSpeed(6)")
        _end(page, "come")
        s = page.evaluate("_aurora3.state()")
        assert min(abs(s["elder"]["x"] - x), abs(s["younger"]["x"] - x)) < 30, "one of them is where the child tapped"
        assert errs == []

    def test_the_director_never_lets_the_scene_stand_still(self, page):
        errs = _watch(page)
        page.set_viewport_size({"width": 1280, "height": 800})
        page.goto(ICE)
        page.wait_for_function(READY, timeout=TIMEOUT)
        page.evaluate("_aurora3.setSpeed(8)")
        seen = []
        for _ in range(140):
            a = page.evaluate("_aurora3.state().act")
            if a and (not seen or seen[-1] != a):
                seen.append(a)
            if len(seen) >= 4:
                break
            page.wait_for_timeout(250)
        assert len(seen) >= 4 and seen[0] == "wave" and len(set(seen)) >= 3, f"they greet the child, then one act follows another: {seen}"
        assert set(seen[1:]) <= set(ACTS)
        assert errs == []


class TestAnimals:
    def test_everyone_is_on_the_ice(self, page):
        errs = _open(page)
        cast = page.evaluate("_aurora3.cast()")
        assert {a["name"] for a in cast} == WIDE_CAST
        lay = page.evaluate("_aurora3.layout()")
        by = {a["name"]: a for a in cast}
        ch = lay["channel"]
        for n in ("orca1", "orca2"):
            assert ch["x0"] < by[n]["x"] < ch["x1"] and ch["y0"] - 30 < by[n]["y"] < ch["y1"] + 2, "the orcas cruise in the open water"
        for n in ("bear", "cub", "fox", "seal1", "seal2"):
            assert ch["y1"] < by[n]["y"] + by[n]["h"] / 2 < lay["lane"]["y0"], f"{n} lives on the far ice, behind the sisters"
        assert by["owl"]["y"] < by["hare1"]["y"] and by["owl"]["x"] < ch["x0"], "the owl on the lodge's roof, the hares at its feet"
        assert by["sleigh"]["x"] > ch["x1"], "the reindeer wait at the foot of the palace"
        assert errs == []

    def test_a_tapped_animal_does_its_trick(self, page):
        errs = _open(page)
        _sisters_away(page)
        for name in ("owl", "hare1", "seal1", "fox", "cub"):
            got = page.evaluate(f"(() => {{ const a = _aurora3.cast().find(q => q.name === '{name}'); return _aurora3.tapCss(a.css[0], a.css[1]); }})()")
            assert got == f"cast:{name}" or (name == "cub" and got == "cast:bear"), f"a tap on the {name}: {got}"
            hit = got.split(":")[1]
            assert _who(page, hit)["busy"] is True, f"the {hit} answers"
        page.evaluate("_aurora3.setSpeed(6)")
        page.wait_for_function("_aurora3.cast().filter(a => a.kind === 'animal').every(a => !a.busy)", timeout=40_000)   # and goes back to its own life
        assert errs == []

    def test_the_orcas_breach_spyhop_and_slap(self, page):
        errs = _open(page)
        before = page.evaluate("_aurora3.busy().fx")
        for trick in ("breach", "spyhop", "slap"):
            assert page.evaluate(f"(_aurora3.setSpeed(5), _aurora3.act('orca', '{trick}'))") is True
            assert _who(page, "orca1")["busy"] is True
            page.wait_for_function("!_aurora3.cast().find(a => a.name === 'orca1').busy", timeout=30_000)
        assert page.evaluate("_aurora3.busy().fx") > before + 30, "each one throws up spray"
        # a tap on the open water calls the nearer orca
        ch = page.evaluate("_aurora3.layout().channel")
        page.evaluate("_aurora3.setSpeed(1)")
        got = page.evaluate(f"_aurora3.tap({ch['x1'] - 30}, {(ch['y0'] + ch['y1']) / 2})")
        assert got in ("cast:water", "cast:orca1", "cast:orca2", "cast:narwhal")
        if got != "cast:narwhal":
            assert page.evaluate("_aurora3.cast().some(a => a.name.startsWith('orca') && a.busy)")
        assert errs == []

    def test_the_seal_dives_and_the_cub_slides_on_its_belly(self, page):
        errs = _open(page)
        assert page.evaluate("(_aurora3.setSpeed(5), _aurora3.act('seal', 'dive'))") is True
        page.wait_for_function("_aurora3.cast().find(a => a.name === 'seal1').hidden", timeout=20_000)       # under the water
        page.wait_for_function("!_aurora3.cast().find(a => a.name === 'seal1').busy", timeout=30_000)        # and out on the ice again
        s = _who(page, "seal1")
        assert not s["hidden"]
        x0 = _who(page, "cub")["x"]
        assert page.evaluate("_aurora3.act('cub', 'slide')") is True
        page.wait_for_function("!_aurora3.cast().find(a => a.name === 'cub').busy", timeout=30_000)
        assert abs(_who(page, "cub")["x"] - x0) > 80, "a run-up and a long slide"
        for trick in ("roll", "stand"):
            assert page.evaluate(f"_aurora3.act('cub', '{trick}')") is True
            page.wait_for_function("!_aurora3.cast().find(a => a.name === 'cub').busy", timeout=40_000)
        assert page.evaluate("_aurora3.act('bear')") is True and _who(page, "bear")["busy"], "the bear stands up on her hind legs"
        assert errs == []


class TestOlaf:
    def test_he_is_the_old_rig_exactly_on_his_own_layer(self, page):
        errs = _open(page)
        info = page.evaluate("""(() => { const lay = document.querySelector('#stage > div'), w = lay.querySelector('.fz-olaf'), sc = w.querySelector('.fzo-a > .fzo-sc'), tmp = document.createElement('div');
            tmp.innerHTML = OlafArt.html;
            return { n: lay.querySelectorAll('.fz-olaf').length, same: sc.innerHTML === tmp.innerHTML, css: document.getElementById('ice-olaf-css').textContent === OlafArt.css,
                     keys: Object.keys(OlafArt).sort(), native: [OlafArt.nativeW, OlafArt.nativeH], box: (r => [r.left, r.top, r.width, r.height])(w.getBoundingClientRect()), pe: getComputedStyle(lay).pointerEvents }; })()""")
        assert info["n"] == 1 and info["same"] and info["css"], "characters/olaf/olaf.js's markup and style, untouched"
        assert info["keys"] == ["css", "html", "nativeH", "nativeW"] and info["native"] == [120, 310] and info["pe"] == "none"
        o, S = page.evaluate("_aurora3.olaf()"), page.evaluate("_aurora3.layout().S")
        assert o["mounted"] and not o["hidden"] and abs(info["box"][3] - o["hCss"]) < 2 and abs(info["box"][1] + info["box"][3] - o["css"][1]) < 2, "the scene only says where he stands and how tall he is"
        e = _who(page, "elder")
        assert 0.45 < o["hCss"] / (e["h"] * S) < 0.75, "beside the bigger sisters he is still the little snowman"
        lane = page.evaluate("_aurora3.layout().lane")
        assert o["y"] >= lane["y1"], "in front of everybody on the lake, behind the snow bank"
        assert errs == []

    def test_a_tap_makes_him_hop_and_he_ambles_after_the_younger_sister(self, page):
        errs = _open(page)
        o = page.evaluate("_aurora3.olaf()")
        assert page.evaluate(f"_aurora3.tapCss({o['css'][0]}, {o['css'][1] - o['hCss'] / 2})") == "cast:olaf"
        page.wait_for_function("document.querySelector('.fz-olaf .fzo-a').getAnimations().length > 0", timeout=3_000)
        lay = page.evaluate("_aurora3.layout()")
        # she is called to the other end of the ice: he walks after her (the rig's own walk) and stops beside her
        far = lay["zones"][0][0] + 60 if o["x"] > (lay["zones"][0][0] + lay["zones"][0][1]) / 2 else lay["zones"][0][1] - 60
        page.evaluate(f"(_aurora3.setSpeed(5), _aurora3.act('react', 'younger'))")
        _end(page, "react")
        page.evaluate(f"(_aurora3.setSpeed(5), _aurora3.act('come', {{ x: {far}, y: {lay['lane']['y1'] - 10} }}))")
        page.wait_for_function("_aurora3.olaf().walking && document.querySelector('.fz-olaf').classList.contains('fzo-walk')", timeout=30_000)
        page.wait_for_function(f"!_aurora3.olaf().walking && Math.abs(_aurora3.olaf().x - _aurora3.state().younger.x) < 190 * {lay['PS']} && Math.abs(_aurora3.olaf().x - {o['x']}) > 60", timeout=60_000)
        assert errs == []

    def test_the_sisters_build_him_again(self, page):
        errs = _open(page)
        _run(page, "snowman", speed=4)
        page.wait_for_function("_aurora3.olaf().hidden && _aurora3.state().heap", timeout=20_000)            # he has dropped into a heap of snow
        assert page.evaluate("getComputedStyle(document.querySelector('.fz-olaf')).visibility") == "hidden"
        page.wait_for_function("_aurora3.state().balls > 0", timeout=20_000)                                  # they pile it up
        page.wait_for_function("!_aurora3.olaf().hidden && !_aurora3.state().heap", timeout=30_000)           # the magic wakes him
        _end(page, "snowman")
        # stopped half way, he is not left under the snow
        _run(page, "snowman", speed=4)
        page.wait_for_function("_aurora3.olaf().hidden", timeout=20_000)
        page.evaluate("_aurora3.act('stop')")
        assert page.evaluate("_aurora3.olaf().hidden") is False and page.evaluate("_aurora3.state().heap") is False
        assert errs == []


# how many pixels of each Christmas colour a patch of one of the stage's canvases holds (CSS px in, CSS px² out)
HUES = """(ci, x0, y0, x1, y1) => { const cv = document.querySelectorAll('#stage canvas')[ci], bx = cv.getBoundingClientRect(), k = cv.width / bx.width, g = cv.getContext('2d');
  const d = g.getImageData(Math.round((x0 - bx.left) * k), Math.round((y0 - bx.top) * k), Math.round((x1 - x0) * k), Math.round((y1 - y0) * k)).data, n = { red: 0, green: 0, gold: 0, blue: 0, pink: 0 };
  for (let i = 0; i < d.length; i += 4){ if (d[i + 3] < 200) continue; const r = d[i], gg = d[i + 1], b = d[i + 2];
    if (r > 170 && gg < 90 && b < 100) n.red++; if (gg > 80 && gg > r + 35 && gg > b + 15) n.green++; if (r > 220 && gg > 170 && b < 110) n.gold++;
    if (b > 170 && r < 90 && gg < 170) n.blue++; if (r > 220 && gg < 130 && b > 140) n.pink++; }
  for (const c in n) n[c] = Math.round(n[c] / (k * k)); return n; }"""


class TestChristmas:
    """December in the kingdom (the user: "add Christmas decorations on the trees and the houses"): the firs, the
    crystal tree, the lodge and the palace are dressed — baked with the land, lit by a string of twinkling lamps."""

    def test_the_kit_and_the_lamps_of_the_lodge_and_the_palace(self, page):
        errs = _open(page)
        info = page.evaluate("""(() => { const g = document.createElement('canvas').getContext('2d'), lod = IceWorld.lodge(g, 'base'), pal = IceWorld.palace(g, 'base');
            return { kit: Object.keys(IceWorld.xmas).sort(), lodge: lod.xmas, palace: pal.xmas, lamps: _aurora3.lamps() }; })()""")
        assert set(info["kit"]) >= {"star", "ball", "bow", "wreath", "swag", "beads", "cane", "gift", "gifts"}
        assert len(info["lodge"]) == 14 and len(info["palace"]) == 16, "the lamps along the gable and the garlands"
        assert all(0 <= p["c"] <= 5 and p["r"] > 0 for p in info["lodge"] + info["palace"])
        far, near = info["lamps"]["far"], info["lamps"]["near"]
        assert len(far) >= 14 + 16 + 40 and len(near) >= 20, f"lodge + palace + a string on every fir: {len(far)} far, {len(near)} near"
        assert {l[2] for l in far} >= {0, 1, 2, 3, 4} and {l[2] for l in near} >= {0, 1, 2, 3}, "gold, red, blue, pink (and, far off, green)"
        lay = page.evaluate("_aurora3.layout()")
        lod, pal = lay["lodge"], lay["palace"]
        at_lodge = [l for l in far if abs(l[0] - lod["x"]) < 80 * lod["s"] and lod["y"] - 112 * lod["s"] < l[1] < lod["y"] + 8]
        at_palace = [l for l in far if pal["x"] - 300 * pal["s"] < l[0] < pal["x"] + 240 * pal["s"] and l[1] < pal["base"] + 60 * pal["s"]]
        assert len(at_lodge) >= 14 and len(at_palace) >= 16
        assert not info["lamps"]["up"] and errs == []

    def test_by_day_the_dress_shows_in_its_colours(self, page):
        errs = _open(page, tod=0.8)                                                    # a pale morning: no lamp is needed to see it
        page.wait_for_timeout(400)
        lay, lamps = page.evaluate("_aurora3.layout()"), page.evaluate("_aurora3.lamps()")
        S, lod = lay["S"], lay["lodge"]
        c = lod["css"]
        hue = page.evaluate(f"({HUES})(0, {c[0] - 80 * lod['s'] * S}, {c[1] - 75 * lod['s'] * S}, {c[0] + 80 * lod['s'] * S}, {c[1] + 48 * lod['s'] * S})")
        assert hue["red"] > 30 and hue["green"] > 150 and hue["gold"] > 30, f"the lodge: bows and bulbs, a wreath and a garland, a star: {hue}"
        # the firs on the snow bank, near the eye: bead strings, glass balls, candy canes, a star; presents beside them
        right = [l for l in lamps["near"] if l[0] > lay["DW"] / 2]
        assert len(right) >= 10
        ox = (1280 - lay["DW"] * S) / 2
        x0, y0 = ox + (max(l[0] for l in right) - 160) * S, (min(l[1] for l in right) - lay["LIFT"]) * S
        hue = page.evaluate(f"({HUES})(2, {x0}, {y0}, 1280, 800)")
        assert hue["gold"] > 250 and hue["red"] > 50 and hue["blue"] > 25 and hue["pink"] > 25, f"the foreground firs: {hue}"
        assert errs == []

    def test_a_tap_on_the_lodge_turns_every_lamp_up_for_a_moment(self, page):
        errs = _open(page, tod=0.8)
        lod = page.evaluate("_aurora3.layout().lodge")
        assert page.evaluate("_aurora3.lamps().up") is False
        assert page.evaluate(f"_aurora3.tapCss({lod['css'][0]}, {lod['css'][1]})") == "lodge"
        assert page.evaluate("_aurora3.lamps().up") is True, "by day too"
        page.wait_for_function("!_aurora3.lamps().up", timeout=8_000)
        assert errs == []


class TestFitAndLifecycle:
    def test_a_touch_phone_keeps_the_sisters_between_the_card_and_the_pad(self, browser_instance):
        ctx = browser_instance.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
        try:
            page = ctx.new_page()
            errs = _open(page, size=None)
            lay = page.evaluate("_aurora3.layout()")
            assert lay["FORM"] == "phone" and lay["touch"] and lay["LIFT"] > 0 and lay["PS"] < 0.8, "the world is lifted: the lake fills the gap under the card"
            cast = {a["name"]: a for a in page.evaluate("_aurora3.cast()")}
            assert "seal2" not in cast and "orca2" not in cast, "a smaller cast"
            for who in ("elder", "younger"):
                a = cast[who]
                top, feet = a["css"][1] - a["h"] * lay["S"] / 2, a["css"][1] + a["h"] * lay["S"] / 2
                assert 447 < top and feet < 668 and 10 < a["css"][0] < 380, f"{who} stands below the card (447) and above the pad (668): {top:.0f}..{feet:.0f}"
            o = page.evaluate("_aurora3.olaf()")
            assert 0 < o["css"][0] < 390 and o["css"][1] < 690 and o["hCss"] < 90
            for name in ACTS[:4]:
                _run(page, name, speed=8)
                _end(page, name)
            assert errs == []
        finally:
            ctx.close()

    def test_a_touch_tablet_stands_them_beside_the_pad(self, browser_instance):
        ctx = browser_instance.new_context(viewport={"width": 1024, "height": 768}, has_touch=True, is_mobile=True)
        try:
            page = ctx.new_page()
            errs = _open(page, size=None)
            lay = page.evaluate("_aurora3.layout()")
            assert lay["FORM"] == "wide" and lay["touch"] and len(lay["zones"]) == 2, "two wings, left and right of the number pad"
            s = page.evaluate("_aurora3.state()")
            z = lay["zones"][s["zone"]]
            assert z[0] <= s["elder"]["x"] <= z[1] and z[0] <= s["younger"]["x"] <= z[1]
            pad = [(350 - (lay["W"] - lay["DW"] * lay["S"]) / 2) / lay["S"], (674 - (lay["W"] - lay["DW"] * lay["S"]) / 2) / lay["S"]]
            assert z[1] <= pad[0] + 5 or z[0] >= pad[1] - 5, "clear of where the pad sits"
            for name in ("duet", "magic"):
                _run(page, name, speed=8)
                _end(page, name)
            assert errs == []
        finally:
            ctx.close()

    def test_an_upright_window_and_back_to_a_wide_one(self, page):
        errs = _open(page)
        page.set_viewport_size({"width": 768, "height": 1024})
        page.wait_for_function("_aurora3.layout().FORM === 'tall' && _aurora3.ready()", timeout=TIMEOUT)
        lay = page.evaluate("_aurora3.layout()")
        for a in page.evaluate("_aurora3.cast()"):
            assert -20 < a["css"][0] < 790, f"{a['name']} is on the screen"
        assert lay["palace"]["css"][0] < 768 and page.evaluate("_aurora3.olaf().css[0]") < 768
        page.set_viewport_size({"width": 1280, "height": 800})
        page.wait_for_function("_aurora3.layout().FORM === 'wide' && _aurora3.cast().length === 14", timeout=TIMEOUT)
        assert errs == []

    def test_restart_leaves_one_scene_and_no_errors(self, page):
        errs = _open(page)
        page.evaluate("_aurora3.auto(true); _aurora3.act('snowman'); _aurora3.act('orca'); window.__first = _aurora3")
        page.wait_for_timeout(500)
        page.evaluate("restart()")
        page.wait_for_function(READY + " && _aurora3 !== window.__first", timeout=TIMEOUT)
        page.wait_for_timeout(1200)
        assert page.evaluate("[...document.getElementById('stage').children].map(e => e.tagName)") == ["CANVAS", "CANVAS", "DIV", "CANVAS"]
        assert page.evaluate("document.querySelectorAll('.fz-olaf').length") == 1 and page.evaluate("document.querySelectorAll('#ice-olaf-css').length") == 1
        assert page.evaluate("_aurora3.olaf().hidden") is False and page.evaluate("_aurora3.perf().costEma") < 12
        assert errs == []

    def test_cleanup_leaves_nothing_behind(self, page):
        errs = _open(page)
        page.evaluate("""() => { window.__raf = 0; const r = window.requestAnimationFrame; window.requestAnimationFrame = f => { __raf++; return r(f); }; stopScene(); }""")
        page.wait_for_timeout(500)
        left = page.evaluate("""({ hook: typeof window._aurora3, test: typeof BACKGROUNDS.aurora3._test, kids: document.getElementById('stage').children.length, raf: __raf,
                                   css: !!document.getElementById('ice-olaf-css'), day: document.documentElement.style.getPropertyValue('--ice-day') })""")
        assert left == {"hook": "undefined", "test": "undefined", "kids": 0, "raf": 0, "css": False, "day": ""}
        page.mouse.click(400, 500)                                # the tap listener is gone too: nothing throws
        assert errs == []


class TestInGame:
    def test_the_frozen_theme_loads_the_crystal_kingdom(self, page):
        errs = _watch(page)
        page.set_viewport_size({"width": 1280, "height": 800})
        page.evaluate("pickTheme('frozen')")
        page.wait_for_function(READY, timeout=TIMEOUT)
        enter_mode(page, 20)                                       # a plain sum: the card at its usual height
        info = page.evaluate("""() => ({
            body: document.body.classList.contains('theme-frozen'),
            skin: [...document.querySelectorAll('link[rel=stylesheet]')].some(l => (l.getAttribute('href') || '').endsWith('frozen.skin.css')),
            kids: [...document.getElementById('stars-layer').children].map(e => e.tagName),
            stored: localStorage.getItem('gameTheme'), toggle: document.getElementById('theme-toggle').textContent,
            scripts: [...document.scripts].flatMap(s => { const u = s.src || '', i = u.lastIndexOf('backgrounds/'); return i < 0 ? [u.split('/').slice(-2).join('/')] : [u.slice(i), u.slice(i + 12)]; }),
            card: (r => [r.left, r.right, r.bottom])(document.querySelector('.wrap').getBoundingClientRect()),
        })""")
        assert info["body"] and info["skin"] and info["stored"] == "frozen" and info["toggle"] == "❄️"
        assert info["kids"] == ["CANVAS", "CANVAS", "DIV", "CANVAS"]
        for src in ("backgrounds/aurora/aurora3.bg.js", "aurora/rigs/world.js", "aurora/rigs/land.js", "aurora/rigs/sky.js", "characters/anna/anna.art.js", "characters/elza/elza.art.js", "aurora/rigs/people.js", "aurora/rigs/animals.js", "aurora/rigs/cast.js", "characters/olaf/olaf.js"):
            assert src in info["scripts"], f"{src} is loaded"
        assert "backgrounds/legacy/aurora/aurora2.bg.js" not in info["scripts"] and "characters/princess/princess.js" not in info["scripts"], "the old ice world is not loaded any more"
        assert page.evaluate("window.BACKGROUNDS.aurora3.skin") == "frozen" and page.evaluate("window.BACKGROUNDS.aurora3.aids") == "frozen"
        # the sisters, Olaf and the palace show beside or below the game card
        page.evaluate("_aurora3.auto(false); _aurora3.act('stop')")
        lay = page.evaluate("_aurora3.layout()")
        for who in ("elder", "younger"):
            a = _who(page, who)
            face = a["css"][1] - a["h"] * lay["S"] * 0.33
            assert face > info["card"][2] - 10 and a["css"][1] + a["h"] * lay["S"] / 2 < 800, f"{who}'s face is under the card's edge ({info['card'][2]:.0f}), her feet on the screen: {face:.0f}"
        assert lay["palace"]["css"][0] > info["card"][1], "the palace stands to the right of the card"
        o = page.evaluate("_aurora3.olaf()")
        assert o["css"][1] - o["hCss"] > info["card"][2] and o["css"][1] < 800
        assert page.evaluate("_aurora3.perf().costEma") < 12
        # a tap on the game's own UI is not the scene's business; a tap on the ice is
        page.mouse.click((info["card"][0] + info["card"][1]) / 2, 300)
        page.wait_for_timeout(200)
        assert not page.evaluate("_aurora3.busy().surge") and page.evaluate("_aurora3.state().act") == "", "the card is over the sky there: no surge"
        e = _who(page, "elder")
        page.mouse.click(e["css"][0], e["css"][1])
        page.wait_for_function("_aurora3.state().act === 'react' && _aurora3.busy().bubbles === 1", timeout=3_000)
        # another theme: the kingdom cleans up after itself; and back again
        page.evaluate("pickTheme('savanna')")
        page.wait_for_function("document.body.classList.contains('theme-savanna') && !window._aurora3", timeout=TIMEOUT)
        assert page.evaluate("document.documentElement.style.getPropertyValue('--ice-day')") == "" and page.evaluate("!document.getElementById('ice-olaf-css') && !document.querySelector('.fz-olaf')")
        page.evaluate("pickTheme('frozen')")
        page.wait_for_function(READY, timeout=TIMEOUT)
        assert page.evaluate("[...document.getElementById('stars-layer').children].map(e => e.tagName)") == ["CANVAS", "CANVAS", "DIV", "CANVAS"]
        assert page.evaluate("document.querySelectorAll('.fz-olaf').length") == 1
        assert errs == []

    def test_on_a_touch_phone_the_sisters_stand_between_the_card_and_the_pad(self, browser_instance):
        ctx = browser_instance.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
        try:
            page = ctx.new_page()
            page.add_init_script("localStorage.setItem('introSplash','0'); localStorage.setItem('gameTheme','frozen')")
            errs = _watch(page)
            page.goto(GAME_URL)
            page.wait_for_function(READY, timeout=TIMEOUT)
            enter_mode(page, 20)                      # a plain exercise: the card's height depends on the exercise
            page.evaluate("_aurora3.auto(false); _aurora3.act('stop')")
            lay = page.evaluate("_aurora3.layout()")
            assert lay["FORM"] == "phone" and lay["LIFT"] > 0
            card = page.evaluate("document.querySelector('.wrap').getBoundingClientRect().bottom")
            pad = page.evaluate("(() => { const p = document.getElementById('game-numpad'); return p && p.classList.contains('np-show') ? p.getBoundingClientRect().top : 844 - 178; })()")
            for who in ("elder", "younger"):
                a = _who(page, who)
                top, feet = a["css"][1] - a["h"] * lay["S"] / 2, a["css"][1] + a["h"] * lay["S"] / 2
                assert card - 12 < top and feet < pad + 4, f"{who}: {top:.0f}..{feet:.0f} between the card ({card:.0f}) and the pad ({pad:.0f})"
            o = page.evaluate("_aurora3.olaf()")
            assert o["css"][1] < pad + 12 and o["css"][1] - o["hCss"] > card - 12
            assert errs == []
        finally:
            ctx.close()
