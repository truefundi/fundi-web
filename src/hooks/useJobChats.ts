'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { jobChatsApi } from '@/lib/api';

export const jobChatKeys = {
  rooms: (adminId?: string) =>
    adminId ? (['job-chats', 'rooms', adminId] as const) : (['job-chats', 'rooms'] as const),
  room: (roomId: string, adminId?: string) =>
    adminId ? (['job-chats', 'room', roomId, adminId] as const) : (['job-chats', 'room', roomId] as const),
  messages: (roomId: string, adminId?: string) =>
    adminId ? (['job-chats', 'messages', roomId, adminId] as const) : (['job-chats', 'messages', roomId] as const),
};

export function useJobChatRooms() {
  const { user } = useAuth();
  return useQuery({
    queryKey: jobChatKeys.rooms(user?.id),
    queryFn: () => jobChatsApi.list(),
    placeholderData: keepPreviousData,
    refetchInterval: 15_000,
  });
}

export function useJobChatRoom(roomId: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: jobChatKeys.room(roomId, user?.id),
    queryFn: () => jobChatsApi.get(roomId),
    refetchInterval: 15_000,
  });
}

export function useJobChatMessages(roomId: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: jobChatKeys.messages(roomId, user?.id),
    queryFn: () => jobChatsApi.listMessages(roomId),
    refetchInterval: 10_000,
  });
}

export function useJobChatActions(roomId: string) {
  const queryClient = useQueryClient();
  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: jobChatKeys.rooms() }),
      queryClient.invalidateQueries({ queryKey: jobChatKeys.room(roomId) }),
      queryClient.invalidateQueries({ queryKey: jobChatKeys.messages(roomId) }),
    ]);
  };
  const sendMessage = useMutation({
    mutationFn: (text: string) => jobChatsApi.sendMessage(roomId, text),
    onSuccess: invalidate,
  });
  const setDisabled = useMutation({
    mutationFn: ({ disabled, reason }: { disabled: boolean; reason?: string }) =>
      jobChatsApi.setDisabled(roomId, disabled, reason),
    onSuccess: invalidate,
  });
  const setMemberBlocked = useMutation({
    mutationFn: ({ userId, blocked, reason }: { userId: string; blocked: boolean; reason?: string }) =>
      jobChatsApi.setMemberBlocked(roomId, userId, blocked, reason),
    onSuccess: invalidate,
  });
  const setMessageBlocked = useMutation({
    mutationFn: ({ messageId, blocked, reason }: { messageId: string; blocked: boolean; reason?: string }) =>
      jobChatsApi.setMessageBlocked(roomId, messageId, blocked, reason),
    onSuccess: invalidate,
  });
  const deleteMessage = useMutation({
    mutationFn: (messageId: string) => jobChatsApi.deleteMessage(roomId, messageId),
    onSuccess: invalidate,
  });

  return { sendMessage, setDisabled, setMemberBlocked, setMessageBlocked, deleteMessage };
}
