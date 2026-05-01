import { motion } from 'framer-motion';
import styles from './StatCard.module.css';

export default function StatCard({ label, value, icon: Icon, color = 'default', delay = 0 }) {
  return (
    <motion.div
      className={`${styles.card} ${styles[color]}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
    >
      <div className={styles.iconWrap}>
        <Icon size={18} strokeWidth={1.8} />
      </div>
      <div className={styles.content}>
        <span className={styles.value}>{value ?? '—'}</span>
        <span className={styles.label}>{label}</span>
      </div>
    </motion.div>
  );
}
