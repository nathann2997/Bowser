---
name: handoff
description: Bowser's session handoff. Brings CHANGELOG.md and docs/HANDOFF.md up to date so a fresh session can resume. Use at about 70% context, before ending a long session, or when the user says "hand off".
---

# Handoff

1. Collect the facts of this session: branches, PRs (`gh pr list --author @me`), commits, workflow run ids, OTA update ids, build links, and anything left uncommitted (`git status` in each worktree you used).
2. **CHANGELOG.md:** for each change not yet logged, add an entry at the top, newest first, in the existing style: a dated heading, then what changed and why, then where it lives (PR, commit, run, OTA or build ids). Don't rewrite older entries.
3. **docs/HANDOFF.md:**
   - Put new owner actions in **Owner to do**, each with a reason and the exact place to act (file, Console page, PR).
   - In **Open work**, add the item, or update it in place. Give status (built / in PR / live), the evidence it is live, and **Next:** steps.
   - Remove or strike items this session finished. Fix any "Where things stand" facts that changed.
   - Keep it current-state only. History belongs in the CHANGELOG.
4. If anything besides these two files is uncommitted, run the `qa` skill on it first. Then commit (subject `Docs: handoff <topic>`), and push if the branch already has a PR.
5. Tell the user: what's live, what's in a PR waiting for them, what's blocked on them, and the first thing a new session should do.
