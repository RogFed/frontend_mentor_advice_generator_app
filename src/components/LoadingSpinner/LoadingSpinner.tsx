import styles from './LoadingSpinner.module.css';

interface LoadingSpinnerProps {
  variant: 'card' | 'button';
}

const LoadingSpinner = ({ variant }: LoadingSpinnerProps) => (
  <span role="status" className={`${styles.spinner} ${styles[variant]}`}>
    <span className={styles.srOnly}>Loading…</span>
  </span>
);

export default LoadingSpinner;
