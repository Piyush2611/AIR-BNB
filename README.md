# AIR-BNB Full-Stack Platform

Complete Airbnb-style platform with **React Native (Expo)** mobile app, **NestJS** REST API, **PostgreSQL (Prisma ORM)** database, **Redis** cache (with lightweight in-memory TTL fallback), and a lightweight **Next.js Admin Panel**.

## Repository Structure

```text
AIR-BNB/
├── backend/            # NestJS API (PostgreSQL/Prisma + Redis cache + Admin API + Swagger)
├── frontend/           # Next.js 15 Admin Panel (stays, bookings, hosts, reviews, categories, cache)
├── mobile/             # React Native (Expo) mobile app (31 reference screens)
├── docs/               # 31-screen reference mapping
└── docker-compose.yml  # Lightweight Postgres 16 Alpine + Redis 7 Alpine
```

## Quick Start

### 1. (Optional) Start PostgreSQL + Redis
```bash
docker compose up -d
cd backend
cp .env.example .env
npx prisma db push
npm run prisma:seed
```
> No Docker / Postgres / Redis locally? You can still run `backend`, `frontend`, and `mobile` immediately—the backend uses a lightweight in-memory seed store and TTL cache fallback until `DATABASE_URL` / `REDIS_URL` are reachable. Or point `.env` to hosted free tiers like **Neon / Supabase** (PostgreSQL) and **Upstash** (Redis).

### 2. Start NestJS Backend (`http://localhost:3000/api`)
```bash
cd backend
npm run start:dev
```
Swagger docs: `http://localhost:3000/api/docs`

### 3. Start Next.js Admin Panel (`http://localhost:3001`)
```bash
cd frontend
npm run dev
```
Default dev sign-in: `admin@airbnb.local` / `admin123` (override via `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env`).

### 4. Start React Native (Expo) Mobile App
```bash
cd mobile
npm start
```
Pull down to refresh on Explore or Trips to pull live updates made in the Admin Panel.

## Team workflow

See [Team playbook](docs/TEAM_PLAYBOOK.md) for current flows, ownership and launch gaps.

## Reference Screens
See [`docs/AIRBNB_SCREENS.md`](./docs/AIRBNB_SCREENS.md) for the complete 31-screen mapping.
