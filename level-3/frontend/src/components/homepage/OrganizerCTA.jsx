import { motion } from 'motion/react'
import { useNavigate } from 'react-router-dom'

export default function OrganizerCTA() {
  const navigate = useNavigate()
  return (
    <section className="py-20 bg-primary-emerald relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1200&q=80')] bg-cover bg-center opacity-15"></div>
      <div className="container mx-auto px-6 relative">
        <div className="max-w-3xl mx-auto text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-white mb-4"
          >
            Own a pitch or organise football matches?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-white/90 text-lg mb-8"
          >
            Reach more players, manage bookings and connect with football fans across Nigeria.
          </motion.p>
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            onClick={() => navigate('/register')}
            className="px-8 py-3 bg-white text-primary-emerald rounded-btn font-heading font-semibold hover:bg-brand-light transition-all"
          >
            Become a partner
          </motion.button>
        </div>
      </div>
    </section>
  )
}
