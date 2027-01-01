import { useEffect, useState } from 'react'
import { api } from '../services/api'

export function usePitches(filters = {}) {
  const [pitches, setPitches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchPitches = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await api.getPitches(filters)
        setPitches(data.data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchPitches()
  }, [JSON.stringify(filters)])

  return { pitches, loading, error }
}

export function usePitch(id) {
  const [pitch, setPitch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchPitch = async () => {
      if (!id) return
      try {
        setLoading(true)
        setError(null)
        const data = await api.getPitchById(id)
        setPitch(data.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchPitch()
  }, [id])

  return { pitch, loading, error }
}
