import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMatches } from '../hooks/useMatches'
import LoadingSpinner from '../components/common/LoadingSpinner'
import EmptyState from '../components/common/EmptyState'
import Container from '../components/common/Container'

export default function Matches() {
  const [searchParams, setSearchParams] = useSearchParams()
  
  const search = searchParams.get('search') || ''
  const competition = searchParams.get('competition') || ''
  const location = searchParams.get('location') || ''
  const status = searchParams.get('status') || ''
  const page = parseInt(searchParams.get('page') || '1')

  const filters = { search, competition, location, status, page, limit: 5 }
  const { matches, loading, error } = useMatches(filters)

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format(price)
  }

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page')
    setSearchParams(params)
  }

  const clearFilters = () => {
    setSearchParams({})
  }

  return (
    <Container className="py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-brand-black mb-2">Upcoming Matches</h1>
        <p className="text-brand-text">Buy tickets for football matches across Nigeria</p>
      </div>

      <div className="bg-brand-light rounded-card p-6 mb-8">
        <div className="grid md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Search Teams</label>
            <input
              type="text"
              placeholder="Search by team name"
              value={search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="w-full px-4 py-2 border border-brand-border rounded-btn"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold mb-2">Competition</label>
            <select
              value={competition}
              onChange={(e) => updateFilter('competition', e.target.value)}
              className="w-full px-4 py-2 border border-brand-border rounded-btn"
            >
              <option value="">All Competitions</option>
              <option value="Pitchly Premier League">Pitchly Premier League</option>
              <option value="Pitchly Cup">Pitchly Cup</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-semibold mb-2">Location</label>
            <select
              value={location}
              onChange={(e) => updateFilter('location', e.target.value)}
              className="w-full px-4 py-2 border border-brand-border rounded-btn"
            >
              <option value="">All Locations</option>
              <option value="Lagos">Lagos</option>
              <option value="Abuja">Abuja</option>
              <option value="Port Harcourt">Port Harcourt</option>
              <option value="Enugu">Enugu</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-semibold mb-2">Status</label>
            <select
              value={status}
              onChange={(e) => updateFilter('status', e.target.value)}
              className="w-full px-4 py-2 border border-brand-border rounded-btn"
            >
              <option value="">All Status</option>
              <option value="upcoming">Upcoming</option>
              <option value="live">Live</option>
            </select>
          </div>
        </div>
        
        <button onClick={clearFilters} className="px-4 py-2 border-2 border-primary-emerald text-primary-emerald rounded-btn font-heading font-semibold hover:bg-primary-emerald hover:text-white transition-all">
          Clear Filters
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <div className="text-center py-12 text-red-600">Error loading matches</div>
      ) : matches.length === 0 ? (
        <EmptyState title="No matches found" description="Try adjusting your filters." action={<button onClick={clearFilters} className="px-4 py-2 bg-primary-emerald text-white rounded-btn font-heading font-semibold">Clear Filters</button>} />
      ) : (
        <>
          <p className="text-brand-text mb-6">Showing {matches.length} matches</p>
          <div className="space-y-4">
            {matches.map((match) => (
              <div key={match.id} className="bg-white rounded-card shadow-card p-6 hover:shadow-card-hover transition-all duration-300 cursor-pointer" onClick={() => window.location.href = `/matches/${match.id}`}>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-brand-light flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-12 h-12">{match.homeBadge}</svg>
                  </div>
                  <p className="font-heading font-bold text-brand-black flex-1">{match.homeTeam}</p>
                  <p className="text-primary-emerald font-extrabold text-2xl">VS</p>
                  <p className="font-heading font-bold text-brand-black flex-1 text-right">{match.awayTeam}</p>
                  <div className="w-16 h-16 rounded-full bg-brand-light flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-12 h-12">{match.awayBadge}</svg>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm text-brand-text mb-4">
                  <span>{match.matchDate} • {match.kickoffTime} WAT</span>
                  <span>{match.stadium}</span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-primary-emerald font-bold text-xl">{formatPrice(match.minPrice)}</p>
                  <button className="px-4 py-2 bg-primary-emerald text-white rounded-btn font-heading font-semibold hover:bg-primary-dark transition-all">
                    Buy tickets
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </Container>
  )
}
