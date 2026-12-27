# Known issues and gotchas

- **No tests.** `npm test` in backend is the npm stub and always exits 1. Frontend has `react-scripts test` but no test files. Don't use `npm test` as a "Done when:" check until real tests exist.
- **Odd filename:** `frontend/src/components/Bookings/ManagerComponents/ReservationPopUP..js` has a double dot. Imports must match it exactly.
- **Dev ports:** frontend dev server proxies API calls to `http://localhost:8000` (`frontend/package.json` "proxy").
- **Dev vs prod DB:** SQLite in development, Postgres in production. Raw SQL and some `sequelize.fn` calls can behave differently between them.
- **Secrets:** backend needs a `.env` (see `backend/.env.example`) for JWT, S3 and Maps keys. Never commit `.env`.
