# Airbnb Admin Panel (Next.js)

Lightweight Next.js (App Router + TypeScript) admin dashboard connected to the NestJS backend (`../backend`).

## Features
- **Dashboard:** KPIs, revenue summary, recent reservations, live PostgreSQL & Redis cache status
- **Stays / Hotels Manager:** Create, edit, delete stays; toggle Active / Guest Favourite / Rare Find; set prices, beds, baths, images, host, and category (auto-invalidates Redis cache for the mobile app!)
- **Bookings Control:** View all reservations, filter by status, approve/cancel bookings
- **Hosts & Users:** Toggle Superhost badge, view host & guest lists
- **Reviews Moderation:** View and delete reviews
- **Categories:** Add or delete Explore feed category tabs
- **Cache & System:** Inspect Redis / in-memory TTL cache hit rate and flush cache live

## Run
```bash
npm install
npm run dev
```
Open `http://localhost:3001` (dev login: `admin@airbnb.local` / `admin123`).
