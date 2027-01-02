import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, Mail } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  if (isAuthenticated) return <Navigate to="/" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(form)
      const destination = location.state?.from
      navigate(destination?.startsWith('/') ? destination : '/', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to sign in')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-80px)] grid lg:grid-cols-2 bg-white">
      <div className="hidden lg:flex relative overflow-hidden bg-deep-black-green p-12 flex-col justify-end">
        <img src="https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=1200&q=85" alt="" className="absolute inset-0 w-full h-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-t from-deep-black-green via-deep-black-green/40 to-transparent" />
        <div className="relative z-10 text-white max-w-lg">
          <Link to="/" className="inline-flex items-center gap-2 text-white/90 mb-20"><ArrowLeft size={18} /> Back to Pitchly</Link>
          <h1 className="text-5xl font-heading font-extrabold leading-tight">Your next game<br />starts here.</h1>
          <p className="text-white/80 mt-5 text-lg">Discover pitches, book your next match and experience football like never before.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="brand mb-10 inline-flex"><span className="brand-mark"><span>P</span></span>Pitchly</Link>
          <h2 className="text-3xl font-heading font-bold text-deep-black-green">Welcome back</h2>
          <p className="text-secondary-text mt-2 mb-8">Sign in to continue to Pitchly.</p>
          {error && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <form onSubmit={submit} className="space-y-5">
            <label className="block">
              <span className="text-sm font-semibold text-deep-black-green">Email address</span>
              <div className="mt-2 relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-text" />
                <input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-border-color py-3 pl-11 pr-4 focus:border-primary-emerald focus:outline-none" />
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-deep-black-green">Password</span>
              <div className="mt-2 relative">
                <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-lg border border-border-color py-3 px-4 pr-12 focus:border-primary-emerald focus:outline-none" />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-text"><EyeOff size={18} className={showPassword ? 'hidden' : ''} /><Eye size={18} className={showPassword ? '' : 'hidden'} /></button>
              </div>
            </label>
            <button disabled={submitting} className="w-full rounded-lg bg-primary-emerald px-5 py-3 font-heading font-semibold text-white disabled:opacity-60">{submitting ? 'Signing in...' : 'Sign in'}</button>
          </form>
          <p className="text-center text-sm text-secondary-text mt-6">New to Pitchly? <Link to="/register" className="font-semibold text-primary-emerald">Create an account</Link></p>
        </div>
      </div>
    </div>
  )
}
