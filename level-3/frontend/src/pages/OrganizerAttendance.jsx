import { useEffect, useState } from 'react'
import RoleRoute from '../components/auth/RoleRoute'
import { fetchAPI } from '../services/api'

function OrganizerAttendanceContent() {
  const [matchId, setMatchId] = useState('')
  const [matches, setMatches] = useState([])
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    fetchAPI('/matches?limit=100').then((response) => setMatches(response.data || [])).catch(() => setMatches([]))
  }, [])
  const load = () => {
    if (!matchId) return
    fetchAPI(`/organizer/matches/${matchId}/attendance`).then((response) => setStats(response.data)).catch((err) => setError(err.message))
  }
  useEffect(load, [matchId])
  return (
    <section className="content-wrap section">
      <p className="section-kicker">Event organizer</p>
      <h1 className="detail-title" style={{ color: '#151515', margin: '12px 0 24px' }}>Attendance</h1>
      <label className="field"><span>Select match</span><select value={matchId} onChange={(event) => setMatchId(event.target.value)}><option value="">Choose match</option>{matches.map((match) => <option key={match.id} value={match.id}>{match.homeTeam} vs {match.awayTeam}</option>)}</select></label>
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      {stats && <div className="detail-stat-row" style={{ marginTop: 18 }}>
        <div className="detail-stat"><small>Issued</small><strong>{stats.totalIssued}</strong></div>
        <div className="detail-stat"><small>Checked in</small><strong>{stats.checkedIn}</strong></div>
        <div className="detail-stat"><small>Remaining</small><strong>{stats.remaining}</strong></div>
        <div className="detail-stat"><small>Attendance</small><strong>{stats.attendancePercentage}%</strong></div>
      </div>}
    </section>
  )
}

export default function OrganizerAttendance() {
  return <RoleRoute roles={['EVENT_ORGANIZER', 'ADMIN']}><OrganizerAttendanceContent /></RoleRoute>
}
