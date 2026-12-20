import { api, unwrap } from '../client';

export interface RatingCriterionItem {
  id: string;
  key: 'quality' | 'professionalism' | 'arrival' | 'communication' | 'value';
  name: string;
  description?: string | null;
  sortOrder?: number;
}

export interface RatingScoresPayload {
  overall: number;
  quality: number;
  professionalism: number;
  arrival: number;
  communication: number;
  value: number;
}

export interface CreateJobRatingInput extends RatingScoresPayload {
  jobId: string;
  comment?: string;
}

export interface JobRatingRecord extends RatingScoresPayload {
  id?: string;
  jobId: string;
  comment: string | null;
  submittedAt?: string;
  items?: { label: string; score: number }[];
}

export interface TechnicianRatingItemAverage {
  key: string;
  label: string;
  average: number;
  count: number;
}

export interface TechnicianRatingsSummary {
  overallAverage: number | null;
  totalRatings: number;
  byItem: TechnicianRatingItemAverage[];
}

function isNotFound(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { status?: number; statusCode?: number; message?: string };
  return (
    e.status === 404 ||
    e.statusCode === 404 ||
    Boolean(e.message && /404|not found/i.test(e.message))
  );
}

export const ratingsApi = {
  listItems(): Promise<RatingCriterionItem[]> {
    return unwrap(api.get<RatingCriterionItem[]>('/rating-items'));
  },

  async getJobRating(
    jobId: string,
    signal?: AbortSignal,
  ): Promise<JobRatingRecord | null> {
    try {
      const res = await unwrap<
        JobRatingRecord | { data?: JobRatingRecord | null } | null
      >(api.get(`/admin/jobs/${jobId}/ratings`, { signal }));
      if (!res) return null;
      if (typeof res === 'object' && 'data' in res) {
        return (res as { data?: JobRatingRecord | null }).data ?? null;
      }
      return res as JobRatingRecord;
    } catch (err) {
      if (isNotFound(err)) return null;
      throw err;
    }
  },

  async getTechnicianRatings(
    technicianId: string,
    signal?: AbortSignal,
  ): Promise<TechnicianRatingsSummary> {
    const raw = await unwrap<Record<string, unknown>>(
      api.get(`/admin/technicians/${technicianId}/ratings`, { signal }),
    );

    const summary =
      raw.summary && typeof raw.summary === 'object'
        ? (raw.summary as Record<string, unknown>)
        : raw;

    const overallCandidate =
      summary.averageScore ??
      raw.overallAverage ??
      raw.averageRating ??
      raw.average ??
      raw.rating;
    const totalCandidate =
      summary.ratingCount ??
      raw.totalRatings ??
      raw.count ??
      raw.total ??
      raw.ratingsSubmitted;

    const rawItems = Array.isArray(summary.items)
      ? summary.items
      : Array.isArray(raw.byItem)
        ? raw.byItem
        : Array.isArray(raw.ratingsByItem)
          ? raw.ratingsByItem
          : Array.isArray(raw.items)
            ? raw.items
            : [];

    const byItem: TechnicianRatingItemAverage[] = rawItems
      .map((item) => {
        const rec = (item ?? {}) as Record<string, unknown>;
        const label = String(
          rec.name ?? rec.label ?? rec.criterion ?? rec.key ?? '',
        ).trim();
        const avg = Number(
          rec.averageScore ?? rec.average ?? rec.score ?? NaN,
        );
        const count = Number(rec.responseCount ?? rec.count ?? rec.total ?? 0);
        if (!label || Number.isNaN(avg)) return null;
        return {
          key: String(rec.key ?? label.toLowerCase().replace(/\s+/g, '_')),
          label,
          average: Number(avg.toFixed(1)),
          count: Number.isNaN(count) ? 0 : count,
        };
      })
      .filter((x): x is TechnicianRatingItemAverage => x !== null);

    return {
      overallAverage:
        typeof overallCandidate === 'number' && !Number.isNaN(overallCandidate)
          ? Number(overallCandidate.toFixed(1))
          : null,
      totalRatings:
        typeof totalCandidate === 'number' && !Number.isNaN(totalCandidate)
          ? totalCandidate
          : 0,
      byItem,
    };
  },

  async submitAdminRating({
    jobId,
    overall,
    quality,
    professionalism,
    arrival,
    communication,
    value,
    comment,
  }: CreateJobRatingInput): Promise<JobRatingRecord> {
    const body = {
      overall: Math.round(overall),
      quality: Math.round(quality),
      professionalism: Math.round(professionalism),
      arrival: Math.round(arrival),
      communication: Math.round(communication),
      value: Math.round(value),
      ...(comment ? { comment } : {}),
    };
    try {
      return await unwrap(
        api.post<JobRatingRecord>(`/admin/jobs/${jobId}/ratings`, body),
      );
    } catch {
      return await unwrap(
        api.patch<JobRatingRecord>(`/admin/jobs/${jobId}/ratings`, body),
      );
    }
  },
};


