# Progress

Newest first. One entry per session: date, what got done, what's next.

## 2026-12-27
- Pull request 45 holds all the branches, now with `feat/visual-polish` and `fix/review-findings`. GitHub Actions passes. Actions had to be switched off and on once before it would run.
- Codex reviewed the pull request. Its four findings are fixed: account data left after logout, slow responses replacing the open listing, half-saved listings, and the photo repair reaching unrelated listings.
- Rehearsed the deploy: the old site's data on Postgres 16, then Render's own database steps. The photo was repaired and other data was left alone.
- Next: merge pull request 45, then check the live site.

## 2026-12-26
- Rebuilt the site on a stack of local branches, each on top of the last: `omega-setup`, `chore/vite`, `fix/images`, `feat/brand-night-mode-guest`, `fix/api-bugs-and-tests`, `feat/redesign-pages`, `chore/ci-readme`, `chore/backend-deps`.
- Tests: 53 backend and 10 frontend pass. Both suites, the frontend build and a Render-style install also pass in a Node 22 container. The production build was clicked through in a browser, desktop and phone, light and dark.
- `backend/package.json` and `package-lock.json` still hold the uncommitted `sqlite3` 6 bump.
- Next: review the branches, push them, and make sure Render runs `db:migrate` when it deploys.

## 2026-11-28
- Created the `omega-setup` branch. Set up the orchestrator-and-workers system: CLAUDE.md, docs/, four agents, and the reflect skill.
- Uncommitted edits to `backend/package.json` and `package-lock.json` from before this session are left untouched.
- Next: add a minimal test so `Done when:` checks can run real tests.
