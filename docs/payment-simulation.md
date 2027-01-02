# Pitchly Payment Simulation

Step 16 uses an explicit backend-only demonstration simulator. It never
processes real money and never requests financial credentials.

## State flow

```mermaid
stateDiagram-v2
  [*] --> PENDING
  PENDING --> PROCESSING
  PROCESSING --> SUCCESSFUL
  PROCESSING --> FAILED
  PENDING --> CANCELLED
  PENDING --> EXPIRED
  SUCCESSFUL --> [*]
```

## Purchase resources

One payment may settle one `Booking` or one `TicketOrder`; never both.
Amounts are calculated by the server from stored reservation or order data.
The configured provider is `SIMULATOR`, and `simulationMode` is always true.

## Outcomes

Only the backend can apply `SUCCESS`, `FAIL`, `CANCEL`, or `TIMEOUT`.
Frontend controls request scenarios but cannot set payment status or inventory.

## Pitch bookings

New pitch bookings use a 10-minute temporary hold, represented by
`PENDING_PAYMENT`. Successful simulation confirms the booking and marks
payment as paid. Cancellation or expiration releases reserved slots.

## Match tickets

Successful simulation converts reserved ticket quantities to sold quantities,
issues individual `Ticket` records, and protects against duplicate issuance.
Failed payment preserves the ticket hold until expiry.

## Verification status

The source models and services exist. MongoDB Atlas connectivity was unavailable
during implementation, so payment settlement, ticket issuance, duplicate
payment, expiry and inventory tests could not be executed.
