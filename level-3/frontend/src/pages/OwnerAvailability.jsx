import { useEffect, useState } from 'react'
import RoleRoute from '../components/auth/RoleRoute'
import { api } from '../services/api'

function OwnerAvailabilityContent() {
  const [pitches, setPitches] = useState([])
  const [pitchId, setPitchId] = useState('')
  const [schedule, setSchedule] = useState(null)
  const [message, setMessage] = useState('')
  useEffect(() => {
    api.getPitches({ limit: 100 }).then((response) => setPitches(response.data))
  }, [])
  useEffect(() => {
    if (!pitchId) return
    api.getPitchSchedule(pitchId).then((response) => setSchedule(response.data)).catch((err) => setMessage(err.message))
  }, [pitchId])
  const save = async () => {
    try {
      await api.updatePitchSchedule(pitchId, schedule.schedule)
      setMessage('Schedule saved')
    } catch (err) { setMessage(err.message || 'Unable to save schedule') }
  }
  return (
    <section className="content-wrap section">
      <p className="section-kicker">Pitch owner</p>
      <h1 className="detail-title" style={{ color: '#151515', margin: '12px 0 24px' }}>Availability</h1>
      <label className="field"><span>Select pitch</span><select value={pitchId} onChange={(event) => setPitchId(event.target.value)}><option value="">Choose a pitch</option>{pitches.map((pitch) => <option key={pitch.id} value={pitch.id}>{pitch.name}</option>)}</select></label>
      {schedule && <div className="booking-review-card" style={{ marginTop: 18 }}>
        <div className="booking-select-grid">
          <label className="field"><span>Opening time</span><input type="time" value={schedule.schedule.openingTime} onChange={(event) => setSchedule({ ...schedule, schedule: { ...schedule.schedule, openingTime: event.target.value } })} /></label>
          <label className="field"><span>Closing time</span><input type="time" value={schedule.schedule.closingTime} onChange={(event) => setSchedule({ ...schedule, schedule: { ...schedule.schedule, closingTime: event.target.value } })} /></label>
          <label className="field"><span>Minimum duration</span><input type="number" value={schedule.schedule.minimumDurationMinutes} onChange={(event) => setSchedule({ ...schedule, schedule: { ...schedule.schedule, minimumDurationMinutes: Number(event.target.value) } })} /></label>
          <label className="field"><span>Maximum duration</span><input type="number" value={schedule.schedule.maximumDurationMinutes} onChange={(event) => setSchedule({ ...schedule, schedule: { ...schedule.schedule, maximumDurationMinutes: Number(event.target.value) } })} /></label>
        </div>
        <button type="button" className="btn btn-dark" style={{ marginTop: 18 }} onClick={save}>Save schedule</button>
        {message && <p className="muted" role="status">{message}</p>}
      </div>}
    </section>
  )
}

export default function OwnerAvailability() {
  return <RoleRoute roles={['PITCH_OWNER', 'ADMIN']}><OwnerAvailabilityContent /></RoleRoute>
}
