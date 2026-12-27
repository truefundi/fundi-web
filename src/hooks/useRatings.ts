'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ratingsApi,
  type CreateJobRatingInput,
} from '@/lib/api/endpoints/ratings';

export const ratingKeys = {
  all: ['ratings'] as const,
  items: () => [...ratingKeys.all, 'items'] as const,
  job: (jobId: string) => [...ratingKeys.all, 'job', jobId] as const,
  technician: (technicianId: string) =>
    [...ratingKeys.all, 'technician', technicianId] as const,
};

export function useRatingItems() {
  return useQuery({
    queryKey: ratingKeys.items(),
    queryFn: () => ratingsApi.listItems(),
  });
}

export function useJobRating(jobId: string, enabled = true) {
  return useQuery({
    queryKey: ratingKeys.job(jobId),
    queryFn: ({ signal }) => ratingsApi.getJobRating(jobId, signal),
    enabled: Boolean(jobId) && enabled,
    retry: false,
  });
}

export function useTechnicianRatings(technicianId: string) {
  return useQuery({
    queryKey: ratingKeys.technician(technicianId),
    queryFn: ({ signal }) =>
      ratingsApi.getTechnicianRatings(technicianId, signal),
    enabled: Boolean(technicianId),
    staleTime: 30_000,
  });
}

export function useCreateJobRating() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateJobRatingInput) =>
      ratingsApi.submitAdminRating(input),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ratingKeys.job(variables.jobId),
      });
      void queryClient.invalidateQueries({ queryKey: ratingKeys.all });
    },
  });
}
