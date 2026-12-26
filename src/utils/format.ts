import { Linking } from 'react-native';

import { showAppToast } from '../components/ui/Overlays';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function toDate(iso: string | Date | null | undefined): Date | null {
  if (!iso) return null;
  const d = iso instanceof Date ? iso : new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "3 Mar 2026". */
export function shortDate(t: string | Date | null | undefined): string {
  const d = toDate(t);
  if (!d) return '';
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "5 min ago", "3 hr ago", "2 days ago", or a date. */
export function timeAgo(t: string | Date | null | undefined): string {
  const d = toDate(t);
  if (!d) return 'Just now';
  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return days === 1 ? '1 day ago' : `${days} days ago`;
  return shortDate(d);
}

/** "09:30" from minutes since midnight. */
export function clockTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Turns "07700 900123" or "7700900123" into "+447700900123". */
export function toE164(raw: string): string {
  let d = raw.replace(/[^\d+]/g, '');
  if (d.startsWith('+')) return d;
  if (d.startsWith('44')) return `+${d}`;
  if (d.startsWith('0')) d = d.substring(1);
  return `+44${d}`;
}

export function looksLikeUkMobile(raw: string): boolean {
  return /^\+447\d{9}$/.test(toE164(raw));
}

/** Pretty-prints +447700900123 as 07700 900123. */
export function prettyPhone(e164: string): string {
  const d = e164.replace(/\D/g, '');
  if (d.startsWith('44') && d.length === 12) {
    const local = `0${d.substring(2)}`;
    return `${local.substring(0, 5)} ${local.substring(5)}`;
  }
  return e164;
}

/** Opens a tel:, mailto: or web link. */
export async function openLink(url: string): Promise<void> {
  try {
    await Linking.openURL(url);
  } catch {
    showAppToast("This device can't open that. On a real phone it opens your dialler or mail app.");
  }
}

/** Opens the phone's dialler with `number` filled in. */
export function callNumber(number: string): Promise<void> {
  return openLink(`tel:${number.replace(/[^\d+]/g, '')}`);
}

/** Opens turn-by-turn directions to a point in the phone's maps app. */
export function openDirections(lat: number, lng: number): Promise<void> {
  return openLink(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`);
}

/** "1 plumber", "3 plumbers". */
export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}
