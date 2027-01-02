import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import { ticketService } from '../services/ticketService'

const moneyMinor = (value) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format((value || 0) / 100)

function UserTicketsContent() {
  const [tab, setTab] = useState('ALL')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = (status = tab) => {
    setLoading(true)
    ticketService.mine(status === 'ALL' ? {} : { status }).then((response) => setOrders(response.data)).catch((err) => setError(err.message)).finally(() => setLoading(false))
  }
  useEffect(() => { load(tab) }, [tab])
  const cancel = async (id) => {
    if (!window.confirm('Cancel this ticket reservation?')) return
    try { await ticketService.cancel(id); load(tab) } catch (err) { setError(err.message) }
  }
  return (
    <section className="content-wrap section">
      <p className="section-kicker">My account</p>
      <h1 className="detail-title" style={{ color: '#151515', margin: '12px 0 24px' }}>My tickets</h1>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
        {['ALL', 'PENDING_PAYMENT', 'CONFIRMED', 'EXPIRED', 'CANCELLED'].map((value) => <button key={value} type="button" className={'btn ' + (tab === value ? 'btn-dark' : 'btn-outline')} onClick={() => setTab(value)}>{value === 'ALL' ? 'All' : value.replace('_', ' ').toLowerCase()}</button>)}
      </div>
      {loading && <p className="muted">Loading ticket orders...</p>}
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      {!loading && !error && orders.length === 0 && <div className="booking-review-card"><h3>No ticket orders found</h3><p className="muted">Active digital tickets will appear after payment confirmation in a later stage.</p></div>}
      <div style={{ display: 'grid', gap: 12 }}>
        {orders.map((order) => (
          <article key={order._id} className="booking-review-card">
            <span className="booking-status-chip">{order.orderStatus}</span>
            <h3>{order.matchSnapshot?.homeTeam} vs {order.matchSnapshot?.awayTeam}</h3>
            <p className="muted">{order.orderReference} · {order.totalTickets} tickets · {moneyMinor(order.totalAmountMinor)}</p>
            {order.orderStatus === 'PENDING_PAYMENT' && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link className="btn btn-dark" to={`/checkout/tickets/${order._id}`}>Continue checkout</Link>
              <button type="button" className="btn btn-outline" onClick={() => cancel(order._id)}>Cancel</button>
            </div>}
          </article>
        ))}
      </div>
    </section>
  )
}

export default function UserTickets() {
  return <ProtectedRoute><UserTicketsContent /></ProtectedRoute>
}
