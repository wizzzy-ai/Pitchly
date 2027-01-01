import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(null)

  const faqs = [
    {
      question: 'How do I book a football pitch?',
      answer: 'Browse our pitches page, select your preferred pitch, choose a date and time slot, and complete your booking. Currently this is a demonstration - real bookings will be available soon.'
    },
    {
      question: 'How can I purchase match tickets?',
      answer: 'View upcoming matches, select your preferred ticket category (Regular, Premium, VIP, or VVIP), choose your quantity, and proceed to checkout. Ticket purchasing is coming soon.'
    },
    {
      question: 'Can I cancel a reservation?',
      answer: 'Cancellation policies will be implemented when real booking functionality is added. For now, this is a demonstration of the interface.'
    },
    {
      question: 'How do I receive my tickets?',
      answer: 'Digital tickets will be delivered to your account after purchase. You will be able to access them via the app and present QR codes at the venue.'
    },
    {
      question: 'How can I list my football pitch?',
      answer: 'Pitch owners can partner with Pitchly to list their venues. Contact us to become a partner and reach more players. This feature is coming soon.'
    },
    {
      question: 'Is Pitchly available outside Lagos?',
      answer: 'Yes! We are currently demonstrating pitches and matches in Lagos, Abuja, Port Harcourt, Ibadan, Enugu, and Kaduna. We plan to expand to more cities across Nigeria.'
    },
  ]

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl font-bold text-center text-brand-black mb-12">Frequently asked questions</h2>
        
        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="border-b border-brand-border">
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full text-left py-6 flex items-center justify-between font-heading font-semibold text-brand-black hover:text-primary-emerald transition-colors"
              >
                {faq.question}
                <ChevronDown className={`w-5 h-5 transition-transform ${openIndex === index ? 'rotate-180' : ''}`} />
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${openIndex === index ? 'max-h-40 pb-6' : 'max-h-0'}`}>
                <p className="text-brand-text leading-relaxed">{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
