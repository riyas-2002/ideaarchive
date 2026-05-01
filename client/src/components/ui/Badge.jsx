import styles from './Badge.module.css';

const colorMap = {
  draft: 'gray', active: 'green', 'in-progress': 'blue', completed: 'amber',
  low: 'gray', medium: 'blue', high: 'red',
  Technology: 'blue', Business: 'amber', Creative: 'accent',
  Personal: 'green', Education: 'purple', Health: 'green', Other: 'gray',
};

export default function Badge({ label, type }) {
  const color = colorMap[label] || colorMap[type] || 'gray';
  return <span className={`${styles.badge} ${styles[color]}`}>{label}</span>;
}
