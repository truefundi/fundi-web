'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Ban, Eye, Pencil, Plus, RotateCcw, Trash2, UserCheck, UserMinus, Users, UserX } from 'lucide-react';
import { AccountStatusBadge } from '@/components/accounts/AccountStatus';
import {
  ActionMenu,
  type ActionMenuItem,
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  StatCard,
  Table,
  TableSkeleton,
  Td,
  Th,
  Tr,
  useToast,
} from '@/components/ui';
<<<<<<< Updated upstream
import { useCustomers, useUpdateCustomerStatus } from '@/hooks/useCustomers';
=======
import { DEFAULT_PAGE_SIZE } from '@/config/pagination';
import {
  useAdminStats,
  useCreateCustomer,
  useCustomers,
  useDeleteCustomer,
  useUpdateCustomer,
  useUpdateCustomerStatus,
} from '@/hooks/useCustomers';
>>>>>>> Stashed changes
import { useDebouncedValue, useUrlFilters } from '@/hooks/useUrlFilters';
import { DEFAULT_PAGE_SIZE } from '@/lib/api/mock-utils';
import { cn, formatDate, formatPhone } from '@/lib/utils';
import {
  ACCOUNT_STATUSES,
  ACCOUNT_STATUS_LABEL,
  type AccountStatus,
  type Customer,
} from '@/types/customer';

const FILTER_KEYS = ['search', 'status'] as const;

interface CustomerFormState {
  name: string;
  phone: string;
  email: string;
  status: AccountStatus;
}

const EMPTY_FORM: CustomerFormState = {
  name: '',
  phone: '',
  email: '',
  status: 'active',
};

export function CustomersView() {
  const { values, page, setParams } = useUrlFilters(FILTER_KEYS);
  const [search, setSearch] = useState(values.search ?? '');
  const debouncedSearch = useDebouncedValue(search);
  const toast = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CustomerFormState>(EMPTY_FORM);
  const [createError, setCreateError] = useState<string | null>(null);

  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);

  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editForm, setEditForm] = useState<CustomerFormState>(EMPTY_FORM);
  const [editError, setEditError] = useState<string | null>(null);

  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    if (debouncedSearch !== (values.search ?? '')) setParams({ search: debouncedSearch });
  }, [debouncedSearch, values.search, setParams]);

  const status = values.status as AccountStatus | undefined;
  const { data, isLoading, isError, error, refetch, isFetching } = useCustomers({
    search: values.search,
    status,
    page,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const { data: adminStats, isLoading: isStatsLoading } = useAdminStats();

  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();
  const updateStatus = useUpdateCustomerStatus();
  const deleteCustomer = useDeleteCustomer();

<<<<<<< Updated upstream
=======
  const activePage = data?.page ?? page;
  const activePageSize = data?.pageSize ?? DEFAULT_PAGE_SIZE;

  const pageCounts = useMemo(() => {
    const items = data?.items ?? [];
    return {
      active: items.filter((c) => c.status === 'active').length,
      inactive: items.filter((c) => c.status === 'inactive').length,
    };
  }, [data?.items]);

  const handleSelectStatusCard = (nextStatus?: AccountStatus) => {
    if (!nextStatus || status === nextStatus) {
      setParams({ status: undefined, page: 1 });
      return;
    }
    setParams({ status: nextStatus, page: 1 });
  };

  const openCreateModal = () => {
    setCreateForm(EMPTY_FORM);
    setCreateError(null);
    setCreateOpen(true);
  };

  const openEditModal = (customer: Customer) => {
    setEditingCustomer(customer);
    setEditForm({
      name: customer.name,
      phone: customer.phone,
      email: customer.email ?? '',
      status: customer.status,
    });
    setEditError(null);
  };

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    if (!createForm.name.trim()) {
      setCreateError('Customer name is required.');
      return;
    }
    if (!createForm.phone.trim()) {
      setCreateError('Phone number is required.');
      return;
    }

    try {
      await createCustomer.mutateAsync({
        name: createForm.name,
        phone: createForm.phone,
        email: createForm.email,
        status: createForm.status,
      });
      toast(`${createForm.name.trim()} created`, 'success');
      setCreateOpen(false);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create customer.');
    }
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;
    setEditError(null);

    if (!editForm.name.trim()) {
      setEditError('Customer name is required.');
      return;
    }
    if (!editForm.phone.trim()) {
      setEditError('Phone number is required.');
      return;
    }

    try {
      await updateCustomer.mutateAsync({
        id: editingCustomer.id,
        input: {
          name: editForm.name,
          phone: editForm.phone,
          email: editForm.email,
          status: editForm.status,
        },
      });
      toast(`${editForm.name.trim()} updated`, 'success');
      setEditingCustomer(null);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Failed to update customer.');
    }
  };

  const handleToggleSuspend = async (customer: Customer) => {
    const suspending = customer.status === 'active';
    const nextStatus: AccountStatus = suspending ? 'suspended' : 'active';
    try {
      await updateStatus.mutateAsync({ id: customer.id, status: nextStatus });
      toast(
        suspending ? `${customer.name} suspended` : `${customer.name} reactivated`,
        'success',
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update customer status', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingCustomer) return;
    const target = deletingCustomer;
    try {
      await deleteCustomer.mutateAsync(target.id);
      toast(`${target.name} deleted`, 'success');
      setDeletingCustomer(null);
      if (viewingCustomer?.id === target.id) {
        setViewingCustomer(null);
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to delete customer', 'error');
    }
  };

  const getRowActions = (customer: Customer): ActionMenuItem[] => {
    const suspending = customer.status === 'active';
    return [
      {
        label: 'View profile',
        icon: Eye,
        onSelect: () => setViewingCustomer(customer),
      },
      {
        label: 'Edit',
        icon: Pencil,
        onSelect: () => openEditModal(customer),
      },
      {
        label: suspending ? 'Suspend' : 'Reactivate',
        icon: suspending ? Ban : RotateCcw,
        onSelect: () => void handleToggleSuspend(customer),
      },
      {
        label: 'Delete',
        icon: Trash2,
        danger: true,
        onSelect: () => setDeletingCustomer(customer),
      },
    ];
  };

>>>>>>> Stashed changes
  return (
    <>
      <PageHeader
        title="Customers"
        description="Manage customer accounts."
        actions={
          <Button type="button" onClick={openCreateModal} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden />
            Add customer
          </Button>
        }
      />

      <div className="mb-6 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 [&>*]:min-w-0">
        <button
          type="button"
          onClick={() => handleSelectStatusCard(undefined)}
          aria-pressed={!status}
          className={cn(
            'block w-full rounded-xl text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 [&>div]:h-full',
            !status && '[&>div]:border-brand-500 [&>div]:ring-2 [&>div]:ring-brand-500/20',
          )}
        >
          <StatCard
            label="Total customers"
            value={adminStats?.totalCustomers ?? data?.total ?? 0}
            icon={Users}
            loading={isStatsLoading && isLoading}
          />
        </button>
        <button
          type="button"
          onClick={() => handleSelectStatusCard('active')}
          aria-pressed={status === 'active'}
          className={cn(
            'block w-full rounded-xl text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 [&>div]:h-full',
            status === 'active' && '[&>div]:border-brand-500 [&>div]:ring-2 [&>div]:ring-brand-500/20',
          )}
        >
          <StatCard
            label="Active"
            value={pageCounts.active}
            icon={UserCheck}
            loading={isLoading}
          />
        </button>
        <button
          type="button"
          onClick={() => handleSelectStatusCard('suspended')}
          aria-pressed={status === 'suspended'}
          className={cn(
            'block w-full rounded-xl text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 [&>div]:h-full',
            status === 'suspended' && '[&>div]:border-brand-500 [&>div]:ring-2 [&>div]:ring-brand-500/20',
          )}
        >
          <StatCard
            label="Suspended accounts"
            value={adminStats?.suspendedAccounts ?? 0}
            icon={UserX}
            loading={isStatsLoading}
          />
        </button>
        <button
          type="button"
          onClick={() => handleSelectStatusCard('inactive')}
          aria-pressed={status === 'inactive'}
          className={cn(
            'block w-full rounded-xl text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 [&>div]:h-full',
            status === 'inactive' && '[&>div]:border-brand-500 [&>div]:ring-2 [&>div]:ring-brand-500/20',
          )}
        >
          <StatCard
            label="Inactive"
            value={pageCounts.inactive}
            icon={UserMinus}
            loading={isLoading}
          />
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by name, phone or email"
          className="w-full sm:max-w-md"
        />
      </div>

      <Card className={cn('overflow-hidden', isFetching && !isLoading && 'opacity-70 transition-opacity')}>
        {isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !isLoading && data?.items.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No customers found"
            description={values.search || status ? 'Try a different search query or filter.' : 'No customers yet.'}
            action={
              <Button type="button" onClick={openCreateModal}>
                <Plus className="h-4 w-4" aria-hidden />
                Add customer
              </Button>
            }
          />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th>Customer</Th>
                  <Th>Contact</Th>
                  <Th>Jobs requested</Th>
                  <Th>Status</Th>
                  <Th>Joined</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {isLoading || !data ? (
                  <TableSkeleton columns={6} />
                ) : (
                  data.items.map((customer) => (
                    <Tr key={customer.id}>
                      <Td>
                        <div className="flex items-center gap-3">
                          <Avatar name={customer.name} />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">{customer.name}</p>
                            <p className="truncate text-xs text-slate-500">{customer.email ?? 'No email'}</p>
                          </div>
<<<<<<< Updated upstream
                        </div>
                      </Td>
                      <Td>
                        <p className="whitespace-nowrap text-slate-900">{formatPhone(customer.phone)}</p>
                        <p className="whitespace-nowrap text-xs text-slate-500">{customer.location}</p>
                      </Td>
                      <Td className="text-slate-600">{customer.jobsRequested}</Td>
                      <Td>
                        <AccountStatusBadge status={customer.status} />
                      </Td>
                      <Td className="whitespace-nowrap text-slate-600">{formatDate(customer.createdAt)}</Td>
                      <Td className="text-right">
                        <AccountStatusAction
                          name={customer.name}
                          status={customer.status}
                          loading={updateStatus.isPending}
                          onChange={(next) => updateStatus.mutateAsync({ id: customer.id, status: next })}
                        />
                      </Td>
                    </Tr>
                  ))
=======
                        </Td>
                        <Td>
                          <p className="whitespace-nowrap text-slate-900">{formatPhone(customer.phone)}</p>
                          <p className="whitespace-nowrap text-xs text-slate-500">{customer.location}</p>
                        </Td>
                        <Td className="text-slate-600">{customer.jobsRequested}</Td>
                        <Td>
                          <AccountStatusBadge status={customer.status} />
                        </Td>
                        <Td className="whitespace-nowrap text-slate-600">{formatDate(customer.createdAt)}</Td>
                        <Td className="text-right">
                          <ActionMenu
                            label="Manage"
                            ariaLabel={`Manage ${customer.name}`}
                            items={getRowActions(customer)}
                          />
                        </Td>
                      </Tr>
                    );
                  })
>>>>>>> Stashed changes
                )}
              </tbody>
            </Table>
            {data && (
              <Pagination
                page={data.page}
                pageSize={data.pageSize}
                total={data.total}
                onPageChange={(p) => setParams({ page: p })}
              />
            )}
          </>
        )}
      </Card>

      {/* Create Customer Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add customer"
        description="Create a new customer account."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Field label="Full name" htmlFor="create-customer-name">
            <Input
              id="create-customer-name"
              value={createForm.name}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Aline Mukamana"
              required
            />
          </Field>
          <Field label="Phone number" htmlFor="create-customer-phone">
            <Input
              id="create-customer-phone"
              value={createForm.phone}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="+250 788 000 000"
              required
            />
          </Field>
          <Field label="Email" htmlFor="create-customer-email">
            <Input
              id="create-customer-email"
              type="email"
              value={createForm.email}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="customer@example.com"
            />
          </Field>
          <Field label="Status" htmlFor="create-customer-status">
            <Select
              id="create-customer-status"
              value={createForm.status}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, status: e.target.value as AccountStatus }))
              }
            >
              {ACCOUNT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ACCOUNT_STATUS_LABEL[s]}
                </option>
              ))}
            </Select>
          </Field>

          {createError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {createError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createCustomer.isPending}>
              Create customer
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Customer Modal */}
      <Modal
        open={Boolean(viewingCustomer)}
        onClose={() => setViewingCustomer(null)}
        title="Customer profile"
        description={viewingCustomer?.id}
      >
        {viewingCustomer && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar name={viewingCustomer.name} />
              <div>
                <p className="font-semibold text-slate-900">{viewingCustomer.name}</p>
                <p className="text-xs text-slate-500">{viewingCustomer.email ?? 'No email'}</p>
              </div>
              <div className="ml-auto">
                <AccountStatusBadge status={viewingCustomer.status} />
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Phone</dt>
                <dd className="font-medium text-slate-900">{formatPhone(viewingCustomer.phone)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Location</dt>
                <dd className="font-medium text-slate-900">{viewingCustomer.location}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Jobs requested</dt>
                <dd className="font-medium text-slate-900">{viewingCustomer.jobsRequested}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Joined</dt>
                <dd className="font-medium text-slate-900">{formatDate(viewingCustomer.createdAt)}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">Last updated</dt>
                <dd className="font-medium text-slate-900">{formatDate(viewingCustomer.lastActiveAt)}</dd>
              </div>
            </dl>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  const target = viewingCustomer;
                  setViewingCustomer(null);
                  openEditModal(target);
                }}
              >
                Edit
              </Button>
              <Button type="button" onClick={() => setViewingCustomer(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Customer Modal */}
      <Modal
        open={Boolean(editingCustomer)}
        onClose={() => setEditingCustomer(null)}
        title="Edit customer"
        description={editingCustomer?.name}
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <Field label="Full name" htmlFor="edit-customer-name">
            <Input
              id="edit-customer-name"
              value={editForm.name}
              onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
          </Field>
          <Field label="Phone number" htmlFor="edit-customer-phone">
            <Input
              id="edit-customer-phone"
              value={editForm.phone}
              onChange={(e) => setEditForm((prev) => ({ ...prev, phone: e.target.value }))}
              required
            />
          </Field>
          <Field label="Email" htmlFor="edit-customer-email">
            <Input
              id="edit-customer-email"
              type="email"
              value={editForm.email}
              onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
            />
          </Field>
          <Field label="Status" htmlFor="edit-customer-status">
            <Select
              id="edit-customer-status"
              value={editForm.status}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, status: e.target.value as AccountStatus }))
              }
            >
              {ACCOUNT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ACCOUNT_STATUS_LABEL[s]}
                </option>
              ))}
            </Select>
          </Field>

          {editError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {editError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditingCustomer(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={updateCustomer.isPending}>
              Save changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Customer Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingCustomer)}
        onClose={() => setDeletingCustomer(null)}
        onConfirm={handleDeleteConfirm}
        destructive
        loading={deleteCustomer.isPending}
        title={deletingCustomer ? `Delete ${deletingCustomer.name}?` : 'Delete customer?'}
        description="This will permanently remove the customer account. To preserve history, consider suspending the account instead."
        confirmLabel="Delete customer"
      />
    </>
  );
}
