import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { JobsView } from './JobsView';

export const metadata: Metadata = { title: 'Jobs' };

export default function JobsPage() {
  return (
    <Suspense>
      <RoleGuard requiredPermission="jobs.view">
        <JobsView />
      </RoleGuard>
    </Suspense>
  );
}
