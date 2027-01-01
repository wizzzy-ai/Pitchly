import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

let server;
let baseUrl;

const api = (path, options = {}) =>
  fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  }).then(async (res) => ({
    status: res.status,
    body: await res.json(),
    headers: Object.fromEntries(res.headers.entries()),
  }));

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://localhost:${server.address().port}`;
      resolve();
    });
  });
});

after(() => server.close());

// ---------- Existing endpoints ----------

test('GET / returns welcome message', async () => {
  const { status, body } = await api('/');
  assert.equal(status, 200);
  assert.equal(body.success, true);
  assert.equal(body.message, 'Welcome to Pitchly API');
});

test('GET /api/health returns healthy status', async () => {
  const { status, body } = await api('/api/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'healthy');
});

test('CORS allows configured local frontend origin only', async () => {
  const allowed = await api('/api/health', { headers: { Origin: 'http://localhost:5500' } });
  assert.equal(allowed.status, 200);
  assert.equal(allowed.headers['access-control-allow-origin'], 'http://localhost:5500');
  const rejected = await api('/api/health', { headers: { Origin: 'https://example.invalid' } });
  assert.equal(rejected.headers['access-control-allow-origin'], undefined);
});

test('unknown route returns JSON 404', async () => {
  const { status, body } = await api('/api/does-not-exist');
  assert.equal(status, 404);
  assert.equal(body.success, false);
});

// ---------- Pitch CRUD ----------

test('GET /api/pitches returns seed data with pagination', async () => {
  const { status, body } = await api('/api/pitches');
  assert.equal(status, 200);
  assert.equal(body.success, true);
  assert.ok(body.data.length >= 8);
  assert.equal(body.pagination.total, body.data.length);
});

test('GET /api/pitches/:id returns a single pitch', async () => {
  const { body: list } = await api('/api/pitches');
  const id = list.data[0].id;
  const { status, body } = await api(`/api/pitches/${id}`);
  assert.equal(status, 200);
  assert.equal(body.data.id, id);
});

test('GET /api/pitches/:id returns 404 for unknown id', async () => {
  const { status } = await api('/api/pitches/does-not-exist');
  assert.equal(status, 404);
});

test('POST /api/pitches creates a pitch', async () => {
  const payload = {
    name: 'Test Pitch Lagos',
    location: '1 Test Street, Victoria Island',
    city: 'Lagos',
    state: 'Lagos',
    pricePerHour: 20000,
    capacity: 30,
    pitchType: '7-a-side',
    surfaceType: 'Artificial Turf',
    facilities: ['Parking'],
  };
  const { status, body } = await api('/api/pitches', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  assert.equal(status, 201);
  assert.equal(body.data.name, payload.name);
  assert.ok(body.data.id);
  assert.ok(body.data.createdAt);
});

test('POST /api/pitches rejects missing required fields', async () => {
  const { status, body } = await api('/api/pitches', {
    method: 'POST',
    body: JSON.stringify({ name: 'Incomplete' }),
  });
  assert.equal(status, 400);
  assert.equal(body.success, false);
  assert.ok(body.errors.length > 0);
});

test('POST /api/pitches rejects negative price', async () => {
  const { status } = await api('/api/pitches', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Bad Price', location: 'X', city: 'Lagos', state: 'Lagos',
      pricePerHour: -5, capacity: 10, pitchType: '5-a-side', surfaceType: 'Concrete',
    }),
  });
  assert.equal(status, 400);
});

test('POST /api/pitches rejects invalid pitchType and client-sent id', async () => {
  const { status, body } = await api('/api/pitches', {
    method: 'POST',
    body: JSON.stringify({
      id: 'hacked-id', name: 'X', location: 'X', city: 'Lagos', state: 'Lagos',
      pricePerHour: 1000, capacity: 10, pitchType: '9-a-side', surfaceType: 'Concrete',
    }),
  });
  assert.equal(status, 400);
  assert.ok(body.errors.some((e) => e.includes('pitchType')));
  assert.ok(body.errors.some((e) => e.includes('id')));
});

test('PATCH /api/pitches/:id updates a pitch', async () => {
  const { body: list } = await api('/api/pitches');
  const id = list.data[0].id;
  const { status, body } = await api(`/api/pitches/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ pricePerHour: 99999, isAvailable: false }),
  });
  assert.equal(status, 200);
  assert.equal(body.data.pricePerHour, 99999);
  assert.equal(body.data.isAvailable, false);
  assert.equal(body.data.id, id);
});

test('PATCH /api/pitches/:id rejects read-only fields', async () => {
  const { body: list } = await api('/api/pitches');
  const id = list.data[0].id;
  const { status } = await api(`/api/pitches/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ createdAt: '1999-01-01' }),
  });
  assert.equal(status, 400);
});

test('DELETE /api/pitches/:id deletes a pitch', async () => {
  const created = await api('/api/pitches', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Delete Me', location: 'X', city: 'Ibadan', state: 'Oyo',
      pricePerHour: 5000, capacity: 10, pitchType: '5-a-side', surfaceType: 'Concrete',
    }),
  });
  const id = created.body.data.id;
  const del = await api(`/api/pitches/${id}`, { method: 'DELETE' });
  assert.equal(del.status, 200);
  const get = await api(`/api/pitches/${id}`);
  assert.equal(get.status, 404);
});

test('pitch search, filters and pagination work', async () => {
  const search = await api('/api/pitches?search=lekki');
  assert.ok(search.body.data.every((p) => p.name.toLowerCase().includes('lekki') || p.location.toLowerCase().includes('lekki')));

  const city = await api('/api/pitches?city=Abuja');
  assert.ok(city.body.data.every((p) => p.city === 'Abuja'));

  const type = await api('/api/pitches?pitchType=11-a-side');
  assert.ok(type.body.data.every((p) => p.pitchType === '11-a-side'));

  const surface = await api('/api/pitches?surfaceType=Concrete');
  assert.ok(surface.body.data.every((p) => p.surfaceType === 'Concrete'));

  const sortedByPrice = await api('/api/pitches?sort=price-asc');
  assert.deepEqual(
    sortedByPrice.body.data.map((p) => p.pricePerHour),
    [...sortedByPrice.body.data.map((p) => p.pricePerHour)].sort((a, b) => a - b),
  );
  const badSort = await api('/api/pitches?sort=invalid');
  assert.equal(badSort.status, 400);

  const avail = await api('/api/pitches?isAvailable=false');
  assert.ok(avail.body.data.every((p) => p.isAvailable === false));

  const price = await api('/api/pitches?minPrice=10000&maxPrice=20000');
  assert.ok(price.body.data.every((p) => p.pricePerHour >= 10000 && p.pricePerHour <= 20000));

  const page = await api('/api/pitches?page=1&limit=3');
  assert.equal(page.body.data.length, 3);
  assert.equal(page.body.pagination.limit, 3);

  const bad = await api('/api/pitches?page=abc');
  assert.equal(bad.status, 400);
});

// ---------- Match CRUD ----------

const validMatch = {
  homeTeam: 'Test United',
  awayTeam: 'Demo Rovers',
  competition: 'Pitchly Premier League',
  stadium: 'Test Arena',
  location: 'Lagos',
  matchDate: '2027-02-01',
  kickoffTime: '18:00',
  status: 'upcoming',
  ticketCategories: [
    { name: 'Regular', price: 1000, totalQuantity: 100, availableQuantity: 100 },
  ],
};

test('GET /api/matches returns seed data', async () => {
  const { status, body } = await api('/api/matches');
  assert.equal(status, 200);
  assert.ok(body.data.length >= 8);
});

test('POST /api/matches creates a match with ticket categories', async () => {
  const { status, body } = await api('/api/matches', {
    method: 'POST',
    body: JSON.stringify(validMatch),
  });
  assert.equal(status, 201);
  assert.equal(body.data.homeTeam, 'Test United');
  assert.ok(body.data.id);
  assert.ok(body.data.ticketCategories[0].id);
});

test('POST /api/matches rejects identical teams and bad quantities', async () => {
  const same = await api('/api/matches', {
    method: 'POST',
    body: JSON.stringify({ ...validMatch, awayTeam: 'Test United' }),
  });
  assert.equal(same.status, 400);

  const badQty = await api('/api/matches', {
    method: 'POST',
    body: JSON.stringify({
      ...validMatch,
      ticketCategories: [{ name: 'VIP', price: 500, totalQuantity: 10, availableQuantity: 50 }],
    }),
  });
  assert.equal(badQty.status, 400);
});

test('POST /api/matches rejects invalid date and status', async () => {
  const { status } = await api('/api/matches', {
    method: 'POST',
    body: JSON.stringify({ ...validMatch, matchDate: '01/02/2027', status: 'postponed' }),
  });
  assert.equal(status, 400);
});

test('GET /api/matches/:id, PATCH and DELETE work', async () => {
  const created = await api('/api/matches', {
    method: 'POST',
    body: JSON.stringify({ ...validMatch, homeTeam: 'Patch Test FC' }),
  });
  const id = created.body.data.id;

  const got = await api(`/api/matches/${id}`);
  assert.equal(got.status, 200);

  const patched = await api(`/api/matches/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'live', kickoffTime: '19:30' }),
  });
  assert.equal(patched.status, 200);
  assert.equal(patched.body.data.status, 'live');

  const del = await api(`/api/matches/${id}`, { method: 'DELETE' });
  assert.equal(del.status, 200);
  const gone = await api(`/api/matches/${id}`);
  assert.equal(gone.status, 404);
});

test('match filters work (search, competition, date, status)', async () => {
  const search = await api('/api/matches?search=leopards');
  assert.ok(search.body.data.every((m) =>
    m.homeTeam.toLowerCase().includes('leopards') || m.awayTeam.toLowerCase().includes('leopards')));

  const comp = await api('/api/matches?competition=Pitchly%20Cup');
  assert.ok(comp.body.data.every((m) => m.competition === 'Pitchly Cup'));

  const date = await api('/api/matches?matchDate=2027-01-10');
  assert.ok(date.body.data.every((m) => m.matchDate === '2027-01-10'));

  const status = await api('/api/matches?status=cancelled');
  assert.ok(status.body.data.every((m) => m.status === 'cancelled'));

  const badStatus = await api('/api/matches?status=bogus');
  assert.equal(badStatus.status, 400);
});

test('matches are ordered by kickoff date and time before pagination', async () => {
  const { body } = await api('/api/matches?limit=100');
  const kickoffTimes = body.data.map((match) => `${match.matchDate}T${match.kickoffTime}`);
  assert.deepEqual(kickoffTimes, [...kickoffTimes].sort());
});
