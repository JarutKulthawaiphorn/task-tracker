import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import LoginForm from './login-form';

/* Redirect logged-in users away from the login form. */
export default async function LoginPage() {
  const session = await auth();

  if (session?.user?.id) {
    redirect('/dashboard');
  }

  const googleAuthEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  return (
    // useSearchParams inside LoginForm requires a Suspense boundary.
    <Suspense>
      <LoginForm googleAuthEnabled={googleAuthEnabled} />
    </Suspense>
  );
}
