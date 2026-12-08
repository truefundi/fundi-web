import { api, unwrap } from '../client';

export type TechnicianServiceStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface TechnicianServiceReview {
  id: string;
  categoryId: string | null;
  category: { id: string; name: string } | null;
  customName: string | null;
  yearsOfExperience: number;
  status: TechnicianServiceStatus;
  reviewNote: string | null;
  createdAt: string;
  technician: {
    id: string;
    verificationStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
    fullName: string;
    phoneNumber: string;
  };
  certificates: {
    id: string;
    title: string;
    status: 'SUBMITTED' | 'REVIEWING' | 'ACCEPTED' | 'DENIED';
    certificateType: string | null;
    createdAt: string;
    reused: boolean;
  }[];
}

type ServiceReviewPage = {
  data: TechnicianServiceReview[];
  pagination: { totalPages: number };
};

export const technicianServicesApi = {
  async list(status: TechnicianServiceStatus): Promise<TechnicianServiceReview[]> {
    const first = await unwrap<ServiceReviewPage>(
      api.get('/admin/technician-services', { query: { status, page: 1, limit: 100 } }),
    );
    const rows = [...first.data];
    for (let page = 2; page <= first.pagination.totalPages; page += 1) {
      const next = await unwrap<ServiceReviewPage>(
        api.get('/admin/technician-services', { query: { status, page, limit: 100 } }),
      );
      rows.push(...next.data);
    }
    return rows;
  },

  review(
    serviceId: string,
    status: 'APPROVED' | 'REJECTED',
    reason?: string,
  ): Promise<TechnicianServiceReview> {
    return unwrap(
      api.patch(`/admin/technician-services/${serviceId}/review`, {
        status,
        ...(reason ? { reason } : {}),
      }),
    );
  },
};
