'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Briefcase,
  Check,
  ChevronDown,
  Lock,
  MapPin,
  Pencil,
  Star,
  Trash2,
  UserRoundCog,
} from 'lucide-react';
import { JobFormDialog } from '@/components/jobs/JobFormDialog';
import {
  JobRatingSheet,
  type JobRatingSubmission,
} from '@/components/jobs/JobRatingSheet';
import { JobStatusBadge, UrgencyBadge } from '@/components/jobs/JobStatusBadge';
import { JobTimeline } from '@/components/jobs/JobTimeline';
import { QuoteDetails } from '@/components/jobs/QuoteDetails';
import { ReassignDialog } from '@/components/jobs/ReassignDialog';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Spinner,
  useToast,
} from '@/components/ui';
import { useCancelJob, useDeleteJob, useJob } from '@/hooks/useJobs';
import { useCreateJobRating, useJobRating } from '@/hooks/useRatings';
import { chatsApi } from '@/lib/api/endpoints/chats';
import { jobsApi } from '@/lib/api/endpoints/jobs';
import { paymentsApi } from '@/lib/api/endpoints/payments';
import {
  canCancel,
  canDelete,
  canEdit,
  canReassign,
  formatMoney,
  repairTotal,
  visitFeeSplit,
} from '@/lib/jobs';
import {
  FOUR_STEPS,
  getActiveFourStep,
  getCompletedStepsCount,
  getFourStepSummary,
  type FourStepNumber,
} from '@/lib/jobs/journey';
import { cn, formatDate, formatPhone } from '@/lib/utils';
import type { Job } from '@/types/job';
import type { Conversation, ConversationStatus } from '@/types/chat';
import { useCommissionSettings } from '@/context/CommissionSettingsContext';

function formatPaymentMethod(method?: string | null): string | null {
  if (!method) return null;
  const trimmed = method.trim();
  if (!trimmed) return null;
  const normalized = trimmed.toUpperCase();
  if (normalized === 'MTN_MOMO' || normalized === 'MOMO') {
    return 'MTN Mobile Money';
  }
  if (normalized === 'AIRTEL_MONEY' || normalized === 'AIRTEL') {
    return 'Airtel Money';
  }
  if (normalized === 'CARD') return 'Card';
  if (normalized === 'CASH') return 'Cash';
  return trimmed.replaceAll('_', ' ');
}

function extractPaymentMethodFromResponse(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const record = payload as Record<string, unknown>;
  const candidates = [
    record.method,
    record.paymentMethod,
    record.channel,
    record.provider,
    record.bookingPaymentMethod,
    record.visitPaymentMethod,
  ];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate;
    }
  }
  if (Array.isArray(record.payments) && record.payments.length > 0) {
    return extractPaymentMethodFromResponse(record.payments[0]);
  }
  if (Array.isArray(record.items) && record.items.length > 0) {
    return extractPaymentMethodFromResponse(record.items[0]);
  }
  if (record.data && typeof record.data === 'object') {
    return extractPaymentMethodFromResponse(record.data);
  }
  return null;
}

function LifecycleProgress({
  job,
  conversation,
}: {
  job: Job;
  conversation?: Conversation | null;
}) {
  const completedThrough = getCompletedStepsCount(job, conversation);
  const activeStep = getActiveFourStep(completedThrough);
  const [selectedStep, setSelectedStep] = useState<FourStepNumber | null>(null);
  const viewedStep = selectedStep ?? activeStep;
  const stepMeta =
    FOUR_STEPS.find((item) => item.step === viewedStep) ?? FOUR_STEPS[3];
  const isCompleted = String(job?.status ?? '').toUpperCase() === 'COMPLETED';
  const jobRatingQuery = useJobRating(job?.id ?? '', isCompleted);
  const activeRating = job?.rating ?? jobRatingQuery.data ?? null;

  const stepSummary = (() => {
    if (viewedStep === 4 && isCompleted) {
      return job.rating
        ? `Job completed. Customer rated the technician ${job.rating.overall}/5.`
        : 'Job completed. Waiting for the customer to rate the technician.';
    }
    return getFourStepSummary(viewedStep, job, conversation);
  })();

  return (
    <Card className="mb-4">
      <CardBody className="space-y-3 px-4 py-3">
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
          4-step job process (each step must be completed in order)
        </p>

        <div className="overflow-x-auto pb-1">
          <div className="flex min-w-[540px] items-start">
            {FOUR_STEPS.map((item, idx) => {
              const done = item.step <= completedThrough;
              const current = !done && !isCompleted && item.step === activeStep;
              const selected = item.step === viewedStep && !isCompleted;
              const connectorBeforeDone = idx > 0 && idx <= completedThrough;
              const connectorAfterDone = item.step <= completedThrough;

              return (
                <div key={item.step} className="flex flex-1 items-start">
                  <div className="flex w-full flex-col items-center text-center">
                    <div className="flex w-full items-center">
                      <div
                        className={cn(
                          'h-0.5 flex-1',
                          idx === 0
                            ? 'bg-transparent'
                            : connectorBeforeDone
                              ? 'bg-emerald-500'
                              : 'bg-slate-200',
                        )}
                      />
                      <button
                        type="button"
                        aria-label={`Step ${item.step}: ${item.title}`}
                        aria-pressed={item.step === viewedStep}
                        onClick={() => setSelectedStep(item.step)}
                        className={cn(
                          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                          done
                            ? 'bg-emerald-500 text-white'
                            : current
                              ? 'border-2 border-amber-500 bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-400',
                          selected && 'ring-2 ring-brand-600 ring-offset-1',
                        )}
                      >
                        {done ? (
                          <Check className="h-4 w-4" aria-hidden />
                        ) : (
                          item.step
                        )}
                      </button>
                      <div
                        className={cn(
                          'h-0.5 flex-1',
                          idx === FOUR_STEPS.length - 1
                            ? 'bg-transparent'
                            : connectorAfterDone
                              ? 'bg-emerald-500'
                              : 'bg-slate-200',
                        )}
                      />
                    </div>
                    <button
                      type="button"
                      aria-pressed={item.step === viewedStep}
                      onClick={() => setSelectedStep(item.step)}
                      className={cn(
                        'mt-1.5 min-h-8 px-1 text-[11px] font-semibold leading-4',
                        item.step === viewedStep && !done
                          ? 'text-brand-700'
                          : done
                            ? 'text-slate-800'
                            : current
                              ? 'text-amber-700'
                              : 'text-slate-400',
                      )}
                    >
                      {item.shortLabel}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
          <p className="text-xs font-semibold text-slate-800">
            Step {viewedStep} of 4: {stepMeta.title}
          </p>
          <p className="mt-0.5 text-xs text-slate-600">{stepSummary}</p>
        </div>

{isCompleted && (
  <Card>
    <CardHeader
      title="Job rating & feedback"
      description={(() => {
        const rec = activeRating as { submittedAt?: string | null; ratedAt?: string | null } | null;
        const ts = rec?.submittedAt ?? rec?.ratedAt ?? null;
        return ts ? `Submitted ${formatDate(ts)}` : `Submitted by ${job.customer.name}`;
      })()}
    />
    <CardBody className="space-y-3 px-4 py-3">
      {jobRatingQuery.isLoading && !activeRating ? (
        <Spinner size="sm" />
      ) : !activeRating ? (
        <p className="text-sm text-slate-500">
          No rating or feedback submitted for this completed job yet.
        </p>
      ) : (
        <>
          <p className="flex items-center gap-1.5 text-2xl font-bold text-slate-900">
            <Star
              className="h-6 w-6 fill-amber-400 text-amber-400"
              aria-hidden
            />
            {activeRating.overall}/5
          </p>
          {activeRating.comment && (
            <p className="text-sm italic text-slate-600">
              &ldquo;{activeRating.comment}&rdquo;
            </p>
          )}
          {activeRating && (
            <details className="group border-t border-slate-100 pt-2">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-medium text-slate-500">
                Rating breakdown
                <ChevronDown
                  className="h-4 w-4 transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <div className="mt-2">
                <Details
                  rows={
                    activeRating
                      ? (
                          [
                            ['Quality', activeRating.quality],
                            ['Professionalism', activeRating.professionalism],
                            ['Arrival', activeRating.arrival],
                            ['Communication', activeRating.communication],
                            ['Value', activeRating.value],
                          ] as [string, number | null | undefined][]
                        )
                          .filter((entry) => typeof entry[1] === 'number')
                          .map(([label, score]) => [label, `/5`] as [string, React.ReactNode])
                      : []
                  }
                />
              </div>
            </details>
          )}
        </>
      )}
    </CardBody>
  </Card>
)}
      </CardBody>
    </Card>
  );
}

const NEGOTIATION_LABEL: Record<ConversationStatus, string> = {
  pending: 'Awaiting technician acceptance',
  negotiating: 'Negotiation in progress',
  agreed: 'Price agreed',
  declined: 'Negotiation declined',
  expired: 'Negotiation expired',
  closed: 'Conversation closed',
};

function JobNegotiationCard({
  job,
  conversation,
  isLoading,
  error,
}: {
  job: Job;
  conversation: Conversation | null | undefined;
  isLoading: boolean;
  error: Error | null;
}) {
  const latestOffer = conversation?.messages
    .slice()
    .reverse()
    .find((message) => message.offer)?.offer;

  return (
    <Card className="mb-4">
      <CardHeader
        title="Technician request & negotiation"
        description="The request goes to the selected technician; price negotiation opens after they accept."
      />
      <CardBody className="flex flex-wrap items-center justify-between gap-3">
        {isLoading ? (
          <Spinner size="sm" />
        ) : error ? (
          <p className="text-sm text-rose-700" role="alert">
            Could not load negotiation status: {error.message}
          </p>
        ) : !conversation ? (
          <p className="text-sm text-slate-600">
            {job.activeOffer?.status === 'OFFERED'
              ? `Request sent to ${job.activeOffer.technicianName}. Waiting for them to accept; price negotiation will open after they accept.`
              : job.technician
                ? 'The technician accepted the request. The negotiation is opening now.'
                : 'No technician request is pending. Select â€œPresent technicianâ€ to send one; negotiation will open after they accept.'}
          </p>
        ) : (
          <div className="space-y-1">
            <Badge
              tone={
                conversation.status === 'agreed'
                  ? 'success'
                  : conversation.status === 'negotiating'
                    ? 'info'
                    : conversation.status === 'declined' ||
                        conversation.status === 'expired'
                      ? 'warning'
                      : 'neutral'
              }
            >
              {NEGOTIATION_LABEL[conversation.status]}
            </Badge>
            {latestOffer && (
              <p className="text-sm text-slate-600">
                Latest offer: {formatMoney(latestOffer.amount)}
                {'  '}
                {latestOffer.status.toLowerCase()}
              </p>
            )}
          </div>
        )}
        {conversation && (
          <Link
            href={`/admin/chats/${conversation.id}`}
            className="text-sm font-semibold text-brand-700 hover:underline"
          >
            {conversation.status === 'negotiating'
              ? 'Open negotiation'
              : 'View conversation'}
          </Link>
        )}
      </CardBody>
    </Card>
  );
}

function BackLink() {
  return (
    <Link
      href="/admin/jobs"
      className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden />
      Back to jobs
    </Link>
  );
}

function Details({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y divide-slate-100">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="flex items-start justify-between gap-4 py-2 first:pt-0 last:pb-0"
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

function ExceptionBanner({ job }: { job: Job }) {
  if (job.dispute) {
    return (
      <div
        className="mb-6 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
        role="alert"
      >
        <AlertTriangle
          className="h-5 w-5 shrink-0 text-red-600"
          aria-hidden
        />
        <div>
          <p className="text-sm font-semibold text-red-800">
            This job is disputed
          </p>
          <p className="mt-0.5 text-sm text-red-700">{job.dispute.reason}</p>
          <Link
            href={`/admin/disputes/${job.id}`}
            className="mt-2 inline-block text-sm font-semibold text-red-700 underline"
          >
            Review dispute
          </Link>
        </div>
      </div>
    );
  }

  return null;
}

export function JobDetailView({ id }: { id: string }) {
  const { data: job, isError, error, refetch } = useJob(id, 20_000);
  const isCompleted = String(job?.status ?? '').toUpperCase() === 'COMPLETED';
  const jobRatingQuery = useJobRating(job?.id ?? '', isCompleted);
  const activeRating = job?.rating ?? jobRatingQuery.data ?? null;
  const queryClient = useQueryClient();
  const negotiationQuery = useQuery({
    queryKey: ['admin', 'conversations', 'by-job', id],
    queryFn: () => chatsApi.getByJobId(id),
    enabled: Boolean(job),
    refetchInterval: 20_000,
  });
  const pendingPriceOffer = negotiationQuery.data?.messages
    .slice()
    .reverse()
    .find((message) => message.offer?.status === 'PENDING')?.offer;
  const { commissionRatePercent } = useCommissionSettings();
  const router = useRouter();
  const cancelJob = useCancelJob();
  const createRating = useCreateJobRating();
  const toast = useToast();

  const [ratingOpen, setRatingOpen] = useState(false);

  const confirmCompletion = useMutation({
    mutationFn: jobsApi.confirmCompletion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs', 'detail', id] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({
        queryKey: ['admin', 'conversations', 'by-job', id],
      });
      void refetch();
      toast('Job completion confirmed.', 'success');
      setRatingOpen(true);
    },
    onError: (error: Error) => toast(error.message, 'error'),
  });

  const deleteJob = useDeleteJob();
  const [reassignOpen, setReassignOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [showAllTimeline, setShowAllTimeline] = useState(false);

  const isBookingFeePaid = job?.bookingPaymentStatus === 'PAID';
  const directJobMethod = job
    ? extractPaymentMethodFromResponse(job)
    : null;

  const paymentQuery = useQuery({
    queryKey: ['admin', 'payments', 'by-job', id],
    queryFn: async () => {
      const api = paymentsApi as unknown as {
        getByJobId?: (jobId: string) => Promise<unknown>;
        getBookingPayment?: (jobId: string) => Promise<unknown>;
      };
      if (typeof api.getByJobId === 'function') {
        return api.getByJobId(id);
      }
      if (typeof api.getBookingPayment === 'function') {
        return api.getBookingPayment(id);
      }
      return null;
    },
    enabled: Boolean(job) && isBookingFeePaid && !directJobMethod,
    retry: false,
  });

  if (!job) {
    return (
      <>
        <BackLink />
        <div className="flex justify-center py-24">
          <Spinner size="lg" />
        </div>
      </>
    );
  }

  if (isError) {
    const notFound = (error as { statusCode?: number } | null)?.statusCode === 404;
    return (
      <>
        <BackLink />
        <Card>
          {notFound ? (
            <EmptyState
              icon={Briefcase}
              title="Job not found"
              description="It may have been removed."
            />
          ) : (
            <ErrorState message={error?.message} onRetry={() => refetch()} />
          )}
        </Card>
      </>
    );
  }

  const split = visitFeeSplit(job, commissionRatePercent / 100);
  const bookingFeeTotal = split.fundi + split.technician;
  const fetchedPaymentMethod = extractPaymentMethodFromResponse(paymentQuery.data);
  const paymentMethodLabel = formatPaymentMethod(
    directJobMethod ?? fetchedPaymentMethod,
  );
  const visibleTimelineEvents = showAllTimeline
    ? job.events
    : job.events.slice(-3);

  const handleRatingSubmit = async (payload: JobRatingSubmission) => {
    try {
      await createRating.mutateAsync({
        jobId: job.id,
        ...payload,
      });
      setRatingOpen(false);
      void refetch();
      toast('Rating submitted.', 'success');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Could not submit rating.',
        'error',
      );
    }
  };

  return (
    <>
      <BackLink />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {job.problem || job.service}
            </h1>
            <JobStatusBadge status={job.status} />
            <UrgencyBadge urgency={job.urgency} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {job.service} - Requested {formatDate(job.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!isCompleted && canEdit(job) && (
            <Button variant="secondary" onClick={() => setEditOpen(true)}>
              <Pencil className="h-4 w-4" aria-hidden />
              Edit
            </Button>
          )}
          {!isCompleted &&
            canReassign(job) &&
            job.activeOffer?.status !== 'OFFERED' && (
              <Button variant="secondary" onClick={() => setReassignOpen(true)}>
                <UserRoundCog className="h-4 w-4" aria-hidden />
                {job.technician ? 'Reassign technician' : 'Present technician'}
              </Button>
            )}
          {!isCompleted && canCancel(job) && (
            <Button variant="danger" onClick={() => setCancelOpen(true)}>
              <Ban className="h-4 w-4" aria-hidden />
              Cancel job
            </Button>
          )}
          {canDelete(job) && (
            <Button
              variant="ghost"
              className="text-red-600 hover:bg-red-50"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4" aria-hidden />
              Delete
            </Button>
          )}
        </div>
      </div>

      <LifecycleProgress job={job} conversation={negotiationQuery.data} />
      <JobNegotiationCard
        job={job}
        conversation={negotiationQuery.data}
        isLoading={negotiationQuery.isLoading}
        error={negotiationQuery.error}
      />
      <ExceptionBanner job={job} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <Card>
            <CardHeader title="Next step" />
            <CardBody className="flex flex-col items-start gap-2 p-4">
              {isCompleted ? (
                <div className="space-y-2">
                  <p className="text-sm text-slate-600">
                    This job has been completed.
                  </p>
                  {!job.rating && job.technician && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setRatingOpen(true)}
                    >
                      <Star className="h-4 w-4" aria-hidden />
                      Rate {job.technician.name}
                    </Button>
                  )}
                </div>
              ) : job.workStatus === 'COMPLETED' ? (
                <Button
                  size="sm"
                  variant="secondary"
                  loading={confirmCompletion.isPending}
                  onClick={() => confirmCompletion.mutate(job.id)}
                >
                  Confirm Job Completion
                </Button>
              ) : negotiationQuery.isLoading ? (
                <p className="text-sm text-slate-600">
                  Checking the current job stepâ€¦
                </p>
              ) : negotiationQuery.error ? (
                <p className="text-sm text-rose-700" role="alert">
                  Could not determine the next step because negotiation status
                  failed to load.
                </p>
              ) : job.bookingPaymentStatus !== 'PAID' ? (
                <p className="text-sm text-slate-600">
                  Pay the booking fee before sending a technician request.
                </p>
              ) : job.activeOffer?.status === 'OFFERED' ||
                negotiationQuery.data?.status === 'pending' ? (
                <p className="text-sm text-slate-600">
                  {job.activeOffer?.status === 'OFFERED'
                    ? `Request sent to ${job.activeOffer.technicianName}. Waiting for them to accept.`
                    : 'Waiting for the technician to accept the request.'}
                </p>
              ) : negotiationQuery.data?.status === 'negotiating' ? (
                <>
                  <p className="text-sm text-slate-600">
                    Price negotiation is in progress. Continue it in the
                    conversation for this same job.
                  </p>
                  <Button
                    size="sm"
                    onClick={() =>
                      router.push(`/admin/chats/${negotiationQuery.data!.id}`)
                    }
                  >
                    {pendingPriceOffer?.senderRole === 'technician'
                      ? 'Review technician offer'
                      : pendingPriceOffer
                        ? 'View pending offer'
                        : 'Propose price'}
                  </Button>
                </>
              ) : negotiationQuery.data?.status === 'agreed' ||
                job.cooperationStatus === 'CONFIRMED' ? (
                <p className="text-sm text-slate-600">
                  The price is agreed. The technician will update travel and
                  work progress from the mobile app; updates will appear here.
                </p>
              ) : canReassign(job) &&
                job.activeOffer?.status !== 'OFFERED' &&
                (!job.technician ||
                  ['declined', 'expired', 'closed'].includes(
                    negotiationQuery.data?.status ?? '',
                  )) ? (
                <>
                  <p className="text-sm text-slate-600">
                    {job.technician
                      ? 'The previous request is no longer active. Send this same job to another technician.'
                      : 'Continue this same job by sending a request to a technician. Price negotiation starts after they accept.'}
                  </p>
                  <Button size="sm" onClick={() => setReassignOpen(true)}>
                    <UserRoundCog className="h-4 w-4" aria-hidden />
                    {job.technician
                      ? 'Request another technician'
                      : 'Present technician'}
                  </Button>
                </>
              ) : job.technician ? (
                <p className="text-sm text-slate-600">
                  The technician is assigned. Waiting for the next job update
                  from the mobile app.
                </p>
              ) : (
                <p className="text-sm text-slate-600">
                  This job cannot move forward until its current status is
                  resolved.
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Problem" />
            <CardBody className="px-4 py-3">
              <p className="text-sm text-slate-700">
                {job.problem || 'No description provided.'}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="h-4 w-4" aria-hidden /> {job.location}
              </p>
            </CardBody>
          </Card>

          {job.quote && (
            <Card>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Diagnosis &amp; quote
                    </h2>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {job.quote.diagnosis}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-slate-900">
                      {formatMoney(repairTotal(job))}
                    </p>
                    <p className="text-[11px] text-slate-500">Repair total</p>
                  </div>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <div className="border-t border-slate-100 px-4 py-4">
                  <QuoteDetails job={job} />
                </div>
              </details>
            </Card>
          )}

          <Card>
            <CardHeader
              title="Recent activity"
              description="Latest updates for this job"
              action={
                job.events.length > 3 ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-expanded={showAllTimeline}
                    onClick={() => setShowAllTimeline((value) => !value)}
                  >
                    {showAllTimeline
                      ? 'Show latest'
                      : `Show all (${job.events.length})`}
                  </Button>
                ) : undefined
              }
            />
            <CardBody className="px-4 py-3">
              {job.events.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No activity recorded yet. Updates will appear here as the job
                  progresses.
                </p>
              ) : (
                <>
                  <JobTimeline events={visibleTimelineEvents} compact />
                  {job.events.length > 3 && !showAllTimeline && (
                    <p className="mt-3 text-xs text-slate-400">
                      Showing the latest 3 of {job.events.length} updates.
                    </p>
                  )}
                </>
              )}
            </CardBody>
          </Card>

          {job.rating && (
            <Card>
              <CardHeader
                title="Customer rating"
                description={`Submitted by ${job.customer.name}`}
              />
              <CardBody className="space-y-2 px-4 py-3">
                <p className="flex items-center gap-1.5 text-2xl font-bold text-slate-900">
                  <Star
                    className="h-6 w-6 fill-amber-400 text-amber-400"
                    aria-hidden
                  />
                  {job.rating.overall}/5
                </p>
                {job.rating.comment && (
                  <p className="text-sm italic text-slate-600">
                    &ldquo;{job.rating.comment}&rdquo;
                  </p>
                )}
                {activeRating && (
                  <details className="group border-t border-slate-100 pt-2">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-medium text-slate-500">
                      Rating breakdown
                      <ChevronDown
                        className="h-4 w-4 transition-transform group-open:rotate-180"
                        aria-hidden
                      />
                    </summary>
                    <div className="mt-2">
                      <Details
                  rows={
                    activeRating
                      ? (
                          [
                            ['Quality', activeRating.quality],
                            ['Professionalism', activeRating.professionalism],
                            ['Arrival', activeRating.arrival],
                            ['Communication', activeRating.communication],
                            ['Value', activeRating.value],
                          ] as [string, number | null | undefined][]
                        )
                          .filter((entry) => typeof entry[1] === 'number')
                          .map(([label, score]) => [label, `/5`] as [string, React.ReactNode])
                      : []
                  }
                />
                    </div>
                  </details>
                )}
              </CardBody>
            </Card>
          )}
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <Card>
            <CardHeader title="People & payment" />
            <CardBody className="space-y-4 px-4 py-3">
              <section>
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  People
                </h3>
                <Details
                  rows={[
                    ['Customer', job.customer.name],
                    ['Customer phone', formatPhone(job.customer.phone)],
                    [
                      'Technician',
                      job.technician ? (
                        <Link
                          href={`/admin/technicians/${job.technician.id}`}
                          className="text-brand-600 hover:text-brand-700"
                        >
                          {job.technician.name}
                        </Link>
                      ) : job.activeOffer?.status === 'OFFERED' ? (
                        <span className="text-amber-700">
                          Request sent to {job.activeOffer.technicianName}
                        </span>
                      ) : (
                        <span className="text-slate-400">Not assigned yet</span>
                      ),
                    ],
                    ...(job.technician
                      ? ([
                          [
                            'Technician phone',
                            formatPhone(job.technician.phone),
                          ],
                        ] as [string, React.ReactNode][])
                      : []),
                  ]}
                />
              </section>

              <section className="border-t border-slate-100 pt-3">
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Payment
                </h3>
                <Details
                  rows={[
                    [
                      'Booking fee',
                      isBookingFeePaid
                        ? `${formatMoney(bookingFeeTotal)} (Paid)`
                        : `${formatMoney(bookingFeeTotal)} (Unpaid)`,
                    ],
                    [
                      'Payment method',
                      paymentMethodLabel ??
                        (paymentQuery.isLoading ? 'Loadingâ€¦' : ''),
                    ],
                  ]}
                />
              </section>
            </CardBody>
          </Card>
        </aside>
      </div>

      <JobFormDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        job={job}
      />
      <ReassignDialog
        job={job}
        open={reassignOpen}
        onClose={() => {
          setReassignOpen(false);
          void refetch();
        }}
      />
      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={(reason) =>
          cancelJob.mutate(
            { id: job.id, reason },
            {
              onSuccess: () => {
                setCancelOpen(false);
                toast('Job cancelled');
              },
              onError: (err) => toast(err.message, 'error'),
            },
          )
        }
        title="Cancel this job?"
        description="The customer and technician will be notified."
        confirmLabel="Cancel job"
        destructive
        loading={cancelJob.isPending}
        reasonLabel="Cancellation reason"
      />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() =>
          deleteJob.mutate(job.id, {
            onSuccess: () => {
              setDeleteOpen(false);
              toast('Job deleted');
              router.push('/admin/jobs');
            },
            onError: (err) => toast(err.message, 'error'),
          })
        }
        title="Delete this job?"
        description="Only completed or cancelled jobs can be deleted. This action cannot be undone."
        confirmLabel="Delete job"
        destructive
        loading={deleteJob.isPending}
      />
      <JobRatingSheet
        open={ratingOpen}
        targetName={job.technician?.name ?? 'Technician'}
        submitting={createRating.isPending}
        onClose={() => setRatingOpen(false)}
        onSubmit={handleRatingSubmit}
      />
    </>
  );
}








