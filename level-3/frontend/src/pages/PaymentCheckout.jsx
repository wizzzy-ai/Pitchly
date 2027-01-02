import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import { paymentService } from '../services/paymentService'

function PaymentCheckoutContent() {
  const { paymentReference } = useParams()
  const navigate = useNavigate()
  const [payment, setPayment] = useState(null)
  const [method, setMethod] = useState('DEMO_CARD')
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
  }, [paymentReference])

  const simulate = async (scenario) => {
    setProcessing(true)
    setError('')
    try {
      const response = await paymentService.simulate(paymentReference, scenario)
      if (response.data.status === 'SUCCESSFUL') navigate(`/payment/success/${response.data.paymentReference}`)
      else if (response.data.status === 'CANCELLED') navigate('/payment/failure/payment-cancelled')
      else navigate('/payment/failure/payment-failed')
    } catch (err) {
      setError(err.message || 'Unable to complete the demonstration payment')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <section className="content-wrap section">
      <p className="booking-status-chip" style={{ background: '#fff3cd', color: '#7a5200' }}>DEMO PAYMENT — No real money will be charged</p>
      <h1 className="detail-title" style={{ color: '#151515', margin: '18px 0 28px' }}>Payment checkout</h1>
      {error && <div className="booking-review-card" role="alert" style={{ color: '#b42318' }}>{error}</div>}
      <div className="booking-review-grid">
        <div className="booking-review-card">
          <h2>Demonstration payment method</h2>
          <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
            {[
              ['DEMO_CARD', 'Demo card'],
              ['DEMO_BANK_TRANSFER', 'Demo bank transfer'],
              ['DEMO_USSD', 'Demo USSD'],
            ].map(([value, label]) => <label key={value} style={{ border: '1px solid #d2d0c5', borderRadius: 12, padding: 14 }}><input type="radio" name="method" value={value} checked={method === value} onChange={() => setMethod(value)} /> <strong style={{ marginLeft: 8 }}>{label}</strong></label>)}
          </div>
          <p className="muted" style={{ marginTop: 18 }}>No card number, PIN, bank credential or OTP is collected.</p>
          <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
            <button type="button" className="btn btn-dark" disabled={processing} onClick={() => simulate('SUCCESS')}>{processing ? 'Processing...' : 'Simulate successful payment'}</button>
            <button type="button" className="btn btn-outline" disabled={processing} onClick={() => simulate('FAIL')}>Simulate declined payment</button>
            <button type="button" className="btn btn-outline" disabled={processing} onClick={() => simulate('CANCEL')}>Cancel checkout</button>
          </div>
        </div>
        <aside className="booking-summary-card">
          <p className="section-kicker">Transaction</p>
          <h3>{paymentReference}</h3>
          <p className="muted">This screen is connected to the backend payment simulator. The chosen outcome is authorized only by the server.</p>
        </aside>
      </div>
    </section>
  )
}

export default function PaymentCheckout() {
  return <ProtectedRoute><PaymentCheckoutContent /></ProtectedRoute>
}
