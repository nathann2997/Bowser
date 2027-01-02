"""Tests for build.py's station reasons. build.py is a script (it reads the store as it loads), so the pure function is
taken from its source and run alone. Run: python3 -m unittest sydney/pipeline/test_build.py"""
import ast, json, os, shutil, unittest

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
        self.assertEqual(self.adv("U91", 0.2, 0.5), ["ok", "No rush", "No jump expected in the next 2 weeks"])
        self.assertEqual(self.adv("U91", 0.2, -1.9), ["ok", "No rush", "No jump expected in the next 2 weeks"])

    def test_rounding_half_up(self):
        self.assertIn("about 3c", self.adv("DL", -1.0, -2.5)[2])   # as toFixed(0) on the card, not Python's half-to-even "2c"

    def test_advise_uses_it(self):
        with open(os.path.join(HERE, "build.py"), encoding="utf-8") as fh: src = fh.read()
        self.assertIn('return no_rise(f, float(r["d3"]), float(d[7]))', src[src.index("def advise("):])


class RiseDay(unittest.TestCase):
    """market()'s rise day J, ported to riseDay() in template.html and app/src/lib/outlook.ts. market() is held to the
    cases app/src/lib/__tests__/lib.test.ts pins for the app's riseDay ("build.py market() parity"), and the dashboard's
    riseDay() is run in node against market(), so a change to one copy fails pipeline-ci (the app's, app-ci)."""
    def J(self, p_jump7, d1, d3, d7, d14):
        with open(os.path.join(HERE, "build.py"), encoding="utf-8") as fh: tree = ast.parse(fh.read())
        fn = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == "market")
        import numpy as np
        ns = {"np": np, "LIVE": {"U91": dict(p_jump7=p_jump7, d1=d1, d3=d3, d7=d7, d14=d14)}}
        exec(compile(ast.Module(body=[fn], type_ignores=[]), "build.py", "exec"), ns)
        return ns["market"]("U91")[2]

    def test_the_app_s_cases(self):
        self.assertEqual(self.J(0.6, 0, 0, 2.5, 13), 3)        # daily hazard 12.3%: cumulative risk passes 25% on day 3
        self.assertEqual(self.J(0.01, 0, 0, 3, 10), 9)         # low jump risk: the path reaches +5c on day 9
        self.assertIsNone(self.J(0.01, 0, -1, -2, -3))

    def test_whichever_comes_first(self):
        self.assertEqual(self.J(0.6, 6, 6, 6, 6), 1)           # the path is 5c+ up tomorrow, before the hazard's day 3
        self.assertEqual(self.J(0.14, 0, 0, 0, 0), 14)         # a date from about 0.134 up
        self.assertIsNone(self.J(0.13, 0, 0, 0, 0))
        self.assertIsNone(self.J(0.12, 0, 0, 0, 0))            # jump_floor's cap: the floor alone never sets a date

    CASES = [(0.6, 0, 0, 2.5, 13), (0.01, 0, 0, 3, 10), (0.01, 0, -1, -2, -3), (0.6, 6, 6, 6, 6), (0.14, 0, 0, 0, 0),
             (0.13, 0, 0, 0, 0), (0.12, 0, 0, 0, 0), (0.3, 1, 2, 4, 9), (0.001, 0, 0, 0, 0), (0.995, 0, 0, 0, 0)]

    @unittest.skipUnless(shutil.which("node"), "node not installed")
    def test_the_dashboard_agrees(self):
        # template.html's path() and riseDay(), run as they are in node, against market() on the same rows
        import re, subprocess
        with open(os.path.join(HERE, "template.html"), encoding="utf-8") as fh: src = fh.read()
        fns = [re.search(r"\nfunction %s\(.*?\n\}" % n, src, re.S) for n in ("path", "riseDay")]
        self.assertTrue(all(fns), "path() / riseDay() in template.html changed shape: update this test with it")
        rows = [dict(p_jump7=p, d1=a, d3=b, d7=c, d14=d) for p, a, b, c, d in self.CASES]
        js = "".join(m.group(0) for m in fns) + f"\nconsole.log(JSON.stringify({json.dumps(rows)}.map(riseDay)));"
        web = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
        self.assertEqual(web, [self.J(*c) for c in self.CASES])


class VerdictRule(unittest.TestCase):
    """verdict() lives in template.html and export_api.py ("change both together"), with copies in experiment.py and
    shadow_score.py. All four give the same call on every threshold edge."""
    GRID = [(d3, d7, pj) for d3 in (-1.6, -1.5, -1.4, 0, 1.4, 1.5, 1.6) for d7 in (-3.1, -3, -2.9, 0, 1.9, 2, 2.1)
            for pj in (0, 0.34, 0.35, 0.49, 0.5)]

    def py(self, file):
        with open(os.path.join(HERE, file), encoding="utf-8") as fh: tree = ast.parse(fh.read())
        fn = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == "verdict")
        ns = {}
        exec(compile(ast.Module(body=[fn], type_ignores=[]), file, "exec"), ns)
        return ns["verdict"]

    def js(self):
        """template.html's verdict() read as data: each `if (cond) return {cls, head}` line, then the last return"""
        import re
        with open(os.path.join(HERE, "template.html"), encoding="utf-8") as fh: src = fh.read()
        body = re.search(r"function verdict\(r\)\{(.*?)\n\}", src, re.S).group(1)
        rules = [(re.sub(r"r\.(\w+)", r'r["\1"]', c).replace("||", " or ").replace("&&", " and "), cls, head)
                 for c, cls, head in re.findall(r'if \((.*?)\) return \{cls:"(\w+)", head:"([^"]+)"\};', body)]
        last = re.search(r'\n\s*return \{cls:"(\w+)", head:"([^"]+)"\};\s*$', body)
        self.assertTrue(rules and last, "verdict() in template.html changed shape: update this test with it")
        def verdict(r):
            for cond, cls, head in rules:
                if eval(cond, {}, {"r": r}): return {"cls": cls, "head": head}
            return {"cls": last.group(1), "head": last.group(2)}
        return verdict

    def test_all_copies_agree(self):
        web, api, exp, shadow = self.js(), self.py("export_api.py"), self.py("experiment.py"), self.py("shadow_score.py")
        for d3, d7, pj in self.GRID:
            r = {"d3": d3, "d7": d7, "p_jump7": pj}
            self.assertEqual(api(r), web(r), r)
            self.assertEqual(exp(r), web(r), r)
            self.assertEqual(shadow(d3, d7, pj), web(r)["cls"], r)


if __name__ == "__main__":
    unittest.main()
