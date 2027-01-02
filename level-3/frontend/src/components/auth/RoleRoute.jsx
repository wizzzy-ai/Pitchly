import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import ProtectedRoute from './ProtectedRoute'

export default function RoleRoute({ roles, children }) {
  return (
    <ProtectedRoute>
      <RoleCheck roles={roles}>{children}</RoleCheck>
    </ProtectedRoute>
  )
}

function RoleCheck({ roles, children }) {
  const { user } = useAuth()
  if (!roles.includes(user?.role)) return <Navigate to="/account" replace />
  return children
}
