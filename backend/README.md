# Airbnb NestJS Backend

REST API backing all 31 Airbnb mobile screens. Uses an in-memory seed store so it runs immediately without database setup, and is modularly structured to swap in Prisma/TypeORM + PostgreSQL later.

## Endpoints (prefix `/api`)

- **Auth & Onboarding:** `POST /auth/request-otp`, `POST /auth/verify-otp`, `PATCH /auth/notifications`, `GET /auth/me`
- **Listings & Search:** `GET /listings`, `GET /listings/map`, `GET /listings/categories`, `GET /listings/regions`, `GET /listings/filters/meta`, `GET /listings/:id`
- **Reviews:** `GET /listings/:id/reviews?sort=recent|highest|lowest&q=...`
- **Bookings & Trips:** `POST /bookings/quote`, `POST /bookings`, `GET /bookings`, `GET /bookings/:id`
- **Wishlists:** `GET /wishlists`, `POST /wishlists/:listingId/toggle`
- **Profiles:** `GET /profiles/hosts/:hostId`
- **Messages / Inbox:** `GET /messages`, `POST /messages`

Swagger UI is available at `http://localhost:3000/api/docs`.

## Mock OTP
For development, any 6-digit code works—or use `123456`.
