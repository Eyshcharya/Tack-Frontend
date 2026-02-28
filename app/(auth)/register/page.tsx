import { Metadata } from 'next';
import RegisterFormComponent from './register-form';

export const metadata: Metadata = {
  title: 'Register - Tack',
};

export default function RegisterPage() {
  return <RegisterFormComponent />;
}
