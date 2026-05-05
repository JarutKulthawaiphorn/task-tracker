import Icon from '@/components/icon';
import ResendVerificationForm from './resend-form';
import styles from '../verify-email.module.css';

interface ResendVerificationPageProps {
  searchParams: Promise<{ email?: string | string[] }>;
}

export default async function ResendVerificationPage({
  searchParams,
}: ResendVerificationPageProps) {
  const { email } = await searchParams;
  const initialEmail = Array.isArray(email) ? email[0] : email;

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <Icon name="checkSquare" size={16} color="#fff" />
          </div>
          <span className={styles.logoText}>Taskr</span>
        </div>

        <div className={styles.center}>
          <div className={styles.icon}>
            <Icon name="send" size={22} color="var(--primary)" />
          </div>
          <h1 className={styles.title}>Resend verification</h1>
          <p className={styles.text}>
            Enter your email and we&apos;ll send a fresh verification link if your account needs one.
          </p>
        </div>

        <ResendVerificationForm initialEmail={initialEmail ?? ''} />
      </div>
    </div>
  );
}
