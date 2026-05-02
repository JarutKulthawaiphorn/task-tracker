import Btn from '@/components/btn';
import styles from './billing-tab.module.css';

/* Billing display for the MVP deployment. */
export default function BillingTab() {
  return (
    <div className={styles.section}>
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitle}>Current plan</div>
      </div>
      <div className={styles.planCard}>
        <div className={styles.planTop}>
          <div className={styles.planName}>Free Plan</div>
          <span className={styles.planBadge}>Active</span>
        </div>
        <div className={styles.planMeta}>No billing is connected for this MVP deployment.</div>
        <Btn variant="secondary" size="sm" disabled>Manage subscription</Btn>
      </div>
    </div>
  );
}
