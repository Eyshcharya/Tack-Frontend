import { apiClient } from './client';
import type {
  PaginatedNotifications,
  NotificationQueryDto,
  MarkReadDto,
  MarkReadResponse,
} from '@/lib/types/notification';

/**
 * Get paginated notifications for the current user
 * GET /notifications
 */
export async function getNotifications(
  params?: NotificationQueryDto,
): Promise<PaginatedNotifications> {
  const { data } = await apiClient.get<PaginatedNotifications>('/notifications', { params });
  return data;
}

/**
 * Mark specific notifications as read
 * PATCH /notifications/read
 */
export async function markNotificationsRead(dto: MarkReadDto): Promise<MarkReadResponse> {
  const { data } = await apiClient.patch<MarkReadResponse>('/notifications/read', dto);
  return data;
}

/**
 * Mark all notifications as read
 * PATCH /notifications/read-all
 */
export async function markAllNotificationsRead(): Promise<MarkReadResponse> {
  const { data } = await apiClient.patch<MarkReadResponse>('/notifications/read-all');
  return data;
}
