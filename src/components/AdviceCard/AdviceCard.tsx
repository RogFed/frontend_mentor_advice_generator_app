import dividerDesktop from '../../images/pattern-divider-desktop.svg';
import dividerMobile from '../../images/pattern-divider-mobile.svg';
import type { AdviceSlip } from '../../types/advice';
import styles from './AdviceCard.module.css';

interface AdviceCardProps {
  slip: AdviceSlip;
}

const AdviceCard = ({ slip }: AdviceCardProps) => (
  <div aria-live="polite" aria-atomic="true" className={styles.card}>
    <p className={styles.label}>Advice #{slip.id}</p>
    <p className={styles.advice}>"{slip.advice}"</p>
    <div className={styles.divider} aria-hidden="true">
      <picture>
        <source media="(min-width: 768px)" srcSet={dividerDesktop} />
        <img src={dividerMobile} alt="" />
      </picture>
    </div>
  </div>
);

export default AdviceCard;
