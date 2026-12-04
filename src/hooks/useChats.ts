'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { chatsApi } from '@/lib/api';
import type { ConversationQuery } from '@/types/chat';

export const chatKeys = {
  all: ['chats'] as const,
  list: (query: ConversationQuery, adminId?: string) => ['chats', 'list', query, adminId] as const,
  detail: (id: string, adminId?: string) => ['chats', 'detail', id, adminId] as const,
};

export function useChats(query: ConversationQuery) {
  const { user } = useAuth();
  return useQuery({
    queryKey: chatKeys.list(query, user?.id),
    queryFn: () => chatsApi.list(query),
    placeholderData: keepPreviousData,
  });
}

export function useChat(id: string) {
  const { user } = useAuth();
  return useQuery({ queryKey: chatKeys.detail(id, user?.id), queryFn: () => chatsApi.get(id) });
}
