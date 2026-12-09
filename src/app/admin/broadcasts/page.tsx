import type { Metadata } from 'next';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { BroadcastsView } from './BroadcastsView';

export const metadata: Metadata = { title: 'Broadcasts' };

export default function BroadcastsPage() {
  return (
    <RoleGuard requiredPermission="broadcasts.view">
      <BroadcastsView />
    </RoleGuard>
  );
}
