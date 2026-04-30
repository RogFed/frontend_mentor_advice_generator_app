import styles from './App.module.css';
import AdviceButton from './components/AdviceButton/AdviceButton';
import AdviceCard from './components/AdviceCard/AdviceCard';
import ErrorMessage from './components/ErrorMessage/ErrorMessage';
import LoadingSpinner from './components/LoadingSpinner/LoadingSpinner';
import { useAdvice } from './hooks/useAdvice';

const FALLBACK_ERROR = 'Something went wrong. Please try again.';

const App = () => {
  const { state, fetchAdvice } = useAdvice();
  const { status, slip, error } = state;

  const isInitialLoad = status === 'loading' && slip === null;
  const isInitialError = status === 'error' && slip === null;
  const isRefreshError = status === 'error' && slip !== null;

  return (
    <main className={styles.root}>
      <div className={styles.card_area}>
        {isInitialLoad && <LoadingSpinner variant="card" />}

        {isInitialError && <ErrorMessage message={error ?? FALLBACK_ERROR} />}

        {slip !== null && <AdviceCard slip={slip} />}

        {isRefreshError && (
          <div className={styles.error_inline}>
            <ErrorMessage message={error ?? FALLBACK_ERROR} />
          </div>
        )}

        <div className={styles.button_row}>
          <AdviceButton
            onClick={fetchAdvice}
            isLoading={status === 'loading'}
          />
        </div>
      </div>
    </main>
  );
};

export default App;
