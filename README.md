# Butler-Ai

Housekeeping board for hotel staff to track room statuses (`occupied`, `dirty`, `ready`), assign cleaners, manage cleaning tasks, process guest requests with Gemini AI, and handle out-of-order booking events.

## Project Structure

- `backend/` — Express + Sequelize REST API (`src/{config,controllers,middlewares,migrations,models,repository,routes,seeders,services,utils}`)
- `frontend/` — React + Vite + Tailwind CSS mobile-first board

## Getting Started

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Add your GEMINI_API_KEY in .env (without it, guest requests safely go to the staff review queue)
npm run migrate
npm run seed
npm start
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Running Tests

```bash
cd backend
npm test
```

## Main API Endpoints (`/api/v1`)

- `GET /rooms` — List rooms grouped by status (`arrivingToday` rooms first)
- `GET /rooms/:id` — Room details, tasks, and guest requests
- `POST /rooms/:id/checkout` — Mark occupied room `dirty` and create a cleaning task
- `PATCH /rooms/:id/assign` — Assign or unassign cleaner
- `POST /rooms/:id/cleaned` — Complete pending cleaning tasks and mark room `ready`
- `POST /tasks` — Create a task on a room
- `PATCH /tasks/:id/complete` — Mark task completed (moves room to `ready` when cleaning tasks finish)
- `GET /requests` — List guest requests (`?status=needs_review` supported)
- `POST /requests` — Parse guest message with Gemini (falls back to `needs_review` on unclear text or API failure)
- `PATCH /requests/:id/resolve` — Manually resolve or dismiss a review request
- `POST /events` — Idempotent, timestamp-ordered booking event ingestion (`checkin` / `checkout`)
