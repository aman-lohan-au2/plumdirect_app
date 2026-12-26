import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { Callout } from '../../../components/ui';
import type { RootNavigation } from '../../../navigation/types';
import { AppIcons, AppSpace } from '../../../theme';
import type { PlumberSelf } from '../../../types/models';
import { canReceiveJobs, trialDaysLeft } from '../../../utils/jobs';

/** Shown while ID is being checked, if rejected, or if the trial ended. */
export function AccountStatusBanner({ me }: { me: PlumberSelf }) {
  const navigation = useNavigation<RootNavigation>();
  const days = trialDaysLeft(me);

  let box: React.ReactNode = null;
  if (me.verification === 'pending') {
    box = (
      <Callout
        tone="warning"
        icon={AppIcons.pending}
        title="We're checking your ID"
        text="This usually takes less than one working day. We will send you a notification as soon as you can start replying to jobs."
      />
    );
  } else if (me.verification === 'rejected') {
    box = (
      <Callout
        tone="warning"
        icon={AppIcons.error}
        title="We couldn't approve your account"
        text={me.rejectionReason ?? 'Upload a clearer photo of your ID and we will check again.'}
        actionLabel="Upload ID again"
        onAction={() => navigation.navigate('Documents')}
      />
    );
  } else if (!canReceiveJobs(me)) {
    box = (
      <Callout
        tone="warning"
        icon={AppIcons.payment}
        title="Your free month has ended"
        text="Your membership is paused, so new jobs are not being sent to you. Contact us to carry on."
      />
    );
  } else if (me.subscription === 'trialing' && days <= 7) {
    box = <Callout icon={AppIcons.calendar} text={`Your free month ends in ${days} day${days === 1 ? '' : 's'}.`} />;
  }

  if (box == null) return null;
  return <View style={{ marginBottom: AppSpace.x3 }}>{box}</View>;
}
