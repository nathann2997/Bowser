---
name: full-review
description: Whole-repo review of Bowser split across the specialist subagents (pipeline, web, app, CI), each in its own worktree, followed by a QA audit and one PR per blast radius. Use when asked to review, audit or harden the whole codebase.
---

# Full review

1. **Orient:** read `docs/HANDOFF.md`, and run `git fetch --prune`, `git worktree list` and `gh pr list`. Note the files touched by open PRs (`gh pr view <n> --json files`). Specialists report on those files instead of editing them.
2. **Worktrees:** one per area, off `origin/main`:
   `git worktree add -b review/<area>-<MMDD> ../bowser-rv-<area> origin/main` for `pipeline`, `web`, `app` and `ci`.
3. **Dispatch in parallel**, in the background: `pipeline-engineer`, `web-engineer`, `app-engineer` and `ci-engineer`. Tell each one:
   - its worktree and the files it owns;
   - the files it must not edit (open PRs, and other areas);
   - to fix clear defects only, committing locally without pushing;
   - to report fixes (`file:line`, failure scenario, verification), ranked recommendations, cross-surface drift and anything unverified.
4. **Meanwhile**, review the AI tooling yourself: `CLAUDE.md`, `.claude/`, `app/AGENTS.md`, and stale docs.
5. **Verify** each specialist's findings before trusting them: read the cited code. Then run the `qa` skill on each branch.
6. **Ship as PRs by blast radius**, never merged by you:
   - docs and tooling (nothing ships);
   - CI;
   - pipeline and web (the site changes at the next daily run);
   - app (an OTA on merge).
   Each PR gets its own CHANGELOG entry and HANDOFF update for what it changes.
7. **Report** to the user: what was fixed (with PR links), ranked recommendations, and the decisions that are the owner's.
