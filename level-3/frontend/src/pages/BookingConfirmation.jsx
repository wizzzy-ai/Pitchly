import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, Printer, Copy, ArrowRight } from 'lucide-react'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import { bookingService } from '../services/bookingService'

const moneyMinor = (value) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format((value || 0) / 100)

function BookingConfirmationContent() {
  const { id } = useParams()
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    bookingService.getById(id).then((response) => setBooking(response.data)).catch((err) => setError(err.message || 'Unable to load this reservation'))
  }, [id])
  if (error) return <section className="content-wrap section"><div className="booking-review-card"><h1>Reservation unavailable</h1><p role="alert">{error}</p></div></section>
  if (!booking) return <section className="content-wrap section"><p className="muted">Loading reservation...</p></section>
  const pitch = booking.pitch
  const copyReference = async () => {
    await navigator.clipboard?.writeText(booking.bookingReference)
    setCopied(true)
  }
  return (
    <section className="content-wrap section">
      <div className="booking-review-card" style={{ textAlign: 'center', maxWidth: 780, margin: '0 auto' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#c7f04a', display: 'grid', placeItems: 'center', margin: '0 auto 18px' }}><Check size={34} /></div>
        <p className="section-kicker">Reservation confirmed</p>
        <h1 className="detail-title" style={{ color: '#151515', fontSize: 'clamp(2.8rem,7vw,5rem)' }}>You’re booked.</h1>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, margin: '18px 0' }}>
          <strong>{booking.bookingReference}</strong>
          <button type="button" className="btn btn-outline" onClick={copyReference}><Copy size={14} /> {copied ? 'Copied' : 'Copy'}</button>
        </div>
        {pitch && <img src={pitch.images?.[0]} alt={pitch.name} style={{ width: '100%', maxHeight: 280, objectFit: 'cover', borderRadius: 12, marginBottom: 18 }} />}
        <dl className="detail-stat-row" style={{ marginBottom: 18 }}>
          <div className="detail-stat"><small>Pitch</small><strong>{pitch?.name}</strong></div>
          <div className="detail-stat"><small>Date</small><strong>{new Date(booking.startTime).toLocaleDateString()}</strong></div>
          <div className="detail-stat"><small>Time</small><strong>{new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong></div>
          <div className="detail-stat"><small>Total</small><strong>{moneyMinor(booking.totalAmountMinor)}</strong></div>
        </dl>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
          <Link className="btn btn-dark" to="/dashboard/user/bookings">View my bookings</Link>
          {pitch && <Link className="btn btn-outline" to={`/pitches/${pitch._id || pitch.id}`}>View pitch</Link>}
          <button type="button" className="btn btn-outline" onClick={() => window.print()}><Printer size={14} /> Print</button>
          <Link className="btn btn-outline" to="/">Home <ArrowRight size={14} /></Link>
        </div>
      </div>
    </section>
  )
}

export default function BookingConfirmation() {
  return <ProtectedRoute><BookingConfirmationContent /></ProtectedRoute>
}
