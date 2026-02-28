import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'react-hot-toast';
import {
  getSupportInquiries,
  getReportedStitches,
  updateReportStatus,
  banStitch,
  getBannableUsers,
  banUser,
  getAdminUsers,
  updateSupportInquiryStatus,
  getAnalyticsOverview,
  getAnalyticsEngagement,
  getAnalyticsAIUsage,
  getAnalyticsContent,
  getAnalyticsModeration,
} from '@/lib/api/admin';
import type {
  SupportInquiriesQueryDto,
  ReportedStitchesQueryDto,
  UpdateReportStatusDto,
  BanStitchDto,
  BannableUsersQueryDto,
  BanUserDto,
  AdminUsersQueryDto,
  UpdateSupportInquiryStatusDto,
  DateRangeQueryDto,
} from '@/lib/types/admin';
import { useAdminReportStore } from '@/lib/stores/adminReportStore';
import type { ApiErrorResponse } from '@/lib/types/api';

/**
 * Fetch paginated support inquiries (admin only)
 */
export function useSupportInquiries(params?: Omit<SupportInquiriesQueryDto, 'page'>) {
  return useInfiniteQuery({
    queryKey: ['admin', 'support-inquiries', params],
    queryFn: ({ pageParam = 1 }) => getSupportInquiries({ ...params, page: pageParam }),
    getNextPageParam: (lastPage) => {
      return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Fetch paginated reported stitches (admin only)
 */
export function useReportedStitches(params?: Omit<ReportedStitchesQueryDto, 'page'>) {
  return useInfiniteQuery({
    queryKey: ['admin', 'reported-stitches', params],
    queryFn: ({ pageParam = 1 }) => getReportedStitches({ ...params, page: pageParam }),
    getNextPageParam: (lastPage) => {
      return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Fetch reported stitches for a specific page (admin only, table pagination)
 */
export function useReportedStitchesPaginated(page: number, params?: Omit<ReportedStitchesQueryDto, 'page'>) {
  return useQuery({
    queryKey: ['admin', 'reported-stitches', 'paginated', page, params],
    queryFn: () => getReportedStitches({ ...params, page }),
    staleTime: 1000 * 60 * 2,
    placeholderData: (prev) => prev,
  });
}

/**
 * Fetch support inquiries for a specific page (admin only, table pagination)
 */
export function useSupportInquiriesPaginated(page: number, params?: Omit<SupportInquiriesQueryDto, 'page'>) {
  return useQuery({
    queryKey: ['admin', 'support-inquiries', 'paginated', page, params],
    queryFn: () => getSupportInquiries({ ...params, page }),
    staleTime: 1000 * 60 * 2,
    placeholderData: (prev) => prev,
  });
}

/**
 * Fetch users for a specific page (admin only, table pagination)
 */
export function useAdminUsersPaginated(page: number, params?: Omit<AdminUsersQueryDto, 'page'>) {
  return useQuery({
    queryKey: ['admin', 'users', 'paginated', page, params],
    queryFn: () => getAdminUsers({ ...params, page }),
    staleTime: 1000 * 60 * 2,
    placeholderData: (prev) => prev,
  });
}

/**
 * Update report status (admin only)
 */
export function useUpdateReportStatus() {
  const queryClient = useQueryClient();
  const setActiveReport = useAdminReportStore.getState().setActiveReport;

  return useMutation({
    mutationFn: (dto: UpdateReportStatusDto) => updateReportStatus(dto),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'reported-stitches'] });
      setActiveReport(data.report);
      toast.success('Report status updated');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const message = error?.response?.data?.message || 'Failed to update report status';
      const errorMessage = Array.isArray(message) ? message.join(', ') : message;
      toast.error(errorMessage);
    },
  });
}

/**
 * Ban a stitch (admin only)
 */
export function useBanStitch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: BanStitchDto) => banStitch(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'reported-stitches'] });
      queryClient.invalidateQueries({ queryKey: ['stitches'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('Stitch banned successfully');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const message = error?.response?.data?.message || 'Failed to ban stitch';
      const errorMessage = Array.isArray(message) ? message.join(', ') : message;
      toast.error(errorMessage);
    },
  });
}

/**
 * Fetch paginated bannable users (admin only)
 */
export function useBannableUsers(params?: Omit<BannableUsersQueryDto, 'page'>) {
  return useInfiniteQuery({
    queryKey: ['admin', 'bannable-users', params],
    queryFn: ({ pageParam = 1 }) => getBannableUsers({ ...params, page: pageParam }),
    getNextPageParam: (lastPage) => {
      return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Fetch bannable users for a specific page (admin only, table pagination)
 */
export function useBannableUsersPaginated(page: number, params?: Omit<BannableUsersQueryDto, 'page'>) {
  return useQuery({
    queryKey: ['admin', 'bannable-users', 'paginated', page, params],
    queryFn: () => getBannableUsers({ ...params, page }),
    staleTime: 1000 * 60 * 2,
    placeholderData: (prev) => prev,
  });
}

/**
 * Ban a user (admin only)
 */
export function useBanUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: BanUserDto) => banUser(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'bannable-users'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('User banned successfully');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const message = error?.response?.data?.message || 'Failed to ban user';
      const errorMessage = Array.isArray(message) ? message.join(', ') : message;
      toast.error(errorMessage);
    },
  });
}

/**
 * Update support inquiry status (admin only)
 */
export function useUpdateSupportInquiryStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: UpdateSupportInquiryStatusDto) => updateSupportInquiryStatus(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'support-inquiries'] });
      toast.success('Inquiry status updated');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const message = error?.response?.data?.message || 'Failed to update inquiry status';
      const errorMessage = Array.isArray(message) ? message.join(', ') : message;
      toast.error(errorMessage);
    },
  });
}

// Analytics hooks

export function useAnalyticsOverview(params?: DateRangeQueryDto) {
  return useQuery({
    queryKey: ['admin', 'analytics', 'overview', params],
    queryFn: () => getAnalyticsOverview(params),
    staleTime: 1000 * 60 * 5,
  });
}

export function useAnalyticsEngagement(params?: DateRangeQueryDto) {
  return useQuery({
    queryKey: ['admin', 'analytics', 'engagement', params],
    queryFn: () => getAnalyticsEngagement(params),
    staleTime: 1000 * 60 * 5,
  });
}

export function useAnalyticsAIUsage(params?: DateRangeQueryDto) {
  return useQuery({
    queryKey: ['admin', 'analytics', 'ai-usage', params],
    queryFn: () => getAnalyticsAIUsage(params),
    staleTime: 1000 * 60 * 5,
  });
}

export function useAnalyticsContent(params?: DateRangeQueryDto) {
  return useQuery({
    queryKey: ['admin', 'analytics', 'content', params],
    queryFn: () => getAnalyticsContent(params),
    staleTime: 1000 * 60 * 5,
  });
}

export function useAnalyticsModeration(params?: DateRangeQueryDto) {
  return useQuery({
    queryKey: ['admin', 'analytics', 'moderation', params],
    queryFn: () => getAnalyticsModeration(params),
    staleTime: 1000 * 60 * 5,
  });
}
