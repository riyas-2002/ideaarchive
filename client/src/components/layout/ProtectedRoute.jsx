import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../../store/authStore.js';

// Used two ways:
//   1. As a layout route wrapper (no children prop) — renders <Outlet />
//   2. As an inline wrapper (children prop) — renders children
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, token } = useAuthStore();

  if (!token || !user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;

  // If used as a layout route element (wrapping DashboardLayout via App.jsx),
  // children will be the DashboardLayout which contains <Outlet />.
  // Return it directly so the outlet chain stays intact.
  return children ?? <Outlet />;
}
