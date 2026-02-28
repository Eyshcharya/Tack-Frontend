import { SkeletonStitch } from '@/components/feed/SkeletonStitch';

export default function StitchLoading() {
  return (
    <div className='px-4 py-6'>
      <div className='mx-auto max-w-2xl'>
        <SkeletonStitch />
      </div>
    </div>
  );
}
