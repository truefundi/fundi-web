import type { Metadata } from 'next';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { JobChatsView } from './JobChatsView';

export const metadata: Metadata = { title: 'Live job chats' };

export default function JobChatsPage() {
  return (
    <RoleGuard requiredPermission="conversations.view">
      <JobChatsView />
    </RoleGuard>
  );
}
