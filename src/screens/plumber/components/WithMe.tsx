import React from 'react';

import { AppPage, EmptyState, LoadingPage } from '../../../components/ui';
import { usePlumberMe } from '../../../hooks/queries';
import { friendlyError } from '../../../services/api';
import { AppIcons } from '../../../theme';
import type { PlumberSelf } from '../../../types/models';

/**
 * Renders `children` once the plumber's record has loaded, so forms can
 * start from his saved values. A skeleton page until then.
 */
export function WithMe({ title, children }: { title: string; children: (me: PlumberSelf) => React.ReactElement }) {
  const { data, error, refetch } = usePlumberMe();
  if (data) return children(data);
  if (error) {
    return (
      <AppPage title={title}>
        <EmptyState icon={AppIcons.offline} message={friendlyError(error)} actionLabel="Try again" onAction={() => refetch()} />
      </AppPage>
    );
  }
  return <LoadingPage />;
}
