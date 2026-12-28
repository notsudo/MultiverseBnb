# Known issues and gotchas

- **Render runs migrations and seeds in its build command**, not in this repo's scripts. The photo repair depends on that `db:migrate` step. Seeders are recorded, so each runs once.
- **`sqlite3` versions:** 5.1.7 fails to install on the Mac with Node 24. Version 6 needs glibc 2.38, so it fails in the `node:22` Docker image. It is only used in development and tests.
- **Production installs skip dev packages.** `vite.config.js` must not import from `vitest`, and anything the build needs goes in `dependencies`.
- **Content Security Policy:** scripts and fonts load only from our own site, and only OpenStreetMap can be embedded. A new outside script or embed needs a change in `backend/app.js`.
- **Login limit:** 20 failed logins per IP in 15 minutes, kept in memory, so it resets on restart. It relies on `trust proxy` being 1, which is not confirmed on Render.
- **Left in the audit:** 8 low or moderate reports in the committed backend packages. Most come from `csurf` and `sequelize`, whose offered fixes are breaking downgrades.
- **Dev ports:** Vite runs on 3000 and sends `/api` to `http://localhost:8000` (`frontend/vite.config.js`).
- **Dev vs prod DB:** SQLite in development, Postgres in production. Raw SQL and some `sequelize.fn` calls can behave differently between them.
- **Secrets:** backend needs a `.env` (see `backend/.env.example`). Never commit it.
