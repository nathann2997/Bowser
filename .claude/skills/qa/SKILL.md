---
name: qa
description: Bowser's pre-commit gate. Runs the qa-analyst subagent on the current change, checks parity across web, mobile web and app, and checks the CHANGELOG and HANDOFF entries. Use before committing, pushing or asking the owner to merge.
---

# QA gate

1. Work out the change: the branch and its base (usually `origin/main`), and whether it is committed. List the changed paths: `git diff --stat origin/main...HEAD` plus `git status --short`.
2. Start the `qa-analyst` subagent. Give it the worktree path and the diff range, and say which surfaces the change is meant to touch. Don't give it your own conclusions.
3. While it runs, check these yourself:
   - **Ship impact:** `app/**` changed → an OTA on merge. Native config, a module or a plugin changed → `version` bumped plus `app/release_notes.txt`. `sydney/**` changed → the site changes at the next daily run.
   - **Parity:** a user-facing change touches the web side (`sydney/pipeline/template.html` or `seo_pages.py`) and the app side (`app/src/**`). If only one side, the PR must say why.
   - **Mirrored logic:** if `verdict()`, `market()`, `types.ts` or `fuels.py` changed, did their counterparts change too (see `CLAUDE.md`)?
   - `CHANGELOG.md` has a new top entry for this change, and `docs/HANDOFF.md` says what's open and what the owner must do.
4. Fix every blocker and should-fix item. Run the auditor again if the fixes were not trivial.
5. Report to the user: what the audit found, what you fixed, and what's left (with reasons).
