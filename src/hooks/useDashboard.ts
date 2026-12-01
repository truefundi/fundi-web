'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api';

export const dashboardKeys = {
  peopleGrowth: ['dashboard', 'people-growth'] as const,
  jobSummary: ['dashboard', 'job-summary'] as const,
};

export function useJobSummary() {
  return useQuery({ queryKey: dashboardKeys.jobSummary, queryFn: dashboardApi.jobSummary });
}

export function useDashboardAnalytics(
  _query?: unknown,
  _ready?: unknown,
  _section?: unknown,
) {
  void _query;
  void _ready;
  void _section;

  const makeSlice = (data: any) => ({
    data,
    isLoading: false,
    isPending: false,
    isError: false,
    error: null as { message?: string } | null,
    refetch: async () => ({ data }),
  });

  return {
    overview: makeSlice({
      metrics: [],
      kpis: [],
      conversations: [],
      recentActivity: [],
      users: { newAccounts: 0 },
      jobs: { created: 0, completedInPeriod: 0, createdByStatusAndRequestType: [] },
      payments: { bookingAmount: 0, count: 0 },
      ratings: { averageScore: null, count: 0 },
      technicians: { newProfiles: 0 },
      catalog: { currentServices: [] },
      chat: { messages: 0 },
      disputes: { currentlyUnresolved: 0 },
      cancellationRequests: [],
      jobOffers: [],
      broadcasts: { sent: 0 },
      notificationsCreated: 0,
      auditEvents: 0,
    }),
    breakdowns: makeSlice({
      byStatus: [],
      byCategory: [],
      payments: [],
      topTechnicians: [],
      jobs: { statusRequestTypePriority: [], serviceCategories: [] },
      technicians: { verificationStatus: [] },
      catalog: { servicesByCategoryAndStatus: [] },
      ratingsByItem: [],
    }),
    trends: makeSlice({
      series: [],
      interval: 'day',
    }),
    topTechnicians: makeSlice({
      data: [],
    }),
    activity: makeSlice({
      data: [],
    }),
  };
}

export function useDashboardActivityStream(params?: Record<string, unknown>) {
  void params;
  const data = { data: [] as any[] };
  return {
    data,
    isLoading: false,
    isPending: false,
    isError: false,
    error: null as { message?: string } | null,
    refetch: async () => ({ data }),
  };
}