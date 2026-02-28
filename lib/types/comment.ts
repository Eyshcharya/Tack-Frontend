// Comment-related type definitions

import type { StitchAuthor } from './stitch';

export interface Comment {
  id: string;
  content: string;
  upvoteCount: number;
  createdAt: string;
  updatedAt: string;
  author: StitchAuthor;
  userReaction?: 'UPVOTE' | null;
  replies?: Comment[];
}

export interface CommentsResponse {
  data: Comment[];
  total: number;
  page: number;
  totalPages: number;
}

export interface CreateCommentPayload {
  content: string;
  parentId?: string;
}

export interface UpdateCommentPayload {
  content: string;
}

export interface CommentReactionResponse {
  message: string;
  userReaction: 'UPVOTE' | null;
  upvoteCount: number;
}
