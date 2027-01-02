import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import { bookingService } from '../services/bookingService'

const moneyMinor = (value) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format((value || 0) / 100)

function UserBookingsContent() {
  const [tab, setTab] = useState('ALL')
  const [bookings, setBookings] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState('')

  const load = (status = tab) => {
    setLoading(true)
    setError('')
    bookingService.mine(status === 'ALL' ? {} : { status }).then((response) => {
      setBookings(response.data)
      setPagination(response.pagination)
    }).catch((err) => setError(err.message || 'Unable to load bookings')).finally(() => setLoading(false))
  }
  useEffect(() => { load(tab) }, [tab])

  const cancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return
    setCancelling(id)
    try {
      await bookingService.cancel(id)
      load(tab)
    } catch (err) {
      setError(err.message || 'Unable to cancel reservation')
    } finally {
      setCancelling('')
    }
  }

  return (
    <section className="content-wrap section">
      <p className="section-kicker">My account</p>
      <h1 className="detail-title" style={{ color: '#151515', margin: '12px 0 24px' }}>My bookings</h1>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 22 }}>
        {['ALL', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((value) => <button key={value} type="button" className={'btn ' + (tab === value ? 'btn-dark' : 'btn-outline')} onClick={() => setTab(value)}>{value === 'ALL' ? 'All' : value.charAt(0) + value.slice(1).toLowerCase()}</button>)}
      </div>
      {loading && <p className="muted">Loading bookings...</p>}
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      {!loading && !error && bookings.length === 0 && <div className="booking-review-card"><h3>No reservations found</h3><p className="muted">Browse pitches and reserve your next game.</p><Link className="btn btn-dark" to="/pitches">Browse pitches</Link></div>}
      <div style={{ display: 'grid', gap: 14 }}>
        {bookings.map((booking) => (
          <article key={booking._id} className="booking-review-card" style={{ display: 'grid', gridTemplateColumns: '120px 1fr auto', gap: 18, alignItems: 'center' }}>
            <img src={booking.pitch?.images?.[0] || 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=400&q=80'} alt="" style={{ width: 120, height: 90, objectFit: 'cover', borderRadius: 10 }} />
            <div>
              <span className="booking-status-chip">{booking.bookingStatus}</span>
              <h3 style={{ margin: '8px 0 4px' }}>{booking.pitch?.name}</h3>
              <p className="muted" style={{ margin: 0 }}>{new Date(booking.startTime).toLocaleDateString()} · {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {booking.bookingReference}</p>
              <strong>{moneyMinor(booking.totalAmountMinor)}</strong>
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              <Link className="btn btn-outline" to={`/booking/confirmation/${booking._id}`}>View</Link>
              {booking.bookingStatus === 'CONFIRMED' && <button type="button" className="btn btn-outline" disabled={cancelling === booking._id} onClick={() => cancel(booking._id)}>{cancelling === booking._id ? 'Cancelling...' : 'Cancel'}</button>}
            </div>
          </article>
        ))}
      </div>
      {pagination && <p className="muted" style={{ marginTop: 18 }}>{pagination.total} reservation(s)</p>}
    </section>
  )
}

export default function UserBookings() {
  return <ProtectedRoute><UserBookingsContent /></ProtectedRoute>
}
