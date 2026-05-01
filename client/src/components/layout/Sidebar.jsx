import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Lightbulb, Archive, Sparkles, Globe, Shield, LogOut, Feather } from 'lucide-react';
import useAuthStore from '../../store/authStore.js';
import styles from './Sidebar.module.css';

const navItems = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/feed',        icon: Globe,           label: 'Idea Feed'  },
  { to: '/ideas',       icon: Lightbulb,       label: 'My Ideas'   },
  { to: '/archive',     icon: Archive,         label: 'Archive'    },
  { to: '/inspiration', icon: Sparkles,        label: 'Inspire Me' },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <motion.aside
      className={styles.sidebar}
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className={styles.logo}>
        <Feather size={20} strokeWidth={2.5} />
        <span>Idea Archive</span>
      </div>

      <nav className={styles.nav}>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            <Icon size={17} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            <Shield size={17} strokeWidth={1.8} />
            <span>Admin</span>
          </NavLink>
        )}
      </nav>

      <div className={styles.footer}>
        <div className={styles.userInfo}>
          <div className={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
          <div className={styles.userMeta}>
            <span className={styles.userName}>{user?.name}</span>
            <span className={styles.userRole}>{user?.role}</span>
          </div>
        </div>
        <button className={styles.logout} onClick={handleLogout} title="Logout">
          <LogOut size={16} strokeWidth={1.8} />
        </button>
      </div>
    </motion.aside>
  );
}
