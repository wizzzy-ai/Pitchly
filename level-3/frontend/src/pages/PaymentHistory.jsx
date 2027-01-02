import { useEffect, useState } from 'react'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import { paymentService } from '../services/paymentService'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5002/api'

const moneyMinor = (value) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format((value || 0) / 100)

function PaymentHistoryContent() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    paymentService.mine().then((response) => setPayments(response.data)).catch((err) => setError(err.message)).finally(() => setLoading(false))
  }, [])
  return (
    <section className="content-wrap section">
      <p className="section-kicker">Account</p>
      <h1 className="detail-title" style={{ color: '#151515', margin: '12px 0 24px' }}>Payment history</h1>
      <p className="booking-status-chip" style={{ background: '#fff3cd', color: '#7a5200' }}>Simulated transactions only</p>
      {loading && <p className="muted">Loading transactions...</p>}
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      {!loading && payments.length === 0 && <div className="booking-review-card"><h3>No transactions yet</h3></div>}
      <div style={{ display: 'grid', gap: 12, marginTop: 18 }}>
        {payments.map((payment) => (
          <article key={payment._id} className="booking-review-card">
            <span className="booking-status-chip">{payment.status}</span>
            <h3>{payment.paymentReference}</h3>
            <p className="muted">{payment.paymentType === 'PITCH_BOOKING' ? 'Pitch reservation' : 'Match ticket order'} · {payment.paymentMethod} · {new Date(payment.createdAt).toLocaleString()}</p>
            <strong>{moneyMinor(payment.amountMinor)}</strong>
            {payment.status === 'SUCCESSFUL' && <a className="btn btn-outline" style={{ marginTop: 10 }} href={`${API_BASE_URL}/payments/${payment._id}/receipt/pdf`} target="_blank" rel="noreferrer">Download receipt</a>}
          </article>
        ))}
      </div>
    </section>
  )
}

export default function PaymentHistory() {
  return <ProtectedRoute><PaymentHistoryContent /></ProtectedRoute>
}
