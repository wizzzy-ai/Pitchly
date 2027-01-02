import { fetchAPI } from './api'

export const paymentService = {
  initiate: (payload) => fetchAPI('/payments/initiate', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  simulate: (paymentId, scenario) => fetchAPI(`/payments/${paymentId}/simulate`, {
    method: 'POST',
    body: JSON.stringify({ scenario }),
  }),
  mine: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return fetchAPI(`/payments/mine${query ? `?${query}` : ''}`)
  },
  getById: (id) => fetchAPI(`/payments/${id}`),
  receipt: (id) => fetchAPI(`/payments/${id}/receipt`),
}
