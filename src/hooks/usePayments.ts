'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  customerPaymentsApi,
  paymentsApi,
  type BookingRequestType,
  type CreateAdminPaymentClaimInput,
  type CreateCompletedPaymentInput,
  type CreatePaymentClaimInput,
  type ExtendPaymentInput,
  type InitiatePaymentInput,
  type PaymentClaim,
  type PaymentClaimStatus,
  type PaymentProviderStatus,
  type ReviewPaymentClaimInput,
  type UpdateCompletedPaymentInput,
} from '@/lib/api/endpoints/payments';

export const paymentKeys = {
  all: ['payments'] as const,
  list: ['payments', 'list'] as const,
  completed: ['payments', 'completed'] as const,
  claims: (status?: PaymentClaimStatus | 'ALL') =>
    ['payments', 'claims', status ?? 'ALL'] as const,
  claim: (claimId: string) => ['payments', 'claim', claimId] as const,
};

const FALLBACK_PROVIDERS: PaymentProviderStatus[] = [
  {
    provider: 'MTN',
    apiEnabled: false,
    apiAvailable: false,
    mode: 'MANUAL',
    executionMode: 'MANUAL',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    provider: 'AIRTEL',
    apiEnabled: false,
    apiAvailable: false,
    mode: 'MANUAL',
    executionMode: 'MANUAL',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

export function usePayments() {
  return useQuery({
    queryKey: paymentKeys.list,
    queryFn: paymentsApi.list,
    refetchInterval: 15_000,
  });
}

export function useCompletedPayments() {
  return useQuery({
    queryKey: paymentKeys.completed,
    queryFn: paymentsApi.listCompleted,
  });
}

export function usePaymentClaims(status?: PaymentClaimStatus) {
  return useQuery({
    queryKey: paymentKeys.claims(status ?? 'ALL'),
    queryFn: () => paymentsApi.listClaims(status),
  });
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
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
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
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
    },
  });
}

export function useCreateCompletedPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCompletedPaymentInput) =>
      paymentsApi.createCompleted(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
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
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
    },
  });
}

export function useDeleteCompletedPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (paymentId: string) => paymentsApi.deleteCompleted(paymentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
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
    queryKey: [...paymentKeys.all, 'providers'] as const,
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