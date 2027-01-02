# Pitchly Ticketing System

## Scope

Step 15 adds temporary match ticket reservations. It does not create paid
orders, successful payments, QR tickets, ticket scanning or refunds.
Orders remain `PENDING_PAYMENT` and `UNPAID` until a later payment stage.

## Data model

```mermaid
erDiagram
  USER ||--o{ TICKET_ORDER : creates
  MATCH ||--o{ TICKET_ORDER : receives
  MATCH ||--o{ TICKET_CATEGORY : contains
  TICKET_ORDER ||--|{ TICKET_ORDER_ITEM : contains
  TICKET_ORDER ||--|{ ATTENDEE : identifies
```

### Match ticket category

Each category may contain:

- stable category ID
- name
- description
- benefits
- price
- total quantity
- available quantity
- reserved quantity
- sold quantity
- maximum quantity per order
- active state

The category invariant is:

`totalQuantity = availableQuantity + reservedQuantity + soldQuantity`

### Ticket order

The `TicketOrder` stores a snapshot of match and category prices, total tickets,
integer minor-unit amounts, attendees, status, payment status, idempotency key,
and a server-authoritative 10-minute reservation expiration.

## Reservation workflow

```mermaid
sequenceDiagram
  actor Customer
  participant UI as Match and Checkout
  participant API as Ticket API
  participant DB as MongoDB

  Customer->>UI: Select categories and quantities
  UI->>API: POST /ticket-orders/quote
  API-->>UI: Server-calculated availability and price
  Customer->>UI: Enter attendees
  UI->>API: POST /ticket-orders
  API->>DB: Conditional inventory updates
  API->>DB: Create PENDING_PAYMENT order
  DB-->>API: Success or HTTP 409
  API-->>UI: 10-minute reservation
```

## Overselling protection

Reservation creation uses MongoDB transactions and conditional category updates:

- available quantity must be greater than or equal to the requested quantity
- all categories must succeed or the transaction rolls back
- duplicate category IDs are consolidated
- quantity limits are checked on the backend
- idempotency keys reuse an existing order
- prices are read from MongoDB rather than accepted from the browser

A unique order reference is generated and collisions are retried.

## Expiration

Orders expire 10 minutes after server creation. A transaction changes an overdue
order to `EXPIRED` and returns its reserved quantities to available quantities.
Expiration runs periodically and on backend restart, and is checked during
checkout/status requests. Browser countdown values do not control inventory.

## Cancellation

Customers can cancel pending reservations. The backend verifies ownership,
restores reserved quantities, and preserves the cancelled order history.
Repeated cancellation is rejected. Organizer match cancellation also releases
pending ticket reservations for that match.

## Security

- Authentication cookie required for order creation and private order access
- CSRF protection for state-changing requests
- Server-side price and inventory calculations
- Organizer role and match ownership checks
- Customer order ownership checks
- No card, payment, government ID, or sensitive identity data collection
- No payment status changes without a later authorized mechanism

## Verification status

The following source implementation exists:

- ticket category and order models
- ticket availability endpoint
- quote and reservation endpoints
- cancellation and expiration services
- My Tickets and organizer ticket routes
- match ticket selection and checkout UI

Database seeding, MongoDB persistence, concurrency, expiry, and inventory
restoration tests are not claimed because MongoDB Atlas DNS was unreachable
during verification.
