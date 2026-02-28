import { apiClient } from './client';
import type {
  SupportInquiriesQueryDto,
  PaginatedSupportInquiries,
  ReportedStitchesQueryDto,
  PaginatedReportedStitches,
  UpdateReportStatusDto,
  UpdateReportStatusResponse,
  BanStitchDto,
  BanStitchResponse,
  BannableUsersQueryDto,
  PaginatedBannableUsers,
  BanUserDto,
  BanUserResponse,
  AdminUsersQueryDto,
  PaginatedAdminUsers,
  UpdateSupportInquiryStatusDto,
  UpdateSupportInquiryStatusResponse,
  DateRangeQueryDto,
  AnalyticsOverview,
  AnalyticsEngagement,
  AnalyticsAIUsage,
  AnalyticsContent,
  AnalyticsModeration,
} from '@/lib/types/admin';

/**
 * List support inquiries (admin only)
 * GET /admin/support-inquiries
 */
export async function getSupportInquiries(
  params?: SupportInquiriesQueryDto,
): Promise<PaginatedSupportInquiries> {
  const { data } = await apiClient.get<PaginatedSupportInquiries>(
    '/admin/support-inquiries',
    { params },
  );
  return data;
}

/**
 * List reported stitches (admin only)
 * GET /admin/reported-stitches
 */
export async function getReportedStitches(
  params?: ReportedStitchesQueryDto,
): Promise<PaginatedReportedStitches> {
  const { data } = await apiClient.get<PaginatedReportedStitches>(
    '/admin/reported-stitches',
    { params },
  );
  return data;
}

/**
 * Update report status
 * PATCH /reports/:id
 */
export async function updateReportStatus(dto: UpdateReportStatusDto): Promise<UpdateReportStatusResponse> {
  const { reportId, ...body } = dto;
  const { data } = await apiClient.patch<UpdateReportStatusResponse>(
    `/reports/${reportId}`,
    body,
  );
  return data;
}

/**
 * Ban a stitch (admin only)
 * POST /admin/stitches/ban
 */
export async function banStitch(dto: BanStitchDto): Promise<BanStitchResponse> {
  const { data } = await apiClient.post<BanStitchResponse>(
    '/admin/stitches/ban',
    dto,
  );
  return data;
}

/**
 * List bannable users (admin only)
 * GET /admin/bannable-users
 */
export async function getBannableUsers(
  params?: BannableUsersQueryDto,
): Promise<PaginatedBannableUsers> {
  const { data } = await apiClient.get<PaginatedBannableUsers>(
    '/admin/bannable-users',
    { params },
  );
  return data;
}

/**
 * Ban a user (admin only)
 * POST /admin/users/ban
 */
export async function banUser(dto: BanUserDto): Promise<BanUserResponse> {
  const { data } = await apiClient.post<BanUserResponse>(
    '/admin/users/ban',
    dto,
  );
  return data;
}

/**
 * List all users (admin only)
 * GET /admin/users
 */
export async function getAdminUsers(
  params?: AdminUsersQueryDto,
): Promise<PaginatedAdminUsers> {
  const { data } = await apiClient.get<PaginatedAdminUsers>(
    '/admin/users',
    { params },
  );
  return data;
}

/**
 * Update support inquiry status (admin only)
 * PATCH /support/:id
 */
export async function updateSupportInquiryStatus(
  dto: UpdateSupportInquiryStatusDto,
): Promise<UpdateSupportInquiryStatusResponse> {
  const { inquiryId, ...body } = dto;
  const { data } = await apiClient.patch<UpdateSupportInquiryStatusResponse>(
    `/support/${inquiryId}`,
    body,
  );
  return data;
}

// Analytics

export async function getAnalyticsOverview(params?: DateRangeQueryDto): Promise<AnalyticsOverview> {
  const { data } = await apiClient.get<AnalyticsOverview>('/admin/analytics/overview', { params });
  return data;
}

export async function getAnalyticsEngagement(params?: DateRangeQueryDto): Promise<AnalyticsEngagement> {
  const { data } = await apiClient.get<AnalyticsEngagement>('/admin/analytics/engagement', { params });
  return data;
}

export async function getAnalyticsAIUsage(params?: DateRangeQueryDto): Promise<AnalyticsAIUsage> {
  const { data } = await apiClient.get<AnalyticsAIUsage>('/admin/analytics/ai-usage', { params });
  return data;
}

export async function getAnalyticsContent(params?: DateRangeQueryDto): Promise<AnalyticsContent> {
  const { data } = await apiClient.get<AnalyticsContent>('/admin/analytics/content', { params });
  return data;
}

export async function getAnalyticsModeration(params?: DateRangeQueryDto): Promise<AnalyticsModeration> {
  const { data } = await apiClient.get<AnalyticsModeration>('/admin/analytics/moderation', { params });
  return data;
}
