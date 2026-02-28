import { Metadata } from 'next';
import { PublicLayoutShell } from './PublicLayoutShell';

export const metadata: Metadata = {
  title: 'Tack - Your personal style, amplified.',
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <PublicLayoutShell>{children}</PublicLayoutShell>;
}
