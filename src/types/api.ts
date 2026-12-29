import type { ServiceCategory } from '@/config/services';
import type { AccountStatus } from './customer';
import type { VerificationStatus } from './technician';
import type { JobGroup, JobStatus, Urgency } from './job';
import type { UserRole } from './user';

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  details?: Record<string, unknown>;
  /** HTTP status, or 0 when the request never reached the server. */
  statusCode: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages?: number;
}

/** Server-side admin list envelope; adapted to the existing table props. */
export interface AdminPage<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export type SortOrder = 'newest' | 'oldest' | 'name';

export interface ListQuery {
  search?: string;
  status?: AccountStatus;
  page?: number;
  pageSize?: number;
  sort?: SortOrder;
}

export type CustomerQuery = ListQuery;

export interface TechnicianQuery extends ListQuery {
  trade?: ServiceCategory;
  verification?: VerificationStatus;
  available?: boolean;
}

export interface JobQuery {
  search?: string;
  group?: JobGroup;
  serviceCategoryId?: string;
  agentId?: string;
  priority?: Urgency;
  status?: JobStatus;
  customerId?: string;
  technicianId?: string;
  requestType?: 'NORMAL' | 'SOS';
  sortBy?: 'createdAt' | 'updatedAt' | 'priority' | 'offeredAmount';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

/** Job counts per status and per list group, for tabs and the dashboard. */
export interface JobStats {
  active: number;
  completed: number;
  openDisputes: number;
}

export interface UserQuery extends ListQuery {
  role?: UserRole;
  roles?: UserRole[];
}

export interface AdminStats {
  /** Customers and technicians together. */
  totalUsers: number;
  totalCustomers: number;
  totalTechnicians: number;
  pendingVerifications: number;
  suspendedAccounts: number;
}

/**
 * Job counts for the dashboard. `null` means the jobs API cannot provide that
 * figure yet, so the dashboard shows a placeholder instead of a wrong number.
 */
export interface JobSummary {
  active: number | null;
  completed: number | null;
  openDisputes: number | null;
}

export interface JobPipelineStage {
  key: string;
  label: string;
  count: number | null;
  tracked: boolean;
  description: string;
}

export interface JobPipeline {
  stages: JobPipelineStage[];
  generatedAt: string;
}

export type ServiceState = 'up' | 'down' | 'degraded';

export interface HealthStatus {
  status: string;
  timestamp: string;
  services: {
    api: ServiceState;
    database: ServiceState;
    redis: ServiceState;
  };
}
