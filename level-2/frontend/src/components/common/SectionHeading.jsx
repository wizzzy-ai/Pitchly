export default function SectionHeading({ title, link, linkText = 'View all' }) {
  return (
    <div className="flex items-center justify-between mb-8">
      <h2 className="text-3xl font-bold text-brand-black">{title}</h2>
      {link && (
        <a href={link} className="flex items-center gap-1 text-primary-emerald font-heading font-semibold hover:gap-2 transition-all">
          {linkText}
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="5" y1="12" x2="19" y2="12"/>
            <polyline points="12 5 19 12 12 19"/>
          </svg>
        </a>
      )}
    </div>
  )
}
