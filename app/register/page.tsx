import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import RegisterForm from './register-form';

/* Redirect logged-in users away from the register form. */
export default async function RegisterPage() {
  const session = await auth();

  if (session?.user?.id) {
    redirect('/dashboard');
  }

  const googleAuthEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  return <RegisterForm googleAuthEnabled={googleAuthEnabled} />;
}
