import React from 'react';

import { EmptyState, PageTitle, PrimaryButton } from '../../../components/ui';
import { AppIcons } from '../../../theme';
import { TabScroll } from './TabScroll';

/** Shown on tabs that need an account when the customer is still a guest. */
export function SignInPrompt({ title, text, onSignIn }: { title: string; text: string; onSignIn: () => void }) {
  return (
    <TabScroll>
      <PageTitle title={title} />
      <EmptyState icon={AppIcons.privacy} message={text} />
      <PrimaryButton label="Sign in with my mobile" icon={AppIcons.mobile} onPress={onSignIn} />
    </TabScroll>
  );
}
