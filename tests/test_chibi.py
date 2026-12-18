"""The K-POP TRIO (backgrounds/characters/kpop/): rumi, zoey and mira, three chibi
walkers on ONE engine (chibi-walker.js, global ChibiWalker). rumi is built into
the engine; zoey.chibi.js and mira.chibi.js hold one band mate each and are
fetched by the engine the first time she is asked for.
The tests run on the trio.html sandbox (window._trio hooks)."""
from pathlib import Path
import pytest
from helpers import TIMEOUT

KPOP = Path(__file__).resolve().parent.parent / "backgrounds" / "characters" / "kpop"
TRIO = (KPOP / "trio.html").as_uri()
CAST = ["rumi", "zoey", "mira"]
MATES = ["zoey", "mira"]
RIG = [".arm-l", ".arm-r", ".leg-l", ".leg-r", ".chibi-eyes", ".chibi-water"]


def _watch(page):
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" and "font" not in m.text.lower() else None)
    return errs


def _open(page, query="?bare"):
    errs = _watch(page)
    page.set_viewport_size({"width": 1200, "height": 760})
    page.goto(TRIO + query)
    page.wait_for_function("window._trio && _trio.ready", timeout=TIMEOUT)
    return errs


class TestCast:
    def test_the_three_stand_side_by_side(self, page):
        errs = _open(page, "")
        info = page.evaluate("""(RIG) => _trio.cast.map(n => {
            const el = document.querySelector('#stand .chibi-walker.chibi-' + n), svg = el && el.querySelector('svg.chibi-svg');
            const r = el ? el.getBoundingClientRect() : {width: 0, height: 0}, vb = svg ? svg.getAttribute('viewBox').split(/[ ,]+/).map(Number) : [];
            return {n, who: el && el.getAttribute('data-chibi'), w: r.width, h: r.height, vb, parts: RIG.map(c => svg ? svg.querySelectorAll(c).length : 0)};
        })""", RIG)
        assert page.evaluate("_trio.stands()") == CAST and sorted(page.evaluate("ChibiWalker.characters()")) == sorted(CAST)
        for f in info:
            assert f["who"] == f["n"] and f["h"] > 200 and f["w"] > 80, f
            assert all(c == 1 for c in f["parts"]), f"{f['n']}: one of each rig group {RIG}, got {f['parts']}"
            x, y, w, h = f["vb"]
            # one canvas for everyone: y 140..1070, centred on x = 300 (so height / bottom / the shadow mean the same)
            assert (y, h) == (140, 930) and abs((x + w / 2) - 300) <= 1, f"{f['n']}: viewBox {f['vb']}"
        hs = [f["h"] for f in info]
        assert max(hs) - min(hs) < 2, f"the three are the same height: {hs}"
        assert errs == [], errs
    def test_zoey_and_mira_have_a_head_the_size_of_rumis(self, page):
        # their files resize them to rumi's proportions (scale-only groups: PROPORTIONS in zoey.chibi.js / mira.chibi.js):
        # over the same soles (y ~ 1054) their eyes sit at rumi's height, and the parts the engine moves are still there
        errs = _open(page, "")
        got = page.evaluate("""(cast) => { document.getAnimations().forEach(a => { a.pause(); a.currentTime = 0; });
            return Object.fromEntries(cast.map(n => { const svg = document.querySelector('#stand .chibi-' + n + ' svg.chibi-svg'), inv = svg.getScreenCTM().inverse();
                const y = (el, at) => { const r = el.getBoundingClientRect(); return new DOMPoint(r.left + r.width / 2, r.top + r.height * at).matrixTransform(inv).y; };
                return [n, {eyes: y(svg.querySelector('.chibi-eyes'), 0.5), top: y(svg.querySelector('g'), 0), fit: svg.querySelectorAll('[class*="-fit-"]').length}]; })); }""", CAST)
        for n in MATES:
            assert abs(got[n]["eyes"] - got["rumi"]["eyes"]) < 15, f"{n}'s eye line (canvas y) is rumi's: {got}"
            assert got[n]["fit"] >= 3 and 140 <= got[n]["top"] < 300, f"{n}: resized inside her own file, still on the canvas: {got[n]}"
        assert got["rumi"]["fit"] == 0, "rumi is the measure: drawn as she is"
        assert errs == [], errs


    def test_each_band_mate_is_her_own_drawing_with_her_own_colours(self, page):
        errs = _open(page)
        info = page.evaluate("""() => {
            const C = window.ChibiCharacters, out = {rumi: {svg: ChibiWalker.svgMarkup.length}};
            for (const n of ['zoey', 'mira']) {
                const st = document.getElementById('chibi-walker-css-' + n);
                const sels = st ? [...st.sheet.cssRules].filter(r => r.selectorText).flatMap(r => r.selectorText.split(',').map(s => s.trim())) : [];
                out[n] = {svg: C[n].svg.length, same: C[n].svg === ChibiWalker.svgMarkup, hearts: C[n].hearts, zap: C[n].zap, css: !!st,
                          stray: sels.filter(s => !s.startsWith('.chibi-' + n)), raster: /<image|data:image|<filter/i.test(C[n].svg)};
            }
            return out;
        }""")
        for n in MATES:
            f = info[n]
            assert f["svg"] > 8000 and not f["same"], f"{n}: her own art"
            assert not f["raster"], f"{n}: vector only (no raster image, no filter)"
            assert f["css"] and f["stray"] == [], f"{n}: every rule of her css starts with .chibi-{n}: {f['stray'][:4]}"
            assert f["hearts"] and f["hearts"]["color"].lower() != "#e6394e" and f["zap"] and f["zap"][0].lower() != "#96c8ff", f"{n}: her own heart and lightning colours"
        assert info["zoey"]["zap"] != info["mira"]["zap"] and info["zoey"]["hearts"]["color"] != info["mira"]["hearts"]["color"]
        assert errs == [], errs

    def test_rumi_is_still_who_comes_when_nobody_is_named(self, page):
        errs = _open(page)
        info = page.evaluate("""() => {
            const h = ChibiWalker.walk(_trio.layer, {duration: 4000});
            const mine = document.createElement('div'); mine.innerHTML = ChibiWalker.svgMarkup;      // rumi's markup, as the browser writes it back
            const svg = h.element.querySelector('svg.chibi-svg');
            return {who: h.character, cls: h.element.className, art: svg.querySelectorAll('*').length, rumi: mine.querySelectorAll('svg *').length,
                    vb: svg.getAttribute('viewBox'), vb0: mine.querySelector('svg').getAttribute('viewBox')};
        }""")
        assert info["who"] == "rumi" and "chibi-rumi" in info["cls"]
        assert info["art"] == info["rumi"] > 100 and info["vb"] == info["vb0"], f"the default walker carries rumi's own art: {info}"
        assert errs == [], errs


class TestWalking:
    @pytest.mark.parametrize("who", CAST)
    def test_she_crosses_the_stage_and_leaves(self, page, who):
        errs = _open(page)
        page.evaluate("(who) => { window._h = _trio.walk(who, {duration: 1400, direction: 'ltr'}); }", who)
        a = page.evaluate("({who: _h.character, x: _h.element.getBoundingClientRect().left, flip: _h.element.classList.contains('chibi-flip'), shadow: !!_h.element.querySelector('.chibi-shadow')})")
        page.wait_for_timeout(500)
        b = page.evaluate("_h.element.getBoundingClientRect().left")
        assert a["who"] == who and a["shadow"] and not a["flip"]
        assert b > a["x"] + 150, f"{who} moves to the right: {a['x']:.0f} -> {b:.0f}"
        page.wait_for_function("_trio.walkers().length === 0", timeout=6_000)
        # and back the other way she faces the way she walks
        page.evaluate("(who) => { window._h = _trio.walk(who, {duration: 1400, direction: 'rtl'}); }", who)
        c = page.evaluate("({flip: _h.element.classList.contains('chibi-flip'), x: _h.element.getBoundingClientRect().left})")
        page.wait_for_timeout(400)
        d = page.evaluate("_h.element.getBoundingClientRect().left")
        assert c["flip"] and d < c["x"] - 100, f"{who} walks back to the left, mirrored"
        assert errs == [], errs

    @pytest.mark.parametrize("who", CAST)
    def test_her_limbs_swing_and_she_blinks(self, page, who):
        errs = _open(page)
        page.evaluate("(who) => { window._h = _trio.walk(who, {duration: 20000}); }", who)
        info = page.evaluate("""() => {
            const svg = _h.element.querySelector('svg.chibi-svg'), out = {};
            for (const c of ['.arm-l', '.arm-r', '.leg-l', '.leg-r', '.chibi-eyes']) {
                // the group itself, or (the blink only: one lid at a time is fine) something inside it
                const g = svg.querySelector(c), all = c === '.chibi-eyes' ? [g, ...g.querySelectorAll('*')] : [g];
                const el = all.find(e => getComputedStyle(e).animationName !== 'none') || g, cs = getComputedStyle(el);
                out[c] = {anim: cs.animationName, dur: parseFloat(cs.animationDuration), box: cs.transformBox};
            }
            return out;
        }""")
        for c in (".leg-l", ".leg-r", ".chibi-eyes"):
            assert info[c]["anim"] != "none" and info[c]["dur"] > 0, f"{who} {c} is animated: {info[c]}"
        assert any(info[c]["anim"] != "none" for c in (".arm-l", ".arm-r")), f"{who}: at least one arm swings"
        # the two legs step against each other
        m = page.evaluate("""() => { const svg = _h.element.querySelector('svg.chibi-svg');
            return ['.leg-l', '.leg-r'].map(c => getComputedStyle(svg.querySelector(c)).transform); }""")
        page.wait_for_timeout(450)
        m2 = page.evaluate("""() => { const svg = _h.element.querySelector('svg.chibi-svg');
            return ['.leg-l', '.leg-r'].map(c => getComputedStyle(svg.querySelector(c)).transform); }""")
        assert m != m2, f"{who}: the legs move"
        assert errs == [], errs

    @pytest.mark.parametrize("who", CAST)
    def test_fly_mode_turns_her_head_first_with_ripples(self, page, who):
        errs = _open(page)
        info = page.evaluate("""(who) => {
            const h = _trio.walk(who, {mode: 'fly', duration: 6000, bottom: '30%'}), el = h.element, svg = el.querySelector('svg.chibi-svg');
            const r = el.querySelector('.chibi-act').getBoundingClientRect();
            return {who: h.character, fly: el.classList.contains('chibi-fly'), up: el.querySelector('.chibi-act').classList.contains('chibi-arm-up'),
                    shadow: getComputedStyle(el.querySelector('.chibi-shadow')).display, water: getComputedStyle(svg.querySelector('.chibi-water')).display,
                    wide: r.width > r.height, legs: getComputedStyle(svg.querySelector('.leg-l')).animationName};
        }""", who)
        assert info["who"] == who and info["fly"] and info["up"]
        assert info["shadow"] == "none" and info["water"] != "none" and info["legs"] == "none"
        assert info["wide"], f"{who} lies along her way (rotated 90 degrees)"
        assert errs == [], errs

    def test_a_list_lets_a_different_one_come_each_crossing(self, page):
        errs = _open(page)
        seen = page.evaluate("""async () => {
            const seen = [];
            for (let i = 0; i < 24; i++) { const h = ChibiWalker.walk(_trio.layer, {character: ['rumi', 'zoey', 'mira'], duration: 5000}); seen.push(h.character); h.stop(); }
            return seen;
        }""")
        assert set(seen) == set(CAST), f"all three turn up over 24 crossings: {sorted(set(seen))}"
        p = page.evaluate("""() => { window._p = _trio.patrol({character: ['zoey', 'mira'], duration: 700, gapMin: 60, gapMax: 120}); window._seen = [];
            window._iv = setInterval(() => { for (const n of _trio.walkers()) if (_seen[_seen.length - 1] !== n) _seen.push(n); }, 40); return true; }""")
        page.wait_for_function("_seen.length >= 3 || (_seen.includes('zoey') && _seen.includes('mira'))", timeout=15_000)
        got = page.evaluate("clearInterval(_iv), _trio.stop(), _seen")
        assert p and set(got) <= {"zoey", "mira"} and "rumi" not in got, got
        assert page.evaluate("_trio.walkers().length") == 0, "stop() clears the stage"
        assert errs == [], errs


class TestActions:
    @pytest.mark.parametrize("who", CAST)
    def test_hearts_and_lightning_in_her_colours(self, page, who):
        errs = _open(page)
        info = page.evaluate("""(who) => {
            const h = _trio.walk(who, {duration: 20000}), def = who === 'rumi' ? {hearts: {color: '#e6394e'}, zap: ['#96c8ff', '#f7fbff']} : window.ChibiCharacters[who];
            const n1 = ChibiWalker.trigger('hearts', who), n2 = ChibiWalker.trigger('zap', who), svg = h.element.querySelector('svg.chibi-svg');
            const hearts = [...svg.children].filter(e => e.tagName === 'path' && e.getAttribute('fill') === def.hearts.color).length;
            const bolts = [...h.element.querySelectorAll('.chibi-zap path')].map(p => p.getAttribute('stroke'));
            return {n1, n2, hearts, glow: bolts.includes(def.zap[0]), core: bolts.includes(def.zap[1])};
        }""", who)
        assert info["n1"] == 2 and info["n2"] == 2, "the action reaches her two figures (the one standing in the row and the walker), nobody else"
        assert 3 <= info["hearts"] <= 4 and info["glow"] and info["core"], info
        page.wait_for_function("document.querySelectorAll('.chibi-zap').length === 0", timeout=4_000)
        assert errs == [], errs

    @pytest.mark.parametrize("who", CAST)
    def test_a_click_pops_hearts_and_does_not_reach_the_scene(self, page, who):
        errs = _open(page, "")
        page.evaluate("window._through = 0; document.getElementById('stage').addEventListener('click', () => _through++)")
        box = page.evaluate("(who) => { const r = document.querySelector('#stand .chibi-' + who).getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height * 0.55}; }", who)
        count = "(who) => document.querySelector('#stand .chibi-' + who + ' svg.chibi-svg').children.length"
        before = page.evaluate(count, who)
        page.mouse.click(box["x"], box["y"])
        assert page.evaluate("_through") == 0, "the click stops at her"
        assert page.evaluate(count, who) - before >= 3, f"hearts rise over {who}"
        # an empty spot of the stage still gets its click
        page.mouse.click(20, 700)
        assert page.evaluate("_through") == 1
        assert errs == [], errs

    @pytest.mark.parametrize("who", CAST)
    def test_she_jumps_and_after_flying_off_a_standing_one_is_back(self, page, who):
        errs = _open(page, "")
        el = f"document.querySelector('#stand .chibi-{who}')"
        y0 = page.evaluate(f"{el}.querySelector('.chibi-act').getBoundingClientRect().top")
        assert page.evaluate("(who) => ChibiWalker.trigger('jump', who)", who) >= 1
        page.wait_for_timeout(230)
        y1 = page.evaluate(f"{el}.querySelector('.chibi-act').getBoundingClientRect().top")
        assert y1 < y0 - 8, f"{who} is in the air: {y0:.0f} -> {y1:.0f}"
        page.wait_for_function(f"!{el}._busy", timeout=4_000)
        page.evaluate("(who) => ChibiWalker.trigger('flyout', who)", who)
        assert page.evaluate(f"{el}._busy && {el}.querySelector('.chibi-act').classList.contains('chibi-arm-up')")
        page.wait_for_function(f"!{el}._busy && !{el}.querySelector('.chibi-act').classList.contains('chibi-arm-up')", timeout=6_000)
        y2 = page.evaluate(f"{el}.querySelector('.chibi-act').getBoundingClientRect().top")
        assert abs(y2 - y0) < 3, f"{who} stands where she stood: {y0:.0f} / {y2:.0f}"
        assert errs == [], errs


class TestLoading:
    def test_the_engine_fetches_a_band_mate_by_itself(self, page):
        errs = _open(page, "?bare&nopreload")
        first = page.evaluate("""() => { const h = ChibiWalker.walk(_trio.layer, {character: 'mira', duration: 5000});
            return {ready: ChibiWalker.characters(), who: h.character, tag: !!document.querySelector('script[data-chibi-char="mira"]')}; }""")
        assert first["ready"] == ["rumi"], "only rumi is built in"
        assert first["who"] == "rumi" and first["tag"], "until mira's file lands rumi walks, and the file is on its way"
        page.wait_for_function("ChibiWalker.characters().includes('mira')", timeout=TIMEOUT)
        assert page.evaluate("ChibiWalker.walk(_trio.layer, {character: 'mira', duration: 5000}).character") == "mira"
        assert page.evaluate("document.querySelectorAll('script[data-chibi-char=\"mira\"]').length") == 1, "fetched once"
        ok = page.evaluate("new Promise(res => ChibiWalker.load(['zoey', 'mira'], res))")
        assert ok is True and sorted(page.evaluate("ChibiWalker.characters()")) == sorted(CAST)
        assert errs == [], errs

    def test_an_unknown_name_falls_back_to_rumi(self, page):
        _open(page)                                         # (the missing file logs a load error: expected here)
        got = page.evaluate("""async () => {
            const ok = await new Promise(res => ChibiWalker.load('nobody', res));
            return {ok, who: ChibiWalker.walk(_trio.layer, {character: 'nobody', duration: 4000}).character};
        }""")
        assert got == {"ok": False, "who": "rumi"}

    def test_the_scenes_that_have_rumi_load_the_engine_from_this_folder(self):
        bg = KPOP.parent.parent
        users = [p for p in bg.glob("*/*.bg.js") if "chibi-walker.js" in p.read_text(encoding="utf-8")]
        assert len(users) >= 3, [p.name for p in users]
        for p in users:
            js = p.read_text(encoding="utf-8")
            assert "'../characters/kpop/chibi-walker.js'" in js, f"{p.name}: loads the walker from characters/kpop/"
        for f in ("chibi-walker.js", "zoey.chibi.js", "mira.chibi.js", "trio.html", "README.md", "reference/zoey.jpg", "reference/mira.jpg"):
            assert (KPOP / f).is_file(), f"characters/kpop/{f} is missing"


# where line_up() samples the walkers: [name, centre x, bottom y] of each one on the stage now
LINE = """() => [..._trio.layer.querySelectorAll('.chibi-walker')].map(w => { const r = w.getBoundingClientRect();
    return [w.dataset.chibi, r.left + r.width / 2, r.bottom, r.width, r.height]; }).filter(a => a[1] > -5000)"""


class TestTogether:
    """ChibiWalker.group / patrol({together}): the whole band in one crossing, in a line."""

    @pytest.mark.parametrize("direction", ["ltr", "rtl"])
    def test_the_three_walk_in_a_line_and_keep_their_gaps(self, page, direction):
        errs = _open(page)
        page.evaluate("""(d) => { window._done = 0;
            window._g = ChibiWalker.group(_trio.layer, {height: '19vh', bottom: '5.5vh', duration: 6000, direction: d, onDone: () => _done++}); }""", direction)
        assert page.evaluate("_g.walkers.length") == 3, "all three are on the stage at once (the two behind wait out of sight)"
        page.wait_for_timeout(2600)
        a = page.evaluate(LINE)
        page.wait_for_timeout(900)
        b = page.evaluate(LINE)
        assert sorted(x[0] for x in a) == sorted(CAST), a
        for line in (a, b):
            xs = sorted(line, key=lambda x: x[1])
            for p, q in zip(xs, xs[1:]):
                gap = q[1] - p[1]
                assert gap > (p[3] + q[3]) / 2, f"{p[0]} and {q[0]} do not run into each other: centres {gap:.0f} px apart"
                assert gap < (p[3] + q[3]) / 2 * 1.5, f"{p[0]} and {q[0]} stay together: centres {gap:.0f} px apart"
            assert max(x[2] for x in line) - min(x[2] for x in line) < 10, "walking, they share one ground line (each bobs 8 px in her own step)"
        # one speed: the gaps hold
        ga = sorted(x[1] for x in a); gb = sorted(x[1] for x in b)
        assert all(abs((ga[i + 1] - ga[i]) - (gb[i + 1] - gb[i])) < 6 for i in range(2)), (a, b)
        moved = [bb[1] - aa[1] for aa in sorted(a) for bb in sorted(b) if aa[0] == bb[0]]
        assert all((m > 60) if direction == "ltr" else (m < -60) for m in moved), moved
        page.wait_for_function("_done === 1 && _trio.walkers().length === 0", timeout=12_000)
        assert errs == [], errs

    def test_flying_they_swim_past_in_a_v(self, page):
        errs = _open(page)
        page.evaluate("window._g = ChibiWalker.group(_trio.layer, {mode: 'fly', height: '30vh', bottom: '40%', duration: 3000})")
        page.wait_for_timeout(1700)
        line = page.evaluate(LINE)
        assert sorted(x[0] for x in line) == sorted(CAST), line
        assert page.evaluate("[..._trio.layer.querySelectorAll('.chibi-walker')].every(w => w.classList.contains('chibi-fly'))")
        lead, *rest = sorted(line, key=lambda x: -x[1])
        ys = sorted(round(x[2]) for x in line)
        assert ys[0] < round(lead[2]) < ys[2], f"the leader swims in the middle, one above her path and one below: {line}"
        xs = sorted(x[1] for x in line)
        assert all(xs[i + 1] - xs[i] > lead[4] for i in range(2)), f"head to toe, not on top of each other: {line}"
        assert errs == [], errs

    def test_a_patrol_together_brings_all_three_every_crossing(self, page):
        errs = _open(page)
        page.evaluate("""() => { window._cross = []; let cur = new Set();     // who was on the stage during each crossing
            window._p = ChibiWalker.patrol(_trio.layer, {character: ['rumi', 'zoey', 'mira'], together: true, duration: 1200, gapMin: 150, gapMax: 200, height: '15vh',
                                                         onDone: () => { _cross.push([...cur].sort().join(',')); cur = new Set(); } });
            window._iv = setInterval(() => _trio.layer.querySelectorAll('.chibi-walker').forEach(w => cur.add(w.dataset.chibi)), 30); }""")
        page.wait_for_function("_cross.length >= 3", timeout=20_000)
        got = page.evaluate("clearInterval(_iv), _p.stop(), _cross")
        assert all(c == "mira,rumi,zoey" for c in got[:3]), f"every crossing is the three of them: {got}"
        assert page.evaluate("_trio.walkers().length") == 0, "stop() clears the stage"
        assert errs == [], errs

    def test_a_tap_on_one_of_the_band_sends_only_her_off(self, page):
        errs = _open(page)
        page.evaluate("window._g = ChibiWalker.group(_trio.layer, {height: '30vh', duration: 9000})")
        page.wait_for_timeout(4200)
        line = page.evaluate(LINE)
        assert len(line) == 3, line
        who = line[1][0]
        page.evaluate("(w) => ChibiWalker.trigger('flyout', w)", who)
        page.wait_for_function("(w) => ![..._trio.layer.querySelectorAll('.chibi-walker')].some(e => e.dataset.chibi === w)", arg=who, timeout=5_000)
        assert len(page.evaluate(LINE)) == 2, "the other two walk on"
        assert errs == [], errs


# the scenes rumi used to stroll (or swim) through alone, and the autumn grove: now the three come together
SCENES = [("girls", "_uni4"), ("savanna", "_sav2"), ("dinosaurs", "_dino4"), ("reef", "_reef4"), ("autumn", "_aut")]


class TestInTheScenes:
    @pytest.mark.parametrize("theme,hook", SCENES, ids=[s[0] for s in SCENES])
    def test_the_trio_comes_through_the_scene(self, page, theme, hook):
        errs = _watch(page)
        page.evaluate("(t) => pickTheme(t)", theme)
        page.wait_for_function("(h) => !!window[h] && !!window.ChibiWalker && typeof window[h].trio === 'function'", arg=hook, timeout=TIMEOUT)
        page.evaluate("""(h) => { window._seen = []; window[h].trio();
            window._iv = setInterval(() => document.querySelectorAll('.chibi-walker').forEach(w => {
                if (w.getBoundingClientRect().left > -5000 && !_seen.includes(w.dataset.chibi)) _seen.push(w.dataset.chibi); }), 40); }""", hook)
        page.wait_for_function("_seen.length === 3", timeout=15_000)
        on = page.evaluate("[...document.querySelectorAll('.chibi-walker')].map(w => w.dataset.chibi).sort()")
        assert on == sorted(CAST), f"the three of them, together: {on}"
        if theme == "reef":
            assert page.evaluate("[...document.querySelectorAll('.chibi-walker')].every(w => w.classList.contains('chibi-fly'))"), "in the reef they swim"
        assert errs == [], errs

    def test_every_scene_that_loads_the_walker_sends_all_three(self):
        bg = KPOP.parent.parent
        for p in bg.glob("*/*.bg.js"):
            js = p.read_text(encoding="utf-8")
            if "chibi-walker.js" in js:
                assert "character: ['rumi', 'zoey', 'mira'], together: true" in js, f"{p.name}: the trio, together"
