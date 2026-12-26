import React from 'react';

import { UpdatesList } from '../../components/shared/UpdatesList';
import { useUpdates } from '../../hooks/queries';

/** The Updates tab: every notification the plumber was sent, newest first. */
export default function PlumberUpdatesTab() {
  const { data, isLoading, isRefetching, refetch } = useUpdates();
  return (
    <UpdatesList
      updates={data}
      loading={isLoading}
      refreshing={isRefetching}
      onRefresh={refetch}
      emptyText="When a customer is interested too or confirms you, you'll see it here."
    />
  );
}
