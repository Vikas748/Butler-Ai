# Butler-Ai

Housekeeping board application for hotel staff to manage room statuses, cleaning tasks, and guest requests.

## Tech Stack
- **Backend:** Node.js, Express, Sequelize, SQLite (with Postgres/MySQL support via env)
- **Frontend:** React, Vite, Tailwind CSS
- **AI:** Google Gemini API (with staff review fallback)

## Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
npm start
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
