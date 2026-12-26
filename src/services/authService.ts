import api from './api';
import { toE164 } from '../utils/format';
import type { User } from '../types/models';

/**
 * Phone OTP is how everyone signs in. Plumbers also verify an email address
 * with a 6-digit code. In development, without Twilio or Resend keys, the
 * server returns the code as `devCode` so it can be shown on screen.
 */
export const authService = {
  sendCode: (phone: string) => api.post<{ phone: string; devCode?: string }>('/auth/otp/send', { phone: toE164(phone) }),

  verifyCode: (phone: string, code: string) =>
    api.post<{ token: string; user: User }>('/auth/otp/verify', { phone: toE164(phone), code: code.trim() }),

  me: () => api.get<{ user: User }>('/auth/me'),

  /** Returns null if the address can receive mail, or a reason if not. */
  async checkEmail(email: string): Promise<string | null> {
    const res = await api.post<{ valid: boolean; message: string | null }>('/auth/email/check', { email: email.trim() });
    return res.valid ? null : res.message ?? 'Check your email address.';
  },

  sendEmailCode: (email: string) => api.post<{ sent: boolean; dev: boolean; devCode?: string }>('/auth/email/send-code', { email: email.trim() }),

  verifyEmailCode: (code: string) => api.post<{ verified: boolean; email: string }>('/auth/email/verify', { code: code.trim() }),

  completeCustomerSignup: (p: { name: string; email: string; marketing: boolean }) =>
    api.post<{ user: User }>('/auth/signup/complete', { role: 'customer', ...p }),

  completePlumberSignup: (p: {
    name: string;
    businessName: string | null;
    postcode: string;
    radiusMiles: number;
    gasSafeNumber: string | null;
    photoIdPath: string;
  }) => api.post<{ user: User }>('/auth/signup/complete', { role: 'plumber', ...p }),

  makeMeAdmin: () => api.post<{ user: User }>('/auth/make-admin'),

  registerDevice: (token: string, platform: string) => api.post('/auth/devices', { token, platform }),

  unregisterDevice: (token: string) => api.delete(`/auth/devices/${encodeURIComponent(token)}`),
};
