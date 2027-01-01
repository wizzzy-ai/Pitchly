import { useState } from 'react'
import { X } from 'lucide-react'

export default function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-brand-black/80" onClick={onClose}></div>
      <div className="relative bg-white rounded-card p-6 max-w-md w-full animate-in">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-brand-text hover:text-brand-black transition-colors"
          aria-label="Close modal"
        >
          <X />
        </button>
        {title && <h3 className="text-xl font-bold text-brand-black mb-4">{title}</h3>}
        {children}
      </div>
    </div>
  )
}
