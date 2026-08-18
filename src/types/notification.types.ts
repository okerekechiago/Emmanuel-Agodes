import { UserSummary } from './user.types';

export type NotificationType = 'like' | 'comment' | 'follow' | 'mention' | 'system';

export interface Notification {
  id: string;
  userId: string;
  sender?: UserSummary;
  type: NotificationType;
  title: string;
  message: string;
  mediaId?: string;
  mediaThumbnailUrl?: string;
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface NotificationFilterParams {
  type?: NotificationType | 'all';
  unreadOnly?: boolean;
}
