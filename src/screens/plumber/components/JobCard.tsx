import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton, LetterAvatar, Pressable, StatusPill } from '../../../components/ui';
import { useMyJobs, usePlumberMe } from '../../../hooks/queries';
import { openPlumberJob } from '../../../navigation/notificationRouter';
import { AppIcons, AppRadius, AppSize, AppSpace, cardDepth, colors, text } from '../../../theme';
import type { PFeedJob } from '../../../types/models';
import { timeAgo } from '../../../utils/format';
import { stageOf, urgencyLabel } from '../../../utils/jobs';
import { useToggleSaved } from './plumberData';

/**
 * A job in the plumber's feed: who posted it, where, the trust badges, what
 * the job is, then replies. Used on Home and Saved jobs.
 */
export function JobCard({ job }: { job: PFeedJob }) {
  const { data: myJobs } = useMyJobs();
  const { data: me } = usePlumberMe();
  const toggleSaved = useToggleSaved();
  const stage = stageOf(myJobs, job.id);
  const saved = me?.savedJobIds.includes(job.id) ?? false;
  const name = job.customerFirstName.trim() || 'Customer';
  const place = [job.areaLabel, job.outcode].filter(Boolean).join(', ');
  const when = timeAgo(job.createdAt);
  const summary = jobSummary(job);
  const replies = job.responderCount;
  const firstToRespond = replies === 0 && stage === 'open';

  const pills: React.ReactNode[] = [];
  if (job.isEmergency) pills.push(<StatusPill key="e" label="Emergency" tone="emergency" icon={AppIcons.emergency} />);
  pills.push(<StatusPill key="v" label="Verified phone" tone="success" icon={AppIcons.verified} />);
  if (job.frequentUser) pills.push(<StatusPill key="f" label="Frequent user" tone="warning" icon={AppIcons.refresh} />);
  if (job.highHiringIntent) pills.push(<StatusPill key="h" label="High hiring intent" tone="accent" icon={AppIcons.hired} />);
  if (job.invited) pills.push(<StatusPill key="i" label="Invited you" tone="accent" icon={AppIcons.invited} />);
  if (stage === 'interested') pills.push(<StatusPill key="s" label="Interest sent" tone="success" icon={AppIcons.interestSent} />);
  if (stage === 'shortlisted' || stage === 'hiredPending') {
    pills.push(<StatusPill key="n" label="Numbers swapped" tone="success" icon={AppIcons.numbersSwapped} />);
  }
  if (job.gasSafeOnly) pills.push(<StatusPill key="g" label="Gas Safe needed" icon={AppIcons.gas} />);

  const spoken = [
    name,
    place,
    `posted ${when}`,
    job.title,
    summary,
    replies === 1 ? '1 reply' : `${replies} replies`,
    firstToRespond ? 'first to respond' : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      onPress={() => openPlumberJob(job.id)}
      color={colors.surfaceMuted}
      style={styles.card}
      accessibilityLabel={spoken}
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
      <View style={styles.header}>
        {stage === 'open' ? <View style={styles.dot} /> : <View style={styles.dotGap} />}
        <LetterAvatar letter={name} size={40} />
        <View style={styles.who}>
          <Text numberOfLines={1} style={text.labelLarge}>
            {name}
          </Text>
          <Text numberOfLines={1} style={[text.bodySmall, styles.place]}>
            {place || 'Nearby'}
          </Text>
        </View>
        <Text style={[text.bodySmall, styles.when]}>{when}</Text>
      </View>

      <View style={styles.pills}>{pills}</View>

      <Text numberOfLines={2} style={[text.labelLarge, styles.title]}>
        {job.title}
      </Text>
      {summary ? (
        <Text numberOfLines={2} style={[text.bodyMedium, styles.summary]}>
          {summary}
        </Text>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <AppIcons.replies size={AppSize.iconSm} color={colors.textSecondary} />
          <Text style={[text.labelMedium, firstToRespond ? styles.strong : styles.footerText]}>
            {replies === 1 ? '1 reply' : `${replies} replies`}
          </Text>
        </View>
        <View style={styles.footerItem}>
          {firstToRespond ? (
            <>
              <AppIcons.interestSent size={AppSize.iconSm} color={colors.primaryInk} />
              <Text style={[text.labelMedium, styles.strong]}>1st to respond</Text>
            </>
          ) : job.distanceMiles != null ? (
            <>
              <AppIcons.location size={AppSize.iconSm} color={colors.textSecondary} />
              <Text style={[text.labelMedium, styles.footerText]}>{`${job.distanceMiles.toFixed(1)} mi`}</Text>
            </>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

/** "House / Emergency, today / Ceiling", matching the lead-card summary line. */
function jobSummary(job: PFeedJob): string {
  const title = job.title.trim().toLowerCase();
  const answers = Object.values(job.answers ?? {})
    .map((v) => String(v).trim())
    .filter((v) => v.length > 0 && v.toLowerCase() !== title)
    .slice(0, 2);
  return [job.categoryName, job.property, urgencyLabel(job.urgency), ...answers].filter(Boolean).join(' / ');
}

const styles = StyleSheet.create({
  card: { padding: AppSpace.card, borderRadius: AppRadius.card, ...cardDepth },
  header: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primaryInk, marginRight: AppSpace.x2 },
  dotGap: { width: 8, marginRight: AppSpace.x2 },
  who: { flex: 1, marginLeft: AppSpace.x3, marginRight: AppSpace.x2 },
  place: { color: colors.textSecondary, marginTop: 1 },
  when: { color: colors.textTertiary, marginRight: AppSpace.x10 },
  save: { marginTop: AppSpace.x1, marginRight: AppSpace.x1 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: AppSpace.x2, marginTop: AppSpace.x3 },
  title: { marginTop: AppSpace.x4 },
  summary: { color: colors.textSecondary, marginTop: AppSpace.x1 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: AppSpace.x4,
    paddingTop: AppSpace.x3,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: AppSpace.x2 },
  footerText: { color: colors.textSecondary },
  strong: { color: colors.textPrimary },
});
