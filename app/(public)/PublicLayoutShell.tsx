'use client';

import { AuthGateProvider } from '@/components/public/AuthGateContext';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicSidebar, PublicMobileHeader } from '@/components/public/PublicSidebar';
import { LoginModal } from '@/components/public/LoginModal';

export function PublicLayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthGateProvider>
      <div className='flex h-screen flex-col'>
        <PublicNavbar className='hidden lg:flex' />
        <div className='flex flex-1 overflow-hidden'>
          <PublicSidebar />
          <div className='flex flex-1 flex-col'>
            <PublicMobileHeader />
            <main className='flex-1 overflow-auto'>{children}</main>
          </div>
        </div>
        <LoginModal />
      </div>
    </AuthGateProvider>
  );
}
