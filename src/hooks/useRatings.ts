'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ratingsApi,
  type CreateJobRatingInput,
} from '@/lib/api/endpoints/ratings';
import { jobKeys } from './useJobs';

export const ratingKeys = {
  all: ['ratings'] as const,
  items: () => [...ratingKeys.all, 'items'] as const,
};

export function useRatingItems() {
  return useQuery({
    queryKey: ratingKeys.items(),
    queryFn: () => ratingsApi.listItems(),
    staleTime: 5 * 60_000,
  });
}

export function useCreateJobRating() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateJobRatingInput) =>
      ratingsApi.submitAdminRating(input),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: jobKeys.detail(variables.jobId),
      });
      void queryClient.invalidateQueries({ queryKey: jobKeys.all });
    },
  });
}