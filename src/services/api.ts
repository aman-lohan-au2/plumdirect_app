import { AxiosError } from 'axios';

import apiClient from './axiosConfig';

/** An API error with a message that is safe to show to the user. */
export class ApiError extends Error {
  constructor(message: string, public code = '', public status = 0) {
    super(message);
  }
}

type Envelope<T> = { success: boolean; data?: T; message?: string; code?: string };

function toApiError(e: unknown): ApiError {
  if (e instanceof ApiError) return e;
  const ax = e as AxiosError<Envelope<unknown>>;
  if (ax?.isAxiosError) {
    if (!ax.response) return new ApiError('No connection. Check your internet and try again.', 'network');
    const body = ax.response.data;
    return new ApiError(body?.message || 'Something went wrong. Please try again.', body?.code || '', ax.response.status);
  }
  return new ApiError('Something went wrong. Please try again.');
}

async function unwrap<T>(p: Promise<{ data: Envelope<T> }>): Promise<T> {
  try {
    const res = await p;
    return res.data.data as T;
  } catch (e) {
    throw toApiError(e);
  }
}

/** Thin wrappers that return `data` from the `{success, data}` envelope or throw ApiError. */
export const api = {
  get: <T>(url: string, params?: Record<string, unknown>) => unwrap<T>(apiClient.get(url, { params })),
  post: <T = void>(url: string, body?: unknown) => unwrap<T>(apiClient.post(url, body ?? {})),
  patch: <T>(url: string, body?: unknown) => unwrap<T>(apiClient.patch(url, body ?? {})),
  put: <T>(url: string, body?: unknown) => unwrap<T>(apiClient.put(url, body ?? {})),
  delete: <T = void>(url: string) => unwrap<T>(apiClient.delete(url)),
  upload: <T>(url: string, form: FormData) => unwrap<T>(apiClient.post(url, form, { timeout: 120000 })),
};

/** Turns any error into a short sentence for a toast. */
export function friendlyError(e: unknown): string {
  return toApiError(e).message;
}

/** A picked image, ready for a multipart upload. */
export type PickedFile = { uri: string; name?: string; type?: string };

export function appendFile(form: FormData, field: string, file: PickedFile, index = 0) {
  form.append(field, {
    uri: file.uri,
    name: file.name ?? `photo_${index}.jpg`,
    type: file.type ?? 'image/jpeg',
  } as unknown as Blob);
}

export default api;
