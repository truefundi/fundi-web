import type {
  JobChatMessage,
  JobChatMessagePage,
  JobChatRoom,
} from '@/types/job-chat';
import { api, unwrap } from '../client';

export const jobChatsApi = {
  list(): Promise<JobChatRoom[]> {
    return unwrap(api.get('/admin/chat/rooms'));
  },

  get(roomId: string): Promise<JobChatRoom> {
    return unwrap(api.get(`/admin/chat/rooms/${roomId}`));
  },

  listMessages(roomId: string): Promise<JobChatMessagePage> {
    return unwrap(
      api.get(`/admin/chat/rooms/${roomId}/messages`, {
        query: { limit: 100 },
      }),
    );
  },

  sendMessage(roomId: string, text: string): Promise<JobChatMessage> {
    return unwrap(api.post(`/admin/chat/rooms/${roomId}/messages`, { text }));
  },

  setDisabled(roomId: string, disabled: boolean, reason?: string): Promise<JobChatRoom> {
    return unwrap(
      api.patch(`/admin/chat/rooms/${roomId}/status`, {
        disabled,
        ...(reason ? { reason } : {}),
      }),
    );
  },

  setMemberBlocked(
    roomId: string,
    userId: string,
    blocked: boolean,
    reason?: string,
  ): Promise<unknown> {
    return unwrap(
      api.patch(`/admin/chat/rooms/${roomId}/members/${userId}`, {
        blocked,
        ...(reason ? { reason } : {}),
      }),
    );
  },

  setMessageBlocked(
    roomId: string,
    messageId: string,
    blocked: boolean,
    reason?: string,
  ): Promise<JobChatMessage> {
    return unwrap(
      api.patch(`/admin/chat/rooms/${roomId}/messages/${messageId}/block`, {
        blocked,
        ...(reason ? { reason } : {}),
      }),
    );
  },

  deleteMessage(roomId: string, messageId: string): Promise<unknown> {
    return unwrap(api.delete(`/admin/chat/rooms/${roomId}/messages/${messageId}`));
  },
};
