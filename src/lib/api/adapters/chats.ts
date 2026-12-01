import type { ChatMessage, Conversation, ConversationStatus } from '@/types/chat';

export interface BackendChatEvent {
  id: string;
  senderRole?: string | null;
  type?: string | null;
  text?: string | null;
  amount?: number | null;
  currency?: string | null;
  status?: string | null;
  createdAt: string;
}

export interface BackendConversation {
  id: string;
  jobId: string;
  status: string;
  request?: { service: string | null; description: string } | null;
  job?: {
    id?: string;
    status?: string | null;
    cooperationStatus?: string | null;
    description?: string | null;
    service?: string | null;
  } | null;
  customer: { id: string; fullName: string; phoneNumber: string };
  technician: { id: string; fullName: string; phoneNumber: string } | null;
  declineReason?: string | null;
  startedAt: string;
  lastMessageAt: string;
  messages?: BackendChatEvent[] | null;
  offers?: BackendChatEvent[] | null;
  events?: BackendChatEvent[] | null;
}

function formatEventText(item: BackendChatEvent): string {
  if (item.text && item.text.trim()) return item.text.trim();
  const currency = item.currency || 'RWF';
  if (typeof item.amount === 'number') {
    const statusLabel = item.status ? ` (${item.status.toLowerCase()})` : '';
    return `Price offer: ${currency} ${item.amount.toLocaleString()}${statusLabel}`;
  }
  if (item.status) {
    return `Status update: ${item.status.replace(/_/g, ' ').toLowerCase()}`;
  }
  if (item.type) {
    return item.type.replace(/_/g, ' ').toLowerCase();
  }
  return 'Activity update';
}

export function mapBackendConversation(conv: BackendConversation): Conversation {
  const rawItems: BackendChatEvent[] = [
    ...(conv.messages ?? []),
    ...(conv.offers ?? []),
    ...(conv.events ?? []),
  ].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const messages: ChatMessage[] = rawItems.map((message) => ({
    id: message.id,
    sender:
      message.senderRole === 'TECHNICIAN'
        ? 'technician'
        : message.senderRole === 'CUSTOMER'
          ? 'customer'
          : message.senderRole === 'ADMIN'
            ? 'admin'
            : 'system',
    text: formatEventText(message),
    at: message.createdAt,
  }));

  if (messages.length === 0 && conv.job?.status) {
    messages.push({
      id: `${conv.id}-job-status`,
      sender: 'system',
      text: `Job status: ${conv.job.status.replace(/_/g, ' ').toLowerCase()}`,
      at: conv.lastMessageAt || conv.startedAt,
    });
  }

  return {
    id: conv.id,
    status:
      (
        {
          PENDING: 'pending',
          NEGOTIATING: 'negotiating',
          AGREED: 'agreed',
          DECLINED: 'declined',
          EXPIRED: 'expired',
          CLOSED: 'closed',
          COMPLETED: 'closed',
          DONE: 'closed',
        } satisfies Record<string, ConversationStatus>
      )[
        conv.status.toUpperCase() as
          | 'PENDING'
          | 'NEGOTIATING'
          | 'AGREED'
          | 'DECLINED'
          | 'EXPIRED'
          | 'CLOSED'
          | 'COMPLETED'
          | 'DONE'
      ] ?? 'pending',
    service: conv.request?.service || conv.job?.service || 'General Service',
    problem: conv.request?.description ?? conv.job?.description ?? '',
    customer: {
      id: conv.customer.id,
      name: conv.customer.fullName,
      phone: conv.customer.phoneNumber,
    },
    technician: {
      id: conv.technician?.id ?? '',
      name: conv.technician?.fullName ?? 'Unassigned',
      phone: conv.technician?.phoneNumber ?? '',
    },
    jobId: conv.jobId,
    jobReference: conv.jobId.slice(0, 8).toUpperCase(),
    declineReason: conv.declineReason ?? undefined,
    startedAt: conv.startedAt,
    lastMessageAt: conv.lastMessageAt,
    messages,
    adminHasJoined: true,
  };
}