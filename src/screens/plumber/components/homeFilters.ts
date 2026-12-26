import { useSyncExternalStore } from 'react';

import type { HomeFilters } from '../../../utils/jobs';

/**
 * The Home tab's search, filters and sort. This phone only, kept at module
 * level so they survive tab switches and pushed screens.
 */
const DEFAULTS: HomeFilters = {
  search: '',
  categories: [],
  fewRepliesOnly: false,
  emergencyOnly: false,
  invitedOnly: false,
  sort: 'newest',
};

let state: HomeFilters = DEFAULTS;
const listeners = new Set<() => void>();

export function setHomeFilters(patch: Partial<HomeFilters>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

/** Search, type of job and the three toggles back to their defaults. Sort stays. */
export function clearHomeFilters() {
  setHomeFilters({ search: '', categories: [], fewRepliesOnly: false, emergencyOnly: false, invitedOnly: false });
}

export const isFiltered = (f: HomeFilters) =>
  f.categories.length > 0 || f.fewRepliesOnly || f.emergencyOnly || f.invitedOnly || f.search.trim().length > 0;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useHomeFilters(): HomeFilters {
  return useSyncExternalStore(subscribe, () => state);
}
