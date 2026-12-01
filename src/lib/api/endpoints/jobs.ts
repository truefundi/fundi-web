<<<<<<< Updated upstream
import { env } from '@/config/env';
import { clone, delay, mockDb, MockNotFoundError } from '@/mocks/mock-db';
=======
﻿import { DEFAULT_PAGE_SIZE } from '@/config/pagination';
>>>>>>> Stashed changes
import type { JobQuery, JobStats, PaginatedResponse } from '@/types/api';
import { canDelete, canEdit } from '@/lib/jobs';
import {
  JOB_GROUPS,
  JOB_STATUS_LABEL,
  jobGroup,
  type Job,
  type JobEditInput,
  type JobInput,
  type JobParty,
  type JobStatus,
  type Rating,
  type Urgency,
} from '@/types/job';
import type { Service } from '@/types/service';
import { api, ApiError, unwrap } from '../client';
import { DEFAULT_PAGE_SIZE } from '../mock-utils';

<<<<<<< Updated upstream
function findMock(id: string): Job {
  const job = mockDb.jobs.find((j) => j.id === id);
  if (!job) throw new MockNotFoundError('Job', id);
  return job;
=======
type JobCoordinates = {
  latitude: number;
  longitude: number;
};

type JobCreateExtras = JobCoordinates & {
  offeredAmount?: number;
};

type BackendJobInput = JobInput & JobCreateExtras;

export interface MatchingTechnicianPreview {
  technicianId: string;
  availabilityStatus: 'ONLINE' | 'OFFLINE';
  company?: { id: string; name: string } | null;
}

export type TechnicianOfferAvailability = MatchingTechnicianPreview['availabilityStatus'];

export type TechnicianWorkStatus =
  | 'HEADING_TO_LOCATION'
  | 'ARRIVED'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'COMPLETED';

function roundCoord(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

function validateCoordinates(input: JobCoordinates): void {
  if (
    !Number.isFinite(input.latitude) ||
    input.latitude < -90 ||
    input.latitude > 90
  ) {
    throw new ApiError('Please provide a valid latitude.', 400);
  }

  if (
    !Number.isFinite(input.longitude) ||
    input.longitude < -180 ||
    input.longitude > 180
  ) {
    throw new ApiError('Please provide a valid longitude.', 400);
  }
}

function validateOptionalAmount(offeredAmount?: number): void {
  if (offeredAmount === undefined) return;

  if (
    !Number.isInteger(offeredAmount) ||
    offeredAmount <= 0 ||
    offeredAmount > 2_000_000_000
  ) {
    throw new ApiError('Please enter a valid technician payment amount.', 400);
  }
>>>>>>> Stashed changes
}

function matchesSearch(job: Job, search?: string): boolean {
  const term = search?.trim().toLowerCase();
  if (!term) return true;
  return [job.reference, job.problem, job.customer.name, job.technician?.name ?? '', job.location].some((value) =>
    value.toLowerCase().includes(term),
  );
}

/** Records a status change the way the backend would: new status, timestamp and timeline event. */
function transition(job: Job, status: JobStatus, text: string): Job {
  const at = new Date().toISOString();
  job.status = status;
  job.updatedAt = at;
  job.events.push({ id: `evt_${job.id}_${job.events.length + 1}`, status, title: JOB_STATUS_LABEL[status], text, at });
  return clone(job);
}

export const jobsApi = {
  async list(query: JobQuery = {}): Promise<PaginatedResponse<Job>> {
    if (!env.useMocks) return unwrap(api.get('/admin/jobs', { query: { ...query } }));
    await delay();
    const { page = 1, pageSize = DEFAULT_PAGE_SIZE } = query;
    const items = mockDb.jobs
      .filter(
        (job) =>
          matchesSearch(job, query.search) &&
          (!query.group || jobGroup(job.status) === query.group) &&
          (!query.service || job.service === query.service) &&
          (!query.urgency || job.urgency === query.urgency),
      )
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    const start = (page - 1) * pageSize;
    return clone({ items: items.slice(start, start + pageSize), total: items.length, page, pageSize });
  },

  async get(id: string): Promise<Job> {
    if (!env.useMocks) return unwrap(api.get(`/admin/jobs/${id}`));
    await delay();
    return clone(findMock(id));
  },

  async stats(): Promise<JobStats> {
    if (!env.useMocks) return unwrap(api.get('/admin/jobs/stats'));
    await delay();
    const byStatus: JobStats['byStatus'] = {};
    const byGroup = Object.fromEntries(JOB_GROUPS.map((g) => [g, 0])) as JobStats['byGroup'];
    for (const job of mockDb.jobs) {
      byStatus[job.status] = (byStatus[job.status] ?? 0) + 1;
      byGroup[jobGroup(job.status)] += 1;
    }
    return { total: mockDb.jobs.length, byStatus, byGroup };
  },

  async matchingTechnicians(
    input: JobCoordinates & { serviceCategoryId: string },
  ): Promise<MatchingTechnicianPreview[]> {
    return unwrap(
      api.get<MatchingTechnicianPreview[]>('/admin/jobs/matching-technicians', {
        query: {
          ...input,
          includeOffline: true,
        },
      }),
    );
  },

  async proposeTechnician(
    id: string,
    technicianId: string,
    availabilityStatus: TechnicianOfferAvailability,
    companyId?: string,
  ): Promise<Job> {
    const response = await unwrap(
      api.post(`/admin/jobs/${id}/propose-technician`, {
        technicianId,
        availabilityStatus,
        ...(companyId ? { companyId } : {}),
      }),
    );
    return mapBackendJob(response as Parameters<typeof mapBackendJob>[0]);
  },

async updateWorkStatus(
    id: string,
    workStatus: TechnicianWorkStatus,
    reason?: string,
  ): Promise<Job> {
    const trimmedReason = reason?.trim();
    const response = await unwrap(
      api.patch(`/admin/jobs/${id}/work-status`, {
        workStatus,
        ...(trimmedReason ? { reason: trimmedReason } : {}),
      }),
    );
    return mapBackendJob(response as Parameters<typeof mapBackendJob>[0]);
  },

  async cancel(id: string, reason: string): Promise<Job> {
    if (!env.useMocks) return unwrap(api.post(`/admin/jobs/${id}/cancel`, { reason }));
    await delay();
    const job = findMock(id);
    job.cancellationReason = reason;
    return transition(job, 'CANCELLED', `Cancelled by Fundi admin: ${reason}`);
  },

  async reassign(id: string, technician: JobParty): Promise<Job> {
    if (!env.useMocks) return unwrap(api.post(`/admin/jobs/${id}/reassign`, { technicianId: technician.id }));
    await delay();
    const job = findMock(id);
    const previous = job.technician?.name;
    job.technician = technician;
    return transition(
      job,
      'MATCHING',
      previous
        ? `Customer is negotiating with ${technician.name} instead of ${previous}.`
        : `Customer can now negotiate with ${technician.name}.`,
    );
  },

  /** Creates a request on behalf of a customer; the visit fee comes from the service settings. */
  async create(input: JobInput): Promise<Job> {
<<<<<<< Updated upstream
    if (!env.useMocks) return unwrap(api.post('/admin/jobs', input));
    await delay();
    const partyType = input.partyType ?? 'customer';
    const account =
      partyType === 'customer'
        ? mockDb.customers.find((c) => c.id === input.customerId)
        : mockDb.technicians.find((t) => t.id === input.customerId);
    if (!account) throw new MockNotFoundError(partyType === 'customer' ? 'Customer' : 'Technician', input.customerId);
    const service = findService(input.service);
    const now = new Date().toISOString();
    const number = Math.max(1040, ...mockDb.jobs.map((j) => Number(j.reference.slice(3)) || 0)) + 1;
    const job: Job = {
      id: `job_${Date.now()}`,
      reference: `FD-${number}`,
      service: service.name,
      problem: input.problem.trim(),
      urgency: input.urgency,
      location: input.location.trim(),
      customer: { id: account.id, name: account.name, phone: account.phone },
      status: 'REQUESTED',
      createdAt: now,
      updatedAt: now,
      visitFee: feeFor(service, input.urgency),
      events: [
        {
          id: `evt_${Date.now()}_1`,
          status: 'REQUESTED',
          title: JOB_STATUS_LABEL.REQUESTED,
          text: `Created by Fundi admin for ${account.name}: ${input.problem.trim()}`,
          at: now,
        },
      ],
=======
    const jobInput = input as BackendJobInput;

    validateCoordinates(jobInput);
    validateOptionalAmount(jobInput.offeredAmount);

    if (!jobInput.problem.trim() || !jobInput.location.trim()) {
      throw new ApiError(
        'Problem description and service address are required.',
        400,
      );
    }

    if (!jobInput.paymentId?.trim()) {
      throw new ApiError(
        'A valid booking payment reference is required for this customer.',
        400,
      );
    }

    const serviceTarget = await resolveServiceTarget(
      jobInput.service,
      jobInput.otherServiceName,
    );

    if (!serviceTarget.serviceCategoryId) {
      throw new ApiError(
        'A catalog service category is required to create a paid job booking.',
        400,
      );
    }

    const payload = {
      customerId: jobInput.customerId,
      paymentId: jobInput.paymentId.trim(),
      ...(jobInput.phoneVerificationId?.trim()
        ? { phoneVerificationId: jobInput.phoneVerificationId.trim() }
        : {}),
      serviceCategoryId: serviceTarget.serviceCategoryId,
      description: jobInput.problem.trim(),
      locationAddress: jobInput.location.trim(),
      latitude: roundCoord(jobInput.latitude),
      longitude: roundCoord(jobInput.longitude),
      ...(jobInput.offeredAmount !== undefined
        ? { offeredAmount: jobInput.offeredAmount }
        : {}),
      requestType: jobInput.requestType ?? 'NORMAL',
      priority: backendPriority(jobInput.urgency),
>>>>>>> Stashed changes
    };
    mockDb.jobs.unshift(job);
    return clone(job);
  },

  /** Edits the details of a job that has not been paid for yet, and logs the change. */
  async update(id: string, input: JobEditInput): Promise<Job> {
<<<<<<< Updated upstream
    if (!env.useMocks) return unwrap(api.patch(`/admin/jobs/${id}`, input));
    await delay();
    const job = findMock(id);
    if (!canEdit(job)) throw new ApiError('This job can no longer be edited because the visit fee has been paid.', 409);
    const service = findService(input.service);
    Object.assign(job, {
      service: service.name,
      problem: input.problem.trim(),
      urgency: input.urgency,
      location: input.location.trim(),
      visitFee: feeFor(service, input.urgency),
      updatedAt: new Date().toISOString(),
    });
    job.events.push({
      id: `evt_${job.id}_${job.events.length + 1}`,
      status: job.status,
      title: 'Details edited',
      text: 'Fundi admin updated the service, problem, urgency or location.',
      at: job.updatedAt,
    });
    return clone(job);
=======
    const edit = input as JobEditInput & Partial<JobCreateExtras>;

    if (edit.latitude !== undefined || edit.longitude !== undefined) {
      validateCoordinates({
        latitude: edit.latitude ?? Number.NaN,
        longitude: edit.longitude ?? Number.NaN,
      });
    }
    validateOptionalAmount(edit.offeredAmount);

    const serviceTarget = await resolveServiceTarget(
      edit.service,
      edit.otherServiceName,
    );

    const payload = {
      ...serviceTarget,
      description: edit.problem.trim(),
      locationAddress: edit.location.trim(),
      ...(edit.latitude !== undefined ? { latitude: roundCoord(edit.latitude) } : {}),
      ...(edit.longitude !== undefined ? { longitude: roundCoord(edit.longitude) } : {}),
      ...(edit.offeredAmount !== undefined
        ? { offeredAmount: edit.offeredAmount }
        : {}),
      ...(edit.requestType ? { requestType: edit.requestType } : {}),
      priority: backendPriority(edit.urgency),
    };

    const response = await unwrap(
      api.patch(`/admin/jobs/${id}`, payload),
    );

    return mapBackendJob(response as Parameters<typeof mapBackendJob>[0]);
>>>>>>> Stashed changes
  },

  /** Removes a mistaken or duplicate job; jobs with payments must be cancelled instead. */
  async rate(jobId: string, rating: Rating): Promise<Job> {
    if (!env.useMocks) return unwrap(api.post(`/admin/jobs/${jobId}/rating`, rating));
    await delay();
    const job = findMock(jobId);
    const overall = Number(
      ((rating.quality + rating.professionalism + rating.arrival + rating.communication + rating.value) / 5).toFixed(1),
    );
    const nextRating = {
      ...rating,
      comment: rating.comment.trim(),
      overall,
    };
    job.rating = nextRating;
    job.updatedAt = new Date().toISOString();
    job.events.push({
      id: `evt_${job.id}_${job.events.length + 1}`,
      status: job.status,
      title: 'Customer rating',
      text: `${job.customer.name} rated ${job.technician?.name ?? 'the technician'} ${overall}/5 and left a comment.`,
      at: job.updatedAt,
    });
    return clone(job);
  },

  async confirmCompletion(id: string): Promise<Job> {
    const response = await unwrap(
      api.post(`/admin/jobs/${id}/confirm-completion`),
    );
    return mapBackendJob(response as Parameters<typeof mapBackendJob>[0]);
  },

  async remove(id: string): Promise<void> {
    if (!env.useMocks) {
      await unwrap(api.delete(`/admin/jobs/${id}`));
      return;
    }
    await delay();
    const job = findMock(id);
    if (!canDelete(job)) {
      throw new ApiError('Jobs with payments cannot be deleted. Cancel the job instead to keep its record.', 409);
    }
    mockDb.jobs = mockDb.jobs.filter((j) => j.id !== id);
  },
};

function findService(name: string): Service {
  const service = mockDb.services.find((s) => s.name === name);
  if (!service) throw new ApiError(`The service "${name}" does not exist.`, 400);
  return service;
}

const feeFor = (service: Service, urgency: Urgency) =>
  urgency === 'Emergency' ? service.emergencyVisitFee : service.visitFee;
