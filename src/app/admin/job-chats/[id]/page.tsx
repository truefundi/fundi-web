import type { Metadata } from 'next';
import { JobChatDetailView } from './JobChatDetailView';

export const metadata: Metadata = { title: 'Live job chat' };

export default async function JobChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <JobChatDetailView id={id} />;
}
