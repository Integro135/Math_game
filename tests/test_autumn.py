"""The AUTUMN background (backgrounds/autumn/autumn.bg.js, the 🍂 theme): a golden grove
with falling leaves, sea squills, snails on the ground and up the trunks, a
family of rabbits, a hedgehog, storks and the first rain. The scene tests run on the standalone
autumn.html harness (window._aut hooks); the last class opens the real game."""
from pathlib import Path
import pytest
from helpers import GAME_URL, TIMEOUT

AUT = (Path(__file__).resolve().parent.parent / "backgrounds" / "autumn" / "autumn.html").as_uri()


def _free_snail(page):
    """A grown ground snail no rabbit is standing in front of (a rabbit takes
    the tap when it is nearer the viewer)."""
    return page.evaluate("""() => {
        const b = _aut.bunnies(), s = _aut.snails();
        for (let i = 0; i < s.length; i++){
            if (s[i].kind !== 'ground' || s[i].baby) continue;
            const p = _aut.snailXY(i);
            if (b.every(q => Math.abs(q.x - p.x) > q.w + 30)) return i;
        }
        return 0;
    }""")


def _open(page):
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(AUT)
    page.wait_for_function("!!window._aut && _aut.trees().length > 0", timeout=TIMEOUT)
    # the harness button bar sits over the foreground path — out of the way of
    # the real taps below (the scene filters clicks on buttons, like the game UI)
    page.evaluate("document.getElementById('bar').style.display = 'none'")
    return errs


class TestGrove:
    def test_trees_stand_on_both_sides_and_the_middle_stays_clear(self, page):
        _open(page)
        lay = page.evaluate("_aut.layout()")
        trees = page.evaluate("_aut.trees()")
        DW = lay["DW"]
        assert not lay["narrow"] and len(trees) == 6
        assert sum(1 for T in trees if T["x"] < DW * 0.45) == 3
        assert sum(1 for T in trees if T["x"] > DW * 0.55) == 3
        # every crown is baked from several leaf lobes and has a top above its trunk
        assert all(T["lobes"] >= 6 and T["top"] < T["base"] - T["h"] * 0.5 for T in trees)
        # the fence is on the right, the sea squills stand by the trees
        assert lay["fence"] > DW * 0.6
        assert len(lay["squills"]) == 7

    def test_leaves_fall_and_land_on_the_carpet(self, page):
        errs = _open(page)
        page.wait_for_function("_aut.leaves().released > 0", timeout=10_000)
        page.wait_for_function("_aut.leaves().landed > 0", timeout=30_000)
        lv = page.evaluate("_aut.leaves()")
        assert 0 <= lv["falling"] <= lv["max"]
        assert errs == []

    def test_tapping_a_tree_shakes_a_burst_of_leaves_loose(self, page):
        _open(page)
        before = page.evaluate("_aut.leaves().released")
        i = page.evaluate("_aut.trees().findIndex(T => !T.bare)")     # a leafy one
        xy = page.evaluate(f"_aut.treeXY({i})")
        page.mouse.click(xy["x"], xy["y"])
        page.wait_for_function(f"_aut.leaves().released >= {before} + 15", timeout=3_000)
        assert page.evaluate("_aut.taps().tree") == 1
        k = page.evaluate("_aut.kicks()")
        assert sum(1 for v in k["trees"] if v > 0.3) == 1, f"only the tapped tree shakes: {k}"
        assert all(v == 0 for v in k["squills"]), "the squills stay still"

    def test_some_trees_stand_bare_and_every_leafy_crown_is_drawn(self, page):
        errs = _open(page)
        trees = page.evaluate("_aut.trees()")
        bare = [T for T in trees if T["bare"]]
        mid = page.evaluate("_aut.layout().DW") / 2
        assert len(bare) == 2, trees
        assert sum(T["x"] < mid for T in bare) == 1, "one bare tree on each side"
        assert all(T["twigs"] > 30 and T["cling"] > 0 for T in bare)
        # every leafy crown lands on the canvas (an untapped tree once drew NaN = nothing)
        page.wait_for_timeout(300)
        cd = page.evaluate("_aut.crownsDrawn()")
        assert cd["lobes"] > 0 and cd["drawn"] == cd["lobes"], cd
        before = cd
        # a bare tree, tapped: its crown grows back, and only that tree moves
        i = page.evaluate("_aut.trees().findIndex(T => T.bare)")
        page.evaluate(f"_aut.gust({i})")                  # the tap's own path (a back tree may sit behind a crown)
        page.wait_for_function(f"!_aut.trees()[{i}].bare", timeout=2_000)
        k = page.evaluate("_aut.kicks()")
        assert sum(1 for v in k["trees"] if v > 0) == 1 and k["trees"][i] > 0.3, k
        page.wait_for_timeout(2_200)                       # the crown has swelled in
        cd = page.evaluate("_aut.crownsDrawn()")
        assert cd["drawn"] == cd["lobes"] and cd["lobes"] > before["lobes"], (cd, before)
        assert sum(T["bare"] for T in page.evaluate("_aut.trees()")) == 1
        # it stays leafy when the grove is re-planted for another width
        page.set_viewport_size({"width": 1100, "height": 800})
        page.wait_for_function("_aut.layout().DW !== 1440", timeout=5_000)
        assert sum(T["bare"] for T in page.evaluate("_aut.trees()")) == 1
        assert errs == []

    def test_the_day_cycle_and_the_rain(self, page):
        _open(page)
        page.evaluate("_aut.setSpeed(0)")
        looks = {}
        # the look is re-derived on the next rendered frame (a repaint of every still layer)
        for name, tod, ready in [("dawn", 0.04, "mist > 0.5"), ("noon", 0.36, "daylight > 0.95"),
                                 ("golden", 0.55, "warm > 0.7"), ("night", 0.9, "daylight < 0.2")]:
            page.evaluate(f"_aut.setTod({tod})")
            page.wait_for_function(f"_aut.phase() === '{name}' && _aut.look().{ready}", timeout=5_000)
            looks[name] = page.evaluate("_aut.look()")
        assert looks["night"]["stars"] > 0.9 and looks["night"]["moon"] > 0.9
        assert looks["noon"]["stars"] == 0 and looks["golden"]["sunA"] > 0.9
        # a shower: the sky greys, drops fall, the puddles fill; then a rainbow
        page.evaluate("_aut.setTod(0.36); _aut.rain(6)")
        page.wait_for_function("_aut.rainState().k > 0.6 && _aut.rainState().drops > 50", timeout=15_000)
        assert page.evaluate("_aut.look().daylight") < looks["noon"]["daylight"]
        page.wait_for_function("_aut.rainState().phase === 'fade'", timeout=20_000)
        page.wait_for_function("_aut.rainState().rainbow > 0.5", timeout=12_000)
        assert page.evaluate("_aut.rainState().wet") > 0.3


class TestCreatures:
    def test_snails_crawl_on_the_ground_and_up_the_trunks(self, page):
        _open(page)
        sn = page.evaluate("_aut.snails()")
        kinds = [s["kind"] for s in sn]
        assert kinds.count("ground") == 5 and kinds.count("tree") == 2      # four grown ones and a little one, two climbers
        # the shells come in six colourways, and the ground ones do not all wear the same
        assert page.evaluate("_aut.shells()") == 6
        assert len({s["shell"] for s in sn if s["kind"] == "ground"}) >= 3
        # a little one keeps close behind its mother (the second snail), in her colours
        babies = [s for s in sn if s["baby"]]
        assert len(babies) == 1 and babies[0]["s"] < sn[1]["s"] * 0.6 and babies[0]["shell"] == sn[1]["shell"]
        assert abs(babies[0]["x"] - sn[1]["x"]) < 60 and abs(babies[0]["y"] - sn[1]["y"]) < 6
        # a ladybird rides the first one's shell
        assert sn[0]["bug"] == 0 and all(s["bug"] is None for s in sn[1:])
        assert all(s["eyes"] == [1, 1] for s in sn), "both eye stalks are out"
        page.wait_for_timeout(1500)
        sn2 = page.evaluate("_aut.snails()")
        moved = sum(1 for a, b in zip(sn, sn2) if (a["x"], a["y"]) != (b["x"], b["y"]))
        assert moved >= 3, "snails crawl (some may be pausing)"
        assert all(s["trail"] > 0 for s in sn2), "every snail leaves a slime trail"

    def test_tapping_a_snail_tucks_it_into_its_shell(self, page):
        _open(page)
        page.wait_for_function("_aut.bunnies().length === 4", timeout=TIMEOUT)
        i = _free_snail(page)
        xy = page.evaluate(f"_aut.snailXY({i})")
        page.mouse.click(xy["x"], xy["y"])
        page.wait_for_function("_aut.taps().snail === 1", timeout=2_000)
        # the eyes go in, then the head — and while it is still shut, ONE eye peeks out of the shell
        page.wait_for_function(f"_aut.snails()[{i}].hide > 0.9 && _aut.snails()[{i}].eyes.every(e => e < 0.05)", timeout=2_000)
        page.wait_for_function(f"_aut.snails()[{i}].hide > 0.9 && _aut.snails()[{i}].eyes[0] < 0.05 && _aut.snails()[{i}].eyes[1] > 0.4", timeout=4_000)
        page.wait_for_function(f"_aut.snails()[{i}].hide < 0.2 && _aut.snails()[{i}].eyes.every(e => e > 0.9)", timeout=8_000)   # ...and out it comes again

    def test_the_little_snail_follows_its_mother_in_and_the_ladybird_flies_off(self, page):
        _open(page)
        page.evaluate("_aut.snailTap(1)")                       # the mother
        page.wait_for_function("_aut.snails()[1].hide > 0.9", timeout=2_000)
        page.wait_for_function("_aut.snails().find(s => s.baby).hide > 0.9", timeout=2_000)
        page.wait_for_function("_aut.snails().find(s => s.baby).hide < 0.2", timeout=8_000)
        page.evaluate("_aut.snailTap(0)")                       # the one with the ladybird
        page.wait_for_function("_aut.snails()[0].bug > 0.8", timeout=3_000)
        page.wait_for_function("_aut.snails()[0].bug < 0.3", timeout=14_000)     # it comes back in a while

    def test_the_hedgehog_crosses_and_curls_up_when_tapped(self, page):
        _open(page)
        page.wait_for_function("_aut.bunnies().length === 4", timeout=TIMEOUT)
        # it shares the foreground band with the rabbits, and whoever stands nearest
        # the viewer takes a tap — so it sets out where the way ahead is clear of them
        frac = page.evaluate("""() => {
            const b = _aut.bunnies().map(q => q.dx), DW = _aut.layout().DW; let best = 0.5, gap = -1;
            for (let f = 0.12; f <= 0.8; f += 0.04){ const g = Math.min(...b.map(v => Math.abs(v - (DW * f + 60)))); if (g > gap){ gap = g; best = f; } }
            return best;
        }""")
        page.evaluate(f"_aut.hogStart({frac})")
        page.wait_for_timeout(300)
        h0 = page.evaluate("_aut.hog()")
        assert h0["on"] and h0["curl"] == 0
        page.wait_for_timeout(800)
        assert page.evaluate("_aut.hog().x") != h0["x"], "it trundles along"
        # (a rabbit may still hop across in front of it: aim again if one got in the way)
        for _ in range(8):
            xy = page.evaluate("_aut.hogXY()")
            page.mouse.click(xy["x"], xy["y"])
            if page.evaluate("_aut.taps().hog") >= 1:
                break
            page.wait_for_timeout(500)
        page.wait_for_function("_aut.taps().hog === 1 && _aut.hog().curl > 0.9", timeout=2_000)
        page.wait_for_function("_aut.hog().curl < 0.2", timeout=8_000)

    def test_bees_visit_the_squills_by_day_and_a_tap_sends_petals(self, page):
        _open(page)
        page.evaluate("_aut.setTod(0.36); _aut.setSpeed(0)")
        page.wait_for_function("_aut.bees().every(b => b.away < 0.5 && b.x > 0)", timeout=5_000)
        sq = page.evaluate("_aut.squills()")
        assert all(s["flowers"] > 10 for s in sq)
        xy = page.evaluate("_aut.squillXY(3)")
        page.mouse.click(xy["x"], xy["y"])
        page.wait_for_function("_aut.taps().squill === 1", timeout=2_000)
        k = page.evaluate("_aut.kicks()")
        assert k["squills"][3] > 0.3 and all(v == 0 for i, v in enumerate(k["squills"]) if i != 3), f"only that squill sways: {k}"
        assert all(v == 0 for v in k["trees"]), "the trees stay still"
        page.evaluate("_aut.setTod(0.9)")
        page.wait_for_function("_aut.bees().every(b => b.away > 0.9)", timeout=5_000)

    def test_a_doe_her_two_kits_and_a_loner_live_in_the_front_of_the_clearing(self, page):
        errs = _open(page)
        page.evaluate("_aut.setTod(0.36); _aut.setSpeed(0)")
        page.wait_for_function("_aut.bunnies().length === 4", timeout=TIMEOUT)
        b0 = page.evaluate("_aut.bunnies()")
        assert [b["role"] for b in b0] == ["doe", "kit", "kit", "loner"]
        assert [b["coat"] for b in b0][:3] == ["hazel", "russet", "fawn"] and b0[3]["coat"] in ("cocoa", "ash")
        assert b0[0]["s"] > b0[3]["s"] > b0[1]["s"] > b0[2]["s"], "the doe is the biggest, the kits the smallest"
        H = page.evaluate("innerHeight")
        assert all(H * 0.93 < b["y"] < H * 1.0 for b in b0), "they keep to the foreground band"
        # bigger than any snail
        sn = page.evaluate("_aut.snails()")
        assert min(b["s"] * 76 for b in b0) > max(s["s"] * 50 for s in sn)
        # they hop about on their own
        page.evaluate("window.__bx = _aut.bunnies().map(b => b.dx)")
        page.wait_for_function("_aut.bunnies().some((b, i) => Math.abs(b.dx - __bx[i]) > 30)", timeout=12_000)
        # the kits scurry to stay behind their mother: send her four hops along and they follow
        page.wait_for_function("!_aut.bunnies()[0].act && _aut.bunnies()[0].hops === 0", timeout=10_000)
        d = page.evaluate("(() => { const b = _aut.bunnies()[0], d = b.dx < _aut.layout().DW / 2 ? 1 : -1; _aut.bunnyHop(0, 4, d); return d; })()")
        page.wait_for_function("_aut.bunnies()[0].hops === 0 && _aut.bunnies()[0].hop === 0", timeout=8_000)
        page.wait_for_function(f"(() => {{ const b = _aut.bunnies(), m = b[0]; return b.slice(1, 3).every(k => (m.dx - k.dx) * {d} > 20 && Math.abs(m.dx - k.dx) < 260); }})()", timeout=12_000)
        # the signature: up on the hind legs for a look about, then a binky
        page.wait_for_function("!_aut.bunnies()[3].act", timeout=8_000)
        page.evaluate("_aut.bunnyAct(3, 'pose')")
        page.wait_for_function("_aut.bunnies()[3].act === 'pose' && _aut.bunnies()[3].pose > 0.3", timeout=3_000)
        page.wait_for_function("_aut.bunnies()[3].act === null && _aut.bunnies()[3].pose === 0", timeout=6_000)
        assert errs == []

    def test_a_tapped_rabbit_leaps_in_a_puff_of_leaves_and_the_others_look_up(self, page):
        errs = _open(page)
        page.evaluate("_aut.setTod(0.36); _aut.setSpeed(0)")
        page.wait_for_function("_aut.bunnies().length === 4", timeout=TIMEOUT)
        page.wait_for_function("_aut.bunnies()[0].hops === 0 && !_aut.bunnies()[0].act", timeout=10_000)
        falling = page.evaluate("_aut.leaves().falling")
        for _ in range(4):                       # she may hop off between the aim and the tap
            xy = page.evaluate("_aut.bunnyXY(0)")
            page.mouse.click(xy["x"], xy["y"])
            if page.evaluate("_aut.taps().bunny") > 0: break
            page.wait_for_timeout(400)
        page.wait_for_function("_aut.taps().bunny >= 1", timeout=2_000)
        b = page.evaluate("_aut.bunnies()")
        assert "binky" in [q["act"] for q in b], "the tapped one leaps"
        assert page.evaluate("_aut.leaves().falling") >= falling + 5, "leaves fly up from the carpet"
        assert sum(1 for q in b if q["act"] == "pose") >= 1, "the others stand up to look"
        page.wait_for_function("_aut.bunnies().every(q => q.act === null)", timeout=8_000)
        assert errs == []

    def test_the_rabbits_take_the_light_of_the_hour_and_sleep_in_a_huddle_at_night(self, page):
        errs = _open(page)
        page.evaluate("_aut.setTod(0.36); _aut.setSpeed(0)")
        page.wait_for_function("_aut.bunnies().length === 4", timeout=TIMEOUT)
        page.wait_for_timeout(300)
        noon = page.evaluate("_aut.bunnies().map(b => b.fur)")
        assert all(f.startswith("rgb(") for f in noon)
        page.evaluate("_aut.setTod(0.9)")
        page.wait_for_function("_aut.bunnies().every(b => b.doze > 0.9)", timeout=25_000)
        night = page.evaluate("_aut.bunnies()")
        assert all(a["fur"] != n for a, n in zip(night, noon)), "moonlit coats"
        assert all(abs(k["dx"] - night[0]["dx"]) < 160 for k in night[1:3]), "the kits sleep beside their mother"
        assert all(b["hops"] == 0 and b["nibble"] < 0.1 for b in night)
        # a tap wakes it — a leap, and then back to sleep in a while
        xy = page.evaluate("_aut.bunnyXY(3)")
        page.mouse.click(xy["x"], xy["y"])
        page.wait_for_function("_aut.taps().bunny === 1 && _aut.bunnies()[3].doze < 0.3 && _aut.bunnies()[3].act === 'binky'", timeout=2_000)
        # morning: everyone is up again
        page.evaluate("_aut.setTod(0.2)")
        page.wait_for_function("_aut.bunnies().every(b => b.doze < 0.1)", timeout=6_000)
        assert errs == []

    def test_storks_cross_the_sky_and_a_mushroom_pops_on_the_ground(self, page):
        _open(page)
        xy = page.evaluate("_aut.skyXY()")
        page.mouse.click(xy["x"], xy["y"])
        page.wait_for_function("_aut.taps().sky === 1 && _aut.storks().length === 1", timeout=2_000)
        assert page.evaluate("_aut.storks()[0].birds") >= 7
        n = page.evaluate("_aut.shrooms()")
        g = page.evaluate("_aut.groundXY()")
        page.mouse.click(g["x"], g["y"])
        page.wait_for_function(f"_aut.taps().ground === 1 && _aut.shrooms() === {n} + 1", timeout=2_000)


class TestRepaint:
    """What the repaint of the scene added: the light side of every tree, the owl,
    the shooting star, the dressed ground, the hedgehog's sniff and load."""

    def test_every_tree_is_lit_from_the_side_the_sun_or_moon_is_on(self, page):
        errs = _open(page)
        page.evaluate("_aut.setSpeed(0)")
        bakes = page.evaluate("_aut.prof().bakes")
        assert bakes >= 6, "one atlas per tree to begin with"
        for tod, name, lamp in [(0.55, "golden", "sun"), (0.2, "morning", "sun"), (0.9, "night", "moon")]:
            page.evaluate(f"_aut.setTod({tod})")
            # a jump of the hour re-lights the whole grove at once (no tree left in the old light)
            page.wait_for_function(f"_aut.phase() === '{name}' && _aut.pending() === 0", timeout=5_000)
            info = page.evaluate(f"({{ lamp: _aut.{lamp}(), trees: _aut.trees() }})")
            assert info["lamp"]["up"], info["lamp"]
            for T in info["trees"]:
                assert T["side"] == (1 if info["lamp"]["x"] < T["x"] else -1), (name, info["lamp"], T)
        assert page.evaluate("_aut.prof().bakes") > bakes, "a tree whose light changed sides was painted anew"
        # the golden trees are the white-barked ones
        trees = page.evaluate("_aut.trees()")
        assert any(T["birch"] for T in trees) and all(T["birch"] == (T["pal"] == "gold") for T in trees)
        # the slow drift of the day goes one tree a frame, and the queue drains
        page.evaluate("_aut.setSpeed(20)")
        page.wait_for_timeout(1_500)
        page.evaluate("_aut.setSpeed(0)")
        page.wait_for_function("_aut.pending() === 0", timeout=5_000)
        assert 0.75 <= page.evaluate("_aut.layout().bk") <= 1.25     # the atlas scale, in eighths
        assert errs == []

    def test_the_owl_sleeps_by_day_and_hoots_at_night(self, page):
        errs = _open(page)
        page.evaluate("_aut.setSpeed(0); _aut.setTod(0.36)")
        page.wait_for_function("_aut.owl().on && !_aut.owl().awake && _aut.owl().open < 0.15", timeout=8_000)
        xy = page.evaluate("_aut.owlXY()")
        page.mouse.click(xy["x"], xy["y"])                       # by day a tap makes it peek out
        page.wait_for_function("_aut.owl().open > 0.4", timeout=2_000)
        assert page.evaluate("_aut.taps().owl") == 1 and page.evaluate("_aut.owl().hoots") == 0
        assert page.evaluate("_aut.taps().tree") == 0, "the tap was the owl's, not its tree's"
        page.evaluate("_aut.setTod(0.9)")
        page.wait_for_function("_aut.owl().awake && _aut.owl().open > 0.85", timeout=5_000)
        hoots = page.evaluate("_aut.owl().hoots")
        page.mouse.click(xy["x"], xy["y"])                       # after dark it hoots
        page.wait_for_function(f"_aut.owl().hoots >= {hoots} + 1", timeout=2_000)
        assert errs == []

    def test_a_shooting_star_crosses_only_the_night_sky(self, page):
        errs = _open(page)
        page.evaluate("_aut.setSpeed(0); _aut.setTod(0.9)")
        page.wait_for_function("_aut.look().stars > 0.9", timeout=5_000)
        n = page.evaluate("_aut.shooting().n")
        assert page.evaluate("_aut.shoot()") == n + 1
        assert page.evaluate("_aut.shooting().on")
        page.wait_for_function("!_aut.shooting().on", timeout=3_000)     # under a second, and gone
        page.evaluate("_aut.setTod(0.36)")
        page.wait_for_function("_aut.look().stars === 0", timeout=5_000)
        page.evaluate("_aut.shoot()")
        page.wait_for_function("!_aut.shooting().on", timeout=1_000)     # no stars by day, none shooting
        assert errs == []

    def test_the_ground_is_dressed_and_the_hedgehog_stops_to_sniff(self, page):
        errs = _open(page)
        lay = page.evaluate("_aut.layout()")
        assert lay["pumpkins"] >= 1 and lay["log"] and lay["clouds"] >= 8 and lay["ridges"] == 4, lay
        assert page.evaluate("_aut.leaves().shapes") == 6, "six kinds of leaf fall"
        page.evaluate("_aut.wetAt(1)")
        assert page.evaluate("_aut.rainState().wet") > 0.9
        page.evaluate("_aut.setSpeed(0); _aut.setTod(0.36); _aut.hogStart(0.4)")
        page.wait_for_function("_aut.hog().on && _aut.hog().curl === 0", timeout=2_000)
        assert page.evaluate("_aut.hog().cargo") in (0, 1, 2), "a leaf, an apple or a mushroom on its back"
        page.evaluate("_aut.hogSniff()")
        page.wait_for_function("_aut.hog().sniff > 0.8", timeout=2_000)
        x0 = page.evaluate("_aut.hog().x")
        page.wait_for_timeout(300)
        assert abs(page.evaluate("_aut.hog().x") - x0) <= 2, "it stands still while it sniffs"
        page.wait_for_function("_aut.hog().sniff < 0.1", timeout=5_000)
        x1 = page.evaluate("_aut.hog().x")
        page.wait_for_function(f"_aut.hog().x > {x1} + 3", timeout=3_000)   # and walks on
        # the harness buttons for the new things do what they say
        page.evaluate("_aut.setTod(0.9)")
        page.wait_for_function("_aut.look().stars > 0.9", timeout=5_000)
        hoots, n = page.evaluate("_aut.owl().hoots"), page.evaluate("_aut.shooting().n")
        page.evaluate("document.getElementById('owl').click(); document.getElementById('star').click()")
        assert page.evaluate("_aut.owl().hoots") >= hoots + 1 and page.evaluate("_aut.shooting().n") == n + 1
        page.evaluate("_aut.setTod(0.36); document.getElementById('rainbow').click()")
        page.wait_for_function("_aut.rainState().rainbow > 0.5", timeout=10_000)
        assert errs == []

    def test_a_phone_drops_the_log_but_keeps_the_six_leaves(self, page):
        errs = _open(page)
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_function("_aut.layout().narrow", timeout=5_000)
        lay = page.evaluate("_aut.layout()")
        assert not lay["log"] and lay["ridges"] == 4 and lay["clouds"] >= 8, lay
        assert page.evaluate("_aut.leaves().shapes") == 6
        page.wait_for_function("_aut.pending() === 0", timeout=5_000)
        assert all(T["side"] in (1, -1) for T in page.evaluate("_aut.trees()"))
        assert errs == []


class TestFitAndLifecycle:
    def test_a_phone_gets_the_narrow_grove(self, page):
        page.set_viewport_size({"width": 390, "height": 844})
        errs = _open(page)
        lay = page.evaluate("_aut.layout()")
        assert lay["narrow"] and lay["DW"] < 500
        trees = page.evaluate("_aut.trees()")
        assert len(trees) == 4 and len(lay["squills"]) == 3
        assert all(0 <= T["x"] <= lay["DW"] for T in trees)
        sn = page.evaluate("_aut.snails()")
        assert [s["kind"] for s in sn].count("tree") == 1
        page.wait_for_function("_aut.bunnies().length === 2", timeout=TIMEOUT)
        # back to a wide window: the grove is re-planted
        page.set_viewport_size({"width": 1280, "height": 800})
        page.wait_for_function("!_aut.layout().narrow && _aut.trees().length === 6", timeout=5_000)
        page.wait_for_function("_aut.bunnies().length === 4", timeout=5_000)
        assert errs == []

    def test_restart_leaves_one_canvas_and_no_errors(self, page):
        errs = _open(page)
        page.evaluate("document.getElementById('restart').click()")
        page.wait_for_timeout(600)
        assert page.evaluate("document.querySelectorAll('#stage canvas').length") == 1
        assert page.evaluate("_aut.perf().costEma") < 12
        assert errs == []


class TestInGame:
    def test_the_autumn_theme_dresses_the_game(self, page):
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(GAME_URL)
        page.wait_for_function("typeof pickTheme === 'function'", timeout=TIMEOUT)
        assert page.evaluate("document.querySelectorAll('#theme-menu .tm-item').length") >= 9   # themes keep being added
        page.evaluate("pickTheme('autumn')")
        page.wait_for_function("!!window._aut", timeout=TIMEOUT)
        page.wait_for_function("!!(window.AIDS && AIDS.variants.autumn)", timeout=TIMEOUT)
        info = page.evaluate("""() => ({
            body: document.body.classList.contains('theme-autumn'),
            skin: [...document.querySelectorAll('link[rel=stylesheet]')].some(l => (l.getAttribute('href') || '').endsWith('autumn.skin.css')),
            stage: getComputedStyle(document.getElementById('stars-layer')).display,
            canvases: document.querySelectorAll('#stars-layer canvas').length,
            toggle: document.getElementById('theme-toggle').textContent,
            active: [...document.querySelectorAll('.tm-item.active')].map(b => b.getAttribute('onclick')),
            rider: AIDS.variants.autumn.numberLine.rider,
            stored: localStorage.getItem('gameTheme'),
        })""")
        assert info["body"] and info["skin"] and info["stage"] == "block" and info["canvases"] == 1
        assert info["toggle"] == "🍂" and info["active"] == ["pickTheme('autumn')"] and info["rider"] == "🦔"
        assert info["stored"] == "autumn"
        page.wait_for_function("_aut.bunnies().length === 4", timeout=TIMEOUT)   # the rabbits (the rig loads after the scene)
        # the theme toggle cycles through autumn and on to the next theme (whichever follows it in the list)
        page.evaluate("toggleTheme()")
        page.wait_for_function("!document.body.classList.contains('theme-autumn')", timeout=TIMEOUT)
        assert page.evaluate("window._aut") is None, "the autumn scene cleaned up after itself"
        assert errs == []
