import { CommonActions, StackActions } from '@react-navigation/native';

import { qk } from '../hooks/queries';
import { queryClient } from '../services/queryClient';
import type { NotificationData, PMyJob, User } from '../types/models';
import { stageOf } from '../utils/jobs';
import { loadUser } from '../utils/tokenStorage';
import { navigationRef } from './navigationRef';

/**
 * Opens one of the customer's jobs. With `replaceStack` it first returns to
 * the tabs and selects My jobs, so Back lands somewhere sensible. With a
 * plumberId ("Dave is interested") it goes straight on to that plumber,
 * where Interested is.
 */
export function openCustomerJob(jobId: string, opts: { replaceStack?: boolean; plumberId?: string | null } = {}) {
  if (!navigationRef.isReady()) return;
  if (opts.replaceStack) {
    if (navigationRef.canGoBack()) navigationRef.dispatch(StackActions.popToTop());
    navigationRef.navigate('CustomerTabs', { screen: 'MyJobsTab' });
  }
  navigationRef.dispatch(StackActions.push('JobResponses', { jobId }));
  if (opts.plumberId) navigationRef.dispatch(StackActions.push('Responder', { jobId, plumberId: opts.plumberId }));
}

/**
 * Opens the right screen for a plumber's job: the full job if the customer
 * hasn't swapped numbers yet, otherwise the job with the Call button.
 */
export function openPlumberJob(jobId: string, opts: { fromTabs?: boolean } = {}) {
  if (!navigationRef.isReady()) return;
  if (opts.fromTabs && navigationRef.canGoBack()) navigationRef.dispatch(StackActions.popToTop());
  const stage = stageOf(queryClient.getQueryData<PMyJob[]>(qk.myJobs), jobId);
  const picked = stage === 'shortlisted' || stage === 'hiredPending' || stage === 'won';
  navigationRef.dispatch(StackActions.push(picked ? 'PickedJob' : 'JobDetail', { jobId }));
}

function toTabs(name: 'CustomerTabs' | 'PlumberTabs' | 'AdminDashboard', screen: string) {
  if (navigationRef.canGoBack()) navigationRef.dispatch(StackActions.popToTop());
  navigationRef.dispatch(CommonActions.navigate({ name, params: { screen } }));
}

let roleHint: User['accountType'] = null;

/** Kept in step with the signed-in account, for payloads without a role. */
export function setNotificationRole(role: User['accountType']) {
  roleHint = role;
}

/**
 * Decides which screen a tapped notification (or a tapped row in Updates)
 * opens. The payload is `{type, jobId?, plumberId?, role}` from notifyUser
 * on the server. From Updates, the screen opens on top of Updates without
 * switching tabs, so Back returns there.
 */
export async function openNotification(data: NotificationData, fromUpdates = false) {
  if (!navigationRef.isReady()) return;
  const role = data.role ?? roleHint ?? (await loadUser())?.accountType ?? null;
  const type = data.type ?? '';
  const jobId = data.jobId ?? null;

  if (role === 'customer') {
    if (!jobId) {
      if (!fromUpdates) toTabs('CustomerTabs', 'CustomerUpdatesTab');
      return;
    }
    // interest, confirm_hired, review_prompt, progress, expired: all live on
    // the job's screen, which shows the right card for its current state.
    const plumberId = type === 'interest' ? data.plumberId ?? null : null;
    openCustomerJob(jobId, { replaceStack: !fromUpdates, plumberId });
    return;
  }

  if (role === 'plumber') {
    if (type === 'review') {
      if (!fromUpdates) toTabs('PlumberTabs', 'PlumberAccountTab');
      navigationRef.dispatch(StackActions.push('Reviews'));
    } else if (type === 'account' || !jobId) {
      toTabs('PlumberTabs', type === 'account' ? 'HomeTab' : 'PlumberUpdatesTab');
    } else if (type === 'new_job' || type === 'invited') {
      if (!fromUpdates) toTabs('PlumberTabs', 'HomeTab');
      navigationRef.dispatch(StackActions.push('JobDetail', { jobId }));
    } else if (fromUpdates) {
      // shortlisted, hired_confirmed, hired_rejected, declined, job_filled:
      // the job opens on the screen that matches its stage.
      openPlumberJob(jobId);
    } else {
      toTabs('PlumberTabs', 'JobsTab');
      openPlumberJob(jobId);
    }
    return;
  }

  if (role === 'admin') {
    if (type === 'admin_plumber' && data.plumberId) {
      if (!fromUpdates) toTabs('AdminDashboard', 'AdminPlumbersTab');
      navigationRef.dispatch(StackActions.push('AdminPlumberCheck', { plumberId: data.plumberId }));
    } else if (type === 'admin_dispute') {
      toTabs('AdminDashboard', 'AdminDisputesTab');
    } else {
      toTabs('AdminDashboard', 'AdminOverviewTab');
    }
  }
}
