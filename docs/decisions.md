# Decisions

Newest first. Each entry: date, decision, why.

## 2026-12-26: Pages take their light from the listing photo
- `.scene` is always dark, and `Ambient.jsx` puts a tiny blurred copy of the photo behind it. It is dimmed so white text keeps 4.5:1 contrast over even a white photo. Keep that if you change the filter.

## 2026-12-26: Vite instead of Create React App
- Why: Create React App is no longer maintained. Frontend packages went from 892 to 93. The build still goes to `frontend/build`, so Express serves it as before.

## 2026-12-26: Photos go through wsrv.nl
- `Photo.jsx` asks wsrv.nl (a free image resizer) for a small WebP, then tries the original link, then shows a drawing.
- Why: some originals are over 6 MB, and outside links die. The cost is that image links are sent to a third party.

## 2026-12-26: OpenStreetMap embed instead of Google Maps
- Why: no API key to protect or pay for.

## 2026-12-26: Bookings lock the spot row
- `backend/utils/booking.js` is the only place that decides if dates overlap. Create and edit both use it.
- Why: checking and then saving without a lock lets two people book the same night.

## 2026-12-26: Guest login uses the public demo account
- Everyone who presses "Try as guest" shares `demouser`, so they see each other's trips and listings.
- Why: the seeded account already existed, and a recruiter gets in with one click.

## 2026-11-28: Orchestrator and workers
- The main session plans and checks. Haiku workers (scout, builder) take exact, quick jobs. Sonnet workers (engineer, reviewer) take jobs that need judgment.
- Why: cheaper and faster for simple work, and every result gets checked by someone other than the worker that produced it.

## 2026-11-28: Reviewer is read-only
- The reviewer only has Read, Grep and Glob. The orchestrator saves the diff to a file and passes its path in the brief.
- Why: a reviewer that can edit stops being a reviewer.
