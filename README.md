# Pitchly

Pitchly is a full-stack web application for football pitch reservations and
football match ticketing. Users can discover available football pitches,
book time slots, browse upcoming matches, and purchase digital match tickets.

This project is being developed step-by-step as part of a Full Stack
Development Internship at Codveda Technologies.

## Project Structure

```
Pitchly/
├── level-1/
│   ├── frontend/    # React (or frontend) application code
│   └── backend/     # Express (or backend) API application code
├── level-2/         # Reserved for intermediate/full project work
├── level-3/         # Reserved for advanced/full project work
├── docs/            # Project documentation
├── README.md        # This file
└── .gitignore       # Git ignore rules
```

## Status

Step 4 — Express backend with CRUD REST APIs for football pitches and
matches (in-memory storage). See `docs/api-documentation.md` for the full
API reference.

## Backend Setup (`level-1/backend`)

### Prerequisites

- Node.js (v24+) and npm

### Installation

```bash
cd level-1/backend
npm install
```

### Environment variables

Copy `.env.example` to `.env` (already created for local development):

```bash
cp .env.example .env
```

| Variable   | Description                        | Default     |
|------------|------------------------------------|-------------|
| `PORT`     | Port the API server listens on     | `5000`      |
| `NODE_ENV` | Runtime environment                | `development` |

### Running the server

```bash
npm run dev    # development with nodemon (auto-restart)
npm start      # production-style run with node
```

The API will be available at `http://localhost:5000`.

### Endpoints

| Method | Path          | Description                        |
|--------|---------------|------------------------------------|
| GET    | `/`           | Welcome message and API version    |
| GET    | `/api/health` | Health check with timestamp        |

### Backend structure

```
level-1/backend/
├── src/
│   ├── config/env.js            # Loads environment variables
│   ├── controllers/             # Route handler logic
│   ├── middleware/              # Logger, 404 handler, error handler
│   ├── routes/                  # Route definitions (/api/*)
│   ├── services/                # Business logic (reserved)
│   ├── data/                    # Static/local data (reserved)
│   ├── app.js                   # Express app configuration
│   └── server.js                # Server entry point
├── .env                         # Local env vars (git-ignored)
├── .env.example                 # Safe-to-commit env template
└── package.json
```

## Tech Stack

- Frontend: React (planned)
- Backend: Node.js + Express (ES modules)
- Database: TBD
