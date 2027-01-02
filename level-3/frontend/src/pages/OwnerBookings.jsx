import { useEffect, useState } from 'react'
import RoleRoute from '../components/auth/RoleRoute'
import { bookingService } from '../services/bookingService'

function OwnerBookingsContent() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = () => {
    setLoading(true)
    bookingService.ownerList().then((response) => setBookings(response.data)).catch((err) => setError(err.message || 'Unable to load owner bookings')).finally(() => setLoading(false))
  }
  useEffect(load, [])
  const action = async (type, booking) => {
    try {
      if (type === 'cancel') {
        const reason = window.prompt('Cancellation reason')
        if (!reason?.trim()) return
        await bookingService.ownerCancel(booking._id, reason)
      } else if (type === 'complete') await bookingService.ownerComplete(booking._id)
      else await bookingService.ownerNoShow(booking._id)
      load()
    } catch (err) { setError(err.message || 'Unable to update booking') }
  }
  return (
    <section className="content-wrap section">
      <p className="section-kicker">Pitch owner</p>
      <h1 className="detail-title" style={{ color: '#151515', margin: '12px 0 24px' }}>Owner bookings</h1>
      {loading && <p className="muted">Loading bookings...</p>}
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      {!loading && bookings.length === 0 && <div className="booking-review-card"><h3>No reservations yet</h3><p className="muted">Bookings for pitches you manage will appear here.</p></div>}
      <div style={{ display: 'grid', gap: 12 }}>
        {bookings.map((booking) => (
          <article key={booking._id} className="booking-review-card">
            <span className="booking-status-chip">{booking.bookingStatus}</span>
            <h3>{booking.pitch?.name}</h3>
            <p className="muted">{booking.bookingReference} · {booking.user?.firstName} {booking.user?.lastName} · {new Date(booking.startTime).toLocaleString()} · {booking.numberOfPlayers} players</p>
            {booking.bookingStatus === 'CONFIRMED' && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline" onClick={() => action('cancel', booking)}>Cancel</button>
              <button type="button" className="btn btn-outline" onClick={() => action('complete', booking)}>Mark complete</button>
              <button type="button" className="btn btn-outline" onClick={() => action('no-show', booking)}>Mark no-show</button>
            </div>}
          </article>
        ))}
      </div>
    </section>
  )
}

export default function OwnerBookings() {
  return <RoleRoute roles={['PITCH_OWNER', 'ADMIN']}><OwnerBookingsContent /></RoleRoute>
}
