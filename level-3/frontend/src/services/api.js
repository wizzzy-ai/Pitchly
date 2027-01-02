const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5002/api'

export async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`
  const stateChanging = ['POST', 'PUT', 'PATCH', 'DELETE'].includes((options.method || 'GET').toUpperCase())
  let csrfHeaders = {}
  if (stateChanging) {
    try {
      const csrfResponse = await fetch(`${API_BASE_URL}/auth/csrf`, { credentials: 'include' })
      if (csrfResponse.ok) {
        const csrfBody = await csrfResponse.json()
        csrfHeaders = { 'x-csrf-token': csrfBody.data.csrfToken }
      }
    } catch {
      // The request will receive a clear 403 if CSRF issuance fails.
    }
  }

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...csrfHeaders,
    },
    credentials: 'include',
  }
  
  const config = { ...defaultOptions, ...options }
  
  try {
    const response = await fetch(url, config)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    return await response.json()
  } catch (error) {
    console.error('API Error:', error)
    throw error
  }
}

export const api = {
  // Health check
  getHealth: () => fetchAPI('/health'),
  
  // Pitches
  getPitches: (params = {}) => {
    const queryString = new URLSearchParams(params).toString()
    return fetchAPI(`/pitches${queryString ? `?${queryString}` : ''}`)
  },
  getPitchById: (id) => fetchAPI(`/pitches/${id}`),
  
  // Matches
  getMatches: (params = {}) => {
    const queryString = new URLSearchParams(params).toString()
    return fetchAPI(`/matches${queryString ? `?${queryString}` : ''}`)
  },
  getMatchById: (id) => fetchAPI(`/matches/${id}`),
  getPitchSchedule: (pitchId) => fetchAPI(`/pitches/${pitchId}/schedule`),
  updatePitchSchedule: (pitchId, schedule) => fetchAPI(`/pitches/${pitchId}/schedule`, {
    method: 'PATCH',
    body: JSON.stringify(schedule),
  }),
  
  // Notifications
  getNotifications: () => fetchAPI('/notifications'),
  getUnreadCount: () => fetchAPI('/notifications/unread-count'),
  markNotificationAsRead: (id) => fetchAPI(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsAsRead: () => fetchAPI('/notifications/read-all', { method: 'PATCH' }),
}
