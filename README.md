# Mahi Bakery Frontend

Dashboard for running Mahi Bakery day to day — ingredient usage, salesman
orders, daily sales and dues — built for the bakery's own daily entries
(Bangla numerals throughout, the way the shop writes them).

**Live (current):** https://mahibakery.netlify.app/ — moving to Vercel;
update this line with the Vercel URL once deployed and verified.

<!-- Screenshot: add a dashboard screenshot here, e.g. docs/screenshot.png -->

## Features

- **Daily Calculation** — ingredient usage per item for the day, with
  pieces, retail amounts and a running total; pick which items to show
  and the choice is saved with the day.
- **Daily Net Expense** — pieces sold vs. the day's total expense, with
  the same item picker; refreshes in realtime when usage is saved from
  another device.
- **Daily Sale** — per-salesman sale entry by category (কাচা / বড় / ট্রে /
  পেস্ট্রি), previous due carried forward automatically, deposit entry,
  current due, and a summary of the whole day.
- **Salesman Order** — order grid per salesman with ঘরের মাল and
  category-wise piece totals.
- **Add Food Item** — add items, ingredients and salesmen.
- **Manage Items & Ingredients** — search and edit items, ingredients,
  salesmen and category prices.
- Login with Firebase (Google / email); dashboard routes are private.
- Auto-refresh polling (20s while the page is visible, immediate refetch
  after your own save) — replaces Socket.io, which cannot run on Vercel
  serverless hosting.

## Tech stack

- React 19 + Vite, React Router
- Tailwind CSS 4 + daisyUI
- Firebase Auth
- react-select, react-calendar, react-hook-form, react-hot-toast,
  framer-motion

## Backend

API lives in the backend repo:
[mahi-bakery-backend](https://github.com/Aiman03-del/mahi-bakery-backend)
(previously `mahi-bakery` — the old name redirects to the new one).

Set the backend address with `VITE_API_URL` (in the Vercel frontend
project's Environment Variables for production, or a local `.env`):

```
VITE_API_URL=https://<backend-project>.vercel.app
```

There is no production fallback on purpose. Firebase web config comes from
`VITE_apiKey`, `VITE_authDomain`, `VITE_projectId`, `VITE_storageBucket`,
`VITE_messagingSenderId` and `VITE_appId` (see `.env.example`).

## Run locally

```bash
npm install
npm run dev
```

```bash
npm run build    # production build into dist/
npm run preview  # preview the production build
```
