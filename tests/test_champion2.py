import pytest
from helpers import *


# ─────────────────────────────────────────────────────────
# אַלּוּפָה 2 🥇 ('mulc2') — the אַלּוּפָה recipe one step harder:
# every exercise module answers make('mulc2') with harder cards (two-digit
# __+__+__ targets, bigger perimeters, × word problems, un-vowelled word_match…)
# while the deck shape, the reading cadence and the LOGIC puzzles stay exactly
# as in אַלּוּפָה (the user asked not to harden the logic "who gets how many"
# puzzles).
# ─────────────────────────────────────────────────────────

NIKUD = "/[\\u0591-\\u05C7]/"


def _enter(page, m='mulc2'):
    enter_mode(page, m)
    page.wait_for_function(
        "typeof problems!=='undefined' && problems.length>0 && idx<problems.length",
        timeout=TIMEOUT)


def _draws(page, name, mode='mulc2', rounds=25):
    """All cards `name`.make(mode) deals over `rounds` calls, as plain JSON."""
    return page.evaluate(
        """([name,mode,rounds]) => {
            const out=[];
            for(let i=0;i<rounds;i++)
                EXERCISES.types[name].make(mode).forEach(c=>out.push(JSON.parse(JSON.stringify(c))));
            return out;
        }""", [name, mode, rounds])


def _force(page, card):
    """Mount ONE given card in אַלּוּפָה 2."""
    page.evaluate("(c)=>{mode='mulc2';score=0;problems=[c];idx=0;loadProblem();}", card)
    page.wait_for_timeout(250)


class TestChampion2Registration:
    def test_hard_tier_holds_both_champion_games(self, page):
        ids = page.evaluate("DIFFICULTY_GROUPS.find(g=>g.id==='hard').modes.map(m=>m.id)")
        assert ids == ['mulc', 'mulc2'], f"hard tier must be אלופה then אלופה 2, got {ids}"
        assert page.evaluate("!!document.getElementById('lbmulc2')"), "picker button missing"

    def test_scoring_and_prize_defaults(self, page):
        _enter(page)
        assert page.evaluate("mode") == 'mulc2'
        assert page.evaluate("modePts()") == 25, "אלופה 2 is worth 25 points a card"
        assert page.evaluate("DEFAULT_GIFT_GOALS.mulc2") == 800
        assert page.evaluate("DEFAULT_GIFT_COUNTS.mulc2") == 2
        assert "🎁×2" in page.evaluate("document.getElementById('lbmulc2').textContent")

    def test_every_champion_exercise_file_also_loads_for_mulc2(self, page):
        missing = page.evaluate(
            "EXERCISE_INDEX.filter(e=>e.modes.includes('mulc')&&!e.modes.includes('mulc2')).map(e=>e.file||e.name)")
        assert missing == [], f"exercise files not loaded for אלופה 2: {missing}"


class TestChampion2Deck:
    def test_deck_shape_matches_champion(self, page):
        """15 cards, opens on the multiplication card, a reading card at every 4th
        slot, the three every-game maths types present, and two logic cards."""
        _enter(page)
        d = page.evaluate("""() => ({
            n:problems.length, first:problems[0].t===TMK,
            reading:[3,7,11].map(i=>READING_KINDS.some(k=>EXERCISES.types[k].t===problems[i].t)),
            trip:problems.some(p=>p.t===TTS), rng:problems.some(p=>p.t===TRG),
            logic:problems.filter(p=>p.t===EXERCISES.types.logic.t).length,
            same:problems.length===QUEEN_SUPER_COUNT })""")
        assert d["n"] == 15 and d["same"]
        assert d["first"], "the deck must open on the × card"
        assert d["reading"] == [True, True, True], "reading cards sit at slots 4/8/12"
        assert d["trip"] and d["rng"], "__+__+__ and the range card appear every game"
        assert d["logic"] == 2

    def test_every_card_of_a_deck_mounts_without_errors(self, page):
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        _enter(page)
        n = page.evaluate("problems.length")
        for i in range(n):
            page.evaluate(f"idx={i};loadProblem();")
            page.wait_for_timeout(120)
            assert page.evaluate("ptype===problems[idx].t"), f"card {i} did not load"
        assert errs == [], f"JS errors while mounting אלופה 2 cards: {errs}"

    def test_type_rotation_keeps_its_own_cursor(self, page):
        _enter(page)
        assert page.evaluate("localStorage.getItem('typeCursor_mulc2')") is not None, \
            "אלופה 2 rotates its exercise types on its own cursor"


class TestChampion2Harder:
    def test_triple_sum_targets_are_two_digit(self, page):
        _enter(page)
        t2 = {c["a"] for c in _draws(page, 'triple_sum')}
        t1 = {c["a"] for c in _draws(page, 'triple_sum', 'mulc')}
        assert min(t2) >= 15 and max(t2) <= 27, f"targets must be 15..27, got {sorted(t2)}"
        assert max(t1) <= 14, "אלופה itself must keep its small targets"

    def test_word_problems_include_simple_multiplication(self, page):
        _enter(page)
        cards = _draws(page, 'word_prob')
        ops = {c["op"] for c in cards}
        assert ops == {'mul', 'add', 'sub'}, f"× stories must join + and −, got {ops}"
        for c in cards:
            if c["op"] == 'mul':
                assert 2 <= c["a"] <= 5 and c["a"] * c["b"] <= 30, c
                assert '×' not in c["story"], "the story is told in words, not as an equation"
            elif c["op"] == 'add':
                assert 11 <= c["a"] + c["b"] <= 20, c
            else:
                assert 11 <= c["a"] <= 20 and c["a"] - c["b"] >= 0, c
        assert 'mul' not in {c["op"] for c in _draws(page, 'word_prob', 'mulc')}, \
            "אלופה itself has no × stories"

    def test_multiplication_story_is_graded_as_a_product(self, page):
        _enter(page)
        card = next(c for c in _draws(page, 'word_prob') if c["op"] == 'mul')
        _force(page, card)
        page.wait_for_selector("#wp-inp", timeout=TIMEOUT)
        assert page.evaluate("document.querySelector('.wp-eq').textContent").strip() == \
            f"{card['a']} × {card['b']} ="
        enter = """(args) => { const el=document.getElementById(args[0]); el.value=String(args[1]);
            el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true})); }"""
        wrong = card["a"] * card["b"] + 1                     # never the product
        page.evaluate(enter, ["wp-inp", wrong])
        page.wait_for_function(
            "getComputedStyle(document.getElementById('wp-derived')).display!=='none'", timeout=TIMEOUT)
        assert page.evaluate("done") is False, "a wrong product must not finish the card"
        page.evaluate(enter, ["wp-inp2", card["a"] * card["b"]])
        page.wait_for_function("done===true", timeout=TIMEOUT)
        assert 0 < page.evaluate("score") < 25, "solved after one mistake → partial credit"

    def test_multiplication_story_full_score_on_first_try(self, page):
        _enter(page)
        card = next(c for c in _draws(page, 'word_prob') if c["op"] == 'mul')
        _force(page, card)
        page.wait_for_selector("#wp-inp", timeout=TIMEOUT)
        page.evaluate("""(v) => { const el=document.getElementById('wp-inp'); el.value=String(v);
            el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true})); }""",
                      card["a"] * card["b"])
        page.wait_for_function("done===true", timeout=TIMEOUT)
        assert page.evaluate("score") == 25

    def test_perimeter_uses_bigger_sides(self, page):
        _enter(page)
        hard = _draws(page, 'perimeter')
        easy = _draws(page, 'perimeter', 'mulc')
        assert all(min(c["sides"]) >= 4 and max(c["sides"]) <= 9 for c in hard), \
            "אלופה 2 sides are 4..9"
        assert all(c["a"] == sum(c["sides"]) for c in hard)
        avg = lambda cs: sum(c["a"] for c in cs) / len(cs)
        assert avg(hard) > avg(easy) + 3, "perimeters must be clearly bigger than in אלופה"

    def test_times_table_cards_are_bigger(self, page):
        _enter(page)
        for c in _draws(page, 'mult_champ'):
            a, b = c["a"], c["b"]
            assert min(a, b) <= 1 or 18 <= a * b <= 30, f"unexpected × fact {a}×{b}"
        for c in _draws(page, 'mult_unknown'):
            assert c["k"] == 10 and c["a"] * c["b"] >= 10, c
        for c in _draws(page, 'plates'):
            assert 12 <= c["g"] * c["s"] <= 20 and c["a"] == c["g"] * c["s"], c

    def test_columns_always_regroup(self, page):
        _enter(page)
        adds = _draws(page, 'column_add', rounds=10)
        subs = _draws(page, 'column_sub', rounds=10)
        assert all(c["a"] % 10 + c["b"] % 10 >= 10 for c in adds), "every column-add carries"
        assert all(c["a"] % 10 < c["b"] % 10 and c["a"] > c["b"] for c in subs), \
            "every column-sub borrows"

    def test_division_family_uses_bigger_numbers(self, page):
        _enter(page)
        for c in _draws(page, 'half'):
            assert c["k"] in (2, 3, 4) and c["n"] >= 12 and c["n"] == c["k"] * c["a"], c
        assert 4 in {c["k"] for c in _draws(page, 'half')}, "quarters join halves and thirds"
        for c in _draws(page, 'deal'):
            assert c["n"] >= 14 and c["n"] == c["k"] * c["a"], c
        for c in _draws(page, 'pack'):
            assert 18 <= c["n"] <= 24 and c["n"] == c["b"] * c["a"], c
        for c in _draws(page, 'can_share'):
            assert 13 <= c["n"] <= 21 and c["k"] in (2, 3, 4), c
        for c in _draws(page, 'fair'):
            assert sum(c["start"]) == c["k"] * c["a"] and c["a"] >= 4, c

    def test_money_cards_use_bigger_sums(self, page):
        _enter(page)
        lo = {2: 14, 5: 30, 10: 60}
        hi = {2: 24, 5: 60, 10: 100}
        for name in ('coin_mul', 'ice_cream'):
            for c in _draws(page, name):
                assert lo[c["b"]] <= c["a"] <= hi[c["b"]] and c["a"] % c["b"] == 0, (name, c)
        for c in _draws(page, 'bagel_cost'):
            assert 6 <= c["a"] <= 12, c

    def test_compare_balance_range_and_chain(self, page):
        _enter(page)
        for c in _draws(page, 'compare'):
            assert 10 <= c["a"] <= 99 and 10 <= c["b"] <= 99, c
        for c in _draws(page, 'balance'):
            if "pos" in c:
                assert 20 <= c["a"] <= 49 and 20 <= c["b"] <= 49, c
            else:   # the four-numbers-on-two-pans card: above אלופה's pan sum of 20
                assert 22 <= c["a"] <= 38 and min(c["nums"]) >= 1 and max(c["nums"]) <= 30, c
        for c in _draws(page, 'num_range'):
            assert len(c["nums"]) == 7 and max(c["nums"]) <= 99 and c["lo"] >= 17, c
        for c in _draws(page, 'word_chain'):
            v1 = c["a"] + c["b"] if c["ops"][0] == 'add' else c["a"] - c["b"]
            v2 = v1 + c["c"] if c["ops"][1] == 'add' else v1 - c["c"]
            assert max(c["a"], v1, v2) >= 13 and max(c["a"], v1, v2) <= 20 and min(v1, v2) >= 0, c


class TestChampion2WordMatchPlain:
    def test_words_are_shown_without_nikud(self, page):
        _enter(page)
        card = _draws(page, 'word_match', rounds=1)[0]
        assert card.get("plain") is True
        _force(page, card)
        page.wait_for_selector(".wm-root.wm-plain .wm-word", timeout=TIMEOUT)
        words = page.evaluate("[...document.querySelectorAll('.wm-word')].map(e=>e.textContent)")
        assert len(words) == 3
        assert not page.evaluate(f"[...document.querySelectorAll('.wm-word')].some(e=>{NIKUD}.test(e.textContent))"), \
            f"אלופה 2 word pills must carry no nikud: {words}"
        # the instruction line itself stays vowelled — only the dragged words are plain
        assert page.evaluate(f"{NIKUD}.test(document.querySelector('.wm-title').textContent)")

    def test_champion_keeps_its_nikud(self, page):
        _enter(page, 'mulc')
        card = _draws(page, 'word_match', 'mulc', rounds=1)[0]
        assert not card.get("plain")
        page.evaluate("(c)=>{mode='mulc';score=0;problems=[c];idx=0;loadProblem();}", card)
        page.wait_for_selector(".wm-word", timeout=TIMEOUT)
        assert page.evaluate(f"[...document.querySelectorAll('.wm-word')].every(e=>{NIKUD}.test(e.textContent))")

    def test_plain_spelling_is_the_full_one(self, page):
        """Stripping nikud alone would leave the defective spelling (אזן, כסא);
        the plain form uses the full, un-vowelled spelling a child actually reads."""
        _enter(page)
        got = page.evaluate(
            "['אֹזֶן','כִּסֵּא','צִפּוֹר','גְּלִידָה'].map(w=>EXERCISES.types.word_match._plainWord(w))")
        assert got == ['אוזן', 'כיסא', 'ציפור', 'גלידה']


class TestChampion2LogicUnchanged:
    def test_logic_cards_are_the_champion_ones(self, page):
        """Same two logic cards a game, the same kinds, drawn from the same bank —
        the 'who gets how many' puzzles are NOT made harder."""
        _enter(page)
        k2 = {c.get("kind") for c in _draws(page, 'logic', 'mulc2', 12)}
        k1 = {c.get("kind") for c in _draws(page, 'logic', 'mulc', 12)}
        assert k2 == k1, f"logic kinds differ: {k2} vs {k1}"
        assert all(len(page.evaluate(f"EXERCISES.types.logic.make('{m}')")) == 2 for m in ('mulc', 'mulc2'))
