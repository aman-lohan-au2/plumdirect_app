import axios, { AxiosError } from 'axios';
import { Platform } from 'react-native';
import { API_BASE_URL, API_VERSION } from '@env';

import { getToken } from '../utils/tokenStorage';

let unauthorizedHandler: null | (() => void | Promise<void>) = null;
let isHandlingUnauthorized = false;

export const setUnauthorizedHandler = (handler: null | (() => void | Promise<void>)) => {
  unauthorizedHandler = handler;
};

function resolveApiHost(host: string) {
  const normalized = (host || 'http://localhost:5000').replace(/\/$/, '');
  // The Android emulator can't reach the computer at localhost; 10.0.2.2 is its loopback.
  if (Platform.OS === 'android' && /localhost|127\.0\.0\.1/.test(normalized)) {
    return normalized.replace(/localhost|127\.0\.0\.1/, '10.0.2.2');
  }
  return normalized;
}

/** The API server, e.g. http://10.0.2.2:5000. Files are served from here too. */
export const apiHost = resolveApiHost(API_BASE_URL);
export const apiBaseUrl = `${apiHost}/api/${API_VERSION || 'v1'}`;

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'Device-Type': Platform.OS,
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;

    // Let axios set the multipart boundary itself.
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      if (config.headers && typeof (config.headers as any).delete === 'function') {
        (config.headers as any).delete('Content-Type');
      } else if (config.headers) {
        delete (config.headers as any)['Content-Type'];
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    if (status === 401 && !isHandlingUnauthorized && !url.includes('/auth/otp')) {
      isHandlingUnauthorized = true;
      Promise.resolve(unauthorizedHandler?.())
        .catch((e) => console.error('Unauthorized handler failed:', e))
        .finally(() => {
          isHandlingUnauthorized = false;
        });
    }
    return Promise.reject(error);
  },
);

export default apiClient;
