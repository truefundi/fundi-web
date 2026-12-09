import type { JobParty, JobWorkStatus } from './job';

/**
- Customers choose a technician in the mobile app and chat to agree on the visit.
- Admins can join a conversation to message both parties, then leave without
- affecting the customer-technician conversation.
- Conversations close once the job is completed between customer and technician.
 */
export type ConversationStatus =
  'pending' | 'negotiating' | 'agreed' | 'declined' | 'expired' | 'closed';

export const CONVERSATION_STATUSES: ConversationStatus[] = [
  'pending',
  'negotiating',
  'agreed',
  'declined',
  'expired',
  'closed',
];

export const CONVERSATION_STATUS_LABEL: Record<ConversationStatus, string> = {
  pending: 'Awaiting technician',
  expired: 'Expired',
  negotiating: 'Negotiating',
  agreed: 'Agreed',
  declined: 'Declined',
  closed: 'Closed (Job done)',
};

export interface ChatMessage {
  id: string;
  /** `system` messages record outcomes, such as "Agreed. Job FD-1045 was created". */
  sender: 'customer' | 'technician' | 'admin' | 'system';
  senderName?: string;
  text: string;
  at: string;
  offer?: ChatOffer;
}

export interface Conversation {
  id: string;
  status: ConversationStatus;
  service: string;
  problem: string;
  customer: JobParty;
  technician: JobParty;
  /** Set when the customer and technician agreed and a job was created. */
  jobId?: string;
  currency?: string;
  offerCount?: number;
  workStatus?: JobWorkStatus;
  jobReference?: string;
  /** Set when the customer declined this technician. */
  declineReason?: string;
  /** The conversation the customer started with another technician after declining. */
  nextConversationId?: string;
  startedAt: string;
  lastMessageAt: string;
  messages: ChatMessage[];
  /** Whether the authenticated admin explicitly joined this conversation. */
  adminHasJoined?: boolean;
  /** The chat-room ID used for ordinary participant messages, separate from negotiation ID. */
  chatRoomId?: string;
}

export interface ConversationQuery {
  search?: string;
  status?: ConversationStatus;
}

export interface ChatOffer {
  id: string;
  amount: number;
  currency: string;
  status: string;
  senderRole: 'customer' | 'technician';
  notes?: string | null;
  expiresAt?: string | null;
}
