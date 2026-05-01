import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Archive, CheckCircle, TrendingUp } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import StatCard from '../components/ui/StatCard.jsx';
import useIdeasStore from '../store/ideasStore.js';
import useAuthStore from '../store/authStore.js';
import styles from './DashboardPage.module.css';

const PIE_COLORS = ['#d4622a','#2553a8','#2d7a4f','#b07d1c','#6d28d9','#0891b2','#6b7280'];

export default function DashboardPage() {
  const { stats, fetchStats } = useIdeasStore();
  const { user } = useAuthStore();

  useEffect(() => { fetchStats(); }, []);

  const categoryData = stats?.byCategory?.map((c) => ({ name: c._id, value: c.count })) || [];
  const statusData   = stats?.byStatus?.map((s) => ({ name: s._id, count: s.count })) || [];

  return (
    <div className={styles.page}>
      <motion.div
        className={styles.header}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <div>
          <h1 className={styles.title}>Good to see you, {user?.name?.split(' ')[0]} 👋</h1>
          <p className={styles.sub}>Here's an overview of your idea landscape.</p>
        </div>
      </motion.div>

      <div className={styles.statsGrid}>
        <StatCard label="Active Ideas"   value={stats?.total}    icon={Lightbulb}    color="accent" delay={0}    />
        <StatCard label="Archived Ideas" value={stats?.archived} icon={Archive}       color="blue"   delay={0.05} />
        <StatCard label="Completed"
          value={stats?.byStatus?.find((s) => s._id === 'completed')?.count || 0}
          icon={CheckCircle} color="green" delay={0.1}
        />
        <StatCard label="In Progress"
          value={stats?.byStatus?.find((s) => s._id === 'in-progress')?.count || 0}
          icon={TrendingUp} color="amber" delay={0.15}
        />
      </div>

      <div className={styles.charts}>
        <motion.div
          className={styles.chartCard}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className={styles.chartTitle}>Ideas by Status</h2>
          {statusData.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={statusData} barSize={32}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6b6b6b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#6b6b6b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'white', border: '1.5px solid #e2e0d8',
                    borderRadius: 8, fontSize: 13,
                  }}
                  cursor={{ fill: '#f3f2ee' }}
                />
                <Bar dataKey="count" fill="#d4622a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.empty}>No status data yet</div>
          )}
        </motion.div>

        <motion.div
          className={styles.chartCard}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28 }}
        >
          <h2 className={styles.chartTitle}>Ideas by Category</h2>
          {categoryData.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%" cy="50%"
                  outerRadius={80}
                  stroke="none"
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'white', border: '1.5px solid #e2e0d8', borderRadius: 8, fontSize: 13 }}
                />
                <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.empty}>No category data yet</div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
