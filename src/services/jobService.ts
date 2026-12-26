import api, { appendFile, type PickedFile } from './api';
import type { CloseReason, JobProgress, PostJobResult, RecommendedPlumber } from '../types/models';

export type PostJobPayload = {
  category: string;
  title: string;
  description: string;
  urgency: string;
  postcode: string;
  property?: string;
  answers?: Record<string, string>;
  customerName?: string;
};

export type ReviewInput = { scores: Record<string, number>; text: string; recommend: boolean };

/** Every job change goes through the API; the app never edits job state itself. */
export const jobService = {
  // ── Customer ──────────────────────────────────────────────────────────

  /** Posts the job and its photos in one multipart request. */
  postJob(payload: PostJobPayload, photos: PickedFile[]) {
    const form = new FormData();
    form.append('payload', JSON.stringify(payload));
    photos.forEach((p, i) => appendFile(form, 'photos', p, i));
    return api.upload<PostJobResult>('/jobs', form);
  },

  async recommendPlumbers(jobId: string): Promise<RecommendedPlumber[]> {
    const res = await api.get<{ plumbers: RecommendedPlumber[] }>(`/jobs/${jobId}/recommended-plumbers`);
    return res.plumbers;
  },

  async invitePlumbers(jobId: string, plumberIds: string[]): Promise<number> {
    const res = await api.post<{ invited: number }>(`/jobs/${jobId}/invites`, { plumberIds });
    return res.invited;
  },

  /** The customer taps Interested (both sides get each other's mobile) or Not interested, with a reason. */
  respondToInterest: (jobId: string, plumberId: string, share: boolean, reason?: string) =>
    api.post(`/jobs/${jobId}/responders/${plumberId}/respond`, { share, reason }),

  confirmHired: (jobId: string, confirmed: boolean) => api.post<{ confirmed: boolean }>(`/jobs/${jobId}/confirm-hired`, { confirmed }),

  closeJob: (jobId: string, reason: CloseReason, plumberId?: string, review?: ReviewInput) =>
    api.post(`/jobs/${jobId}/close`, { reason, plumberId, review }),

  // ── Plumber ───────────────────────────────────────────────────────────

  /** `comment` is an optional note the customer sees with the interest. */
  expressInterest: (jobId: string, comment = '') => api.post(`/jobs/${jobId}/interest`, { comment }),
  withdrawInterest: (jobId: string) => api.delete(`/jobs/${jobId}/interest`),
  markHired: (jobId: string) => api.post(`/jobs/${jobId}/hired`),
  markNotHired: (jobId: string) => api.post(`/jobs/${jobId}/not-hired`),
  setProgress: (jobId: string, state: JobProgress, etaMinutes?: number) => api.post(`/jobs/${jobId}/progress`, { state, etaMinutes }),
};
