# Pitchly Level 2 — React + Tailwind CSS

Level 2 of the Pitchly project, transitioning from vanilla HTML/CSS/JS to modern React with Tailwind CSS.

## Overview

Level 2 rebuilds the Pitchly frontend using:
- **React 18** — Functional components with hooks
- **Vite** — Fast build tool and dev server
- **React Router 6** — Client-side routing without page reloads
- **Tailwind CSS** — Utility-first CSS framework with Pitchly brand colors
- **Lucide React** — Icon library
- **Motion (Framer Motion)** — Animation library (ready for Step 9)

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
- Same as Level 1 (Express, CORS, dotenv)
- Configured to run on port 5001

## Folder Structure

```
level-2/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/          # Images, icons, logo
│   │   ├── components/
│   │   │   ├── common/      # Button, Container, Badge, etc.
│   │   │   ├── layout/      # Navbar, Footer
│   │   │   ├── pitches/     # Pitch-specific components
│   │   │   └── matches/     # Match-specific components
│   │   ├── pages/           # Route components
│   │   ├── layouts/         # Page layout wrappers
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API service
│   │   ├── context/         # React context providers
│   │   ├── utils/           # Helper functions
│   │   ├── routes/          # Route definitions
│   │   ├── styles/          # CSS entry point
│   │   ├── App.jsx          # Root component
│   │   └── main.jsx         # Entry point
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── vite.config.js
└── backend/
    ├── src/                 # Express API (copied from Level 1)
    ├── .env.example
    └── package.json
```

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
```

## Available Routes

| Path | Component | Description |
|------|-----------|-------------|
| `/` | Home | Welcome page |
| `/pitches` | Pitches | Pitch listings page |
| `/pitches/:id` | PitchDetails | Individual pitch details |
| `/matches` | Matches | Match listings page |
| `/matches/:id` | MatchDetails | Individual match details |
| `*` | NotFound | 404 page |

## API Service

Located at `src/services/api.js`:

- `api.getHealth()` — Check backend health
- `api.getPitches(params)` — List pitches with filters
- `api.getPitchById(id)` — Get single pitch
- `api.getMatches(params)` — List matches with filters
- `api.getMatchById(id)` — Get single match

## Design Tokens (Tailwind)

### Colors
- `primary-emerald`: `#00854A`
- `primary-dark`: `#005C32`
- `brand-black`: `#071C12`
- `brand-white`: `#FFFFFF`
- `brand-light`: `#F5F9F6`
- `brand-text`: `#64746B`
- `brand-border`: `#DCE8E0`
- `brand-accent`: `#E8F5E9`

### Typography
- Headings: Plus Jakarta Sans
- Body: Inter

### Components
- `rounded-card`: 16px
- `rounded-btn`: 8px
- `shadow-card`: Default card shadow
- `shadow-card-hover`: Hover card shadow

## Key Concepts

### React Components
Functional components receive data via `props` and use hooks like `useState`, `useEffect` for state and side effects. Example:

```jsx
function Button({ children, onClick }) {
  return <button onClick={onClick}>{children}</button>
}
```

### React Router
Client-side routing allows navigation without full page reloads. Dynamic routes use `:id` to capture parameters:

```jsx
<Route path="/pitches/:id" element={<PitchDetails />} />
// In component: const { id } = useParams()
```

### Tailwind CSS
Utility classes style elements directly in JSX. Example:

```jsx
<div className="bg-primary-emerald text-white rounded-btn p-4">
  Styled div
</div>
```

## Current Status

- ✅ React + Vite initialized
- ✅ Tailwind CSS configured with brand colors
- ✅ React Router 6 configured with all routes
- ✅ Base reusable components created
- ✅ Level 2 backend copied and configured (port 5001)
- ✅ API service for frontend-backend communication
- ✅ Assets migrated from Level 1
- ✅ Production build succeeds
- ⏳ Full page designs coming in Step 9

## Next Steps

Step 9 will implement the complete visual redesign using the components built here, with motion animations and full feature parity with Level 1.
