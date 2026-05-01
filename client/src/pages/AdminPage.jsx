import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, BarChart2, Trash2, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../services/api.js';
import StatCard from '../components/ui/StatCard.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import styles from './AdminPage.module.css';

export default function AdminPage() {
  const [users,     setUsers]     = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([adminAPI.getUsers(), adminAPI.getAnalytics()])
      .then(([u, a]) => { setUsers(u.data); setAnalytics(a.data); })
      .catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  const deleteUser = async (id) => {
    if (!confirm('Delete this user and all their ideas?')) return;
    try {
      await adminAPI.deleteUser(id);
      setUsers((u) => u.filter((x) => x._id !== id));
      toast.success('User deleted');
    } catch {
      toast.error('Failed to delete user');
    }
  };

  if (loading) return <div className={styles.loading}>Loading admin data…</div>;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Shield size={20} color="var(--accent)" />
          <div>
            <h1 className={styles.title}>Admin Panel</h1>
            <p className={styles.sub}>Manage users and view system analytics</p>
          </div>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <StatCard label="Total Users"  value={analytics?.totalUsers}   icon={Users}    color="blue"   delay={0}    />
        <StatCard label="Active Ideas" value={analytics?.totalIdeas}   icon={BarChart2} color="accent" delay={0.05} />
        <StatCard label="Archived"     value={analytics?.archivedIdeas} icon={BarChart2} color="amber"  delay={0.1}  />
      </div>

      <motion.div
        className={styles.tableCard}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className={styles.tableTitle}>Users ({users.length})</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td className={styles.nameCell}>
                    <div className={styles.avatar}>{u.name[0].toUpperCase()}</div>
                    <span>{u.name}</span>
                  </td>
                  <td className={styles.email}>{u.email}</td>
                  <td>
                    <Badge label={u.role} type={u.role === 'admin' ? 'accent' : 'default'} />
                  </td>
                  <td className={styles.date}>
                    {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td>
                    {u.role !== 'admin' && (
                      <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} onClick={() => deleteUser(u._id)}>
                        Delete
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
