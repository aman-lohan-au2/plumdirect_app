import type { AppUpdate, CJob, CResponder, JobStage, PFeedJob, PlumberSelf, PMyJob, WorkingHours } from '../types/models';
import { AppIcon, AppIcons } from '../theme';
import { shortDate } from './format';

// ── Customer jobs ─────────────────────────────────────────────────────────

export const responderName = (r: Pick<CResponder, 'businessName' | 'name'>) =>
  r.businessName ? r.businessName : r.name ? r.name : 'Plumber';

/** Responders that haven't withdrawn. */
export const visibleResponders = (j: CJob) => j.responders.filter((r) => r.status !== 'withdrawn');
export const isActiveJob = (j: CJob) => j.status === 'open' || j.status === 'hiredPending' || j.status === 'hired';
export const interestedOf = (j: CJob) => j.responders.filter((r) => r.status === 'interested');
export const shortlistedOf = (j: CJob) => j.responders.filter((r) => r.status === 'shortlisted');
export const declinedOf = (j: CJob) => j.responders.filter((r) => r.status === 'declined');
export const responderOf = (j: CJob, plumberId: string | null | undefined) =>
  plumberId ? j.responders.find((r) => r.plumberId === plumberId) ?? null : null;
export const postedLabel = (j: { createdAt: string | null }) => (j.createdAt ? `Posted ${shortDate(j.createdAt)}` : 'Posted just now');

// ── Plumber jobs ──────────────────────────────────────────────────────────

export const milesLabel = (j: PFeedJob) =>
  j.distanceMiles == null ? j.areaLabel : `${j.areaLabel} · ${j.distanceMiles.toFixed(1)} mi away`;

export const urgencyLabel = (urgency: string) =>
  ({ emergency: 'Emergency, today', twoDays: 'Within 2 days', twoWeeks: 'Within 2 weeks' } as Record<string, string>)[urgency] ?? 'Flexible';

export const archivedLabel = (j: PMyJob) =>
  ({
    declined: 'Customer went another way',
    hiredSomeoneElse: 'Customer hired someone else',
    notHired: 'You said you were not hired',
  } as Record<string, string>)[j.archivedReason ?? ''] ?? 'Closed';

export function stageOf(myJobs: PMyJob[] | undefined, jobId: string): JobStage {
  return myJobs?.find((m) => m.id === jobId)?.stage ?? 'open';
}

export function jobsIn(myJobs: PMyJob[] | undefined, stages: JobStage[]): PMyJob[] {
  return (myJobs ?? [])
    .filter((j) => stages.includes(j.stage))
    .sort((a, b) => new Date(b.updatedAt ?? 0).getTime() - new Date(a.updatedAt ?? 0).getTime());
}

export type JobSort = 'newest' | 'nearest';

export type HomeFilters = {
  search: string;
  categories: string[];
  fewRepliesOnly: boolean;
  emergencyOnly: boolean;
  invitedOnly: boolean;
  sort: JobSort;
};

/**
 * Open jobs for the Home tab. Jobs he has already acted on show with a tag
 * until he archives them; closed and filled jobs drop off. Emergencies first.
 */
export function homeJobs(feed: PFeedJob[] | undefined, myJobs: PMyJob[] | undefined, f: HomeFilters): PFeedJob[] {
  const q = f.search.trim().toLowerCase();
  const list = (feed ?? []).filter((j) => {
    // A hire the customer hasn't confirmed yet doesn't take the job off the market.
    if (j.status !== 'open' && j.status !== 'hiredPending') return false;
    const stage = stageOf(myJobs, j.id);
    if (stage === 'archived' || stage === 'won') return false;
    if (f.categories.length > 0 && !f.categories.includes(j.categoryName)) return false;
    if (f.fewRepliesOnly && j.responderCount > 1) return false;
    if (f.emergencyOnly && !j.isEmergency) return false;
    if (f.invitedOnly && !j.invited) return false;
    if (q) {
      const hay = `${j.title} ${j.categoryName} ${j.areaLabel} ${j.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  return list.sort((a, b) => {
    if (a.isEmergency !== b.isEmergency) return a.isEmergency ? -1 : 1;
    if (f.sort === 'nearest') return (a.distanceMiles ?? 999) - (b.distanceMiles ?? 999);
    return new Date(b.createdAt ?? Date.now()).getTime() - new Date(a.createdAt ?? Date.now()).getTime();
  });
}

export function allCategories(feed: PFeedJob[] | undefined): string[] {
  return [...new Set((feed ?? []).map((j) => j.categoryName))].sort();
}

// ── Plumber profile ───────────────────────────────────────────────────────

export const plumberName = (p: Pick<PlumberSelf, 'businessName' | 'displayName'>) => (p.businessName ? p.businessName : p.displayName);
export const radiusMiles = (p: Pick<PlumberSelf, 'serviceRadiusKm'>) => Math.round((p.serviceRadiusKm ?? 24) * 0.621371);
export const isApproved = (p: Pick<PlumberSelf, 'verification'>) => p.verification === 'approved';
/** Alerts are on unless turned off. */
export const alertOn = (p: Pick<PlumberSelf, 'alerts'>, key: string) => p.alerts?.[key] !== false;

export function canReceiveJobs(p: PlumberSelf): boolean {
  if (!isApproved(p)) return false;
  if (p.subscription === 'active') return true;
  if (p.subscription === 'trialing') return p.trialEndsAt == null || new Date(p.trialEndsAt).getTime() > Date.now();
  return false;
}

export function trialDaysLeft(p: PlumberSelf): number {
  if (!p.trialEndsAt) return 0;
  const days = Math.floor((new Date(p.trialEndsAt).getTime() - Date.now()) / 86400000);
  return Math.min(999, Math.max(0, days));
}

/** Working hours for one ISO weekday (1 = Monday), in minutes since midnight. */
export type DayHours = { weekday: number; on: boolean; start: number; end: number };

export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Monday to Saturday 08:00 to 18:00 (Saturday 09:00 to 14:00) until he sets his own. */
export function hoursOf(wh: WorkingHours | null | undefined): DayHours[] {
  const m = wh ?? {};
  return [1, 2, 3, 4, 5, 6, 7].map((d) => {
    const key = String(d);
    if (!(key in m)) return { weekday: d, on: d <= 6, start: d === 6 ? 540 : 480, end: d === 6 ? 840 : 1080 };
    const v = m[key];
    if (v && typeof v === 'object') return { weekday: d, on: true, start: v.start ?? 480, end: v.end ?? 1080 };
    return { weekday: d, on: false, start: 480, end: 1080 };
  });
}

export function hoursToMap(days: DayHours[]): WorkingHours {
  return Object.fromEntries(days.map((d) => [String(d.weekday), d.on ? { start: d.start, end: d.end } : null]));
}

// ── Updates ───────────────────────────────────────────────────────────────

export function updateIcon(u: Pick<AppUpdate, 'type'>): AppIcon {
  switch (u.type) {
    case 'interest':
      return AppIcons.waving;
    case 'shortlisted':
      return AppIcons.call;
    case 'confirm_hired':
    case 'hired_confirmed':
      return AppIcons.hired;
    case 'hired_rejected':
    case 'declined':
    case 'job_filled':
      return AppIcons.declined;
    case 'review':
    case 'review_prompt':
      return AppIcons.star;
    case 'new_job':
    case 'invited':
    case 'job_posted':
      return AppIcons.newJob;
    case 'expired':
      return AppIcons.expired;
    case 'account':
      return AppIcons.gasSafe;
    case 'admin_plumber':
      return AppIcons.idCard;
    case 'admin_dispute':
      return AppIcons.disputes;
    default:
      return AppIcons.updates;
  }
}
