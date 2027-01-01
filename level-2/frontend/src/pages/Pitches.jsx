import { useState } from 'react'
import { Search, ChevronDown, X } from 'lucide-react'
import { usePitches } from '../hooks/usePitches'
import { useSearchParams, useNavigate } from 'react-router-dom'
import LoadingSpinner from '../components/common/LoadingSpinner'
import EmptyState from '../components/common/EmptyState'
import Button from '../components/common/Button'
import Container from '../components/common/Container'
import Modal from '../components/common/Modal'
import { useDebounce } from '../hooks/useDebounce'

export default function Pitches() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [modalOpen, setModalOpen] = useState(false)
  
  const search = useDebounce(searchParams.get('search') || '', 500)
  const city = searchParams.get('city') || ''
  const pitchType = searchParams.get('pitchType') || ''
  const surfaceType = searchParams.get('surfaceType') || ''
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const isAvailable = searchParams.get('isAvailable') || ''
  const page = parseInt(searchParams.get('page') || '1')

  const filters = { search, city, pitchType, surfaceType, minPrice, maxPrice, isAvailable, page, limit: 6 }
  const { pitches, loading, error } = usePitches(filters)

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

  const handlePitchClick = (id) => {
    navigate(`/pitches/${id}`)
  }

  return (
    <Container className="py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-brand-black mb-2">Find a Pitch</h1>
        <p className="text-brand-text">Discover football pitches across Nigeria</p>
      </div>

      <div className="bg-brand-light rounded-card p-6 mb-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text" />
              <input
                type="text"
                placeholder="Search by name or location"
                value={searchParams.get('search') || ''}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-brand-border rounded-btn"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-semibold mb-2">City</label>
            <select
              value={city}
              onChange={(e) => updateFilter('city', e.target.value)}
              className="w-full px-4 py-2 border border-brand-border rounded-btn"
            >
              <option value="">All Cities</option>
              <option value="Lagos">Lagos</option>
              <option value="Abuja">Abuja</option>
              <option value="Port Harcourt">Port Harcourt</option>
              <option value="Ibadan">Ibadan</option>
              <option value="Enugu">Enugu</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-semibold mb-2">Pitch Type</label>
            <select
              value={pitchType}
              onChange={(e) => updateFilter('pitchType', e.target.value)}
              className="w-full px-4 py-2 border border-brand-border rounded-btn"
            >
              <option value="">All Types</option>
              <option value="5-a-side">5-a-side</option>
              <option value="7-a-side">7-a-side</option>
              <option value="11-a-side">11-a-side</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-semibold mb-2">Availability</label>
            <select
              value={isAvailable}
              onChange={(e) => updateFilter('isAvailable', e.target.value)}
              className="w-full px-4 py-2 border border-brand-border rounded-btn"
            >
              <option value="">All</option>
              <option value="true">Available Only</option>
            </select>
          </div>
        </div>
        
        <div className="flex gap-3">
          <Button onClick={clearFilters} variant="outline">Clear Filters</Button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <div className="text-center py-12 text-red-600">Error loading pitches</div>
      ) : pitches.length === 0 ? (
        <EmptyState title="No pitches found" description="Try adjusting your filters." action={<Button onClick={clearFilters}>Clear Filters</Button>} />
      ) : (
        <>
          <p className="text-brand-text mb-6">Showing {pitches.length} pitches</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {pitches.map((pitch) => (
              <div key={pitch.id} onClick={() => handlePitchClick(pitch.id)} className="bg-white rounded-card shadow-card overflow-hidden hover:shadow-card-hover transition-all duration-300 cursor-pointer">
                <div className="aspect-video overflow-hidden">
                  <img src={pitch.images?.[0] || '/src/assets/images/pitch-placeholder.svg'} alt={pitch.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-5">
                  <h3 className="font-heading font-bold text-lg text-brand-black mb-2">{pitch.name}</h3>
                  <p className="text-brand-text text-sm mb-2">{pitch.city}, {pitch.state}</p>
                  <p className="text-primary-emerald font-bold text-lg mb-2">{formatPrice(pitch.pricePerHour)}/hr</p>
                  <p className="text-brand-text text-sm">{pitch.pitchType} • {pitch.surfaceType}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Coming Soon">
        <p className="text-brand-text">Authentication will be available in a future update.</p>
      </Modal>
    </Container>
  )
}
