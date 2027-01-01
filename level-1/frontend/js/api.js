const configuredBaseUrl = window.PITCHLY_API_BASE_URL || 'http://localhost:5000/api';
export const API_BASE_URL = configuredBaseUrl.replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 10000;

export class ApiError extends Error {
  constructor(message, { kind = 'request', status = 0 } = {}) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}

async function request(path, { query = {}, signal } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`);
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort('timeout'), REQUEST_TIMEOUT_MS);
  const abortRequest = () => controller.abort(signal.reason || 'cancelled');

  if (signal) {
    if (signal.aborted) abortRequest();
    else signal.addEventListener('abort', abortRequest, { once: true });
  }

  try {
    const response = await fetch(url, { signal: controller.signal });
    let body;
    try {
      body = await response.json();
    } catch {
      throw new ApiError('The server returned an invalid response.', { kind: 'invalid-response', status: response.status });
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new ApiError('The server returned an invalid response.', { kind: 'invalid-response', status: response.status });
    }

    if (!response.ok || body.success !== true) {
      throw new ApiError(
        response.status === 404 ? 'This item could not be found.' : 'The request could not be completed.',
        { kind: response.status === 404 ? 'not-found' : 'http', status: response.status },
      );
    }

    return body;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (controller.signal.aborted) {
      const timedOut = controller.signal.reason === 'timeout';
      throw new ApiError(timedOut ? 'The request took too long. Please try again.' : 'The request was cancelled.', {
        kind: timedOut ? 'timeout' : 'cancelled',
      });
    }
    throw new ApiError('Unable to connect to the Pitchly server. Check that the backend is running.', { kind: 'network' });
  } finally {
    window.clearTimeout(timeout);
    if (signal) signal.removeEventListener('abort', abortRequest);
  }
}

function expectList(body) {
  if (!Array.isArray(body.data) || !body.pagination) {
    throw new ApiError('The server returned an invalid response.', { kind: 'invalid-response' });
  }
  return body;
}

function expectItem(body) {
  if (!body.data || typeof body.data !== 'object' || Array.isArray(body.data)) {
    throw new ApiError('The server returned an invalid response.', { kind: 'invalid-response' });
  }
  return body.data;
}

export async function getPitches(query = {}, options = {}) {
  return expectList(await request('/pitches', { query, signal: options.signal }));
}

export async function getPitchById(id, options = {}) {
  return expectItem(await request(`/pitches/${encodeURIComponent(id)}`, options));
}

export async function getMatches(query = {}, options = {}) {
  return expectList(await request('/matches', { query, signal: options.signal }));
}

export async function getMatchById(id, options = {}) {
  return expectItem(await request(`/matches/${encodeURIComponent(id)}`, options));
}

export async function getServerHealth(options = {}) {
  const body = await request('/health', options);
  if (body.status !== 'healthy') {
    throw new ApiError('The server returned an invalid health response.', { kind: 'invalid-response' });
  }
  return body;
}
