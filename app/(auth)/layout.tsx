import Image from 'next/image';
import content from '@/lib/content/auth.json';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className='relative flex flex-col items-center justify-center px-5 lg:px-0 min-h-screen'>
      <Image src='/6445.jpg' alt='' fill className='invisible md:visible opacity-20 object-cover -z-10' priority />
      <div className='flex flex-col min-w-full lg:min-w-160 z-10 items-center justify-center min-h-screen bg-white/10 backdrop-blur-2xl border border-white/30 shadow-2xl ring-1 ring-white/10'>
        <div className='mb-8 text-center'>
          <h1 className='text-3xl font-bold tracking-tight'>{content.common.appName}</h1>
          <p className='mt-2 text-muted-foreground'>{content.common.appTagline}</p>
        </div>
        <div className='w-full max-w-md'>{children}</div>
      </div>
    </div>
  );
}
