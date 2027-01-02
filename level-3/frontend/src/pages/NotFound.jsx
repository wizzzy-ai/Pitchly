import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container mx-auto py-20 text-center">
      <h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1>
      <p className="text-brand-text mb-4">The page you're looking for doesn't exist.</p>
      <Link to="/" className="text-primary-emerald hover:underline">
        Go to Home
      </Link>
    </div>
  )
}
