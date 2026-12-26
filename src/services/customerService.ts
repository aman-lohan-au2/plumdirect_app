import api from './api';
import type { CAddress, CJob, CustomerMe } from '../types/models';

export const customerService = {
  me: () => api.get<CustomerMe>('/customer/me'),

  update: (fields: Partial<{ name: string; email: string; marketing: boolean; addresses: CAddress[]; alerts: Record<string, boolean> }>) =>
    api.patch<CustomerMe>('/customer/me', fields),

  /** The customer's jobs, newest first. */
  jobs: () => api.get<CJob[]>('/customer/jobs'),

  job: (jobId: string) => api.get<CJob>(`/customer/jobs/${jobId}`),
};
