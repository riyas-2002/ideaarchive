import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import useAuthStore from './store/authStore.js';
import DashboardLayout  from './components/layout/DashboardLayout.jsx';
import LandingPage      from './pages/LandingPage.jsx';
import LoginPage        from './pages/LoginPage.jsx';
import RegisterPage     from './pages/RegisterPage.jsx';
import DashboardPage    from './pages/DashboardPage.jsx';
import FeedPage         from './pages/FeedPage.jsx';
import IdeasPage        from './pages/IdeasPage.jsx';
import ArchivePage      from './pages/ArchivePage.jsx';
import InspirationPage  from './pages/InspirationPage.jsx';
import AdminPage        from './pages/AdminPage.jsx';

// Standalone auth guard — renders <Outlet /> so nested routes work correctly
function RequireAuth({ adminOnly = false }) {
  const { user, token } = useAuthStore();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

export default function App() {
  const { init, initialized } = useAuthStore();

  useEffect(() => {
    init().catch(() => {}); // never let init throw unhandled
  }, []);

  if (!initialized) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontFamily: 'DM Sans, sans-serif',
        color: '#6b6b6b', fontSize: '0.875rem',
      }}>
        Loading…
      </div>
    );
  }

  return (
    <Routes>
      {/* public */}
      <Route path="/"         element={<LandingPage />} />
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* protected — RequireAuth renders Outlet, DashboardLayout renders its own Outlet */}
      <Route element={<RequireAuth />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard"   element={<DashboardPage />} />
          <Route path="/feed"        element={<FeedPage />} />
          <Route path="/ideas"       element={<IdeasPage />} />
          <Route path="/archive"     element={<ArchivePage />} />
          <Route path="/inspiration" element={<InspirationPage />} />
        </Route>
      </Route>

      {/* admin only */}
      <Route element={<RequireAuth adminOnly />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
