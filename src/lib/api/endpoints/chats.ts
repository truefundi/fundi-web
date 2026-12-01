<<<<<<< Updated upstream
import { env } from '@/config/env';
import { clone, delay, mockDb, MockNotFoundError } from '@/mocks/mock-db';
import type { ChatMessage, Conversation, ConversationQuery } from '@/types/chat';
import { api, ApiError, unwrap } from '../client';

function matchesSearch(chat: Conversation, search?: string): boolean {
  const term = search?.trim().toLowerCase();
  if (!term) return true;
  return [chat.customer.name, chat.technician.name, chat.service, chat.problem, chat.jobReference ?? ''].some((v) =>
    v.toLowerCase().includes(term),
  );
=======
import type {
  ChatMessage,
  Conversation,
  ConversationQuery,
  ConversationStatus,
} from '@/types/chat';
import type { JobParty, JobWorkStatus } from '@/types/job';
import { api, unwrap } from '../client';

type QueryParamValue = string | number | boolean;

type RawParty = {
  id?: string;
  name?: string | null;
  fullName?: string | null;
  phone?: string | null;
  phoneNumber?: string | null;
};

type RawChatRoomMessage = {
  id: string;
  senderId?: string | null;
  senderRole?: string;
  metadata?: Record<string, unknown> | null;
  type?: string;
  text?: string | null;
  fileName?: string | null;
  isTombstone?: boolean;
  createdAt?: string;
};

type RawConversationMessage = {
  id: string;
  senderRole?: string;
  type?: string;
  text?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt?: string;
  offer?: {
    id: string;
    amount: number;
    currency: string;
    status: string;
    senderRole: 'CUSTOMER' | 'TECHNICIAN';
    notes?: string | null;
    expiresAt?: string | null;
  } | null;
};

type RawNegotiation = {
  id: string;
  jobId: string;
  jobReference?: string;
  jobStatus?: string;
  workStatus?: JobWorkStatus;
  status?: string;
  currency?: string;
  offerCount?: number;
  startedAt?: string;
  lastMessageAt?: string;
  declineReason?: string | null;
  request?: {
    service?: string | null;
    description?: string;
  };
  customer?: RawParty | null;
  technician?: RawParty | null;
  messages?: RawConversationMessage[];
};

type RawChatRoom = {
  id: string;
  jobId?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  adminHasJoined?: boolean;
  job?: {
    id?: string;
    reference?: string | null;
    status?: string;
    cooperationStatus?: string | null;
    workStatus?: JobWorkStatus;
    description?: string | null;
    service?: string | null;
    customer?: RawParty | null;
    technician?: RawParty | null;
  } | null;
};

type RawChatMessagePage = {
  items: RawChatRoomMessage[];
  nextCursor: string | null;
};

type RawNegotiationPage = {
  data: RawNegotiation[];
  pagination?: {
    page?: number;
    limit?: number;
    totalPages?: number;
  };
};

function toQueryParams(
  query?: ConversationQuery,
): Record<string, QueryParamValue> | undefined {
  if (!query) return undefined;

  const params: Record<string, QueryParamValue> = {};
  for (const [key, value] of Object.entries(query as Record<string, unknown>)) {
    if (key === 'status' && typeof value === 'string') {
      if (value !== 'closed') params.status = value.toUpperCase();
    } else if (
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean'
    ) {
      params[key] = value;
    }
  }

  return Object.keys(params).length > 0 ? params : undefined;
}

function toParty(party?: RawParty | null, fallbackName = 'Unknown'): JobParty {
  return {
    id: party?.id ?? '',
    name: party?.name?.trim() || party?.fullName?.trim() || fallbackName,
    phone: party?.phone ?? party?.phoneNumber ?? '',
  };
}

function mapStatus(
  rawStatus?: string,
  jobCooperation?: string | null,
  jobStatus?: string,
): ConversationStatus {
  const normalized = (rawStatus ?? '').toLowerCase();
  if (
    normalized === 'closed' ||
    normalized === 'completed' ||
    jobStatus === 'COMPLETED'
  ) {
    return 'closed';
  }
  if (
    normalized === 'pending' ||
    normalized === 'negotiating' ||
    normalized === 'agreed' ||
    normalized === 'declined' ||
    normalized === 'expired'
  ) {
    return normalized;
  }

  const coop = (jobCooperation ?? '').toUpperCase();
  if (coop === 'AGREED' || coop === 'CONFIRMED') return 'agreed';
  if (coop === 'DECLINED' || coop === 'REJECTED') return 'declined';
  if (coop === 'EXPIRED') return 'expired';
  return 'negotiating';
}

function mapSender(role?: string): ChatMessage['sender'] {
  switch ((role ?? '').toUpperCase()) {
    case 'CUSTOMER':
      return 'customer';
    case 'TECHNICIAN':
      return 'technician';
    case 'ADMIN':
    case 'SUPPORT':
    case 'ACCOUNTANT':
      return 'admin';
    default:
      return 'system';
  }
}

function roomMessageText(message: RawChatRoomMessage): string {
  if (message.isTombstone) return 'This message was deleted.';
  if (message.text) return message.text;
  switch (message.type) {
    case 'IMAGE':
      return message.fileName
        ? `Image: ${message.fileName}`
        : 'Image attachment';
    case 'VIDEO':
      return message.fileName
        ? `Video: ${message.fileName}`
        : 'Video attachment';
    case 'VOICE_NOTE':
      return 'Voice note';
    case 'FILE':
      return message.fileName ? `File: ${message.fileName}` : 'File attachment';
    default:
      return 'Message';
  }
}

function mapRoomMessage(
  message: RawChatRoomMessage,
  customerName = 'Customer',
  technicianName = 'Technician',
): ChatMessage {
  const sender = mapSender(message.senderRole);
  return {
    id: `room-${message.id}`,
    sender,
    senderName:
      sender === 'customer'
        ? customerName
        : sender === 'technician'
          ? technicianName
          : sender === 'admin'
            ? 'Fundi Admin'
            : undefined,
    text: roomMessageText(message),
    at: message.createdAt ?? new Date(0).toISOString(),
  };
>>>>>>> Stashed changes
}

function negotiationMessageText(
  message: RawConversationMessage,
): string | null {
  switch (message.type) {
    case 'SERVICE_REQUEST':
      return null;
    case 'TECHNICIAN_RESPONSE': {
      const decision = message.metadata?.decision;
      return decision === 'ACCEPTED'
        ? 'Technician accepted the job request.'
        : decision === 'DECLINED'
          ? 'Technician declined the job request.'
          : 'Technician responded to the job request.';
    }
    case 'PRICE_OFFER': {
      if (!message.offer) return message.text ?? 'Price offer';
      const amount = `${message.offer.currency} ${message.offer.amount.toLocaleString('en-US')}`;
      const status =
        message.offer.status === 'PENDING'
          ? ' (pending)'
          : ` (${message.offer.status.toLowerCase()})`;
      const notes = message.offer.notes?.trim();
      return `Price offer: ${amount}${status}${notes ? ` — ${notes}` : ''}`;
    }
    default:
      return message.text?.trim() || null;
  }
}

function mapNegotiationMessage(
  message: RawConversationMessage,
  customerName: string,
  technicianName: string,
): ChatMessage | null {
  const text = negotiationMessageText(message);
  if (!text) return null;
  const sender = mapSender(message.senderRole);
  return {
    id: `negotiation-${message.id}`,
    sender,
    senderName:
      message.metadata?.adminActingForCustomer === true
        ? 'Admin (acting for customer)'
        : sender === 'customer'
          ? customerName
          : sender === 'technician'
            ? technicianName
            : undefined,
    text,
    at: message.createdAt ?? new Date(0).toISOString(),
    ...(message.offer
      ? {
          offer: {
            id: message.offer.id,
            amount: message.offer.amount,
            currency: message.offer.currency,
            status: message.offer.status,
            senderRole:
              message.offer.senderRole === 'TECHNICIAN'
                ? 'technician'
                : 'customer',
            notes: message.offer.notes,
            ...(message.offer.expiresAt !== undefined
              ? { expiresAt: message.offer.expiresAt }
              : {}),
          },
        }
      : {}),
  };
}

function normalizeConversation(
  negotiation: RawNegotiation,
  room?: RawChatRoom | null,
  roomMessages: RawChatRoomMessage[] = [],
): Conversation {
  const job = room?.job ?? undefined;
  const customer = toParty(negotiation.customer ?? job?.customer, 'Customer');
  const technician = toParty(
    negotiation.technician ?? job?.technician,
    'Technician',
  );
  const messages = [
    ...(negotiation.messages ?? []).flatMap((message) => {
      const mapped = mapNegotiationMessage(
        message,
        customer.name,
        technician.name,
      );
      return mapped ? [mapped] : [];
    }),
    ...roomMessages.map((message) =>
      mapRoomMessage(message, customer.name, technician.name),
    ),
  ].sort((first, second) => {
    const timeDifference = Date.parse(first.at) - Date.parse(second.at);
    return timeDifference || first.id.localeCompare(second.id);
  });

  return {
    id: negotiation.id,
    status: mapStatus(
      negotiation.status ?? room?.status,
      job?.cooperationStatus,
      negotiation.jobStatus ?? job?.status,
    ),
    service: negotiation.request?.service ?? job?.service ?? 'General service',
    problem: negotiation.request?.description ?? job?.description ?? '',
    customer,
    technician,
    jobId: negotiation.jobId,
    offerCount: negotiation.offerCount,
    workStatus: negotiation.workStatus ?? job?.workStatus,
    jobReference: negotiation.jobReference ?? job?.reference ?? undefined,
    declineReason: negotiation.declineReason ?? undefined,
    startedAt:
      negotiation.startedAt ?? room?.createdAt ?? new Date(0).toISOString(),
    lastMessageAt:
      negotiation.lastMessageAt ??
      room?.updatedAt ??
      room?.createdAt ??
      new Date(0).toISOString(),
    messages,
    ...(negotiation.currency !== undefined
      ? { currency: negotiation.currency }
      : {}),
    ...(negotiation.offerCount !== undefined
      ? { offerCount: negotiation.offerCount }
      : {}),
    chatRoomId: room?.id,
    adminHasJoined: room?.adminHasJoined,
  };
}

async function getRoomMessages(roomId: string): Promise<RawChatRoomMessage[]> {
  const messages: RawChatRoomMessage[] = [];
  let beforeMessageId: string | undefined;

  do {
    const page = await unwrap(
      api.get<RawChatMessagePage>(`/admin/chat/rooms/${roomId}/messages`, {
        query: { limit: 100, beforeMessageId },
      }),
    );
    messages.push(...page.items);
    beforeMessageId = page.nextCursor ?? undefined;
  } while (beforeMessageId);

  return messages;
}

export const chatsApi = {
<<<<<<< Updated upstream
  async list(query: ConversationQuery = {}, adminId?: string): Promise<Conversation[]> {
    if (!env.useMocks) return unwrap(api.get('/admin/conversations', { query: { ...query } }));
    await delay();
    return clone(
      mockDb.chats
        .filter((c) => matchesSearch(c, query.search) && (!query.status || c.status === query.status))
        .sort((a, b) => Date.parse(b.lastMessageAt) - Date.parse(a.lastMessageAt)),
    ).map((chat) => {
      const adminHasJoined = Boolean(adminId && mockDb.joinedChatsByAdmin[adminId]?.includes(chat.id));
      return { ...chat, messages: adminHasJoined ? chat.messages : [], adminHasJoined };
    });
  },

  async get(id: string, adminId?: string): Promise<Conversation> {
    if (!env.useMocks) return unwrap(api.get(`/admin/conversations/${id}`));
    await delay();
    const chat = mockDb.chats.find((c) => c.id === id);
    if (!chat) throw new MockNotFoundError('Conversation', id);
    const adminHasJoined = Boolean(adminId && mockDb.joinedChatsByAdmin[adminId]?.includes(id));
    return clone({
      ...chat,
      messages: adminHasJoined ? chat.messages : [],
      adminHasJoined,
    });
  },

  async sendMessage(id: string, text: string, adminId: string, senderName: string): Promise<ChatMessage> {
    if (!env.useMocks) return unwrap(api.post(`/admin/conversations/${id}/messages`, { text }));
    await delay();
    const chat = mockDb.chats.find((c) => c.id === id);
    if (!chat) throw new MockNotFoundError('Conversation', id);
    if (!mockDb.joinedChatsByAdmin[adminId]?.includes(id)) {
      throw new ApiError('Join this conversation before sending a message.', 409);
    }

    const message: ChatMessage = {
      id: `${chat.id}_admin_${Date.now()}`,
      sender: 'admin',
      senderName,
      text: text.trim(),
      at: new Date().toISOString(),
    };
    chat.messages.push(message);
    chat.lastMessageAt = message.at;
    return clone(message);
  },

  async join(id: string, adminId: string): Promise<void> {
    if (!env.useMocks) {
      await unwrap(api.post<null>(`/admin/conversations/${id}/join`));
      return;
    }
    await delay();
    const chat = mockDb.chats.find((c) => c.id === id);
    if (!chat) throw new MockNotFoundError('Conversation', id);

    const joinedChats = (mockDb.joinedChatsByAdmin[adminId] ??= []);
    if (!joinedChats.includes(id)) joinedChats.push(id);
=======
  async list(
    query?: ConversationQuery,
    _userId?: string,
  ): Promise<Conversation[]> {
    void _userId;
    const queryParams = toQueryParams(query);
    const firstPage = await unwrap<RawNegotiationPage>(
      api.get('/admin/conversations', { query: toQueryParams(query) }),
    );
    const totalPages = firstPage.pagination?.totalPages ?? 1;
    const pageSize = firstPage.pagination?.limit;
    const remainingPages = await Promise.all(
      Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) =>
        unwrap<RawNegotiationPage>(
          api.get('/admin/conversations', {
            query: {
              ...queryParams,
              page: index + 2,
              limit: pageSize,
            },
          }),
        ),
      ),
    );
    return [firstPage, ...remainingPages].flatMap((page) =>
      (page.data ?? []).map((negotiation) =>
        normalizeConversation(negotiation),
      ),
    );
  },

  async get(id: string, _userId?: string): Promise<Conversation> {
    void _userId;
    const negotiation = await unwrap(
      api.get<RawNegotiation>(`/admin/conversations/${id}`),
    );
    const room = await unwrap(
      api.get<RawChatRoom | null>(
        `/admin/chat/rooms/by-job/${negotiation.jobId}`,
      ),
    );
    const messages = room ? await getRoomMessages(room.id) : [];
    return normalizeConversation(negotiation, room, messages);
  },

  async getByJobId(jobId: string): Promise<Conversation | null> {
    const negotiation = await unwrap<RawNegotiation | null>(
      api.get(`/admin/conversations/by-job/${jobId}`),
    );
    if (!negotiation) return null;
    return normalizeConversation(negotiation);
  },

  async getById(id: string, _userId?: string): Promise<Conversation> {
    return chatsApi.get(id, _userId);
  },

  async join(id: string, _userId?: string): Promise<void> {
    void _userId;
    await unwrap(api.post(`/admin/chat/rooms/${id}/join`));
>>>>>>> Stashed changes
  },

  async leave(id: string, adminId: string): Promise<void> {
    if (!env.useMocks) {
      await unwrap(api.post<null>(`/admin/conversations/${id}/leave`));
      return;
    }
    await delay();
    const chat = mockDb.chats.find((c) => c.id === id);
    if (!chat) throw new MockNotFoundError('Conversation', id);

<<<<<<< Updated upstream
    mockDb.joinedChatsByAdmin[adminId] = (mockDb.joinedChatsByAdmin[adminId] ?? []).filter((chatId) => chatId !== id);
=======
  async sendMessage(
    id: string,
    text: string,
    _userId?: string,
    _userEmail?: string | null,
  ): Promise<ChatMessage> {
    void _userId;
    void _userEmail;
    const message = await unwrap(
      api.post<RawChatRoomMessage>(`/admin/chat/rooms/${id}/messages`, {
        text,
      }),
    );
    return mapRoomMessage(message);
  },

  async acceptPriceOffer(
    conversationId: string,
    offerId: string,
  ): Promise<void> {
    await unwrap(
      api.post(
        `/admin/conversations/${conversationId}/offers/${offerId}/accept`,
      ),
    );
  },

  async declinePriceOffer(
    conversationId: string,
    offerId: string,
    reason?: string,
  ): Promise<void> {
    await unwrap(
      api.post(
        `/admin/conversations/${conversationId}/offers/${offerId}/decline`,
        {
          ...(reason?.trim() ? { reason: reason.trim() } : {}),
        },
      ),
    );
  },

  async sendPriceOffer(
    conversationId: string,
    amount: number,
    notes?: string,
  ): Promise<void> {
    await unwrap(
      api.post(`/admin/conversations/${conversationId}/offers`, {
        amount,
        ...(notes?.trim() ? { notes: notes.trim() } : {}),
      }),
    );
>>>>>>> Stashed changes
  },
};
