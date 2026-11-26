import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { FullPageLoader } from '@/components/common/States'

// Signed-in users only. Remembers where they were going.
export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <FullPageLoader />
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />
}

// Admins only (HOD, Head CR, Head GR). The database enforces this too via RLS.
export function AdminRoute() {
  const { isAdmin, profile } = useAuth()
  if (!profile) return <FullPageLoader />
  return isAdmin ? <Outlet /> : <Navigate to="/home" replace />
}

// Landing / login / signup: send signed-in users to the app.
export function GuestRoute() {
  const { user, loading } = useAuth()
  if (loading) return <FullPageLoader />
  return user ? <Navigate to="/home" replace /> : <Outlet />
}
