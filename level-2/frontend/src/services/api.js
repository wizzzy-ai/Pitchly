const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api'

export async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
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
}
