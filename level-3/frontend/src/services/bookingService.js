import { fetchAPI } from './api'

export const bookingService = {
  availability: (pitchId, date) => fetchAPI(`/pitches/${pitchId}/availability?date=${encodeURIComponent(date)}`),
  quote: (payload) => fetchAPI('/bookings/quote', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  create: (payload) => fetchAPI('/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  mine: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return fetchAPI(`/bookings/mine${query ? `?${query}` : ''}`)
  },
  getById: (id) => fetchAPI(`/bookings/${id}`),
  cancel: (id, cancellationReason = '') => fetchAPI(`/bookings/${id}/cancel`, {
    method: 'PATCH',
    body: JSON.stringify({ cancellationReason }),
  }),
  ownerList: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return fetchAPI(`/owner/bookings${query ? `?${query}` : ''}`)
  },
  ownerCancel: (id, reason) => fetchAPI(`/owner/bookings/${id}/cancel`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  }),
  ownerComplete: (id) => fetchAPI(`/owner/bookings/${id}/complete`, { method: 'PATCH', body: '{}' }),
  ownerNoShow: (id) => fetchAPI(`/owner/bookings/${id}/no-show`, { method: 'PATCH', body: '{}' }),
}
