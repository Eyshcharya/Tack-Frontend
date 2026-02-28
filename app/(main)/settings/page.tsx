import type { Metadata } from 'next';
import { ProfileSettingsForm } from './profile-settings-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Settings — Tack',
};

export default function SettingsPage() {
  return <ProfileSettingsForm />;
}
