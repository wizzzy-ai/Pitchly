import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { usePitch } from '../hooks/usePitches'
import LoadingSpinner from '../components/common/LoadingSpinner'
import EmptyState from '../components/common/EmptyState'
import Button from '../components/common/Button'
import Container from '../components/common/Container'
import Badge from '../components/common/Badge'

export default function PitchDetails() {
  const { id } = useParams()
  const { pitch, loading, error } = usePitch(id)
  const [selectedThumb, setSelectedThumb] = useState(0)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState(null)

  if (loading) return <LoadingSpinner />
  if (error) return <EmptyState title="Error loading pitch" description={error} action={<Button onClick={() => window.location.href='/pitches'}>Browse Pitches</Button>} />
  if (!pitch) return <EmptyState title="Pitch not found" description="The pitch you're looking for doesn't exist." action={<Button onClick={() => window.location.href='/pitches'}>Browse Pitches</Button>} />

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format(price)
  }

  const timeSlots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00']

  return (
    <Container className="py-12">
      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        <div className="grid grid-cols-2 gap-2">
          <div className="aspect-video rounded-card overflow-hidden">
            <img src={pitch.images?.[selectedThumb] || '/src/assets/images/pitch-placeholder.svg'} alt={pitch.name} className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-rows-3 gap-2">
            {pitch.images?.map((img, i) => (
              <div key={i} onClick={() => setSelectedThumb(i)} className={`aspect-video rounded-lg overflow-hidden cursor-pointer opacity-70 hover:opacity-100 transition-opacity ${selectedThumb === i ? 'opacity-100 ring-2 ring-primary-emerald' : ''}`}>
                <img src={img} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
        
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-brand-black">{pitch.name}</h1>
          <p className="text-brand-text flex items-center gap-2">
            <span className="inline-block">📍</span>
            {pitch.location}, {pitch.city}, {pitch.state}
          </p>
          <p className="text-4xl font-extrabold text-primary-emerald">{formatPrice(pitch.pricePerHour)}/hr</p>
          <p className="text-brand-text">{pitch.description}</p>
          
          <div className="flex flex-wrap gap-2">
            {pitch.facilities?.map((f, i) => (
              <span key={i} className="px-3 py-1 bg-brand-light text-brand-text rounded-full text-sm">{f}</span>
            ))}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-brand-light rounded-card">
              <p className="text-xs text-brand-text uppercase tracking-wider mb-1">Pitch Type</p>
              <p className="font-semibold text-brand-black">{pitch.pitchType}</p>
            </div>
            <div className="p-4 bg-brand-light rounded-card">
              <p className="text-xs text-brand-text uppercase tracking-wider mb-1">Surface</p>
              <p className="font-semibold text-brand-black">{pitch.surfaceType}</p>
            </div>
            <div className="p-4 bg-brand-light rounded-card">
              <p className="text-xs text-brand-text uppercase tracking-wider mb-1">Capacity</p>
              <p className="font-semibold text-brand-black">{pitch.capacity} players</p>
            </div>
            <div className="p-4 bg-brand-light rounded-card">
              <p className="text-xs text-brand-text uppercase tracking-wider mb-1">Availability</p>
              <Badge variant={pitch.isAvailable ? 'available' : 'unavailable'}>{pitch.isAvailable ? 'Available' : 'Unavailable'}</Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-brand-black mb-4">About this pitch</h2>
          <p className="text-brand-text leading-relaxed">{pitch.description}</p>
        </div>
        
        <div className="bg-white rounded-card shadow-card p-6 lg:sticky lg:top-24">
          <h3 className="text-xl font-bold text-brand-black mb-4">Book this pitch</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Select Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-brand-border rounded-btn"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-2">Select Time Slot</label>
              <div className="grid grid-cols-3 gap-2">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(selectedTime === time ? null : time)}
                    className={`px-3 py-2 border border-brand-border rounded-btn text-sm transition-all ${selectedTime === time ? 'bg-primary-emerald text-white border-primary-emerald' : 'hover:border-primary-emerald'}`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="pt-4 border-t border-brand-border">
              <div className="flex justify-between mb-2 text-sm">
                <span className="text-brand-text">Hourly rate</span>
                <span className="font-semibold">{formatPrice(pitch.pricePerHour)}</span>
              </div>
              <div className="flex justify-between mb-2 text-sm">
                <span className="text-brand-text">Duration</span>
                <span className="font-semibold">1 hour</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-brand-black pt-2 border-t border-brand-border">
                <span>Total</span>
                <span className="text-primary-emerald">{formatPrice(pitch.pricePerHour)}</span>
              </div>
            </div>
            
            <Button onClick={() => alert('Booking functionality coming soon')} className="w-full mt-4">
              Book Pitch
            </Button>
          </div>
        </div>
      </div>
    </Container>
  )
}
