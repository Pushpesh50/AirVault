import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './useAuth';

export function RequireAuth({ admin = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="mx-auto max-w-7xl px-4 py-16 text-center text-slate-600">Loading your account…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (admin && user.role !== 'admin') return <Navigate to="/account" replace />;
  return <Outlet />;
}
