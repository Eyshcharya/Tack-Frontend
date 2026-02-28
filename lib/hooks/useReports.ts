// React Query hooks for reports

import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'react-hot-toast';
import { createReport } from '@/lib/api/reports';
import type { CreateReportPayload } from '@/lib/types/report';
import type { ApiErrorResponse } from '@/lib/types/api';

/**
 * Create a report for a stitch
 */
export function useCreateReport() {
  return useMutation({
    mutationFn: (payload: CreateReportPayload) => createReport(payload),
    onSuccess: () => {
      toast.success('Report submitted successfully. Thank you for helping keep our community safe.');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const status = error.response?.status;
      const message = error.response?.data?.message;

      let errorMessage: string;

      switch (status) {
        case 409:
          errorMessage = 'You have already reported this stitch';
          break;
        case 401:
          errorMessage = 'Please log in to submit a report';
          break;
        case 404:
          errorMessage = 'This stitch could not be found';
          break;
        default:
          errorMessage = Array.isArray(message) ? message.join(', ') : message || 'Failed to submit report';
      }

      toast.error(errorMessage);
    },
  });
}
