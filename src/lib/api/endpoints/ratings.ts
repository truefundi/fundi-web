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
}

export const ratingsApi = {
  listItems(): Promise<RatingCriterionItem[]> {
    return unwrap(api.get<RatingCriterionItem[]>('/rating-items'));
  },

  submitAdminRating({
    jobId,
    overall,
    quality,
    professionalism,
    arrival,
    communication,
    value,
    comment,
  }: CreateJobRatingInput): Promise<JobRatingRecord> {
    return unwrap(
      api.post<JobRatingRecord>(`/admin/jobs/${jobId}/rating`, {
        overall: Math.round(overall),
        quality: Math.round(quality),
        professionalism: Math.round(professionalism),
        arrival: Math.round(arrival),
        communication: Math.round(communication),
        value: Math.round(value),
        ...(comment ? { comment } : {}),
      }),
    );
  },
};