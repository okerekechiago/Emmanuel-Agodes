import { Notification } from '@/types';
import { apiClient, USE_MOCK_API } from './client';
import { mockDb } from './mock/mockDatabase';

export const notificationApi = {
  getNotifications: async (): Promise<Notification[]> => {
    if (USE_MOCK_API) {
      return mockDb.getNotifications();
    }
    const res = await apiClient.get<Notification[]>('/notifications');
    return res as unknown as Notification[];
  },

  markAsRead: async (id: string): Promise<void> => {
    if (USE_MOCK_API) {
      return mockDb.markNotificationAsRead(id);
    }
    await apiClient.patch(`/notifications/${id}/read`);
  },

  markAllAsRead: async (): Promise<void> => {
    if (USE_MOCK_API) {
      return mockDb.markAllNotificationsAsRead();
    }
    await apiClient.post('/notifications/read-all');
  },
};
