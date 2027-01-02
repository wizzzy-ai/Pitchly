import { useEffect, useState } from 'react'
import { api } from '../services/api'

export function useMatches(filters = {}) {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await api.getMatches(filters)
        setMatches(data.data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchMatches()
  }, [JSON.stringify(filters)])

  return { matches, loading, error }
}

export function useMatch(id) {
  const [match, setMatch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchMatch = async () => {
      if (!id) return
      try {
        setLoading(true)
        setError(null)
        const data = await api.getMatchById(id)
        setMatch(data.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchMatch()
  }, [id])

  return { match, loading, error }
}
