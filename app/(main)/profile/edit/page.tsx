import type { Metadata } from 'next';
import { ProfileEditForm } from './profile-edit-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Edit profile — Tack',
};

export default function ProfileEditPage() {
  return <ProfileEditForm />;
}
