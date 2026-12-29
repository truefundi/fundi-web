'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Briefcase,
  Coins,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Star,
  Trash2,
  UserX,
  Wallet,
} from 'lucide-react';
import { AccountStatusAction, AccountStatusBadge } from '@/components/accounts/AccountStatus';
import { EditTechnicianDrawer } from '@/components/technicians/EditTechnicianDrawer';
import { TechnicianDocumentsPanel } from '@/components/technicians/TechnicianDocumentsPanel';
import {
  Avatar,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Spinner,
  StatCard,
  useToast,
} from '@/components/ui';
import { useTechnicianRatings } from '@/hooks/useRatings';
import {
  useDeleteTechnician,
  useTechnician,
  useUpdateTechnicianStatus,
} from '@/hooks/useTechnicians';
import { jobsApi } from '@/lib/api/endpoints/jobs';
import { formatMoney } from '@/lib/jobs';
import { formatDate, formatPhone, formatRelative } from '@/lib/utils';

function BackLink() {
  return (
    <Link
      href="/admin/technicians"
      className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden />
      Technicians
    </Link>
  );
}

function Details({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y divide-slate-100">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
        >
          <dt className="text-sm text-slate-500">{label}</dt>
          <dd className="text-right text-sm font-medium text-slate-900">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function TechnicianDetailView({ id }: { id: string }) {
  const {
    data: technician,
    isLoading,
    isError,
    error,
    refetch,
  } = useTechnician(id);
  const ratingsQuery = useTechnicianRatings(id);
  const techJobsQuery = useQuery({
    queryKey: ['technicians', id, 'jobs'],
    queryFn: ({ signal }) =>
      jobsApi.list(
        { technicianId: id, limit: 200 } as Parameters<typeof jobsApi.list>[0],
        signal,
      ),
    enabled: Boolean(id),
    staleTime: 30_000,
  });

  const updateStatus = useUpdateTechnicianStatus();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deleteTechnician = useDeleteTechnician();
  const router = useRouter();
  const toast = useToast();

  if (isLoading) {
    return (
      <>
        <BackLink />
        <div className="flex justify-center py-24">
          <Spinner size="lg" />
        </div>
      </>
    );
  }

  if (isError || !technician) {
    const notFound =
      (error as { statusCode?: number } | null)?.statusCode === 404;
    return (
      <>
        <BackLink />
        <Card>
          {notFound ? (
            <EmptyState
              icon={UserX}
              title="Technician not found"
              description="This technician may have been removed, or the link is wrong."
            />
          ) : (
            <ErrorState message={error?.message} onRetry={() => refetch()} />
          )}
        </Card>
      </>
    );
  }

  const trades = Array.isArray(technician.trades) ? technician.trades : [];
  const tradesSummary =
    trades.length > 0 ? trades.join(' · ') : 'No trade specified';
  const tradesList = trades.length > 0 ? trades.join(', ') : '—';

  const completedJobs = (techJobsQuery.data?.items ?? []).filter(
    (job) => String(job.status ?? '').toUpperCase() === 'COMPLETED',
  );

  const systemIncome = completedJobs.reduce(
    (sum, job) => sum + (Number(job.bookingFee) || 0),
    0,
  );

  const technicianEarnings = completedJobs.reduce((sum, job) => {
    const rawSettlement = (job as { settlementAmount?: number | null }).settlementAmount;
    const agreed = rawSettlement ?? job.offeredAmount ?? 0;
    return sum + (Number(agreed) || 0);
  }, 0);

  const combinedIncomeTotal = systemIncome + technicianEarnings;

  const overallRatingDisplay =
    ratingsQuery.data?.overallAverage != null
      ? `${ratingsQuery.data.overallAverage.toFixed(1)} / 5`
      : technician.jobsCompleted > 0 && technician.rating != null
        ? `${technician.rating.toFixed(1)} / 5`
        : '—';

  const itemRows: [string, React.ReactNode][] = (
    ratingsQuery.data?.byItem ?? []
  ).map((item) => [
    item.label,
    `${item.average.toFixed(1)} / 5${item.count > 0 ? ` (${item.count})` : ''}`,
  ]);

  return (
    <>
      <BackLink />

      <section className="flex flex-col gap-4 rounded-xl bg-brand-500 p-6 text-white shadow-sm sm:flex-row sm:items-center">
        <Avatar
          name={technician.name || 'Technician'}
          src={technician.profilePictureUrl}
          size="lg"
          inverse
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-100">
            {tradesSummary}
          </p>
          <h1 className="mt-0.5 flex items-center gap-2 text-2xl font-bold tracking-tight">
            <span className="truncate">{technician.name || '—'}</span>
            {technician.verification?.status === 'verified' && (
              <ShieldCheck className="h-5 w-5 shrink-0" aria-label="Verified" />
            )}
          </h1>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-brand-50">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" aria-hidden />
              {formatPhone(technician.phone)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              {technician.location || '—'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${technician.isAvailable ? 'bg-white' : 'bg-white/40'}`}
                aria-hidden
              />
              {technician.isAvailable ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>
        <Button
          variant="secondary"
          className="border-white"
          onClick={() => setEditOpen(true)}
        >
          <Pencil className="h-4 w-4" aria-hidden />
          Edit profile
        </Button>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Avg rating (completed jobs)"
          value={overallRatingDisplay}
          icon={Star}
        />
        <StatCard
          label="Jobs completed"
          value={completedJobs.length || (technician.jobsCompleted ?? 0)}
          icon={Briefcase}
        />
        <StatCard
          label="System income (booking fees)"
          value={formatMoney(systemIncome)}
          icon={Coins}
        />
        <StatCard
          label="Technician & combined total"
          value={formatMoney(combinedIncomeTotal)}
          icon={Wallet}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Performance & income summary"
              description="Calculated across completed jobs, ratings per item, booking fees, and agreed amounts"
            />
            <CardBody className="space-y-5">
              <Details
                rows={[
                  ['Overall average rating', overallRatingDisplay],
                  [
                    'Ratings recorded',
                    ratingsQuery.data?.totalRatings ?? 0,
                  ],
                  ['System income (booking fees)', formatMoney(systemIncome)],
                  [
                    'Technician earnings (agreed amounts)',
                    formatMoney(technicianEarnings),
                  ],
                  [
                    'Combined total (system + technician)',
                    formatMoney(combinedIncomeTotal),
                  ],
                  ['Experience', `${technician.yearsExperience ?? 0} yrs`],
                ]}
              />

              <div className="border-t border-slate-100 pt-4">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Average rating by criterion / item
                </h3>
                {ratingsQuery.isLoading ? (
                  <Spinner size="sm" />
                ) : itemRows.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No item-level rating averages available yet.
                  </p>
                ) : (
                  <Details rows={itemRows} />
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Profile"
              action={
                <Button variant="ghost" size="sm" onClick={() => setEditOpen(true)}>
                  Edit
                </Button>
              }
            />
            <CardBody>
              <Details
                rows={[
                  ['Full name', technician.name || '—'],
                  ['Phone', formatPhone(technician.phone)],
                  ['Email', technician.email ?? '—'],
                  ['Location', technician.location || '—'],
                  ['Services', tradesList],
                  [
                    'Business type',
                    technician.businessType === 'COMPANY'
                      ? 'Company'
                      : 'Individual',
                  ],
                  ['Payment', technician.paymentMethod || '—'],
                  ['Joined', formatDate(technician.createdAt)],
                  ['Last active', formatRelative(technician.lastActiveAt)],
                ]}
              />
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Account"
              action={<AccountStatusBadge status={technician.status} />}
            />
            <CardBody className="space-y-4">
              <p className="text-sm text-slate-600">
                {technician.status === 'active'
                  ? 'This technician can sign in and receive jobs (once verified).'
                  : technician.status === 'suspended'
                    ? 'This account is suspended. The technician cannot sign in or receive jobs.'
                    : 'This account is inactive. Reactivating restores access.'}
              </p>
              <AccountStatusAction
                name={technician.name}
                status={technician.status}
                size="md"
                loading={updateStatus.isPending}
                onChange={(status) =>
                  updateStatus.mutateAsync({ id: technician.id, status })
                }
              />
              <div className="border-t border-slate-100 pt-4">
                <Button
                  variant="ghost"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                  Delete technician
                </Button>
                <p className="mt-1 text-xs text-slate-500">
                  Permanent. Only possible when they have no open jobs.
                </p>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      <div className="mt-6">
        <TechnicianDocumentsPanel technician={technician} />
      </div>

      <EditTechnicianDrawer
        technician={technician}
        open={editOpen}
        onClose={() => setEditOpen(false)}
      />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={`Delete ${technician.name || 'technician'}?`}
        description="Their profile and account are removed permanently. To keep their history, suspend the account instead."
        confirmLabel="Delete technician"
        destructive
        loading={deleteTechnician.isPending}
        onConfirm={() =>
          deleteTechnician.mutate(technician.id, {
            onSuccess: () => {
              toast(`${technician.name || 'Technician'} deleted`);
              router.push('/admin/technicians');
            },
            onError: (err) => {
              toast(
                err.message || 'Could not delete the technician',
                'error',
              );
              setDeleteOpen(false);
            },
          })
        }
      />
    </>
  );
}

