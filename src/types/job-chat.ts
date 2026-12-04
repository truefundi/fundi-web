export type JobChatRole = 'CUSTOMER' | 'TECHNICIAN' | 'ADMIN' | 'SYSTEM';
export type JobChatMessageType = 'TEXT' | 'SYSTEM' | 'IMAGE' | 'VIDEO' | 'VOICE_NOTE' | 'FILE';
export type JobChatRoomStatus = 'ACTIVE' | 'DISABLED' | 'COMPLETED';

export interface JobChatRoom {
  id: string;
  jobId: string;
  status: JobChatRoomStatus;
  disabledAt: string | null;
  disabledReason: string | null;
  createdAt: string;
  updatedAt: string;
  job: {
    id: string;
    status: string;
    workStatus: string;
    workStatusReason: string | null;
    completionConfirmationDueAt: string | null;
    cooperationStatus: string;
    description: string;
    service: string | null;
    customer: { id: string; fullName: string };
    technician: { id: string; fullName: string } | null;
  };
  members: {
    userId: string;
    role: 'CUSTOMER' | 'TECHNICIAN';
    blockedAt: string | null;
    blockReason?: string | null;
  }[];
}

export interface JobChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderRole: JobChatRole;
  type: JobChatMessageType;
  text: string | null;
  fileName: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  durationSeconds: number | null;
  downloadUrl: string | null;
  isTombstone: boolean;
  isBlocked: boolean;
  blockReason: string | null;
  createdAt: string;
}

export interface JobChatMessagePage {
  items: JobChatMessage[];
  nextCursor: string | null;
}
