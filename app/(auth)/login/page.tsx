import { Suspense } from 'react';
import { LoginForm } from './login-form';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login - Tack',
};

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
