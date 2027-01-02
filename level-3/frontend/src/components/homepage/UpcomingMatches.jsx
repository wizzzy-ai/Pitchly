import { motion } from 'motion/react'
import { useMatches } from '../../hooks/useMatches'
import LoadingSpinner from '../common/LoadingSpinner'
import EmptyState from '../common/EmptyState'
import SectionHeading from '../common/SectionHeading'

export default function UpcomingMatches() {
  const { matches, loading, error } = useMatches({ status: 'upcoming', limit: 2 })

  if (loading) return <LoadingSpinner />
  if (error) return <div className="text-center py-12 text-red-600">Error loading matches</div>

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <section className="py-20 bg-brand-light">
      <div className="container mx-auto px-6">
        <SectionHeading title="Upcoming matches" link="/matches" />
        
        {matches.length === 0 ? (
          <EmptyState title="No upcoming matches" description="Check back later for upcoming fixtures." />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {matches.map((match, index) => (
              <motion.div
                key={match.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-card shadow-card overflow-hidden hover:shadow-card-hover transition-all duration-300"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold text-brand-text uppercase tracking-wider">
                      {match.competition}
                    </span>
                    <span className="text-xs font-semibold bg-blue-50 text-blue-600 px-2 py-1 rounded-full">
                      Upcoming
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full bg-brand-light flex items-center justify-center">
                      <svg viewBox="0 0 24 24" className="w-12 h-12">{match.homeBadge}</svg>
                    </div>
                    <div className="flex-1">
                      <p className="font-heading font-bold text-brand-black">{match.homeTeam}</p>
                    </div>
                    <div className="text-primary-emerald font-extrabold text-2xl">VS</div>
                    <div className="flex-1 text-right">
                      <p className="font-heading font-bold text-brand-black">{match.awayTeam}</p>
                    </div>
                    <div className="w-16 h-16 rounded-full bg-brand-light flex items-center justify-center">
                      <svg viewBox="0 0 24 24" className="w-12 h-12">{match.awayBadge}</svg>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-brand-text mb-4">
                    <span>{match.matchDate}</span>
                    <span>{match.kickoffTime} WAT</span>
                  </div>
                  
                  <p className="text-brand-text text-sm mb-4">{match.stadium}</p>
                  
                  <div className="flex items-center justify-between">
                    <p className="text-primary-emerald font-bold text-xl">{formatPrice(match.minPrice)}</p>
                    <button className="px-4 py-2 bg-primary-emerald text-white rounded-btn font-heading font-semibold hover:bg-primary-dark transition-all">
                      Buy tickets
                    </button>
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
