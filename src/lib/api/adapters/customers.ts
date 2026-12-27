import type { AccountStatus, Customer } from '@/types/customer';

export type BackendUser = {
  id: string;
  email?: string | null;
  phoneNumber: string;
  fullName: string;
  role: 'CUSTOMER' | 'TECHNICIAN' | 'ADMIN';
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt: string | Date;
  updatedAt: string | Date;
};

const STATUS_MAP: Record<BackendUser['status'], AccountStatus> = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
};

function resolveEmail(user: BackendUser): string | undefined {
  const raw = user as BackendUser & {
    emailAddress?: string | null;
    userEmail?: string | null;
    contactEmail?: string | null;
    user?: { email?: string | null } | null;
  };
  const candidate =
    raw.email ?? raw.emailAddress ?? raw.userEmail ?? raw.contactEmail ?? raw.user?.email ?? '';
  const trimmed = typeof candidate === 'string' ? candidate.trim() : '';
  return trimmed || undefined;
}

export function mapBackendCustomer(user: BackendUser): Customer {
  return {
    id: user.id,
    name: user.fullName,
    phone: user.phoneNumber,
    email: resolveEmail(user),
    status: STATUS_MAP[user.status],
    location: '',
    createdAt: new Date(user.createdAt).toISOString(),
    lastActiveAt: new Date(user.updatedAt).toISOString(),
    jobsRequested: 0,
  };
}
