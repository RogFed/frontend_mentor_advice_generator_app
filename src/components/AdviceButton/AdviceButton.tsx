import iconDice from '../../images/icon-dice.svg';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import styles from './AdviceButton.module.css';

interface AdviceButtonProps {
  onClick: () => void;
  isLoading: boolean;
}

const AdviceButton = ({ onClick, isLoading }: AdviceButtonProps) => (
  <div className={styles.wrapper}>
    <button
      type="button"
      aria-label="Get new advice"
      disabled={isLoading}
      onClick={onClick}
      className={styles.button}
    >
      <img src={iconDice} alt="" aria-hidden="true" />
      {isLoading && (
        <span className={styles.spinnerWrapper}>
          <LoadingSpinner variant="button" />
        </span>
      )}
    </button>
  </div>
);

export default AdviceButton;
