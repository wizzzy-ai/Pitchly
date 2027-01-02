import { fetchAPI } from './api'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5002/api'

export const ticketService = {
  mineTickets: () => fetchAPI('/tickets/mine'),
  ticketPdfUrl: (ticketId) => `${API_BASE_URL}/tickets/${ticketId}/pdf`,
  availability: (matchId) => fetchAPI(`/matches/${matchId}/ticket-availability`),
  quote: (payload) => fetchAPI('/ticket-orders/quote', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  create: (payload) => fetchAPI('/ticket-orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  mine: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return fetchAPI(`/ticket-orders/mine${query ? `?${query}` : ''}`)
  },
  getById: (id) => fetchAPI(`/ticket-orders/${id}`),
  status: (id) => fetchAPI(`/ticket-orders/${id}/status`),
  cancel: (id) => fetchAPI(`/ticket-orders/${id}/cancel`, {
    method: 'PATCH',
    body: '{}',
  }),
  organizerList: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return fetchAPI(`/organizer/ticket-orders${query ? `?${query}` : ''}`)
  },
  organizerInventory: (matchId) => fetchAPI(`/organizer/matches/${matchId}/inventory`),
  organizerSettings: (matchId, payload) => fetchAPI(`/organizer/matches/${matchId}/ticket-settings`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  }),
}
