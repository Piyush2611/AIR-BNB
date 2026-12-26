# Airbnb Mobile App Reference Mapping

Reference source: `https://www.banani.co/references/apps/airbnb`

Total reference screens: **31 screens** grouped into **7 categories**.

## Design System
- **Primary / Accent (Rausch Coral-Magenta):** `#FF385C` / `#E31C5F`
- **Primary Ink / Secondary CTA:** `#222222`
- **Canvas:** `#FFFFFF`
- **Surface / Divider Band:** `#F7F7F7`
- **Track / Disabled:** `#EBEBEB` / `#DDDDDD`
- **Muted Text:** `#717171`
- **Unavailable / Input Border:** `#B0B0B0`
- **Radii:** Buttons/inputs `8px`, Cards `12–16px`, Sheets/elevated cards `24px`, Pills `9999px`
- **Bottom Tabs:** Explore, Wishlists, Trips, Inbox, Profile

## Screen-by-Screen Mapping

### 1. Onboarding (5 screens)
| # | Reference Screen | Mobile File | Backend Endpoint |
|---|------------------|-------------|------------------|
| 1 | Splash / Launch | `mobile/src/screens/onboarding/SplashScreen.tsx` | — |
| 2 | Log in or sign up (Empty) | `mobile/src/screens/onboarding/LoginScreen.tsx` | `POST /api/auth/request-otp` |
| 3 | Log in or sign up (Phone Input Active) | `mobile/src/screens/onboarding/LoginScreen.tsx` | `POST /api/auth/request-otp` |
| 4 | Confirm your number (SMS OTP) | `mobile/src/screens/onboarding/OtpVerificationScreen.tsx` | `POST /api/auth/verify-otp` |
| 5 | Turn on notifications? | `mobile/src/screens/onboarding/NotificationPermissionScreen.tsx` | `PATCH /api/auth/notifications` |

### 2. Searching and exploring (6 screens)
| # | Reference Screen | Mobile File | Backend Endpoint |
|---|------------------|-------------|------------------|
| 6 | Explore Home Feed | `mobile/src/screens/explore/ExploreScreen.tsx` | `GET /api/listings` |
| 7 | Explore Map View | `mobile/src/screens/explore/ExploreMapScreen.tsx` | `GET /api/listings/map` |
| 8 | Search Modal — Where to? | `mobile/src/screens/explore/SearchModalScreen.tsx` | `GET /api/listings/regions` |
| 9 | Search Modal — When's your trip? | `mobile/src/screens/explore/SearchModalScreen.tsx` | `GET /api/listings` |
| 10 | Search Modal — Who's coming? | `mobile/src/screens/explore/SearchModalScreen.tsx` | `GET /api/listings` |
| 11 | Filters Modal | `mobile/src/screens/explore/FiltersModalScreen.tsx` | `GET /api/listings/filters/meta` |

### 3. Listing details (7 screens)
| # | Reference Screen | Mobile File | Backend Endpoint |
|---|------------------|-------------|------------------|
| 12 | Listing Detail — Overview & Hero | `mobile/src/screens/listing/ListingDetailScreen.tsx` | `GET /api/listings/:id` |
| 13 | Listing Detail — Host Highlights & Translation | `mobile/src/screens/listing/ListingDetailScreen.tsx` | `GET /api/listings/:id` |
| 14 | Listing Detail — Sleeping Arrangements | `mobile/src/screens/listing/ListingDetailScreen.tsx` | `GET /api/listings/:id` |
| 15 | Listing Detail — Amenities & Location Map | `mobile/src/screens/listing/ListingDetailScreen.tsx` | `GET /api/listings/:id` |
| 16 | Listing Detail — Rating Laurel & Review Carousel | `mobile/src/screens/listing/ListingDetailScreen.tsx` | `GET /api/listings/:id/reviews` |
| 17 | About This Space (Modal) | `mobile/src/screens/listing/AboutSpaceModalScreen.tsx` | `GET /api/listings/:id` |
| 18 | Amenities Full List | `mobile/src/screens/listing/AmenitiesScreen.tsx` | `GET /api/listings/:id` |

### 4. Reviews (3 screens)
| # | Reference Screen | Mobile File | Backend Endpoint |
|---|------------------|-------------|------------------|
| 19 | Reviews Overview & Breakdown | `mobile/src/screens/reviews/ReviewsScreen.tsx` | `GET /api/listings/:id/reviews` |
| 20 | Reviews Sort By Dialog | `mobile/src/screens/reviews/ReviewsScreen.tsx` | `GET /api/listings/:id/reviews?sort=...` |
| 21 | Reviews Scrolled List | `mobile/src/screens/reviews/ReviewsScreen.tsx` | `GET /api/listings/:id/reviews?q=...` |

### 5. Booking (4 screens)
| # | Reference Screen | Mobile File | Backend Endpoint |
|---|------------------|-------------|------------------|
| 22 | Request to Book — Trip, Price & Payment | `mobile/src/screens/booking/RequestToBookScreen.tsx` | `POST /api/bookings/quote` |
| 23 | Request to Book — Message Host & Policy | `mobile/src/screens/booking/RequestToBookScreen.tsx` | `POST /api/bookings` |
| 24 | Request to Book — Confirmation CTA | `mobile/src/screens/booking/RequestToBookScreen.tsx` | `POST /api/bookings` |
| 25 | Booking Date Picker Calendar | `mobile/src/screens/booking/BookingCalendarModalScreen.tsx` | `POST /api/bookings/quote` |

### 6. Trip and reservation details (4 screens)
| # | Reference Screen | Mobile File | Backend Endpoint |
|---|------------------|-------------|------------------|
| 26 | Reservation Overview — Your Stay | `mobile/src/screens/trips/ReservationDetailsScreen.tsx` | `GET /api/bookings/:id` |
| 27 | Reservation Details — Guests, Code & Policy | `mobile/src/screens/trips/ReservationDetailsScreen.tsx` | `GET /api/bookings/:id` |
| 28 | Reservation Details — Payment & Support | `mobile/src/screens/trips/ReservationDetailsScreen.tsx` | `GET /api/bookings/:id` |
| 29 | House Rules (Modal) | `mobile/src/screens/trips/HouseRulesModalScreen.tsx` | `GET /api/bookings/:id` |

### 7. Profile (2 screens)
| # | Reference Screen | Mobile File | Backend Endpoint |
|---|------------------|-------------|------------------|
| 30 | Host Profile Card & Info | `mobile/src/screens/profile/HostProfileScreen.tsx` | `GET /api/profiles/hosts/:hostId` |
| 31 | Host Profile — Reviews & Confirmed Info | `mobile/src/screens/profile/HostProfileScreen.tsx` | `GET /api/profiles/hosts/:hostId` |

### Additional Tab Screens
- `mobile/src/screens/tabs/WishlistsScreen.tsx` (`GET /api/wishlists`, `POST /api/wishlists/:listingId/toggle`)
- `mobile/src/screens/tabs/TripsScreen.tsx` (`GET /api/bookings`)
- `mobile/src/screens/tabs/InboxScreen.tsx` (`GET /api/messages`, `POST /api/messages`)
- `mobile/src/screens/tabs/ProfileScreen.tsx` (`GET /api/auth/me`)
