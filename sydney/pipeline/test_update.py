"""Tests for update.py's AIP workbook read. update.py is a script (it folds the inbox into the store as it loads), so
the pure function is taken from its source and run alone, as test_build.py does. Run: python3 -m unittest
sydney/pipeline/test_update.py"""
import ast, os, tempfile, unittest

import pandas as pd

HERE = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(HERE, "update.py"), encoding="utf-8") as fh: TREE = ast.parse(fh.read())


def _ns():
    """tgp_workbook() and the constant it reads, run alone"""
    keep = [n for n in TREE.body if (isinstance(n, ast.FunctionDef) and n.name == "tgp_workbook")
            or (isinstance(n, ast.Assign) and any(getattr(t, "id", None) == "TGP_MIN_DAYS" for t in n.targets))]
    ns = {"pd": pd}
    exec(compile(ast.Module(body=keep, type_ignores=[]), "update.py", "exec"), ns)
    return ns


def workbook(path, days=1500, sheets=("Petrol TGP", "Diesel TGP")):
    dates = pd.date_range("2004-01-01", periods=days)
    with pd.ExcelWriter(path, engine="openpyxl") as w:
        for i, sh in enumerate(sheets):
            pd.DataFrame({"Date": dates, "Sydney": 150.0 + i + (pd.Series(range(days)) % 7) / 10}).to_excel(w, sheet_name=sh, index=False)


class TgpWorkbook(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.path = os.path.join(self.tmp.name, "AIP_TGP_Data_18-Dec-2026.xlsx")
        self.read = _ns()["tgp_workbook"]

    def test_reads_both_sheets(self):
        workbook(self.path)
        T = self.read(self.path)
        self.assertEqual(list(T.columns), ["tgp_ulp", "tgp_dl"])
        self.assertEqual(len(T), 1500)
        self.assertEqual(T.index.max(), pd.Timestamp("2004-01-01") + pd.Timedelta(days=1499))
        self.assertAlmostEqual(T.tgp_dl.iloc[1], 151.1)

    def test_a_renamed_sheet_raises(self):
        workbook(self.path, sheets=("Petrol TGP", "Diesel"))
        with self.assertRaises(ValueError): self.read(self.path)

    def test_a_short_read_raises_rather_than_replace_the_history(self):
        workbook(self.path, days=30)
        with self.assertRaises(ValueError) as e: self.read(self.path)
        self.assertIn("1000", str(e.exception))


class Script(unittest.TestCase):
    def test_the_workbook_is_best_effort(self):
        # The read sits in a try whose handler logs, so a changed workbook can't stop run_daily.sh before model.py
        tries = [n for n in ast.walk(TREE) if isinstance(n, ast.Try)
                 and any(isinstance(c, ast.Call) and getattr(c.func, "id", None) == "tgp_workbook" for b in n.body for c in ast.walk(b))]
        self.assertEqual(len(tries), 1)
        handler = tries[0].handlers[0]
        self.assertEqual(getattr(handler.type, "id", None), "Exception")
        self.assertIn("tgp workbook: FAILED", ast.unparse(handler))
        # and tgp.csv is only written after a good read
        body = ast.unparse(ast.Module(body=tries[0].body, type_ignores=[]))
        self.assertLess(body.index("tgp_workbook(x)"), body.index("to_csv"))

    def test_a_failed_workbook_reaches_meta_warnings(self):
        # tgp_last stays fresh from AIP's daily page, so the failure itself must be reported: update.py writes it to
        # store/update_warnings.json (every run, empty when fine), export_api.py adds it to meta.warnings and health.py
        # files it under INPUT_TGP
        handler = next(n for n in ast.walk(TREE) if isinstance(n, ast.Try)
                       and any(getattr(c.func, "id", None) == "tgp_workbook" for b in n.body for c in ast.walk(b) if isinstance(c, ast.Call))).handlers[0]
        self.assertIn("warn.append(f'tgp workbook", ast.unparse(handler))
        src = {f: open(os.path.join(HERE, f), encoding="utf-8").read() for f in ("update.py", "export_api.py", "health.py")}
        self.assertIn('json.dump(warn, open(f"{STORE}/update_warnings.json", "w"))', src["update.py"])
        self.assertIn('json.load(open(f"{BASE}/store/update_warnings.json"))', src["export_api.py"])
        self.assertIn('w.startswith(("tgp_last", "tgp workbook"))', src["health.py"])

if __name__ == "__main__":
    unittest.main()
