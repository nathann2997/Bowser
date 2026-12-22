# Bowser: rules for AI assistants

Bowser forecasts Sydney pump prices: a website and JSON API (https://checkbowser.app, built by `sydney/pipeline/`) and an Android app on Google Play (`app/`, Expo). Everything runs on GitHub Actions; nothing depends on a laptop or an assistant.

## Start of a session
1. Read `docs/HANDOFF.md` (status, owner to-dos, key facts, open risks). History is in `CHANGELOG.md`; don't read it whole.
2. Check that nobody else owns the work: `git worktree list`, `gh pr list`, and the roadmap in HANDOFF. Hand findings to an existing branch rather than opening a competing PR.
3. Work in a fresh worktree off `origin/main` (`git worktree add -b <branch> ../bowser-<topic> origin/main`), not in another session's checkout.

## Where things are
| Path | What | Merging to `main`… |
|---|---|---|
| `sydney/pipeline/` | Python pipeline, site template (`template.html`), search pages (`seo_pages.py`), API export; tests are `test_*.py` | deploys the site and API at the next `daily.yml` run |
| `app/` | Expo app, widget, background refresh; read `app/AGENTS.md` before editing | **ships an OTA to real users** (`app-ci.yml`); a `version` bump builds a new APK and Play bundle |
| `.github/workflows/` | `daily.yml` (pipeline, 5×/day), `data-health.yml`, `pipeline-ci.yml`, `app-ci.yml`, `app-ota-legacy.yml`, `model-experiment.yml`, `station-experiment.yml` | changes CI for everyone; an `app-ci.yml` change also runs its ship job (an OTA) |
| `tools/ci/` | eas-cli and expo-doctor, pinned by lockfile | |
| `docs/` | plans, decisions, `SECURITY.md`, `PLAY_STORE.md`, `SEO.md`, `DESIGN.md`, `BRAND.md` | nothing ships |
| `data` branch | pipeline state (`store/`, `archive/`); only Actions writes it | never merge it into `main` |

## Hard rules
- **Nothing runs from a laptop.** Never run the pipeline, `run_daily.sh`, the model, backtests, experiments, `eas` (build, update, submit) or `expo start` locally. Test by opening a PR: `pipeline-ci` and `app-ci` are the gate. Unit tests (`python3 -m unittest discover -s sydney/pipeline -p "test_*.py"`), `tsc` and lint may be run locally as a pre-check.
- **Merging is shipping, and it's the owner's call.** Open a PR; merge or push to `main` only when the owner says so. Then watch `app-ci` / `daily.yml` and report the result (OTA id, build link, run id).
- **Model experiments run on Actions only**, by pushing a `model/**` branch. Don't use that prefix for anything else. Trim `VARIANTS` in `experiment.py` to what you mean to test before pushing.
- **Technical identifiers never change** (Android package and iOS bundle id `…fuelforecast`, URL scheme `fuelforecast`, Expo slug `fuel-forecast`); installed apps depend on them. Everything user-facing says Bowser (`docs/BRAND.md`).
- **Runtime version = `version` in `app/app.json`.** A native change (module, plugin, native config) needs a `version` bump plus one line in `app/release_notes.txt`; JS-only changes ship as an OTA.
- **Parity:** every user-facing change lands on desktop web, mobile web (about 390 px) and the app in the same PR, unless the feature doesn't exist on a surface (say so).
- **Mirrored logic, change both sides together:** `verdict()` in `template.html` ↔ `export_api.py`; `market()` in `build.py` ↔ `app/src/lib/outlook.ts`; `app/src/lib/types.ts` ↔ `export_api.py` and `sydney/README.md`; `copy.ts` / `outlook.ts` ↔ `template.html` / `build.py`; fuels ↔ `fuels.py`.
- **Privacy:** the app promises the user's position is never sent anywhere. No coordinates in analytics, no `showsUserLocation`. Keep the privacy page (`seo_pages.py`) and Play's Data safety answers in step with what the app sends.
- **Secrets** exist only as GitHub Actions secrets and EAS environment variables. Never create a credentials file or put a key in the repo. CI tools come from `tools/ci/` (no `npx --yes` next to secrets, no unpinned actions, no `cache: npm` in ship jobs).
- **Don't add Play-declared permissions** (background location, ads id, etc.) without the owner.

## Every change
1. Run the `qa` skill (the `qa-analyst` subagent audits the diff) before committing, and fix what it finds.
2. Add an entry at the top of `CHANGELOG.md` (what, why, PR, and run, OTA or build ids once live), and update `docs/HANDOFF.md` (what's open, what the owner must do).
3. At about 70% context, run the `handoff` skill, then continue in a new session.

## Decisions
- Data-science and UX calls are delegated: decide as a senior data scientist or designer, and record the reasoning.
- Ask the owner before anything involving money, accounts, store listings, publishing to the public, or emailing people.
- Write user-facing copy in plain Australian English; see `docs/BRAND.md` and `docs/DESIGN.md`.

## Specialist agents
`.claude/agents/` has reviewers for each area: `pipeline-engineer`, `web-engineer`, `app-engineer`, `ci-engineer`, and `qa-analyst`. Use them to split large reviews or audits, give each its own worktree, and keep the lead responsible for the CHANGELOG, HANDOFF and PRs.
