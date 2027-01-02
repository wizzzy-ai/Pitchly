import { motion } from 'motion/react'
import { MapPin, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePitches } from '../../hooks/usePitches'
import LoadingSpinner from '../common/LoadingSpinner'
import EmptyState from '../common/EmptyState'
import SectionHeading from '../common/SectionHeading'

export default function PopularPitches() {
  const { pitches, loading, error } = usePitches({ isAvailable: true, limit: 3 })

  if (loading) return <LoadingSpinner />
  if (error) return <div className="text-center py-12 text-red-600">Error loading pitches</div>

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <SectionHeading title="Popular pitches" link="/pitches" />
        
        {pitches.length === 0 ? (
          <EmptyState title="No pitches available" description="Check back later for available pitches." />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pitches.map((pitch, index) => (
              <motion.div
                key={pitch.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group cursor-pointer"
              >
                <div className="bg-white rounded-card shadow-card overflow-hidden hover:shadow-card-hover transition-all duration-300">
                  <div className="aspect-video overflow-hidden">
                    <img 
                      src={pitch.images?.[0] || '/src/assets/images/pitch-placeholder.svg'}
                      alt={pitch.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-heading font-bold text-lg text-brand-black">{pitch.name}</h3>
                      <span className="text-xs font-semibold bg-brand-accent text-primary-emerald px-2 py-1 rounded-full">
                        Available
                      </span>
                    </div>
                    <p className="flex items-center gap-1 text-brand-text text-sm mb-2">
                      <MapPin className="w-4 h-4" />
                      {pitch.city}, {pitch.state}
                    </p>
                    <p className="text-primary-emerald font-bold text-lg mb-2">{formatPrice(pitch.pricePerHour)}/hr</p>
                    <p className="text-brand-text text-sm mb-4">{pitch.pitchType} • {pitch.surfaceType}</p>
                    <Link 
                      to={`/pitches/${pitch.id}`}
                      className="inline-flex items-center gap-1 text-primary-emerald font-semibold text-sm hover:gap-2 transition-all"
                    >
                      View details
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
