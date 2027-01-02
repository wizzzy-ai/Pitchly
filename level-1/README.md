# Pitchly Level 1

## Table of Contents

- [Project overview](#project-overview)
- [Technologies](#technologies)
- [Folder structure](#folder-structure)
- [Installation and startup](#installation)
- [REST API](#rest-api)
- [Testing](#testing-results)
- [Known limitations](#known-limitations)
- [Documentation links](#documentation-links)

## Project overview

Pitchly Level 1 is a vanilla HTML, CSS, and JavaScript frontend integrated with
a Node.js and Express REST API. It allows users to browse football pitches and
matches, apply filters, paginate results, and open detail pages. Level 1 uses
demonstration data and in-memory storage; it does not implement authentication,
real bookings, payments, or a permanent database.

## Internship objectives

- Understand REST API design and Express routing.
- Use the native browser Fetch API for frontend/backend communication.
- Implement filtering, sorting, pagination, loading, and error states.
- Work with HTTP status codes, JSON responses, validation, and CORS.
- Test CRUD operations and document a complete local development workflow.

## Technologies

- Frontend: HTML5, CSS3, vanilla JavaScript modules
- Backend: Node.js, Express 5, ES modules
- API: REST with JSON
- Testing: Node.js `node:test`
- API testing: Postman collection and optional Newman

## Folder structure

```text
level-1/
├── frontend/
│   ├── assets/
│   ├── css/
│   ├── js/
│   │   ├── api.js
│   │   ├── home.js
│   │   ├── pitches.js
│   │   ├── matches.js
│   │   ├── pitch-details.js
│   │   └── match-details.js
│   ├── index.html
│   ├── pitches.html
│   ├── matches.html
│   ├── pitch-details.html
│   └── match-details.html
├── backend/
│   ├── src/
│   └── tests/
└── postman/
```

## Installation

Prerequisite: Node.js 24 or a compatible recent Node.js release.

```powershell
cd C:\Users\user\Desktop\pitchly\level-1\backend
npm install
```

## Frontend startup

Serve `level-1/frontend` with any static server, for example:

```powershell
cd C:\Users\user\Desktop\pitchly\level-1\frontend
python -m http.server 5500 --bind 127.0.0.1
```

Open `http://127.0.0.1:5500/index.html`. The frontend also expects CORS to allow
`http://127.0.0.1:5500`; `http://localhost:5500` is allowed by the default
configuration too.

## Backend startup

```powershell
cd C:\Users\user\Desktop\pitchly\level-1\backend
copy .env.example .env
npm run dev
```

The backend is available at `http://localhost:5000`. The API base used by the
frontend is `http://localhost:5000/api`. It can be overridden in a browser by
setting `window.PITCHLY_API_BASE_URL` before loading the page scripts.

Environment variables:

| Variable | Default |
|---|---|
| `PORT` | `5000` |
| `NODE_ENV` | `development` |
| `FRONTEND_ORIGINS` | `http://localhost:5500,http://127.0.0.1:5500` |

## REST API

See `docs/api-documentation.md` for complete request and response examples.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Server health |
| GET | `/api/pitches` | Filtered, sorted, paginated pitches |
| GET | `/api/pitches/:id` | One pitch |
| POST | `/api/pitches` | Create pitch |
| PATCH | `/api/pitches/:id` | Update pitch |
| DELETE | `/api/pitches/:id` | Delete pitch |
| GET | `/api/matches` | Filtered, sorted, paginated matches |
| GET | `/api/matches/:id` | One match |
| POST | `/api/matches` | Create match |
| PATCH | `/api/matches/:id` | Update match |
| DELETE | `/api/matches/:id` | Delete match |

Pitch list filtering supports `search`, `city`, `pitchType`, `surfaceType`,
`isAvailable`, `minPrice`, `maxPrice`, `sort`, `page`, and `limit`. Match
listing supports `search`, `competition`, `location`, `matchDate`, `status`,
`page`, and `limit`. Filters are applied before pagination.

## Frontend/backend communication

The browser imports `js/api.js`, which wraps `fetch()` in reusable functions.
For example, `getPitches({ city: 'Lagos' })` creates a URL with URLSearchParams,
requests `http://localhost:5000/api/pitches?city=Lagos`, and parses the JSON
response. The Express backend validates query parameters and returns a JSON
object containing `success`, `data`, and `pagination`. The frontend displays
loading and error states instead of falling back to mock data.

Requests use a timeout, honor cancellation for newer searches, and report
friendly network, HTTP, timeout, cancellation, and invalid-response states.

## Postman testing

Import both files from `level-1/postman`:

- `Pitchly.postman_collection.json`
- `Pitchly-Local.postman_environment.json`

Select the `Pitchly Local` environment and run the collection in order.
Create requests capture temporary IDs for get, update, delete, and 404 checks.

Optional headless run:

```powershell
npx -y newman run level-1/postman/Pitchly.postman_collection.json `
  -e level-1/postman/Pitchly-Local.postman_environment.json
```

## Features implemented

- API-backed homepage pitch and match cards
- Search, filters, sorting, and server pagination
- Debounced pitch/match team search
- Request cancellation for stale results
- Pitch and match detail pages
- Nigeria currency formatting
- Africa/Lagos date and kickoff formatting
- Ticket totals, availability limits, sold-out states, and status restrictions
- Skeleton/loading states, empty states, retry states, and image fallbacks
- Safe text rendering and URL-encoded detail IDs

## Testing results

Backend: 22 tests passed, 0 failed.

Additional live checks performed:

- Temporary pitch created, price updated, deleted, and confirmed 404.
- Temporary match created, status/kickoff updated, deleted, and confirmed 404.
- Backend stopped and confirmed connection refusal.
- Backend restarted.

The browser automation portion was not available after the environment
handoff, so visual Playwright assertions and Newman execution are not claimed.
Static frontend files and JavaScript syntax were checked locally.

## Known limitations

- Data is stored only in memory and resets on backend restart.
- Booking and checkout are demonstrations.
- Authentication is not implemented.
- Match banner and pitch images may use placeholders or external demonstration URLs.
- The frontend has no permanent database or deployment configuration.

## Documentation links

- [Main Pitchly README](../README.md)
- [Level 1 API Postman README](postman/README.md)
- [API documentation](../docs/api-documentation.md)
- [Level 1 demo guide](../docs/level-1-demo-guide.md)

