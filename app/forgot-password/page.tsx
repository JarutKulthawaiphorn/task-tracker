'use client';

import { useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import InputField from '@/components/input-field';
import styles from './forgot-password.module.css';

/* Forgot password page — email form and success state */
export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState('');

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* Logo */}
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <Icon name="checkSquare" size={16} color="#fff" />
          </div>
          <span className={styles.logoText}>Taskr</span>
        </div>

        {!sent ? (
          <>
            <div className={styles.heading}>
              <h1 className={styles.title}>Reset password</h1>
              <p className={styles.sub}>
                Enter your email and we&apos;ll send you a link to reset your password.
              </p>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Email</label>
              <InputField
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <Btn
              onClick={() => setSent(true)}
              style={{ width: '100%', justifyContent: 'center', padding: '10px', fontSize: '14px' }}
            >
              Send reset link
            </Btn>

            <p className={styles.back}>
              <Link href="/login" className={styles.backLink}>← Back to sign in</Link>
            </p>
          </>
        ) : (
          <div className={styles.success}>
            <div className={styles.successIcon}>
              <Icon name="send" size={22} color="var(--success)" />
            </div>
            <h2 className={styles.successTitle}>Check your inbox</h2>
            <p className={styles.successText}>
              We sent a reset link to your email. The link expires in 72 hours.
            </p>
            <Btn
              variant="secondary"
              onClick={() => {}}
              style={{ margin: '0 auto', justifyContent: 'center' }}
            >
              <Link href="/login" className={styles.backLinkBtn}>← Back to sign in</Link>
            </Btn>
          </div>
        )}
      </div>
    </div>
  );
}
