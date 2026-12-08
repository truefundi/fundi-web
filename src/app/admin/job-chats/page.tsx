import type { Metadata } from 'next';
import { JobChatsView } from './JobChatsView';

export const metadata: Metadata = { title: 'Live job chats' };

export default function JobChatsPage() {
  return <JobChatsView />;
}
