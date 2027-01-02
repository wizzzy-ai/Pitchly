# Pitchly QR Ticket System

## Ticket credentials

Each purchased ticket receives a unique cryptographically random opaque
credential. The database stores only:

- a SHA-256 lookup hash
- an AES-256-GCM encrypted credential
- a random IV
- a GCM authentication tag

The credential is never logged or returned to ordinary API responses.
The QR code is generated locally by the backend and is included in PDF
output. No external QR service is used.

## Ticket lifecycle

```mermaid
stateDiagram-v2
  [*] --> VALID
  VALID --> USED
  VALID --> CANCELLED
  VALID --> EXPIRED
  VALID --> REVOKED
```

## Verification

Verification checks the credential hash, match ownership, ticket status,
payment success, order confirmation, match state and entry window.
Preview requests do not consume a ticket.

Check-in uses a conditional atomic update from `VALID` to `USED`. A second
check-in sees the ticket as already used.

## PDF behavior

Individual and multipage PDF ticket downloads are protected by authentication
and private no-store headers. PDF output uses a maintained PDF library and
locally generated QR codes. The ticket PDF labels the admission as a demonstration.
