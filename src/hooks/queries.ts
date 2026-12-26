import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '../contexts/AuthContext';
import { customerService } from '../services/customerService';
import { plumberService } from '../services/plumberService';
import { adminService, reviewsService, updatesService } from '../services/sharedServices';

/**
 * Server data, kept fresh by polling while a screen is mounted (the Flutter
 * app used live Firestore listeners). Pull-to-refresh calls `refetch`.
 * Mutations call `useInvalidate()` afterwards so every screen catches up.
 */
const LIVE = 10_000;
const SLOW = 30_000;

export const qk = {
  customerMe: ['customer', 'me'] as const,
  customerJobs: ['customer', 'jobs'] as const,
  customerJob: (id: string) => ['customer', 'jobs', id] as const,
  plumberMe: ['plumber', 'me'] as const,
  feed: ['plumber', 'feed'] as const,
  myJobs: ['plumber', 'myJobs'] as const,
  plumberJob: (id: string) => ['plumber', 'job', id] as const,
  contact: (id: string) => ['plumber', 'contact', id] as const,
  updates: ['updates'] as const,
  profile: (id: string) => ['profile', id] as const,
  reviews: (id: string, hidden = false) => ['reviews', id, hidden] as const,
  admin: (what: string) => ['admin', what] as const,
};

function useRole() {
  const { currentUser } = useAuth();
  return currentUser?.accountType ?? null;
}

// ── Customer ──────────────────────────────────────────────────────────────

export function useCustomerMe() {
  const role = useRole();
  return useQuery({ queryKey: qk.customerMe, queryFn: customerService.me, enabled: role === 'customer', staleTime: SLOW });
}

export function useCustomerJobs() {
  const role = useRole();
  return useQuery({ queryKey: qk.customerJobs, queryFn: customerService.jobs, enabled: role === 'customer', refetchInterval: LIVE });
}

/** One of the customer's jobs. Seeded from the list so it opens instantly. */
export function useCustomerJob(jobId: string) {
  const role = useRole();
  const client = useQueryClient();
  return useQuery({
    queryKey: qk.customerJob(jobId),
    queryFn: () => customerService.job(jobId),
    enabled: role === 'customer' && !!jobId,
    refetchInterval: LIVE,
    initialData: () => client.getQueryData<Awaited<ReturnType<typeof customerService.jobs>>>(qk.customerJobs)?.find((j) => j.id === jobId),
  });
}

// ── Plumber ───────────────────────────────────────────────────────────────

export function usePlumberMe() {
  const role = useRole();
  return useQuery({ queryKey: qk.plumberMe, queryFn: plumberService.me, enabled: role === 'plumber', refetchInterval: SLOW });
}

export function useFeed() {
  const role = useRole();
  return useQuery({ queryKey: qk.feed, queryFn: plumberService.feed, enabled: role === 'plumber', refetchInterval: LIVE });
}

export function useMyJobs() {
  const role = useRole();
  return useQuery({ queryKey: qk.myJobs, queryFn: plumberService.myJobs, enabled: role === 'plumber', refetchInterval: LIVE });
}

/** A job as the plumber sees it. Seeded from his feed so it opens instantly. */
export function usePlumberJob(jobId: string) {
  const role = useRole();
  const client = useQueryClient();
  return useQuery({
    queryKey: qk.plumberJob(jobId),
    queryFn: () => plumberService.job(jobId),
    enabled: role === 'plumber' && !!jobId,
    refetchInterval: LIVE,
    initialData: () => client.getQueryData<Awaited<ReturnType<typeof plumberService.feed>>>(qk.feed)?.find((j) => j.id === jobId),
  });
}

/** The customer's details; only works once the customer tapped Interested on him. */
export function useJobContact(jobId: string, enabled = true) {
  const role = useRole();
  return useQuery({
    queryKey: qk.contact(jobId),
    queryFn: () => plumberService.contact(jobId),
    enabled: role === 'plumber' && !!jobId && enabled,
    refetchInterval: SLOW,
    retry: false,
  });
}

// ── Shared ────────────────────────────────────────────────────────────────

export function useUpdates() {
  const role = useRole();
  return useQuery({ queryKey: qk.updates, queryFn: updatesService.list, enabled: role != null, refetchInterval: LIVE });
}

export function useUnreadCount(): number {
  const { data } = useUpdates();
  return (data ?? []).filter((u) => !u.read).length;
}

export function usePublicProfile(plumberId: string) {
  return useQuery({ queryKey: qk.profile(plumberId), queryFn: () => reviewsService.profile(plumberId), enabled: !!plumberId, staleTime: SLOW });
}

export function usePlumberReviews(plumberId: string, includeHidden = false) {
  return useQuery({
    queryKey: qk.reviews(plumberId, includeHidden),
    queryFn: () => reviewsService.forPlumber(plumberId, includeHidden),
    enabled: !!plumberId,
    staleTime: SLOW,
  });
}

// ── Admin ─────────────────────────────────────────────────────────────────

export function useAdminPending() {
  return useQuery({ queryKey: qk.admin('pending'), queryFn: adminService.pendingPlumbers, refetchInterval: SLOW });
}
export function useAdminActiveJobs() {
  return useQuery({ queryKey: qk.admin('jobs'), queryFn: adminService.activeJobs, refetchInterval: SLOW });
}
export function useAdminDisputes() {
  return useQuery({ queryKey: qk.admin('disputes'), queryFn: adminService.disputedReviews, refetchInterval: SLOW });
}
export function useAdminMetrics() {
  return useQuery({ queryKey: qk.admin('metrics'), queryFn: adminService.metrics, refetchInterval: SLOW });
}

/** Refetches everything for the signed-in side after a change. */
export function useInvalidate() {
  const client = useQueryClient();
  return (...keys: (readonly unknown[])[]) => {
    if (keys.length === 0) return client.invalidateQueries();
    return Promise.all(keys.map((k) => client.invalidateQueries({ queryKey: k })));
  };
}
