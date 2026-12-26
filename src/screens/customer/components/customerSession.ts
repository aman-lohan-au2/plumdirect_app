import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';

import { showAppToast } from '../../../components/ui';
import { useAuth } from '../../../contexts/AuthContext';
import { useInvalidate } from '../../../hooks/queries';
import { goToCustomerTab, resetTo } from '../../../navigation/navigationRef';
import { verifyPhone } from '../../../navigation/phoneVerify';
import type { RootNavigation } from '../../../navigation/types';
import type { CJob } from '../../../types/models';

/** Matches JOB_RULES.maxInvites on the server. */
export const MAX_INVITES = 10;

/** The job as the customer sees it: plumbers who withdrew are left out. */
export function withoutWithdrawn(job: CJob): CJob {
  return { ...job, responders: job.responders.filter((r) => r.status !== 'withdrawn') };
}

/** Opens the posting questions for a category. */
export function useStartPostJob() {
  const navigation = useNavigation<RootNavigation>();
  return useCallback(
    (categoryId: string, emergency = false) => navigation.navigate('PostWizard', { categoryId, emergency }),
    [navigation],
  );
}

/**
 * Sign in from a guest tab. Resolves true when a customer account is active.
 * A plumber or admin number goes to their side of the app instead.
 */
export function useCustomerSignIn() {
  const navigation = useNavigation<RootNavigation>();
  const { refreshUser } = useAuth();
  const invalidate = useInvalidate();
  return useCallback(async () => {
    const ok = await verifyPhone(navigation, {
      title: 'Sign in',
      intro: 'Enter the mobile number you used to post your job.',
    });
    if (!ok) return false;
    const user = await refreshUser();
    switch (user?.accountType) {
      case 'customer':
        invalidate();
        return true;
      case 'plumber':
        resetTo('PlumberTabs');
        return false;
      case 'admin':
        resetTo('AdminDashboard');
        return false;
      default:
        showAppToast('No jobs yet for this number. Post a job to get started.');
        goToCustomerTab('PostTab');
        return false;
    }
  }, [navigation, refreshUser, invalidate]);
}
