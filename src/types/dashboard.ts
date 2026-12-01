export type DashboardPeriod = '7d' | '14d' | '30d' | '90d' | 'today' | 'week' | 'month' | string;

export interface DashboardQuery {
  period?: DashboardPeriod;
  from?: string;
  to?: string;
  section?: string;
  serviceCategoryId?: string;
}

export interface TrendPoint {
  bucket: string;
  value?: number | null;
}

export interface TrendSeriesItem {
  key?: string;
  label?: string;
  name?: string;
  data: TrendPoint[];
}

export type DashboardTrendSeries = TrendSeriesItem;

export interface StatusBreakdownRow {
  status: string;
  count: number;
}

export interface CategoryBreakdownRow {
  serviceCategory?: string;
  category?: { id?: string; name?: string | null } | null;
  count: number;
  revenue?: number;
}

export interface TopTechnicianRow {
  id?: string;
  name?: string;
  fullName?: string;
  jobsCompleted?: number;
  completedJobs?: number;
  rating?: number | null;
}

export interface ActivityEventItem {
  id?: string;
  title?: string;
  message?: string;
  description?: string;
  timestamp?: string;
  createdAt?: string;
  type?: string;
}

export interface DashboardMetricCard {
  key?: string;
  label: string;
  value: string | number;
  hint?: string | null;
  delta?: number | string | null;
}

export interface DashboardOverviewData {
  metrics?: DashboardMetricCard[];
  kpis?: DashboardMetricCard[];
  conversations?: Array<{
    id?: string;
    customerName?: string;
    technicianName?: string;
    status?: string;
    service?: string;
    lastMessageAt?: string;
  }>;
  recentActivity?: ActivityEventItem[];
}

export type DashboardOverview = DashboardOverviewData;

export interface DashboardBreakdownsData {
  byStatus?: StatusBreakdownRow[];
  byCategory?: CategoryBreakdownRow[];
  byServiceCategory?: CategoryBreakdownRow[];
  payments?: Array<{
    id?: string;
    reference?: string;
    amount?: number;
    status?: string;
    method?: string;
    createdAt?: string;
  }>;
  topTechnicians?: TopTechnicianRow[];
}

export interface DashboardAnalyticsResponse {
  trends?: TrendSeriesItem[];
  series?: TrendSeriesItem[];
  breakdowns?: DashboardBreakdownsData;
  topTechnicians?: TopTechnicianRow[];
  activity?: {
    data?: ActivityEventItem[];
  };
}