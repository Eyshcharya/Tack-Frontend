import { PublicFeed } from '@/components/public/PublicFeed';
import { PublicLayoutShell } from './(public)/PublicLayoutShell';

export default function PublicHomePage() {
  return (
    <PublicLayoutShell>
      <PublicFeed />
    </PublicLayoutShell>
  );
}
