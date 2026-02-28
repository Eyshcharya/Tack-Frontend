// Stitch-related type definitions

export type ReactionType = 'UPVOTE' | 'DOWNVOTE';

export interface StitchAuthor {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
}

export interface StitchTag {
  id: string;
  name: string;
  slug: string;
  useCount: number;
  createdAt: string;
}

export interface Stitch {
  id: string;
  title: string;
  content: string;
  imageUrls: string[];
  isDraft: boolean;
  upvoteCount: number;
  downvoteCount: number;
  commentCount: number;
  author: StitchAuthor;
  isAuthor: boolean;
  tags: StitchTag[];
  createdAt: string;
  updatedAt: string;
  userReaction?: ReactionType | null;
  matchesInterests?: boolean;
}

export interface CreateStitchPayload {
  title: string;
  content: string;
  images?: File[] | Blob[];
  tagIds?: string[];
  isDraft?: boolean;
}

export interface UpdateStitchPayload {
  title?: string;
  content?: string;
  images?: File[] | Blob[];
  imageUrls?: string[];
  tagIds?: string[];
  isDraft?: boolean;
}

export interface StitchFeedResponse {
  data: Stitch[];
  total: number;
  page: number;
  totalPages: number;
}

export interface FeedParams {
  page?: number;
  limit?: number;
  tag?: string;
  tagIds?: string;
  authorId?: string;
  includeDrafts?: boolean;
  sortBy?: 'createdAt' | 'upvoteCount';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface UserStitchesParams {
  page?: number;
  limit?: number;
  sortOrder?: 'asc' | 'desc';
  images?: 'with_images' | 'without_images';
}

export interface SearchParams {
  query?: string;
  authorName?: string;
  title?: string;
  content?: string;
  tagIds?: string;
  page?: number;
  limit?: number;
}

export interface StitchReactionResponse {
  message: string;
  userReaction: ReactionType | null;
  upvoteCount: number;
  downvoteCount: number;
}
