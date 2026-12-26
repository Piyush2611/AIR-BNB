# Team playbook

## Product direction
Start with a reliable Jaipur stays marketplace. Validate demand and host supply with real pilot users before expanding. The existing app is a development prototype.

## What works in this iteration

| Area | Flow | Location |
| --- | --- | --- |
| Discovery | Browse without login, search destination, select dates and guests, filter by amenities and total budget | Expo Explore and Search |
| Recommendations | Rank by review-weighted rating with a small boost for saved categories | Mobile app context |
| Availability | Search excludes overlapping pending and confirmed dated bookings. Submission checks overlap again | Booking API |
| Reservation | Reserve opens login when needed, then request screen with editable guests, dates, fee breakdown, per-guest cost and share summary | Expo booking flow |
| Host operations | Create and edit hosts and stays, approve or cancel requests, inspect monthly occupancy and booking value | Admin Users, Stays and Bookings |
| Pricing | Country-based display using USD base and exchange rates when available; occupancy-based price suggestions for review | Mobile and admin |
| Updates | Mobile refreshes listing data while active; admin changes appear on refresh | Listing feed |

Search uses a small set of amenity keywords such as pool, wifi, kitchen and parking. It is a local rule-based search. Example: Jaipur with pool. Enter an optional total trip budget in the displayed currency. Rate availability is required for a non-USD budget.

## How the booking flow runs

1. The mobile app loads active listings and requests unavailable listing IDs for the selected date range.
2. The guest chooses a stay and taps Reserve. The existing login flow returns to the selected stay's request screen.
3. The guest adjusts dates and guest count and reviews the estimated total. The API calculates nights and totals from the listing at submission.
4. The API checks overlaps and creates a pending request. Pending and confirmed requests hold the dates. Checkout is exclusive, so the next guest may check in that day.
5. Admin approves or cancels in Bookings. Cancellation releases the dates. The monthly host calendar reports confirmed occupancy and the full value of bookings touching the month.

## Data and operating notes

- PostgreSQL is recommended for persistent bookings. The memory fallback loses changes on restart and cannot coordinate multiple server instances.
- New bookings store ISO dates in the existing check-in and checkout label columns. Older bookings with text-only dates are excluded from availability and the calendar. Review and reconcile those records before using real inventory.
- Price suggestions use confirmed occupancy for the selected month. They are estimates and require an admin to edit the stay price. The displayed booking value is not a host payout.
- Exchange rates come from ExchangeRate-API and may be delayed. USD is the stored base. If rates are unavailable, the app shows USD. Confirm the provider's terms before launch.
- The share button sends a text summary through the device share sheet. Shared voting and collaborative editing are future work.

## Team ownership

| Owner | Next deliverable | Acceptance |
| --- | --- | --- |
| Product | Pilot scope and guest interviews | Record booking completion and reasons for abandonment |
| Mobile | Device tests for search, date edits, login and booking | Test on Android and iOS with slow connections |
| Backend | Persistent booking integration tests and date reconciliation | Concurrent requests cannot reserve the same stay |
| Operations | Host onboarding and listing quality | Confirm photos, amenities and cancellation terms with each host |
| Design | Usability sessions and accessible controls | Observe guests finding and requesting a stay |
| Business | Host supply, fees and support policy | Agree commission, refunds and escalation ownership |

## Before accepting real customers

The current login and booking screens use a shared demo session. Real customer and host accounts, per-account bookings and host permissions need a production implementation. No payment processor, payouts, refunds, verified property checks, live map tiles, actual message delivery, collaborative voting or local experience inventory is integrated. Choose providers and define the operating policies before launch. The admin dashboard is the host operations prototype.

## Local verification

Run the backend, admin and Expo using the root README. Run the date tests from the backend directory with `node --test test/booking-dates.test.cjs`. Run `npm run typecheck` in each project. For an end-to-end pilot, select future dates, request one stay, confirm it in admin, then search the same dates again. Check that a non-overlapping range remains available. Use a test database for booking trials.

## Metrics to review weekly

Track search-to-request conversion, approval rate, cancellations, repeat bookings, host response time and app load time. Instrument events and define retention and consent before collecting analytics.
