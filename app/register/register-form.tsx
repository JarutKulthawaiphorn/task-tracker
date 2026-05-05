'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import InputField from '@/components/input-field';
import { PASSWORD_MIN_LENGTH } from '@/lib/validate-password';
import { registerAction } from './actions';
import type { RegisterFormState } from './actions';
import styles from './register.module.css';

const initialRegisterState: RegisterFormState = { error: '' };

/* Register form creates an account, then signs the user in when verification is optional. */
export default function RegisterForm({ googleAuthEnabled }: { googleAuthEnabled: boolean }) {
  const [state, formAction, pending] = useActionState(registerAction, initialRegisterState);

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <Icon name="checkSquare" size={16} color="#fff" />
          </div>
          <span className={styles.logoText}>Taskr</span>
        </div>

        <div className={styles.heading}>
          <h1 className={styles.title}>Create your account</h1>
          <p className={styles.sub}>Start for free, no credit card required</p>
        </div>

        {googleAuthEnabled && (
          <>
            <button
              className={styles.oauthBtn}
              onClick={() => signIn('google', { redirectTo: '/dashboard' })}
              type="button"
            >
              <GoogleIcon />
              Sign up with Google
            </button>

            <Divider />
          </>
        )}

        {state.error && <p className={styles.error}>{state.error}</p>}

        <form action={formAction}>
          <div className={styles.nameRow}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="first-name">
                First name
              </label>
              <InputField
                id="first-name"
                name="firstName"
                placeholder="Alex"
                autoComplete="given-name"
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="last-name">
                Last name
              </label>
              <InputField
                id="last-name"
                name="lastName"
                placeholder="Kim"
                autoComplete="family-name"
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="email">
              Work email
            </label>
            <InputField
              id="email"
              name="email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="password">
              Password
            </label>
            <InputField
              id="password"
              name="password"
              type="password"
              placeholder={`Min. ${PASSWORD_MIN_LENGTH} characters`}
              autoComplete="new-password"
              minLength={PASSWORD_MIN_LENGTH}
              required
              showPeek
            />
            <p className={styles.hint}>Long passphrases are welcome — letters, numbers, symbols, spaces all allowed.</p>
          </div>

          <Btn type="submit" disabled={pending} className={styles.submitBtn}>
            {pending ? 'Creating account...' : 'Create account'}
          </Btn>
        </form>

        <p className={styles.legal}>
          By creating an account you agree to our{' '}
          <span className={styles.link}>Terms</span> and{' '}
          <span className={styles.link}>Privacy Policy</span>.
        </p>

        <p className={styles.footer}>
          Already have an account?{' '}
          <Link href="/login" className={styles.footerLink}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

/* Google G color SVG */
function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0124 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 01-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
  );
}

/* "or" divider */
function Divider() {
  return (
    <div className={styles.divider}>
      <div className={styles.dividerLine} />
      <span className={styles.dividerText}>or</span>
      <div className={styles.dividerLine} />
    </div>
  );
}
