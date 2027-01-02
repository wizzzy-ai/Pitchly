# Pitchly Level 3 Booking System

## Architecture

```mermaid
flowchart LR
  A[React booking page] --> B[Availability API]
  B --> C[Availability service]
  C --> D[Pitch schedule]
  C --> E[Active bookings]
  C --> F[Blocked periods]
  A --> G[Booking quote API]
  G --> H[Server pricing]
  A --> I[Create booking API]
  I --> J[MongoDB transaction]
  J --> K[Unique reservation slots]
  J --> L[Booking document]
```

## Collections

- `Pitch`: pitch data and schedule configuration
- `Booking`: immutable historical reservation information
- `ReservationSlot`: one document for each reserved pitch time slot
- `User`: authenticated customer or pitch owner

## Availability

The availability service uses the pitch schedule, Africa/Lagos timezone, existing
confirmed/completed bookings, maintenance blocks, the advance booking window,
pitch availability, and the current time. It returns available, booked, blocked,
unavailable, or past states.

## Double-booking protection

A unique compound index on `{ pitch, slotStart }` prevents two active records
from occupying one fixed slot. Multi-hour reservations reserve every required
slot inside a MongoDB transaction together with the Booking document. A duplicate
slot insertion or overlapping booking aborts the transaction and returns HTTP
409. Cancellations remove the slot documents and preserve the Booking history.

## Pricing

The server stores integer minor units. A demonstration pitch at ₦20,000/hour for
two hours has a 2,000,000 minor-unit subtotal and the same total. Service fees
remain zero. Pitch owners cannot change the price stored on an existing booking.

## Cancellation

Customers may cancel confirmed reservations at least two hours before the start.
Owners must provide a cancellation reason. Cancellation removes reservation
slots atomically, sets booking status to `CANCELLED`, and records actor/time.
Repeated cancellations are rejected.

## Status transitions

- CONFIRMED: initial demonstration reservation
- CANCELLED: customer or owner cancellation
- COMPLETED: owner marks the booking complete after it ends
- NO_SHOW: owner marks a confirmed reservation as no-show

Payment remains `NOT_REQUIRED` for every Step 14 demonstration booking.

## Environment

Level 3 uses the separate MongoDB database name `pitchly_level3`, backend port
`5002`, and frontend port `5174`. It does not modify Level 1 or Level 2 data.

## Verification limitation

MongoDB Atlas DNS `querySrv ECONNREFUSED` prevented seeding and live booking,
concurrency, persistence, and cancellation tests in this environment. The source
implementation and frontend build are complete, but database-backed results must
not be reported as successful until connectivity is restored.
