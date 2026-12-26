import React from 'react';

import { UpdatesList } from '../../components/shared/UpdatesList';
import { useAuth } from '../../contexts/AuthContext';
import { useUpdates } from '../../hooks/queries';
import { useCustomerSignIn } from './components/customerSession';
import { SignInPrompt } from './components/SignInPrompt';

/** The Notifications tab: every notification the customer was sent, newest first. */
export default function CustomerUpdatesTab() {
  const { accountType } = useAuth();
  const signIn = useCustomerSignIn();
  const { data, isLoading, isRefetching, refetch } = useUpdates();

  if (accountType !== 'customer') {
    return <SignInPrompt title="Notifications" text="Sign in to see who's interested in your jobs." onSignIn={() => signIn()} />;
  }
  return (
    <UpdatesList
      updates={data}
      loading={isLoading}
      refreshing={isRefetching}
      onRefresh={refetch}
      emptyText="When a plumber is interested in your job, you'll see it here and get a notification."
    />
  );
}
