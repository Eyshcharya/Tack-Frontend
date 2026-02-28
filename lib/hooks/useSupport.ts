import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { submitSupportInquiry, getMyInquiries } from '@/lib/api/support';
import type { CreateInquiryDto, SupportInquiriesQueryDto } from '@/lib/types/admin';

/**
 * Mutation hook to submit a support inquiry
 */
export function useSubmitInquiry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateInquiryDto) => submitSupportInquiry(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-inquiries'] });
    },
  });
}

/**
 * Query hook for the current user's support inquiries (paginated)
 */
export function useMyInquiries(page = 1, params?: Omit<SupportInquiriesQueryDto, 'page'>) {
  return useQuery({
    queryKey: ['my-inquiries', page, params],
    queryFn: () => getMyInquiries({ ...params, page }),
    staleTime: 1000 * 60 * 2,
    placeholderData: (prev) => prev,
  });
}
