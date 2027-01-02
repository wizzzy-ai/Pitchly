import { useEffect, useState } from 'react'
import RoleRoute from '../components/auth/RoleRoute'
import { ticketService } from '../services/ticketService'

function OrganizerTicketsContent() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    ticketService.organizerList().then((response) => setOrders(response.data)).catch((err) => setError(err.message)).finally(() => setLoading(false))
  }, [])
  return (
    <section className="content-wrap section">
      <p className="section-kicker">Event organizer</p>
      <h1 className="detail-title" style={{ color: '#151515', margin: '12px 0 24px' }}>Ticket inventory</h1>
      {loading && <p className="muted">Loading ticket orders...</p>}
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      {!loading && orders.length === 0 && <div className="booking-review-card"><h3>No ticket orders</h3><p className="muted">Pending and historical orders for matches you organize will appear here.</p></div>}
      <div style={{ display: 'grid', gap: 12 }}>
        {orders.map((order) => (
          <article key={order._id} className="booking-review-card">
            <span className="booking-status-chip">{order.orderStatus}</span>
            <h3>{order.matchSnapshot?.homeTeam} vs {order.matchSnapshot?.awayTeam}</h3>
            <p className="muted">{order.orderReference} · {order.totalTickets} tickets · {order.paymentStatus}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default function OrganizerTickets() {
  return <RoleRoute roles={['EVENT_ORGANIZER', 'ADMIN']}><OrganizerTicketsContent /></RoleRoute>
}
