import pytest
from helpers import *



# Normalise a bridge set back to its FACTS, [type, a, b], skipping the 2 balance
# cards (TSB), the 🎯 range card (TRG, question 15 since 2026-11-16) and the 🧠 logic
# puzzle (TLG, question 16 since 2026-11-22): a shape-unknown (TVA/TVS) and the chains (TRA g+__+__=r, TRS
# g−__−__=r — built from the fact at the slot, a/b kept) keep their a/b; an
# EQUATION card (2026-11-02, slots 2/6/10 of every bridge-10 set) is turned back
# into the fact it poses — a + __ = c (TMA) → [TA, a, c−a] and c − __ = a (TM) →
# [TS, c, c−a]. The curriculum order checks compare against this.
# A whole-and-parts card (TPW, 2026-11-02, every 3rd card) carries its fact in `src`.
BR_NORM = ("[...problems].filter(p => p.t!==TSB && p.t!==TRG && p.t!==TLG).map(p => p.t===TPW ? p.src : p).map(p => "
           "p.t===TMA?[TA,p.a,p.b-p.a]:p.t===TM?[TS,p.a,p.a-p.b]:"
           "p.t===TRS?[(p.g===p.a+p.b?TA:TS),p.a,p.b]:"
           "[(p.t===TVA?TA:p.t===TVS?TS:p.t===TRA?(p.a+p.b===p.r?TA:TS):p.t), p.a, p.b])")


# ─────────────────────────────────────────────────────────
# Bridging-10 mode (br): focused practice on crossing 10
# ─────────────────────────────────────────────────────────
class TestBridgingMode:
    """The 'br' mode (גָּשֵׁר 10) serves SIX fixed pedagogical sets in a prescribed
       order — no random generation, no shuffle. The sets ROTATE on EVERY
       rebuild — choosing the game, re-clicking it, "play again" (restart) or a
       reload (set 1 → 2 → 3 → 4 → 5 → 6 → set 1 …); a fresh start serves set 1.
       The order INSIDE each set is the curriculum and must never change."""

    # Since 2026-10-27 every set is HARD: the two digits make 13–18 (9+8, 7+6),
    # every subtraction counts back from 13–18 with a borrow (17−9, 13−6).
    # Since 2026-11-01 ONLY THE HARDEST, 15 per set: sums 14–18 with both digits
    # >= 5, count-backs from 14–18 taking away 5 or more. No 13s, no 4s.
    # SET 1 — the +9 / +8 ladders with count-backs (15)
    EXPECTED_SEQ = [
        ("TA", 9, 6), ("TA", 9, 7), ("TA", 9, 8), ("TA", 9, 9),
        ("TS", 15, 9), ("TS", 16, 9), ("TS", 17, 9), ("TS", 18, 9),
        ("TA", 8, 7), ("TA", 8, 8), ("TS", 16, 8), ("TS", 17, 8),            # 8+6 left for the 🎯 card (2026-11-16)
    ]
    # SET 2 — count-backs from 14 … 18, two additions to finish (15)
    EXPECTED_SEQ_2 = [
        ("TS", 14, 8),                                                    # 14−7 left for the 🎯 card
        ("TS", 15, 6), ("TS", 15, 7), ("TS", 15, 8),
        ("TS", 16, 7), ("TS", 16, 8), ("TS", 16, 9),
        ("TS", 17, 8), ("TS", 17, 9), ("TS", 18, 9),
        ("TA", 8, 7), ("TA", 9, 6),
    ]
    # SET 3 — doubles & near-doubles with inverses (15)
    EXPECTED_SEQ_3 = [
        ("TA", 8, 8), ("TS", 16, 8), ("TA", 9, 9), ("TS", 18, 9),
        ("TA", 7, 8), ("TA", 8, 7), ("TS", 15, 8), ("TS", 15, 7),
        ("TA", 8, 9), ("TA", 9, 8), ("TS", 17, 9), ("TS", 17, 8),          # the 6+8 finish left for the 🎯 card
    ]
    # SET 4 — +7 and +6 with inverses (15)
    EXPECTED_SEQ_4 = [
        ("TA", 7, 8), ("TA", 7, 9), ("TS", 14, 7), ("TS", 15, 7), ("TS", 16, 7),
        ("TA", 6, 8), ("TA", 6, 9), ("TS", 14, 6), ("TS", 15, 6),
        ("TA", 8, 7), ("TA", 9, 7), ("TA", 9, 6),                          # 8+6 left for the 🎯 card
    ]
    # SET 5 — the +9 shortcut, high end (15)
    EXPECTED_SEQ_5 = [
        ("TA", 6, 9), ("TA", 7, 9), ("TA", 8, 9), ("TA", 9, 9),            # 5+9 left for the 🎯 card
        ("TS", 14, 9), ("TS", 15, 9), ("TS", 16, 9), ("TS", 17, 9), ("TS", 18, 9),
        ("TA", 9, 6), ("TA", 9, 7), ("TA", 9, 8),
    ]
    # SET 6 — fact families a+b, b+a, s−b, s−a (15)
    EXPECTED_SEQ_6 = [
        ("TA", 9, 8), ("TA", 8, 9), ("TS", 17, 8), ("TS", 17, 9),
        ("TA", 8, 7), ("TA", 7, 8), ("TS", 15, 7), ("TS", 15, 8),
        ("TA", 9, 6), ("TA", 6, 9), ("TS", 15, 6), ("TS", 15, 9),
    ]

    @staticmethod
    def _hard_ok(TA, t, a, b):
        """The HARDEST crossings of 10: single digits, both 5 or more, summing to
        14–18; or a count-back from 14–18 that takes away 5 or more and borrows
        (minuend units < subtrahend) to a single digit."""
        if t == TA:
            return 5 <= a < 10 and 5 <= b < 10 and 14 <= a + b <= 18
        return 14 <= a <= 18 and 5 <= b < 10 and (a % 10) < b and 0 < (a - b) < 10

    def test_br_every_set_has_at_most_16(self):
        """At most 16 cards per set: the arithmetic (12 in every set since 2026-11-16, when
        sets 1–5 each gave their easiest fact up for it) + 2 balance cards + the 🎯 range card
        + the 🧠 logic puzzle (2026-11-22 — on top: 12 facts can't shrink again without
        losing the chain slot, the 3rd unknown at arithmetic index 11)."""
        for seq in (self.EXPECTED_SEQ, self.EXPECTED_SEQ_2, self.EXPECTED_SEQ_3,
                    self.EXPECTED_SEQ_4, self.EXPECTED_SEQ_5, self.EXPECTED_SEQ_6):
            assert len(seq) == 12, f"12 facts per set (the 3 unknowns sit at arithmetic 3/7/11), got {len(seq)}"
            assert len(seq) + 4 <= 16, f"a bridge-10 set holds at most 16, got {len(seq)} + 2 + 1 + 1"
            assert len(set(seq)) == len(seq), f"duplicate problem in a set: {seq}"

    def test_br_every_set_is_hard(self, page):
        """ALL SIX sets: every problem is a hard crossing (9+8, 7+6, 17−9 …) — no
        gentle 9+2 / 11−1 left."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        TA = consts["TA"]
        NORM = BR_NORM
        self._switch_br(page)
        for s in range(6):
            for t, a, b in page.evaluate(NORM):
                assert self._hard_ok(TA, t, a, b), f"set{s+1}: {a},{b} is not a hard crossing"
            page.evaluate("restart()"); page.wait_for_timeout(120)

    def test_br_poses_three_facts_per_set_as_equations(self, page):
        """2026-11-02 (the workbook page "6 + __ = 14"): in EVERY bridge-10 set the
        facts at arithmetic slots 2, 6 and 10 (between the unknowns at 4, 8, 12) are
        posed as EQUATIONS with a missing number — an addition as a + __ = c (TMA),
        a count-back as c − __ = a (TM). Same hard facts, same order; nowhere else
        in the set, and bridge 20 keeps its plain facts."""
        consts = page.evaluate("({TM, TMA})")
        TM, TMA = consts["TM"], consts["TMA"]
        self._switch_br(page)
        for s in range(6):
            # a whole-and-parts card (TPW) may pose the equation — read its fact from `src`
            probs = page.evaluate("[...problems].filter(p => p.t!==TSB).map(p => p.t===TPW ? p.src : p).map(p => [p.t, p.a, p.b])")
            eq_idx = [i for i, (t, a, b) in enumerate(probs) if t in (TM, TMA)]
            assert eq_idx == [1, 5, 9], f"set{s+1}: equations at arithmetic slots 2, 6, 10 — got {eq_idx}"
            for i in eq_idx:
                t, a, b = probs[i]
                if t == TMA:   # a + __ = b: the whole 14–18, both parts 5–9
                    assert 14 <= b <= 18 and 5 <= a <= 9 and 5 <= b - a <= 9, f"set{s+1}: {a} + __ = {b} is not a hard crossing"
                else:          # a − __ = b: count back from 14–18 to a single digit, taking 5–9
                    assert 14 <= a <= 18 and 5 <= b <= 9 and 5 <= a - b <= 9, f"set{s+1}: {a} − __ = {b} is not a hard count-back"
            page.evaluate("restart()"); page.wait_for_timeout(120)
        enter_mode(page, 'b20'); page.wait_for_selector("#ans, #ans1", timeout=TIMEOUT)
        assert not page.evaluate("[...problems].some(p => p.t===TM || p.t===TMA)"), "bridge 20 keeps plain facts"

    def test_bridge_chain_slot_alternates_sum_and_count_back(self, page):
        """2026-11-02: the CHAIN slot (the 3rd unknown, arithmetic index 11) gives ONE
        number and asks for two — a sum chain g + __ + __ = r (TRA) on one build, a
        count-back chain g − __ − __ = r (TRS) on the next, in both bridges. Built
        from the set's own fact (a/b kept): the child's pair always makes 5+."""
        consts = page.evaluate("({TA, TRA, TRS})")
        TA, TRA, TRS = consts["TA"], consts["TRA"], consts["TRS"]
        for mode, builds in (("br", 6), ("b20", 5)):
            enter_mode(page, mode); page.wait_for_selector("#ans, #ans1", timeout=TIMEOUT)
            kinds = []
            for _ in range(builds):
                probs = page.evaluate("[...problems].filter(p => p.t!==TSB)")
                chain = probs[11]
                assert chain["t"] in (TRA, TRS), f"{mode}: the chain sits at arithmetic slot 12, got {chain}"
                kinds.append(chain["t"])
                g, r, a, b = chain["g"], chain["r"], chain["a"], chain["b"]
                if chain["t"] == TRA:
                    assert 2 <= g <= 19 and r - g >= 5, f"{mode}: {g} + __ + __ = {r} leaves too little: {chain}"
                    assert r in (a + b, a), f"{mode}: the sum chain targets the fact's result: {chain}"
                else:
                    assert g - r >= 5 and r >= 1, f"{mode}: {g} − __ − __ = {r} leaves too little: {chain}"
                    assert (g, r) in ((a + b, a), (a, a - b)), f"{mode}: the count-back chain comes from the fact: {chain}"
                page.evaluate("restart()"); page.wait_for_timeout(120)
            assert TRA in kinds and TRS in kinds, f"{mode}: both chains over the rotation, got {kinds}"
            assert all(kinds[i] != kinds[i + 1] for i in range(len(kinds) - 1)), f"{mode}: the chains alternate build by build, got {kinds}"

    def test_bridges_weave_whole_and_parts_every_third_card(self, page):
        """2026-11-02: the WHOLE-AND-PARTS exercise (🧩 TPW) is part of every bridge
        set: after every two cards the next fact card becomes one — the first is
        the 3rd card, never two 🧩 within three cards; each card's whole / parts /
        missing number match its own fact."""
        TPW = page.evaluate("TPW")
        facts = page.evaluate("[TA,TS,TMA,TM]")
        for mode, builds in (("br", 6), ("b20", 5)):
            enter_mode(page, mode); page.wait_for_selector("#ans, #ans1, .pwx", timeout=TIMEOUT)
            for _ in range(builds):
                ps = page.evaluate("[...problems]")
                idx = [i for i, p in enumerate(ps) if p["t"] == TPW]
                assert len(idx) >= 3 and idx[0] == 2, f"{mode}: 🧩 from the 3rd card on, got {idx}"
                assert all(b - a >= 3 for a, b in zip(idx, idx[1:])), f"{mode}: two cards between 🧩s, got {idx}"
                for i in idx:
                    p = ps[i]; w, (x, y) = p["whole"], p["parts"]
                    assert x + y == w and x > 0 and y > 0, p
                    assert p["a"] == (w if p["missing"] == "whole" else w - p["given"]), p
                    assert p["src"]["t"] in facts, p
                page.evaluate("restart()"); page.wait_for_timeout(150)

    def test_bridges_weave_two_balance_cards_that_cross_ten(self, page):
        """Every bridge set (10 and 20, all of them) carries TWO balance cards (TSB,
        four numbers onto two pans) at slots 6 and 12, and EACH pan crosses a ten:
        the units of its two numbers make 10+ (4 9 | 5 8 → 13; 7 18 | 9 16 → 25).
        The only balancing split is {a,d} | {b,c}; numbers never evenly spaced."""
        ROWS = "[...problems].map((p,i)=>p.t===TSB?{i,n:p.nums,o:p.order,a:p.a}:null).filter(Boolean)"
        for mode, sets, lo, hi in (("br", 6, 11, 18), ("b20", 5, 21, 28)):
            enter_mode(page, mode); page.wait_for_selector("#ans, #ans1", timeout=TIMEOUT)
            for _ in range(sets):
                rows = page.evaluate(ROWS)
                assert [r["i"] for r in rows] == [5, 11], f"{mode}: balance cards at slots 6 & 12, got {rows}"
                for r in rows:
                    a, b, c, d = r["n"]
                    assert a < b < c < d and a + d == b + c == r["a"] and lo <= r["a"] <= hi, r
                    assert (a % 10) + (d % 10) >= 10 and (b % 10) + (c % 10) >= 10, f"{mode}: a pan doesn't cross ten {r}"
                    assert c - b != b - a, f"{mode}: evenly spaced row gives the pairing away {r}"
                    if mode == "br":
                        assert d <= 9, f"br: single digits only {r}"
                    else:
                        assert b <= 9 and 11 <= c and d <= 19, f"b20: two digits + two teens {r}"
                    assert sorted(r["o"]) == [0, 1, 2, 3] and r["o"] not in ([0, 1, 2, 3], [3, 2, 1, 0]), r
                page.evaluate("restart()"); page.wait_for_timeout(120)

    def test_br_set6_is_whole_fact_families(self):
        seq = self.EXPECTED_SEQ_6
        for g in range(0, 12, 4):
            (_, a, b), (_, b2, a2), (_, s1, x), (_, s2, y) = seq[g:g + 4]
            assert (b2, a2) == (b, a) and s1 == s2 == a + b and {s1 - x, s2 - y} == {a, b}, seq[g:g + 4]

    def _switch_br(self, page):
        enter_mode(page, 'br')
        page.wait_for_selector("#ans, #ans1", timeout=TIMEOUT)
        page.wait_for_timeout(150)

    def _reenter_br(self, page):
        """Leave br (to mx) and pick it again — a genuine new menu selection,
        which advances to the next set in the alternation."""
        enter_mode(page, 'mx')
        page.wait_for_timeout(120)
        enter_mode(page, 'br')
        page.wait_for_selector("#ans, #ans1", timeout=TIMEOUT)
        page.wait_for_timeout(150)

    def test_br_mode_button_exists(self, page):
        """The bridging-10 button (#lbbr) is rendered in the level row."""
        assert page.locator("#lbbr").count() == 1, "Expected #lbbr button"
        txt = page.locator("#lbbr").inner_text().strip()
        assert "גָּשֵׁר 10" in txt or "10" in txt, \
            f"Button text should contain 'גָּשֵׁר 10', got '{txt}'"

    def test_br_mode_has_15_problems(self, page):
        """Bridging mode serves exactly 15 problems per session."""
        self._switch_br(page)
        assert page.evaluate("problems.length") == 16, \
            f"Expected 16 br problems, got {page.evaluate('problems.length')}"

    def test_br_mode_pts_is_15(self, page):
        """modePts() returns 15 in bridging mode."""
        self._switch_br(page)
        assert page.evaluate("modePts()") == 15

    def test_br_mode_active_button_marker(self, page):
        """Switching to br activates #lbbr and deactivates others."""
        self._switch_br(page)
        assert page.locator("#lbbr.active").count() == 1
        assert page.locator("#lbmx.active").count() == 0

    def test_br_fixed_sequence_in_exact_order(self, page):
        """The br session equals the prescribed 15-problem list, in order. Every
        4th problem is re-rendered as its shape-unknown form (TVA/TVS); we
        normalise it back to its base add/sub type to verify the curriculum."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        self._switch_br(page)
        probs = page.evaluate(BR_NORM)
        expected = [[consts[t], a, b] for t, a, b in self.EXPECTED_SEQ]
        assert probs == expected, (
            f"br problems deviate from the prescribed order.\n"
            f"expected={expected}\ngot={probs}"
        )

    def test_br_restart_alternates_sets(self, page):
        """Every rebuild advances the set, so restart() cycles through the six
        sets: set 1 → 2 → 3 → 4 → 5 → 6 → set 1 (deterministic). The shape-unknown
        type is woven into every set (see test_br_weaves_unknown_every_fourth);
        normalise TVA/TVS back to their base add/sub type for the order check."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        exp = [[[consts[t], a, b] for t, a, b in seq] for seq in
               (self.EXPECTED_SEQ, self.EXPECTED_SEQ_2, self.EXPECTED_SEQ_3,
                self.EXPECTED_SEQ_4, self.EXPECTED_SEQ_5, self.EXPECTED_SEQ_6)]
        NORM = BR_NORM
        self._switch_br(page)
        seen = [page.evaluate(NORM)]
        for _ in range(6):
            page.evaluate("restart()"); page.wait_for_timeout(120)
            seen.append(page.evaluate(NORM))
        for i in range(6):
            assert seen[i] == exp[i], f"build {i+1} must serve set {i+1}\ngot={seen[i]}"
        assert seen[6] == exp[0], "the following restart wraps back to set 1"

    def test_br_weaves_unknown_every_fourth(self, page):
        """An "unknown" exercise is woven into EVERY set at every 4th problem
        (slots 4, 8, 12 …), cycling through the three kinds — one-unknown (TVA/TVS),
        two-unknown, and the three-unknown sum (TRA). Drawn from the set's own
        problems, so a/b/answer are unchanged; exactly one per four slots."""
        consts = page.evaluate("({TVA, TVS, TRA, TRS})")
        kinds = {consts["TVA"], consts["TVS"], consts["TRA"], consts["TRS"]}
        self._switch_br(page)
        for _ in range(6):                                  # check all six sets
            # the 2 balance cards (TSB) sit OUTSIDE the cadence — count arithmetic slots only
            probs = page.evaluate("[...problems].filter(p => p.t!==TSB).map(p => p.t)")
            n = len(probs)
            unk = [i for i, t in enumerate(probs) if t in kinds]
            assert unk, f"every set must contain woven-in unknowns, got none in {probs}"
            # they land on EVERY 4th slot (idx 3,7,11…) → exactly one per four
            assert all((i + 1) % 4 == 0 for i in unk), f"unknowns must sit on 4th slots, got idx {unk}"
            assert len(unk) == n // 4, \
                f"expected exactly one unknown per 4 (n={n} → {n//4}), got {len(unk)} at {unk}"
            self._reenter_br(page)

    def test_br_no_coin_or_tens_problems(self, page):
        """Bridging mode is pure arithmetic — no TC or TT injected."""
        consts = page.evaluate("({TC, TT})")
        TC, TT = consts["TC"], consts["TT"]
        for _ in range(5):
            page.evaluate("setMode('br'); restart()")
            page.wait_for_timeout(100)
            ptypes = page.evaluate("[...problems].map(p => p.t)")
            assert TC not in ptypes, "br should NOT contain coin (TC) problems"
            assert TT not in ptypes, "br should NOT contain tens (TT) problems"

    def test_br_correct_answer_awards_15_points(self, page):
        """In br mode, a first-try correct answer adds exactly 15 points."""
        self._switch_br(page)
        before = page.evaluate("score")
        solve_one(page)
        assert page.evaluate("score") == before + 15, \
            "br mode: first-try correct should add 15 points"

    def test_br_aids_locked_initially_like_other_modes(self, page):
        """The try-first gate works in br mode too: aids are locked
        until the first wrong attempt."""
        self._switch_br(page)
        # Games button must be tf-locked on fresh problem
        gb_locked = page.locator("#games-drop-btn").evaluate(
            "el => el.classList.contains('tf-locked')"
        )
        assert gb_locked, \
            "br mode: games button must be tf-locked on fresh problem"
        # tryFirst starts at 0
        assert page.evaluate("tryFirst") == 0, \
            "br mode: tryFirst should be 0 on fresh problem"

    def test_br_wrong_answer_penalizes_score_67_percent(self, page):
        """br mode: one wrong → next correct awards round(15 * 0.67) = 10."""
        self._switch_br(page)
        # force a deterministic single-answer (TS) problem at idx 0 so the
        # single-input flow always applies regardless of which set is served
        # (the woven shape-unknowns sit on 4th slots, never idx 0). modePts() in br is 15.
        page.evaluate("problems[0] = {t: TS, a: 8, b: 3}; idx = 0; loadProblem()")
        page.wait_for_selector("#ans:not([disabled])", timeout=TIMEOUT)
        page.wait_for_timeout(120)
        state = get_state(page)
        ans = correct_answer(state)
        assert ans[0] == "single", "forced TS problem must be single-answer"

        correct = ans[1]
        wrong = correct + 1 if correct < 20 else correct - 1

        page.fill("#ans", str(wrong))
        page.click("#chk-btn")
        page.wait_for_function("done === false", timeout=TIMEOUT)
        assert page.evaluate("tryFirst") == 1, \
            "br mode: tryFirst must be 1 after wrong answer"

        # Aids should be unlocked now
        gb_locked = page.locator("#games-drop-btn").evaluate(
            "el => el.classList.contains('tf-locked')"
        )
        assert not gb_locked, \
            "br mode: aids must unlock after first wrong answer"

        # Now correct → expect round(15 * 0.67) = 10
        before = page.evaluate("score")
        page.fill("#ans", str(correct))
        page.click("#chk-btn")
        page.wait_for_timeout(300)
        after = page.evaluate("score")
        assert after - before == 10, \
            f"br mode: after one wrong then correct, score should rise by 10 (67% of 15), got {after - before}"

    # ── two-set alternation ──────────────────────────────────────────────
    def test_br_set2_has_15_problems(self, page):
        """The second bridging set serves exactly 15 problems."""
        self._switch_br(page)            # 1st selection → set 1
        self._reenter_br(page)           # 2nd selection → set 2
        assert page.evaluate("problems.length") == 16, \
            f"Expected 16 problems in set 2, got {page.evaluate('problems.length')}"

    def test_br_set2_exact_order(self, page):
        """The second selection serves SET 2 in its exact prescribed order."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        self._switch_br(page)            # set 1
        self._reenter_br(page)           # set 2
        probs = page.evaluate(BR_NORM)
        expected = [[consts[t], a, b] for t, a, b in self.EXPECTED_SEQ_2]
        assert probs == expected, (
            f"br set 2 deviates from the prescribed order.\n"
            f"expected={expected}\ngot={probs}"
        )

    def test_br_set3_has_15_problems(self, page):
        """The third bridging set (big bridges) serves exactly 15 problems."""
        self._switch_br(page)            # set 1
        self._reenter_br(page)           # set 2
        self._reenter_br(page)           # set 3
        assert page.evaluate("problems.length") == 16, \
            f"Expected 16 problems in set 3, got {page.evaluate('problems.length')}"

    def test_br_set3_exact_order(self, page):
        """The third selection serves SET 3 (big bridges) in its exact prescribed order."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        self._switch_br(page)            # set 1
        self._reenter_br(page)           # set 2
        self._reenter_br(page)           # set 3
        probs = page.evaluate(BR_NORM)
        expected = [[consts[t], a, b] for t, a, b in self.EXPECTED_SEQ_3]
        assert probs == expected, (
            f"br set 3 deviates from the prescribed order.\n"
            f"expected={expected}\ngot={probs}"
        )

    def test_br_set3_all_cross_ten(self, page):
        """Every set-3 problem genuinely bridges 10 (it IS a crossing-ten curriculum)."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        TA, TS = consts["TA"], consts["TS"]
        self._switch_br(page); self._reenter_br(page); self._reenter_br(page)   # set 3
        probs = page.evaluate(BR_NORM)
        assert len(probs) == 12
        for t, a, b in probs:
            if t == TA:
                assert self._hard_ok(TA, t, a, b), f"addition {a}+{b} must be a hard crossing (13–18)"
            else:  # TS
                assert self._hard_ok(TA, t, a, b), f"subtraction {a}-{b} must be a hard count-back"

    def test_br_set4_has_15_problems(self, page):
        """The fourth bridging set (gentle crossings) serves exactly 15 problems."""
        self._switch_br(page)            # set 1
        for _ in range(3):
            self._reenter_br(page)       # → 2 → 3 → 4
        assert page.evaluate("problems.length") == 16, \
            f"Expected 16 problems in set 4, got {page.evaluate('problems.length')}"

    def test_br_set4_exact_order(self, page):
        """The fourth selection serves SET 4 (gentle crossings) in its exact prescribed order."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        self._switch_br(page)
        for _ in range(3):
            self._reenter_br(page)       # set 4
        probs = page.evaluate(BR_NORM)
        expected = [[consts[t], a, b] for t, a, b in self.EXPECTED_SEQ_4]
        assert probs == expected, (
            f"br set 4 deviates from the prescribed order.\n"
            f"expected={expected}\ngot={probs}"
        )

    def test_br_set4_is_plus7_and_plus6(self, page):
        """Set 4 is the +7 / +6 set: every problem a hard crossing, nearly all using
        a 6 or a 7 (plus the 4+9 / 5+9 / 14−5 finish)."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        TA = consts["TA"]
        self._switch_br(page)
        for _ in range(3):
            self._reenter_br(page)       # set 4
        probs = page.evaluate(BR_NORM)
        assert len(probs) == 12
        for t, a, b in probs:
            assert self._hard_ok(TA, t, a, b), f"{a},{b} must be a hard crossing"
        assert sum(1 for t, a, b in probs if 6 in (a, b) or 7 in (a, b)) >= 12

    def _reach_set(self, page, n):
        """Rotate to set n (1-based): switch (set 1) then re-enter n-1 times."""
        self._switch_br(page)
        for _ in range(n - 1):
            self._reenter_br(page)

    def test_br_set5_has_15_problems(self, page):
        """The fifth bridging set (the +9 shortcut) serves exactly 15 problems."""
        self._reach_set(page, 5)
        assert page.evaluate("problems.length") == 16, \
            f"Expected 16 problems in set 5, got {page.evaluate('problems.length')}"

    def test_br_set5_exact_order(self, page):
        """The fifth selection serves SET 5 (+9 shortcut) in its exact prescribed order."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        self._reach_set(page, 5)
        probs = page.evaluate(BR_NORM)
        expected = [[consts[t], a, b] for t, a, b in self.EXPECTED_SEQ_5]
        assert probs == expected, f"br set 5 deviates.\nexpected={expected}\ngot={probs}"

    def test_br_set5_all_cross_ten(self, page):
        """Every set-5 problem bridges 10 (all are +9 / −9 crossings)."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        TA, TS = consts["TA"], consts["TS"]
        self._reach_set(page, 5)
        probs = page.evaluate(BR_NORM)
        assert len(probs) == 12
        for t, a, b in probs:
            if t == TA:
                assert self._hard_ok(TA, t, a, b), f"addition {a}+{b} must be a hard crossing (13–18)"
            else:
                assert self._hard_ok(TA, t, a, b), f"subtraction {a}-{b} must be a hard count-back"

    def test_br_set6_has_15_problems(self, page):
        """The sixth bridging set (mid-teen count-backs) serves exactly 15 problems."""
        self._reach_set(page, 6)
        assert page.evaluate("problems.length") == 16, \
            f"Expected 12 + 2 balance + 1 range + 1 puzzle = 16 problems in set 6, got {page.evaluate('problems.length')}"

    def test_br_set6_exact_order(self, page):
        """The sixth selection serves SET 6 (mid-teen count-backs) in its exact order."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        self._reach_set(page, 6)
        probs = page.evaluate(BR_NORM)
        expected = [[consts[t], a, b] for t, a, b in self.EXPECTED_SEQ_6]
        assert probs == expected, f"br set 6 deviates.\nexpected={expected}\ngot={probs}"

    def test_br_set6_all_cross_ten(self, page):
        """Every set-6 problem bridges 10 (14/15 count-backs + builds to 14/15/16)."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        TA, TS = consts["TA"], consts["TS"]
        self._reach_set(page, 6)
        probs = page.evaluate(BR_NORM)
        assert len(probs) == 12
        for t, a, b in probs:
            if t == TA:
                assert self._hard_ok(TA, t, a, b), f"addition {a}+{b} must be a hard crossing (13–18)"
            else:
                assert self._hard_ok(TA, t, a, b), f"subtraction {a}-{b} must be a hard count-back"

    def test_br_alternates_sets_in_turns(self, page):
        """Each menu selection advances: set1 → 2 → 3 → 4 → 5 → 6 → set1 (unknowns
        woven into every set; normalised back to base types for the order check)."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        exp = [[[consts[t], a, b] for t, a, b in seq] for seq in
               (self.EXPECTED_SEQ, self.EXPECTED_SEQ_2, self.EXPECTED_SEQ_3,
                self.EXPECTED_SEQ_4, self.EXPECTED_SEQ_5, self.EXPECTED_SEQ_6)]
        NORM = BR_NORM
        self._switch_br(page)
        seen = [page.evaluate(NORM)]
        for _ in range(6):
            self._reenter_br(page)
            seen.append(page.evaluate(NORM))
        for i in range(6):
            assert seen[i] == exp[i], f"selection {i+1} → set {i+1}"
        assert seen[6] == exp[0], "the next selection wraps back to set 1"

    def test_br_restart_size_alternates(self, page):
        """Every one of the six sets holds 16 (the 15 cap of 2026-11-01 + the 🧠 puzzle of
        2026-11-22), on every restart. Weaving the unknowns in re-renders problems but never adds/removes
        any, so the lengths are unchanged."""
        self._switch_br(page)
        lens = [page.evaluate("problems.length")]
        for _ in range(6):
            page.evaluate("restart()"); page.wait_for_timeout(120)
            lens.append(page.evaluate("problems.length"))
        assert lens == [16] * 7, f"12 + 2 balance + 1 range + 1 puzzle in every set, got {lens}"

    def test_br_reclick_while_active_rotates_set(self, page):
        """Re-selecting גָּשֵׁר 10 while ALREADY in it starts a fresh game with
        the next set (the no-op guard is lifted for br only)."""
        NORM = BR_NORM
        consts = page.evaluate("({TA, TS})")
        self._switch_br(page)                        # set 1
        assert page.evaluate(NORM) == [[consts[t], a, b] for t, a, b in self.EXPECTED_SEQ]
        enter_mode(page, 'br')               # re-click while active
        page.wait_for_selector("#ans, #ans1", timeout=TIMEOUT)
        page.wait_for_timeout(150)
        assert page.evaluate(NORM) == [[consts[t], a, b] for t, a, b in self.EXPECTED_SEQ_2], \
            "re-clicking גָּשֵׁר 10 must rotate to set 2"

    def test_br_boot_alternates_across_reloads(self, page):
        """Booting straight into br (the persisted mode) rotates the set each reload.
        There are now SIX sets; 4 consecutive reloads therefore serve 4 DISTINCT sets
        in turn (compared by CONTENT, since several sets share a length) — proving the
        rotation persists across reloads."""
        seqs = []
        for _ in range(4):
            page.evaluate("localStorage.setItem('gameMode','br')")
            page.reload()
            page.wait_for_selector("#ans, #ans1", timeout=TIMEOUT)
            page.wait_for_function("mode==='br' && problems.length>0", timeout=TIMEOUT)
            seqs.append(page.evaluate("JSON.stringify([...problems].map(p => [p.t, p.a, p.b]))"))
        assert len(set(seqs)) == 4, \
            f"4 reloads must rotate through all 4 distinct sets, got {len(set(seqs))} distinct"




# ─────────────────────────────────────────────────────────
# Bridging-20 mode (b20): a NEW category — crossing the SECOND ten, only by a little
# ─────────────────────────────────────────────────────────
class TestBridge20:
    """'b20' (גָּשֵׁר 20) is its own game/category — FIVE fixed 15-problem sets served in
    ROTATION (set 1 → 2 → 3 → 4 → 5 → 1 …). Since 2026-10-26 every problem is a BIG
    crossing of a ten (the units alone make 13+: 8+7, 18+9, 27−9 …), most over 20.
    Set 1 = twins (8+7 → 18+7); set 2 = the big +9; set 3 = +8 / +7;
    set 4 = count-back twins (17−9 → 27−9); set 5 = fact families (a+b, b+a, s−b, s−a)."""

    B20_SEQ = [
        ("TA", 8, 7), ("TA", 18, 7), ("TS", 15, 7), ("TS", 25, 7),
        ("TA", 9, 8), ("TA", 19, 8), ("TS", 17, 8), ("TS", 27, 8),
        ("TA", 8, 9), ("TA", 18, 9), ("TS", 17, 9), ("TS", 27, 9),
        ("TA", 7, 6), ("TA", 17, 6), ("TS", 23, 6),
    ]
    B20_SEQ_2 = [
        ("TA", 9, 6), ("TA", 9, 7), ("TA", 9, 8), ("TS", 16, 9),
        ("TA", 19, 9), ("TA", 18, 9), ("TA", 17, 9), ("TA", 16, 9),
        ("TA", 15, 9), ("TA", 14, 9), ("TS", 28, 9), ("TS", 27, 9),
        ("TS", 26, 9), ("TS", 25, 9), ("TS", 24, 9),
    ]
    B20_SEQ_3 = [
        ("TA", 8, 7), ("TA", 8, 8), ("TA", 7, 7), ("TS", 15, 8),
        ("TA", 18, 8), ("TA", 17, 8), ("TA", 16, 8), ("TS", 26, 8),
        ("TS", 25, 8), ("TA", 19, 7), ("TA", 17, 7), ("TS", 14, 7),
        ("TA", 16, 7), ("TS", 26, 7), ("TS", 24, 7),
    ]
    B20_SEQ_4 = [
        ("TS", 17, 9), ("TS", 27, 9), ("TS", 16, 8), ("TS", 26, 8),
        ("TS", 15, 7), ("TS", 25, 7), ("TS", 14, 9), ("TS", 24, 9),
        ("TS", 13, 8), ("TS", 23, 8), ("TS", 18, 9), ("TS", 28, 9),
        ("TS", 15, 8), ("TS", 25, 8), ("TS", 26, 9),
    ]
    B20_SEQ_5 = [
        ("TA", 18, 9), ("TA", 9, 18), ("TS", 27, 9), ("TS", 27, 18),
        ("TA", 17, 8), ("TA", 8, 17), ("TS", 25, 8), ("TS", 25, 17),
        ("TA", 19, 7), ("TA", 7, 19), ("TS", 26, 7), ("TS", 26, 19),
        ("TA", 9, 8), ("TA", 8, 9), ("TS", 17, 9),
    ]

    @staticmethod
    def _hard(TA, a, b, t):
        """A BIG crossing: the units alone make 13+ (8+7, 18+9; 27−9 ↔ 18+9), the
        result stays ≤ 28, and a subtraction always borrows."""
        if t == TA:
            s = a + b
            return (a % 10) + (b % 10) >= 13 and s <= 28
        r = a - b
        return 0 < r and a <= 28 and (a % 10) < (b % 10) and (r % 10) + (b % 10) >= 13

    def _switch(self, page):
        enter_mode(page, 'b20')
        page.wait_for_selector("#ans, #ans1", timeout=TIMEOUT)
        page.wait_for_timeout(120)

    def test_b20_button_exists(self, page):
        """The גָּשֵׁר 20 button (#lbb20) is rendered as its own level."""
        assert page.locator("#lbb20").count() == 1, "Expected #lbb20 button"
        assert "20" in page.locator("#lbb20").inner_text()

    def test_b20_has_15_problems(self, page):
        self._switch(page)
        assert page.evaluate("problems.length") == 19, "15 + 2 balance cards + the 🎯 range card + the 🧠 puzzle"

    def test_b20_exact_order(self, page):
        # every 4th problem is re-rendered as a shape-unknown (TVA/TVS); normalise
        # back to its base add/sub type to verify the curriculum order.
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        self._switch(page)
        probs = page.evaluate(BR_NORM)
        expected = [[consts[t], a, b] for t, a, b in self.B20_SEQ]
        assert probs == expected, f"b20 order deviated.\nexpected={expected}\ngot={probs}"

    def test_b20_every_problem_is_a_big_crossing(self, page):
        """Every b20 problem is a hard bridge — the units alone make 13+ (8+7, 18+9,
        27−9) — and most of each set crosses 20."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        TA = consts["TA"]
        self._switch(page)
        probs = page.evaluate(BR_NORM)
        for t, a, b in probs:
            assert self._hard(TA, a, b, t), f"{a}{'+' if t == TA else '-'}{b} is not a big crossing"

    def test_b20_pts_and_prize(self, page):
        """b20 scores 15 per answer and, by default, carries ONE prize at 800."""
        self._switch(page)
        assert page.evaluate("modePts()") == 15
        assert page.evaluate("GIFT_GOALS['b20']") == 800, "b20 prize must default to 800"
        assert page.evaluate("giftCount('b20')") == 1, "b20 awards a single prize"

    def test_b20_active_button_marker(self, page):
        self._switch(page)
        assert page.locator("#lbb20.active").count() == 1
        assert page.locator("#lbbr.active").count() == 0

    def test_b20_rotates_five_sets(self, page):
        """Every rebuild advances the set: 1 → 2 → 3 → 4 → 5 → 1 (the shape-unknown type
        is woven into EACH set, every 4th problem; normalised back to base types for
        the order check)."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        exps = [[[consts[t], a, b] for t, a, b in seq]
                for seq in (self.B20_SEQ, self.B20_SEQ_2, self.B20_SEQ_3, self.B20_SEQ_4, self.B20_SEQ_5)]
        NORM = BR_NORM
        self._switch(page)
        got = [page.evaluate(NORM)]
        for _ in range(5):
            page.evaluate("restart()"); page.wait_for_timeout(120)
            got.append(page.evaluate(NORM))
        assert got[0] == exps[0], f"build 1 must serve set 1\ngot={got[0]}"
        assert got[1] == exps[1], "restart → set 2"
        assert got[2] == exps[2], "restart → set 3"
        assert got[3] == exps[3], "restart → set 4"
        assert got[4] == exps[4], "restart → set 5 (fact families)"
        assert got[5] == exps[0], "wraps back to set 1"
        # the unknown type is present, on 4th slots (checked on the last-built set)
        unk = page.evaluate("[...problems].filter(p=>p.t!==TSB).map((p,i)=>({i,u:p.t===TVA||p.t===TVS})).filter(o=>o.u).map(o=>o.i)")
        assert unk and all((i + 1) % 4 == 0 for i in unk), \
            f"b20 must weave shape-unknowns onto 4th (arithmetic) slots, got idx {unk}"

    def test_b20_all_five_sets_are_hard(self, page):
        """ALL FIVE sets: every problem is a big crossing (units 13+), and at least
        half of each set crosses 20 (sum / minuend over 20)."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        TA = consts["TA"]
        NORM = BR_NORM
        self._switch(page)
        for s in range(5):
            probs = page.evaluate(NORM)
            for t, a, b in probs:
                assert self._hard(TA, a, b, t), f"set{s+1}: {a},{b} is not a big crossing"
            over20 = sum(1 for t, a, b in probs if (a + b if t == TA else a) > 20)
            assert over20 >= 8, f"set{s+1}: only {over20}/15 cross 20"
            page.evaluate("restart()"); page.wait_for_timeout(120)

    def test_b20_set5_is_whole_fact_families(self, page):
        """Every group of four in set 5 is ONE fact: a+b, b+a, s−b, s−a with s=a+b."""
        seq = self.B20_SEQ_5
        for g in range(0, 12, 4):
            (_, a, b), (_, b2, a2), (_, s1, x), (_, s2, y) = seq[g:g + 4]
            s = a + b
            assert (b2, a2) == (b, a) and s1 == s2 == s and {s - x, s - y} == {a, b}, seq[g:g + 4]

    def test_b20_set2_exact_order_and_is_hard(self, page):
        """Set 2 (the big +9) serves its exact order; every problem is a big crossing."""
        consts = page.evaluate("({TA, TS, TVA, TVS, TM, TMA})")
        TA, TS = consts["TA"], consts["TS"]
        self._switch(page)                          # set 1
        page.evaluate("restart()"); page.wait_for_timeout(120)   # → set 2
        probs = page.evaluate(BR_NORM)
        expected = [[consts[t], a, b] for t, a, b in self.B20_SEQ_2]
        assert probs == expected, f"b20 set 2 order deviated.\nexpected={expected}\ngot={probs}"
        for t, a, b in probs:
            assert self._hard(TA, a, b, t), f"{a},{b} is not a big crossing"
