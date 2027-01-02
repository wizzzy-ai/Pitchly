import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import { useAuth } from '../hooks/useAuth'
import { ticketService } from '../services/ticketService'
import { paymentService } from '../services/paymentService'

const moneyMinor = (value) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format((value || 0) / 100)

function TicketCheckoutContent() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [selection] = useState(() => JSON.parse(sessionStorage.getItem('pitchly_ticket_selection') || 'null'))
  const [attendees, setAttendees] = useState([])
  const [order, setOrder] = useState(null)
  const [quote, setQuote] = useState(null)
  const [seconds, setSeconds] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (orderId !== 'new' && orderId) {
      ticketService.getById(orderId).then((response) => {
        setOrder(response.data)
        setAttendees(response.data.attendees || [])
      }).catch((err) => setError(err.message)).finally(() => setLoading(false))
      return
    }
    if (!selection) { setLoading(false); return }
    ticketService.quote(selection).then((response) => {
      setQuote(response.data)
      const nextAttendees = []
      let ticketNumber = 0
      for (const item of response.data.items) {
        for (let index = 0; index < item.quantity; index += 1) {
          ticketNumber += 1
          nextAttendees.push({
            firstName: ticketNumber === 1 ? user.firstName : '',
            lastName: ticketNumber === 1 ? user.lastName : '',
            email: ticketNumber === 1 ? user.email : '',
            ticketCategoryId: item.ticketCategoryId,
            ticketCategoryName: item.categoryName,
          })
        }
      }
      setAttendees(nextAttendees)
    }).catch((err) => setError(err.message)).finally(() => setLoading(false))
  }, [orderId, selection, user])

  useEffect(() => {
    if (!order?.reservationExpiresAt) return
    const update = () => {
      const remaining = Math.max(0, Math.ceil((new Date(order.reservationExpiresAt).getTime() - Date.now()) / 1000))
      setSeconds(remaining)
    }
    update()
    const interval = window.setInterval(update, 1000)
    return () => window.clearInterval(interval)
  }, [order?.reservationExpiresAt])

  useEffect(() => {
    if (!orderId || orderId === 'new') return
    const interval = window.setInterval(async () => {
      try {
        const response = await ticketService.status(orderId)
        if (response.data.orderStatus !== 'PENDING_PAYMENT') {
          setOrder((current) => current ? { ...current, orderStatus: response.data.orderStatus, paymentStatus: response.data.paymentStatus, reservationExpiresAt: response.data.reservationExpiresAt } : current)
        }
      } catch {}
    }, 5000)
    return () => window.clearInterval(interval)
  }, [orderId])

  const updateAttendee = (index, field, value) => {
    setAttendees((current) => current.map((attendee, attendeeIndex) => attendeeIndex === index ? { ...attendee, [field]: value } : attendee))
  }

  const reserve = async () => {
    if (!selection || !attendees.every((attendee) => attendee.firstName?.trim() && attendee.lastName?.trim())) {
      setError('Every ticket needs a first name and last name')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const response = await ticketService.create({ ...selection, attendees })
      sessionStorage.removeItem('pitchly_ticket_selection')
      setOrder(response.data)
      navigate(`/checkout/tickets/${response.data._id}`, { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to reserve tickets')
    } finally {
      setSubmitting(false)
    }
  }

  const cancel = async () => {
    if (!order?._id || !window.confirm('Cancel this ticket reservation?')) return
    try {
      await ticketService.cancel(order._id)
      navigate('/dashboard/user/tickets')
    } catch (err) {
      setError(err.message || 'Unable to cancel reservation')
    }

    const initiatePayment = async () => {
      if (!order?._id) return
      setSubmitting(true)
      setError('')
      try {
        const response = await paymentService.initiate({
          purchaseType: 'MATCH_TICKET',
          purchaseId: order._id,
          paymentMethod: 'DEMO_CARD',
        })
        navigate(`/checkout/payment/${response.data._id}`)
      } catch (err) {
        setError(err.message || 'Unable to initiate demonstration payment')
      } finally {
        setSubmitting(false)
      }
    }
  }

  if (!selection && orderId === 'new') return <section className="content-wrap section"><div className="booking-review-card"><h1>No ticket selection</h1><p className="muted">Return to a match and choose tickets.</p><Link className="btn btn-dark" to="/matches">Browse matches</Link></div></section>
  if (loading) return <section className="content-wrap section"><p className="muted">Preparing your ticket reservation...</p></section>

  const displayQuote = order || quote
  const minute = Math.floor(seconds / 60)
  const second = seconds % 60
  const expired = order && (order.orderStatus !== 'PENDING_PAYMENT' || seconds === 0)

  return (
    <section className="content-wrap section">
      <p className="section-kicker">Secure ticket reservation</p>
      <h1 className="detail-title" style={{ color: '#151515', margin: '12px 0 28px' }}>Checkout</h1>
      {error && <div className="booking-review-card" role="alert" style={{ marginBottom: 18, color: '#b42318' }}>{error}</div>}
      {orderId === 'new' ? (
        <div className="booking-review-grid">
          <div className="booking-review-card">
            <h2>Attendee information</h2>
            {attendees.map((attendee, index) => (
              <fieldset key={index} style={{ border: '1px solid #d2d0c5', borderRadius: 12, padding: 16, marginTop: 14 }}>
                <legend style={{ padding: '0 8px', fontWeight: 700 }}>Ticket {index + 1} — {attendee.ticketCategoryName}</legend>
                <div className="booking-select-grid">
                  <label className="field"><span>First name</span><input value={attendee.firstName} onChange={(event) => updateAttendee(index, 'firstName', event.target.value)} /></label>
                  <label className="field"><span>Last name</span><input value={attendee.lastName} onChange={(event) => updateAttendee(index, 'lastName', event.target.value)} /></label>
                  <label className="field" style={{ gridColumn: '1/-1' }}><span>Email <em>(optional)</em></span><input type="email" value={attendee.email} onChange={(event) => updateAttendee(index, 'email', event.target.value)} /></label>
                </div>
              </fieldset>
            ))}
          </div>
          <aside className="booking-summary-card">
            <p className="section-kicker">Order summary</p>
            {displayQuote && <>
              <div className="summary">
                <div className="summary-line"><span>Tickets</span><span>{displayQuote.totalTickets}</span></div>
                <div className="summary-line"><span>Subtotal</span><span>{moneyMinor(displayQuote.subtotalMinor)}</span></div>
                <div className="summary-line"><span>Service fee</span><span>{moneyMinor(0)}</span></div>
                <div className="summary-total"><span>Total</span><span>{moneyMinor(displayQuote.totalAmountMinor)}</span></div>
              </div>
            </>}
            <button type="button" className="btn btn-dark" style={{ width: '100%', marginTop: 18 }} disabled={submitting} onClick={reserve}>{submitting ? 'Reserving...' : 'Reserve tickets'}</button>
            <p className="muted" style={{ fontSize: '.78rem', marginTop: 10 }}>No payment is required now. Your hold expires in 10 minutes.</p>
          </aside>
        </div>
      ) : order ? (
        <div className="booking-review-grid">
          <div className="booking-review-card">
            <h2>{order.matchSnapshot?.homeTeam || order.match?.homeTeam?.name} vs {order.matchSnapshot?.awayTeam || order.match?.awayTeam?.name}</h2>
            <p className="muted">{order.matchSnapshot?.stadium || order.match?.stadium} · {order.matchSnapshot?.location || order.match?.location}</p>
            <div style={{ marginTop: 18 }}>
              {order.attendees?.map((attendee, index) => <p key={index}><strong>Ticket {index + 1}</strong> — {attendee.ticketCategoryName}: {attendee.firstName} {attendee.lastName}</p>)}
            </div>
          </div>
          <aside className="booking-summary-card">
            <div className={seconds < 120 ? 'booking-status-chip' : 'booking-status-chip'} style={{ background: seconds < 120 ? '#fff3cd' : undefined, color: seconds < 120 ? '#7a5200' : undefined }}>
              {expired ? 'Reservation expired' : `Reserved for ${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`}
            </div>
            <div className="summary">
              <div className="summary-line"><span>Tickets</span><span>{order.totalTickets}</span></div>
              <div className="summary-total"><span>Total</span><span>{moneyMinor(order.totalAmountMinor)}</span></div>
            </div>
            {order.orderStatus === 'PENDING_PAYMENT' && !expired && <button type="button" className="btn btn-outline" style={{ width: '100%', marginTop: 18 }} onClick={cancel}>Cancel reservation</button>}
            {order.orderStatus === 'PENDING_PAYMENT' && !expired && <button type="button" className="btn btn-dark" style={{ width: '100%', marginTop: 18 }} disabled={submitting} onClick={initiatePayment}>Continue to demo payment</button>}
            {expired && <Link className="btn btn-dark" style={{ width: '100%', marginTop: 18 }} to={`/matches/${order.match?._id || order.match}`}>Return to match</Link>}
          </aside>
        </div>
      ) : null}
    </section>
  )
}

export default function TicketCheckout() {
  return <ProtectedRoute><TicketCheckoutContent /></ProtectedRoute>
}
