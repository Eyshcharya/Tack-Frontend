import { Metadata } from 'next';
import { AdminAccessGuard } from './AdminAccessGuard';

export const metadata: Metadata = {
  title: 'Tack - Admin Panel',
};

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return <AdminAccessGuard>{children}</AdminAccessGuard>;
}
