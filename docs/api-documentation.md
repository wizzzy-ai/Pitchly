# Pitchly API Documentation

REST API for Pitchly — football pitch reservations and match ticketing.

- **Base URL (local):** `http://localhost:5000`
- **Format:** JSON request/response
- **Auth:** None yet (Level 1 development only — do not expose publicly)

## Running the server

```bash
cd level-1/backend
npm install
npm run dev      # development (nodemon, auto-restart)
# or
npm start        # node src/server.js
```

Environment variables (`.env`, see `.env.example`):

| Variable   | Default       | Description            |
|------------|---------------|------------------------|
| `PORT`     | `5000`        | Port the API listens on |
| `NODE_ENV` | `development` | Runtime environment     |
| `FRONTEND_ORIGINS` | `http://localhost:5500,http://127.0.0.1:5500` | Comma-separated browser origins allowed by CORS |

Only the configured frontend origins receive CORS permission. Requests without
an `Origin` header, such as Postman and local Node tests, remain usable.

## Response conventions

Success:

```json
{
  "success": true,
  "message": "Pitches retrieved successfully",
  "data": [],
  "pagination": { "page": 1, "limit": 10, "total": 8, "totalPages": 1 }
}
```

Error:

```json
{
  "success": false,
  "message": "Pitch not found"
}
```

Validation errors include an `errors` array:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["pricePerHour must be a non-negative number (NGN)"]
}
```

HTTP status codes: `200` OK, `201` Created, `400` Bad Request,
`404` Not Found, `500` Internal Server Error.

## Core endpoints

| Method | Path            | Description                    |
|--------|-----------------|--------------------------------|
| GET    | `/`             | Welcome message + API version  |
| GET    | `/api/health`   | Health check + timestamp       |

---

## Football Pitches — `/api/pitches`

### Pitch object

```json
{
  "id": "uuid",
  "name": "Lekki Pitch Hub",
  "description": "Floodlit artificial turf pitch",
  "location": "12 Admiralty Way, Lekki Phase 1",
  "city": "Lagos",
  "state": "Lagos",
  "pricePerHour": 15000,
  "capacity": 20,
  "pitchType": "5-a-side",
  "surfaceType": "Artificial Turf",
  "facilities": ["Floodlights", "Parking"],
  "images": ["https://example.com/img.jpg"],
  "isAvailable": true,
  "createdAt": "2026-12-15T10:00:00.000Z",
  "updatedAt": "2026-12-15T10:00:00.000Z"
}
```

Allowed `pitchType` values: `5-a-side`, `7-a-side`, `11-a-side`.
Allowed `surfaceType` values: `Natural Grass`, `Artificial Turf`, `Concrete`.

### Endpoints

| Method | Path                  | Description          |
|--------|-----------------------|----------------------|
| GET    | `/api/pitches`        | List pitches         |
| GET    | `/api/pitches/:id`    | Get one pitch        |
| POST   | `/api/pitches`        | Create a pitch       |
| PATCH  | `/api/pitches/:id`    | Update a pitch       |
| DELETE | `/api/pitches/:id`    | Delete a pitch       |

### List query parameters

| Param         | Type    | Description                                  |
|---------------|---------|----------------------------------------------|
| `search`      | string  | Matches name or location (case-insensitive)  |
| `city`        | string  | Exact city match (case-insensitive)          |
| `pitchType`   | enum    | `5-a-side`, `7-a-side`, `11-a-side`          |
| `surfaceType` | enum    | `Natural Grass`, `Artificial Turf`, `Concrete` |
| `isAvailable` | boolean | `true` or `false`                            |
| `minPrice`    | number  | Minimum `pricePerHour` (NGN)                 |
| `maxPrice`    | number  | Maximum `pricePerHour` (NGN)                 |
| `sort`        | enum    | `name-asc` (default), `name-desc`, `price-asc`, `price-desc` |
| `page`        | integer | Page number (default `1`)                    |
| `limit`       | integer | Items per page, max `100` (default `10`)     |

Examples:

```bash
curl "http://localhost:5000/api/pitches?city=Lagos&pitchType=5-a-side"
curl "http://localhost:5000/api/pitches?minPrice=10000&maxPrice=20000&page=1&limit=5"
curl "http://localhost:5000/api/pitches?search=lekki"
curl "http://localhost:5000/api/pitches?surfaceType=Artificial%20Turf&sort=price-asc&page=1&limit=6"
```

### Create pitch — `POST /api/pitches`

Required fields: `name`, `location`, `city`, `state`, `pricePerHour`,
`capacity`, `pitchType`, `surfaceType`. Optional: `description`,
`facilities`, `images`, `isAvailable`.

```bash
curl -X POST http://localhost:5000/api/pitches \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Pitch",
    "location": "1 Test Street, VI",
    "city": "Lagos",
    "state": "Lagos",
    "pricePerHour": 15000,
    "capacity": 20,
    "pitchType": "5-a-side",
    "surfaceType": "Artificial Turf",
    "facilities": ["Parking", "Floodlights"]
  }'
```

Response `201`:

```json
{ "success": true, "message": "Pitch created successfully", "data": { "id": "...", "...": "..." } }
```

### Update pitch — `PATCH /api/pitches/:id`

Send only the fields to change. `id`, `createdAt`, `updatedAt` are
read-only and rejected. `updatedAt` is set automatically.

```bash
curl -X PATCH http://localhost:5000/api/pitches/<id> \
  -H "Content-Type: application/json" \
  -d '{ "pricePerHour": 18000, "isAvailable": false }'
```

### Delete pitch — `DELETE /api/pitches/:id`

Returns `200` with a success message, or `404` if not found.

---

## Football Matches — `/api/matches`

### Match object

```json
{
  "id": "uuid",
  "homeTeam": "Lagos Leopards FC",
  "awayTeam": "Abuja Titans",
  "competition": "Pitchly Premier League",
  "stadium": "Lekki Recreational Stadium",
  "location": "Lagos",
  "matchDate": "2027-01-10",
  "kickoffTime": "17:00",
  "description": "Season opener fixture",
  "bannerImage": "https://example.com/banner.jpg",
  "status": "upcoming",
  "ticketCategories": [
    {
      "id": "uuid",
      "name": "Regular",
      "price": 2000,
      "totalQuantity": 5000,
      "availableQuantity": 5000
    }
  ],
  "createdAt": "2026-12-20T09:00:00.000Z",
  "updatedAt": "2026-12-20T09:00:00.000Z"
}
```

Allowed `status` values: `upcoming`, `live`, `completed`, `cancelled`.
Allowed ticket category `name` values: `Regular`, `Premium`, `VIP`, `VVIP`.
`kickoffTime` uses 24-hour `HH:MM` format (West Africa Time).

### Endpoints

| Method | Path                  | Description          |
|--------|-----------------------|----------------------|
| GET    | `/api/matches`        | List matches         |
| GET    | `/api/matches/:id`    | Get one match        |
| POST   | `/api/matches`        | Create a match       |
| PATCH  | `/api/matches/:id`    | Update a match       |
| DELETE | `/api/matches/:id`    | Delete a match       |

### List query parameters

| Param          | Type   | Description                                 |
|----------------|--------|---------------------------------------------|
| `search`       | string | Matches home or away team name              |
| `competition`  | string | Exact competition name (case-insensitive)   |
| `matchDate`    | date   | Exact date, `YYYY-MM-DD`                    |
| `location`     | string | Exact location (case-insensitive)           |
| `status`       | enum   | `upcoming`, `live`, `completed`, `cancelled`|
| `page`         | int    | Page number (default `1`)                   |
| `limit`        | int    | Items per page, max `100` (default `10`)    |

Match listing is ordered by kickoff date and time before pagination.
All filters are applied before page slicing.

```bash
curl "http://localhost:5000/api/matches?status=upcoming&competition=Pitchly%20Cup"
curl "http://localhost:5000/api/matches?search=leopards&matchDate=2027-01-10"
```

### Create match — `POST /api/matches`

Required: `homeTeam`, `awayTeam`, `competition`, `stadium`, `location`,
`matchDate`, `kickoffTime`, `status`, `ticketCategories`.

```bash
curl -X POST http://localhost:5000/api/matches \
  -H "Content-Type: application/json" \
  -d '{
    "homeTeam": "Test United",
    "awayTeam": "Demo Rovers",
    "competition": "Pitchly Premier League",
    "stadium": "Test Arena",
    "location": "Lagos",
    "matchDate": "2027-02-01",
    "kickoffTime": "18:00",
    "status": "upcoming",
    "ticketCategories": [
      { "name": "Regular", "price": 1000, "totalQuantity": 100, "availableQuantity": 100 },
      { "name": "VIP", "price": 5000, "totalQuantity": 20, "availableQuantity": 20 }
    ]
  }'
```

### Update match — `PATCH /api/matches/:id`

Partial update of writable fields only. `homeTeam` and `awayTeam` cannot
be set to the same value. `id`/`createdAt`/`updatedAt` are read-only.

---

## Validation rules (summary)

- Required fields must be present and non-empty.
- Prices must be non-negative numbers (NGN).
- `capacity`, `totalQuantity` must be positive integers;
  `availableQuantity` must be a non-negative integer **not exceeding**
  `totalQuantity`.
- `pitchType`, `surfaceType`, `status`, and ticket category `name` are
  restricted to the enums above.
- `matchDate` must be `YYYY-MM-DD`; `kickoffTime` must be `HH:MM` (24h).
- `homeTeam` and `awayTeam` cannot be identical.
- `id`, `createdAt`, `updatedAt` cannot be sent by clients — they are
  generated server-side.
- Unknown fields are rejected with `400`.
- Pagination params must be positive integers; `limit` max is `100`.

## Temporary in-memory storage

Level 1 stores pitches and matches in JavaScript arrays inside
`src/services/`. Data is seeded from `src/data/pitches.js` and
`src/data/matches.js` (8 sample pitches and 8 fictional matches each —
**all demonstration data, not real venues or official fixtures**).

Data is lost on server restart. A database (e.g. PostgreSQL) will replace
this in a later level.

## Running the tests

```bash
cd level-1/backend
npm test
```

Tests use Node's built-in test runner (`node:test`) and `fetch` — no
extra dependencies required.
