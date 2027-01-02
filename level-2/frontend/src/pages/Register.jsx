import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, Check } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function Register() {
  const { register, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const checks = useMemo(() => ({
    length: form.password.length >= 15,
    upper: /[A-Z]/.test(form.password),
    lower: /[a-z]/.test(form.password),
    number: /\d/.test(form.password),
    symbol: /[^A-Za-z0-9]/.test(form.password),
  }), [form.password])
  if (isAuthenticated) return <Navigate to="/" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!Object.values(checks).every(Boolean)) { setError('Please meet all password strength requirements'); return }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return }
    setSubmitting(true)
    try {
      await register(form)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to create account')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-80px)] grid lg:grid-cols-2 bg-white">
      <div className="hidden lg:flex relative overflow-hidden bg-deep-black-green p-12 flex-col justify-end">
        <img src="https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200&q=85" alt="" className="absolute inset-0 w-full h-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-t from-deep-black-green via-deep-black-green/40 to-transparent" />
        <div className="relative z-10 text-white max-w-lg">
          <Link to="/" className="inline-flex items-center gap-2 text-white/90 mb-20"><ArrowLeft size={18} /> Back to Pitchly</Link>
          <h1 className="text-5xl font-heading font-extrabold leading-tight">Join Pitchly.</h1>
          <p className="text-white/80 mt-5 text-lg">Create your account and discover a better way to play and watch football.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="brand mb-8 inline-flex"><span className="brand-mark"><span>P</span></span>Pitchly</Link>
          <h2 className="text-3xl font-heading font-bold text-deep-black-green">Create your account</h2>
          {error && <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <form onSubmit={submit} className="mt-7 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <label><span className="text-sm font-semibold">First name</span><input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="mt-2 w-full rounded-lg border border-border-color px-4 py-3 focus:border-primary-emerald focus:outline-none" /></label>
              <label><span className="text-sm font-semibold">Last name</span><input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="mt-2 w-full rounded-lg border border-border-color px-4 py-3 focus:border-primary-emerald focus:outline-none" /></label>
            </div>
            <label className="block"><span className="text-sm font-semibold">Email address</span><input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-2 w-full rounded-lg border border-border-color px-4 py-3 focus:border-primary-emerald focus:outline-none" /></label>
            <label className="block"><span className="text-sm font-semibold">Password</span><div className="mt-2 relative"><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-lg border border-border-color px-4 py-3 pr-12 focus:border-primary-emerald focus:outline-none" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-text">{showPassword ? <Eye size={18} /> : <EyeOff size={18} />}</button></div></label>
            <div className="grid grid-cols-2 gap-2 text-xs text-secondary-text">{Object.entries(checks).map(([key, passed]) => <span key={key} className={passed ? 'text-primary-emerald' : ''}><Check size={12} className="inline mr-1" />{key === 'length' ? '15+ characters' : key}</span>)}</div>
            <label className="block"><span className="text-sm font-semibold">Confirm password</span><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" required value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} className="mt-2 w-full rounded-lg border border-border-color px-4 py-3 focus:border-primary-emerald focus:outline-none" />{form.confirmPassword && <span className={`mt-1 block text-xs ${form.confirmPassword === form.password ? 'text-primary-emerald' : 'text-red-600'}`}>{form.confirmPassword === form.password ? 'Passwords match' : 'Passwords do not match'}</span>}</label>
            <button disabled={submitting} className="w-full rounded-lg bg-primary-emerald px-5 py-3 font-heading font-semibold text-white disabled:opacity-60">{submitting ? 'Creating account...' : 'Create account'}</button>
          </form>
          <p className="text-center text-sm text-secondary-text mt-6">Already have an account? <Link to="/login" className="font-semibold text-primary-emerald">Sign in</Link></p>
        </div>
      </div>
    </div>
  )
}
