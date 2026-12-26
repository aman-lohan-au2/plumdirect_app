import React from 'react';
import { View } from 'react-native';

import { AppPage, EmptyState, SkeletonList } from '../../components/ui';
import { useFeed, usePlumberMe } from '../../hooks/queries';
import { goToPlumberTab } from '../../navigation/navigationRef';
import { AppIcons, AppSpace } from '../../theme';
import { JobCard } from './components/JobCard';
import { savedJobsOf } from './components/plumberData';

export default function SavedJobsScreen() {
  const feed = useFeed();
  const { data: me } = usePlumberMe();
  const saved = savedJobsOf(feed.data, me);

  return (
    <AppPage title="Saved jobs" refreshing={feed.isRefetching} onRefresh={feed.refetch}>
      {feed.isLoading || !me ? (
        <SkeletonList count={3} />
      ) : saved.length === 0 ? (
        <EmptyState
          icon={AppIcons.saved}
          message="Tap the bookmark on any job to keep it here for later."
          actionLabel="Find jobs"
          onAction={() => goToPlumberTab('HomeTab')}
        />
      ) : (
        saved.map((j) => (
          <View key={j.id} style={{ marginBottom: AppSpace.cardGap }}>
            <JobCard job={j} />
          </View>
        ))
      )}
    </AppPage>
  );
}
