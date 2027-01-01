import { Link } from 'react-router-dom'

export default function Footer() {
  const currentYear = new Date().getFullYear()
  
  return (
    <footer className="bg-brand-black text-white py-16">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary-emerald rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">P</span>
              </div>
              <span className="font-heading font-extrabold text-xl">Pitchly</span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed">
              Book football pitches and buy match tickets across Nigeria. Your game. Your pitch.
            </p>
          </div>
          
          <div>
            <h4 className="font-heading font-bold mb-4">Explore</h4>
            <ul className="space-y-2">
              <li><Link to="/pitches" className="text-white/70 hover:text-white text-sm transition-colors">Find a Pitch</Link></li>
              <li><Link to="/matches" className="text-white/70 hover:text-white text-sm transition-colors">Matches</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading font-bold mb-4">Company</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-white/70 hover:text-white text-sm transition-colors">About Us</a></li>
              <li><a href="#" className="text-white/70 hover:text-white text-sm transition-colors">Partners</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading font-bold mb-4">Support</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-white/70 hover:text-white text-sm transition-colors">Help Center</a></li>
              <li><a href="#" className="text-white/70 hover:text-white text-sm transition-colors">Contact Us</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-white/50 text-sm">
          <p>&copy; {currentYear} Pitchly. All rights reserved.</p>
          <p>Built for Codveda Technologies Internship</p>
        </div>
      </div>
    </footer>
  )
}
