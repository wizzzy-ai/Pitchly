import { motion } from 'motion/react'
import { ArrowRight, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function HeroSection() {
  return (
    <section className="min-h-[90vh] flex items-center bg-gradient-to-br from-brand-light to-white overflow-hidden py-20">
      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-1 bg-primary-emerald rounded"></div>
              <span className="font-heading font-bold text-sm tracking-widest text-primary-emerald uppercase">
                Book. Play. Watch.
              </span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-extrabold italic leading-tight mb-6">
              <span className="block text-brand-black">Your game.</span>
              <span className="block text-primary-emerald">Your pitch.</span>
            </h1>
            
            <p className="text-lg text-brand-text mb-8 max-w-lg">
              Book football pitches and buy match tickets across Nigeria.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Link 
                to="/pitches"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary-emerald text-white rounded-btn font-heading font-semibold hover:bg-primary-dark transition-all hover:-translate-y-1"
              >
                Find a pitch
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link 
                to="/matches"
                className="inline-flex items-center gap-2 px-6 py-3 border-2 border-primary-emerald text-primary-emerald rounded-btn font-heading font-semibold hover:bg-primary-emerald hover:text-white transition-all hover:-translate-y-1"
              >
                <Ticket className="w-5 h-5" />
                Buy tickets
              </Link>
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative rounded-3xl overflow-hidden aspect-[4/3] shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&q=80"
                alt="Football player on pitch"
                className="w-full h-full object-cover object-center-[30%]"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-primary-emerald/10 to-transparent pointer-events-none"></div>
            </div>
            <div className="absolute -top-5 -right-5 w-48 h-48 border-2 border-brand-accent rounded-3xl rotate-12 -z-10"></div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
