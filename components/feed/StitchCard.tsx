'use client';

import * as React from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { MoreVertical, Edit, Trash2, Flag, Send } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { ImageCarousel } from '@/components/ui/image-carousel';
import { ReactionBar } from './ReactionBar';
import { ReportModal } from './ReportModal';
import { getTagColor } from './TagDropdown';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/lib/stores/authStore';
import type { Stitch } from '@/lib/types/stitch';

interface StitchCardProps {
  stitch: Stitch;
  onEdit?: (stitch: Stitch) => void;
  onDelete?: (id: string) => void;
  onPublish?: (stitch: Stitch) => void;
  onCommentClick?: (stitchId: string, stitchAuthorId: string) => void;
  className?: string;
}

export function StitchCard({ stitch, onEdit, onDelete, onPublish, onCommentClick, className }: StitchCardProps) {
  const currentUser = useAuthStore((s) => s.user);
  const isOwner = stitch.isAuthor || currentUser?.id === stitch.author.id;
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = React.useState(false);

  const contentPreview = stitch.content?.slice(0, 200);
  const needsTruncation = stitch.content?.length > 200;

  const getInitials = (name: string) => {
    return name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const hasImages = stitch.imageUrls && stitch.imageUrls.length > 0;

  return (
    <Card className={cn('transition-shadow hover:shadow-md', hasImages && 'pt-0', className)}>
      {/* Image Carousel */}
      {hasImages && (
        <CardContent className='p-0!'>
          <ImageCarousel images={stitch.imageUrls} alt={`Images for ${stitch.title}`} />
        </CardContent>
      )}

      {/* Header - Author Info */}
      <CardHeader className='gap-3 border-b-0'>
        <div className='flex items-center justify-between'>
          <Link href={`/fabric/${stitch.author.username}`} className='flex items-center gap-3 transition-opacity hover:opacity-80'>
            <Avatar src={stitch.author.avatarUrl} alt={stitch.author.displayName} initials={getInitials(stitch.author.displayName)} size='sm' />
            <div>
              <div className='text-sm font-medium'>{stitch.author.displayName}</div>
              <div className='text-xs text-muted-foreground'>
                @{stitch.author.username} · {formatDistanceToNow(new Date(stitch.createdAt), { addSuffix: true })}
              </div>
            </div>
          </Link>

          <DropdownMenu
            trigger={
              <button className='text-muted-foreground transition-colors hover:text-foreground' aria-label='More options'>
                <MoreVertical className='size-5' />
              </button>
            }
          >
            {isOwner ? (
              <>
                <DropdownMenuItem onClick={() => onEdit?.(stitch)}>
                  <Edit className='size-4' />
                  Edit
                </DropdownMenuItem>
                {stitch.isDraft && (
                  <DropdownMenuItem onClick={() => onPublish?.(stitch)}>
                    <Send className='size-4' />
                    Publish
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant='destructive' onClick={() => onDelete?.(stitch.id)}>
                  <Trash2 className='size-4' />
                  Delete
                </DropdownMenuItem>
              </>
            ) : (
              <DropdownMenuItem onClick={() => setIsReportModalOpen(true)}>
                <Flag className='size-4' />
                Report
              </DropdownMenuItem>
            )}
          </DropdownMenu>
        </div>
      </CardHeader>

      {/* Content */}
      <CardContent className='space-y-4'>
        {/* Title with Draft Badge */}
        <div className='flex items-center gap-2'>
          <h2 className='text-lg font-bold'>{stitch.title}</h2>
          {stitch.isDraft && (
            <Badge variant='outline' className='text-muted-foreground'>
              Draft
            </Badge>
          )}
        </div>

        {/* Content Text */}
        <div className='text-sm text-foreground/90'>
          {isExpanded || !needsTruncation ? stitch.content : contentPreview}
          {needsTruncation && !isExpanded && '...'}
          {needsTruncation && (
            <button onClick={() => setIsExpanded(!isExpanded)} className='ml-2 text-primary hover:underline'>
              {isExpanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>

        {/* Tags */}
        {stitch.tags && stitch.tags.length > 0 && (
          <div className='flex flex-wrap gap-2'>
            {stitch.tags.slice(0, 5).map((tag) => {
              const color = getTagColor(tag.name);
              return (
                <Link key={tag.id} href={`/feed?tag=${tag.slug}`}>
                  <Badge
                    className={cn(
                      'cursor-pointer border transition-colors hover:opacity-80',
                      color.bg,
                      color.text,
                      color.border
                    )}
                  >
                    {tag.name}
                  </Badge>
                </Link>
              );
            })}
            {stitch.tags.length > 5 && (
              <Badge variant='outline' className='text-muted-foreground'>
                +{stitch.tags.length - 5}
              </Badge>
            )}
          </div>
        )}

        {/* Reaction Bar - hidden for drafts */}
        {!stitch.isDraft && (
          <ReactionBar
            upvoteCount={stitch.upvoteCount}
            downvoteCount={stitch.downvoteCount}
            commentCount={stitch.commentCount}
            stitchId={stitch.id}
            stitchAuthorId={stitch.author.id}
            userReaction={stitch.userReaction}
            onCommentClick={onCommentClick}
          />
        )}
      </CardContent>

      {/* Report Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        stitchId={stitch.id}
      />
    </Card>
  );
}
