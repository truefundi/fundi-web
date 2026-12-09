import type { Metadata } from 'next';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { RatingsView } from './RatingsView';

export const metadata: Metadata = { title: 'Customer Ratings' };

export default function RatingsPage() {
  return (
    <RoleGuard requiredPermission="ratings.view">
      <RatingsView />
    </RoleGuard>
  );
}
