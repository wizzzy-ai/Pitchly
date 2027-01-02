import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import { useAuth } from '../hooks/useAuth'
import { bookingService } from '../services/bookingService'
import { paymentService } from '../services/paymentService'

const moneyMinor = (value) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format((value || 0) / 100)

function BookingReviewContent() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [selection] = useState(() => JSON.parse(sessionStorage.getItem('pitchly_booking_selection') || 'null'))
  const [quote, setQuote] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!selection) { setLoading(false); return }
    setLoading(true)
    bookingService.quote(selection).then((response) => setQuote(response.data)).catch((err) => setError(err.message || 'Unable to verify this reservation')).finally(() => setLoading(false))
  }, [selection])

  const endTime = useMemo(() => {
    if (!quote) return ''
    return quote.endTime
  }, [quote])

  if (!selection) return <section className="content-wrap section"><EmptySelection /></section>
  if (loading) return <section className="content-wrap section"><p className="muted">Revalidating availability and price...</p></section>
  if (error) return <section className="content-wrap section"><div className="booking-review-card"><h1>Reservation unavailable</h1><p role="alert">{error}</p><Link className="btn btn-dark" to={`/pitches/${selection.pitchId}`}>Return to pitch</Link></div></section>

  const submit = async () => {
    setSubmitting(true)
    setError('')
    try {
      const response = await bookingService.create(selection)
      sessionStorage.removeItem('pitchly_booking_selection')
      const payment = await paymentService.initiate({
        purchaseType: 'PITCH_BOOKING',
        purchaseId: response.data._id || response.data.id,
        paymentMethod: 'DEMO_CARD',
      })
      navigate(`/checkout/payment/${payment.data._id}`)
    } catch (err) {
      setError(err.message || 'The reservation could not be completed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="content-wrap section">
      <Link className="eyebrow" to={`/pitches/${selection.pitchId}`}><ArrowLeft size={14} /> Modify selection</Link>
      <h1 className="detail-title" style={{ color: '#151515', margin: '18px 0 28px' }}>Review reservation</h1>
      <div className="booking-review-grid">
        <div>
          <div className="booking-review-card" style={{ padding: 0, overflow: 'hidden' }}>
            <img src={selection.pitchImage} alt={selection.pitchName} style={{ width: '100%', height: 260, objectFit: 'cover' }} />
            <div style={{ padding: 24 }}>
              <p className="section-kicker">Pitch reservation</p>
              <h2 style={{ margin: '8px 0' }}>{selection.pitchName}</h2>
              <p className="muted">{selection.pitchAddress}</p>
            </div>
          </div>
          <div className="booking-summary-card" style={{ marginTop: 18 }}>
            <h3>Reservation details</h3>
            <dl className="detail-stat-row" style={{ marginTop: 18, marginBottom: 0 }}>
              <div className="detail-stat"><small>Date</small><strong>{selection.date}</strong></div>
              <div className="detail-stat"><small>Time</small><strong>{selection.startTime} - {endTime}</strong></div>
              <div className="detail-stat"><small>Duration</small><strong>{selection.durationMinutes / 60} hour(s)</strong></div>
              <div className="detail-stat"><small>Players</small><strong>{selection.numberOfPlayers}</strong></div>
            </dl>
          </div>
        </div>
        <aside className="booking-summary-card">
          <h3>Customer</h3>
          <p className="muted">{user.firstName} {user.lastName}<br />{user.email}</p>
          <div className="summary">
            <div className="summary-line"><span>Hourly rate</span><span>{moneyMinor(quote.hourlyRateMinor)}</span></div>
            <div className="summary-line"><span>Subtotal</span><span>{moneyMinor(quote.subtotalMinor)}</span></div>
            <div className="summary-line"><span>Service fee</span><span>{moneyMinor(0)}</span></div>
            <div className="summary-total"><span>Total</span><span>{moneyMinor(quote.totalAmountMinor)}</span></div>
          </div>
          <p className="muted" style={{ fontSize: '.78rem', marginTop: 18 }}>Customers may cancel confirmed reservations at least two hours before the start time. This demonstration does not charge a real payment.</p>
          {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
          <button type="button" className="btn btn-dark" style={{ width: '100%', marginTop: 18 }} disabled={submitting} onClick={submit}>{submitting ? 'Confirming...' : 'Confirm reservation'}</button>
        </aside>
      </div>
    </section>
  )
}

function EmptySelection() {
  return <div className="booking-review-card"><h1>No reservation selected</h1><p className="muted">Choose a pitch and time before reviewing a booking.</p><Link className="btn btn-dark" to="/pitches">Browse pitches</Link></div>
}

export default function BookingReview() {
  return <ProtectedRoute><BookingReviewContent /></ProtectedRoute>
}
