'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import Btn from '@/components/btn';
import InputField from '@/components/input-field';
import { resendVerificationAction, type ResendVerificationFormState } from './actions';
import styles from '../verify-email.module.css';

const initialState: ResendVerificationFormState = { error: '', success: '' };

interface ResendVerificationFormProps {
  initialEmail?: string;
}

export default function ResendVerificationForm({
  initialEmail = '',
}: ResendVerificationFormProps) {
  const [state, formAction, pending] = useActionState(resendVerificationAction, initialState);

  return (
    <>
      {state.error && <p className={styles.error}>{state.error}</p>}
      {state.success && <p className={styles.success}>{state.success}</p>}

      <form action={formAction}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="verification-email">Email</label>
          <InputField
            id="verification-email"
            name="email"
            type="email"
            placeholder="you@company.com"
            defaultValue={initialEmail}
            autoComplete="email"
            required
          />
        </div>

        <Btn type="submit" disabled={pending} className={styles.submitBtn}>
          {pending ? 'Sending...' : 'Send verification link'}
        </Btn>
      </form>

      <div className={styles.linkRow}>
        <Link href="/login" className={styles.secondaryLink}>Back to sign in</Link>
      </div>
    </>
  );
}
