import { motion } from 'framer-motion';
import styles from './Button.module.css';

export default function Button({
  children, variant = 'primary', size = 'md',
  loading = false, icon, className = '', ...props
}) {
  return (
    <motion.button
      className={`${styles.btn} ${styles[variant]} ${styles[size]} ${className}`}
      whileTap={{ scale: 0.97 }}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <span className={styles.spinner} /> : icon && <span className={styles.icon}>{icon}</span>}
      {children}
    </motion.button>
  );
}
