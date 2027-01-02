# Pitchly Level 3 - Reservation System

## Table of Contents

- [Technology](#technology)
- [Ports](#ports)
- [Installation](#installation)
- [Startup](#start)
- [Implemented reservation features](#implemented-reservation-features)
- [API routes](#key-api-routes)
- [Database isolation](#database-isolation)
- [Verification status](#verification-status)
- [Documentation](#documentation)

Level 3 is an independent advanced application for football pitch reservations.
It reuses the latest Pitchly React design and authentication patterns while
keeping all Level 1 and Level 2 data and source isolated.

## Technology

- React, Vite, React Router
- Express and Node.js
- MongoDB Atlas and Mongoose
- JWT HTTP-only cookie authentication
- MongoDB transactions and unique reservation-slot indexes

## Ports

- Frontend: `http://localhost:5174`
- Backend: `http://localhost:5002`
- API: `http://localhost:5002/api`

## Installation

```powershell
cd level-3/backend
npm install
cp .env.example .env
```

Set `MONGODB_URI` to a URI whose database name is `pitchly_level3`.
Generate a separate JWT secret:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Set `JWT_SECRET`, `JWT_EXPIRES_IN=1h`, and `BCRYPT_ROUNDS=12`.

```powershell
cd ../frontend
npm install
```

## Start

```powershell
cd level-3/backend
npm run dev
```

```powershell
cd level-3/frontend
npm run dev
```

Seed once MongoDB is reachable:

```powershell
cd level-3/backend
npm run seed
```

## Implemented reservation features

- Public pitch availability
- 60-minute demonstration slots
- Server-calculated NGN pricing
- Atomic booking creation using MongoDB transactions
- Unique compound pitch/slot index
- Idempotency-key reuse
- Customer booking dashboard and cancellation
- Owner booking dashboard
- Owner completion and no-show transitions
- Owner schedule and blocked-period management
- Booking confirmation and print/copy actions
- Match ticket category inventory fields
- 10-minute ticket reservation hold models and APIs
- Ticket order and attendee database models
- Ticket checkout and countdown UI
- Customer ticket dashboard
- Organizer ticket dashboard
- Atomic ticket inventory reservation service
- Automatic and checkout-triggered expiration processing
- Payment simulator for pitch bookings and ticket orders
- Payment, Ticket and simulation models
- Encrypted QR credential storage and local QR generation
- PDF ticket and receipt generation
- Stadium verification and conditional check-in endpoints
- Payment history and organizer attendance routes
- Socket.IO server and notification model
- Notification unread counts and read/delete APIs
- Notification bell, toast and Socket.IO client contexts
- Admin layout and `/api/admin/stats`
- Additional admin page routes for users, applications, pitches, matches, bookings, tickets, transactions, attendance, reports, audit logs and settings

## Key API routes

| Method | Path | Access |
|---|---|---|
| GET | `/api/pitches/:id/availability?date=YYYY-MM-DD` | Public |
| POST | `/api/bookings/quote` | Authenticated |
| POST | `/api/bookings` | Authenticated |
| GET | `/api/bookings/mine` | Authenticated |
| GET | `/api/bookings/:id` | Customer/authorized management |
| PATCH | `/api/bookings/:id/cancel` | Customer |
| GET | `/api/owner/bookings` | Owner |
| PATCH | `/api/owner/bookings/:id/cancel` | Owner |
| PATCH | `/api/owner/bookings/:id/complete` | Owner |
| PATCH | `/api/owner/bookings/:id/no-show` | Owner |
| GET | `/api/pitches/:id/schedule` | Owner |
| PATCH | `/api/pitches/:id/schedule` | Owner |
| POST | `/api/pitches/:id/blocked-periods` | Owner |
| DELETE | `/api/pitches/:id/blocked-periods/:blockId` | Owner |
| POST | `/api/payments/initiate` | Authenticated |
| POST | `/api/payments/:id/simulate` | Authenticated |
| GET | `/api/payments/mine` | Authenticated |
| GET | `/api/payments/:id` | Authorized customer |
| GET | `/api/payments/:id/receipt` | Authorized customer |
| GET | `/api/payments/:id/receipt/pdf` | Authorized customer |
| GET | `/api/tickets/mine` | Authenticated |
| GET | `/api/tickets/:id` | Authorized customer |
| GET | `/api/tickets/:id/pdf` | Authorized customer |
| GET | `/api/ticket-orders/:id/tickets/pdf` | Authorized customer |
| POST | `/api/tickets/verify` | Organizer/admin |
| POST | `/api/tickets/check-in` | Organizer/admin |
| GET | `/api/organizer/matches/:id/attendance` | Organizer/admin |
| GET | `/api/notifications` | Authenticated |
| GET | `/api/notifications/unread-count` | Authenticated |
| PATCH | `/api/notifications/:id/read` | Authenticated |
| PATCH | `/api/notifications/read-all` | Authenticated |
| GET | `/api/admin/stats` | Admin |
| GET | `/api/matches/:id/ticket-availability` | Public |
| POST | `/api/ticket-orders/quote` | Authenticated |
| POST | `/api/ticket-orders` | Authenticated |
| GET | `/api/ticket-orders/mine` | Authenticated |
| GET | `/api/ticket-orders/:id` | Authorized customer |
| GET | `/api/ticket-orders/:id/status` | Authorized customer |
| PATCH | `/api/ticket-orders/:id/cancel` | Customer |
| GET | `/api/organizer/ticket-orders` | Event organizer |
| GET | `/api/organizer/ticket-orders/:id` | Event organizer |
| GET | `/api/organizer/matches/:id/inventory` | Event organizer |
| PATCH | `/api/organizer/matches/:id/ticket-settings` | Event organizer |

## Verification status

The frontend production build and backend syntax checks passed. MongoDB Atlas
DNS was unreachable in the current environment, so database seeding, persistence,
concurrency, cancellation persistence, and real booking tests could not be
claimed as passed.

The servers remain available for manual inspection once MongoDB connectivity is
restored.

Step 16 source implementation includes simulated payments, Payment/Ticket
models, encrypted QR credentials, PDF generation, ticket verification,
check-in, and attendance routes. Database-backed payment, PDF QR readability,
and physical scanner tests remain unverified.

Step 17 source implementation includes Socket.IO rooms, notification
deduplication, unread counts, read/all-read actions and real-time frontend
contexts. Live multi-client notification testing remains unverified.

## Database isolation

Level 3 should use a database named `pitchly_level3`. The generated local `.env`
must be kept private and must not contain a credential reused in documentation.
This Level 3 app must not seed or modify the Level 2 database.

## Documentation

- [Main Pitchly README](../README.md)
- [Level 1 README](../level-1/README.md)
- [Level 2 README](../level-2/README.md)
- [Booking system documentation](../docs/booking-system.md)
- [Payment simulation documentation](../docs/payment-simulation.md)
- [QR ticket documentation](../docs/qr-ticket-system.md)
- [Stadium entry documentation](../docs/stadium-entry-verification.md)
- [Real-time communication documentation](../docs/realtime-communication.md)
- [Project audit report](../docs/STEP-19A-AUDIT-REPORT.md)
