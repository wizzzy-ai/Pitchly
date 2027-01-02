import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Account() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase()
  const handleLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }
  return (
    <section className="container mx-auto px-6 py-16 max-w-3xl">
      <div className="rounded-2xl border border-border-color bg-white p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="h-20 w-20 rounded-full bg-primary-emerald text-white grid place-items-center text-2xl font-heading font-bold">{initials}</div>
          <div><h1 className="text-3xl font-heading font-bold text-deep-black-green">{user?.firstName} {user?.lastName}</h1><p className="text-secondary-text">{user?.email}</p></div>
        </div>
        <dl className="mt-8 grid sm:grid-cols-2 gap-4">
          <div className="rounded-lg bg-brand-light p-4"><dt className="text-xs uppercase text-secondary-text">Role</dt><dd className="mt-1 font-semibold">{user?.role}</dd></div>
          <div className="rounded-lg bg-brand-light p-4"><dt className="text-xs uppercase text-secondary-text">Member since</dt><dd className="mt-1 font-semibold">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</dd></div>
        </dl>
        <button onClick={handleLogout} className="mt-8 rounded-lg border border-primary-emerald px-5 py-3 font-semibold text-primary-emerald hover:bg-primary-emerald hover:text-white">Logout</button>
      </div>
    </section>
  )
}
