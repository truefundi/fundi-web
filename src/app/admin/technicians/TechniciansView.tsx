'use client';

import { useRef, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, UserMinus, UserCheck, Ban, CircleCheck, Eye, FileX, HardHat, Pencil, Plus, Star, Trash2, Clock, BadgeCheck } from 'lucide-react';
import { AccountStatusBadge } from '@/components/accounts/AccountStatus';
import { EditTechnicianDrawer } from '@/components/technicians/EditTechnicianDrawer';
import { VerificationBadge } from '@/components/technicians/VerificationBadge';
import {
  ActionMenu,
  Avatar,
  Button,
  Card,
  ChipGroup,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  Table,
  TableSkeleton,
  Td,
  Th,
  Tr,
  useToast,
  StatCard,
} from '@/components/ui';
import { SERVICE_CATEGORIES, type ServiceCategory } from '@/config/services';
import { useAdminStats } from '@/hooks/useCustomers';
import {
  useDeleteTechnician,
  useRejectVerification,
  useTechnicians,
  useUpdateTechnicianStatus,
} from '@/hooks/useTechnicians';
import { useDebouncedValue, useUrlFilters } from '@/hooks/useUrlFilters';
import { DEFAULT_PAGE_SIZE } from '@/config/pagination';
import { cn, formatDate } from '@/lib/utils';
import type { AccountStatus } from '@/types/customer';
import type { Technician, VerificationStatus } from '@/types/technician';

const FILTER_KEYS = ['search', 'verification', 'status', 'trade', 'available'] as const;
const AVAILABILITY = ['online', 'offline'] as const;
type Tab = 'all' | VerificationStatus;

export function TechniciansView() {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);
  // Row actions from the Manage menu: the technician being edited, or the confirmation that is open.
  const [editing, setEditing] = useState<Technician | null>(null);
  const [confirm, setConfirm] = useState<{ action: 'status' | 'reject' | 'delete'; technician: Technician } | null>(null);
  const toast = useToast();
  const updateStatus = useUpdateTechnicianStatus();
  const reject = useRejectVerification();
  const remove = useDeleteTechnician();

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      toast(success);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Something went wrong', 'error');
    } finally {
      setConfirm(null);
    }
  };
  const { values, page, setParams } = useUrlFilters(FILTER_KEYS);
  const [search, setSearch] = useState(values.search ?? '');
  const debouncedSearch = useDebouncedValue(search);

  useEffect(() => {
    if (debouncedSearch !== (values.search ?? '')) setParams({ search: debouncedSearch });
  }, [debouncedSearch, values.search, setParams]);

  const verification = values.verification as VerificationStatus | undefined;
  const status = values.status as AccountStatus | undefined;
  const trade = values.trade as ServiceCategory | undefined;
  const availability = values.available as (typeof AVAILABILITY)[number] | undefined;

  const { data, isLoading, isError, error, refetch, isFetching } = useTechnicians({
    search: values.search,
    verification,
    status,
    trade,
    available: availability ? availability === 'online' : undefined,
    page,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const { data: stats } = useAdminStats();
  const hasFilters = Boolean(values.search || verification || status || trade || availability);
  const totalTechniciansRef = useRef<number>(0);
  if (!hasFilters && typeof data?.total === 'number') {
    totalTechniciansRef.current = data.total;
  }
  const totalCount =
    !hasFilters
      ? (data?.total ?? 0)
      : Math.max(totalTechniciansRef.current, data?.total ?? 0);
  const allTechQuery = useTechnicians({ page: 1, pageSize: 200 }, hasFilters);
  const countsCacheRef = useRef<{
    active: number;
    suspended: number;
    inactive: number;
    verified: number;
  } | null>(null);
  const techItems = data?.items ?? [];
  const computedActive = !hasFilters
    ? techItems.filter((t) => t.status === 'active').length
    : (allTechQuery.data?.items?.filter((t) => t.status === 'active').length ?? countsCacheRef.current?.active ?? 0);
  const computedSuspended = !hasFilters
    ? techItems.filter((t) => t.status === 'suspended').length
    : (allTechQuery.data?.items?.filter((t) => t.status === 'suspended').length ?? countsCacheRef.current?.suspended ?? 0);
  const computedInactive = !hasFilters
    ? techItems.filter((t) => t.status === 'inactive').length
    : (allTechQuery.data?.items?.filter((t) => t.status === 'inactive').length ?? countsCacheRef.current?.inactive ?? 0);
  const computedVerified = !hasFilters
    ? techItems.filter((t) => t.verification?.status === 'verified').length
    : (allTechQuery.data?.items?.filter((t) => t.verification?.status === 'verified').length ?? countsCacheRef.current?.verified ?? 0);
  if (!hasFilters && data?.items) {
    countsCacheRef.current = {
      active: techItems.filter((t) => t.status === 'active').length,
      suspended: techItems.filter((t) => t.status === 'suspended').length,
      inactive: techItems.filter((t) => t.status === 'inactive').length,
      verified: techItems.filter((t) => t.verification?.status === 'verified').length,
    };
  }
  const activeCount = computedActive;
  const suspendedCount = computedSuspended;
  const inactiveCount = computedInactive;
  const verifiedCount = computedVerified;
return (
    <>
      <PageHeader
        title="Technicians"
        description="Verify and manage technicians."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden /> Add technician
          </Button>
        }
      />

      <div className="mb-3 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {(
          [
            {
              key: 'all' as const,
              label: 'Total technicians',
              value: isLoading ? '\u2014' : totalCount,
              icon: Users,
              active: !status,
              onSelect: () => setParams({ status: undefined }),
            },
            {
              key: 'active' as const,
              label: 'Active',
              value: isLoading ? '—' : activeCount,
              icon: UserCheck,
              active: status === 'active',
              onSelect: () => setParams({ verification: undefined, status: status === 'active' ? undefined : 'active' }),
            },
            {
              key: 'suspended' as const,
              label: 'Suspended',
              value: isLoading ? '—' : suspendedCount,
              icon: Ban,
              active: status === 'suspended',
              onSelect: () => setParams({ verification: undefined, status: status === 'suspended' ? undefined : 'suspended' }),
            },
            {
              key: 'inactive' as const,
              label: 'Inactive',
              value: isLoading ? '—' : inactiveCount,
              icon: UserMinus,
              active: status === 'inactive',
              onSelect: () => setParams({ verification: undefined, status: status === 'inactive' ? undefined : 'inactive' }),
            },
          {
            key: 'pending' as const,
            label: 'Pending',
            value: isLoading ? '—' : (stats?.pendingVerifications ?? 0),
            icon: Clock,
            active: verification === 'pending',
            onSelect: () => setParams({ status: undefined, verification: verification === 'pending' ? undefined : 'pending' }),
          },
          {
            key: 'verified' as const,
            label: 'Verified',
            value: isLoading ? '\u2014' : verifiedCount,
            icon: BadgeCheck,
            active: verification === 'verified',
            onSelect: () => setParams({ status: undefined, verification: verification === 'verified' ? undefined : 'verified' }),
          },
          ]
        ).map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={card.onSelect}
            aria-pressed={card.active}
            className={`group block w-full min-w-0 cursor-pointer rounded-xl text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${
              card.active ? 'ring-1 ring-brand-500 bg-brand-50/30' : 'hover:ring-1 hover:ring-slate-300'
            }`}
          >
            <StatCard label={card.label} value={card.value} icon={card.icon} />
          </button>
        ))}
      </div>

      <div className="mb-4 rounded-xl border border-slate-200/80 bg-white p-3 space-y-3">
        <div className="flex flex-col gap-3 md:flex-row">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name, phone or email"
            className="md:flex-1"
          />
          <Select
            value={trade ?? ''}
            onChange={(e) => setParams({ trade: e.target.value || undefined })}
            aria-label="Filter by service"
            className="md:w-56"
          >
            <option value="">All services</option>
            {SERVICE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-3 xl:flex-row xl:gap-6">
<ChipGroup
            label="Availability"
            options={AVAILABILITY}
            value={availability}
            onChange={(v) => setParams({ available: v })}
            getLabel={(v) => (v === 'online' ? 'Online' : 'Offline')}
          />
        </div>
      </div>

      <Card className={cn('overflow-hidden', isFetching && !isLoading && 'opacity-70 transition-opacity')}>
        {isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !isLoading && data?.items.length === 0 ? (
          <EmptyState
            icon={HardHat}
            title="No technicians found"
            description={hasFilters ? 'Try a different search or clear the filters.' : 'No technicians have signed up yet.'}
          />
        ) : (
          <>
            <Table stickyFirstColumn>
              <thead>
                <tr>
                  <Th className="w-12">#</Th>
                  <Th>Technician</Th>
                  <Th>Verification</Th>
                  <Th>Account</Th>
                  <Th>Rating</Th>
                  <Th>Jobs</Th>
                  <Th>Experience</Th>
                  <Th>Joined</Th>
                  <Th>Actions</Th>
                </tr>
              </thead>
              <tbody>
                {isLoading || !data ? (
                  <TableSkeleton columns={9} />
                ) : (
                  data.items.map((t, index) => {
                    const rowNumber = (data.page - 1) * data.pageSize + index + 1;
                    return (
                      <Tr key={t.id} onClick={() => router.push(`/admin/technicians/${t.id}`)} label={`Open ${t.name}`}>
                        <Td className="tabular-nums text-slate-500">{rowNumber}</Td>
                        <Td>
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar name={t.name} src={t.profilePictureUrl} />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="truncate font-medium text-slate-900">{t.name}</p>
                                {t.isAvailable && (
                                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" title="Online" />
                                )}
                              </div>
                              <p className="truncate text-xs text-slate-500">{t.trades.join(' ')}</p>
                            </div>
                          </div>
                        </Td>
                        <Td>
                          <VerificationBadge status={t.verification?.status ?? 'pending'} />
                        </Td>
                        <Td>
                          <AccountStatusBadge status={t.status} />
                        </Td>
                        <Td>
                          {t.jobsCompleted > 0 ? (
                            <span className="inline-flex items-center gap-1 font-medium text-slate-900">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden />
                              {t.rating.toFixed(1)}
                            </span>
                          ) : (
                            <span className="text-slate-400"></span>
                          )}
                        </Td>
                        <Td className="text-slate-600">{t.jobsCompleted}</Td>
                        <Td className="whitespace-nowrap text-slate-600">{t.yearsExperience} yrs</Td>
                        <Td className="whitespace-nowrap text-slate-600">{formatDate(t.createdAt)}</Td>
                        <Td>
                          <ActionMenu
                            ariaLabel={`Manage ${t.name}`}
                            items={[
                              { label: 'View profile', icon: Eye, onSelect: () => router.push(`/admin/technicians/${t.id}`) },
                              { label: 'Edit', icon: Pencil, onSelect: () => setEditing(t) },
                              {
                                label: t.status === 'suspended' ? 'Reactivate' : 'Suspend',
                                icon: t.status === 'suspended' ? CircleCheck : Ban,
                                onSelect: () => setConfirm({ action: 'status', technician: t }),
                              },
                              {
                                label: 'Reject documents',
                                icon: FileX,
                                danger: true,
                                hidden: t.verification.status !== 'pending',
                                onSelect: () => setConfirm({ action: 'reject', technician: t }),
                              },
                              {
                                label: 'Delete',
                                icon: Trash2,
                                danger: true,
                                onSelect: () => setConfirm({ action: 'delete', technician: t }),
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

      <EditTechnicianDrawer open={addOpen} onClose={() => setAddOpen(false)} />
      {editing && <EditTechnicianDrawer technician={editing} open onClose={() => setEditing(null)} />}

      {confirm?.action === 'status' &&
        (confirm.technician.status === 'suspended' ? (
          <ConfirmDialog
            open
            onClose={() => setConfirm(null)}
            loading={updateStatus.isPending}
            title={`Reactivate ${confirm.technician.name}?`}
            description="They will regain access to Fundi immediately."
            confirmLabel="Reactivate"
            onConfirm={() =>
              run(
                () => updateStatus.mutateAsync({ id: confirm.technician.id, status: 'active' }),
                `${confirm.technician.name} reactivated`,
              )
            }
          />
        ) : (
          <ConfirmDialog
            open
            onClose={() => setConfirm(null)}
            loading={updateStatus.isPending}
            destructive
            title={`Suspend ${confirm.technician.name}?`}
            description="They will be signed out and cannot use Fundi until reactivated. You can undo this at any time."
            confirmLabel="Suspend account"
            onConfirm={() =>
              run(
                () => updateStatus.mutateAsync({ id: confirm.technician.id, status: 'suspended' }),
                `${confirm.technician.name} suspended`,
              )
            }
          />
        ))}
      {confirm?.action === 'reject' && (
        <ConfirmDialog
          open
          onClose={() => setConfirm(null)}
          loading={reject.isPending}
          destructive
          title={`Reject ${confirm.technician.name}?`}
          description="Use this when the ID or certificates are not valid. The technician will not receive jobs until they resubmit and are approved."
          confirmLabel="Reject"
          reasonLabel="Why are the documents not valid?"
          onConfirm={(reason) =>
            run(
              () => reject.mutateAsync({ id: confirm.technician.id, reason }),
              `Verification rejected for ${confirm.technician.name}`,
            )
          }
        />
      )}
      {confirm?.action === 'delete' && (
        <ConfirmDialog
          open
          onClose={() => setConfirm(null)}
          loading={remove.isPending}
          destructive
          title={`Delete ${confirm.technician.name}?`}
          description="Their profile and account are removed permanently. To keep their history, suspend the account instead."
          confirmLabel="Delete technician"
          onConfirm={() =>
            run(() => remove.mutateAsync(confirm.technician.id), `${confirm.technician.name} deleted`)
          }
        />
      )}
    </>
  );
}




















