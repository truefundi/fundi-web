'use client';

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import {
  customerPaymentsApi,
  paymentsApi,
  type BookingPayment,
  type BookingRequestType,
  type CreateAdminPaymentClaimInput,
  type CreateCompletedPaymentInput,
  type CreatePaymentClaimInput,
  type ExtendPaymentInput,
  type InitiatePaymentInput,
  type PaymentClaim,
  type PaymentClaimStatus,
  type PaymentProviderStatus,
  type CheckoutPaymentMethod,
  type ReviewPaymentClaimInput,
  type UpdateCompletedPaymentInput,
  type PaymentFilters,
  type PaymentQuery,
  type MobilePaymentProvider,
  type UpdatePaymentProviderInput,
} from '@/lib/api/endpoints/payments';
import type { AdminPage } from '@/types/api';

export const paymentKeys = {
  all: ['payments'] as const,
  list: (query: PaymentQuery) => ['payments', 'list', query] as const,
  summary: (filters: PaymentFilters) => ['payments', 'summary', filters] as const,
  claims: (status?: PaymentClaimStatus | 'ALL') =>
    ['payments', 'claims', status ?? 'ALL'] as const,
  claim: (claimId: string) => ['payments', 'claim', claimId] as const,
  providerConfig: () => ['payments', 'provider-config'] as const,
  providerStatus: () => ['payments', 'providers'] as const,
  methods: () => ['payments', 'methods'] as const,
};

const FALLBACK_PROVIDERS: PaymentProviderStatus[] = [
  {
    provider: 'MTN',
    isEnabled: true,
    apiEnabled: false,
    apiAvailable: false,
    mode: 'MANUAL',
    executionMode: 'MANUAL',
    paymentCode: null,
    instructions: null,
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    provider: 'AIRTEL',
    isEnabled: true,
    apiEnabled: false,
    apiAvailable: false,
    mode: 'MANUAL',
    executionMode: 'MANUAL',
    paymentCode: null,
    instructions: null,
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

export function usePayments(query: PaymentQuery = {}, enabled = true) {
  return useQuery({
    queryKey: paymentKeys.list(query),
    queryFn: ({ signal }) => paymentsApi.list(query, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function usePaymentSummary(filters: PaymentFilters = {}) {
  return useQuery({
    queryKey: paymentKeys.summary(filters),
    queryFn: ({ signal }) => paymentsApi.summary(filters, signal),
    staleTime: 15_000,
  });
}

export function usePaymentClaims(status?: PaymentClaimStatus, enabled = true) {
  return useQuery({
    queryKey: paymentKeys.claims(status ?? 'ALL'),
    queryFn: ({ signal }) => paymentsApi.listClaims(status, signal),
    enabled,
  });
}

/** Aggregates change even when the visible row can be patched in place. */
function invalidatePaymentAggregates(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['payments', 'summary'] }),
    queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
  ]);
}

function patchPayment(
  queryClient: QueryClient,
  updated: BookingPayment,
): void {
  queryClient.setQueriesData<AdminPage<BookingPayment>>(
    { queryKey: ['payments', 'list'] as const },
    (page) =>
      page
        ? {
            ...page,
            data: page.data.map((row) =>
              row.id === updated.id ? updated : row,
            ),
          }
        : page,
  );
}

function removePayment(queryClient: QueryClient, paymentId: string): void {
  queryClient.setQueriesData<AdminPage<BookingPayment>>(
    { queryKey: ['payments', 'list'] as const },
    (page) =>
      page
        ? {
            ...page,
            data: page.data.filter((row) => row.id !== paymentId),
            pagination: {
              ...page.pagination,
              total: Math.max(0, page.pagination.total - 1),
            },
          }
        : page,
  );
}

function patchClaim(queryClient: QueryClient, updated: PaymentClaim): void {
  queryClient.setQueriesData<PaymentClaim[]>(
    { queryKey: ['payments', 'claims'] as const },
    (rows) =>
      rows?.map((row) => (row.id === updated.id ? updated : row)) ?? rows,
  );
}

export function invalidatePaymentDependents(queryClient: QueryClient) {
  return Promise.all(
    ['payments', 'jobs', 'dashboard'].map((key) =>
      queryClient.invalidateQueries({ queryKey: [key] }),
    ),
  );
}

export function useAdminPaymentClaim(
  claimId: string | undefined,
  enabled = true,
) {
  return useQuery<PaymentClaim>({
    queryKey: paymentKeys.claim(claimId ?? ''),
    queryFn: () => {
      if (!claimId) throw new Error('Payment claim ID is required.');
      return paymentsApi.getClaim(claimId);
    },
    enabled: enabled && Boolean(claimId),
    refetchInterval: (query) =>
      query.state.data?.status === 'PENDING' ? 10_000 : false,
    retry: false,
  });
}

export function useReviewPaymentClaim() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      claimId,
      ...body
    }: { claimId: string } & ReviewPaymentClaimInput) =>
      paymentsApi.reviewClaim(claimId, body),
    onSuccess: (claim) => {
      patchClaim(queryClient, claim);
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ['payments', 'list'] as const }),
        invalidatePaymentAggregates(queryClient),
      ]);
    },
  });
}

export function useExtendPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      paymentId,
      days,
    }: { paymentId: string } & ExtendPaymentInput) =>
      paymentsApi.extend(paymentId, { days }),
    onSuccess: (payment) => {
      patchPayment(queryClient, payment);
      void invalidatePaymentAggregates(queryClient);
    },
  });
}

export function useCreateCompletedPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCompletedPaymentInput) =>
      paymentsApi.createCompleted(body),
    onSuccess: () => {
      // A new row affects sorting and totals, so fetch the list once.
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ['payments', 'list'] as const }),
        invalidatePaymentAggregates(queryClient),
      ]);
    },
  });
}

export function useUpdateCompletedPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      paymentId,
      ...body
    }: { paymentId: string } & UpdateCompletedPaymentInput) =>
      paymentsApi.updateCompleted(paymentId, body),
    onSuccess: (payment) => {
      patchPayment(queryClient, payment);
      void invalidatePaymentAggregates(queryClient);
    },
  });
}

export function useDeleteCompletedPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (paymentId: string) => paymentsApi.deleteCompleted(paymentId),
    onSuccess: (_, paymentId) => {
      removePayment(queryClient, paymentId);
      void invalidatePaymentAggregates(queryClient);
    },
  });
}
export function usePaymentQuote(
  serviceCategoryId: string | undefined,
  requestType: BookingRequestType = 'NORMAL',
  enabled = true,
) {
  return useQuery({
    queryKey: [
      ...paymentKeys.all,
      'quote',
      serviceCategoryId,
      requestType,
    ] as const,
    queryFn: () =>
      customerPaymentsApi.getQuote(serviceCategoryId as string, requestType),
    enabled: enabled && Boolean(serviceCategoryId),
    retry: false,
  });
}

export function usePaymentProviders(enabled = false) {
  return useQuery({
    queryKey: paymentKeys.providerStatus(),
    queryFn: async (): Promise<PaymentProviderStatus[]> => {
      try {
        const list = await customerPaymentsApi.listProviders();
        return list.length > 0 ? list : FALLBACK_PROVIDERS;
      } catch {
        return FALLBACK_PROVIDERS;
      }
    },
    enabled,
    initialData: FALLBACK_PROVIDERS,
    staleTime: Infinity,
    retry: false,
  });
}

export function useAdminPaymentProviders(enabled = true) {
  return useQuery({
    queryKey: paymentKeys.providerConfig(),
    queryFn: () => paymentsApi.listProviders(),
    enabled,
    staleTime: 15_000,
  });
}

export function useUpdatePaymentProvider() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      provider,
      ...body
    }: { provider: MobilePaymentProvider } & UpdatePaymentProviderInput) =>
      paymentsApi.updateProvider(provider, body),
    onSuccess: () => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: paymentKeys.providerConfig() }),
        queryClient.invalidateQueries({ queryKey: paymentKeys.providerStatus() }),
        queryClient.invalidateQueries({ queryKey: paymentKeys.methods() }),
      ]);
    },
  });
}

export function useCheckoutPaymentMethods(enabled = false) {
  return useQuery<CheckoutPaymentMethod[]>({
    queryKey: paymentKeys.methods(),
    queryFn: () => customerPaymentsApi.listMethods(),
    enabled,
    staleTime: 0,
    retry: false,
  });
}

export function useInitiatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: InitiatePaymentInput) =>
      customerPaymentsApi.initiate(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
    },
  });
}

export function useSubmitPaymentClaim() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreatePaymentClaimInput) =>
      customerPaymentsApi.submitClaim(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
    },
  });
}

export function useSubmitAdminPaymentClaim() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateAdminPaymentClaimInput) =>
      paymentsApi.createAdminClaim(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
    },
  });
}
