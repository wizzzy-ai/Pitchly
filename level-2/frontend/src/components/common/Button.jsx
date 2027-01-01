export default function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const baseStyles = 'inline-flex items-center justify-center gap-2 font-heading font-semibold rounded-btn transition-all'
  
  const variants = {
    primary: 'bg-primary-emerald text-white hover:bg-primary-dark',
    outline: 'border-2 border-primary-emerald text-primary-emerald hover:bg-primary-emerald hover:text-white',
    white: 'bg-white text-primary-emerald hover:bg-brand-light',
  }
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-5 py-2.5 text-lg',
  }
  
  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
