import { api, unwrap } from '../client';

export interface AdminNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  data: unknown;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPage {
  items: AdminNotification[];
  total: number;
  limit: number;
  offset: number;
}

export const notificationsApi = {
  list(limit = 20): Promise<NotificationPage> {
    return unwrap(
      api.get<NotificationPage>('/notifications', {
        query: { limit, offset: 0 },
      }),
    );
  },

  unreadCount(): Promise<{ count: number }> {
    return unwrap(api.get<{ count: number }>('/notifications/unread-count'));
  },

  markRead(notificationId: string): Promise<AdminNotification> {
    return unwrap(
      api.patch<AdminNotification>(`/notifications/${notificationId}/read`),
    );
  },

  markAllRead(): Promise<{ updated: number }> {
    return unwrap(api.patch<{ updated: number }>('/notifications/read-all'));
  },
};
