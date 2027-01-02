# Pitchly Level 1 Demonstration Guide

## Recording setup

Use an unobstructed 16:9 desktop recording. Keep the browser and terminal
visible, close unrelated tabs, and confirm both servers are running before
starting.

## 1. Introduction

- Explain Pitchly, the vanilla frontend, Express API, and in-memory Level 1 scope.
- Show the repository folders and mention that Level 2 and Level 3 are untouched.

## 2. Frontend homepage

- Open `http://127.0.0.1:5500/index.html`.
- Show the three backend-provided pitch cards.
- Show upcoming matches and the lowest available ticket price.
- Open one pitch details page and one match details page.

## 3. Pitches filtering

- Open `pitches.html`.
- Demonstrate search, city, pitch type, surface, price, availability, sorting,
  and pagination.
- Wait for the 300 ms debounce and show an empty result plus Clear Filters.

## 4. Matches filtering

- Open `matches.html`.
- Demonstrate team search, competition, location, date, status, and pagination.
- Show Africa/Lagos date and kickoff formatting.

## 5. Error handling

- Stop the backend temporarily.
- Refresh a frontend page and show the friendly server unavailable state.
- Click Retry after restarting the backend.
- Open a details page with an invalid ID and show the not-found state.

## 6. REST API and CRUD

Using Postman or a terminal, create a clearly temporary pitch. Show the generated
UUID, update its price, refresh the website, and confirm the new price appears.
Delete the temporary pitch and verify it returns 404.

Repeat the process for a temporary match: create it, update status or kickoff,
verify it is available in the match list/detail view, delete it, and confirm 404.

Never delete original sample records.

## 7. Postman

- Import the collection and local environment.
- Run the Server Health, pitch CRUD, match CRUD, filters, and error folders.
- Point out that create requests capture temporary IDs and delete requests clean
  up the created records.

## 8. Backend tests

In the backend folder run:

```powershell
npm test
```

Explain that the 22-test suite uses Node's built-in test runner and checks health,
CORS, pitch/match CRUD, validation, filtering, sorting, and pagination.

## 9. Closing

- Summarize the five frontend pages.
- Explain that Fetch sends HTTP requests to Express and JSON responses populate the UI.
- Note that storage is in-memory and demo booking/payment behavior remains unfinished
  until later levels.
- End with both servers running locally.
