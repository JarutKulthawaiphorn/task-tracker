'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import InputField from '@/components/input-field';
import { loginAction } from './actions';
import type { LoginFormState } from './actions';
import styles from './login.module.css';

/* Credentials login form with client-side OAuth button */
export default function LoginForm({ googleAuthEnabled }: { googleAuthEnabled: boolean }) {
  const searchParams = useSearchParams();
  const urlError = searchParams.get('error');
  const errorCode = searchParams.get('code');
  const initialLoginState: LoginFormState = {
    error:
      urlError === 'CredentialsSignin' && errorCode === 'email_not_verified'
        ? 'Email verification is required before signing in.'
        : urlError === 'CredentialsSignin'
          ? 'Invalid email or password.'
          : '',
  };
  const [state, formAction, pending] = useActionState(loginAction, initialLoginState);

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
          <h1 className={styles.title}>Welcome back</h1>
          <p className={styles.sub}>Sign in to your workspace</p>
        </div>

        {googleAuthEnabled && (
          <>
            <GoogleBtn label="Continue with Google" />
            <Divider />
          </>
        )}

        {state.error && <p className={styles.error}>{state.error}</p>}

        <form action={formAction}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="login-email">Email</label>
            <InputField
              id="login-email"
              name="email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              required
            />
          </div>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label className={styles.label} htmlFor="login-password">Password</label>
              <Link href="/forgot-password" className={styles.forgotLink}>Forgot password?</Link>
            </div>
            <InputField
              id="login-password"
              name="password"
              type="password"
              placeholder="Password"
              autoComplete="current-password"
              required
              showPeek
            />
          </div>

          <Btn type="submit" disabled={pending} className={styles.submitBtn}>
            {pending ? 'Signing in...' : 'Sign in'}
          </Btn>
        </form>

        <p className={styles.footer}>
          Don&apos;t have an account?{' '}
          <Link href="/register" className={styles.footerLink}>Create one</Link>
        </p>
      </div>
    </div>
  );
}

/* Google OAuth button */
function GoogleBtn({ label }: { label: string }) {
  return (
    <button
      className={styles.oauthBtn}
      onClick={() => signIn('google', { redirectTo: '/dashboard' })}
      type="button"
    >
      <GoogleIcon />
      {label}
    </button>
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
