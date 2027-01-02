import { Link, useParams } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import ProtectedRoute from '../components/auth/ProtectedRoute'

function PaymentResultContent() {
  const { paymentReference } = useParams()
  const failed = !paymentReference?.startsWith('PTL-PAY-')
  return (
    <section className="content-wrap section">
      <div className="booking-review-card" style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: failed ? '#fee2e2' : '#c7f04a', display: 'grid', placeItems: 'center', margin: '0 auto 18px' }}>{failed ? <X size={34} /> : <Check size={34} />}</div>
        <p className="section-kicker">{failed ? 'Payment unsuccessful' : 'Demonstration payment successful'}</p>
        <h1 className="detail-title" style={{ color: '#151515', fontSize: 'clamp(2.5rem,7vw,4.5rem)' }}>{failed ? 'Payment not completed' : 'Purchase confirmed'}</h1>
        <p className="muted">DEMO PAYMENT — No real money was charged.</p>
        {failed ? <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 18 }}><Link className="btn btn-dark" to="/dashboard/user/tickets">View My Tickets</Link><Link className="btn btn-outline" to="/matches">Browse matches</Link></div> : <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 18 }}><Link className="btn btn-dark" to="/dashboard/user/tickets">View My Tickets</Link><Link className="btn btn-outline" to="/">Return home</Link></div>}
      </div>
    </section>
  )
}

export default function PaymentResult() {
  return <ProtectedRoute><PaymentResultContent /></ProtectedRoute>
}
