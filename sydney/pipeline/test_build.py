"""Tests for build.py's station reasons. build.py is a script (it reads the store as it loads), so the pure function is
taken from its source and run alone. Run: python3 -m unittest sydney/pipeline/test_build.py"""
import ast, os, unittest

import pandas as pd

HERE = os.path.dirname(os.path.abspath(__file__))


def _fn(name, asof="2026-12-17"):
    """A pure function from build.py, with dow() as build.py makes it for `asof`."""
    with open(os.path.join(HERE, "build.py"), encoding="utf-8") as fh: tree = ast.parse(fh.read())
    fn = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == name)
    ns = {"dow": lambda k: (pd.Timestamp(asof) + pd.Timedelta(days=int(k))).strftime("%a %-d %b")}
    exec(compile(ast.Module(body=[fn], type_ignores=[]), "build.py", "exec"), ns)
    return ns[name]


def _rise_why(asof="2026-12-17"):
    return _fn("rise_why", asof)


class StationReasons(unittest.TestCase):
    def test_the_week_not_two_weeks(self):
        # 17 Dec 2026: U91 d7 +3.1c, d14 +8.4c, rise day 2. User feedback by email (2026-12-17): the row said "about +8c by
        # Thu 31 Dec" (the 14-day mean) while the card, the forecast page and the track record say the week's 3c
        why = _rise_why()
        self.assertEqual(why("U91", 2, 3.1, 0), "Sydney U91 likely to rise from Sat 19 Dec, about 3c higher by Thu 24 Dec")
        self.assertEqual(why("U91", 2, 3.1, -1),
                         "Sydney U91 likely to rise from Sat 19 Dec, about 3c higher by Thu 24 Dec; this station is usually quick to rise")
        self.assertEqual(why("E10", 2, 3.3, 1),
                         "Sydney E10 likely to rise from Sat 19 Dec, about 3c higher by Thu 24 Dec; this station is usually slow to follow")
        self.assertNotIn("31 Dec", why("U91", 2, 3.1, 0))

    def test_the_move_from_1c_rounded_as_the_card(self):
        why = _rise_why()
        self.assertEqual(why("U91", 3, 0.9, 0), "Sydney U91 likely to rise from Sun 20 Dec")   # under 1c: the day alone
        self.assertIn("about 1c higher", why("U91", 3, 1.0, 0))
        self.assertIn("about 3c higher", why("U91", 3, 2.5, 0))   # half up, as toFixed(0) on the card (not "2c")

    def test_no_move_when_the_rise_comes_after_the_week(self):
        # rise day 10 (Sun 27 Dec): "about 2c higher by Thu 24 Dec" after it would read backwards
        why = _rise_why()
        self.assertEqual(why("U91", 10, 2.4, 0), "Sydney U91 likely to rise from Sun 27 Dec")
        self.assertIn("by Thu 24 Dec", why("U91", 7, 2.4, 0))

    def test_advise_uses_it(self):
        with open(os.path.join(HERE, "build.py"), encoding="utf-8") as fh: src = fh.read()
        advise = src[src.index("def advise("):src.index("# A station outside Sydney")]
        self.assertIn("rise_why(f, J, float(d[7]), shift)", advise)
        self.assertNotIn("d[14]", advise)



class NoRiseAdvice(unittest.TestCase):
    """No rise due: the row follows the card's verdict (QA 2026-12-18)."""
    def setUp(self): self.adv = _fn("no_rise", "2026-12-18")

    def test_no_rush_dip_is_not_wait(self):
        # 18 Dec diesel: d3 -1.4, d7 -2.8 -> the card says "No rush either way · Prices may ease about 3c by Fri 25 Dec";
        # 213 of 263 Sydney diesel rows said "Wait · expected about 3c lower"
        self.assertEqual(self.adv("DL", -1.4, -2.8), ["ok", "No rush", "Sydney DL may ease about 3c by Fri 25 Dec"])

    def test_wait_only_on_a_wait_day(self):
        self.assertEqual(self.adv("DL", -1.6, -2.4), ["wait", "Wait", "Sydney DL expected about 2c lower by Fri 25 Dec"])
        self.assertEqual(self.adv("U91", -0.5, -3.0), ["wait", "Wait", "Sydney U91 expected about 3c lower by Fri 25 Dec"])
        self.assertEqual(self.adv("U91", -1.6, -0.4), ["wait", "Wait", "Sydney U91 expected to ease over the next few days"])

    def test_fill_days_follow_the_card(self):
        # "Fill up this week" (d7 >= 2): the row said "No rush · No rise expected"
        self.assertEqual(self.adv("DL", 0.8, 2.1), ["by", "Fill this week", "No jump expected; Sydney DL about 2c higher by Fri 25 Dec"])
        # "Fill up today" (d3 >= 1.5), checked before Wait as verdict() does, even when the week ends lower
        self.assertEqual(self.adv("DL", 1.5, 1.2), ["now", "Fill now", "No jump expected; Sydney DL about 1c higher by Fri 25 Dec"])
        self.assertEqual(self.adv("DL", 1.6, -3.2)[:2], ["now", "Fill now"])
        self.assertEqual(self.adv("DL", 1.6, 0.4), ["now", "Fill now", "No jump expected; Sydney DL edging up over the next few days"])

    def test_calm(self):
        self.assertEqual(self.adv("U91", 0.2, 0.5), ["ok", "No rush", "No rise expected in the next 2 weeks"])
        self.assertEqual(self.adv("U91", 0.2, -1.9), ["ok", "No rush", "No rise expected in the next 2 weeks"])

    def test_rounding_half_up(self):
        self.assertIn("about 3c", self.adv("DL", -1.0, -2.5)[2])   # as toFixed(0) on the card, not Python's half-to-even "2c"

    def test_advise_uses_it(self):
        with open(os.path.join(HERE, "build.py"), encoding="utf-8") as fh: src = fh.read()
        self.assertIn('return no_rise(f, float(r["d3"]), float(d[7]))', src[src.index("def advise("):])


if __name__ == "__main__":
    unittest.main()
