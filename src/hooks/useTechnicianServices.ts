'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { technicianServicesApi, type TechnicianServiceStatus } from '@/lib/api/endpoints/technician-services';

export const technicianServiceKeys = {
  list: (status: TechnicianServiceStatus, adminId?: string) =>
    ['technician-services', status, adminId] as const,
};

export function useTechnicianServiceReviews(status: TechnicianServiceStatus) {
  const { user } = useAuth();
  return useQuery({
    queryKey: technicianServiceKeys.list(status, user?.id),
    queryFn: () => technicianServicesApi.list(status),
  });
}

export function useReviewTechnicianService(status: TechnicianServiceStatus) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      serviceId,
      decision,
      reason,
    }: {
      serviceId: string;
      decision: 'APPROVED' | 'REJECTED';
      reason?: string;
    }) => technicianServicesApi.review(serviceId, decision, reason),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['technician-services', status],
      });
    },
  });
}
