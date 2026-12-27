# MultiverseBnb

A full-stack Airbnb parody: users list "spots" from different universes, book them, and leave reviews with images. It's a portfolio project with a live site at https://multiversebnb.onrender.com.

Stack: Express + Sequelize (Postgres in prod, SQLite in dev) on the backend; React 18 + Redux (thunks) + React Router v5 on the frontend, built with Create React App. Images go to AWS S3. Maps come from Google Maps.

## How this project is run: orchestrator and workers

- **You (the main session) are the orchestrator.** You plan, write briefs and check results. Don't do bulk work yourself when a worker can do it.
- **Pick the worker by how hard the job is.**
  - Haiku workers handle quick, clearly defined work: finding files, renames, formatting, running tests, a small change to an exact brief.
    - `scout`: finds files and answers questions about the code. Never edits.
    - `builder`: writes code to an exact brief.
  - Sonnet workers handle work that needs judgment: a feature across several files, a bug with no obvious cause, reviewing a diff.
    - `engineer`: builds the hard parts.
    - `reviewer`: reads a diff against a brief. Read-only.
- **Every brief states:** the goal, the files to read, and a `Done when:` check that can be run or seen.
- **Check before you accept.** Run the worker's check yourself before accepting its output. If it fails, send it back with the failure. If a Haiku worker fails the same check twice, give the job to `engineer`. Never pass on a worker's report unchecked.
- **Start of every session:** read this file, `docs/progress.md`, `docs/decisions.md` and `docs/known-issues.md`.
- **End of every session:** update `docs/progress.md`, add new decisions to `docs/decisions.md` and new gotchas to `docs/known-issues.md`, then run `/reflect` to propose skill or CLAUDE.md edits with evidence from the session. The user approves them before you apply any.

## Checks a "Done when:" can use

There is no test suite yet (see known-issues). Until there is one, use these:
- Frontend compiles: `npm run build --prefix frontend` exits 0.
- Backend boots: `npm start --prefix backend` starts without errors on port 8000.
- An API route works: `curl -s localhost:8000/api/<route>` returns the expected JSON.
- A UI change: a screenshot of the page in the built-in browser.

## Folder map

    MultiverseBnb/
    ├── CLAUDE.md                  this file
    ├── docs/                      progress, decisions, known issues
    ├── .claude/agents/            scout, builder, engineer, reviewer
    ├── .claude/skills/reflect/    end-of-session reflection
    ├── package.json               root scripts (Render build, dev, sequelize)
    ├── backend/
    │   ├── app.js, bin/www        Express app and server entry
    │   ├── awsS3.js               S3 upload helpers (multer)
    │   ├── config/                env and database config
    │   ├── db/models/             Sequelize models: User, Spot, SpotImage, Booking, Review, ReviewImage
    │   ├── db/migrations/         schema migrations
    │   ├── db/seeders/            demo data
    │   ├── routes/api/            REST routes: session, users, spots, spot-images, reviews, review-image, booking, map
    │   └── utils/                 auth (requireAuth) and validation
    └── frontend/
        ├── public/                index.html, icons
        └── src/
            ├── App.js             routes
            ├── store/             Redux slices: session, spots, review, booking, maps, csrf
            ├── context/           Modal provider
            └── components/        LandingPage, Spots, Reviews, Bookings, Navigation, Maps, login/signup modals
