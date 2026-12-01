'use client';

<<<<<<< Updated upstream
import { useEffect, useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Field, Input, Modal, Select, Textarea, useToast } from '@/components/ui';
import { useCreateJob, useUpdateJob } from '@/hooks/useJobs';
import { useServices } from '@/hooks/useServices';
import { useTechnicians } from '@/hooks/useTechnicians';
import { getServiceGroup, SERVICE_GROUPS, type ServiceGroup } from '@/config/services';
import { formatMoney } from '@/lib/jobs';
import { URGENCIES, type Job, type JobInput, type Urgency } from '@/types/job';

const EMPTY: JobInput = { customerId: '', partyType: 'technician', service: '', problem: '', urgency: 'Today', location: '' };

type Errors = Partial<Record<keyof JobInput, string>>;

function validate(input: JobInput, isNew: boolean): Errors {
=======
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookingFeePaymentModal } from '@/components/payments/BookingFeePaymentModal';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  LocateFixed,
  MessageSquare,
  Pencil,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  UserCheck,
  Video,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Button,
  Field,
  Input,
  Modal,
  Select,
  Textarea,
  useToast,
} from '@/components/ui';
import {
  jobKeys,
  useCreateJob,
  useJob,
  useProposeTechnician,
  useUpdateJob,
} from '@/hooks/useJobs';
import { ReassignDialog } from '@/components/jobs/ReassignDialog';
import { ApiError } from '@/lib/api/client';
import { useServices } from '@/hooks/useServices';
import { useCustomers } from '@/hooks/useCustomers';
import { useTechnicians } from '@/hooks/useTechnicians';
import {
  paymentKeys,
  useAdminPaymentClaim,
  usePaymentQuote,
  useSubmitAdminPaymentClaim,
} from '@/hooks/usePayments';
import { paymentsApi, type BookingPayment } from '@/lib/api/endpoints/payments';
import { chatsApi } from '@/lib/api/endpoints/chats';
import {
  jobsApi,
  type TechnicianWorkStatus,
} from '@/lib/api/endpoints/jobs';
import {
  getServiceGroup,
  SERVICE_GROUPS,
  type ServiceGroup,
} from '@/config/services';
import { formatMoney, repairTotal } from '@/lib/jobs';
import {
  URGENCIES,
  type Job,
  type JobInput,
  type JobRequestType,
  type Urgency,
} from '@/types/job';
import type { ChatMessage, Conversation } from '@/types/chat';

const CONVERSATION_MAX_OFFERS_PER_SIDE = 3;
const CONVERSATION_MAX_TOTAL_OFFERS = 6;
const CONVERSATION_MAX_MESSAGE_LENGTH = 500;
const CONVERSATION_MAX_AMOUNT = 2_000_000_000;

type FourStepNumber = 1 | 2 | 3 | 4;

const FOUR_STEPS: ReadonlyArray<{
  step: FourStepNumber;
  title: string;
  shortLabel: string;
}> = [
  { step: 1, title: 'Request & Technician', shortLabel: 'Request & Tech' },
  { step: 2, title: 'Booking Fee & Job Creation', shortLabel: 'Booking & Job' },
  { step: 3, title: 'Price Negotiation', shortLabel: 'Negotiation' },
  { step: 4, title: 'Work & Completion', shortLabel: 'Completion' },
];

type JobCreationHandoff = {
  id: string;
  reference: string;
  technicianName: string;
  requestSent: boolean;
  requestError?: string;
};

function FourStepStepper({
  activeStep,
  completedThrough,
  selectedStep,
  onSelectStep,
}: {
  activeStep: FourStepNumber;
  completedThrough: number;
  selectedStep?: FourStepNumber;
  onSelectStep?: (step: FourStepNumber) => void;
}) {
  return (
    <div>
      <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">
        4-step job process (each step must be completed in order)
      </p>
      <div
        className="overflow-x-auto pb-2 pt-2"
        role="group"
        aria-label="4-step job lifecycle"
      >
        <div className="flex min-w-[540px] items-start">
          {FOUR_STEPS.map((item, idx) => {
            const done = item.step <= completedThrough;
            const current = !done && item.step === activeStep;
            const selected = item.step === selectedStep;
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
                      disabled={!onSelectStep}
                      aria-label={`Step ${item.step}: ${item.title}`}
                      aria-pressed={selected}
                      onClick={() => onSelectStep?.(item.step)}
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold disabled:cursor-default',
                        done
                          ? 'bg-emerald-500 text-white'
                          : current
                            ? 'border-2 border-amber-500 bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-400',
                        selected && 'ring-2 ring-brand-600 ring-offset-1',
                      )}
                    >
                      {done ? <Check className="h-4 w-4" aria-hidden /> : item.step}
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
                    disabled={!onSelectStep}
                    aria-pressed={selected}
                    onClick={() => onSelectStep?.(item.step)}
                    className={cn(
                      'mt-1.5 min-h-8 px-1 text-[11px] font-semibold leading-4 disabled:cursor-default',
                      selected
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
    </div>
  );
}

function getCompletedStepsCount(
  job: Job | undefined,
  conversation: Conversation | null,
  handoff: JobCreationHandoff | null,
): number {
  if (!handoff) return 0;
  let completed = 2;
  const priceAgreed =
    conversation?.status === 'agreed' || job?.cooperationStatus === 'CONFIRMED';
  if (priceAgreed) {
    completed = 3;
  }
  if (job?.status === 'COMPLETED') {
    completed = 4;
  }
  return completed;
}

function getActiveFourStep(completedThrough: number): FourStepNumber {
  if (completedThrough <= 2) return 3;
  if (completedThrough === 3) return 4;
  return 4;
}

function getFourStepSummary(
  step: FourStepNumber,
  job: Job | undefined,
  conversation: Conversation | null,
  handoff: JobCreationHandoff,
): string {
  const isPriceAgreed =
    conversation?.status === 'agreed' || job?.cooperationStatus === 'CONFIRMED';
  const workStatus = String(job?.workStatus ?? '').toUpperCase();
  const holdSuffix = job?.workStatusReason ? `: ${job.workStatusReason}` : '';
  const techLabel =
    job?.technician?.name ??
    job?.activeOffer?.technicianName ??
    handoff.technicianName;

  switch (step) {
    case 1:
      return `Step 1 complete: request details and technician (${techLabel}) were selected.`;
    case 2:
      return handoff.requestSent || job?.technician || job?.activeOffer
        ? `Step 2 complete: booking fee confirmed, job ${handoff.reference} created, and request linked to ${techLabel}.`
        : handoff.requestError
          ? `Job ${handoff.reference} created, but technician request needs attention: ${handoff.requestError}`
          : `Job ${handoff.reference} created.`;
    case 3:
      if (!job) return 'Loading negotiation status…';
      if (isPriceAgreed) {
        return `Step 3 complete: price agreed${job.quote ? ` at ${formatMoney(repairTotal(job))}` : ''}.`;
      }
      if (conversation?.status === 'negotiating') {
        return 'Step 3 in progress: propose, counter, accept, or deny an offer in the negotiation panel below.';
      }
      if (conversation?.status === 'declined' || conversation?.status === 'expired') {
        return `Negotiation ${conversation.status}. Select another technician to continue Step 3.`;
      }
      return `Step 3 active: review messages or propose a price with ${techLabel} below.`;
    case 4:
      if (!job) return 'Loading work and completion status…';
      if (job.status === 'COMPLETED') {
        return 'Step 4 complete: job work is finished and completion is confirmed.';
      }
      if (!isPriceAgreed) {
        return 'Locked until Step 3 (Price Negotiation) is completed and a price is agreed.';
      }
      if (workStatus === 'COMPLETED') {
        return 'Technician marked work finished. Confirm job completion below to finish Step 4.';
      }
      if (workStatus === 'IN_PROGRESS') {
        return 'Technician is actively working on the job.';
      }
      if (workStatus === 'ARRIVED') {
        return 'Technician has arrived at the location.';
      }
      if (workStatus === 'HEADING_TO_LOCATION') {
        return 'Technician is on the way to the location.';
      }
      if (workStatus === 'ON_HOLD') {
        return `Work is on hold${holdSuffix}.`;
      }
      return 'Price agreed. Waiting for the technician to travel, perform the work, and mark it finished.';
  }
}

function getCustomerOffersRemaining(conversation: Conversation | null): number {
  if (!conversation) return CONVERSATION_MAX_OFFERS_PER_SIDE;
  let lastTechnicianAcceptance = -1;
  for (let index = conversation.messages.length - 1; index >= 0; index -= 1) {
    if (
      conversation.messages[index].text ===
      'Technician accepted the job request.'
    ) {
      lastTechnicianAcceptance = index;
      break;
    }
  }
  const customerOfferCount = conversation.messages
    .slice(lastTechnicianAcceptance + 1)
    .filter((message) => message.offer?.senderRole === 'customer').length;
  const totalOfferCount =
    conversation.offerCount ??
    conversation.messages.filter((message) => message.offer).length;
  return Math.max(
    0,
    Math.min(
      CONVERSATION_MAX_OFFERS_PER_SIDE - customerOfferCount,
      CONVERSATION_MAX_TOTAL_OFFERS - totalOfferCount,
    ),
  );
}

function formatOfferExpiry(expiresAt?: string | null): string | null {
  if (!expiresAt) return null;
  const expirationTime = Date.parse(expiresAt);
  if (!Number.isFinite(expirationTime)) return null;
  const millisecondsLeft = expirationTime - Date.now();
  if (millisecondsLeft <= 0) return null;
  const hoursLeft = Math.floor(millisecondsLeft / 3_600_000);
  if (hoursLeft >= 1) return `Expires in ${hoursLeft}h`;
  return `Expires in ${Math.max(1, Math.round(millisecondsLeft / 60_000))}m`;
}

function JobJourneyWorkspace({
  handoff,
  selectedStep,
  onSelectStep,
  onActiveStepChange,
}: {
  handoff: JobCreationHandoff;
  selectedStep: FourStepNumber | null;
  onSelectStep: (step: FourStepNumber) => void;
  onActiveStepChange: (step: FourStepNumber) => void;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const jobQuery = useJob(handoff.id, 10_000);
  const conversationQuery = useQuery({
    queryKey: ['admin', 'conversations', 'by-job', handoff.id],
    queryFn: () => chatsApi.getByJobId(handoff.id),
    refetchInterval: 10_000,
    retry: false,
  });

  const [offerAmount, setOfferAmount] = useState('');
  const [offerNotes, setOfferNotes] = useState('');
  const [counterTarget, setCounterTarget] = useState<ChatMessage['offer']>();
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerToAccept, setOfferToAccept] = useState<ChatMessage['offer']>();
  const [decliningOfferId, setDecliningOfferId] = useState<string | null>(null);
  const [confirmingDecline, setConfirmingDecline] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [technicianPickerOpen, setTechnicianPickerOpen] = useState(false);

  const job = jobQuery.data;
  const conversation = conversationQuery.data ?? null;

  const completedThrough = getCompletedStepsCount(job, conversation, handoff);
  const activeStep = getActiveFourStep(completedThrough);
  const viewedStep = selectedStep ?? activeStep;
  const stepMeta = FOUR_STEPS.find((s) => s.step === viewedStep) ?? FOUR_STEPS[2];

  useEffect(() => {
    onActiveStepChange(activeStep);
  }, [activeStep, onActiveStepChange]);

  const isPriceAgreed =
    conversation?.status === 'agreed' || job?.cooperationStatus === 'CONFIRMED';

  const workStatus = String(job?.workStatus ?? '').toUpperCase();

  const pendingOffer = conversation?.messages
    .slice()
    .reverse()
    .find((message) => message.offer?.status === 'PENDING')?.offer;

  const liveCounterTarget = counterTarget
    ? conversation?.messages.find(
        (message) => message.offer?.id === counterTarget.id,
      )?.offer
    : undefined;
  const counterReference =
    liveCounterTarget?.status === 'PENDING' ? liveCounterTarget : undefined;

  const remainingOffers = getCustomerOffersRemaining(conversation);

  const hasAssignedTechnician = Boolean(
    job?.technician || job?.activeOffer || handoff.requestSent,
  );

  const canNegotiate =
    completedThrough >= 2 &&
    !isPriceAgreed &&
    hasAssignedTechnician &&
    job?.status !== 'COMPLETED' &&
    job?.status !== 'CANCELLED' &&
    job?.status !== 'FAILED' &&
    conversation?.status !== 'declined' &&
    conversation?.status !== 'expired';

  const activeOffer = job?.activeOffer;
  const hasActiveTechnicianRequest =
    activeOffer?.status === 'OFFERED' || conversation?.status === 'pending';

  const canChooseTechnician =
    !hasAssignedTechnician &&
    job?.status !== 'COMPLETED' &&
    job?.status !== 'CANCELLED' &&
    job?.status !== 'FAILED';

  const refreshJourney = async () => {
    await Promise.all([jobQuery.refetch(), conversationQuery.refetch()]);
  };

  const sendPriceOffer = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canNegotiate) {
      setActionError('Price negotiation is no longer active for this job.');
      return;
    }
    const targetConversationId = conversation?.id;
    if (!targetConversationId) {
      setActionError(
        'Conversation is not open yet. Wait for the technician to accept or refresh.',
      );
      return;
    }
    const amount = Number(offerAmount.replace(/[^\d]/g, ''));
    if (
      !Number.isInteger(amount) ||
      amount < 1 ||
      amount > CONVERSATION_MAX_AMOUNT
    ) {
      setActionError(
        `Enter a whole amount between 1 and ${CONVERSATION_MAX_AMOUNT.toLocaleString()}.`,
      );
      return;
    }
    if (remainingOffers <= 0) {
      setActionError('You have used all your offers for this negotiation.');
      return;
    }
    const referenceOffer = counterReference ?? pendingOffer;
    if (referenceOffer && amount === referenceOffer.amount) {
      setActionError('That is already the amount on the table.');
      return;
    }
    setPendingAction('send-offer');
    setActionError(null);
    try {
      await chatsApi.sendPriceOffer(targetConversationId, amount, offerNotes);
      setOfferAmount('');
      setOfferNotes('');
      setCounterTarget(undefined);
      setShowOfferForm(false);
      await refreshJourney();
      toast('Price offer sent.', 'success');
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Could not send the price offer.',
      );
    } finally {
      setPendingAction(null);
    }
  };

  const respondToPriceOffer = async (
    offerId: string,
    action: 'accept' | 'decline',
    reason?: string,
  ) => {
    if (!conversation) return;
    setPendingAction(offerId);
    setActionError(null);
    try {
      if (action === 'accept') {
        await chatsApi.acceptPriceOffer(conversation.id, offerId);
      } else {
        await chatsApi.declinePriceOffer(conversation.id, offerId, reason);
      }
      setDecliningOfferId(null);
      setConfirmingDecline(false);
      setOfferToAccept(undefined);
      setDeclineReason('');
      await refreshJourney();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : `Could not ${action} the technician's price offer.`,
      );
    } finally {
      setPendingAction(null);
    }
  };

  const startCounterOffer = (offer: NonNullable<ChatMessage['offer']>) => {
    setCounterTarget(offer);
    setOfferAmount('');
    setOfferNotes('');
    setDecliningOfferId(null);
    setConfirmingDecline(false);
    setActionError(null);
    setShowOfferForm(true);
  };

  const confirmPriceOffer = (offer: NonNullable<ChatMessage['offer']>) => {
    setOfferToAccept(offer);
    setActionError(null);
  };

  const declinePriceOffer = (offerId: string) => {
    const reason = declineReason.trim();
    if (reason.length > CONVERSATION_MAX_MESSAGE_LENGTH) {
      setActionError(
        `The reason must be ${CONVERSATION_MAX_MESSAGE_LENGTH} characters or fewer.`,
      );
      return;
    }
    void respondToPriceOffer(offerId, 'decline', reason || undefined);
  };

  const openPriceOffer = () => {
    setCounterTarget(undefined);
    setOfferAmount('');
    setOfferNotes('');
    setActionError(null);
    setShowOfferForm(true);
  };

  const closeDeclinePrompt = () => {
    setDecliningOfferId(null);
    setConfirmingDecline(false);
    setDeclineReason('');
  };

  const decliningOffer = conversation?.messages.find(
    (message) => message.offer?.id === decliningOfferId,
  )?.offer;

  const changeWorkStatus = async (
    nextStatus: TechnicianWorkStatus,
    reason?: string,
  ) => {
    if (!job || !isPriceAgreed) return;
    setPendingAction('work-status');
    setActionError(null);
    try {
      const updatedJob = await jobsApi.updateWorkStatus(
        job.id,
        nextStatus,
        reason,
      );
      queryClient.setQueryData(jobKeys.detail(job.id), updatedJob);
      await queryClient.invalidateQueries({ queryKey: jobKeys.all });
      await conversationQuery.refetch();
      toast(
        nextStatus === 'HEADING_TO_LOCATION'
          ? "Status updated: I'm on my way."
          : `Work status updated to ${nextStatus.replaceAll('_', ' ')}.`,
        'success',
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Could not update the job work status.',
      );
    } finally {
      setPendingAction(null);
    }
  };

  

  const confirmCompletion = async () => {
    if (!job || !isPriceAgreed) return;
    setPendingAction('confirm-completion');
    setActionError(null);
    try {
      const updatedJob = await jobsApi.confirmCompletion(job.id);
      queryClient.setQueryData(jobKeys.detail(job.id), updatedJob);
      await queryClient.invalidateQueries({ queryKey: jobKeys.all });
      await conversationQuery.refetch();
      toast('Job completion confirmed.', 'success');
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Could not confirm job completion.',
      );
    } finally {
      setPendingAction(null);
    }
  };

  const messages = conversation?.messages ?? [];

  return (
    <div className="space-y-4">
      <FourStepStepper
        activeStep={activeStep}
        completedThrough={completedThrough}
        selectedStep={viewedStep}
        onSelectStep={onSelectStep}
      />

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Step {viewedStep} of 4: {stepMeta.title}
          </p>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => void refreshJourney()}
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            Refresh status
          </Button>
        </div>
        <p className="mt-1 text-sm font-medium text-slate-800">
          {getFourStepSummary(viewedStep, job, conversation, handoff)}
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Completed through step {completedThrough} of 4. Steps advance only as
          negotiation and completion actions succeed.
        </p>
      </div>

      {job?.workStatus === 'ON_HOLD' && (
        <p
          role="status"
          className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-900"
        >
          Work on hold{job.workStatusReason ? `: ${job.workStatusReason}` : ''}.
          The technician can resume when ready.
        </p>
      )}

      {jobQuery.isError && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          Could not refresh job status: {jobQuery.error.message}
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="ml-2"
            onClick={() => void jobQuery.refetch()}
          >
            <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden />
            Retry
          </Button>
        </p>
      )}

      {/* Step 3: Price Negotiation & Chat */}
      {canNegotiate && (
        <section className="rounded-xl border border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-brand-600" aria-hidden />
              <h3 className="text-sm font-semibold text-slate-900">
                Step 3: Price negotiation &amp; chat
              </h3>
            </div>
            {!pendingOffer && (
              <Button
                type="button"
                size="sm"
                onClick={openPriceOffer}
                disabled={
                  remainingOffers <= 0 ||
                  pendingAction !== null ||
                  !conversation
                }
              >
                <Tag className="mr-1.5 h-4 w-4" aria-hidden />
                Propose price
              </Button>
            )}
          </div>
          <div className="space-y-3 p-4">
            <p className="text-xs text-slate-500">
              Repair and labour price only; the booking fee is separate. You can
              send {remainingOffers} more offer
              {remainingOffers === 1 ? '' : 's'} in this negotiation.
            </p>
            {conversation?.status !== 'negotiating' && (
              <p className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
                {hasActiveTechnicianRequest
                  ? `Request sent to ${activeOffer?.technicianName ?? handoff.technicianName}. You can propose a price or wait for their acceptance.`
                  : `Negotiation status: ${conversation?.status ?? 'waiting for chat sync'}.`}
              </p>
            )}
            {pendingOffer?.senderRole === 'customer' && (
              <p className="text-sm text-slate-600">
                Your offer is with the technician. You can continue when they
                respond.
              </p>
            )}
            {messages.length === 0 ? (
              <p className="text-sm text-slate-500">
                No messages yet. Click <strong>Propose price</strong> to send an
                initial repair and labour offer.
              </p>
            ) : (
              <ol className="max-h-64 space-y-3 overflow-y-auto">
                {messages.map((message: ChatMessage) => {
                  const offer = message.offer;
                  if (offer) {
                    const isMine = offer.senderRole === 'customer';
                    const wasCountered = messages.some(
                      (other) =>
                        other.offer &&
                        other.id !== message.id &&
                        Date.parse(other.at) > Date.parse(message.at),
                    );
                    const effectiveStatus =
                      offer.status === 'PENDING' && wasCountered
                        ? 'SUPERSEDED'
                        : offer.status;
                    const canRespond = effectiveStatus === 'PENDING' && !isMine;
                    const isSupersededOrDeclined =
                      effectiveStatus === 'SUPERSEDED' ||
                      effectiveStatus === 'DECLINED' ||
                      effectiveStatus === 'EXPIRED';
                    const statusLabel =
                      effectiveStatus === 'ACCEPTED'
                        ? 'Agreed'
                        : effectiveStatus === 'DECLINED'
                          ? 'Denied'
                          : effectiveStatus === 'SUPERSEDED'
                            ? wasCountered
                              ? 'Countered'
                              : 'Withdrawn'
                            : effectiveStatus === 'EXPIRED'
                              ? 'Expired'
                              : 'Pending';
                    const statusBadgeTone =
                      effectiveStatus === 'ACCEPTED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : effectiveStatus === 'PENDING'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-slate-100 text-slate-500';
                    const expiresIn = formatOfferExpiry(offer.expiresAt);
                    return (
                      <li
                        key={message.id}
                        className={cn(
                          'rounded-xl border p-3',
                          effectiveStatus === 'PENDING'
                            ? 'border-amber-300 bg-amber-50/30'
                            : effectiveStatus === 'ACCEPTED'
                              ? 'border-emerald-300 bg-emerald-50/30'
                              : 'border-slate-200 bg-slate-50/60',
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-medium text-slate-500">
                            {isMine
                              ? 'Your price offer'
                              : `Price offer from ${message.senderName ?? 'the technician'}`}
                          </p>
                          <span
                            className={cn(
                              'rounded-full px-2 py-0.5 text-xs font-semibold',
                              statusBadgeTone,
                            )}
                          >
                            {statusLabel}
                          </span>
                        </div>
                        <p
                          className={cn(
                            'mt-2 text-xl font-bold',
                            isSupersededOrDeclined
                              ? 'text-slate-400 line-through decoration-2'
                              : 'text-slate-900',
                          )}
                        >
                          {offer.currency} {offer.amount.toLocaleString()}
                        </p>
                        <p className="text-xs text-slate-500">
                          Repair and labour price · booking fee is separate
                        </p>
                        {offer.notes && (
                          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                            {offer.notes}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap gap-1 text-xs text-slate-500">
                          <span>{new Date(message.at).toLocaleString()}</span>
                          {expiresIn && effectiveStatus === 'PENDING' && (
                            <span>· {expiresIn}</span>
                          )}
                          {effectiveStatus === 'PENDING' && isMine && (
                            <span>· Waiting for a response</span>
                          )}
                        </div>
                        {canRespond && decliningOfferId !== offer.id && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Button
                              type="button"
                              size="sm"
                              disabled={pendingAction !== null}
                              loading={pendingAction === offer.id}
                              onClick={() => confirmPriceOffer(offer)}
                            >
                              Accept
                            </Button>
                            {remainingOffers > 0 && (
                              <Button
                                type="button"
                                size="sm"
                                variant="secondary"
                                disabled={pendingAction !== null}
                                onClick={() => startCounterOffer(offer)}
                              >
                                Counter-offer
                              </Button>
                            )}
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              disabled={pendingAction !== null}
                              onClick={() => {
                                setDecliningOfferId(offer.id);
                                setConfirmingDecline(false);
                                setDeclineReason('');
                                setActionError(null);
                              }}
                            >
                              Deny
                            </Button>
                          </div>
                        )}
                      </li>
                    );
                  }
                  return (
                    <li
                      key={message.id}
                      className="rounded-lg bg-slate-50 p-3 text-sm"
                    >
                      <p className="text-xs font-medium text-slate-500">
                        {message.senderName ??
                          (message.sender === 'technician'
                            ? 'Technician'
                            : message.sender === 'customer'
                              ? 'Customer'
                              : message.sender === 'admin'
                                ? 'Fundi Admin'
                                : 'System')}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-slate-800">
                        {message.text}
                      </p>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </section>
      )}

      {/* Step 4 & Status Card */}
      {job && !canNegotiate && (
        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-900">
            {job.status === 'COMPLETED'
              ? 'Step 4 complete: Job finished'
              : isPriceAgreed
                ? 'Step 4: Work progress & completion'
                : 'Technician assignment & status'}
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            {job.status === 'COMPLETED'
              ? 'Job completion is confirmed.'
              : job.workStatus === 'COMPLETED'
                ? 'The technician finished the work. Confirm completion to finish Step 4.'
                : conversation?.status === 'declined'
                  ? 'The technician declined the request. Select another technician to continue.'
                  : conversation?.status === 'expired'
                    ? 'This technician request expired. Select another technician to continue.'
                    : job.workStatus === 'HEADING_TO_LOCATION'
                      ? 'Technician is on the way.'
                      : job.workStatus === 'ARRIVED'
                        ? 'Technician has arrived.'
                        : job.workStatus === 'IN_PROGRESS'
                          ? 'Technician has started the work.'
                          : job.workStatus === 'ON_HOLD'
                            ? `Technician has put the work on hold${job.workStatusReason ? `: ${job.workStatusReason}` : ''}.`
                            : isPriceAgreed
                              ? 'Price agreed. Waiting for the technician to travel, start work, and mark it finished.'
                              : 'Select a technician to send the request and begin negotiation.'}
          </p>
          {isPriceAgreed && job.status !== 'COMPLETED' && (
            <div className="mt-3 flex flex-wrap gap-2">
              {(workStatus === '' || workStatus === 'PENDING') && (
                <Button
                  type="button"
                  loading={pendingAction === 'work-status'}
                  disabled={pendingAction !== null}
                  onClick={() => void changeWorkStatus('HEADING_TO_LOCATION')}
                >
                  I&apos;m on my way
                </Button>
              )}
              {workStatus === 'HEADING_TO_LOCATION' && (
                <>
                  <Button
                    type="button"
                    loading={pendingAction === 'work-status'}
                    disabled={pendingAction !== null}
                    onClick={() => void changeWorkStatus('ARRIVED')}
                  >
                    Mark arrived
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={pendingAction !== null}
                    onClick={() =>
                      void changeWorkStatus('ON_HOLD', 'Paused during travel')
                    }
                  >
                    Put on hold
                  </Button>
                </>
              )}
              {workStatus === 'ARRIVED' && (
                <>
                  <Button
                    type="button"
                    loading={pendingAction === 'work-status'}
                    disabled={pendingAction !== null}
                    onClick={() => void changeWorkStatus('IN_PROGRESS')}
                  >
                    Start work
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={pendingAction !== null}
                    onClick={() =>
                      void changeWorkStatus(
                        'ON_HOLD',
                        'Paused before starting',
                      )
                    }
                  >
                    Put on hold
                  </Button>
                </>
              )}
              {workStatus === 'IN_PROGRESS' && (
                <>
                  <Button
                    type="button"
                    loading={pendingAction === 'work-status'}
                    disabled={pendingAction !== null}
                    onClick={() => void changeWorkStatus('COMPLETED')}
                  >
                    Finish work
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={pendingAction !== null}
                    onClick={() =>
                      void changeWorkStatus('ON_HOLD', 'Paused during work')
                    }
                  >
                    Put on hold
                  </Button>
                </>
              )}
              {workStatus === 'ON_HOLD' && (
                <Button
                  type="button"
                  loading={pendingAction === 'work-status'}
                  disabled={pendingAction !== null}
                  onClick={() => void changeWorkStatus('IN_PROGRESS')}
                >
                  Resume
                </Button>
              )}
              {workStatus === 'COMPLETED' && (
                <Button
                  type="button"
                  loading={pendingAction === 'confirm-completion'}
                  disabled={pendingAction !== null}
                  onClick={() => void confirmCompletion()}
                >
                  Confirm job completion
                </Button>
              )}
            </div>
          )}
          {canChooseTechnician && (
            <Button
              type="button"
              variant="secondary"
              className="mt-3"
              onClick={() => setTechnicianPickerOpen(true)}
            >
              {conversation?.status === 'declined' ||
              conversation?.status === 'expired'
                ? 'Choose another technician'
                : 'Choose technician and send request'}
            </Button>
          )}
        </section>
      )}

      {actionError && (
        <p
          className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
          role="alert"
        >
          {actionError}
        </p>
      )}

      {job && (
        <ReassignDialog
          job={job}
          open={technicianPickerOpen}
          onClose={() => {
            setTechnicianPickerOpen(false);
            void refreshJourney();
          }}
        />
      )}

      <Modal
        open={showOfferForm}
        onClose={() => {
          setShowOfferForm(false);
          setCounterTarget(undefined);
          setActionError(null);
        }}
        title={counterReference ? 'Counter-offer' : 'Propose a price'}
        description={
          counterReference
            ? `Current offer: ${counterReference.currency} ${counterReference.amount.toLocaleString()}. Your counter replaces it.`
            : 'This is the repair and labour price, separate from the booking fee.'
        }
      >
        <form
          className="space-y-4"
          onSubmit={(event) => void sendPriceOffer(event)}
        >
          <p className="text-sm text-slate-500">
            You can send {remainingOffers} more offer
            {remainingOffers === 1 ? '' : 's'}.
          </p>
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>Amount in {conversation?.currency ?? 'RWF'}</span>
            <input
              type="number"
              min="1"
              max={CONVERSATION_MAX_AMOUNT}
              step="1"
              value={offerAmount}
              onChange={(event) => {
                setOfferAmount(event.target.value);
                setActionError(null);
              }}
              placeholder={`Amount in ${conversation?.currency ?? 'RWF'}`}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              autoFocus
              required
            />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>Note (optional, e.g. includes parts)</span>
            <textarea
              value={offerNotes}
              maxLength={CONVERSATION_MAX_MESSAGE_LENGTH}
              onChange={(event) => {
                setOfferNotes(event.target.value);
                setActionError(null);
              }}
              className="min-h-20 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            />
          </label>
          {actionError && (
            <p className="text-sm text-rose-700" role="alert">
              {actionError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowOfferForm(false);
                setCounterTarget(undefined);
                setActionError(null);
              }}
              disabled={pendingAction !== null}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={pendingAction !== null || !offerAmount}
              loading={pendingAction === 'send-offer'}
            >
              {counterReference ? 'Send counter-offer' : 'Send offer'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(offerToAccept)}
        onClose={() => setOfferToAccept(undefined)}
        title="Agree on this price?"
        description={
          offerToAccept
            ? `${offerToAccept.currency} ${offerToAccept.amount.toLocaleString()} becomes the agreed repair price and confirms the job straight away. The booking fee is separate and is used up. Pulling out is no longer possible after this.`
            : undefined
        }
      >
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setOfferToAccept(undefined)}
            disabled={pendingAction !== null}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!offerToAccept || pendingAction !== null}
            loading={Boolean(offerToAccept && pendingAction === offerToAccept.id)}
            onClick={() => {
              if (offerToAccept) {
                void respondToPriceOffer(offerToAccept.id, 'accept');
              }
            }}
          >
            Agree &amp; confirm
          </Button>
        </div>
        {actionError && (
          <p className="mt-3 text-sm text-rose-700" role="alert">
            {actionError}
          </p>
        )}
      </Modal>

      <Modal
        open={Boolean(decliningOffer)}
        onClose={() => {
          if (pendingAction === null) closeDeclinePrompt();
        }}
        title="Deny this offer?"
        description={
          confirmingDecline
            ? 'Denying rejects only this offer; the negotiation stays open. Add a reason to help the technician (optional).'
            : remainingOffers > 0
              ? 'Denying rejects only this offer; the negotiation stays open. You can send another offer or counter-offer while you have offers remaining.'
              : 'Denying rejects only this offer; the negotiation stays open. Wait for the technician to make another offer.'
        }
      >
        {confirmingDecline ? (
          <div className="space-y-3">
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              <span>Reason (optional)</span>
              <textarea
                value={declineReason}
                maxLength={CONVERSATION_MAX_MESSAGE_LENGTH}
                onChange={(event) => {
                  setDeclineReason(event.target.value);
                  setActionError(null);
                }}
                placeholder="Why is this price not acceptable?"
                className="min-h-20 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </label>
            {actionError && (
              <p className="text-sm text-rose-700" role="alert">
                {actionError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setConfirmingDecline(false)}
                disabled={pendingAction !== null}
              >
                Back
              </Button>
              <Button
                type="button"
                variant="danger"
                disabled={!decliningOffer || pendingAction !== null}
                loading={Boolean(
                  decliningOffer && pendingAction === decliningOffer.id,
                )}
                onClick={() => {
                  if (decliningOffer) declinePriceOffer(decliningOffer.id);
                }}
              >
                Deny
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={closeDeclinePrompt}
            >
              Keep negotiating
            </Button>
            {remainingOffers > 0 && decliningOffer && (
              <Button
                type="button"
                onClick={() => startCounterOffer(decliningOffer)}
              >
                Counter instead
              </Button>
            )}
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                setConfirmingDecline(true);
                setDeclineReason('');
                setActionError(null);
              }}
            >
              Deny
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}

type TechnicianSort = 'nearest' | 'rating' | 'jobs';
type MobileMoneyProvider = 'MTN' | 'AIRTEL';

const MAX_PHOTOS = 5;
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const CUSTOM_SERVICE_VALUE = '__OTHER__';

const EMPTY: JobFormInput = {
  customerId: '',
  paymentId: '',
  phoneVerificationId: '',
  partyType: 'customer',
  requestType: 'NORMAL',
  service: '',
  otherServiceName: '',
  problem: '',
  urgency: 'NORMAL',
  location: '',
  latitude: 0,
  longitude: 0,
};

type Errors = Partial<Record<keyof JobFormInput, string>>;

function roundCoord(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

function cleanLocation(loc?: string | null): string {
  const trimmed = loc?.trim() ?? '';
  return trimmed === '—' || trimmed === '-' ? '' : trimmed;
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('250') && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.startsWith('0') && digits.length === 10) {
    return `+250${digits.slice(1)}`;
  }
  return raw.trim();
}

function isConfirmedBookingPayment(
  payment: BookingPayment,
  customerId: string,
  serviceCategoryId?: string,
  requestType?: JobRequestType,
  expectedPaymentId?: string,
): boolean {
  const statusOk = payment.status === 'VALID' || payment.status === 'RESUMED';
  if (!statusOk || payment.jobId !== null) return false;
  if (
    !Number.isFinite(Date.parse(payment.validUntil)) ||
    Date.parse(payment.validUntil) <= Date.now()
  ) {
    return false;
  }
  if (expectedPaymentId && payment.id !== expectedPaymentId) return false;
  if (!customerId || payment.customerId !== customerId) return false;
  if (serviceCategoryId && payment.serviceCategoryId !== serviceCategoryId) {
    return false;
  }
  if (requestType && payment.requestType !== requestType) return false;
  return true;
}

function distanceKm(
  lat1: number,
  lon1: number,
  lat2?: number,
  lon2?: number,
): number | null {
  if (
    typeof lat2 !== 'number' ||
    typeof lon2 !== 'number' ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lon2) ||
    (lat1 === 0 && lon1 === 0) ||
    (lat2 === 0 && lon2 === 0)
  ) {
    return null;
  }
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function validateDetailsStep(input: JobFormInput, isNew: boolean): Errors {
>>>>>>> Stashed changes
  const errors: Errors = {};
  if (isNew && !input.customerId) {
    errors.customerId = 'Choose a technician.';
  }
<<<<<<< Updated upstream
  if (!input.service) errors.service = 'Choose a service.';
  if (input.problem.trim().length < 5) errors.problem = 'Describe the problem in a few words.';
  if (input.location.trim().length < 3) errors.location = 'Enter where the technician should go.';
  return errors;
}

/** Create a job for a technician, or edit `job` before its visit fee is paid. */
export function JobFormDialog({ open, onClose, job }: { open: boolean; onClose: () => void; job?: Job }) {
=======
  const isCustomService = !isNew && input.service === CUSTOM_SERVICE_VALUE;
  if (isCustomService) {
    const customName = (input.otherServiceName ?? '').trim();
    if (customName.length < 2 || customName.length > 80) {
      errors.otherServiceName =
        'Enter a custom service name (2-80 characters).';
    }
  } else if (!input.service) {
    errors.service = 'Choose a service.';
  }
  if (input.problem.trim().length < 10 || input.problem.trim().length > 5000) {
    errors.problem = 'Describe the problem in 10-5000 characters.';
  }
  if (cleanLocation(input.location).length < 3) {
    errors.location = 'Enter where the technician should go.';
  }
  if (
    !Number.isFinite(input.latitude) ||
    input.latitude < -90 ||
    input.latitude > 90
  ) {
    errors.latitude = 'Enter a valid latitude between -90 and 90.';
  }
  if (
    !Number.isFinite(input.longitude) ||
    input.longitude < -180 ||
    input.longitude > 180
  ) {
    errors.longitude = 'Enter a valid longitude between -180 and 180.';
  }
  return errors;
}

function validate(input: JobFormInput, isNew: boolean): Errors {
  return validateDetailsStep(input, isNew);
}

function RequiredLabel({
  text,
  filled,
}: {
  text: string;
  filled: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span>
        {text} <span className="text-rose-600" aria-hidden>*</span>
      </span>
      {filled ? (
        <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
          Filled
        </span>
      ) : (
        <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
          Required
        </span>
      )}
    </span>
  );
}

const STEP1_LABELS: Partial<Record<keyof JobFormInput, string>> = {
  customerId: 'Customer',
  service: 'Service',
  otherServiceName: 'Custom service name',
  problem: 'Problem description (min 10 chars)',
  location: 'Service address',
  latitude: 'Latitude',
  longitude: 'Longitude',
};

type JobFormInput = Omit<JobInput, 'service'> & {
  service: string;
  otherServiceName?: string;
  requestType: JobRequestType;
  location: string;
  latitude: number;
  longitude: number;
};

export function JobFormDialog({
  open,
  onClose,
  job,
}: {
  open: boolean;
  onClose: () => void;
  job?: Job;
}) {
>>>>>>> Stashed changes
  const id = useId();
  const queryClient = useQueryClient();
  const toast = useToast();
  const create = useCreateJob();
  const proposeSelectedTechnician = useProposeTechnician();
  const update = useUpdateJob();
<<<<<<< Updated upstream
  const technicians = useTechnicians({ status: 'active', sort: 'name', pageSize: 100 });
  const services = useServices();
  const [input, setInput] = useState<JobInput>(EMPTY);
  const [serviceCategory, setServiceCategory] = useState<ServiceGroup | ''>('');
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTouched(false);
    setInput(
      job
        ? {
            customerId: job.customer.id,
            partyType: 'customer',
            service: job.service,
            problem: job.problem,
            urgency: job.urgency,
            location: job.location,
          }
        : EMPTY,
    );
    setServiceCategory('');
  }, [open, job]);

  useEffect(() => {
    if (!open || !job || !services.data) return;
    const jobService = services.data.find((service) => service.name === job.service);
    if (jobService) setServiceCategory(jobService.category ?? getServiceGroup(jobService.name));
  }, [open, job, services.data]);

  const isNew = !job;
  const errors = touched ? validate(input, isNew) : {};
  const saving = create.isPending || update.isPending;
  const set = <K extends keyof JobInput>(key: K, value: JobInput[K]) => setInput((v) => ({ ...v, [key]: value }));

  // Hidden services cannot get new jobs, but an existing job keeps its own service in the list.
  const serviceOptions = (services.data ?? []).filter((s) => s.isActive || s.name === job?.service);
  const categoryServiceOptions = serviceOptions.filter(
    (service) => (service.category ?? getServiceGroup(service.name)) === serviceCategory,
  );
  const selected = serviceOptions.find((s) => s.name === input.service);
  const fee = selected && (input.urgency === 'Emergency' ? selected.emergencyVisitFee : selected.visitFee);

  const accountOptions = technicians.data?.items;
  const chooseAccount = (accountId: string) => {
    const account = accountOptions?.find((item) => item.id === accountId);
    // Start from the selected user's saved location; the admin can still change it.
    setInput((v) => ({ ...v, customerId: accountId, location: v.location || account?.location || '' }));
=======
  const submitAdminPaymentClaim = useSubmitAdminPaymentClaim();
  const services = useServices();
  const customers = useCustomers({ page: 1, pageSize: 100 });
  const techniciansQuery = useTechnicians({ page: 1, pageSize: 100 });
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const isNew = !job;
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [input, setInput] = useState<JobFormInput>(EMPTY);
  const [serviceCategory, setServiceCategory] = useState<ServiceGroup | ''>('');
  const [touched, setTouched] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationNote, setLocationNote] = useState<string | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [video, setVideo] = useState<File | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [selectedTechnicianId, setSelectedTechnicianId] = useState<string>('');
  const [techSort, setTechSort] = useState<TechnicianSort>('nearest');
  const [techSearch, setTechSearch] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [minRatingOnly, setMinRatingOnly] = useState(false);
  const [provider, setProvider] = useState<MobileMoneyProvider>('MTN');
  const [payerPhone, setPayerPhone] = useState('');
  const [manualPaymentId, setManualPaymentId] = useState('');
  const [claimId, setClaimId] = useState<string>();
  const [claimSubmitted, setClaimSubmitted] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [createdJob, setCreatedJob] = useState<JobCreationHandoff | null>(null);
  const [selectedStep, setSelectedStep] = useState<FourStepNumber | null>(null);
  const [activeStep, setActiveStep] = useState<FourStepNumber>(3);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [autoCreateRequested, setAutoCreateRequested] = useState(false);

  const verifiedClaimIdRef = useRef<string | null>(null);
  const handledClaimStatusRef = useRef<string | null>(null);
  const autoCreateStartedRef = useRef(false);
  const saveInFlightRef = useRef(false);
  const initializedOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      initializedOpenRef.current = false;
      return;
    }
    if (initializedOpenRef.current) return;
    initializedOpenRef.current = true;
    if (isNew && claimId && claimSubmitted) {
      setStep(3);
      setPaymentModalOpen(false);
      return;
    }
    setStep(1);
    setTouched(false);
    setPaymentModalOpen(false);
    setLocationNote(null);
    setPhotos([]);
    setVideo(null);
    setMediaError(null);
    setSelectedTechnicianId(job?.technician?.id ?? '');
    setTechSort('nearest');
    setTechSearch('');
    setOnlyAvailable(true);
    setMinRatingOnly(false);
    setProvider('MTN');
    setPayerPhone('');
    setManualPaymentId('');
    setClaimId(undefined);
    setClaimSubmitted(false);
    setPaymentConfirmed(false);
    setCreatedJob(null);
    setSelectedStep(null);
    setActiveStep(3);
    setPaymentError(null);
    setCheckingPayment(false);
    setAutoCreateRequested(false);
    verifiedClaimIdRef.current = null;
    handledClaimStatusRef.current = null;
    autoCreateStartedRef.current = false;
    saveInFlightRef.current = false;

    if (job) {
      const jobRecord = job as unknown as Record<string, unknown>;
      const rawPaymentId =
        typeof jobRecord.paymentId === 'string' ? jobRecord.paymentId : '';
      const rawRequestType =
        jobRecord.requestType === 'SOS' || jobRecord.requestType === 'NORMAL'
          ? jobRecord.requestType
          : 'NORMAL';
      const rawServiceCategory =
        typeof jobRecord.serviceCategory === 'string'
          ? jobRecord.serviceCategory
          : undefined;
      const rawLatitude =
        typeof jobRecord.latitude === 'number' ? jobRecord.latitude : 0;
      const rawLongitude =
        typeof jobRecord.longitude === 'number' ? jobRecord.longitude : 0;
      setInput({
        customerId: job.customer.id,
        paymentId: rawPaymentId,
        phoneVerificationId: '',
        partyType: 'customer',
        requestType: rawRequestType,
        service: job.service,
        otherServiceName: '',
        problem: job.problem,
        urgency: job.urgency,
        location: cleanLocation(job.location),
        latitude: rawLatitude,
        longitude: rawLongitude,
      });
      setManualPaymentId(rawPaymentId);
      setServiceCategory(
        getServiceGroup(rawServiceCategory ?? job.service) ?? '',
      );
      if (rawPaymentId) {
        setClaimSubmitted(true);
        setPaymentConfirmed(true);
      }
    } else {
      setInput(EMPTY);
      setServiceCategory('');
    }
  }, [claimId, claimSubmitted, isNew, job, open]);

  const saving =
    create.isPending || proposeSelectedTechnician.isPending || update.isPending;
  const errors = touched ? validate(input, isNew) : {};
  const step1Errors = validateDetailsStep(input, isNew);
  const step1Complete = Object.keys(step1Errors).length === 0;

  const set = useCallback(
    <K extends keyof JobFormInput>(key: K, value: JobFormInput[K]) => {
      setInput((current) => ({ ...current, [key]: value }));
    },
    [],
  );

const isFieldMissing = (field: keyof JobFormInput): boolean => {
    const showMissing = touched || Object.keys(step1Errors).length > 0;
    if (!showMissing) return false;
    switch (field) {
      case 'customerId':
        return isNew && !input.customerId.trim();
      case 'service':
        return input.service === CUSTOM_SERVICE_VALUE
          ? !isNew && (input.otherServiceName ?? '').trim().length < 2
          : !input.service.trim();
      case 'problem':
        return input.problem.trim().length < 10;
      case 'location':
        return cleanLocation(input.location).length < 3;
      case 'latitude':
        return (
          !Number.isFinite(input.latitude) ||
          input.latitude < -90 ||
          input.latitude > 90
        );
      case 'longitude':
        return (
          !Number.isFinite(input.longitude) ||
          input.longitude < -180 ||
          input.longitude > 180
        );
      default:
        return false;
    }
  };

  const handleRequestTypeChange = (nextType: JobRequestType) => {
    setInput((current) => ({
      ...current,
      requestType: nextType,
      urgency:
        nextType === 'SOS'
          ? 'URGENT'
          : current.urgency === 'URGENT'
            ? 'NORMAL'
            : current.urgency,
    }));
    setClaimId(undefined);
    setClaimSubmitted(false);
    setPaymentConfirmed(false);
    setAutoCreateRequested(false);
    set('paymentId', '');
  };

  const handleUseCurrentLocation = () => {
    setLocationNote(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationNote('Geolocation is not supported in this browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = roundCoord(position.coords.latitude);
        const lng = roundCoord(position.coords.longitude);
        setInput((current) => ({
          ...current,
          latitude: lat,
          longitude: lng,
          location:
            cleanLocation(current.location) || `Current GPS (${lat}, ${lng})`,
        }));
        setLocationNote(`Current GPS location set (${lat}, ${lng}).`);
        setLocating(false);
      },
      (err) => {
        setLocationNote(
          err.message ||
            'Could not read current location. Enter address or coordinates manually.',
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setMediaError(null);
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    const remainingSlots = MAX_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setMediaError(`Maximum of ${MAX_PHOTOS} photos allowed.`);
      event.target.value = '';
      return;
    }
    const validNext: File[] = [];
    for (const file of files.slice(0, remainingSlots)) {
      if (!file.type.startsWith('image/')) {
        setMediaError(`"${file.name}" is not a valid image file.`);
        continue;
      }
      if (file.size > MAX_PHOTO_BYTES) {
        setMediaError(`"${file.name}" exceeds the 10 MB photo limit.`);
        continue;
      }
      validNext.push(file);
    }
    if (files.length > remainingSlots) {
      setMediaError(`Only ${MAX_PHOTOS} photos can be attached.`);
    }
    setPhotos((prev) => [...prev, ...validNext]);
    event.target.value = '';
  };

  const handleVideoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setMediaError(null);
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setMediaError(`"${file.name}" is not a valid video file.`);
      event.target.value = '';
      return;
    }
    if (file.size > MAX_VIDEO_BYTES) {
      setMediaError(`"${file.name}" exceeds the 50 MB video limit.`);
      event.target.value = '';
      return;
    }
    setVideo(file);
    event.target.value = '';
  };

  const serviceOptions = (services.data ?? []).filter(
    (service) => service.isActive || service.name === job?.service,
  );
  const serviceCategories: readonly ServiceGroup[] = SERVICE_GROUPS;
  const categoryServiceOptions = serviceCategory
    ? serviceOptions.filter(
        (service) =>
          getServiceGroup(service.category ?? service.name) === serviceCategory,
      )
    : [];
  const selectedService = serviceOptions.find(
    (service) => service.name === input.service,
  );

  const matchingTechniciansQuery = useQuery({
    queryKey: [
      'jobs',
      'matching-technicians',
      selectedService?.id,
      input.latitude,
      input.longitude,
    ],
    queryFn: () =>
      jobsApi.matchingTechnicians({
        serviceCategoryId: selectedService!.id,
        latitude: input.latitude,
        longitude: input.longitude,
      }),
    enabled:
      open &&
      isNew &&
      step === 2 &&
      Boolean(selectedService?.id) &&
      Number.isFinite(input.latitude) &&
      Number.isFinite(input.longitude),
    staleTime: 30_000,
  });

  const quoteQuery = usePaymentQuote(
    selectedService?.id,
    input.requestType,
    open && isNew && step === 3 && Boolean(selectedService?.id),
  );
  const adminPaymentClaim = useAdminPaymentClaim(
    claimId,
    open && claimSubmitted,
  );

  const fee =
    quoteQuery.data?.customerTotal ?? selectedService?.visitFee ?? 3500;
  const feeDisplay = formatMoney(fee);
  const accountOptions = customers.data?.items;
  const selectedCustomer = accountOptions?.find(
    (item) => item.id === input.customerId,
  );

  const rankedTechnicians = useMemo(() => {
    const items = techniciansQuery.data?.items ?? [];
    const matchesById = new Map(
      (matchingTechniciansQuery.data ?? []).map((match) => [
        match.technicianId,
        match,
      ]),
    );
    const q = techSearch.trim().toLowerCase();
    const filtered = items
      .flatMap((tech) => {
        const matchingTechnician = matchesById.get(tech.id);
        if (!matchingTechnician) return [];
        const techRecord = tech as unknown as Record<string, unknown>;
        const techLat =
          typeof techRecord.latitude === 'number'
            ? techRecord.latitude
            : typeof techRecord.lat === 'number'
              ? techRecord.lat
              : undefined;
        const techLng =
          typeof techRecord.longitude === 'number'
            ? techRecord.longitude
            : typeof techRecord.lng === 'number'
              ? techRecord.lng
              : undefined;
        const specialty =
          typeof techRecord.service === 'string'
            ? techRecord.service
            : typeof techRecord.specialty === 'string'
              ? techRecord.specialty
              : typeof techRecord.skill === 'string'
                ? techRecord.skill
                : Array.isArray(techRecord.services)
                  ? techRecord.services
                      .filter((s): s is string => typeof s === 'string')
                      .join(', ')
                  : '';
        const dist = distanceKm(
          input.latitude,
          input.longitude,
          techLat,
          techLng,
        );
        const rating = typeof tech.rating === 'number' ? tech.rating : 0;
        const jobsCount =
          typeof tech.jobsCompleted === 'number' ? tech.jobsCompleted : 0;
        const isAvailable = matchingTechnician.availabilityStatus === 'ONLINE';
        return [
          {
            tech,
            specialty,
            availabilityStatus: matchingTechnician.availabilityStatus,
            dist,
            rating,
            jobsCount,
            isAvailable,
          },
        ];
      })
      .filter((entry) => {
        if (onlyAvailable && !entry.isAvailable) return false;
        if (minRatingOnly && entry.rating < 4) return false;
        if (!q) return true;
        const haystack =
          `${entry.tech.name ?? ''} ${entry.specialty} ${cleanLocation(entry.tech.location)}`.toLowerCase();
        return haystack.includes(q);
      });
    filtered.sort((a, b) => {
      if (techSort === 'rating') return b.rating - a.rating;
      if (techSort === 'jobs') return b.jobsCount - a.jobsCount;
      if (a.dist !== null && b.dist !== null) return a.dist - b.dist;
      if (a.dist !== null) return -1;
      if (b.dist !== null) return 1;
      return b.rating - a.rating;
    });
    return filtered;
  }, [
    techniciansQuery.data?.items,
    techSearch,
    onlyAvailable,
    minRatingOnly,
    techSort,
    input.latitude,
    input.longitude,
    matchingTechniciansQuery.data,
  ]);

  const chosenTechnicianEntry = rankedTechnicians.find(
    (item) => item.tech.id === selectedTechnicianId,
  );
  const selectedTechnicianMatch = matchingTechniciansQuery.data?.find(
    (match) => match.technicianId === selectedTechnicianId,
  );
  const selectedTechnician = techniciansQuery.data?.items.find(
    (technician) => technician.id === selectedTechnicianId,
  );

  useEffect(() => {
    if (
      selectedTechnicianId &&
      matchingTechniciansQuery.data &&
      !matchingTechniciansQuery.data.some(
        (match) => match.technicianId === selectedTechnicianId,
      )
    ) {
      setSelectedTechnicianId('');
    }
  }, [matchingTechniciansQuery.data, selectedTechnicianId]);

  const chooseAccount = (accountId: string) => {
    const account = accountOptions?.find((item) => item.id === accountId);
    const accountLoc = cleanLocation(account?.location);
    setInput((current) => ({
      ...current,
      customerId: accountId,
      location: cleanLocation(current.location) || accountLoc,
    }));
    setClaimId(undefined);
    setPaymentConfirmed(false);
    setClaimSubmitted(false);
    setAutoCreateRequested(false);
    set('paymentId', '');
>>>>>>> Stashed changes
  };

  const goToReviewAndTechnicians = () => {
    setTouched(true);
<<<<<<< Updated upstream
    if (Object.keys(validate(input, isNew)).length > 0) return;
    if (job) {
      const { service, problem, urgency, location } = input;
      update.mutate(
        { id: job.id, input: { service, problem, urgency, location } },
=======
    if (!step1Complete) return;
    setStep(2);
  };

  const goToPaymentStep = () => {
    if (!selectedTechnicianId || !selectedTechnicianMatch) {
      toast('Choose a technician first before continuing to payment.', 'error');
      return;
    }
    setStep(3);
  };

  const verifyAdminPaymentConfirmation = useCallback(
    async (
      showToastOnResult = true,
      expectedClaimId?: string,
    ): Promise<boolean> => {
      setCheckingPayment(true);
      setPaymentError(null);
      try {
        const [paymentsList, claimsList] = await Promise.all([
          paymentsApi.list(),
          paymentsApi.listClaims(),
        ]);
        void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
        const approvedClaim = claimsList.find(
          (c) =>
            c.status === 'APPROVED' &&
            (expectedClaimId ? c.id === expectedClaimId : true) &&
            (!input.customerId || c.customerId === input.customerId) &&
            (!selectedService?.id ||
              c.serviceCategoryId === selectedService.id) &&
            c.requestType === input.requestType,
        );
        const linkedPaymentId =
          approvedClaim?.bookingPaymentId ?? approvedClaim?.bookingPayment?.id;
        const explicitId =
          manualPaymentId.trim() || input.paymentId?.trim() || undefined;
        const matchedPayment = paymentsList.find((payment) =>
          isConfirmedBookingPayment(
            payment,
            input.customerId,
            selectedService?.id,
            input.requestType,
            explicitId ?? linkedPaymentId,
          ),
        );
        if (matchedPayment) {
          set('paymentId', matchedPayment.id);
          setManualPaymentId(matchedPayment.id);
          setPaymentConfirmed(true);
          if (showToastOnResult) {
            toast(
              'Payment confirmed. Creating the job and sending the technician request.',
            );
          }
          return true;
        }
        setPaymentConfirmed(false);
        set('paymentId', '');
        const msg =
          linkedPaymentId || explicitId
            ? 'No valid, unused booking payment matches this customer, service, request type, and payment ID.'
            : expectedClaimId
              ? 'Fundi approved the claim, but its booking payment is not valid for this job.'
              : 'Payment is still waiting for confirmation in Payments (/admin/payments).';
        setPaymentError(msg);
        if (showToastOnResult) {
          toast(msg, 'error');
        }
        return false;
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Could not check payment confirmation status.';
        setPaymentError(msg);
        if (showToastOnResult) {
          toast(msg, 'error');
        }
        return false;
      } finally {
        setCheckingPayment(false);
      }
    },
    [
      input.customerId,
      input.paymentId,
      input.requestType,
      manualPaymentId,
      queryClient,
      selectedService?.id,
      set,
      toast,
    ],
  );

  const handleReportPaid = async () => {
    if (claimSubmitted || submitAdminPaymentClaim.isPending) return;
    setPaymentError(null);
    const cleanPhone = normalizePhone(payerPhone);
    if (cleanPhone.length < 8) {
      setPaymentError('Enter the mobile money number you paid from.');
      return;
    }
    if (!input.customerId || !selectedService?.id) {
      setPaymentError(
        'Select a customer and service before reporting payment.',
      );
      return;
    }
    try {
      const claim = await submitAdminPaymentClaim.mutateAsync({
        customerId: input.customerId,
        serviceCategoryId: selectedService.id,
        requestType: input.requestType,
        amount: fee,
        paymentMethod: provider,
        paymentNumber: cleanPhone,
      });
      setClaimId(claim.id);
      setClaimSubmitted(true);
      setPaymentConfirmed(false);
      setAutoCreateRequested(true);
      verifiedClaimIdRef.current = null;
      autoCreateStartedRef.current = false;
      set('paymentId', '');
      toast(
        `Payment claim submitted for ${feeDisplay}. We’ll check for Fundi’s decision automatically.`,
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Could not submit the payment claim.';
      setPaymentError(message);
      toast(message, 'error');
    }
  };

  const handleCheckPayment = async () => {
    if (!claimId) {
      await verifyAdminPaymentConfirmation(true);
      return;
    }
    setCheckingPayment(true);
    setPaymentError(null);
    try {
      const result = await adminPaymentClaim.refetch();
      if (result.error) throw result.error;
      if (result.data?.status === 'APPROVED') {
        await verifyAdminPaymentConfirmation(true, claimId);
      } else if (result.data?.status === 'REJECTED') {
        setPaymentError(
          result.data.reviewNote || 'Fundi rejected this payment claim.',
        );
      } else {
        toast('Payment claim is still pending review.');
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Could not check payment confirmation status.';
      setPaymentError(message);
      toast(message, 'error');
    } finally {
      setCheckingPayment(false);
    }
  };

  useEffect(() => {
    const claim = adminPaymentClaim.data;
    if (!open || !claimSubmitted || !claimId || !claim) return;
    const statusKey = `${claim.id}:${claim.status}`;
    if (handledClaimStatusRef.current === statusKey) return;
    if (claim.status === 'REJECTED') {
      handledClaimStatusRef.current = statusKey;
      setPaymentConfirmed(false);
      set('paymentId', '');
      setAutoCreateRequested(false);
      setPaymentError(claim.reviewNote || 'Fundi rejected this payment claim.');
      return;
    }
    if (claim.status === 'APPROVED') {
      handledClaimStatusRef.current = statusKey;
      if (verifiedClaimIdRef.current === claim.id) return;
      verifiedClaimIdRef.current = claim.id;
      void verifyAdminPaymentConfirmation(false, claim.id);
    }
  }, [
    adminPaymentClaim.data,
    claimId,
    claimSubmitted,
    open,
    set,
    verifyAdminPaymentConfirmation,
  ]);

  const save = useCallback(() => {
    if (saving || saveInFlightRef.current) return;
    setTouched(true);
    const currentErrors = validate(input, isNew);
    if (Object.keys(currentErrors).length > 0) {
      if (isNew && Object.keys(validateDetailsStep(input, isNew)).length > 0) {
        setStep(1);
      }
      return;
    }
    const resolvedPaymentId =
      (input.paymentId ?? '').trim() || manualPaymentId.trim();
    if (isNew && (!paymentConfirmed || !resolvedPaymentId)) {
      setPaymentError(
        'Payment must be confirmed before creating and opening the job.',
      );
      return;
    }
    const selectedOfferAvailability =
      selectedTechnicianMatch?.availabilityStatus;
    if (isNew && (!selectedTechnicianId || !selectedOfferAvailability)) {
      toast('Choose an eligible technician before creating the job.', 'error');
      return;
    }
    const isCustomService = !isNew && input.service === CUSTOM_SERVICE_VALUE;
    const normalizedInput: JobFormInput = {
      ...input,
      paymentId: resolvedPaymentId,
      phoneVerificationId: undefined,
      offeredAmount: undefined,
      service: isCustomService
        ? (input.otherServiceName ?? '').trim()
        : input.service,
      otherServiceName: isCustomService
        ? (input.otherServiceName ?? '').trim()
        : undefined,
      location: cleanLocation(input.location),
      latitude: roundCoord(input.latitude),
      longitude: roundCoord(input.longitude),
    };

    if (job) {
      const {
        service,
        otherServiceName,
        problem,
        urgency,
        requestType,
        location,
        latitude,
        longitude,
      } = normalizedInput;
      saveInFlightRef.current = true;
      update.mutate(
        {
          id: job.id,
          input: {
            service,
            otherServiceName,
            problem,
            urgency,
            requestType,
            location,
            latitude,
            longitude,
          },
        },
>>>>>>> Stashed changes
        {
          onSuccess: () => {
            toast(`Job ${job.reference} updated`);
            onClose();
          },
<<<<<<< Updated upstream
          onError: (err) => toast(err.message || 'Could not update the job', 'error'),
        },
      );
    } else {
      create.mutate(input, {
        onSuccess: (created) => {
          toast(`Job ${created.reference} created`);
          onClose();
          router.push(`/admin/jobs/${created.id}`);
        },
        onError: (err) => toast(err.message || 'Could not create the job', 'error'),
      });
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={job ? `Edit job ${job.reference}` : 'New job'}
      description={job ? 'Details can change until the visit fee is paid.' : 'Create a request on behalf of a technician.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving}>
            {job ? 'Save changes' : 'Create job'}
          </Button>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={job ? 'Customer' : 'Technician'}
            htmlFor={`${id}-customer`}
            error={errors.customerId}
            hint={job ? 'The customer cannot be changed.' : undefined}
          >
            <Select
              id={`${id}-customer`}
              value={input.customerId}
              onChange={(e) => chooseAccount(e.target.value)}
              disabled={!isNew || technicians.isLoading}
              invalid={Boolean(errors.customerId)}
            >
              {job ? (
                <option value={job.customer.id}>{job.customer.name}</option>
              ) : (
                <>
                  <option value="">{technicians.isLoading ? 'Loading technicians…' : 'Choose a technician'}</option>
                  {accountOptions?.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name} · {account.location}
                    </option>
                  ))}
                </>
              )}
            </Select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" htmlFor={`${id}-service-category`}>
            <Select
              id={`${id}-service-category`}
              value={serviceCategory}
              onChange={(e) => {
                setServiceCategory(e.target.value as ServiceGroup | '');
                set('service', '');
              }}
              disabled={services.isLoading}
            >
              <option value="">{services.isLoading ? 'Loading categories…' : 'Choose a category'}</option>
              {SERVICE_GROUPS.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Service" htmlFor={`${id}-service`} error={errors.service}>
            <Select
              id={`${id}-service`}
              value={input.service}
              onChange={(e) => set('service', e.target.value)}
              disabled={services.isLoading || !serviceCategory}
              invalid={Boolean(errors.service)}
            >
              <option value="">
                {services.isLoading
                  ? 'Loading services…'
                  : !serviceCategory
                    ? 'Choose a category first'
                    : 'Choose a service'}
              </option>
              {categoryServiceOptions.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Urgency"
            htmlFor={`${id}-urgency`}
            hint={fee !== undefined ? `Visit fee: ${formatMoney(fee)}` : undefined}
          >
            <Select id={`${id}-urgency`} value={input.urgency} onChange={(e) => set('urgency', e.target.value as Urgency)}>
              {URGENCIES.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Problem" htmlFor={`${id}-problem`} error={errors.problem}>
          <Textarea
            id={`${id}-problem`}
            value={input.problem}
            onChange={(e) => set('problem', e.target.value)}
            placeholder="e.g. Leaking pipe under the kitchen sink"
            invalid={Boolean(errors.problem)}
=======
          onError: (err) =>
            toast(err.message || 'Could not update the job', 'error'),
          onSettled: () => {
            saveInFlightRef.current = false;
          },
        },
      );
      return;
    }

    saveInFlightRef.current = true;
    create.mutate(normalizedInput, {
      onSuccess: async (created) => {
        if (!selectedTechnicianId || !selectedOfferAvailability) {
          setCreatedJob({
            id: created.id,
            reference: created.reference,
            technicianName: selectedTechnician?.name ?? 'a technician',
            requestSent: false,
            requestError: 'No eligible technician was selected.',
          });
          toast(
            `Job ${created.reference} was created, but no eligible technician was selected.`,
            'error',
          );
          return;
        }
        let handoffJob = created;
        let requestSent = false;
        let requestError: string | undefined;
        let continuingExistingRequest = false;
        try {
          handoffJob = await proposeSelectedTechnician.mutateAsync({
            id: created.id,
            technicianId: selectedTechnicianId,
            availabilityStatus: selectedOfferAvailability,
            companyId: selectedTechnicianMatch?.company?.id,
          });
          requestSent = true;
        } catch (error) {
          const existingJobId =
            error instanceof ApiError &&
            typeof error.details?.existingJobId === 'string'
              ? error.details.existingJobId
              : undefined;
          if (existingJobId) {
            try {
              handoffJob = await jobsApi.get(existingJobId);
              queryClient.setQueryData(
                jobKeys.detail(handoffJob.id),
                handoffJob,
              );
              await queryClient.invalidateQueries({ queryKey: jobKeys.all });
              requestSent = true;
              continuingExistingRequest = true;
            } catch (lookupError) {
              requestError =
                lookupError instanceof Error
                  ? `The existing request could not be loaded: ${lookupError.message}`
                  : 'The existing request could not be loaded.';
            }
          } else {
            requestError =
              error instanceof Error
                ? error.message
                : 'The technician request failed.';
          }
          if (requestError) {
            toast(
              `Job ${created.reference} was created, but the request could not be confirmed as sent: ${requestError}`,
              'error',
            );
          }
        }
        await queryClient.invalidateQueries({
          queryKey: ['admin', 'conversations', 'by-job', handoffJob.id],
        });
        const technicianName =
          handoffJob.technician?.name ??
          handoffJob.activeOffer?.technicianName ??
          selectedTechnician?.name ??
          'the selected technician';
        setCreatedJob({
          id: handoffJob.id,
          reference: handoffJob.reference,
          technicianName,
          requestSent,
          requestError,
        });
        if (continuingExistingRequest) {
          toast(
            `This technician already has an active request. Continuing job ${handoffJob.reference} instead.`,
          );
        } else if (requestSent) {
          toast(
            `Job ${created.reference} created. The request was sent to ${technicianName}.`,
          );
        }
      },
      onError: async (err) => {
        const existingJobId =
          err instanceof ApiError &&
          typeof err.details?.existingJobId === 'string'
            ? err.details.existingJobId
            : undefined;
        if (existingJobId) {
          try {
            let existingJob = await jobsApi.get(existingJobId);
            let sent = Boolean(existingJob.technician || existingJob.activeOffer);
            let errMsg: string | undefined;

            if (
              !sent &&
              selectedTechnicianId &&
              selectedTechnicianMatch?.availabilityStatus
            ) {
              try {
                existingJob = await proposeSelectedTechnician.mutateAsync({
                  id: existingJob.id,
                  technicianId: selectedTechnicianId,
                  availabilityStatus: selectedTechnicianMatch.availabilityStatus,
                  companyId: selectedTechnicianMatch.company?.id,
                });
                sent = true;
              } catch (proposeErr) {
                errMsg =
                  proposeErr instanceof Error
                    ? proposeErr.message
                    : 'Could not send request to the selected technician.';
              }
            }

            queryClient.setQueryData(
              jobKeys.detail(existingJob.id),
              existingJob,
            );
            await queryClient.invalidateQueries({
              queryKey: ['admin', 'conversations', 'by-job', existingJob.id],
            });

            setCreatedJob({
              id: existingJob.id,
              reference: existingJob.reference,
              technicianName:
                existingJob.technician?.name ??
                existingJob.activeOffer?.technicianName ??
                selectedTechnician?.name ??
                'the selected technician',
              requestSent: sent,
              requestError: errMsg,
            });
            toast(
              `Request ${existingJob.reference} is loaded. Continuing its lifecycle here.`,
            );
          } catch (lookupError) {
            const message =
              lookupError instanceof Error
                ? lookupError.message
                : 'Could not load the existing job.';
            toast(
              `This request is already open, but its status could not be loaded: ${message}`,
              'error',
            );
          }
          return;
        }
        toast(err.message || 'Could not create the job', 'error');
      },
      onSettled: () => {
        saveInFlightRef.current = false;
      },
    });
  }, [
    create,
    input,
    isNew,
    job,
    manualPaymentId,
    onClose,
    paymentConfirmed,
    proposeSelectedTechnician,
    queryClient,
    saving,
    selectedTechnician,
    selectedTechnicianId,
    selectedTechnicianMatch,
    toast,
    update,
  ]);

  useEffect(() => {
    if (
      !open ||
      !isNew ||
      !autoCreateRequested ||
      !paymentConfirmed ||
      !selectedTechnicianId ||
      saving ||
      autoCreateStartedRef.current
    ) {
      return;
    }
    autoCreateStartedRef.current = true;
    setAutoCreateRequested(false);
    save();
  }, [
    autoCreateRequested,
    isNew,
    open,
    paymentConfirmed,
    save,
    saving,
    selectedTechnicianId,
  ]);

  const attachedSummary =
    photos.length > 0 || video
      ? [
          photos.length > 0 ? `${photos.length} photo(s)` : null,
          video ? '1 video' : null,
        ]
          .filter(Boolean)
          .join(', ')
      : 'Nothing attached';
  const providerLabel =
    provider === 'MTN' ? 'MTN Mobile Money' : 'Airtel Money';
  const missingStep1Fields = (
    Object.keys(step1Errors) as Array<keyof JobFormInput>
  )
    .map((key) => STEP1_LABELS[key])
    .filter(Boolean);
  const setupStepName =
    step === 1
      ? 'Request & Technician'
      : step === 2
        ? 'Technician review'
        : 'Booking Fee & Job Creation';
  const journeyNavigationStage = selectedStep ?? activeStep;

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        size="large"
        title={
          createdJob
            ? `Job ${createdJob.reference} — 4-Step Lifecycle`
            : job
              ? `Edit job ${job.reference}`
              : 'Register New Job'
        }
        description={
          createdJob
            ? 'Step 1 (Request & Tech) and Step 2 (Booking & Job) are complete. Complete price negotiation and job completion below.'
            : job
              ? 'Details can change until the booking fee is paid.'
              : undefined
        }
        footer={
          createdJob ? (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={journeyNavigationStage <= 1}
                onClick={() =>
                  setSelectedStep(
                    (journeyNavigationStage - 1) as FourStepNumber,
                  )
                }
              >
                <ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden />
                Back
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={journeyNavigationStage >= 4}
                onClick={() =>
                  setSelectedStep(
                    (journeyNavigationStage + 1) as FourStepNumber,
                  )
                }
              >
                Next
                <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden />
              </Button>
            </div>
          ) : (
            <>
              {isNew && step > 1 ? (
                <Button
                  variant="secondary"
                  onClick={() => setStep(step === 3 ? 2 : 1)}
                  disabled={saving}
                >
                  <ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden />
                  Back
                </Button>
              ) : (
                <Button variant="secondary" onClick={onClose} disabled={saving}>
                  Cancel
                </Button>
              )}
              {isNew && step === 1 && (
                <Button
                  onClick={goToReviewAndTechnicians}
                  disabled={!step1Complete}
                >
                  Review &amp; find technician
                  <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden />
                </Button>
              )}
              {isNew && step === 2 && (
                <Button
                  onClick={goToPaymentStep}
                  disabled={!selectedTechnicianId || !selectedTechnicianMatch}
                >
                  Continue to payment
                  <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden />
                </Button>
              )}
              {(!isNew || step === 3) && (
                <Button
                  onClick={save}
                  loading={saving || (autoCreateRequested && paymentConfirmed)}
                  disabled={
                    isNew &&
                    (!selectedTechnicianId ||
                      !selectedTechnicianMatch ||
                      !paymentConfirmed ||
                      autoCreateRequested)
                  }
                >
                  {isNew && autoCreateRequested && !paymentConfirmed
                    ? 'Waiting for payment confirmation'
                    : isNew && !paymentConfirmed
                      ? 'Confirm payment to continue'
                      : isNew &&
                          paymentConfirmed &&
                          (saving || autoCreateRequested)
                        ? 'Creating job and sending request...'
                        : job
                          ? 'Save changes'
                          : 'Create job & send request'}
                </Button>
              )}
            </>
          )
        }
      >
        {isNew && !createdJob && (
          <FourStepStepper
            activeStep={step === 3 ? 2 : 1}
            completedThrough={step === 1 ? 0 : 1}
          />
        )}
        {isNew && !createdJob && (
          <p className="mb-4 mt-2 text-xs text-slate-500">
            Setup {step} of 3: {setupStepName}. After payment is confirmed,
            the job is created (Step 2) and continues through price negotiation
            (Step 3) and job completion (Step 4).
          </p>
        )}

        {createdJob ? (
          <JobJourneyWorkspace
            handoff={createdJob}
            selectedStep={selectedStep}
            onSelectStep={setSelectedStep}
            onActiveStepChange={setActiveStep}
>>>>>>> Stashed changes
          />
        ) : (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
            }}
          >
            {(!isNew || step === 1) && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Customer"
                    htmlFor={`${id}-customer`}
                    error={errors.customerId}
                    hint={job ? 'The customer cannot be changed.' : undefined}
                  >
                    <Select
                      id={`${id}-customer`}
                      value={input.customerId}
                      onChange={(event) => chooseAccount(event.target.value)}
                      disabled={!isNew || customers.isLoading}
                      invalid={Boolean(errors.customerId)}
                    >
                      {job ? (
                        <option value={job.customer.id}>
                          {job.customer.name}
                        </option>
                      ) : (
                        <>
                          <option value="">
                            {customers.isLoading
                              ? 'Loading customers…'
                              : 'Choose a customer'}
                          </option>
                          {accountOptions?.map((account) => {
                            const loc = cleanLocation(account.location);
                            return (
                              <option key={account.id} value={account.id}>
                                {loc
                                  ? `${account.name} · ${loc}`
                                  : account.name}
                              </option>
                            );
                          })}
                        </>
                      )}
                    </Select>
                  </Field>
                  <Field label="Request type" htmlFor={`${id}-request-type`}>
                    <Select
                      id={`${id}-request-type`}
                      value={input.requestType}
                      onChange={(event) =>
                        handleRequestTypeChange(
                          event.target.value as JobRequestType,
                        )
                      }
                    >
                      <option value="NORMAL">Normal (Standard)</option>
                      <option value="SOS">SOS (Emergency)</option>
                    </Select>
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Category" htmlFor={`${id}-service-category`}>
                    <Select
                      id={`${id}-service-category`}
                      value={serviceCategory}
                      onChange={(event) => {
                        setServiceCategory(
                          event.target.value as ServiceGroup | '',
                        );
                        set('service', '');
                        set('otherServiceName', '');
                        setClaimId(undefined);
                        setPaymentConfirmed(false);
                        setClaimSubmitted(false);
                        setAutoCreateRequested(false);
                        set('paymentId', '');
                      }}
                      disabled={services.isLoading}
                    >
                      <option value="">
                        {services.isLoading
                          ? 'Loading categories…'
                          : 'Choose a category'}
                      </option>
                      {serviceCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field
                    label="Service"
                    htmlFor={`${id}-service`}
                    error={errors.service}
                  >
                    <Select
                      id={`${id}-service`}
                      value={input.service}
                      onChange={(event) => {
                        const nextValue = event.target.value;
                        set('service', nextValue);
                        if (nextValue !== CUSTOM_SERVICE_VALUE) {
                          set('otherServiceName', '');
                        }
                        setClaimId(undefined);
                        setPaymentConfirmed(false);
                        setClaimSubmitted(false);
                        setAutoCreateRequested(false);
                        set('paymentId', '');
                      }}
                      disabled={services.isLoading || !serviceCategory}
                      invalid={Boolean(errors.service)}
                    >
                      <option value="">
                        {services.isLoading
                          ? 'Loading services…'
                          : !serviceCategory
                            ? 'Choose a category first'
                            : 'Choose a service'}
                      </option>
                      {categoryServiceOptions.map((service) => (
                        <option key={service.id} value={service.name}>
                          {service.name}
                        </option>
                      ))}
                      {!isNew && serviceCategory ? (
                        <option value={CUSTOM_SERVICE_VALUE}>
                          Other (custom service)
                        </option>
                      ) : null}
                    </Select>
                  </Field>
                  {!isNew && input.service === CUSTOM_SERVICE_VALUE && (
                    <Field
                      label="Custom service name"
                      htmlFor={`${id}-other-service`}
                      error={errors.otherServiceName}
                      hint="2-80 characters when not listed in the catalog."
                    >
                      <Input
                        id={`${id}-other-service`}
                        value={input.otherServiceName ?? ''}
                        onChange={(event) =>
                          set('otherServiceName', event.target.value)
                        }
                        placeholder="e.g. Solar water heater repair"
                        invalid={Boolean(errors.otherServiceName)}
                      />
                    </Field>
                  )}
                  <Field
                    label="Urgency"
                    htmlFor={`${id}-urgency`}
                    hint={`Booking fee: ${feeDisplay}`}
                  >
                    <Select
                      id={`${id}-urgency`}
                      value={input.urgency}
                      onChange={(event) =>
                        set('urgency', event.target.value as Urgency)
                      }
                    >
                      {URGENCIES.map((urgency) => (
                        <option key={urgency} value={urgency}>
                          {urgency}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>
                <Field
                  label="Problem description"
                  htmlFor={`${id}-problem`}
                  error={errors.problem}
                  hint={`${input.problem.trim().length}/10 minimum characters`}
                >
                  <Textarea
                    id={`${id}-problem`}
                    value={input.problem}
                    onChange={(event) => set('problem', event.target.value)}
                    placeholder="e.g. Leaking pipe under the kitchen sink"
                    invalid={Boolean(errors.problem)}
                  />
                </Field>
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Photos (up to {MAX_PHOTOS}) &amp; Video (1 max)
                      </p>
                      <p className="text-xs text-slate-500">
                        Optional visual context for the technician (max 10 MB
                        per photo, 50 MB video).
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={handlePhotoChange}
                      />
                      <input
                        ref={videoInputRef}
                        type="file"
                        accept="video/*"
                        hidden
                        onChange={handleVideoChange}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={photos.length >= MAX_PHOTOS}
                        onClick={() => photoInputRef.current?.click()}
                      >
                        <Camera className="mr-1.5 h-4 w-4" aria-hidden />
                        Add photo ({photos.length}/{MAX_PHOTOS})
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => videoInputRef.current?.click()}
                      >
                        <Video className="mr-1.5 h-4 w-4" aria-hidden />
                        {video ? 'Replace video' : 'Add video'}
                      </Button>
                    </div>
                  </div>
                  {mediaError && (
                    <p className="text-xs font-medium text-rose-600">
                      {mediaError}
                    </p>
                  )}
                  {(photos.length > 0 || video) && (
                    <ul className="space-y-1.5 pt-1 text-xs">
                      {photos.map((file, idx) => (
                        <li
                          key={`${file.name}-${idx}`}
                          className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700"
                        >
                          <span className="truncate">
                            Photo {idx + 1}: {file.name} (
                            {Math.max(1, Math.round(file.size / 1024))} KB)
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setPhotos((prev) =>
                                prev.filter((_, i) => i !== idx),
                              )
                            }
                            aria-label={`Remove ${file.name}`}
                            className="ml-2 text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden />
                          </button>
                        </li>
                      ))}
                      {video && (
                        <li className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700">
                          <span className="truncate">
                            Video: {video.name} (
                            {(video.size / (1024 * 1024)).toFixed(1)} MB)
                          </span>
                          <button
                            type="button"
                            onClick={() => setVideo(null)}
                            aria-label={`Remove ${video.name}`}
                            className="ml-2 text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden />
                          </button>
                        </li>
                      )}
                    </ul>
                  )}
                </div>
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Service location &amp; coordinates
                      </p>
                      <p className="text-xs text-slate-500">
                        Pick current GPS location or enter street, area, or
                        landmark.
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      loading={locating}
                      onClick={handleUseCurrentLocation}
                    >
                      <LocateFixed className="mr-1.5 h-4 w-4" aria-hidden />
                      Use current location
                    </Button>
                  </div>
                  {locationNote && (
                    <p className="text-xs text-slate-600">{locationNote}</p>
                  )}
                  <Field
                    label="Service address"
                    htmlFor={`${id}-location`}
                    error={errors.location}
                  >
                    <Input
                      id={`${id}-location`}
                      value={input.location}
                      onChange={(event) => set('location', event.target.value)}
                      placeholder="e.g. Kimironko, Gasabo"
                      invalid={Boolean(errors.location)}
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Latitude"
                      htmlFor={`${id}-latitude`}
                      error={errors.latitude}
                    >
                      <Input
                        id={`${id}-latitude`}
                        type="number"
                        step="any"
                        value={
                          Number.isFinite(input.latitude) ? input.latitude : ''
                        }
                        onChange={(event) => {
                          const raw = event.target.value;
                          set(
                            'latitude',
                            raw === '' ? Number.NaN : Number(raw),
                          );
                        }}
                        invalid={Boolean(errors.latitude)}
                      />
                    </Field>
                    <Field
                      label="Longitude"
                      htmlFor={`${id}-longitude`}
                      error={errors.longitude}
                    >
                      <Input
                        id={`${id}-longitude`}
                        type="number"
                        step="any"
                        value={
                          Number.isFinite(input.longitude)
                            ? input.longitude
                            : ''
                        }
                        onChange={(event) => {
                          const raw = event.target.value;
                          set(
                            'longitude',
                            raw === '' ? Number.NaN : Number(raw),
                          );
                        }}
                        invalid={Boolean(errors.longitude)}
                      />
                    </Field>
                  </div>
                </div>
                {isNew && !step1Complete && missingStep1Fields.length > 0 && (
                  <p className="text-xs text-slate-500">
                    Complete to continue: {missingStep1Fields.join(', ')}.
                  </p>
                )}
              </>
            )}

<<<<<<< Updated upstream
        <Field label="Location" htmlFor={`${id}-location`} error={errors.location}>
          <Input
            id={`${id}-location`}
            value={input.location}
            onChange={(e) => set('location', e.target.value)}
            placeholder="e.g. Kimironko, Gasabo"
            invalid={Boolean(errors.location)}
          />
        </Field>
        <button type="submit" hidden />
      </form>
    </Modal>
=======
            {isNew && step === 2 && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-slate-900">
                      Request summary
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:underline"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden />
                      Edit details
                    </button>
                  </div>
                  <dl className="mt-2 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="text-slate-500">Customer</dt>
                      <dd className="font-medium text-slate-900">
                        {selectedCustomer?.name ?? '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Service</dt>
                      <dd className="font-medium text-slate-900">
                        {input.service || '—'} ({input.urgency})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Location</dt>
                      <dd className="font-medium text-slate-900">
                        {cleanLocation(input.location) || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Attachments</dt>
                      <dd className="font-medium text-slate-900">
                        {attachedSummary}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="space-y-3 rounded-xl border border-slate-200 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Choose a technician
                      </p>
                      <p className="text-xs text-slate-500">
                        Eligible technicians are matched to this service and
                        location. The selected technician receives your request
                        after payment is confirmed.
                      </p>
                    </div>
                    <Select
                      aria-label="Sort technicians"
                      value={techSort}
                      onChange={(event) =>
                        setTechSort(event.target.value as TechnicianSort)
                      }
                    >
                      <option value="nearest">Nearest first</option>
                      <option value="rating">Highest rated</option>
                      <option value="jobs">Most completed jobs</option>
                    </Select>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-[200px] flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden
                      />
                      <Input
                        value={techSearch}
                        onChange={(event) => setTechSearch(event.target.value)}
                        placeholder="Search by name, specialty, or area…"
                        className="pl-9"
                      />
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={onlyAvailable}
                        onChange={(event) =>
                          setOnlyAvailable(event.target.checked)
                        }
                      />
                      Available only
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={minRatingOnly}
                        onChange={(event) =>
                          setMinRatingOnly(event.target.checked)
                        }
                      />
                      4.0+ rating
                    </label>
                  </div>

                  {matchingTechniciansQuery.isLoading ||
                  techniciansQuery.isLoading ? (
                    <p className="py-4 text-center text-xs text-slate-500">
                      Checking eligible technicians…
                    </p>
                  ) : matchingTechniciansQuery.isError ||
                    techniciansQuery.isError ? (
                    <div className="py-4 text-center text-xs text-rose-600">
                      <p>Could not load eligible technicians.</p>
                      <button
                        type="button"
                        className="mt-1 font-medium underline"
                        onClick={() => {
                          void matchingTechniciansQuery.refetch();
                          void techniciansQuery.refetch();
                        }}
                      >
                        Try again
                      </button>
                    </div>
                  ) : rankedTechnicians.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-500">
                      No matching technicians found. Try clearing filters.
                    </p>
                  ) : (
                    <ul className="max-h-60 space-y-2 overflow-y-auto pr-1">
                      {rankedTechnicians.map((entry) => {
                        const chosen = entry.tech.id === selectedTechnicianId;
                        const techLoc = cleanLocation(entry.tech.location);
                        return (
                          <li key={entry.tech.id}>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedTechnicianId(entry.tech.id)
                              }
                              className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                                chosen
                                  ? 'border-amber-500 bg-amber-50/60 ring-1 ring-amber-500'
                                  : 'border-slate-200 bg-white hover:border-slate-300'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-900">
                                  {entry.tech.name}
                                </p>
                                <p className="truncate text-xs text-slate-500">
                                  {[
                                    entry.specialty || 'Technician',
                                    techLoc || null,
                                    entry.dist !== null
                                      ? `${entry.dist.toFixed(1)} km away`
                                      : null,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </p>
                              </div>
                              <div className="ml-3 flex shrink-0 items-center gap-2 text-xs">
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                                  ★ {entry.rating.toFixed(1)} ({entry.jobsCount}
                                  )
                                </span>
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                                  {entry.availabilityStatus === 'ONLINE'
                                    ? 'Online'
                                    : 'Offline'}
                                </span>
                                {chosen && (
                                  <UserCheck
                                    className="h-4 w-4 text-amber-600"
                                    aria-hidden
                                  />
                                )}
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {isNew && step === 3 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-amber-600 p-4 text-white">
                  <p className="text-xs font-medium uppercase tracking-wide text-amber-100">
                    Booking fee{' '}
                    {chosenTechnicianEntry
                      ? `· ${chosenTechnicianEntry.tech.name}`
                      : ''}
                  </p>
                  <p className="mt-1 text-2xl font-bold">{feeDisplay}</p>
                  <p className="mt-1 text-xs text-amber-100">
                    Sends the request to the selected technician after payment
                    confirmation. Price negotiation starts when they accept.
                  </p>
                </div>

                {paymentConfirmed ? (
                  <div className="space-y-1.5 rounded-xl border border-emerald-300 bg-emerald-50/80 p-3.5 text-xs text-emerald-950">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-700"
                        aria-hidden
                      />
                      Payment confirmed
                    </div>
                    <p>
                      Your booking payment is confirmed. Creating the job and
                      sending the technician request now.
                    </p>
                  </div>
                ) : claimSubmitted &&
                  adminPaymentClaim.data?.status === 'REJECTED' ? (
                  <div className="space-y-2 rounded-xl border border-rose-300 bg-rose-50/80 p-3.5 text-xs text-rose-950">
                    <p className="font-semibold">Payment claim rejected</p>
                    <p>
                      {adminPaymentClaim.data.reviewNote ||
                        'Fundi could not confirm this payment. Check the payment details and try again.'}
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="w-full"
                      onClick={() => {
                        setClaimId(undefined);
                        setClaimSubmitted(false);
                        setPaymentConfirmed(false);
                        setAutoCreateRequested(false);
                        setPaymentError(null);
                        set('paymentId', '');
                        verifiedClaimIdRef.current = null;
                        handledClaimStatusRef.current = null;
                        autoCreateStartedRef.current = false;
                      }}
                    >
                      Report payment again
                    </Button>
                  </div>
                ) : claimSubmitted &&
                  adminPaymentClaim.data?.status === 'APPROVED' ? (
                  <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50/70 p-3.5 text-xs text-amber-950">
                    <p className="font-semibold">
                      Payment approved; checking booking payment
                    </p>
                    {paymentError && <p>{paymentError}</p>}
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      loading={checkingPayment}
                      onClick={handleCheckPayment}
                      className="w-full"
                    >
                      <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                      Check approved payment
                    </Button>
                  </div>
                ) : claimSubmitted ? (
                  <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50/70 p-3.5 text-xs text-amber-950">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-semibold">
                        <Clock className="h-4 w-4 text-amber-700" aria-hidden />
                        Waiting for Fundi to confirm
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setClaimId(undefined);
                          setClaimSubmitted(false);
                          setPaymentError(null);
                          setAutoCreateRequested(false);
                        }}
                        className="text-xs font-medium text-amber-800 underline hover:text-amber-950"
                      >
                        Edit payment details
                      </button>
                    </div>
                    <p>
                      You reported {feeDisplay} by {providerLabel}
                      {payerPhone.trim() ? ` from ${payerPhone.trim()}` : ''}.
                      We’ll check the claim every 10 seconds while Fundi reviews
                      it.
                    </p>
                    {adminPaymentClaim.error && (
                      <p className="text-rose-800">
                        Could not refresh claim status:{' '}
                        {adminPaymentClaim.error.message}
                      </p>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      loading={checkingPayment}
                      onClick={handleCheckPayment}
                      className="w-full"
                    >
                      <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                      Check now
                    </Button>
                  </div>
                ) : null}

                <div className="space-y-3 rounded-xl border border-slate-200 p-3.5">
                  <p className="text-xs font-semibold text-slate-900">
                    Pay with mobile money
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={claimSubmitted}
                      onClick={() => setProvider('MTN')}
                      className={`rounded-xl border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        provider === 'MTN'
                          ? 'border-amber-500 bg-amber-50/50'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <p className="text-sm font-semibold text-slate-900">
                        MTN Mobile Money
                      </p>
                      <p className="text-xs text-slate-500">Dial *182*8*1#</p>
                    </button>
                    <button
                      type="button"
                      disabled={claimSubmitted}
                      onClick={() => setProvider('AIRTEL')}
                      className={`rounded-xl border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        provider === 'AIRTEL'
                          ? 'border-amber-500 bg-amber-50/50'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <p className="text-sm font-semibold text-slate-900">
                        Airtel Money
                      </p>
                      <p className="text-xs text-slate-500">Dial *182*8*1#</p>
                    </button>
                  </div>
                  <Field
                    label="Number you paid from"
                    htmlFor={`${id}-payer-phone`}
                    error={paymentError ?? undefined}
                  >
                    <Input
                      id={`${id}-payer-phone`}
                      value={payerPhone}
                      disabled={claimSubmitted}
                      onChange={(event) => setPayerPhone(event.target.value)}
                      placeholder="e.g. 0788123456"
                    />
                  </Field>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      disabled={
                        claimSubmitted || submitAdminPaymentClaim.isPending
                      }
                      onClick={handleReportPaid}
                    >
                      <CheckCircle2 className="mr-1.5 h-4 w-4" aria-hidden />
                      {submitAdminPaymentClaim.isPending
                        ? 'Submitting claim...'
                        : claimSubmitted
                          ? 'Reported — waiting for confirmation'
                          : `I have paid ${feeDisplay}`}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setPaymentModalOpen(true)}
                    >
                      <CreditCard className="mr-1.5 h-4 w-4" aria-hidden />
                      Payment options
                    </Button>
                    <a
                      href="/admin/payments"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Payments log
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </form>
        )}
      </Modal>

      <BookingFeePaymentModal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        serviceCategoryId={selectedService?.id}
        serviceName={input.service || 'Service'}
        requestType={input.requestType}
        fallbackAmount={fee}
        onSuccess={() => {
          setPaymentModalOpen(false);
          setClaimId(undefined);
          setClaimSubmitted(false);
          setAutoCreateRequested(true);
          autoCreateStartedRef.current = false;
          void verifyAdminPaymentConfirmation(false);
        }}
      />
    </>
>>>>>>> Stashed changes
  );
}
