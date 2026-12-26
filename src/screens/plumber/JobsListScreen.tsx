import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppPage, EmptyState, Pressable, SkeletonList, StatusPill, type PillTone } from '../../components/ui';
import { useMyJobs } from '../../hooks/queries';
import { goToPlumberTab } from '../../navigation/navigationRef';
import { openPlumberJob } from '../../navigation/notificationRouter';
import type { RootScreenProps } from '../../navigation/types';
import { AppIcon, AppIcons, AppSpace, colors, text } from '../../theme';
import type { PMyJob } from '../../types/models';
import { timeAgo } from '../../utils/format';
import { archivedLabel, jobsIn } from '../../utils/jobs';

/** One stage's jobs from the Jobs tab. */
export default function JobsListScreen({ route }: RootScreenProps<'JobsList'>) {
  const { stages, title, emptyText } = route.params;
  const { data, isLoading, isRefetching, refetch } = useMyJobs();
  const jobs = jobsIn(data, stages);

  return (
    <AppPage title={title} refreshing={isRefetching} onRefresh={refetch}>
      {isLoading ? (
        <SkeletonList count={3} />
      ) : jobs.length === 0 ? (
        <EmptyState icon={AppIcons.empty} message={emptyText} actionLabel="Find jobs" onAction={() => goToPlumberTab('HomeTab')} />
      ) : (
        jobs.map((j) => <MyJobTile key={j.id} job={j} />)
      )}
    </AppPage>
  );
}

function stagePill(job: PMyJob): [string, PillTone, AppIcon] {
  switch (job.stage) {
    case 'shortlisted':
      return ['Numbers swapped', 'success', AppIcons.numbersSwapped];
    case 'hiredPending':
      return ['Waiting for customer to confirm', 'accent', AppIcons.pending];
    case 'won':
      return ['Hired', 'success', AppIcons.hired];
    case 'interested':
      return ['Interest sent', 'accent', AppIcons.interestSent];
    case 'archived':
      return [archivedLabel(job), 'neutral', AppIcons.archive];
    default:
      return ['Open', 'neutral', AppIcons.newJob];
  }
}

function MyJobTile({ job }: { job: PMyJob }) {
  const [label, tone, icon] = stagePill(job);
  return (
    <Pressable
      onPress={() => openPlumberJob(job.id)}
      color={job.isEmergency && job.stage !== 'archived' ? colors.emergencySoft : colors.surfaceMuted}
      containerStyle={{ marginBottom: AppSpace.cardGap }}
      style={styles.card}>
      <View style={styles.pills}>
        {job.isEmergency ? <StatusPill label="Emergency" tone="emergency" icon={AppIcons.emergency} /> : null}
        <StatusPill label={label} tone={tone} icon={icon} />
      </View>
      <Text numberOfLines={2} style={[text.titleMedium, { marginTop: AppSpace.x3 }]}>
        {job.title}
      </Text>
      <Text style={[text.bodyMedium, styles.sub]}>{[job.customerFirstName, job.areaLabel, job.categoryName].filter(Boolean).join(' · ')}</Text>
      <Text style={[text.bodySmall, styles.when]}>{timeAgo(job.updatedAt)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: AppSpace.card },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: AppSpace.x2 },
  sub: { color: colors.textSecondary, marginTop: AppSpace.x1 },
  when: { color: colors.textTertiary, marginTop: AppSpace.x1 },
});
