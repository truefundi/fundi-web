import { formatMoney, repairTotal } from '@/lib/jobs';
import type { ChatMessage, Conversation } from '@/types/chat';
import type { Job } from '@/types/job';

export type FourStepNumber = 1 | 2 | 3 | 4;

export interface FourStepItem {
  step: FourStepNumber;
  title: string;
  shortLabel: string;
}

export const FOUR_STEPS: ReadonlyArray<FourStepItem> = [
  { step: 1, title: 'Request & Technician', shortLabel: 'Request & Tech' },
  { step: 2, title: 'Booking Fee & Job Creation', shortLabel: 'Booking & Job' },
  { step: 3, title: 'Price Negotiation', shortLabel: 'Negotiation' },
  { step: 4, title: 'Work & Completion', shortLabel: 'Completion' },
];

export interface JobJourneyHandoff {
  id: string;
  reference: string;
  technicianName?: string;
  requestSent?: boolean;
  requestError?: string;
}

export function isJobPriceAgreed(
  job: Job | undefined,
  conversation: Conversation | null | undefined,
): boolean {
  return (
    conversation?.status === 'agreed' || job?.cooperationStatus === 'CONFIRMED'
  );
}

export function getCompletedStepsCount(
  job: Job | undefined,
  conversation: Conversation | null | undefined,
  handoff?: JobJourneyHandoff | null,
): number {
  if (!job && !handoff) return 0;
  let completed = 2;
  if (isJobPriceAgreed(job, conversation)) {
    completed = 3;
  }
  if (job?.status === 'COMPLETED') {
    completed = 4;
  }
  return completed;
}

export function getActiveFourStep(completedThrough: number): FourStepNumber {
  if (completedThrough <= 2) return 3;
  if (completedThrough === 3) return 4;
  return 4;
}

export function getFourStepSummary(
  step: FourStepNumber,
  job: Job | undefined,
  conversation: Conversation | null | undefined,
  handoff?: JobJourneyHandoff | null,
): string {
  const priceAgreed = isJobPriceAgreed(job, conversation);
  const workStatus = String(job?.workStatus ?? '').toUpperCase();
  const holdSuffix = job?.workStatusReason ? `: ${job.workStatusReason}` : '';
  const ref = handoff?.reference ?? job?.reference ?? 'this job';
  const techLabel =
    job?.technician?.name ??
    job?.activeOffer?.technicianName ??
    handoff?.technicianName ??
    'the technician';

  switch (step) {
    case 1:
      return `Step 1 complete: request details and technician (${techLabel}) were selected.`;
    case 2:
      if (
        handoff?.requestError &&
        !handoff.requestSent &&
        !job?.technician &&
        !job?.activeOffer
      ) {
        return `Job ${ref} created, but technician request needs attention: ${handoff.requestError}`;
      }
      return `Step 2 complete: booking fee confirmed, job ${ref} created, and request linked to ${techLabel}.`;
    case 3:
      if (!job) return 'Loading negotiation status…';
      if (priceAgreed) {
        return `Step 3 complete: price agreed${job.quote ? ` at ${formatMoney(repairTotal(job))}` : ''}.`;
      }
      if (conversation?.status === 'negotiating') {
        return 'Step 3 in progress: propose, counter, accept, or deny an offer in the negotiation panel below.';
      }
      if (
        conversation?.status === 'declined' ||
        conversation?.status === 'expired'
      ) {
        return `Negotiation ${conversation.status}. Select another technician to continue Step 3.`;
      }
      return `Step 3 active: review messages or propose a price with ${techLabel} below.`;
    case 4:
      if (!job) return 'Loading work and completion status…';
      if (job.status === 'COMPLETED') {
        return 'Step 4 complete: job work is finished and completion is confirmed.';
      }
      if (!priceAgreed) {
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

export function getLatestPendingOffer(
  conversation: Conversation | null | undefined,
): ChatMessage['offer'] {
  if (!conversation) return undefined;
  return conversation.messages
    .slice()
    .reverse()
    .find((message) => message.offer?.status === 'PENDING')?.offer;
}