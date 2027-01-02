import { fetchAPI } from './api'

async function csrfHeaders() {
  const csrf = await fetchAPI('/auth/csrf', { credentials: 'include' })
  return { 'x-csrf-token': csrf.data.csrfToken }
}

async function authRequest(endpoint, body, method = 'POST') {
  const csrfHeadersValue = await csrfHeaders()
  return fetchAPI(endpoint, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...csrfHeadersValue },
    body: JSON.stringify(body),
  })
}

export const authService = {
  register: (details) => authRequest('/auth/register', details),
  login: (credentials) => authRequest('/auth/login', credentials),
  logout: () => authRequest('/auth/logout', {}),
  me: () => fetchAPI('/auth/me', { credentials: 'include' }),
}
