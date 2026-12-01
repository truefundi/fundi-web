<<<<<<< Updated upstream
import { env } from '@/config/env';
import { clone, delay, mockDb, MockNotFoundError } from '@/mocks/mock-db';
=======
﻿import { DEFAULT_PAGE_SIZE } from '@/config/pagination';
import { mapBackendCustomer, type BackendUser } from '@/lib/api/adapters/customers';
>>>>>>> Stashed changes
import type { AdminStats, CustomerQuery, PaginatedResponse } from '@/types/api';
import type { AccountStatus, Customer } from '@/types/customer';
import { api, unwrap } from '../client';
import { queryAccounts } from '../mock-utils';

function findMock(id: string): Customer {
  const customer = mockDb.customers.find((c) => c.id === id);
  if (!customer) throw new MockNotFoundError('Customer', id);
  return customer;
}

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
  async list(query: CustomerQuery = {}): Promise<PaginatedResponse<Customer>> {
    if (!env.useMocks) return unwrap(api.get('/admin/customers', { query: { ...query } }));
    await delay();
    return clone(queryAccounts(mockDb.customers, query));
  },

  async get(id: string): Promise<Customer> {
    if (!env.useMocks) return unwrap(api.get(`/admin/customers/${id}`));
    await delay();
    return clone(findMock(id));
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
    if (!env.useMocks) return unwrap(api.patch(`/admin/customers/${id}/status`, { status }));
    await delay();
    const customer = findMock(id);
    customer.status = status;
    return clone(customer);
  },

  async remove(id: string): Promise<void> {
    await unwrap(api.delete(`/users/${id}`));
  },

  async stats(): Promise<AdminStats> {
    if (!env.useMocks) return unwrap(api.get('/admin/stats'));
    await delay();
    const accounts = [...mockDb.customers, ...mockDb.technicians];
    return {
      totalUsers: accounts.length,
      totalCustomers: mockDb.customers.length,
      totalTechnicians: mockDb.technicians.length,
      pendingVerifications: mockDb.technicians.filter((t) => t.verification.status === 'pending').length,
      suspendedAccounts: accounts.filter((a) => a.status === 'suspended').length,
    };
  },
};
