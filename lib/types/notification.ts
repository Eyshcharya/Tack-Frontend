export enum NotificationType {
  REACTION = 'REACTION',
  COMMENT = 'COMMENT',
  MENTION = 'MENTION',
  SYSTEM = 'SYSTEM',
  STITCH_BANNED = 'STITCH_BANNED',
  USER_BANNED = 'USER_BANNED',
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, string> | null;
  isRead: boolean;
  createdAt: string;
}

export interface PaginatedNotifications {
  data: Notification[];
  total: number;
  page: number;
  totalPages: number;
}

export interface NotificationQueryDto {
  page?: number;
  limit?: number;
  isRead?: boolean;
}

export interface MarkReadDto {
  notificationIds: string[];
}

export interface MarkReadResponse {
  message: string;
  count: number;
}
