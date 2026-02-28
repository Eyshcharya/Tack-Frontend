'use client';
import { ThumbsUp, ThumbsDown, MessageCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStitchReaction } from '@/lib/hooks/useStitches';
import { useAuthStore, selectIsAuthenticated } from '@/lib/stores/authStore';
import { toast } from 'react-hot-toast';
import type { ReactionType } from '@/lib/types/stitch';

interface ReactionBarProps {
  upvoteCount: number;
  downvoteCount: number;
  commentCount: number;
  stitchId: string;
  stitchAuthorId: string;
  userReaction?: ReactionType | null;
  className?: string;
  onCommentClick?: (stitchId: string, stitchAuthorId: string) => void;
}

export function ReactionBar({
  upvoteCount,
  downvoteCount,
  commentCount,
  stitchId,
  stitchAuthorId,
  userReaction,
  className,
  onCommentClick,
}: ReactionBarProps) {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const currentUser = useAuthStore((s) => s.user);
  const isAdmin = currentUser?.role === 'ADMIN';
  const { mutate: toggleReaction, isPending } = useStitchReaction(stitchId);
  const isReactionDisabled = isPending || isAdmin;

  const handleReaction = (type: ReactionType) => {
    if (isAdmin) return;
    if (!isAuthenticated) {
      toast.error('Please log in to vote');
      return;
    }
    toggleReaction(type);
  };

  const handleCommentClick = () => {
    if (onCommentClick) {
      onCommentClick(stitchId, stitchAuthorId);
    }
  };

  return (
    <div className={cn('flex items-center gap-6 text-sm text-muted-foreground', className)}>
      {/* Upvote Button */}
      <button
        onClick={() => handleReaction('UPVOTE')}
        disabled={isReactionDisabled}
        className={cn(
          'flex items-center gap-2 transition-colors',
          userReaction === 'UPVOTE'
            ? 'text-primary font-medium'
            : 'hover:text-foreground',
          isReactionDisabled && 'opacity-50 cursor-not-allowed'
        )}
        aria-label={userReaction === 'UPVOTE' ? 'Remove upvote' : 'Upvote'}
        aria-pressed={userReaction === 'UPVOTE'}
      >
        {isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <ThumbsUp
            className={cn('size-4', userReaction === 'UPVOTE' && 'fill-current')}
          />
        )}
        <span>{upvoteCount}</span>
      </button>

      {/* Downvote Button */}
      <button
        onClick={() => handleReaction('DOWNVOTE')}
        disabled={isReactionDisabled}
        className={cn(
          'flex items-center gap-2 transition-colors',
          userReaction === 'DOWNVOTE'
            ? 'text-destructive font-medium'
            : 'hover:text-foreground',
          isReactionDisabled && 'opacity-50 cursor-not-allowed'
        )}
        aria-label={userReaction === 'DOWNVOTE' ? 'Remove downvote' : 'Downvote'}
        aria-pressed={userReaction === 'DOWNVOTE'}
      >
        {isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <ThumbsDown
            className={cn('size-4', userReaction === 'DOWNVOTE' && 'fill-current')}
          />
        )}
        <span>{downvoteCount}</span>
      </button>

      {/* Comment Count - Clickable */}
      <button
        onClick={handleCommentClick}
        className="flex items-center gap-2 transition-colors hover:text-foreground"
        aria-label="View comments"
      >
        <MessageCircle className="size-4" />
        <span>{commentCount}</span>
      </button>
    </div>
  );
}
