import Btn from '@/components/btn';
import styles from './billing-tab.module.css';

/* Billing plan display for workspace settings */
export default function BillingTab() {
  return (
    <div className={styles.section}>
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitle}>Current plan</div>
      </div>
      <div className={styles.planCard}>
        <div className={styles.planTop}>
          <div className={styles.planName}>Pro Plan</div>
          <span className={styles.planBadge}>Active</span>
        </div>
        <div className={styles.planMeta}>$12/member/month · 4 members · Next billing May 21, 2026</div>
        <Btn variant="secondary" size="sm">Manage subscription</Btn>
      </div>
    </div>
  );
}
