import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import NotificationBell from '../notifications/NotificationBell'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { user, isAuthenticated, logout, isLoading } = useAuth()
  const location = useLocation()
  useEffect(() => setOpen(false), [location.pathname])
  const links = [{ path: '/', label: 'Home' }, { path: '/pitches', label: 'Find a pitch' }, { path: '/matches', label: 'Matches' }]
  const handleLogout = async () => {
    await logout()
    setProfileOpen(false)
  }
  return (
    <header className="site-nav">
      <div className="nav-inner">
        <Link to="/" className="brand" aria-label="Pitchly home"><span className="brand-mark"><span>P</span></span>Pitchly</Link>
        <nav className="nav-links" aria-label="Primary navigation">{links.map(link => <Link className={`nav-link ${location.pathname === link.path ? 'active' : ''}`} to={link.path} key={link.path}>{link.label}</Link>)}</nav>
        {isLoading ? <div className="nav-cta opacity-60">Loading</div> : isAuthenticated ? (
          <div className="relative hidden sm:flex items-center gap-4">
            <NotificationBell />
            <div className="relative">
              <button type="button" onClick={() => setProfileOpen(!profileOpen)} className="nav-cta">
                <span className="h-7 w-7 rounded-full bg-primary-emerald text-white grid place-items-center text-xs font-bold">{user.firstName?.[0]}{user.lastName?.[0]}</span>
                {user.firstName}
              </button>
              {profileOpen && <div className="absolute right-0 top-12 w-48 rounded-lg border border-border-color bg-white p-2 shadow-lg">
                <Link to="/account" className="block rounded-md px-3 py-2 text-sm hover:bg-brand-light">My Account</Link>
                <Link to="/dashboard/user/bookings" className="block rounded-md px-3 py-2 text-sm hover:bg-brand-light">My Bookings</Link>
                <Link to="/dashboard/user/tickets" className="block rounded-md px-3 py-2 text-sm hover:bg-brand-light">My Tickets</Link>
                <Link to="/dashboard/payments" className="block rounded-md px-3 py-2 text-sm hover:bg-brand-light">Payments</Link>
                {['PITCH_OWNER', 'ADMIN'].includes(user?.role) && <><Link to="/dashboard/owner/bookings" className="block rounded-md px-3 py-2 text-sm hover:bg-brand-light">Owner Bookings</Link><Link to="/dashboard/owner/availability" className="block rounded-md px-3 py-2 text-sm hover:bg-brand-light">Availability</Link></>}
                <button type="button" onClick={handleLogout} className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-brand-light">Logout</button>
              </div>}
            </div>
          </div>
        ) : <div className="hidden sm:flex gap-2"><Link className="nav-link px-3" to="/login">Sign In</Link><Link className="nav-cta" to="/register">Get Started</Link></div>}
        <button className="menu-button" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
      {open && <nav className="mobile-drawer">
        {links.map(link => <Link to={link.path} key={link.path}>{link.label}</Link>)}
        {isAuthenticated ? <><Link to="/account">My Account</Link><button type="button" onClick={handleLogout}>Logout</button></> : <><Link to="/login">Sign In</Link><Link to="/register">Get Started</Link></>}
      </nav>}
    </header>
  )
}
