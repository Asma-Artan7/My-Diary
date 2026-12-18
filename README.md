# 📖 MyDiary
Full-stack journaling app (Node.js, Express, MongoDB, Vanilla JS, Chart.js).

## Setup
1. `cd backend && npm install`
2. `cp .env.example .env` — set `MONGO_URI` and a strong `JWT_SECRET`
3. `npm run seed` — creates demo user `demo@mydiary.com` / `demo1234` + sample entries
4. `npm start` → open http://localhost:5000

## Notes
- Every journal query is filtered by the logged-in user's id (JWT), so users can't see each other's entries.
- Frontend is served by Express from `/frontend`.
