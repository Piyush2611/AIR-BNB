# Airbnb Mobile App (React Native + Expo)

Implements the 31 Airbnb mobile screens from [Banani Airbnb UI Screens](https://www.banani.co/references/apps/airbnb), connected to the NestJS backend in `../backend`.

## Run
```bash
npm install
npm start
```

Set `EXPO_PUBLIC_API_URL` (for example `http://192.168.1.50:3000/api`) when testing on a physical device. If the API is unreachable, the app falls back to matching local seed data so every screen stays interactive.

## Included Flows
1. **Onboarding:** Splash, Log in / Sign up (phone + social), SMS OTP Verification, Notification Permission
2. **Explore & Search:** Home Feed, Map View with price pins, Search Modal (Where / When / Who), Filters Modal with price histogram
3. **Listing Details:** Hero carousel, Guest favourite card, Host highlights, Sleeping arrangements, Amenities preview & full list, About this space modal, Location map preview, Reviews laurel & carousel
4. **Reviews:** Overview breakdown, Sort by modal, Searchable review list
5. **Booking:** Request to book (Trip, Total, Payment, Message host, Cancellation policy, Confirmation CTA) + Booking Calendar modal
6. **Trips & Reservation Details:** Reservation overview, Check-in/Checkout, Guests & Confirmation code, Payment & Support, House Rules modal
7. **Profiles & Tabs:** Host Profile modal with stats & confirmed info, Guest Profile, Wishlists, Inbox
