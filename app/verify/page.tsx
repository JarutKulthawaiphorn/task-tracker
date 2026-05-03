import Link from 'next/link';
import Icon from '@/components/icon';
import { consumeVerificationToken } from '@/lib/email/verification';
import styles from '@/app/verify-email/verify-email.module.css';

interface VerifyPageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

export default async function VerifyPage({ searchParams }: VerifyPageProps) {
  const params = await searchParams;
  const tokenParam = params.token;
  const token = typeof tokenParam === 'string' ? tokenParam : '';
  const result = await consumeVerificationToken(token);

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Brand />
        <div className={styles.center}>
          {result.ok ? (
            <>
              <div className={`${styles.icon} ${styles.iconSuccess}`}>
                <Icon name="check" size={24} color="var(--success)" />
              </div>
              <h1 className={styles.title}>Email verified</h1>
              <p className={styles.text}>Your account is ready. You can sign in now.</p>
              <Link href="/login" className={styles.primaryLink}>Sign in</Link>
            </>
          ) : (
            <>
              <div className={`${styles.icon} ${styles.iconError}`}>
                <Icon name="alert" size={24} color="var(--danger)" />
              </div>
              <h1 className={styles.title}>Verification failed</h1>
              <p className={styles.text}>{result.error}</p>
              <div className={styles.linkRow}>
                <Link href="/verify-email/resend" className={styles.primaryLink}>Request new link</Link>
                <Link href="/login" className={styles.secondaryLink}>Back to sign in</Link>
              </div>
            </>
          )}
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
