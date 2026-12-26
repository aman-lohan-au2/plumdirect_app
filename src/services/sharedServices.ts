import api, { appendFile, type PickedFile } from './api';
import type { AdminMetrics, AppUpdate, CJob, PendingPlumber, PostcodePlace, PublicProfile, Review } from '../types/models';

export const geoService = {
  lookup: (postcode: string) => api.get<PostcodePlace>('/geo/postcodes', { postcode }),
};

export const updatesService = {
  list: () => api.get<AppUpdate[]>('/notifications'),
  markRead: (id: string) => api.post(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/read-all'),
  remove: (id: string) => api.delete(`/notifications/${id}`),
};

export const reviewsService = {
  profile: (plumberId: string) => api.get<PublicProfile>(`/plumbers/${plumberId}/profile`),
  /** `includeHidden` only works for the plumber's own reviews (shows removed ones too). */
  forPlumber: (plumberId: string, includeHidden = false) =>
    api.get<Review[]>(`/plumbers/${plumberId}/reviews`, includeHidden ? { includeHidden: 'true' } : undefined),
  respond: (reviewId: string, response: string) => api.post(`/reviews/${reviewId}/response`, { response }),
  dispute: (reviewId: string, reason: string) => api.post(`/reviews/${reviewId}/dispute`, { reason }),
};

export const uploadsService = {
  /** ID and insurance documents. Only admins can see them. Returns a private path. */
  async verificationDocument(kind: string, file: PickedFile): Promise<string> {
    const form = new FormData();
    form.append('kind', kind);
    appendFile(form, 'file', file);
    const res = await api.upload<{ path: string }>('/uploads/verification', form);
    return res.path;
  },

  /** Profile photo and work gallery images are public. Returns a "/files/..." path. */
  async profileImage(file: PickedFile, avatar = false): Promise<string> {
    const form = new FormData();
    form.append('avatar', avatar ? 'true' : 'false');
    appendFile(form, 'file', file);
    const res = await api.upload<{ url: string }>('/uploads/profile-image', form);
    return res.url;
  },
};

export const supportService = {
  /** Contact us and feedback. Only admins read these. */
  send: (p: { kind: 'contact' | 'feedback'; message: string; rating?: number | null }) => api.post('/support', p),
};

export const adminService = {
  pendingPlumbers: () => api.get<PendingPlumber[]>('/admin/plumbers/pending'),
  createPlumber: (p: {
    displayName: string;
    businessName?: string;
    phone: string;
    email?: string;
    postcode: string;
    radiusMiles?: number;
    gasSafeNumber?: string;
    gasSafeVerified?: boolean;
  }) => api.post<{ id: string; phone: string }>('/admin/plumbers', p),
  /** Streams the ID photo; load with the auth header (see AuthImage). */
  photoIdPath: (plumberId: string) => `/admin/plumbers/${plumberId}/photo-id`,
  reviewPlumber: (plumberId: string, p: { approve: boolean; gasSafeVerified?: boolean; reason?: string }) =>
    api.post(`/admin/plumbers/${plumberId}/review`, p),
  activeJobs: () => api.get<CJob[]>('/admin/jobs/active'),
  disputedReviews: () => api.get<Review[]>('/admin/reviews/disputed'),
  resolveDispute: (reviewId: string, remove: boolean) => api.post(`/admin/reviews/${reviewId}/resolve`, { remove }),
  metrics: () => api.get<AdminMetrics>('/admin/metrics'),
};
