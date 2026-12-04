import type { Conversation, ConversationQuery } from '@/types/chat';
import { mapBackendConversation, type BackendConversation } from '../adapters/chats';
import { api, unwrap } from '../client';

type ConversationPage = {
  data: BackendConversation[];
  pagination: {
    totalPages: number;
  };
};

function toApiStatus(status: ConversationQuery['status']) {
  return status?.toUpperCase();
}

export const chatsApi = {
  async list(query?: ConversationQuery): Promise<Conversation[]> {
    const firstPage = await unwrap<ConversationPage>(
      api.get('/admin/conversations', {
        query: {
          page: 1,
          limit: 100,
          search: query?.search,
          status: toApiStatus(query?.status),
        },
      }),
    );
    const conversations = [...firstPage.data];
    for (let page = 2; page <= firstPage.pagination.totalPages; page += 1) {
      const response = await unwrap<ConversationPage>(
        api.get('/admin/conversations', {
          query: {
            page,
            limit: 100,
            search: query?.search,
            status: toApiStatus(query?.status),
          },
        }),
      );
      conversations.push(...response.data);
    }
    return conversations.map(mapBackendConversation);
  },

  async get(id: string): Promise<Conversation> {
    const conversation = await unwrap<BackendConversation>(
      api.get(`/admin/conversations/${id}`),
    );
    return mapBackendConversation(conversation);
  },

  async getById(id: string): Promise<Conversation> {
    return this.get(id);
  },
};
