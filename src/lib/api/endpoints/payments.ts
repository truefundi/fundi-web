import { api, unwrap } from '../client';
import type { AdminPage } from '@/types/api';

export type BookingPaymentStatus =
  | 'VALID'
  | 'EXPIRED'
  | 'PAUSED'
  | 'RESUMED'
  | 'COMPLETED';

export type JobRequestType = 'NORMAL' | 'SOS';

export type PaymentClaimStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type PaymentClaimMethod = string;

export interface BookingPayment {
  id: string;
  customerId: string;
  serviceCategoryId: string;
  jobId: string | null;
  externalPaymentId: string;
  phoneNumber: string;
  amount: number;
  requestType?: JobRequestType | null;
  status: BookingPaymentStatus;
  paidAt: string;
  validUntil: string;
  remainingValiditySeconds: number | null;
  extensionCount: number;
  createdAt: string;
  updatedAt: string;
  currency: string;

  customer: {
    id: string;
    fullName: string;
    phoneNumber: string;
  };

  serviceCategory: {
    id: string;
    name: string;
    slug: string;
  };

  job: {
    id: string;
    status: string;
    description: string;
    createdAt: string;
    completedAt: string | null;
    assignmentHistory: {
      technicianId: string | null;
      technicianName: string;
      acceptedAt: string;
      endedAt: string | null;
      endReason: string | null;
      reason: string | null;
    }[];
  } | null;
}

export interface PaymentClaim {
  id: string;
  customerId: string;
  serviceCategoryId: string;
  requestType?: JobRequestType | null;
  amount: number;
  paymentMethod: PaymentClaimMethod;
  paymentNumber: string;
  transactionRef?: string | null;
  status: PaymentClaimStatus;
  reviewNote?: string | null;
  reviewedAt?: string | null;
  bookingPaymentId?: string | null;
  createdAt: string;
  updatedAt: string;

  customer?: {
    id: string;
    fullName: string;
    phoneNumber: string;
  };

  serviceCategory?: {
    id: string;
    name: string;
    slug: string;
  };

  bookingPayment?: {
    id: string;
    status: BookingPaymentStatus;
  } | null;
}

export interface ReviewPaymentClaimInput {
  status: 'APPROVED' | 'REJECTED';
  reviewNote?: string;
}

export interface ExtendPaymentInput {
  days: number;
}

export interface CreateCompletedPaymentInput {
  jobId: string;
  externalPaymentId: string;
  phoneNumber: string;
  paidAt: string;
}

export interface UpdateCompletedPaymentInput {
  externalPaymentId?: string;
  phoneNumber?: string;
  paidAt?: string;
}

export interface PaymentFilters {
  search?: string;
  status?: BookingPaymentStatus;
  requestType?: JobRequestType;
  customerId?: string;
  serviceCategoryId?: string;
  from?: string;
  to?: string;
}

export interface PaymentQuery extends PaymentFilters {
  page?: number;
  limit?: number;
  sortBy?: 'paidAt' | 'createdAt' | 'amount' | 'validUntil';
  sortOrder?: 'asc' | 'desc';
}

export interface PaymentSummary {
  total: number;
  amount: number;
  currency: string;
  byStatus: { status: BookingPaymentStatus; count: number; amount: number }[];
  generatedAt: string;
}

export const paymentsApi = {
  list(
    query: PaymentQuery = {},
    signal?: AbortSignal,
  ): Promise<AdminPage<BookingPayment>> {
    return unwrap(
      api.get<AdminPage<BookingPayment>>('/admin/payments', {
        query: {
          ...query,
          search: query.search?.trim() || undefined,
          page: query.page ?? 1,
          limit: query.limit ?? 20,
        },
        signal,
      }),
    );
  },

  listProviders(): Promise<PaymentProviderStatus[]> {
    return unwrap(api.get<PaymentProviderStatus[]>('/admin/payment-providers'));
  },

  updateProvider(
    provider: MobilePaymentProvider,
    body: UpdatePaymentProviderInput,
  ): Promise<PaymentProviderStatus> {
    return unwrap(
      api.patch<PaymentProviderStatus>(`/admin/payment-providers/${provider}`, body),
    );
  },

  summary(
    filters: PaymentFilters = {},
    signal?: AbortSignal,
  ): Promise<PaymentSummary> {
    return unwrap(
      api.get<PaymentSummary>('/admin/payments/summary', {
        query: { ...filters, search: filters.search?.trim() || undefined },
        signal,
      }),
    );
  },

  extend(paymentId: string, body: ExtendPaymentInput): Promise<BookingPayment> {
    return unwrap(
      api.patch<BookingPayment>(`/admin/payments/${paymentId}/extend`, body),
    );
  },

  listCompleted(): Promise<BookingPayment[]> {
    return unwrap(api.get<BookingPayment[]>('/admin/payments/completed'));
  },

  getCompleted(paymentId: string): Promise<BookingPayment> {
    return unwrap(
      api.get<BookingPayment>(`/admin/payments/completed/${paymentId}`),
    );
  },

  createCompleted(
    body: CreateCompletedPaymentInput,
  ): Promise<BookingPayment> {
    return unwrap(
      api.post<BookingPayment>('/admin/payments/completed', body),
    );
  },

  updateCompleted(
    paymentId: string,
    body: UpdateCompletedPaymentInput,
  ): Promise<BookingPayment> {
    return unwrap(
      api.patch<BookingPayment>(
        `/admin/payments/completed/${paymentId}`,
        body,
      ),
    );
  },

  deleteCompleted(
    paymentId: string,
  ): Promise<{ id: string; deleted?: boolean }> {
    return unwrap(
      api.delete<{ id: string; deleted?: boolean }>(
        `/admin/payments/completed/${paymentId}`,
      ),
    );
  },

  listClaims(
    status?: PaymentClaimStatus,
    signal?: AbortSignal,
  ): Promise<PaymentClaim[]> {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return unwrap(
      api.get<PaymentClaim[]>(`/admin/payment-claims${query}`, { signal }),
    );
  },

  getClaim(claimId: string): Promise<PaymentClaim> {
    return unwrap(
      api.get<PaymentClaim>(`/admin/payment-claims/${claimId}`),
    );
  },

  createAdminClaim(body: CreateAdminPaymentClaimInput): Promise<PaymentClaim> {
    return unwrap(api.post<PaymentClaim>('/admin/payment-claims', body));
  },

  reviewClaim(
    claimId: string,
    body: ReviewPaymentClaimInput,
  ): Promise<PaymentClaim> {
    return unwrap(
      api.patch<PaymentClaim>(`/admin/payment-claims/${claimId}/review`, body),
    );
  },
};

export type BookingRequestType = 'NORMAL' | 'SOS';
export type MobilePaymentProvider = 'MTN' | 'AIRTEL';
export type PaymentMode = 'API' | 'MANUAL';

export interface PaymentQuoteCharge {
  id: string;
  name: string;
  description: string | null;
  chargeType: 'FIXED' | 'PERCENTAGE';
  value: number;
  payer: 'CUSTOMER' | 'FUNDI';
  amount: number;
}

export interface PaymentQuote {
  serviceCategory: { id: string; name: string };
  requestType: BookingRequestType;
  currency: 'RWF';
  baseFee: number;
  charges: PaymentQuoteCharge[];
  customerTotal: number;
  fundiTotal: number;
  total: number;
}

export interface PaymentProviderStatus {
  provider: MobilePaymentProvider;
  isEnabled: boolean;
  apiEnabled: boolean;
  mode: PaymentMode;
  apiAvailable: boolean;
  executionMode: 'SIMULATED' | 'UNAVAILABLE' | string;
  paymentCode: string | null;
  instructions: string | null;
  updatedAt: string | null;
}

export interface UpdatePaymentProviderInput {
  isEnabled?: boolean;
  apiEnabled?: boolean;
  paymentCode?: string | null;
  instructions?: string | null;
}

export interface CheckoutPaymentMethod {
  code: string;
  name: string;
  paymentCode: string | null;
  instructions: string | null;
}

export interface InitiatePaymentInput {
  provider: MobilePaymentProvider;
  serviceCategoryId: string;
  requestType?: BookingRequestType;
  phoneNumber: string;
  idempotencyKey: string;
}

export interface InitiatePaymentResponse {
  transactionId: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | string;
  amount: number;
  currency: string;
  bookingPaymentId?: string | null;
  message?: string;
}

export interface MyBookingPayment {
  id: string;
  externalPaymentId: string;
  jobId: string | null;
  serviceCategoryId: string;
  service: string;
  requestType: BookingRequestType;
  status: 'VALID' | 'EXPIRED' | 'PAUSED' | 'RESUMED' | 'COMPLETED';
  amount: number;
  currency: string;
  paidAt: string;
  validUntil: string;
  pricingDetails: PaymentQuote | null;
}

export interface CreatePaymentClaimInput {
  serviceCategoryId: string;
  requestType: BookingRequestType;
  amount: number;
  paymentMethod: PaymentClaimMethod;
  paymentNumber: string;
}

export interface CreateAdminPaymentClaimInput extends CreatePaymentClaimInput {
  customerId: string;
}

export interface PaymentClaimRecord {
  id: string;
  serviceCategoryId: string;
  requestType: BookingRequestType;
  amount: number;
  paymentMethod: PaymentClaimMethod;
  paymentNumber: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  bookingPayment: {
    id: string;
    jobId: string | null;
    status: MyBookingPayment['status'];
    amount: number;
    paidAt: string;
    validUntil: string;
  } | null;
  pricingDetails: PaymentQuote | null;
}

export const customerPaymentsApi = {
  getQuote(
    serviceCategoryId: string,
    requestType: BookingRequestType = 'NORMAL',
  ): Promise<PaymentQuote> {
    const params = new URLSearchParams({
      serviceCategoryId,
      requestType,
    });
    return unwrap(
      api.get<PaymentQuote>(`/payments/quote?${params.toString()}`),
    );
  },

  listMethods(): Promise<CheckoutPaymentMethod[]> {
    return unwrap(
      api.get<CheckoutPaymentMethod[]>('/payments/methods'),
    );
  },

  listProviders(): Promise<PaymentProviderStatus[]> {
    return unwrap(api.get<PaymentProviderStatus[]>('/payments/providers'));
  },

  initiate(body: InitiatePaymentInput): Promise<InitiatePaymentResponse> {
    return unwrap(
      api.post<InitiatePaymentResponse>('/payments/initiate', body),
    );
  },

  getTransaction(transactionId: string): Promise<InitiatePaymentResponse> {
    return unwrap(
      api.get<InitiatePaymentResponse>(`/payments/transactions/${transactionId}`),
    );
  },

  submitClaim(body: CreatePaymentClaimInput): Promise<PaymentClaimRecord> {
    return unwrap(
      api.post<PaymentClaimRecord>('/payments/claims', body),
    );
  },

  listMine(): Promise<MyBookingPayment[]> {
    return unwrap(api.get<MyBookingPayment[]>('/payments/mine'));
  },

  listMyClaims(): Promise<PaymentClaimRecord[]> {
    return unwrap(api.get<PaymentClaimRecord[]>('/payments/claims/mine'));
  },
};
