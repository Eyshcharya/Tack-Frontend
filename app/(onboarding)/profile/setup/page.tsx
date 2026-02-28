import type { Metadata } from 'next';
import { ProfileSetupWizard } from './profile-setup-wizard';

export const metadata: Metadata = {
  title: 'Set up your profile — Tack',
};

export default function ProfileSetupPage() {
  return <ProfileSetupWizard />;
}
