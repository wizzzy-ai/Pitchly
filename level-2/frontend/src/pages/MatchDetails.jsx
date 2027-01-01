import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useMatch } from '../hooks/useMatches'
import LoadingSpinner from '../components/common/LoadingSpinner'
import EmptyState from '../components/common/EmptyState'
import Button from '../components/common/Button'
import Container from '../components/common/Container'
import Badge from '../components/common/Badge'

export default function MatchDetails() {
  const { id } = useParams()
  const { match, loading, error } = useMatch(id)
  const [quantities, setQuantities] = useState({})

  if (loading) return <LoadingSpinner />
  if (error) return <EmptyState title="Error loading match" description={error} action={<Button onClick={() => window.location.href='/matches'}>Browse Matches</Button>} />
  if (!match) return <EmptyState title="Match not found" description="The match you're looking for doesn't exist." action={<Button onClick={() => window.location.href='/matches'}>Browse Matches</Button>} />

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format(price)
  }

  const updateQuantity = (index, delta) => {
    const cat = match.ticketCategories[index]
    const current = quantities[index] || 0
    const newQty = current + delta
    
    if (newQty >= 0 && newQty <= cat.availableQuantity) {
      setQuantities({ ...quantities, [index]: newQty })
    }
  }

  const subtotal = Object.entries(quantities).reduce((sum, [index, qty]) => {
    return sum + (match.ticketCategories[index].price * qty)
  }, 0)

  const hasTickets = Object.values(quantities).some(q => q > 0)

  return (
    <Container className="py-12">
      <div className="h-64 rounded-card overflow-hidden mb-8 relative">
        <img src={match.bannerImage || '/src/assets/images/pitch-placeholder.svg'} alt={match.homeTeam} className="w-full h-full object-cover" />
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-brand-black/90 to-transparent">
          <h1 className="text-2xl md:text-3xl font-bold text-white">{match.homeTeam} vs {match.awayTeam}</h1>
          <p className="text-white/90">{match.competition}</p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-8 mb-8">
        <div className="w-24 h-24 rounded-full bg-white shadow-lg flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-16 h-16">{match.homeBadge}</svg>
        </div>
        <p className="text-2xl font-extrabold text-brand-black">{match.homeTeam}</p>
        <p className="text-3xl font-extrabold text-primary-emerald">VS</p>
        <p className="text-2xl font-extrabold text-brand-black">{match.awayTeam}</p>
        <div className="w-24 h-24 rounded-full bg-white shadow-lg flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-16 h-16">{match.awayBadge}</svg>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <div className="text-center p-4 bg-brand-light rounded-card">
          <p className="text-xs text-brand-text uppercase tracking-wider mb-1">Date</p>
          <p className="font-semibold text-brand-black">{match.matchDate}</p>
        </div>
        <div className="text-center p-4 bg-brand-light rounded-card">
          <p className="text-xs text-brand-text uppercase tracking-wider mb-1">Kickoff</p>
          <p className="font-semibold text-brand-black">{match.kickoffTime} WAT</p>
        </div>
        <div className="text-center p-4 bg-brand-light rounded-card">
          <p className="text-xs text-brand-text uppercase tracking-wider mb-1">Stadium</p>
          <p className="font-semibold text-brand-black">{match.stadium}</p>
        </div>
        <div className="text-center p-4 bg-brand-light rounded-card">
          <p className="text-xs text-brand-text uppercase tracking-wider mb-1">Location</p>
          <p className="font-semibold text-brand-black">{match.location}</p>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-brand-black mb-4">About this match</h2>
        <p className="text-brand-text leading-relaxed">{match.description}</p>
      </div>

      <h2 className="text-2xl font-bold text-brand-black mb-6">Select Tickets</h2>
      <div className="space-y-4 mb-8">
        {match.ticketCategories.map((cat, index) => (
          <div key={index} className={`flex items-center gap-4 p-4 border border-brand-border rounded-card transition-all ${quantities[index] > 0 ? 'border-primary-emerald bg-brand-accent' : ''}`}>
            <div className="flex-1">
              <h4 className="font-bold text-brand-black">{cat.name}</h4>
              <p className="text-sm text-brand-text">{cat.availableQuantity} available</p>
            </div>
            <p className="font-bold text-primary-emerald text-lg">{formatPrice(cat.price)}</p>
            <div className="flex items-center gap-2">
              <button onClick={() => updateQuantity(index, -1)} className="w-9 h-9 border border-brand-border rounded flex items-center justify-center font-semibold hover:border-primary-emerald hover:text-primary-emerald transition-all">-</button>
              <span className="w-8 text-center font-semibold">{quantities[index] || 0}</span>
              <button onClick={() => updateQuantity(index, 1)} className="w-9 h-9 border border-brand-border rounded flex items-center justify-center font-semibold hover:border-primary-emerald hover:text-primary-emerald transition-all">+</button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-card shadow-card p-6">
        <h3 className="text-xl font-bold text-brand-black mb-4">Order Summary</h3>
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-brand-text">Subtotal</span>
            <span className="font-semibold">{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-brand-text">Service fee</span>
            <span>₦0</span>
          </div>
        </div>
        <div className="flex justify-between font-bold text-xl text-brand-black pt-4 border-t border-brand-border">
          <span>Total</span>
          <span className="text-primary-emerald">{formatPrice(subtotal)}</span>
        </div>
        <Button onClick={() => alert('Checkout coming soon')} disabled={!hasTickets} className="w-full mt-4">
          Proceed to Checkout
        </Button>
      </div>
    </Container>
  )
}
