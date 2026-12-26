import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { IconBadge, Pressable, StatusPill, type BadgeTone } from '../../../components/ui';
import { CATEGORIES } from '../../../constants/categories';
import type { RootNavigation } from '../../../navigation/types';
import type { CJob } from '../../../types/models';
import { AppIcon, AppIcons, AppRadius, AppSize, AppSpace, cardDepth, colors, text } from '../../../theme';
import { interestedOf, isActiveJob, postedLabel, responderName, responderOf, shortlistedOf } from '../../../utils/jobs';
import { MAX_INVITES } from './customerSession';

function statusOf(job: CJob): [string, string, AppIcon] {
  const interested = interestedOf(job).length;
  const shortlisted = shortlistedOf(job);
  switch (job.status) {
    case 'open':
      if (interested > 0) {
        return [`${interested} plumber${interested === 1 ? ' is' : 's are'} interested. Tap to see who.`, colors.success, AppIcons.waving];
      }
      if (shortlisted.length > 0) {
        return [`Numbers swapped with ${shortlisted.map(responderName).join(', ')}.`, colors.textPrimary, AppIcons.phone];
      }
      return ["Plumbers nearby have been alerted. We'll let you know as soon as one is interested.", colors.textSecondary, AppIcons.updates];
    case 'hiredPending': {
      const r = responderOf(job, job.hiredPendingPlumberId);
      return [`${r ? responderName(r) : 'A plumber'} says you hired them. Tap to confirm.`, colors.primaryInk, AppIcons.hired];
    }
    case 'hired': {
      const r = responderOf(job, job.hiredPlumberId);
      return [
        `Hired ${r ? responderName(r) : 'a plumber'}. Close the job and review when the work is done.`,
        colors.success,
        AppIcons.hired,
      ];
    }
    case 'expired':
      return ['No plumber picked this up in time.', colors.warning, AppIcons.expired];
    default:
      return [job.reviewed ? 'Closed and reviewed' : 'Closed', colors.textTertiary, AppIcons.archive];
  }
}

const toneOf = (job: CJob): BadgeTone => (job.isEmergency && isActiveJob(job) ? 'peach' : job.status === 'expired' ? 'sand' : job.status === 'closed' ? 'sand' : job.status === 'hiredPending' ? 'yellow' : 'green');

const STEPS = ['Posted', 'Replies', 'Hired', 'Done'];

/** How far along the job is, 1 to 4. */
function stepOf(job: CJob): number {
  if (job.status === 'closed') return 4;
  if (job.status === 'hired' || job.status === 'hiredPending') return 3;
  if (job.status === 'open' && (interestedOf(job).length > 0 || shortlistedOf(job).length > 0)) return 2;
  return 1;
}

/** Four steps under the title so the customer can see where the job is at a glance. */
function Progress({ job }: { job: CJob }) {
  const step = stepOf(job);
  const lost = job.status === 'expired';
  return (
    <View style={styles.progress} accessibilityLabel={`Step ${step} of 4: ${STEPS[step - 1]}`}>
      <View style={styles.bars}>
        {STEPS.map((s, i) => (
          <View key={s} style={[styles.bar, { backgroundColor: i < step ? (lost ? colors.warning : colors.primary) : colors.canvas }]} />
        ))}
      </View>
      <View style={styles.bars}>
        {STEPS.map((s, i) => (
          <Text key={s} style={[text.labelSmall, styles.stepLabel, i === step - 1 && { color: colors.textPrimary }]}>
            {s}
          </Text>
        ))}
      </View>
    </View>
  );
}

/** One of the customer's jobs on My jobs, with an invite row while it is open. */
export function CustomerJobCard({ job }: { job: CJob }) {
  const navigation = useNavigation<RootNavigation>();
  const [status, statusColor, StatusIcon] = statusOf(job);
  const room = MAX_INVITES - job.invitedIds.length;
  const needsAction = interestedOf(job).length > 0 || job.status === 'hiredPending';
  const emergency = job.isEmergency && isActiveJob(job);
  const invite = job.status === 'open' && !job.isEmergency && room > 0;
  const InviteIcon = AppIcons.invite;
  const Chevron = AppIcons.chevronRight;

  return (
    <View style={[styles.card, { backgroundColor: emergency ? colors.emergencySoft : colors.surfaceMuted }]}>
      <Pressable
        onPress={() => navigation.navigate('JobResponses', { jobId: job.id })}
        borderRadius={0}
        style={styles.main}
        accessibilityLabel={`${job.title}. ${status}`}>
        {needsAction || emergency ? (
          <View style={styles.pills}>
            {emergency ? <StatusPill label="Emergency" tone="emergency" icon={AppIcons.emergency} /> : null}
            {needsAction ? <StatusPill label="Action needed" tone="accent" icon={AppIcons.info} /> : null}
          </View>
        ) : null}
        <View style={styles.head}>
          <IconBadge icon={CATEGORIES.find((c) => c.id === job.category)?.icon ?? AppIcons.jobs} tone={toneOf(job)} size={AppSize.badge} />
          <View style={styles.flex}>
            <Text numberOfLines={2} style={text.titleMedium}>
              {job.title}
            </Text>
            <Text style={[text.bodySmall, styles.meta]}>
              {postedLabel(job)} · {job.areaLabel}
            </Text>
          </View>
        </View>
        <Progress job={job} />
        <View style={styles.statusRow}>
          <StatusIcon size={AppSize.iconSm} color={statusColor} style={styles.statusIcon} />
          <Text style={[text.bodyMedium, styles.flex, { color: statusColor }]}>{status}</Text>
        </View>
      </Pressable>
      {invite ? (
        <>
          <View style={styles.divider} />
          <Pressable
            onPress={() => navigation.navigate('PickPlumbers', { jobId: job.id })}
            borderRadius={0}
            style={styles.inviteRow}
            accessibilityLabel="Invite recommended plumbers to get replies faster">
            <InviteIcon size={AppSize.icon} color={colors.primaryInk} />
            <Text style={[text.bodyMedium, styles.inviteText]}>
              <Text style={[text.labelLarge, { color: colors.primaryInk }]}>Invite </Text>
              recommended plumbers to get replies faster
            </Text>
            <Chevron size={AppSize.iconSm} color={colors.textTertiary} />
          </Pressable>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: AppSpace.cardGap, borderRadius: AppRadius.card, overflow: 'hidden', ...cardDepth },
  main: { padding: AppSpace.card },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: AppSpace.x3 },
  progress: { marginTop: AppSpace.x4, gap: AppSpace.x2 },
  bars: { flexDirection: 'row', gap: AppSpace.x1 + 2 },
  bar: { flex: 1, height: 6, borderRadius: AppRadius.pill },
  stepLabel: { flex: 1, color: colors.textTertiary },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: AppSpace.x2, marginBottom: AppSpace.x3 },
  meta: { color: colors.textTertiary, marginTop: AppSpace.x1 },
  statusRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: AppSpace.x3 },
  statusIcon: { marginTop: AppSpace.x1 / 2, marginRight: AppSpace.x2 },
  flex: { flex: 1 },
  divider: { height: 1, backgroundColor: colors.canvas },
  inviteRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: AppSpace.card, paddingVertical: AppSpace.x3 },
  inviteText: { flex: 1, marginHorizontal: AppSpace.x3 },
});
