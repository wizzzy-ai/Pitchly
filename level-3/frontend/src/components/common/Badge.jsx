export default function Badge({ children, variant = 'available' }) {
  const variants = {
    available: 'bg-brand-accent text-primary-emerald',
    unavailable: 'bg-red-50 text-red-600',
    upcoming: 'bg-blue-50 text-blue-600',
    live: 'bg-green-50 text-green-600',
  }
  
  return (
    <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full uppercase tracking-wider ${variants[variant]}`}>
      {children}
    </span>
  )
}
