"""Tests for experiment.py's variant sets: what a push to a `model/` branch would run on Actions. Nothing is fitted:
`--list` and `--ensembles` exit before experiment.py imports model.py. Run: python3 -m unittest
sydney/pipeline/test_experiment.py"""
import ast, json, os, subprocess, sys, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "experiment.py")


def run(*args):
    return subprocess.run([sys.executable, SRC, *args], capture_output=True, text=True, check=True, timeout=60).stdout


def sets():
    """The module's top-level constants (dict and list literals), without running the rest of it"""
    with open(SRC, encoding="utf-8") as fh: tree = ast.parse(fh.read())
    ns = {}
    for n in tree.body:
        if isinstance(n, ast.FunctionDef): break                  # the constants all come before the first function
        if isinstance(n, ast.Assign): exec(compile(ast.Module(body=[n], type_ignores=[]), "experiment.py", "exec"), ns)
    return ns


class Default(unittest.TestCase):
    def test_a_model_push_runs_the_baseline_only(self):
        # model-experiment.yml's matrix: one Actions job per name (the learner comparison listed 15, up to 2 h each)
        self.assertEqual(json.loads(run("--list")), ["base", "base_seed2"])
        self.assertEqual(run("--ensembles").split(), [])

    def test_every_ensemble_and_selector_has_its_variants(self):
        s = sets()
        for name, members in s["ENSEMBLES"].items():
            self.assertTrue(set(members) <= set(s["VARIANTS"]), name)
        if s["SELECTORS"]: self.assertIn("base", s["VARIANTS"])


class LearnerSet(unittest.TestCase):
    def test_kept_whole_for_a_rerun(self):
        s = sets()
        known = {**s["BASELINE"], **s["LEARNERS"]}
        self.assertEqual(len(known), 15)                          # run 45540309359's set, base and seed copies included
        self.assertTrue(set(s["BASELINE"]).isdisjoint(s["LEARNERS"]))
        for name, members in s["LEARNER_ENSEMBLES"].items():
            self.assertTrue(set(members) <= set(known), name)
        for name, pair in s["SEED_OF"].items():                   # every seed gap the decision rules read can be computed
            self.assertIn(name, {**known, **s["LEARNER_ENSEMBLES"]})
            if pair: self.assertTrue(set(pair) <= set(known), name)
        self.assertEqual(set(s["LEARNER_SELECTORS"]), {"pick_by_fuel", "pick_by_fuel_oracle"})


if __name__ == "__main__":
    unittest.main()
