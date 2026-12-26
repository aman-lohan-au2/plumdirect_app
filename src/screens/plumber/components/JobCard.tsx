import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton, Pressable, StatusPill } from '../../../components/ui';
import { useMyJobs, usePlumberMe } from '../../../hooks/queries';
import { openPlumberJob } from '../../../navigation/notificationRouter';
import { AppIcons, AppSize, AppSpace, cardDepth, colors, text } from '../../../theme';
import type { PFeedJob } from '../../../types/models';
import { timeAgo } from '../../../utils/format';
import { stageOf } from '../../../utils/jobs';
import { useToggleSaved } from './plumberData';

/**
 * A job in the plumber's feed. Answers what, where, how urgent and how many
 * replied in one glance: status pills (only when there is a status), the
 * title, the type of job, then one meta line. Used on Home and Saved jobs.
 */
export function JobCard({ job }: { job: PFeedJob }) {
  const { data: myJobs } = useMyJobs();
  const { data: me } = usePlumberMe();
  const toggleSaved = useToggleSaved();
  const stage = stageOf(myJobs, job.id);
  const saved = me?.savedJobIds.includes(job.id) ?? false;

  const fewReplies = job.responderCount <= 1 && stage === 'open';

  const pills: React.ReactNode[] = [];
  if (job.isEmergency) pills.push(<StatusPill key="e" label="Emergency" tone="emergency" icon={AppIcons.emergency} />);
  if (job.invited) pills.push(<StatusPill key="i" label="Invited you" tone="accent" icon={AppIcons.invited} />);
  if (stage === 'interested') pills.push(<StatusPill key="s" label="Interest sent" tone="success" icon={AppIcons.interestSent} />);
  if (stage === 'shortlisted' || stage === 'hiredPending') {
    pills.push(<StatusPill key="n" label="Numbers swapped" tone="success" icon={AppIcons.numbersSwapped} />);
  }
  if (job.gasSafeOnly) pills.push(<StatusPill key="g" label="Gas Safe needed" icon={AppIcons.gas} />);

  const title = (
    <Text numberOfLines={2} style={text.titleMedium}>
      {job.title}
    </Text>
  );

  return (
    <Pressable
      onPress={() => openPlumberJob(job.id)}
      color={job.isEmergency ? colors.emergencySoft : colors.surfaceMuted}
      style={styles.card}
      overlay={
        <View style={styles.save}>
          <IconButton
            icon={saved ? AppIcons.bookmarked : AppIcons.bookmark}
            size={AppSize.iconLg}
            color={saved ? colors.primaryInk : colors.textTertiary}
            label={saved ? 'Remove from saved' : 'Save job'}
            onPress={() => toggleSaved(job.id)}
          />
        </View>
      }>
      {pills.length > 0 ? (
        <>
          <View style={[styles.pills, styles.clearSave]}>{pills}</View>
          <View style={{ height: AppSpace.x3 }} />
          {title}
        </>
      ) : (
        <View style={styles.clearSave}>{title}</View>
      )}
      <Text numberOfLines={1} style={[text.bodyMedium, styles.category]}>
        {job.categoryName}
      </Text>
      <MetaLine job={job} fewReplies={fewReplies} />
    </Pressable>
  );
}

/**
 * "Reading · 1.0 mi · 2 min ago · 0 replies". The reply count turns dark
 * and heavier when few plumbers have replied.
 */
function MetaLine({ job, fewReplies }: { job: PFeedJob; fewReplies: boolean }) {
  const n = job.responderCount;
  const replies = `${n} repl${n === 1 ? 'y' : 'ies'}`;
  const distance = job.distanceMiles == null ? null : `${job.distanceMiles.toFixed(1)} mi`;
  const when = timeAgo(job.createdAt);

  const spoken = [
    job.areaLabel,
    ...(job.distanceMiles == null ? [] : [`${job.distanceMiles.toFixed(1)} miles away`]),
    `posted ${when}`,
    fewReplies ? `${replies}, few replies` : replies,
  ].join(', ');

  const lead = [job.areaLabel, ...(distance ? [distance] : []), when].join(' · ');
  return (
    <Text numberOfLines={2} style={[text.bodySmall, styles.meta]} accessibilityLabel={spoken}>
      {`${lead} · `}
      <Text style={fewReplies ? [text.labelMedium, { color: colors.textPrimary }] : undefined}>{replies}</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  card: { padding: AppSpace.card, ...cardDepth },
  save: { marginTop: AppSpace.x1, marginRight: AppSpace.x1 },
  /** Leaves room for the bookmark in the top right corner. */
  clearSave: { paddingRight: AppSpace.x10 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: AppSpace.x2 },
  category: { color: colors.textSecondary, marginTop: AppSpace.x1 },
  meta: { color: colors.textTertiary, marginTop: AppSpace.x1 },
});
