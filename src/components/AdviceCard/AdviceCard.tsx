import type { AdviceSlip } from '../../types/advice';
import styles from './AdviceCard.module.css';

interface AdviceCardProps {
  slip: AdviceSlip;
}

const AdviceCard = ({ slip }: AdviceCardProps) => (
  <div aria-live="polite" aria-atomic="true" className={styles.card}>
    <p className={styles.label}>Advice #{slip.id}</p>
    <p className={styles.advice}>"{slip.advice}"</p>
  </div>
);

export default AdviceCard;
