![MultiverseBnb: stay somewhere that doesn't exist](frontend/public/og.png)

# MultiverseBnb

An Airbnb parody where every listing is from another universe. Book the Bat Cave, review the Pineapple, or list your own lair.

**[Open the live site](https://multiversebnb.onrender.com)** and press **Try as guest**. No sign-up needed. The free server sleeps when nobody is using it, so the first load can be slow.

## What it does

- Search, sort and browse listings, with a map for each one
- Reserve nights, change the dates or cancel. Two people can't book the same night
- Write, edit and delete reviews
- List a place, edit it and take it down
- Night mode, and a layout that works on a phone

## Built with

| Part | Tools |
|---|---|
| Frontend | React 18, Redux, React Router 5, Vite |
| Backend | Node, Express, Sequelize |
| Database | Postgres in production, SQLite in development |
| Tests | `node:test` for the API, Vitest and Testing Library for the frontend |
| Hosting | Render, with GitHub Actions running the tests |

## Parts worth reading

- **No double bookings.** [`backend/utils/booking.js`](backend/utils/booking.js) locks the listing's row, checks for an overlap, then saves, all in one transaction. Two requests for the same nights can't both win. Checking in on someone else's checkout day is fine.
- **Dates that don't slip.** [`frontend/src/utils/dates.js`](frontend/src/utils/dates.js) treats a booking day as a calendar day, not a moment in time. Before that, a March 1 booking showed as February 28 in Chicago.
- **Images that can't leave a hole.** [`Photo.jsx`](frontend/src/components/Photo/Photo.jsx) asks for a resized WebP, falls back to the original, then to a drawing.
- **API tests against the real app.** [`backend/test`](backend/test) starts the server on a throwaway database and sends it real requests.

## Run it on your machine

You need Node 22.12 or newer.

```bash
git clone https://github.com/notsudo/MultiverseBnb.git
cd MultiverseBnb
npm install --prefix backend
npm install --prefix frontend
cp backend/.env.example backend/.env
npm run --prefix backend sequelize db:migrate
npm run --prefix backend sequelize db:seed:all
```

Then start each side in its own terminal and open http://localhost:3000:

```bash
npm start --prefix backend
npm start --prefix frontend
```

## Run the tests

```bash
npm test --prefix backend
npm test --prefix frontend
```

## What I'd do next

- Upload photos from the listing form instead of pasting links
- Reset the guest account every night
- Load listings in pages once there are more than a screenful

A parody made for learning. Not affiliated with Airbnb or with the shows and films it jokes about.
