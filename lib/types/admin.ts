import type { ReportReason, ReportStatus } from './report';

// Support Inquiries

export type InquiryStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type InquiryCategory = 'GENERAL' | 'BUG' | 'FEATURE' | 'ACCOUNT' | 'OTHER';

export interface CreateInquiryDto {
  subject: string;
  category: InquiryCategory;
  message: string;
}

export interface CreateInquiryResponse {
  message: string;
  inquiry: SupportInquiry;
}

export interface SupportInquiryUser {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  email?: string;
}

export interface SupportInquiry {
  id: string;
  userId: string;
  subject: string;
  category: InquiryCategory;
  message: string;
  status: InquiryStatus;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
  user: SupportInquiryUser;
}

export interface SupportInquiriesQueryDto {
  page?: number;
  limit?: number;
  status?: InquiryStatus;
  category?: InquiryCategory;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedSupportInquiries {
  data: SupportInquiry[];
  total: number;
  page: number;
  totalPages: number;
}

export interface UpdateSupportInquiryStatusDto {
  inquiryId: string;
  status: InquiryStatus;
  adminNotes?: string;
}

export interface UpdateSupportInquiryStatusResponse {
  message: string;
  inquiry: SupportInquiry;
}

// Reported Stitches

export interface ReportedStitchAuthor {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

export interface ReportedStitchInfo {
  id: string;
  title: string;
  authorId: string;
  author: ReportedStitchAuthor;
  isBanned: boolean;
}

export interface ReportedStitch {
  id: string;
  userId: string;
  stitchId: string;
  reason: ReportReason;
  description: string | null;
  status: ReportStatus;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
  user: SupportInquiryUser;
  stitch: ReportedStitchInfo;
}

export interface ReportedStitchesQueryDto {
  page?: number;
  limit?: number;
  status?: ReportStatus;
  reason?: ReportReason;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedReportedStitches {
  data: ReportedStitch[];
  total: number;
  page: number;
  totalPages: number;
}

// Update Report Status

export interface UpdateReportStatusDto {
  reportId: string;
  status: ReportStatus;
  adminNotes?: string;
}

export interface UpdateReportStatusResponse {
  message: string;
  report: ReportedStitch;
}

// Ban Stitch

export interface BanStitchDto {
  stitchId: string;
  reason: string;
}

export interface BanStitchResponse {
  message: string;
  stitch: {
    id: string;
    title: string;
    content: string;
    isBanned: boolean;
    bannedAt: string;
    banReason: string;
    bannedBy: string;
    author: ReportedStitchAuthor;
  };
}

// Bannable Users

export interface BannableUser {
  id: string;
  username: string;
  displayName: string | null;
  email: string;
  avatarUrl: string | null;
  reportCount: number;
}

export interface BannableUsersQueryDto {
  page?: number;
  limit?: number;
}

export interface PaginatedBannableUsers {
  data: BannableUser[];
  total: number;
  page: number;
  totalPages: number;
}

// Ban User

export interface BanUserDto {
  userId: string;
  reason: string;
  expiresAt?: string;
}

export interface BanUserResponse {
  message: string;
  user: {
    id: string;
    username: string;
    displayName: string | null;
    email: string;
    avatarUrl: string | null;
    isBanned: boolean;
    bannedAt: string;
    banReason: string;
    banExpiresAt: string | null;
  };
}

// Admin Users List

export interface AdminUser {
  id: string;
  username: string;
  displayName: string | null;
  email: string;
  avatarUrl: string | null;
  role: 'USER' | 'ADMIN';
  isBanned: boolean;
  createdAt: string;
}

export interface AdminUsersQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  role?: 'USER' | 'ADMIN';
}

export interface PaginatedAdminUsers {
  data: AdminUser[];
  total: number;
  page: number;
  totalPages: number;
}

// Analytics

export interface DateRangeQueryDto {
  startDate?: string;
  endDate?: string;
}

export interface AnalyticsOverview {
  totalUsers: number;
  newUsers: number;
  totalStitches: number;
  newStitches: number;
  totalComments: number;
  newComments: number;
  totalReactions: number;
  newReactions: number;
  activeUsers: number;
  bannedUsers: number;
  bannedStitches: number;
}

export interface DailyEngagement {
  date: string;
  stitches: number;
  comments: number;
  upvotes: number;
  downvotes: number;
}

export interface TopStitch {
  id: string;
  title: string;
  authorUsername: string;
  upvoteCount: number;
  downvoteCount: number;
  commentCount: number;
}

export interface AnalyticsEngagement {
  daily: DailyEngagement[];
  topStitches: TopStitch[];
}

export interface DailyCount {
  date: string;
  count: number;
}

export interface AnalyticsAIUsage {
  stylist: {
    totalChats: number;
    totalMessages: number;
    uniqueUsers: number;
    dailyChats: DailyCount[];
  };
  facialAnalysis: {
    totalAnalyses: number;
    uniqueUsers: number;
    dailyAnalyses: DailyCount[];
    profileDistribution: {
      byUndertone: Record<string, number>;
      bySeason: Record<string, number>;
    };
  };
}

export interface AnalyticsContent {
  totalPublished: number;
  totalDrafts: number;
  withImages: number;
  withoutImages: number;
  topTags: { name: string; slug: string; useCount: number }[];
  avgEngagement: {
    avgUpvotes: number;
    avgDownvotes: number;
    avgComments: number;
  };
}

export interface AnalyticsModeration {
  reports: {
    total: number;
    byReason: Record<string, number>;
    byStatus: Record<string, number>;
    dailyReports: DailyCount[];
  };
  bans: {
    usersBanned: number;
    stitchesBanned: number;
  };
  support: {
    total: number;
    byCategory: Record<string, number>;
    byStatus: Record<string, number>;
  };
}
