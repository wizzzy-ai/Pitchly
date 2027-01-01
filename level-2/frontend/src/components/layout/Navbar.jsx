import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [location])

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/pitches', label: 'Find a Pitch' },
    { path: '/matches', label: 'Matches' },
    { path: '#how-it-works', label: 'How It Works' },
  ]

  const handleAuthClick = () => {
    alert('Authentication coming soon in a future update.')
  }

  return (
    <nav className={`sticky top-0 z-50 bg-white border-b border-brand-border transition-shadow duration-300 ${isScrolled ? 'shadow-lg' : ''}`}>
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary-emerald rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">P</span>
          </div>
          <span className="font-heading font-extrabold text-xl text-brand-black">Pitchly</span>
        </Link>
        
        <ul className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.path}>
              <Link 
                to={link.path} 
                className={`font-heading font-semibold transition-colors ${
                  location.pathname === link.path 
                    ? 'text-primary-emerald relative after:content-[""] after:absolute after:-bottom-1 after:left-0 after:right-0 after:h-0.5 after:bg-primary-emerald' 
                    : 'text-brand-text hover:text-primary-emerald'
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        
        <div className="hidden md:flex items-center gap-3">
          <button onClick={handleAuthClick} className="px-4 py-2 border-2 border-primary-emerald text-primary-emerald rounded-btn font-heading font-semibold hover:bg-primary-emerald hover:text-white transition-all">
            Sign In
          </button>
          <button onClick={handleAuthClick} className="px-4 py-2 bg-primary-emerald text-white rounded-btn font-heading font-semibold hover:bg-primary-dark transition-all">
            Get Started
          </button>
        </div>

        <button 
          className="md:hidden p-2"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden fixed top-[72px] left-0 right-0 bg-white border-b border-brand-border transition-all duration-300 ${isMobileMenuOpen ? 'max-h-screen' : 'max-h-0 overflow-hidden'}`}>
        <ul className="px-6 py-4 space-y-4">
          {navLinks.map((link) => (
            <li key={link.path}>
              <Link 
                to={link.path} 
                className={`block font-heading font-semibold py-2 transition-colors ${
                  location.pathname === link.path ? 'text-primary-emerald' : 'text-brand-text'
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="pt-4 space-y-2">
            <button onClick={handleAuthClick} className="w-full px-4 py-2 border-2 border-primary-emerald text-primary-emerald rounded-btn font-heading font-semibold">
              Sign In
            </button>
            <button onClick={handleAuthClick} className="w-full px-4 py-2 bg-primary-emerald text-white rounded-btn font-heading font-semibold">
              Get Started
            </button>
          </li>
        </ul>
      </div>
    </nav>
  )
}
