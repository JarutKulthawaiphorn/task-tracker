import Link from 'next/link';
import Icon from '@/components/icon';
import styles from './verify-email.module.css';

export default function VerifyEmailPage() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Brand />
        <div className={styles.center}>
          <div className={styles.icon}>
            <Icon name="send" size={22} color="var(--primary)" />
          </div>
          <h1 className={styles.title}>Check your inbox</h1>
          <p className={styles.text}>
            We sent you a verification link. Open it to finish creating your account.
            The link expires in 24 hours.
          </p>
          <div className={styles.linkRow}>
            <Link href="/verify-email/resend" className={styles.primaryLink}>Resend email</Link>
            <Link href="/login" className={styles.secondaryLink}>Back to sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Brand() {
  return (
    <div className={styles.logo}>
      <div className={styles.logoIcon}>
        <Icon name="checkSquare" size={16} color="#fff" />
      </div>
      <span className={styles.logoText}>Taskr</span>
    </div>
  );
}
