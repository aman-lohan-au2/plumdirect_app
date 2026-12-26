import { useEffect, useState } from 'react';

import { friendlyError } from '../services/api';
import { geoService } from '../services/sharedServices';
import type { PostcodePlace } from '../types/models';

const POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

/** Looks a postcode up once it is complete, and keeps the place it resolves to. */
export function usePostcodePlace(postcode: string) {
  const [place, setPlace] = useState<PostcodePlace | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const raw = postcode.trim();
    if (!POSTCODE_RE.test(raw)) {
      setPlace(null);
      setError(null);
      setBusy(false);
      return;
    }
    let cancelled = false;
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const found = await geoService.lookup(raw);
        if (!cancelled) {
          setPlace(found);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setPlace(null);
          setError(friendlyError(e));
        }
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [postcode]);

  return { place, error, busy };
}
