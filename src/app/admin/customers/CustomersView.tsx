'use client';

import { useRef, useEffect, useState } from 'react';
import { Ban, CheckCircle2, Pencil, Plus, Trash2, UserCheck, UserMinus, Users } from 'lucide-react';
import { AccountStatusBadge } from '@/components/accounts/AccountStatus';
import {
  ActionMenu,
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
import { DEFAULT_PAGE_SIZE } from '@/config/pagination';
import {
  useCreateCustomer,
  useCustomers,
  useDeleteCustomer,
  useUpdateCustomer,
  useUpdateCustomerStatus,
} from '@/hooks/useCustomers';
import { useDebouncedValue, useUrlFilters } from '@/hooks/useUrlFilters';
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

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function CustomersView() {
  const toast = useToast();
  const { values, page, setParams } = useUrlFilters(FILTER_KEYS);
  const [search, setSearch] = useState(values.search ?? '');
  const debouncedSearch = useDebouncedValue(search);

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

  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();
  const updateStatus = useUpdateCustomerStatus();
  const deleteCustomer = useDeleteCustomer();

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CustomerFormState>(EMPTY_FORM);
  const [createError, setCreateError] = useState<string | null>(null);

  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editForm, setEditForm] = useState<CustomerFormState>(EMPTY_FORM);
  const [editError, setEditError] = useState<string | null>(null);

  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);

  const activePage = data?.page ?? page;
  const activePageSize = data?.pageSize ?? DEFAULT_PAGE_SIZE;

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

  const handleCreateSubmit = async (e: React.FormEvent) => {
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
        name: createForm.name.trim(),
        phone: createForm.phone.trim(),
        email: createForm.email.trim() || undefined,
        status: createForm.status,
      });
      toast(`Customer created: ${createForm.name.trim()} has been added.`, 'success');
      setCreateOpen(false);
    } catch (err) {
      setCreateError(getErrorMessage(err, 'Failed to create customer.'));
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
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
          name: editForm.name.trim(),
          phone: editForm.phone.trim(),
          email: editForm.email.trim(),
          status: editForm.status,
        },
      });
      toast(`Customer updated: ${editForm.name.trim()} has been updated.`, 'success');
      setEditingCustomer(null);
    } catch (err) {
      setEditError(getErrorMessage(err, 'Failed to update customer.'));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingCustomer) return;
    const target = deletingCustomer;
    try {
      await deleteCustomer.mutateAsync(target.id);
      toast(`Customer deleted: ${target.name} has been removed.`, 'success');
      setDeletingCustomer(null);
    } catch (err) {
      toast(getErrorMessage(err, 'Could not delete customer.'), 'error');
    }
  };

  const totalCustomersRef = useRef<number>(0);
  if (!status && !values.search && typeof data?.total === 'number') {
    totalCustomersRef.current = data.total;
  }
  const totalCount =
    !status && !values.search
      ? (data?.total ?? 0)
      : Math.max(totalCustomersRef.current, data?.total ?? 0);
  const pageItems = data?.items ?? [];
  const activeCount = pageItems.filter((c) => c.status === 'active').length;
  const suspendedCount = pageItems.filter((c) => c.status === 'suspended').length;
  const inactiveCount = pageItems.filter((c) => c.status === 'inactive').length;

  return (
    <>
      <PageHeader
        title="Customers"
        description="Manage customer accounts."
        actions={
          <Button type="button" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Add customer
          </Button>
        }
      />

      <div className="mb-5 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {(
          [
            {
              key: 'all' as const,
              label: 'Total customers',
              value: isLoading ? '—' : totalCount,
              icon: Users,
              active: !status,
              onSelect: () => {
                setParams({ status: undefined });
              },
            },
            {
              key: 'active' as const,
              label: 'Active',
              value: isLoading ? '—' : activeCount,
              icon: UserCheck,
              active: status === 'active',
              onSelect: () => {
                setParams({ status: status === 'active' ? undefined : 'active' });
              },
            },
            {
              key: 'suspended' as const,
              label: 'Suspended',
              value: isLoading ? '—' : suspendedCount,
              icon: Ban,
              active: status === 'suspended',
              onSelect: () => {
                setParams({ status: status === 'suspended' ? undefined : 'suspended' });
              },
            },
            {
              key: 'inactive' as const,
              label: 'Inactive',
              value: isLoading ? '—' : inactiveCount,
              icon: UserMinus,
              active: status === 'inactive',
              onSelect: () => {
                setParams({ status: status === 'inactive' ? undefined : 'inactive' });
              },
            },
          ]
        ).map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={card.onSelect}
            aria-pressed={card.active}
            className={`group block min-w-0 cursor-pointer rounded-xl text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${
              card.active ? 'ring-2 ring-brand-500 ring-offset-1' : 'hover:opacity-95'
            }`}
          >
            <StatCard label={card.label} value={card.value} icon={card.icon} />
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by name, phone or email"
          className="lg:w-96"
        />
</div>

      <Card className={cn('overflow-hidden', isFetching && !isLoading && 'opacity-70 transition-opacity')}>
        {isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !isLoading && data?.items.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No customers found"
            description={values.search || status ? 'Try a different search or clear the filters.' : 'No customers yet.'}
            action={
              !values.search && !status ? (
                <Button type="button" onClick={openCreateModal}>
                  <Plus className="h-4 w-4" />
                  Add customer
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <Table stickyFirstColumn>
              <thead>
                <tr>
                  <Th className="w-12">#</Th>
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
                  <TableSkeleton columns={7} />
                ) : (
                  data.items.map((customer, index) => {
                    const rowNumber = (activePage - 1) * activePageSize + index + 1;

                    return (
                      <Tr key={customer.id}>
                        <Td className="whitespace-nowrap text-xs font-medium text-slate-400">
                          {rowNumber}
                        </Td>
                        <Td>
                          <div className="flex items-center gap-3">
                            <Avatar name={customer.name} />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900">{customer.name}</p>
                              <p className="truncate text-xs text-slate-500">{customer.email?.trim() || 'No email'}</p>
                            </div>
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
                          <ActionMenu
                            label="Manage"
                            items={[
                              {
                                label: 'Edit',
                                icon: Pencil,
                                onSelect: () => openEditModal(customer),
                              },
                              customer.status === 'active'
                                ? {
                                    label: 'Suspend',
                                    icon: Ban,
                                    onSelect: () =>
                                      updateStatus.mutateAsync({ id: customer.id, status: 'suspended' }),
                                  }
                                : {
                                    label: 'Activate',
                                    icon: CheckCircle2,
                                    onSelect: () =>
                                      updateStatus.mutateAsync({ id: customer.id, status: 'active' }),
                                  },
                              {
                                label: 'Delete',
                                icon: Trash2,
                                danger: true,
                                onSelect: () => setDeletingCustomer(customer),
                              },
                            ]}
                          />
                        </Td>
                      </Tr>
                    );
                  })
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

      <Modal
        open={createOpen}
        onClose={() => !createCustomer.isPending && setCreateOpen(false)}
        title="Add customer"
        description="Create a new customer account."
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCreateOpen(false)}
              disabled={createCustomer.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" form="create-customer-form" loading={createCustomer.isPending}>
              Create customer
            </Button>
          </>
        }
      >
        <form id="create-customer-form" onSubmit={handleCreateSubmit} className="space-y-4">
          {createError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{createError}</p>
          )}
          <Field htmlFor="create-customer-name" label="Full name">
            <Input
              value={createForm.name}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, name: e.target.value }))}
              id="create-customer-name" placeholder="e.g. Uwimana Claire"
              required
            />
          </Field>
          <Field htmlFor="create-customer-phone" label="Phone number">
            <Input
              value={createForm.phone}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, phone: e.target.value }))}
              id="create-customer-phone" placeholder="e.g. +250788000000"
              required
            />
          </Field>
          <Field htmlFor="create-customer-email" label="Email">
            <Input
              id="create-customer-email" type="email"
              value={createForm.email}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="claire@example.com"
            />
          </Field>
          <Field htmlFor="create-customer-status" label="Status">
            <Select id="create-customer-status"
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
        </form>
      </Modal>

      <Modal
        open={Boolean(editingCustomer)}
        onClose={() => !updateCustomer.isPending && setEditingCustomer(null)}
        title="Edit customer"
        description={editingCustomer ? `Update details for ${editingCustomer.name}.` : undefined}
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditingCustomer(null)}
              disabled={updateCustomer.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" form="edit-customer-form" loading={updateCustomer.isPending}>
              Save changes
            </Button>
          </>
        }
      >
        <form id="edit-customer-form" onSubmit={handleEditSubmit} className="space-y-4">
          {editError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{editError}</p>
          )}
          <Field htmlFor="create-customer-name" label="Full name">
            <Input id="edit-customer-name"
              value={editForm.name}
              onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
          </Field>
          <Field htmlFor="create-customer-phone" label="Phone number">
            <Input id="edit-customer-phone"
              value={editForm.phone}
              onChange={(e) => setEditForm((prev) => ({ ...prev, phone: e.target.value }))}
              required
            />
          </Field>
          <Field htmlFor="edit-customer-email" label="Email">
            <Input
              id="edit-customer-email" type="email"
              value={editForm.email}
              onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="Optional"
            />
          </Field>
          <Field htmlFor="edit-customer-status" label="Status">
            <Select id="edit-customer-status"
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
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingCustomer)}
        onClose={() => !deleteCustomer.isPending && setDeletingCustomer(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete customer"
        description={
          deletingCustomer
            ? `Are you sure you want to delete ${deletingCustomer.name}? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        loading={deleteCustomer.isPending}
      />
    </>
  );
}










