'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Grid3X3, Heart, ImageIcon, MessageCircle, TextIcon } from 'lucide-react';
import { useProfileByUsername } from '@/lib/hooks/useProfile';
import { useStitchesByUsername } from '@/lib/hooks/useStitches';
import { useAuthStore } from '@/lib/stores/authStore';
import { Avatar } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import type { Stitch } from '@/lib/types/stitch';

interface FabricProps {
  username: string;
}

type StitchViewTab = 'with_images' | 'without_images';

export default function Fabric({ username }: FabricProps) {
  const [activeTab, setActiveTab] = useState<StitchViewTab>('with_images');
  const { data: profile, isLoading: profileLoading, isError } = useProfileByUsername(username);
  const user = useAuthStore((s) => s.user);
  const isOwnProfile = user?.username === username;

  const stitchParams = useMemo(() => ({ images: activeTab }), [activeTab]);
  const {
    data: stitchesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: stitchesLoading,
  } = useStitchesByUsername(username, stitchParams);

  const stitches = stitchesData?.pages.flatMap((p) => p.data) ?? [];
  const totalStitches = stitchesData?.pages[0]?.total ?? 0;

  // Infinite scroll sentinel
  const sentinelRef = useRef<HTMLDivElement>(null);

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage],
  );

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(handleIntersect, { threshold: 0.1 });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [handleIntersect]);

  if (profileLoading) return <ProfileSkeleton />;

  if (isError || !profile) {
    return (
      <div className='flex flex-col items-center justify-center py-20 text-muted-foreground'>
        <p className='text-lg font-medium'>Profile not found</p>
        <p className='text-sm'>The user @{username} doesn&apos;t exist.</p>
      </div>
    );
  }

  return (
    <div className='mx-auto max-w-5xl space-y-4 py-6'>
      {/* Profile Header */}
      <header className='flex gap-6 px-4 md:gap-10'>
        <div className='shrink-0'>
          <Avatar
            src={profile.avatarUrl}
            alt={profile.displayName}
            initials={profile.displayName?.charAt(0)?.toUpperCase()}
            size='2xl'
            className='md:size-36'
          />
        </div>

        <div className='flex min-w-0 flex-1 flex-col justify-center gap-2'>
          <div className='flex flex-wrap items-center gap-3'>
            <h1 className='truncate text-xl font-bold'>{profile.displayName}</h1>
            {isOwnProfile && (
              <Link href='/settings' className='rounded-lg bg-muted px-4 py-1.5 text-sm font-semibold hover:bg-muted/80 transition-colors'>
                Edit profile
              </Link>
            )}
          </div>

          <p className='text-sm text-muted-foreground'>@{username}</p>

          <div className='flex gap-6 text-sm'>
            <span>
              <strong>{totalStitches}</strong> {totalStitches === 1 ? 'post' : 'posts'}
            </span>
          </div>

          {profile.bio && <p className='mt-1 text-sm whitespace-pre-line'>{profile.bio}</p>}
        </div>
      </header>

      {/* Separator */}
      <div className='border-t' />

      {/* Tabs header */}
      <div className='mb-6 pt-2 flex justify-start gap-4'>
        <button
          type='button'
          onClick={() => setActiveTab('with_images')}
          className={`flex items-center gap-1.5  pt-3 pb-4 text-xs font-semibold uppercase tracking-wider ${
            activeTab === 'with_images' ? 'text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <ImageIcon className='size-3.5' />
          Image Stitches
        </button>
        <button
          type='button'
          onClick={() => setActiveTab('without_images')}
          className={`flex items-center gap-1.5  pt-3 pb-4 text-xs font-semibold uppercase tracking-wider ${
            activeTab === 'without_images' ? 'text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <TextIcon className='size-3.5' />
          Text Stitches
        </button>
      </div>

      {/* Stitches Grid */}
      {stitchesLoading ? (
        activeTab === 'with_images' ? (
          <StitchesGridSkeleton />
        ) : (
          <TextStitchesSkeleton />
        )
      ) : stitches.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-16 text-muted-foreground'>
          <Grid3X3 className='mb-3 size-12 stroke-1' />
          <p className='text-lg font-medium'>{activeTab === 'with_images' ? 'No image stitches yet' : 'No text stitches yet'}</p>
          {isOwnProfile && (
            <p className='mt-1 text-sm'>
              {activeTab === 'with_images' ? 'Share your first image stitch to get started.' : 'Share your first text stitch to get started.'}
            </p>
          )}
        </div>
      ) : (
        <>
          {activeTab === 'with_images' ? (
            <div className='grid w-full grid-cols-3 gap-4' style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              {stitches.map((stitch) => (
                <StitchGridItem key={stitch.id} stitch={stitch} />
              ))}
            </div>
          ) : (
            <div className='space-y-3 px-4'>
              {stitches.map((stitch) => (
                <TextStitchCard key={stitch.id} stitch={stitch} />
              ))}
            </div>
          )}

          {/* Infinite scroll sentinel */}
          <div ref={sentinelRef} className='h-4' />

          {isFetchingNextPage && (
            <div className='flex justify-center py-4'>
              <div className='size-6 animate-spin rounded-full border-2 border-muted border-t-foreground' />
            </div>
          )}
        </>
      )}
    </div>
  );
}

function StitchGridItem({ stitch }: { stitch: Stitch }) {
  const hasImage = stitch.imageUrls.length > 0;

  return (
    <Link href={`/stitches/${stitch.id}`} className='group relative block min-w-0 aspect-square overflow-hidden rounded-lg bg-muted'>
      {hasImage ? (
        <Image
          src={stitch.imageUrls[0]}
          alt={stitch.title}
          fill
          sizes='(max-width: 768px) 33vw, (max-width: 1280px) 33vw, 360px'
          className='object-cover'
        />
      ) : (
        <div className='flex h-full items-center justify-center p-3'>
          <p className='line-clamp-4 text-center text-sm font-medium text-muted-foreground'>{stitch.title}</p>
        </div>
      )}

      {/* Hover overlay */}
      <div className='absolute inset-0 flex items-center justify-center gap-6 bg-black/45 opacity-0 transition-opacity md:group-hover:opacity-100'>
        <span className='flex items-center gap-1.5 text-sm font-bold text-white'>
          <Heart className='size-5 fill-white' />
          {stitch.upvoteCount}
        </span>
        <span className='flex items-center gap-1.5 text-sm font-bold text-white'>
          <MessageCircle className='size-5 fill-white' />
          {stitch.commentCount}
        </span>
      </div>
    </Link>
  );
}

function TextStitchCard({ stitch }: { stitch: Stitch }) {
  return (
    <Link href={`/stitches/${stitch.id}`} className='block rounded-lg border bg-card p-4 transition-colors hover:bg-accent/30'>
      <h3 className='text-sm font-semibold'>{stitch.title}</h3>
      <p className='mt-2 line-clamp-3 text-sm text-muted-foreground'>{stitch.content}</p>
      <div className='mt-3 flex items-center gap-4 text-xs text-muted-foreground'>
        <span className='flex items-center gap-1'>
          <Heart className='size-3.5' />
          {stitch.upvoteCount}
        </span>
        <span className='flex items-center gap-1'>
          <MessageCircle className='size-3.5' />
          {stitch.commentCount}
        </span>
      </div>
    </Link>
  );
}

function ProfileSkeleton() {
  return (
    <div className='mx-auto max-w-5xl py-6'>
      <div className='flex gap-6 px-4 md:gap-10'>
        <Skeleton className='size-28 shrink-0 rounded-full md:size-36' />
        <div className='flex flex-1 flex-col justify-center gap-3'>
          <Skeleton className='h-6 w-40' />
          <Skeleton className='h-4 w-24' />
          <Skeleton className='h-4 w-20' />
          <Skeleton className='h-4 w-64' />
        </div>
      </div>
      <div className='my-6 border-t' />
      <StitchesGridSkeleton />
    </div>
  );
}

function StitchesGridSkeleton() {
  return (
    <div className='grid w-full grid-cols-3 gap-8! bg-background!' style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
      {Array.from({ length: 9 }).map((_, i) => (
        <Skeleton key={i} className='aspect-square rounded-none' />
      ))}
    </div>
  );
}

function TextStitchesSkeleton() {
  return (
    <div className='space-y-3 px-4'>
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className='h-28 w-full rounded-lg' />
      ))}
    </div>
  );
}
