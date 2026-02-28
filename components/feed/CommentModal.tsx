'use client';

import * as React from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { X, ThumbsUp, MoreVertical, Edit, Trash2, Loader2, Send, CornerDownRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { selectIsAuthenticated, useAuthStore } from '@/lib/stores/authStore';
import { useComments, useCreateComment, useUpdateComment, useDeleteComment, useCommentReaction } from '@/lib/hooks/useComments';
import type { Comment } from '@/lib/types/comment';

interface CommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  stitchId: string;
  stitchAuthorId?: string;
}

export function CommentModal({ isOpen, onClose, stitchId, stitchAuthorId }: CommentModalProps) {
  const [newComment, setNewComment] = React.useState('');
  const [replyingTo, setReplyingTo] = React.useState<string | null>(null);
  const [replyContent, setReplyContent] = React.useState('');
  const [editingComment, setEditingComment] = React.useState<string | null>(null);
  const [editContent, setEditContent] = React.useState('');
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);

  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const currentUser = useAuthStore((s) => s.user);
  const isAdmin = currentUser?.role === 'ADMIN';
  const canCreateComments = !isAdmin;

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError } = useComments(stitchId);

  const { mutate: createComment, isPending: isCreating } = useCreateComment(stitchId);
  const { mutate: updateComment, isPending: isUpdating } = useUpdateComment(stitchId);
  const { mutate: deleteComment, isPending: isDeleting } = useDeleteComment(stitchId);
  const { mutate: toggleReaction } = useCommentReaction(stitchId);

  // Flatten all comments from paginated data
  const comments = React.useMemo(() => {
    if (!data?.pages) return [];
    return data.pages.flatMap((page) => page.data);
  }, [data]);

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingComment) {
          setEditingComment(null);
          setEditContent('');
        } else if (replyingTo) {
          setReplyingTo(null);
          setReplyContent('');
        } else {
          onClose();
        }
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose, editingComment, replyingTo]);

  // Infinite scroll handler
  const handleScroll = React.useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container || !hasNextPage || isFetchingNextPage) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    if (scrollHeight - scrollTop - clientHeight < 100) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const handleSubmitComment = () => {
    if (!canCreateComments || !newComment.trim() || isCreating) return;
    createComment(
      { content: newComment.trim() },
      {
        onSuccess: () => {
          setNewComment('');
        },
      },
    );
  };

  const handleSubmitReply = (parentId: string) => {
    if (!canCreateComments || !replyContent.trim() || isCreating) return;
    createComment(
      { content: replyContent.trim(), parentId },
      {
        onSuccess: () => {
          setReplyingTo(null);
          setReplyContent('');
        },
      },
    );
  };

  const handleUpdateComment = (commentId: string) => {
    if (!editContent.trim() || isUpdating) return;
    updateComment(
      { commentId, payload: { content: editContent.trim() } },
      {
        onSuccess: () => {
          setEditingComment(null);
          setEditContent('');
        },
      },
    );
  };

  const handleDeleteComment = (commentId: string) => {
    if (isDeleting) return;
    deleteComment(commentId);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, action: () => void) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      action();
    }
  };

  const getInitials = (name: string) => {
    return name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4' onClick={onClose}>
      <div
        className={cn(
          'bg-card relative flex w-full max-w-lg flex-col rounded-xl border shadow-lg',
          'animate-in fade-in-0 zoom-in-95',
          'max-h-[80vh]',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className='flex items-center justify-between border-b px-6 py-4'>
          <h2 className='text-xl font-semibold'>Comments</h2>
          <button onClick={onClose} className='text-muted-foreground transition-colors hover:text-foreground' aria-label='Close modal'>
            <X className='size-5' />
          </button>
        </div>

        {/* Content */}
        <div ref={scrollContainerRef} onScroll={handleScroll} className='flex-1 overflow-y-auto px-6 py-4'>
          {isLoading ? (
            <CommentSkeletons />
          ) : isError ? (
            <div className='py-8 text-center text-muted-foreground'>Failed to load comments. Please try again.</div>
          ) : comments.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-8 text-center'>
              <div className='mb-4 text-4xl'>💬</div>
              <h3 className='mb-2 text-lg font-medium'>No comments yet</h3>
              <p className='text-sm text-muted-foreground'>Be the first to share your thoughts!</p>
            </div>
          ) : (
            <div className='space-y-4'>
              {comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  currentUserId={currentUser?.id}
                  stitchAuthorId={stitchAuthorId}
                  isAuthenticated={isAuthenticated}
                  canCreateComments={canCreateComments}
                  editingComment={editingComment}
                  editContent={editContent}
                  replyingTo={replyingTo}
                  replyContent={replyContent}
                  isCreating={isCreating}
                  isUpdating={isUpdating}
                  onSetEditingComment={(id, content) => {
                    setEditingComment(id);
                    setEditContent(content);
                  }}
                  onSetEditContent={setEditContent}
                  onCancelEdit={() => {
                    setEditingComment(null);
                    setEditContent('');
                  }}
                  onUpdateComment={handleUpdateComment}
                  onDeleteComment={handleDeleteComment}
                  onToggleReaction={toggleReaction}
                  onSetReplyingTo={(id) => {
                    setReplyingTo(id);
                    setReplyContent('');
                  }}
                  onSetReplyContent={setReplyContent}
                  onCancelReply={() => {
                    setReplyingTo(null);
                    setReplyContent('');
                  }}
                  onSubmitReply={handleSubmitReply}
                  onKeyDown={handleKeyDown}
                  getInitials={getInitials}
                  depth={0}
                />
              ))}

              {isFetchingNextPage && (
                <div className='flex justify-center py-4'>
                  <Loader2 className='size-5 animate-spin text-muted-foreground' />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer - New Comment Input */}
        <div className='border-t px-6 py-4'>
          {isAuthenticated ? (
            <div className='flex gap-3'>
              <Avatar
                src={currentUser?.avatarUrl}
                alt={currentUser?.displayName || ''}
                initials={getInitials(currentUser?.displayName || 'U')}
                size='sm'
              />
              <div className='flex-1 space-y-2'>
                <Textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, handleSubmitComment)}
                  placeholder='Write a comment...'
                  className='min-h-15'
                  disabled={isCreating || !canCreateComments}
                />
                <div className='flex items-center justify-between'>
                  <span className='text-xs text-muted-foreground'>{canCreateComments ? 'Ctrl+Enter to submit' : 'Admin accounts cannot post comments'}</span>
                  <Button onClick={handleSubmitComment} disabled={!canCreateComments || !newComment.trim() || isCreating} size='sm'>
                    {isCreating ? <Loader2 className='size-4 animate-spin' /> : <Send className='size-4' />}
                    Post
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className='text-center'>
              <p className='text-sm text-muted-foreground'>
                <Link href='/login' className='text-primary hover:underline'>
                  Log in
                </Link>{' '}
                to join the conversation
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface CommentItemProps {
  comment: Comment;
  currentUserId?: string;
  stitchAuthorId?: string;
  isAuthenticated: boolean;
  canCreateComments: boolean;
  editingComment: string | null;
  editContent: string;
  replyingTo: string | null;
  replyContent: string;
  isCreating: boolean;
  isUpdating: boolean;
  onSetEditingComment: (id: string, content: string) => void;
  onSetEditContent: (content: string) => void;
  onCancelEdit: () => void;
  onUpdateComment: (commentId: string) => void;
  onDeleteComment: (commentId: string) => void;
  onToggleReaction: (commentId: string) => void;
  onSetReplyingTo: (id: string) => void;
  onSetReplyContent: (content: string) => void;
  onCancelReply: () => void;
  onSubmitReply: (parentId: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>, action: () => void) => void;
  getInitials: (name: string) => string;
  depth: number;
}

function CommentItem({
  comment,
  currentUserId,
  stitchAuthorId,
  isAuthenticated,
  canCreateComments,
  editingComment,
  editContent,
  replyingTo,
  replyContent,
  isCreating,
  isUpdating,
  onSetEditingComment,
  onSetEditContent,
  onCancelEdit,
  onUpdateComment,
  onDeleteComment,
  onToggleReaction,
  onSetReplyingTo,
  onSetReplyContent,
  onCancelReply,
  onSubmitReply,
  onKeyDown,
  getInitials,
  depth,
}: CommentItemProps) {
  const isOwnComment = currentUserId === comment.author.id;
  const isStitchAuthor = currentUserId === stitchAuthorId;
  const canDelete = isOwnComment || isStitchAuthor;
  const canEdit = isOwnComment;
  const showMenu = canDelete || canEdit;
  const isEditing = editingComment === comment.id;
  const isReplying = replyingTo === comment.id;
  const canReply = depth < 2; // Limit nesting to 2 levels

  return (
    <div className={cn('space-y-3', depth > 0 && 'ml-8 border-l-2 border-muted pl-4')}>
      <div className='flex gap-3'>
        <Link href={`/fabric/${comment.author.username}`}>
          <Avatar src={comment.author.avatarUrl} alt={comment.author.displayName} initials={getInitials(comment.author.displayName)} size='sm' />
        </Link>

        <div className='flex-1 space-y-1'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <Link href={`/fabric/${comment.author.username}`} className='text-sm font-medium hover:underline'>
                {comment.author.displayName}
              </Link>
              <span className='text-xs text-muted-foreground'>
                {formatDistanceToNow(new Date(comment.createdAt), {
                  addSuffix: true,
                })}
              </span>
              {comment.updatedAt !== comment.createdAt && <span className='text-xs text-muted-foreground'>(edited)</span>}
            </div>

            {showMenu && (
              <DropdownMenu
                trigger={
                  <button className='text-muted-foreground transition-colors hover:text-foreground' aria-label='Comment options'>
                    <MoreVertical className='size-4' />
                  </button>
                }
              >
                {canEdit && (
                  <DropdownMenuItem onClick={() => onSetEditingComment(comment.id, comment.content)}>
                    <Edit className='size-4' />
                    Edit
                  </DropdownMenuItem>
                )}
                {canEdit && canDelete && <DropdownMenuSeparator />}
                {canDelete && (
                  <DropdownMenuItem variant='destructive' onClick={() => onDeleteComment(comment.id)}>
                    <Trash2 className='size-4' />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenu>
            )}
          </div>

          {isEditing ? (
            <div className='space-y-2'>
              <Textarea
                value={editContent}
                onChange={(e) => onSetEditContent(e.target.value)}
                onKeyDown={(e) => onKeyDown(e, () => onUpdateComment(comment.id))}
                className='min-h-15'
                disabled={isUpdating}
                autoFocus
              />
              <div className='flex justify-end gap-2'>
                <Button variant='ghost' size='sm' onClick={onCancelEdit}>
                  Cancel
                </Button>
                <Button size='sm' onClick={() => onUpdateComment(comment.id)} disabled={!editContent.trim() || isUpdating}>
                  {isUpdating ? <Loader2 className='size-4 animate-spin' /> : 'Save'}
                </Button>
              </div>
            </div>
          ) : (
            <p className='text-sm'>{comment.content}</p>
          )}

          {/* Actions */}
          {!isEditing && (
            <div className='flex items-center gap-4'>
              <button
                onClick={() => isAuthenticated && onToggleReaction(comment.id)}
                className={cn(
                  'flex items-center gap-1 text-xs transition-colors',
                  comment.userReaction === 'UPVOTE' ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground',
                  !isAuthenticated && 'cursor-default',
                )}
                aria-label={comment.userReaction === 'UPVOTE' ? 'Remove upvote' : 'Upvote'}
              >
                <ThumbsUp className={cn('size-3.5', comment.userReaction === 'UPVOTE' && 'fill-current')} />
                <span>{comment.upvoteCount}</span>
              </button>

              {isAuthenticated && canReply && canCreateComments && (
                <button
                  onClick={() => onSetReplyingTo(comment.id)}
                  className='flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground'
                >
                  <CornerDownRight className='size-3.5' />
                  Reply
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Reply Input */}
      {isReplying && (
        <div className='ml-11 space-y-2'>
          <Textarea
            value={replyContent}
            onChange={(e) => onSetReplyContent(e.target.value)}
            onKeyDown={(e) => onKeyDown(e, () => onSubmitReply(comment.id))}
            placeholder={`Reply to ${comment.author.displayName}...`}
            className='min-h-15'
            disabled={isCreating || !canCreateComments}
            autoFocus
          />
          <div className='flex justify-end gap-2'>
            <Button variant='ghost' size='sm' onClick={onCancelReply}>
              Cancel
            </Button>
            <Button size='sm' onClick={() => onSubmitReply(comment.id)} disabled={!canCreateComments || !replyContent.trim() || isCreating}>
              {isCreating ? <Loader2 className='size-4 animate-spin' /> : 'Reply'}
            </Button>
          </div>
        </div>
      )}

      {/* Nested Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className='space-y-3'>
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              currentUserId={currentUserId}
              stitchAuthorId={stitchAuthorId}
              isAuthenticated={isAuthenticated}
              canCreateComments={canCreateComments}
              editingComment={editingComment}
              editContent={editContent}
              replyingTo={replyingTo}
              replyContent={replyContent}
              isCreating={isCreating}
              isUpdating={isUpdating}
              onSetEditingComment={onSetEditingComment}
              onSetEditContent={onSetEditContent}
              onCancelEdit={onCancelEdit}
              onUpdateComment={onUpdateComment}
              onDeleteComment={onDeleteComment}
              onToggleReaction={onToggleReaction}
              onSetReplyingTo={onSetReplyingTo}
              onSetReplyContent={onSetReplyContent}
              onCancelReply={onCancelReply}
              onSubmitReply={onSubmitReply}
              onKeyDown={onKeyDown}
              getInitials={getInitials}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CommentSkeletons() {
  return (
    <div className='space-y-4'>
      {[1, 2, 3].map((i) => (
        <div key={i} className='flex gap-3'>
          <Skeleton className='size-8 rounded-full' />
          <div className='flex-1 space-y-2'>
            <div className='flex items-center gap-2'>
              <Skeleton className='h-4 w-24' />
              <Skeleton className='h-3 w-16' />
            </div>
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-3/4' />
          </div>
        </div>
      ))}
    </div>
  );
}
