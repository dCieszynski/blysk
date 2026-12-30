import styles from './ui.module.css';

export function Spark() {
  return (
    <svg className={styles.spark} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 0L24.8 15.2L40 20L24.8 24.8L20 40L15.2 24.8L0 20L15.2 15.2Z" />
    </svg>
  );
}
