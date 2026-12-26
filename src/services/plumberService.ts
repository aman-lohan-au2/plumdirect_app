import api from './api';
import type { JobContact, PFeedJob, PlumberSelf, PMyJob, WorkingHours } from '../types/models';

export type PlumberProfileFields = Partial<{
  displayName: string;
  businessName: string | null;
  photoUrl: string;
  bio: string;
  gallery: string[];
  services: string[];
  workingHours: WorkingHours;
  alerts: Record<string, boolean>;
  offersGuarantee: boolean | null;
  gasSafeNumber: string | null;
  documents: Record<string, string>;
  /** Only ever 'pending' (re-check after a new document). */
  verification: 'pending';
}>;

export const plumberService = {
  me: () => api.get<PlumberSelf>('/plumber/me'),

  /** Only the fields above; verification, ratings and location are server-owned. */
  update: (fields: PlumberProfileFields) => api.patch<PlumberSelf>('/plumber/me', fields),

  updateCoverage: (postcode: string, radiusMiles: number) =>
    api.put<{ town: string; postcode: string; address: string; plumber: PlumberSelf }>('/plumber/me/coverage', {
      postcode,
      radiusMiles,
    }),

  async toggleSaved(jobId: string): Promise<boolean> {
    const res = await api.post<{ saved: boolean }>(`/plumber/me/saved-jobs/${jobId}/toggle`);
    return res.saved;
  },

  /** Open jobs sent to him, newest first. Filled, closed and expired jobs drop out. */
  feed: () => api.get<PFeedJob[]>('/plumber/feed'),

  myJobs: () => api.get<PMyJob[]>('/plumber/my-jobs'),

  job: (jobId: string) => api.get<PFeedJob>(`/plumber/jobs/${jobId}`),

  /** Customer contact details, once the customer tapped Interested on him. */
  contact: (jobId: string) => api.get<JobContact>(`/plumber/jobs/${jobId}/contact`),
};
