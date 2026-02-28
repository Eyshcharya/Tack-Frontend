import { apiClient } from './client';
import type {
  CreateInquiryDto,
  CreateInquiryResponse,
  SupportInquiriesQueryDto,
  PaginatedSupportInquiries,
} from '@/lib/types/admin';

/**
 * Submit a support inquiry
 * POST /support
 */
export async function submitSupportInquiry(
  dto: CreateInquiryDto,
): Promise<CreateInquiryResponse> {
  const { data } = await apiClient.post<CreateInquiryResponse>('/support', dto);
  return data;
}

/**
 * Get current user's support inquiries
 * GET /support/me
 */
export async function getMyInquiries(
  params?: SupportInquiriesQueryDto,
): Promise<PaginatedSupportInquiries> {
  const { data } = await apiClient.get<PaginatedSupportInquiries>(
    '/support/me',
    { params },
  );
  return data;
}
