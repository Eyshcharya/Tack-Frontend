'use client';

import Image from 'next/image';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import type { Stitch } from '@/lib/types/stitch';
import { routes } from '@/config/routes';

interface RecentPostCardProps {
  stitch: Stitch;
}

export function RecentPostCard({ stitch }: RecentPostCardProps) {
  const timeAgo = formatDistanceToNow(new Date(stitch.createdAt), { addSuffix: true });
  const thumbnail = stitch.imageUrls?.[0];

  return (
    <Link href={routes.stitch(stitch.id)} className='border-b! block'>
      <div className='flex gap-3 rounded-lg p-3 transition-colors hover:bg-accent'>
        <div className='min-w-0 flex-1'>
          <p className='line-clamp-1 text-sm font-medium'>{stitch.title}</p>
          <p className='mt-0.5 line-clamp-2 text-xs text-muted-foreground'>{stitch.content}</p>
          <div className='mt-1 flex items-center gap-2 text-xs text-muted-foreground'>
            <span>@{stitch.author.username}</span>
            <span>·</span>
            <span>{timeAgo}</span>
          </div>
        </div>

        {thumbnail && (
          <div className='relative size-12 shrink-0 overflow-hidden rounded-md'>
            <Image src={thumbnail} alt={stitch.title} fill className='object-cover' sizes='48px' />
          </div>
        )}
      </div>
    </Link>
  );
}
