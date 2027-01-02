# Pitchly Level 2 Authentication

## Overview

Authentication proves who a person is. Authorization, which is not completed in
Step 11, decides what that person may do. This step implements registration,
login, session restoration and logout while keeping public pitch and match
discovery accessible.

## Authentication flow

```mermaid
sequenceDiagram
  actor User
  participant React
  participant Express
  participant MongoDB

  User->>React: Opens login or registration
  React->>Express: GET /api/auth/csrf
  Express-->>React: CSRF cookie and token
  React->>Express: POST credentials with CSRF header
  Express->>MongoDB: Create or find user
  MongoDB-->>Express: Safe user record
  Express-->>React: HTTP-only authentication cookie
  React->>Express: GET /api/auth/me
  Express-->>React: Current safe user profile
```

## Registration

Public registration always creates a `USER` account. The backend rejects
privileged role, verification and activity fields supplied by the client.
Passwords require at least 15 characters, uppercase, lowercase, number and
symbol characters, and no more than 72 UTF-8 bytes.

## Login and cookies

The backend compares the submitted password with the stored bcrypt hash. It
never reveals whether an email exists. A JWT containing a user ID, role,
session version and expiration is placed in an HTTP-only cookie. A separate
non-sensitive CSRF cookie and header protect state-changing requests.

The React app uses `credentials: "include"` so browser cookies are sent to the
API. JWTs are not stored in localStorage or React state.

## Logout and session revocation

Logout increments the MongoDB `sessionVersion` for the user and clears the
authentication cookie. Previously issued JWTs with the old session version are
rejected by the authentication middleware.

## Security measures

- bcrypt password hashing
- JWT signature verification restricted to HS256
- One-hour JWT lifetime
- HTTP-only, SameSite cookies
- Login and registration rate limits
- Helmet security headers
- Explicit credential-enabled CORS origins
- CSRF tokens for state-changing requests
- Request body size limit
- Request key sanitization for MongoDB operator syntax
- Password, token and cookie values excluded from application logs

## Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | Backend port, normally `5001` |
| `NODE_ENV` | Development or production cookie behavior |
| `MONGODB_URI` | MongoDB Atlas or local MongoDB URI |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | Token lifetime, normally `1h` |
| `BCRYPT_ROUNDS` | bcrypt cost, normally `12` |
| `CLIENT_URL` | Frontend origin |
| `FRONTEND_ORIGINS` | Comma-separated CORS origins |

Never commit `.env` or display a real secret.

## Verification status

- Production React build completed successfully.
- Vite login and registration routes returned successfully on port `3000`.
- Backend health endpoint returned successfully on port `5001`.
- MongoDB Atlas DNS was unreachable from the current environment, so
  registration, login, `/api/auth/me`, logout and persisted-user checks could
  not be claimed.
- The backend remains running and public health responses remain available when
  MongoDB is unavailable.

## Testing once MongoDB is reachable

1. Start MongoDB-backed Atlas network/DNS access.
2. Restart the backend.
3. Open `http://localhost:3000/register`.
4. Create an isolated test account.
5. Refresh the browser and verify `/account` remains authenticated.
6. Logout and verify `/account` redirects to `/login`.
7. Repeat login, duplicate email, weak password and logout checks.
