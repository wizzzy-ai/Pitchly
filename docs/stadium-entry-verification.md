# Pitchly Stadium Entry Verification

## Scanner workflow

```mermaid
sequenceDiagram
  actor Organizer
  participant Scanner as Scanner UI
  participant API as Verification API
  participant DB as MongoDB

  Organizer->>Scanner: Select match and start camera
  Scanner->>API: POST credential preview
  API->>DB: Verify hash, ownership, payment and status
  DB-->>API: Eligibility result
  API-->>Scanner: Preview result
  Organizer->>API: POST check-in
  API->>DB: Atomically VALID to USED
  DB-->>API: Approved or already used
```

## Organizer authorization

Only an event organizer assigned to the selected match or an administrator may
verify or check in tickets. Camera access requires HTTPS or localhost.

## Manual fallback

The scanner interface supports manual credential entry when a phone camera,
permission or scanner library is unavailable.

## Verification limitation

Physical camera and duplicate-admission testing were not executed because
MongoDB connectivity and a physical phone camera environment were unavailable.
