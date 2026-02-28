import { Metadata } from 'next';
import { Sidebar, MobileHeader } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { CreateStitchModal } from '@/components/layout/CreateStitchModal';
import { ProfileCompletionBanner } from '@/components/layout/ProfileCompletionBanner';

export const metadata: Metadata = {
  title: 'Tack',
};

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex h-screen flex-col'>
      <Navbar className='hidden lg:flex' />
      <div className='flex flex-1 overflow-hidden'>
        <Sidebar />
        <div className='flex flex-1 flex-col overflow-hidden'>
          <MobileHeader />
          <main className='relative flex-1 overflow-auto'>
            <ProfileCompletionBanner />
            {children}
          </main>
        </div>
      </div>
      <CreateStitchModal />
    </div>
  );
}
