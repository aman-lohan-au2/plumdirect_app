import { apiHost } from '../services/axiosConfig';

/**
 * Turns an API file path ("/files/jobs/…") into a full URL on this phone's
 * API host. Full URLs pass through untouched; empty stays empty.
 */
export function fileUrl(path: string | null | undefined): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${apiHost}${path.startsWith('/') ? '' : '/'}${path}`;
}
