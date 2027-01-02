# Pitchly Level 2 — React + Tailwind CSS

## Table of Contents

- [Overview](#overview)
- [Technologies](#technologies-installed)
- [Installation](#installation)
- [Startup](#startup-instructions)
- [Routes](#available-routes)
- [Authentication](#authentication-step-11)
- [Verified status](#verified-status)
- [Known gaps](#known-gaps)
- [Documentation](#documentation)

Level 2 of the Pitchly project, transitioning from vanilla HTML/CSS/JS to modern React with Tailwind CSS.

## Overview

Level 2 rebuilds the Pitchly frontend using:
- **React 18** — Functional components with hooks
- **Vite** — Fast build tool and dev server
- **React Router 6** — Client-side routing without page reloads
- **Tailwind CSS** — Utility-first CSS framework with Pitchly brand colors
- **Lucide React** — Icon library
- **Motion (Framer Motion)** — Animation library for smooth transitions

The Level 2 backend is a copy of Level 1's Express API, running on port 5001 to avoid conflicts.

## Technologies Installed

### Frontend
- `react@^18.3.1`
- `react-dom@^18.3.1`
- `react-router-dom@^6.28.0`
- `lucide-react@^0.460.0`
- `motion@^11.15.0`
- `tailwindcss@^3.4.17`
- `@vitejs/plugin-react@^4.3.4`
- `vite@^5.4.17`

### Backend
- Same as Level 1 (Express 5.3.0, CORS 2.8.6, dotenv 18.0.10)
- Configured to run on port 5001

## Installation

### Frontend
```bash
cd level-2/frontend
npm install
```

### Backend
```bash
cd level-2/backend
npm install
```

## Startup Instructions

### Frontend Development Server
```bash
cd level-2/frontend
npm run dev
```
The React app runs at `http://localhost:3000`

### Backend API Server
```bash
cd level-2/backend
node src/server.js
```
The Express API runs at `http://localhost:5001`

### Production Build
```bash
cd level-2/frontend
npm run build
npm run preview
```

## Environment Variables

### Frontend (.env)
Create `.env` in `level-2/frontend/`:
```
VITE_API_BASE_URL=http://localhost:5001/api
```

### Backend (.env)
Create `.env` in `level-2/backend/`:
```
PORT=5001
NODE_ENV=development
MONGODB_URI=your-mongodb-atlas-uri
JWT_SECRET=generated-local-secret
JWT_EXPIRES_IN=1h
BCRYPT_ROUNDS=12
CLIENT_URL=http://localhost:3000
FRONTEND_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

Do not commit `.env`. Generate a JWT secret locally with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Available Routes

| Path | Component | Description |
|------|-----------|-------------|
| `/` | Home | Hero, pitches, matches, how it works, CTA, FAQ |
| `/pitches` | Pitches | Pitch listings with search, filters, pagination |
| `/pitches/:id` | PitchDetails | Gallery, details, booking preview |
| `/matches` | Matches | Match listings with search, filters, pagination |
| `/matches/:id` | MatchDetails | Banner, teams, ticket selection, order summary |
| `*` | NotFound | 404 page |
| `/login` | Login | Sign in |
| `/register` | Register | Create account |
| `/account` | Account | Protected account page |

## React Architecture

### Components
Functional components receive data via `props` and use hooks like `useState`, `useEffect` for state and side effects.

### Custom Hooks
- `usePitches(filters)` — Fetches pitches with optional filters
- `usePitch(id)` — Fetches single pitch by ID
- `useMatches(filters)` — Fetches matches with optional filters
- `useMatch(id)` — Fetches single match by ID
- `useDebounce(value, delay)` — Debounces search input to reduce API calls

### State Management
Uses React's built-in hooks (`useState`, `useEffect`) for local state. No Redux needed for this scope.

### API Service
Centralized fetch wrapper in `src/services/api.js` that:
- Constructs requests to the Express backend
- Handles errors consistently
- Returns JSON responses
- Supports query parameters

## Features Implemented

### Homepage
- Hero section with Motion animations
- Popular pitches (fetched from API, first 3 available)
- Upcoming matches (fetched from API, first 2 upcoming)
- How It Works 3-step section
- Organizer CTA with coming-soon modal
- FAQ accordion

### Pitches Page
- Search with debouncing
- City, pitch type, surface type, availability filters
- Price range filters
- URL query parameter persistence
- Responsive grid layout
- Loading and empty states

### Matches Page
- Team search
- Competition, location, status filters
- Card-based match display
- URL query parameter persistence
- Loading and empty states

### Pitch Details
- Image gallery with thumbnail selection
- Full pitch information display
- Booking preview panel (sticky on desktop)
- Date and time slot selection
- Dynamic price calculation

### Match Details
- Stadium banner with overlay
- Team badges and names
- Match information grid
- Ticket category selection with quantity controls
- Dynamic order summary
- Available quantity validation
- Checkout button (disabled when no tickets selected)

## Animations

Implemented using Motion (Framer Motion):
- Page scroll reveals (`whileInView`)
- Staggered card entrances
- Hero section slide-in
- Mobile menu drawer
- FAQ accordion transitions
- Card hover effects

## Production Build Results

```
✓ built in 6.08s
dist/index.html                 0.46 kB | gzip: 0.29 kB
dist/assets/index-*.css         19.76 kB | gzip: 4.63 kB
dist/assets/index-*.js          322.59 kB | gzip: 99.59 kB
```

## Current Status

- ✅ React + Vite initialized
- ✅ Tailwind CSS configured with brand colors
- ✅ React Router 6 configured with all routes
- ✅ Base reusable components created
- ✅ Custom hooks for data fetching
- ✅ All pages implemented with API integration
- ✅ Level 2 backend copied and configured (port 5001)
- ✅ API service for frontend-backend communication
- ✅ Assets migrated from Level 1
- ✅ Motion animations added
- ✅ Production build succeeds
- ⏳ Full visual refinement for Step 10

## Authentication (Step 11)

The backend supports registration, login, current-user restoration and logout.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/auth/csrf` | Issue a CSRF token |
| POST | `/api/auth/register` | Create a regular USER account |
| POST | `/api/auth/login` | Authenticate and set an HTTP-only cookie |
| GET | `/api/auth/me` | Restore the authenticated profile |
| POST | `/api/auth/logout` | Revoke the current session and clear the cookie |

JWTs are signed with a backend-only secret, expire after one hour, and are
stored in an HTTP-only cookie. Passwords are hashed with bcrypt and never
returned by API responses. Login and registration are rate-limited.

See `docs/authentication.md` for the beginner-friendly flow and verification
limitations.

## Verified status

| Item | Actual status |
|---|---|
| React/Vite application | Implemented; Vite build completed |
| Public pitch/match React pages | Implemented |
| Authentication UI | Implemented |
| HTTP-only JWT cookie backend | Implemented in source |
| MongoDB `User` model | Implemented |
| Live registration/login/database test | Not verified; Atlas DNS was unreachable |
| Role authorization | Not completed into a verified partner/admin workflow |
| Partner application model | Not verified in source |
| Administrator model management | Not verified in source |
| Real database pitch/match CRUD | Inspecting source shows Level 1-style in-memory pitch/match services; not confirmed permanent |

## Step 10–11 status

- ✅ Premium React visual redesign and responsive routes are present.
- ✅ Authentication registration, login, `/me`, logout, cookies and protected UI are implemented in source.
- ⏳ MongoDB-backed registration/login persistence requires reachable Atlas DNS.
- ⏳ Partner application and role-approval workflows are outside the verified Step 11 scope.
- ⏳ Permanent Level 2 pitch/match database CRUD is not verified.

## Known gaps

- User roles exist in the Mongoose schema, but partner applications, partner
  approvals, role administration and audit logs are not verified complete.
- The pitch and match services in the inspected Level 2 backend are
  in-memory stores rather than persistent Mongoose services.
- Level 2 match ticket quantities are demonstration UI only; real ticket orders are in Level 3.
- The package scripts do not provide a complete lint command.
- A complete automated Level 2 test suite and Postman collection were not found.

## Documentation

- [Main Pitchly README](../README.md)
- [Authentication documentation](../docs/authentication.md)
- [Level 1 README](../level-1/README.md)
- [Level 3 README](../level-3/README.md)
