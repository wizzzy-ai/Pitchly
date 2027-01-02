# Pitchly

<div align="center">

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white)](https://mongoosejs.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)

**A full-stack football discovery and reservation project for the Codveda Technologies Full Stack Development Internship.**

[GitHub](https://github.com/wizzzy-ai) · [LinkedIn](https://www.linkedin.com/in/chisomfy-okorafor-569765397)

</div>

## Table of Contents

- [Project Introduction](#project-introduction)
- [Developer](#developer)
- [Completed and Planned Scope](#completed-and-planned-scope)
- [Three-Level Structure](#three-level-structure)
- [Internship Requirements Map](#internship-requirements-map)
- [Architecture](#architecture)
- [MongoDB Models](#mongodb-models)
- [Authentication and Authorization](#authentication-and-authorization)
- [Real-Time Notifications](#real-time-notifications)
- [Role and Permission Matrix](#role-and-permission-matrix)
- [REST API Overview](#rest-api-overview)
- [Pitch Reservation Workflow](#pitch-reservation-workflow)
- [Match Discovery and Ticketing Status](#match-discovery-and-ticketing-status)
- [Folder Structure](#folder-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [MongoDB Atlas](#mongodb-atlas)
- [Seeding](#seeding)
- [Testing](#testing)
- [Responsive Design](#responsive-design)
- [Security](#security)
- [Screenshots](#screenshots)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Future Improvements](#future-improvements)
- [Documentation](#documentation)

## Project Introduction

Pitchly is a pitch discovery, match discovery, and pitch reservation concept
for football communities in Nigeria. It is built as a three-level internship
portfolio project:

| Level | Implementation | Storage |
|---|---|---|
| Level 1 | Vanilla HTML/CSS/JavaScript REST integration | In-memory seed data |
| Level 2 | React redesign, routing, MongoDB/Mongoose foundation, authentication | MongoDB-backed models plus Level 2 API services |
| Level 3 | Advanced reservation, availability, and ownership workflows | MongoDB `pitchly_level3` target |

The project objectives are to demonstrate REST API design, frontend/backend
integration, React application architecture, MongoDB data modeling,
authentication, protected resources, server-side validation, and concurrency
control for reservations.

## Developer

**Chisom Okorafor Wisdom**

- GitHub: [github.com/wizzzy-ai](https://github.com/wizzzy-ai)
- LinkedIn: [linkedin.com/in/chisomfy-okorafor-569765397](https://www.linkedin.com/in/chisomfy-okorafor-569765397)

The project was developed for the **Codveda Technologies Full Stack Development
Internship**.

## Completed and Planned Scope

### Completed or implemented in source

- Level 1 pitch and match CRUD REST APIs
- Level 1 Fetch API integration and pagination/filtering UI
- Level 2 React UI and route structure
- Mongoose `User`, `Pitch`, `Team`, and `Match` models
- Registration, login, `/me`, logout, HTTP-only cookies, JWT, bcrypt, CSRF, and rate limiting
- Protected `/account` route
- Level 3 pitch schedule and blocked-period fields
- Level 3 `Booking` and `ReservationSlot` models
- Level 3 availability, quote, customer booking, cancellation, and owner management routes
- Level 3 React booking review, confirmation, customer dashboard, and owner dashboard pages
- Level 3 match ticket category, ticket order, attendee, temporary-reservation and checkout source implementation
- Level 3 Socket.IO real-time rooms and notification source implementation
- Level 3 encrypted QR credentials, PDF tickets/receipts, scanner and attendance routes
- Level 3 notification model, unread count, read/delete endpoints and notification bell
- Level 3 admin layout and `/api/admin/stats` backend aggregation endpoint
- Level 3 Socket.IO server/client with user, owner, organizer, pitch, match and admin rooms
- Level 3 in-app notifications with unread badges and real-time toast events
- Level 3 admin overview UI and placeholder administration pages
- Step 16 payment simulator, individual digital tickets, QR credentials, PDF tickets, receipts, scanner and attendance source

### Partial

- Level 2 MongoDB is used for authentication models; pitch/match services in the inspected source still contain in-memory Level 1-style stores.
- Role values exist in the user model, but a complete partner application and administrative authorization system has not been verified.
- Owner and customer booking routes exist, but database-backed MongoDB verification is blocked by current Atlas DNS/connectivity.
- Postman coverage exists for Level 1 and a basic Level 3 collection; no complete verified Level 2/Level 3 automation suite was found.
- Several admin pages are placeholder interfaces; no complete application, suspension, reports or platform settings workflow was verified.
- Socket.IO notification source exists, but end-to-end real-time testing under MongoDB Atlas was blocked.

### Planned, not completed

The following development areas must not be presented as complete:

- Partner application approval system
- Administrative partner/user management
- Authorization audit log
- Secure administrator bootstrap verification
- Partner application and approval backend
- Administrator account suspension and audit workflows
- Permanent Level 2 pitch/match MongoDB CRUD
- Live database verification for ticket inventory and payment settlement
- Real match ticket payment or real financial processing
- QR ticket physical admission testing
- Complete admin pages for pitches, matches, reports and settings
- Advanced dashboards beyond the implemented source

## Three-Level Structure

### Level 1 — Foundation

Level 1 uses a static HTML/CSS/JavaScript frontend and Express backend.
It provides pitch/match CRUD, filtering, pagination, order-by-date behavior,
mock-free API consumption, loading states, details pages, and Postman tests.
Data is intentionally reset when the backend restarts.

See [Level 1 README](level-1/README.md).

### Level 2 — React and Authentication

Level 2 uses React, Vite, React Router, Tailwind CSS, Motion, Lucide icons,
MongoDB/Mongoose, JWT cookies, bcrypt, and CSRF protection. It includes login,
registration, current-user restoration, protected account UI, pitch/match pages,
and authentication documentation.

See [Level 2 README](level-2/README.md).

### Level 3 — Reservations

Level 3 is an independent application on ports `5174` and `5002`. It adds pitch
schedules, blocked periods, booking models, reservation slots, availability,
server-side pricing, customer booking dashboards, and owner booking controls.

See [Level 3 README](level-3/README.md).

## Internship Requirements Map

| Step range | Requirement | Current state |
|---|---|---|
| 1–7 | Project foundation and frontend structure | Implemented |
| 8–10 | REST APIs and Level 1 integration | Implemented and covered by 22 Level 1 backend tests |
| 11 | Level 2 authentication | Implemented in source; live database verification blocked by Atlas connectivity |
| 12 | Role authorization and partner applications | Partially defined; not verified complete |
| 13 | Advanced React authentication/dashboard foundations | Partial |
| 14 | Pitch reservation system | Implemented in source; MongoDB seeding/concurrency tests blocked |
| 15 | Match ticketing and temporary reservations | Implemented in source; MongoDB inventory tests blocked |
| 16 | Simulated payments, QR tickets and stadium verification | Implemented in source; database and physical scanner tests blocked |
| 17 | Real-time communication | Socket.IO and notification source implemented; live multi-client testing blocked |
| 18 | Advanced availability and analytics | Partial |
| 19 | Revenue and financial/admin analytics | Partial admin stats source; reports/settings incomplete |
| 20 | Deployment and final verification | Planned; no public deployment |

## Architecture

```mermaid
flowchart LR
  Browser[React or Vanilla Frontend] --> API[Express REST API]
  API --> Auth[JWT Cookie and CSRF Middleware]
  Auth --> Models[Mongoose Models]
  Models --> Mongo[(MongoDB Atlas or Local MongoDB)]
  API --> Price[Availability and Pricing Services]
  Price --> Slots[Reservation Slot Collection]
```

### Level 1 architecture

```mermaid
flowchart LR
  HTML[Five HTML Pages] --> Fetch[Fetch API Wrapper]
  Fetch --> Express[Express REST API]
  Express --> Store[In-Memory Pitch and Match Arrays]
```

### Level 2 architecture

```mermaid
flowchart LR
  React[React Routes and AuthContext] --> API[Credential-enabled Fetch]
  API --> Cookie[HTTP-only JWT Cookie]
  Cookie --> Middleware[Authentication Middleware]
  Middleware --> User[(Mongoose User Collection)]
  API --> PitchMatch[Pitch and Match Services]
```

### Level 3 reservation architecture

```mermaid
sequenceDiagram
  actor Customer
  participant UI as Pitch Details UI
  participant API as Express API
  participant Service as Booking Service
  participant DB as MongoDB

  Customer->>UI: Select date, start time and duration
  UI->>API: GET availability
  API->>DB: Read pitch, schedule, blocks and active bookings
  API-->>UI: Available/booked/blocked/past slots
  UI->>API: POST quote
  API-->>UI: Server-calculated amount
  UI->>API: POST booking
  API->>DB: Transaction: create slots and booking
  DB-->>API: Success or unique-index conflict
  API-->>UI: Confirmation or HTTP 409
```

## MongoDB Models

### Level 2

- `User`: first name, last name, normalized email, password hash, role,
  verification state, active state, session version, timestamps.
- `Pitch`: venue details, owner reference, price, capacity, facilities,
  availability and timestamps.
- `Match`: teams, competition, stadium, location, kickoff date/time,
  ticket categories, status and organizer reference.
- `Team`: team name, short name, logo and location.

### Level 3

- `User`: authentication identity and role.
- `Pitch`: pitch fields plus opening/closing times, interval, duration limits,
  advance window, operating days, weekly hours and blocked periods.
- `Booking`: immutable customer, owner, pitch, time, price, status, payment,
  notes and cancellation fields.
- `ReservationSlot`: pitch, slot start, booking reference and release state.
- `Team` and `Match`: match discovery models copied into Level 3.
- `Payment`: simulated transaction and settlement history.
- `Ticket`: individual attendee ticket with encrypted QR credential hash/material.
- `TicketOrder`: match ticket prices, attendees, inventory reservation and status.
- `Notification`: deduplicated user notification with read state and action path.

### Relationships

```mermaid
erDiagram
  USER ||--o{ PITCH : owns
  USER ||--o{ MATCH : organizes
  USER ||--o{ BOOKING : creates
  PITCH ||--o{ BOOKING : receives
  PITCH ||--o{ RESERVATION_SLOT : reserves
  BOOKING ||--o{ RESERVATION_SLOT : references
  TEAM ||--o{ MATCH : "home or away"
```

## Authentication and Authorization

Level 2 and Level 3 include the following authentication pieces:

- bcrypt password hashing
- JWT signing and verification restricted to HS256
- HTTP-only authentication cookies
- Session invalidation through `sessionVersion`
- Login/registration rate limiting
- CSRF tokens for state-changing requests
- Helmet security headers
- Credential-enabled CORS
- 100 KB JSON request limit
- Request-key sanitization
- Protected React account route

Registration defaults to `USER`. The source includes role values but the
complete partner application and role-approval workflow has not been verified.

## Real-Time Notifications

Level 3 initializes Socket.IO alongside the Express server. Authenticated
connections join private user rooms and role rooms:

- `user:{userId}`
- `owner:{ownerId}`
- `organizer:{organizerId}`
- `pitch:{pitchId}`
- `match:{matchId}`
- `admin`

The notification model supports deduplicated event IDs, priorities, resource
links and unread state. The React app provides a notification context, bell,
toast events and Socket.IO client hooks.

Live database and multi-client real-time behavior is not verified while MongoDB
Atlas DNS is unavailable.

## Role and Permission Matrix

| Capability | USER | PITCH_OWNER | EVENT_ORGANIZER | ADMIN |
|---|---:|---:|---:|---:|
| Browse pitches and matches | Yes | Yes | Yes | Yes |
| Register/login/account | Yes | Yes | Yes | Yes |
| Create pitch | Partial/Level 3 only | Implemented route source | No | Implemented route source |
| Manage owned pitches | No | Implemented source for own resources | No | Implemented source |
| Create match | No | No | Implemented source | Implemented source |
| Manage owned matches | No | No | Implemented source | Implemented source |
| Submit partner application | Not implemented | N/A | N/A | N/A |
| Approve partner applications | No | No | No | No verified application workflow |
| Manage users | No | No | No | Admin overview/source only |
| Customer booking routes | Implemented | Implemented | Implemented | Implemented |
| Owner booking routes | No | Implemented source | Implemented source | Implemented source |
| Socket notifications | Implemented | Implemented | Implemented | Implemented |
| QR verification and check-in | No | No | Implemented source | Implemented source |

## REST API Overview

### Level 1

| Method | Endpoint |
|---|---|
| GET | `/api/health` |
| GET/POST | `/api/pitches` |
| GET/PATCH/DELETE | `/api/pitches/:id` |
| GET/POST | `/api/matches` |
| GET/PATCH/DELETE | `/api/matches/:id` |

### Level 2

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/health` | Public |
| GET | `/api/pitches`, `/api/pitches/:id` | Public discovery |
| GET | `/api/matches`, `/api/matches/:id` | Public discovery |
| GET | `/api/auth/csrf` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |
| POST | `/api/auth/logout` | Authenticated |

### Level 3

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/pitches/:id/availability?date=YYYY-MM-DD` | Public |
| POST | `/api/bookings/quote` | Authenticated |
| POST | `/api/bookings` | Authenticated |
| GET | `/api/bookings/mine` | Authenticated |
| GET | `/api/bookings/:id` | Authorized customer/admin |
| PATCH | `/api/bookings/:id/cancel` | Customer |
| GET | `/api/owner/bookings` | Owner/admin source |
| GET | `/api/owner/bookings/:id` | Owner/admin source |
| PATCH | `/api/owner/bookings/:id/cancel` | Owner/admin source |
| PATCH | `/api/owner/bookings/:id/complete` | Owner/admin source |
| PATCH | `/api/owner/bookings/:id/no-show` | Owner/admin source |
| GET/PATCH | `/api/pitches/:id/schedule` | Owner/admin source |
| POST | `/api/pitches/:id/blocked-periods` | Owner/admin source |
| DELETE | `/api/pitches/:id/blocked-periods/:blockId` | Owner/admin source |
| POST | `/api/payments/initiate` | Authenticated |
| POST | `/api/payments/:id/simulate` | Authenticated |
| GET | `/api/payments/mine` | Authenticated |
| GET | `/api/payments/:id/receipt/pdf` | Authorized customer |
| GET | `/api/tickets/mine` | Authenticated |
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

## Pitch Reservation Workflow

1. Select a pitch.
2. Choose an Africa/Lagos date.
3. Load availability for that date.
4. Select a contiguous available start period.
5. Choose duration and player count.
6. Request a server-side price quote.
7. Review reservation details.
8. Confirm the booking.
9. Atomic transaction creates booking and slot records.
10. Unique pitch/slot index returns conflict if another request wins.

Booking cancellation checks the two-hour customer cutoff, changes the booking
status to `CANCELLED`, and removes reservation slots while preserving history.

## Match Discovery and Ticketing Status

Level 1 provides in-memory match listings and details.
Level 2 provides React match discovery and demonstration ticket selection.
Level 3 adds:

- match ticket categories with reserved/sold/available inventory fields
- temporary ticket orders and attendee records
- server-side ticket quote and inventory validation
- 10-minute reservation holds
- pending, confirmed, expired and cancelled order states
- payment simulator integration
- individual digital ticket records
- encrypted QR credentials
- PDF tickets and receipts
- organizer verification/check-in endpoints
- attendance aggregation and scanner UI

MongoDB database persistence and overselling/concurrency verification are
still blocked by current Atlas connectivity. Match payment remains simulation-only.

## Folder Structure

```text
Pitchly/
├── level-1/
│   ├── frontend/
│   ├── backend/
│   └── postman/
├── level-2/
│   ├── frontend/
│   └── backend/
├── level-3/
│   ├── frontend/
│   ├── backend/
│   ├── postman/
│   └── README.md
├── docs/
├── README.md
└── .gitignore
```

## Installation

Prerequisite: Node.js and npm.

```powershell
# Level 1
cd level-1/backend
npm install

# Level 2
cd ../../level-2/backend
npm install
cd ../frontend
npm install

# Level 3
cd ../../level-3/backend
npm install
cd ../frontend
npm install
```

Start each level on separate ports:

| Level | Frontend | Backend |
|---|---|---|
| 1 | `http://localhost:5500` | `http://localhost:5000` |
| 2 | `http://localhost:3000` | `http://localhost:5001` |
| 3 | `http://localhost:5174` | `http://localhost:5002` |

## Environment Variables

Never commit `.env` or real credentials.

### Level 1

```dotenv
PORT=5000
NODE_ENV=development
FRONTEND_ORIGINS=http://localhost:5500,http://127.0.0.1:5500
```

### Level 2

```dotenv
PORT=5001
NODE_ENV=development
MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER/pitchly
JWT_SECRET=replace-with-a-random-secret
JWT_EXPIRES_IN=1h
BCRYPT_ROUNDS=12
CLIENT_URL=http://localhost:3000
FRONTEND_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### Level 2 frontend

```dotenv
VITE_API_BASE_URL=http://localhost:5001/api
```

### Level 3

```dotenv
PORT=5002
NODE_ENV=development
MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER/pitchly_level3
JWT_SECRET=replace-with-an-independent-random-secret
JWT_EXPIRES_IN=1h
BCRYPT_ROUNDS=12
CLIENT_URL=http://localhost:5174
FRONTEND_ORIGINS=http://localhost:5174,http://127.0.0.1:5174
PAYMENT_MODE=simulation
QR_TICKET_SECRET=replace-with-a-separate-random-secret
```

Generate independent secrets locally:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## MongoDB Atlas

1. Create or use a MongoDB Atlas cluster.
2. Create database access credentials.
3. Add your local or VPN IP under Network Access.
4. Create separate database names for Level 2 and Level 3.
5. Set `MONGODB_URI` only in the ignored `.env`.
6. Verify the DNS SRV hostname is reachable before starting database-backed work.

Do not use or document a real password after it has been exposed. Rotate it first.

## Seeding

Level 1 and Level 2 contain demonstration seed data in source. Level 3 provides:

```powershell
cd level-3/backend
npm run seed
```

Seeding must be run only after MongoDB Atlas connectivity is restored.
Seed scripts avoid overwriting existing collections and do not create real users.

## Testing

### Level 1 backend tests

```powershell
cd level-1/backend
npm test
```

Only report the previously verified Level 1 result: 22 tests passed.
No Level 2 or Level 3 automated test suite has been fully verified.

### Frontend builds

```powershell
cd level-2/frontend
npm run build

cd ../../level-3/frontend
npm run build
```

### Postman

- Import [Level 1 collection](level-1/postman/Pitchly.postman_collection.json)
- Import [Level 1 environment](level-1/postman/Pitchly-Local.postman_environment.json)
- Import [Level 3 collection](level-3/postman/Pitchly-Level3.postman_collection.json)

Use temporary test accounts and records. Do not delete real records.

## Responsive Design

Level 2 and Level 3 use responsive React layouts. Expected verification widths
include 320, 375, 390, 430, 768, 1024, 1440, and 1920 pixels. Browser
automation and screenshots should be captured before claims of mobile pass.

## Security

- HTTP-only JWT cookies
- bcrypt password hashing
- JWT expiration
- Session-version revocation
- CSRF state-change protection
- Helmet security headers
- CORS origin allowlisting
- Express rate limits
- Request body limits
- MongoDB operator-key sanitization
- Server-side price and ownership validation
- Unique compound reservation slot index
- MongoDB transactions for booking creation/cancellation
- No JWT storage in localStorage

Raw database errors and password values must not be logged or returned.

## Screenshots

No verified project screenshots or browser automation recordings are currently
stored in the repository. Add screenshots only after a local or browser
automation session confirms the final UI.

## Known Limitations

- MongoDB Atlas DNS was unreachable during the most recent verification.
- Level 2 pitch/match services should not be assumed permanent because inspected
  source contains in-memory stores.
- Level 2 and Level 3 live authentication tests were not verified.
- No partner application approval or account suspension workflow was verified.
- Match ticket overselling, payment settlement and QR check-in are implemented
  in source but not database-verified.
- Several admin pages are placeholders: pitch and match management, reports,
  platform settings and audit data are not complete.
- The admin frontend route uses a localStorage role placeholder and must be
  hardened to rely exclusively on `/api/auth/me` and backend authorization.
- Level 3 database seeding and booking concurrency tests were not executed.
- Socket.IO notifications are not verified across multiple live clients.
- Physical camera scanning and PDF QR readability are not verified.
- No Level 2/Level 3 complete lint scripts were found.
- No license is currently claimed.

## Roadmap

| Step | Area | Status |
|---|---|---|
| 1–7 | Setup, design and UI foundation | Completed according to source |
| 8–10 | APIs and Level 1 integration | Completed and tested |
| 11 | Authentication | Implemented in source; database verification pending |
| 12 | Roles and partner applications | Planned/partial |
| 13 | Authentication dashboards | Partial |
| 14 | Pitch reservations | Implemented in source; database tests pending |
| 15 | Match ticketing | Implemented in source; MongoDB inventory tests pending |
| 16 | Simulated payments, QR tickets and PDF output | Implemented in source; database and physical QR tests pending |
| 17 | Real-time Socket.IO communication | Implemented in source; live database testing pending |
| 18 | Advanced admin and availability dashboard UI | Partial: admin layout/stats exist; several pages are placeholders |
| 19 | Revenue, attendance and reports | Partial: attendance/stats source exists; reports/audit/export workflows incomplete |
| 20 | Deployment and testing polish | Planned; no public deployment or complete automated suite |

## Future Improvements

- Complete MongoDB-backed Level 2 pitch/match services
- Complete role-based partner applications and approvals
- Add administrator audit records
- Implement permanent match inventory reservations
- Add payment provider abstraction without real payouts
- Complete database-backed QR ticket settlement and physical check-in testing
- Add Redis for horizontal Socket.IO scaling
- Add Redis or distributed caching if required
- Add automated end-to-end Playwright tests
- Add CI workflows and coverage reports
- Deploy using a documented staging environment only after environment review

## Documentation

- [Level 1 README](level-1/README.md)
- [Level 2 README](level-2/README.md)
- [Level 3 README](level-3/README.md)
- [API documentation](docs/api-documentation.md)
- [Authentication documentation](docs/authentication.md)
- [Booking system documentation](docs/booking-system.md)
- [Payment simulation documentation](docs/payment-simulation.md)
- [QR ticket documentation](docs/qr-ticket-system.md)
- [Stadium entry documentation](docs/stadium-entry-verification.md)
- [Ticketing system documentation](docs/ticketing-system.md)
- [Real-time communication documentation](docs/realtime-communication.md)
- [Project audit report](docs/STEP-19A-AUDIT-REPORT.md)
- [Level 1 demo guide](docs/level-1-demo-guide.md)
