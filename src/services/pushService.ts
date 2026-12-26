import { PermissionsAndroid, Platform } from 'react-native';

import { authService } from './authService';
import type { NotificationData } from '../types/models';

/**
 * Push notifications through Firebase Cloud Messaging.
 *
 *  * Asks for permission (Android 13+ and iOS show the system prompt once).
 *  * Registers this phone's token with the API, so the server can reach it.
 *  * Shows an in-app banner when a notification arrives while the app is open.
 *  * Opens the right screen when a notification is tapped.
 *
 * Everything is guarded: without google-services.json / GoogleService-Info.plist
 * Firebase isn't configured and push is simply off. The Updates tab still
 * shows everything a push would have.
 */

type RemoteMessage = { notification?: { title?: string; body?: string }; data?: Record<string, unknown> };
type Messaging = {
  requestPermission: () => Promise<number>;
  getToken: () => Promise<string>;
  deleteToken: () => Promise<void>;
  onTokenRefresh: (cb: (t: string) => void) => () => void;
  onMessage: (cb: (m: RemoteMessage) => void) => () => void;
  onNotificationOpenedApp: (cb: (m: RemoteMessage) => void) => () => void;
  getInitialNotification: () => Promise<RemoteMessage | null>;
  registerDeviceForRemoteMessages?: () => Promise<void>;
};

function messaging(): Messaging | null {
  try {
    const app = require('@react-native-firebase/app').default;
    if (!app.apps || app.apps.length === 0) return null;
    const m = require('@react-native-firebase/messaging').default;
    return m() as Messaging;
  } catch {
    return null;
  }
}

export type BannerHandler = (title: string, body: string, data: NotificationData) => void;

let token: string | null = null;
let unsubRefresh: (() => void) | null = null;
let onOpen: ((data: NotificationData) => void) | null = null;
let onBanner: BannerHandler | null = null;
let pending: NotificationData | null = null;
let listening = false;

const toData = (m: RemoteMessage): NotificationData => {
  const d = (m.data ?? {}) as Record<string, string>;
  return {
    type: String(d.type ?? ''),
    jobId: d.jobId ?? null,
    plumberId: d.plumberId ?? null,
    role: (d.role as NotificationData['role']) ?? undefined,
  };
};

export const pushService = {
  /** Shows the system permission prompt. Safe to call more than once. */
  async askPermission(): Promise<boolean> {
    try {
      if (Platform.OS === 'android' && Number(Platform.Version) >= 33) {
        const r = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
        if (r !== PermissionsAndroid.RESULTS.GRANTED) return false;
      }
      const m = messaging();
      if (!m) return false;
      const status = await m.requestPermission();
      return status === 1 || status === 2;
    } catch {
      return false;
    }
  },

  /** Listens for foreground messages and taps. Call once at start-up. */
  init(handlers: { onOpen: (data: NotificationData) => void; onBanner: BannerHandler }) {
    onOpen = handlers.onOpen;
    onBanner = handlers.onBanner;
    const m = messaging();
    if (!m || listening) return;
    listening = true;
    m.onMessage((msg) => {
      const n = msg.notification;
      if (n) onBanner?.(n.title ?? 'Plumb Direct', n.body ?? '', toData(msg));
    });
    m.onNotificationOpenedApp((msg) => pushService.open(toData(msg)));
    m.getInitialNotification().then((msg) => {
      if (msg) pending = toData(msg);
    });
  },

  /** Saves this phone's token against the signed-in account. */
  async register() {
    await pushService.askPermission();
    const m = messaging();
    if (!m) return;
    try {
      await m.registerDeviceForRemoteMessages?.();
      const t = await m.getToken();
      if (t) {
        token = t;
        await authService.registerDevice(t, Platform.OS);
      }
      unsubRefresh?.();
      unsubRefresh = m.onTokenRefresh(async (next) => {
        token = next;
        await authService.registerDevice(next, Platform.OS).catch(() => undefined);
      });
    } catch (e) {
      // Simulators without push support land here.
      console.warn('Push registration skipped:', e);
    }
  },

  /** Called on sign-out so this phone stops getting the old account's pushes. */
  async unregister() {
    unsubRefresh?.();
    unsubRefresh = null;
    try {
      if (token) await authService.unregisterDevice(token);
      await messaging()?.deleteToken();
    } catch {
      // Already signed out on the server, or push was never set up.
    }
    token = null;
  },

  /** Opens a notification's screen now, or remembers it until the app is ready. */
  open(data: NotificationData) {
    if (!onOpen) {
      pending = data;
      return;
    }
    onOpen(data);
  },

  /** The tab screens call this once loaded, to open a notification that launched the app. */
  consumePending() {
    const p = pending;
    if (!p || !onOpen) return;
    pending = null;
    setTimeout(() => onOpen?.(p), 0);
  },
};
