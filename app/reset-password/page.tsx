import Link from 'next/link';
import Icon from '@/components/icon';
import { getPasswordResetTokenStatus } from '@/lib/email/password-reset';
import ResetPasswordForm from './reset-password-form';
import styles from './reset-password.module.css';

interface ResetPasswordPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const params = await searchParams;
  const tokenParam = params.token;
  const token = typeof tokenParam === 'string' ? tokenParam : '';
  const tokenStatus = await getPasswordResetTokenStatus(token);

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <Icon name="checkSquare" size={16} color="#fff" />
          </div>
          <span className={styles.logoText}>Taskr</span>
        </div>

        {tokenStatus.ok ? (
          <>
            <div className={styles.heading}>
              <h1 className={styles.title}>Choose a new password</h1>
              <p className={styles.sub}>Enter a new password for your account.</p>
            </div>
            <ResetPasswordForm token={token} />
          </>
        ) : (
          <div className={styles.invalid}>
            <div className={styles.invalidIcon}>
              <Icon name="alert" size={22} color="var(--danger)" />
            </div>
            <h1 className={styles.title}>Reset link failed</h1>
            <p className={styles.invalidText}>{tokenStatus.error}</p>
            <div className={styles.actions}>
              <Link href="/forgot-password" className={styles.primaryLink}>Request a new link</Link>
              <Link href="/login" className={styles.mutedLink}>Back to sign in</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
