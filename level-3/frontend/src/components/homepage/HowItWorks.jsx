import { motion } from 'motion/react'

export default function HowItWorks() {
  const steps = [
    { number: '01', title: 'Discover', description: 'Find nearby football pitches or upcoming matches across Nigeria.' },
    { number: '02', title: 'Choose', description: 'Select your preferred pitch, time slot or ticket category.' },
    { number: '03', title: 'Play or Watch', description: 'Enjoy your football experience with easy booking.' },
  ]

  return (
    <section className="py-20 bg-brand-accent">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl font-bold text-center text-brand-black mb-12">How it works</h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-primary-emerald text-white rounded-full flex items-center justify-center font-heading font-extrabold text-2xl mx-auto mb-4">
                {step.number}
              </div>
              <h3 className="font-heading font-bold text-xl text-brand-black mb-2">{step.title}</h3>
              <p className="text-brand-text">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
