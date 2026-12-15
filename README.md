# Creator Campaign & Deliverable Tracker

A clean full-stack TypeScript application for managing influencer campaigns, creator deliverables, budgets, and ASCI `#ad` disclosure status.

## Tech Stack
- **Backend:** Node.js, Express, TypeScript, Zod, `@supabase/supabase-js`
- **Frontend:** React, TypeScript, Vite
- **Database:** Supabase (Hosted Postgres)

## Local Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Fill in SUPABASE_URL and SUPABASE_SECRET_KEY in .env
npm install
npm run dev
```
The API starts at `http://localhost:4000` (health check: `GET /health`).

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
The frontend starts at `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:4000`.

## Deployment

### Backend on AWS (App Runner or EC2)
1. Build command: `npm install && npm run build`
2. Start command: `npm start` (runs `node dist/server.js`)
3. Environment variables:
   - `PORT=4000`
   - `SUPABASE_URL=<your-project-url>`
   - `SUPABASE_SECRET_KEY=<your-secret-key>`
   - `CORS_ORIGIN=<your-deployed-frontend-url>`

### Frontend on Vercel or AWS Amplify
1. Root directory: `frontend`
2. Build command: `npm run build`
3. Output directory: `dist`
4. Environment variable:
   - `VITE_API_URL=<your-deployed-backend-url>`
  
Live Deployment - https://campaign-tracker-9qoeyalvl-nityashetty7s-projects.vercel.app/
