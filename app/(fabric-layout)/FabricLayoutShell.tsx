'use client';

import { Navbar } from '@/components/layout/Navbar';
import { Sidebar, MobileHeader } from '@/components/layout/Sidebar';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicSidebar, PublicMobileHeader } from '@/components/public/PublicSidebar';
import { AuthGateProvider } from '@/components/public/AuthGateContext';
import { LoginModal } from '@/components/public/LoginModal';
import { useAuthStore } from '@/lib/stores/authStore';
import { useMemo } from 'react';

export function FabricLayoutShell({ children }: { children: React.ReactNode }) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const isSignedIn = useMemo(() => !!accessToken, [accessToken]);

  // if (!hasHydrated) {
  //   return (
  //     <div className='flex h-screen flex-col'>
  //       <div className='h-18 border-b bg-card' />
  //       <main className='flex-1 overflow-auto'>{children}</main>
  //     </div>
  //   );
  // }

  if (isSignedIn) {
    return (
      <div className='flex h-screen flex-col'>
        <Navbar className='hidden lg:flex' />
        <div className='flex flex-1 overflow-hidden'>
          {/* <Sidebar /> */}
          <div className='flex flex-1 flex-col overflow-hidden'>
            <MobileHeader />
            <main className='flex-1 overflow-auto'>{children}</main>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AuthGateProvider>
      <div className='flex h-screen flex-col'>
        <PublicNavbar className='hidden lg:flex' />
        <div className='flex flex-1 overflow-hidden'>
          {/* <PublicSidebar /> */}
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
