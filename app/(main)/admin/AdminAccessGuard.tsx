'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useAuthStore } from '@/lib/stores/authStore';

export function AdminAccessGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  React.useEffect(() => {
    if (user?.role !== 'ADMIN') {
      router.replace(routes.feed);
    }
  }, [user, router]);

  if (user?.role !== 'ADMIN') {
    return null;
  }

  return <>{children}</>;
}
