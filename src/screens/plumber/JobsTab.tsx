import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { PageTitle, Pressable, TabPage } from '../../components/ui';
import { useMyJobs } from '../../hooks/queries';
import type { RootNavigation } from '../../navigation/types';
import { AppIcon, AppIcons, AppRadius, AppSize, AppSpace, cardDepth, colors, text } from '../../theme';
import type { JobStage } from '../../types/models';
import { jobsIn } from '../../utils/jobs';

type Stage = { stages: JobStage[]; icon: AppIcon; title: string; subtitle: string; emptyText: string };

const STAGES: Stage[] = [
  {
    stages: ['shortlisted', 'hiredPending'],
    icon: AppIcons.call,
    title: 'Numbers swapped',
    subtitle: 'Customers who are interested too. Call them, then tell us if you were hired.',
    emptyText: 'No numbers swapped yet',
  },
  {
    stages: ['won'],
    icon: AppIcons.won,
    title: 'Won',
    subtitle: "Jobs you've been hired for",
    emptyText: "You haven't been hired for any jobs yet",
  },
  {
    stages: ['interested'],
    icon: AppIcons.pending,
    title: 'Awaiting reply',
    subtitle: 'Jobs you showed interest in',
    emptyText: "You're not waiting on any customers",
  },
  {
    stages: ['archived'],
    icon: AppIcons.archive,
    title: 'Archived',
    subtitle: 'Closed jobs, or where the customer went elsewhere',
    emptyText: 'Nothing archived yet',
  },
];

/** The Jobs tab: one card per stage, from first interest to finished work. */
export default function JobsTab() {
  const navigation = useNavigation<RootNavigation>();
  const { data, isRefetching, refetch } = useMyJobs();

  return (
    <TabPage refreshing={isRefetching} onRefresh={refetch}>
      <PageTitle title="Jobs" intro="Track every job from first interest to finished work." />
      {STAGES.map((s) => (
        <StageCard
          key={s.title}
          icon={s.icon}
          title={s.title}
          subtitle={s.subtitle}
          count={jobsIn(data, s.stages).length}
          onPress={() => navigation.navigate('JobsList', { stages: s.stages, title: s.title, emptyText: s.emptyText })}
        />
      ))}
    </TabPage>
  );
}

function StageCard({ icon: Icon, title, subtitle, count, onPress }: { icon: AppIcon; title: string; subtitle: string; count: number; onPress: () => void }) {
  const Chevron = AppIcons.chevronRight;
  return (
    <Pressable
      onPress={onPress}
      color={colors.surfaceMuted}
      containerStyle={{ marginBottom: AppSpace.cardGap }}
      style={styles.card}
      accessibilityLabel={`${title}, ${count === 0 ? 'none' : count}. ${subtitle}`}>
      <View style={styles.icon}>
        <Icon size={AppSize.iconLg - 2} color={colors.textPrimary} />
      </View>
      <View style={styles.flex}>
        <Text style={text.titleMedium}>{title}</Text>
        <Text style={[text.bodyMedium, styles.subtitle]}>{subtitle}</Text>
      </View>
      <View style={{ width: AppSpace.x3 }} />
      {count > 0 ? (
        <View style={styles.count}>
          <Text style={[text.labelMedium, styles.countText]}>{count}</Text>
        </View>
      ) : null}
      <Chevron size={AppSize.iconSm} color={colors.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { flexDirection: 'row', alignItems: 'center', padding: AppSpace.card, ...cardDepth },
  icon: {
    width: AppSize.avatar,
    height: AppSize.avatar,
    borderRadius: AppRadius.pill,
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: AppSpace.x4,
  },
  subtitle: { color: colors.textSecondary, marginTop: AppSpace.x1 / 2 },
  count: {
    minWidth: AppSize.pill + AppSpace.x1,
    paddingHorizontal: AppSpace.x2,
    paddingVertical: AppSpace.x1 / 2,
    borderRadius: AppRadius.pill,
    backgroundColor: colors.inverseSurface,
    marginRight: AppSpace.x2,
  },
  countText: { color: colors.onInverseSurface, textAlign: 'center' },
});
