import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div className={`container ${styles.wrap}`} aria-busy="true">
      <div className={styles.spinnerRow}>
        <span className={styles.spinner} aria-hidden="true" />
        <span>Loading / جاري التحميل...</span>
      </div>
      <div className={styles.grid}>
        <div className={styles.card} />
        <div className={styles.card} />
        <div className={styles.card} />
      </div>
    </div>
  );
}
