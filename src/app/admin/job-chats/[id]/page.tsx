import { notFound } from 'next/navigation';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { JobChatDetailView } from './JobChatDetailView';

export default async function JobChatDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!id) notFound();
  return (
    <RoleGuard requiredPermission="conversations.view">
      <JobChatDetailView id={id} />
    </RoleGuard>
  );
}