import { useQueryClient } from '@tanstack/react-query';
import { launchCamera, launchImageLibrary, type PhotoQuality } from 'react-native-image-picker';

import { AppHaptics, showAppToast } from '../../../components/ui';
import { qk } from '../../../hooks/queries';
import { ApiError, friendlyError, type PickedFile } from '../../../services/api';
import { plumberService, type PlumberProfileFields } from '../../../services/plumberService';
import type { PFeedJob, PlumberSelf } from '../../../types/models';

/**
 * Saves profile fields, puts the fresh record straight into the cache and
 * shows `done` (or the error) as a toast. Resolves true on success.
 */
export function useSaveMe() {
  const client = useQueryClient();
  return async (fields: PlumberProfileFields, done: string): Promise<boolean> => {
    try {
      const me = await plumberService.update(fields);
      client.setQueryData(qk.plumberMe, me);
      showAppToast(done);
      return true;
    } catch (e) {
      showAppToast(friendlyError(e));
      return false;
    }
  };
}

/** Bookmarks a job or takes the bookmark off, with a toast. Flips at once and rolls back on failure. */
export function useToggleSaved() {
  const client = useQueryClient();
  return async (jobId: string) => {
    AppHaptics.light();
    const flip = (me: PlumberSelf | undefined) => {
      if (!me) return me;
      const has = me.savedJobIds.includes(jobId);
      return { ...me, savedJobIds: has ? me.savedJobIds.filter((id) => id !== jobId) : [...me.savedJobIds, jobId] };
    };
    client.setQueryData<PlumberSelf>(qk.plumberMe, flip);
    try {
      const now = await plumberService.toggleSaved(jobId);
      showAppToast(now ? 'Saved to your list' : 'Removed from saved');
    } catch (e) {
      client.setQueryData<PlumberSelf>(qk.plumberMe, flip);
      showAppToast(friendlyError(e));
    } finally {
      client.invalidateQueries({ queryKey: qk.plumberMe });
    }
  };
}

/** Feed jobs he bookmarked. Filled and closed jobs drop out of the feed, so out of here too. */
export const savedJobsOf = (feed: PFeedJob[] | undefined, me: PlumberSelf | undefined) =>
  (feed ?? []).filter((j) => me?.savedJobIds.includes(j.id));

/**
 * Opens the camera or the photo library. Resolves the picked photos, or an
 * empty list if he cancelled.
 */
export async function pickPhotos(opts: { camera?: boolean; maxWidth: number; quality: PhotoQuality; limit?: number }): Promise<PickedFile[]> {
  const options = { mediaType: 'photo' as const, maxWidth: opts.maxWidth, quality: opts.quality };
  const res = opts.camera ? await launchCamera(options) : await launchImageLibrary({ ...options, selectionLimit: opts.limit ?? 1 });
  if (res.didCancel) return [];
  if (res.errorCode === 'permission') throw new ApiError('Allow access to your photos in Settings, then try again.');
  if (res.errorCode === 'camera_unavailable') throw new ApiError("This phone's camera isn't available.");
  if (res.errorCode) throw new ApiError(res.errorMessage || 'Something went wrong. Please try again.');
  return (res.assets ?? []).filter((a) => !!a.uri).map((a) => ({ uri: a.uri as string, name: a.fileName, type: a.type }));
}
