import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Users, CalendarDays, Clock3 } from 'lucide-react'
import { usePitch } from '../hooks/usePitches'
import { useAuth } from '../hooks/useAuth'
import { bookingService } from '../services/bookingService'
import LoadingSpinner from '../components/common/LoadingSpinner'
import EmptyState from '../components/common/EmptyState'

const money = (minor) => new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 0,
}).format(minor ? minor / 100 : 0)

const todayForInput = () => {
  const date = new Date()
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 10)
}

export default function PitchDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { pitch, loading, error } = usePitch(id)
  const [thumb, setThumb] = useState(0)
  const [date, setDate] = useState(todayForInput())
  const [availability, setAvailability] = useState(null)
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  const [availabilityError, setAvailabilityError] = useState('')
  const [time, setTime] = useState('')
  const [duration, setDuration] = useState(60)
  const [players, setPlayers] = useState(10)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!id || !date) return
    let cancelled = false
    setAvailabilityLoading(true)
    setAvailabilityError('')
    setTime('')
    bookingService.availability(id, date)
      .then((response) => { if (!cancelled) setAvailability(response.data) })
      .catch((err) => { if (!cancelled) setAvailabilityError(err.message || 'Unable to load availability') })
      .finally(() => { if (!cancelled) setAvailabilityLoading(false) })
    return () => { cancelled = true }
  }, [id, date])

  useEffect(() => {
    if (!pitch) return
    setPlayers(Math.min(pitch.capacity || 10, 10))
  }, [pitch])

  const interval = availability?.intervalMinutes || 60
  const minDuration = availability?.minimumDurationMinutes || 60
  const maxDuration = availability?.maximumDurationMinutes || 180
  const hourlyMinor = pitch ? Math.round(pitch.pricePerHour * 100) : 0
  const subtotalMinor = Math.round(hourlyMinor * duration / 60)

  const selectedSlot = useMemo(() => availability?.slots?.find((slot) => slot.start === time), [availability, time])

  if (loading) return <LoadingSpinner />
  if (error || !pitch) return <EmptyState title={error ? 'Pitch unavailable' : 'Pitch not found'} description={error || 'This pitch may have moved.'} action={<Link className="btn btn-dark" to="/pitches">Back to pitches</Link>} />

  const images = pitch.images?.length ? pitch.images : ['https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=1600&q=85']
  const durationOptions = []
  for (let value = minDuration; value <= maxDuration; value += interval) durationOptions.push(value)
  const canEndSelectedPeriod = selectedSlot && availability.slots.some((slot) => {
    if (slot.start !== time) return false
    const startIndex = availability.slots.findIndex((item) => item.start === time)
    const endIndex = startIndex + duration / interval
    return endIndex <= availability.slots.length && availability.slots.slice(startIndex, endIndex).every((item) => item.status === 'available')
  })

  const continueToReview = () => {
    if (!time || !canEndSelectedPeriod) return
    const selection = {
      pitchId: pitch.id,
      pitchName: pitch.name,
      pitchAddress: `${pitch.location}, ${pitch.city}, ${pitch.state}`,
      pitchImage: images[0],
      date,
      startTime: time,
      durationMinutes: duration,
      numberOfPlayers: players,
      customerNotes: notes,
      hourlyMinor,
      subtotalMinor,
    }
    sessionStorage.setItem('pitchly_booking_selection', JSON.stringify(selection))
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/booking/review' } })
      return
    }
    navigate('/booking/review')
  }

  return (
    <>
      <section className="detail-hero">
        <div className="content-wrap">
          <Link className="eyebrow" to="/pitches"><ArrowLeft size={14} /> Back to pitches</Link>
          <h1 className="detail-title">{pitch.name}</h1>
          <p className="muted" style={{ color: 'rgba(243,241,235,.7)' }}><MapPin size={14} style={{ verticalAlign: '-2px' }} /> {pitch.location}, {pitch.city}, {pitch.state}</p>
        </div>
      </section>
      <div className="content-wrap detail-layout">
        <div>
          <div className="gallery-main"><img src={images[thumb]} alt={pitch.name} /></div>
          <div className="thumbs">{images.map((image, index) => <button type="button" className={'thumb ' + (thumb === index ? 'active' : '')} onClick={() => setThumb(index)} key={image}><img src={image} alt={'View ' + (index + 1)} /></button>)}</div>
          <div className="detail-copy" style={{ marginTop: 45 }}>
            <h2>Play here.</h2><p>{pitch.description}</p>
            <div className="specs">
              <div className="spec"><small>Pitch type</small><strong>{pitch.pitchType}</strong></div>
              <div className="spec"><small>Surface</small><strong>{pitch.surfaceType}</strong></div>
              <div className="spec"><small>Capacity</small><strong>{pitch.capacity} players</strong></div>
              <div className="spec"><small>Status</small><strong className={pitch.isAvailable ? 'lime' : ''}>{pitch.isAvailable ? 'Available' : 'Unavailable'}</strong></div>
            </div>
          </div>
        </div>
        <aside className="ticket-box">
          <p className="section-kicker">Reserve this pitch</p>
          <h2>{money(hourlyMinor)} <small className="muted" style={{ fontSize: '.9rem', fontFamily: 'DM Sans' }}>/ hour</small></h2>
          <label className="field">
            <span style={{ display: 'block', marginBottom: 7, fontSize: '.72rem', textTransform: 'uppercase' }}>Date</span>
            <input className="date-field" type="date" min={todayForInput()} value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <div style={{ marginTop: 20 }}>
            <p className="section-kicker"><CalendarDays size={13} /> Available time slots</p>
            {availabilityLoading && <p className="muted">Loading availability...</p>}
            {availabilityError && <p role="alert" style={{ color: '#b42318' }}>{availabilityError}</p>}
            <div className="time-slot-grid">
              {availability?.slots?.map((slot) => (
                <button type="button" key={slot.start} disabled={slot.status !== 'available'} className={'time-slot ' + (time === slot.start ? 'selected ' : '') + slot.status} onClick={() => setTime(slot.start)}>
                  <span>{slot.start}</span>
                  <small>{slot.status}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="booking-select-grid">
            <label className="field"><span>Duration</span><select value={duration} onChange={(event) => setDuration(Number(event.target.value))}>{durationOptions.map((value) => <option key={value} value={value}>{value / 60} hour{value !== 60 ? 's' : ''}</option>)}</select></label>
            <label className="field"><span><Users size={13} /> Players</span><input type="number" min="1" max={pitch.capacity} value={players} onChange={(event) => setPlayers(Number(event.target.value))} /></label>
          </div>
          <label className="field"><span>Notes <em>(optional)</em></span><textarea value={notes} maxLength="1000" onChange={(event) => setNotes(event.target.value)} /></label>
          <div className="summary">
            <div className="summary-line"><span>Hourly rate</span><span>{money(hourlyMinor)}</span></div>
            <div className="summary-line"><span>Duration</span><span>{duration / 60} hour{duration !== 60 ? 's' : ''}</span></div>
            <div className="summary-line"><span><Clock3 size={13} /> Start</span><span>{time || 'Not selected'}</span></div>
            <div className="summary-total"><span>Reservation total</span><span>{money(subtotalMinor)}</span></div>
          </div>
          <button type="button" className="btn btn-dark" style={{ width: '100%', marginTop: 22 }} disabled={!time || !canEndSelectedPeriod || players < 1 || players > pitch.capacity} onClick={continueToReview}>Review reservation</button>
          <p className="muted" style={{ fontSize: '.78rem', marginTop: 10 }}>No payment is required for this demonstration reservation.</p>
        </aside>
      </div>
    </>
  )
}
