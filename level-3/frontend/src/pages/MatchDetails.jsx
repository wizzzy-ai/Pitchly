import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Ticket, Users } from 'lucide-react'
import { useMatch } from '../hooks/useMatches'
import { useAuth } from '../hooks/useAuth'
import { ticketService } from '../services/ticketService'
import LoadingSpinner from '../components/common/LoadingSpinner'
import EmptyState from '../components/common/EmptyState'

const money = (value) => new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 0,
}).format(value || 0)

export default function MatchDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { match, loading, error } = useMatch(id)
  const [availability, setAvailability] = useState(null)
  const [availabilityLoading, setAvailabilityLoading] = useState(true)
  const [availabilityError, setAvailabilityError] = useState('')
  const [quantities, setQuantities] = useState({})

  useEffect(() => {
    if (!id) return
    setAvailabilityLoading(true)
    setAvailabilityError('')
    ticketService.availability(id)
      .then((response) => setAvailability(response.data))
      .catch((err) => setAvailabilityError(err.message || 'Ticket availability is unavailable'))
      .finally(() => setAvailabilityLoading(false))
  }, [id])

  const categories = availability?.categories || match?.ticketCategories || []
  const totalTickets = Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0)
  const total = useMemo(() => categories.reduce((sum, category) => {
    const categoryId = (category.id || category._id || category.name).toString()
    const quantity = quantities[categoryId] || 0
    const price = category.priceMinor ? category.priceMinor / 100 : category.price
    return sum + quantity * (price || 0)
  }, 0), [categories, quantities])
  const maximum = availability?.maximumTicketsPerOrder || 6

  const setQuantity = (category, next) => {
    const categoryId = (category.id || category._id || category.name).toString()
    const available = category.availableQuantity ?? 0
    const categoryLimit = category.maxPerOrder || 6
    if (next < 0 || next > available || next > categoryLimit) return
    const currentOther = Object.entries(quantities).reduce((sum, [key, quantity]) => key === categoryId ? sum : sum + quantity, 0)
    if (currentOther + next > maximum) return
    setQuantities((current) => ({ ...current, [categoryId]: next }))
  }

  const continueToCheckout = () => {
    const items = categories.map((category) => {
      const categoryId = (category.id || category._id || category.name).toString()
      return { ticketCategoryId: categoryId, quantity: quantities[categoryId] || 0 }
    }).filter((item) => item.quantity > 0)
    if (!items.length) return
    sessionStorage.setItem('pitchly_ticket_selection', JSON.stringify({
      matchId: id,
      items,
      matchName: match?.homeTeam && match?.awayTeam ? `${match.homeTeam} vs ${match.awayTeam}` : '',
    }))
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout/tickets/new' } })
      return
    }
    navigate('/checkout/tickets/new')
  }

  if (loading) return <LoadingSpinner />
  if (error || !match) return <EmptyState title={error ? 'Match unavailable' : 'Match not found'} description={error || 'This fixture may have moved.'} action={<Link className="btn btn-dark" to="/matches">Back to matches</Link>} />

  return (
    <div className="content-wrap section">
      <Link className="eyebrow" to="/matches" style={{ color: '#151515' }}><ArrowLeft size={14} /> Back to matches</Link>
      <div className="match-banner" style={{ marginTop: 24 }}>
        <img src={match.bannerImage || 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1800&q=85'} alt="" />
        <div className="match-banner-content">
          <p className="eyebrow">{match.competition}</p>
          <h1>{match.homeTeam} <span style={{ color: '#c7f04a' }}>vs</span> {match.awayTeam}</h1>
        </div>
      </div>
      <div className="teams-hero">
        <div className="team-name">{match.homeTeam}</div>
        <div className="versus-large">VS</div>
        <div className="team-name">{match.awayTeam}</div>
      </div>
      <div className="detail-stat-row">
        <div className="detail-stat"><small>Date</small><strong>{match.matchDate}</strong></div>
        <div className="detail-stat"><small>Kickoff</small><strong>{match.kickoffTime} WAT</strong></div>
        <div className="detail-stat"><small>Stadium</small><strong>{match.stadium}</strong></div>
        <div className="detail-stat"><small>Location</small><strong>{match.location}</strong></div>
      </div>
      <div className="detail-copy" style={{ maxWidth: 700, marginBottom: 42 }}>
        <h2>The fixture.</h2>
        <p>{match.description}</p>
      </div>
      {availabilityLoading && <p className="muted">Checking ticket inventory...</p>}
      {availabilityError && <div className="booking-review-card" role="alert"><h3>Ticket sales unavailable</h3><p className="muted">{availabilityError}</p></div>}
      {availability && !availability.salesAllowed && <div className="booking-review-card" style={{ marginBottom: 24 }}><h3>Tickets are not currently available</h3><p className="muted">This match may be cancelled, completed, paused, sold out, or outside its ticket sales window.</p></div>}
      <div className="booking-review-grid">
        <div className="booking-review-card">
          <p className="section-kicker"><Ticket size={14} /> Matchday tickets</p>
          <h2>Choose your category</h2>
          <div style={{ display: 'grid', gap: 12, marginTop: 18 }}>
            {categories.map((category) => {
              const categoryId = (category.id || category._id || category.name).toString()
              const quantity = quantities[categoryId] || 0
              const available = category.availableQuantity ?? 0
              const soldOut = available <= 0 || category.isActive === false
              const price = category.priceMinor ? category.priceMinor / 100 : category.price
              return (
                <article key={categoryId} className="ticket-category-card" style={{ opacity: soldOut ? 0.58 : 1 }}>
                  <div>
                    <h3>{category.name}</h3>
                    {category.description && <p className="muted">{category.description}</p>}
                    {(category.benefits || []).map((benefit) => <span key={benefit} className="benefit-chip">{benefit}</span>)}
                    <small className="muted">{soldOut ? 'Sold out or unavailable' : `${available} remaining`}</small>
                  </div>
                  <strong>{money(price)}</strong>
                  <div className="quantity">
                    <button type="button" disabled={quantity === 0} onClick={() => setQuantity(category, quantity - 1)} aria-label={`Remove ${category.name}`}>−</button>
                    <span>{quantity}</span>
                    <button type="button" disabled={soldOut || quantity >= (category.maxPerOrder || 6)} onClick={() => setQuantity(category, quantity + 1)} aria-label={`Add ${category.name}`}>+</button>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
        <aside className="booking-summary-card" style={{ position: 'sticky', top: 96 }}>
          <p className="section-kicker">Order summary</p>
          <div className="summary">
            <div className="summary-line"><span><Users size={13} /> Tickets</span><span>{totalTickets}</span></div>
            <div className="summary-line"><span>Subtotal</span><span>{money(total)}</span></div>
            <div className="summary-line"><span>Service fee</span><span>{money(0)}</span></div>
            <div className="summary-total"><span>Total</span><span>{money(total)}</span></div>
          </div>
          <button type="button" className="btn btn-dark" style={{ width: '100%', marginTop: 18 }} disabled={!totalTickets || !availability?.salesAllowed} onClick={continueToCheckout}>Continue to checkout</button>
          <p className="muted" style={{ fontSize: '.78rem', marginTop: 10 }}>Your reservation lasts 10 minutes. Payment is not collected in this stage.</p>
        </aside>
      </div>
    </div>
  )
}
