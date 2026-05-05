'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import InputField from '@/components/input-field';
import { requestPasswordResetAction } from './actions';
import type { ForgotPasswordFormState } from './actions';
import styles from './forgot-password.module.css';

const initialState: ForgotPasswordFormState = { error: '', success: '' };

/* Interactive reset request form. The page stays server-rendered. */
export default function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordResetAction, initialState);
  const sent = Boolean(state.success);

  return (
    <div className={styles.page}>
      <div className={styles.card}>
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
                Enter your email and we&apos;ll create a one-time link to reset your password.
              </p>
            </div>

            {state.error && <p className={styles.error}>{state.error}</p>}

            <form action={formAction}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="forgot-email">Email</label>
                <InputField
                  id="forgot-email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  autoComplete="email"
                  required
                />
              </div>

              <Btn type="submit" disabled={pending} className={styles.submitBtn}>
                {pending ? 'Creating...' : 'Create reset link'}
              </Btn>
            </form>

            <p className={styles.back}>
              <Link href="/login" className={styles.backLink}>Back to sign in</Link>
            </p>
          </>
        ) : (
          <div className={styles.success}>
            <div className={styles.successIcon}>
              <Icon name="send" size={22} color="var(--success)" />
            </div>
            <h2 className={styles.successTitle}>Reset link requested</h2>
            <p className={styles.successText}>
              {state.success} The link expires in 1 hour.
            </p>
            <Link href="/login" className={styles.secondaryLink}>Back to sign in</Link>
          </div>
        )}
      </div>
    </div>
  );
}
