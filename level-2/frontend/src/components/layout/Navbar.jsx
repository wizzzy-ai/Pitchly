import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-brand-border">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary-emerald rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">P</span>
          </div>
          <span className="font-heading font-extrabold text-xl text-brand-black">Pitchly</span>
        </Link>
        
        <ul className="hidden md:flex items-center gap-8">
          <li><Link to="/" className="font-heading font-semibold text-brand-text hover:text-primary-emerald transition-colors">Home</Link></li>
          <li><Link to="/pitches" className="font-heading font-semibold text-brand-text hover:text-primary-emerald transition-colors">Find a Pitch</Link></li>
          <li><Link to="/matches" className="font-heading font-semibold text-brand-text hover:text-primary-emerald transition-colors">Matches</Link></li>
        </ul>
        
        <div className="hidden md:flex items-center gap-3">
          <button className="px-4 py-2 border-2 border-primary-emerald text-primary-emerald rounded-btn font-heading font-semibold hover:bg-primary-emerald hover:text-white transition-all">
            Sign In
          </button>
          <button className="px-4 py-2 bg-primary-emerald text-white rounded-btn font-heading font-semibold hover:bg-primary-dark transition-all">
            Get Started
          </button>
        </div>
      </div>
    </nav>
  )
}
