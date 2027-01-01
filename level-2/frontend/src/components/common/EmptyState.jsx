export default function EmptyState({ title = 'No results found', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center bg-brand-light rounded-card">
      <div className="w-16 h-16 text-brand-text/30 mb-4">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      </div>
      <h3 className="text-xl font-bold text-brand-black mb-2">{title}</h3>
      {description && <p className="text-brand-text mb-4">{description}</p>}
      {action && action}
    </div>
  )
}
