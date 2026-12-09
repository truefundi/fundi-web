import type { Metadata } from 'next';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { DisputesView } from './DisputesView';

export const metadata: Metadata = { title: 'Disputes' };

export default function DisputesPage() {
  return (
    <RoleGuard requiredPermission="disputes.view">
      <DisputesView />
    </RoleGuard>
  );
}
