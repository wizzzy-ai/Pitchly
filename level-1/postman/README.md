# Pitchly Postman Collection

A complete Postman test collection for the Pitchly Level 1 REST API
(football pitches + match ticketing).

## Files

| File | Purpose |
|---|---|
| `Pitchly.postman_collection.json` | The collection — 32 requests in 5 folders |
| `Pitchly-Local.postman_environment.json` | Environment with `baseUrl`, `pitchId`, `matchId` |

## Prerequisites

1. Node.js installed (see root `README.md`).
2. Backend dependencies installed:

   ```bash
   cd level-1/backend
   npm install
   ```

## Importing into Postman

1. Open Postman → **Import** button (top left).
2. Select both files:
   - `Pitchly.postman_collection.json`
   - `Pitchly-Local.postman_environment.json`
3. In the top-right environment dropdown, select **Pitchly Local**.

## Running the collection

1. Start the backend server in a separate terminal:

   ```bash
   cd level-1/backend
   npm run dev
   ```

   The API should be available at `http://localhost:5000`.

2. In Postman, open the **Pitchly API** collection.
3. Click the **Run** button (collection-level runner).
4. Optionally enable the **Pitchly Local** environment in the runner.
5. Click **Run Pitchly API**.

### Environment variables

| Variable   | Value                  | Set by                          |
|------------|------------------------|---------------------------------|
| `baseUrl`  | `http://localhost:5000`| Static (edit if port changes)   |
| `pitchId`  | *(empty)*              | Auto-captured by "Create pitch" |
| `matchId`  | *(empty)*              | Auto-captured by "Create match" |

The create requests store the generated UUIDs into `pitchId` / `matchId`,
which the get/update/delete requests then use. This means the collection
only ever modifies records it created — the original sample data is
never deleted.

## Collection folders

| Folder                | Contents                                                        |
|-----------------------|-----------------------------------------------------------------|
| 01 - Server Health    | `GET /`, `GET /api/health`                                      |
| 02 - Football Pitches | List, create (captures `pitchId`), get, PATCH, DELETE, 404 check |
| 03 - Football Matches | List, create (captures `matchId`), get, PATCH, DELETE, 404 check |
| 04 - Search and Filters | Pitch search/city/price/type, match location/status/competition, pagination |
| 05 - Error Handling   | Missing fields, negative price, invalid date/time, bad quantities, 404s, read-only fields, bad body, bad query param, unknown route |

## Assertions included

Every request has Postman test scripts (`pm.test`) asserting:

- Expected HTTP status codes (200/201/400/404)
- `success` flag and response messages
- Response structure (`data`, `pagination`, `errors` arrays)
- Filter correctness (e.g. every result matches the queried city)
- CRUD side effects (created IDs are UUIDs, PATCH changes persist,
  DELETE produces a subsequent 404)

## Running headlessly with Newman (optional)

[Newman](https://www.npmjs.com/package/newman) is the Postman CLI runner.
It is not a project dependency — run it via `npx`:

```bash
# 1. Start the backend first (separate terminal)
cd level-1/backend && npm run dev

# 2. From the repo root, run the collection
npx -y newman run level-1/postman/Pitchly.postman_collection.json \
  -e level-1/postman/Pitchly-Local.postman_environment.json
```

Newman exits non-zero if any assertion fails.

## Troubleshooting

- **`ECONNREFUSED` / connection errors** — the backend isn't running, or
  `baseUrl` doesn't match `PORT` in `level-1/backend/.env`.
- **`pitchId` / `matchId` unresolved (`{{pitchId}}`)** — run requests in
  order; the create requests must run before get/update/delete.
- **Validation tests failing** — check that the backend code matches the
  documented rules in `docs/api-documentation.md`.
