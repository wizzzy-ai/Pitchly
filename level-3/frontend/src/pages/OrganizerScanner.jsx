import { useEffect, useRef, useState } from 'react'
import RoleRoute from '../components/auth/RoleRoute'
import { fetchAPI } from '../services/api'

function OrganizerScannerContent() {
  const scannerRef = useRef(null)
  const [matchId, setMatchId] = useState('')
  const [message, setMessage] = useState('')
  const [result, setResult] = useState('')
  const [manual, setManual] = useState('')
  const [matches, setMatches] = useState([])

  useEffect(() => {
    fetchAPI('/matches?limit=100').then((response) => setMatches(response.data || [])).catch(() => setMatches([]))
  }, [])

  useEffect(() => () => {
    if (scannerRef.current?.stop) scannerRef.current.stop().catch(() => {})
  }, [])

  const verify = async (credential) => {
    if (!matchId) { setMessage('Select a match before scanning'); return }
    try {
      const response = await fetchAPI('/tickets/verify', { method: 'POST', body: JSON.stringify({ credential, matchId }) })
      setResult(response.data.result)
      setMessage(response.data.message)
    } catch (err) {
      setResult('INVALID_TICKET')
      setMessage(err.message || 'Unable to verify ticket')
    }
  }

  const startCamera = async () => {
    if (!window.isSecureContext) { setMessage('Camera scanning requires HTTPS or localhost. You can use manual credential entry.'); return }
    try {
      const { Html5Qrcode } = await import('html5-qrcode')
      const scanner = new Html5Qrcode('ticket-qr-reader')
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (credential) => verify(credential),
        () => {},
      )
    } catch (err) {
      setMessage(err.message || 'Camera access was denied or no camera is available')
    }
  }

  const stopCamera = async () => {
    if (scannerRef.current?.stop) await scannerRef.current.stop()
  }

  return (
    <section className="content-wrap section">
      <p className="section-kicker">Event organizer</p>
      <h1 className="detail-title" style={{ color: '#151515', margin: '12px 0 24px' }}>Stadium scanner</h1>
      <label className="field"><span>Select match</span><select value={matchId} onChange={(event) => setMatchId(event.target.value)}><option value="">Choose match</option>{matches.map((match) => <option key={match.id} value={match.id}>{match.homeTeam} vs {match.awayTeam}</option>)}</select></label>
      <div className="booking-review-grid" style={{ marginTop: 18 }}>
        <div className="booking-review-card">
          <div id="ticket-qr-reader" style={{ minHeight: 280 }} />
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button type="button" className="btn btn-dark" onClick={startCamera}>Start camera</button>
            <button type="button" className="btn btn-outline" onClick={stopCamera}>Stop camera</button>
          </div>
        </div>
        <div className="booking-summary-card">
          <h3>Manual credential</h3>
          <input className="date-field" value={manual} onChange={(event) => setManual(event.target.value)} placeholder="PTLQR-..." />
          <button type="button" className="btn btn-dark" style={{ width: '100%', marginTop: 12 }} onClick={() => verify(manual)}>Verify ticket</button>
          {message && <div className="booking-status-chip" style={{ marginTop: 18, background: result === 'ENTRY_APPROVED' ? '#e8f4ed' : '#fee2e2', color: result === 'ENTRY_APPROVED' ? '#006f3d' : '#991b1b' }}>{result || 'Result'} — {message}</div>}
        </div>
      </div>
    </section>
  )
}

export default function OrganizerScanner() {
  return <RoleRoute roles={['EVENT_ORGANIZER', 'ADMIN']}><OrganizerScannerContent /></RoleRoute>
}
