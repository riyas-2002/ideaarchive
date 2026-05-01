import { forwardRef } from 'react';
import styles from './Input.module.css';

const Input = forwardRef(({ label, error, icon, className = '', ...props }, ref) => (
  <div className={styles.field}>
    {label && <label className={styles.label}>{label}</label>}
    <div className={styles.inputWrap}>
      {icon && <span className={styles.icon}>{icon}</span>}
      <input
        ref={ref}
        className={`${styles.input} ${icon ? styles.withIcon : ''} ${error ? styles.hasError : ''} ${className}`}
        {...props}
      />
    </div>
    {error && <p className={styles.error}>{error}</p>}
  </div>
));
Input.displayName = 'Input';
export default Input;
