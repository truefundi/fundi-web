import { DEFAULT_PAGE_SIZE } from '@/config/pagination';
import { mapBackendCustomer, type BackendUser } from '@/lib/api/adapters/customers';
import type { AdminStats, CustomerQuery, PaginatedResponse } from '@/types/api';
import type { AccountStatus, Customer } from '@/types/customer';
import { api, unwrap } from '../client';

const STATUS_TO_API: Record<AccountStatus, 'ACTIVE' | 'SUSPENDED' | 'INACTIVE'> = {
  active: 'ACTIVE',
  suspended: 'SUSPENDED',
  inactive: 'INACTIVE',
};

export interface CreateCustomerInput {
  name: string;
  phone: string;
  email?: string;
  status?: AccountStatus;
}

export interface UpdateCustomerInput {
  name?: string;
  phone?: string;
  email?: string;
  status?: AccountStatus;
}

export const customersApi = {
  async list(
    query: CustomerQuery = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<Customer>> {
    const response = await unwrap(
      api.get<{ data: BackendUser[]; pagination: { page: number; limit: number; total: number } }>('/users', {
        query: {
          role: 'CUSTOMER',
          search: query.search,
          status: query.status ? STATUS_TO_API[query.status] : undefined,
          page: query.page,
          limit: query.pageSize,
        },
        signal,
      }),
    );
    return {
      items: (response.data || []).map(mapBackendCustomer),
      total: response.pagination?.total ?? 0,
      page: response.pagination?.page ?? 1,
      pageSize: response.pagination?.limit ?? (query.pageSize || DEFAULT_PAGE_SIZE),
    };
  },

  async get(id: string, signal?: AbortSignal): Promise<Customer> {
    const data = await unwrap<BackendUser>(api.get(`/users/${id}`, { signal }));
    return mapBackendCustomer(data);
  },

  async create(input: CreateCustomerInput): Promise<Customer> {
    const payload = {
      fullName: input.name.trim(),
      phoneNumber: input.phone.trim(),
      email: input.email?.trim() ? input.email.trim() : undefined,
      role: 'CUSTOMER' as const,
      status: input.status ? STATUS_TO_API[input.status] : 'ACTIVE',
    };
    const data = await unwrap<BackendUser>(api.post('/users', payload));
    return mapBackendCustomer(data);
  },

  async update(id: string, input: UpdateCustomerInput): Promise<Customer> {
    const payload: Record<string, unknown> = {};
    if (input.name !== undefined) payload.fullName = input.name.trim();
    if (input.phone !== undefined) payload.phoneNumber = input.phone.trim();
    if (input.email !== undefined) payload.email = input.email.trim() || null;
    if (input.status !== undefined) payload.status = STATUS_TO_API[input.status];

    const data = await unwrap<BackendUser>(api.patch(`/users/${id}`, payload));
    return mapBackendCustomer(data);
  },

  async updateStatus(id: string, status: AccountStatus): Promise<Customer> {
    const apiStatus = STATUS_TO_API[status] ?? (status.toUpperCase() as 'ACTIVE' | 'SUSPENDED' | 'INACTIVE');
    const data = await unwrap<BackendUser>(api.patch(`/users/${id}/status`, { status: apiStatus }));
    return mapBackendCustomer(data);
  },

  async remove(id: string): Promise<void> {
    await unwrap(api.delete(`/users/${id}`));
  },

  async stats(signal?: AbortSignal): Promise<AdminStats> {
    return unwrap(api.get('/admin/stats', { signal }));
  },
};