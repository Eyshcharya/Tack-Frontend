import { apiClient } from './client';
import type { CreateReportPayload, CreateReportResponse } from '@/lib/types/report';

export async function createReport(payload: CreateReportPayload): Promise<CreateReportResponse> {
  const { data } = await apiClient.post<CreateReportResponse>('/reports', payload);
  return data;
}
