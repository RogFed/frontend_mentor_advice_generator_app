import styles from './ErrorMessage.module.css';

interface ErrorMessageProps {
  message: string;
}

const ErrorMessage = ({ message }: ErrorMessageProps) => (
  <div role="alert" className={styles.error}>
    <p>{message}</p>
  </div>
);

export default ErrorMessage;
