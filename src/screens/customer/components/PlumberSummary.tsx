import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScoreBadge } from '../../../components/shared/Scores';
import { AppAvatar, StatusPill } from '../../../components/ui';
import { AppIcons, AppSize, AppSpace, colors, text } from '../../../theme';

/**
 * Why a customer can trust this plumber: ID checked, Gas Safe and jobs done.
 * Trust is green; the job count is neutral.
 */
export function PlumberBadges({ gasSafe, completedJobs = 0 }: { gasSafe: boolean; completedJobs?: number }) {
  return (
    <View style={styles.wrap}>
      <StatusPill label="ID checked" tone="success" icon={AppIcons.verified} />
      {gasSafe ? <StatusPill label="Gas Safe" tone="success" icon={AppIcons.gasSafe} /> : null}
      {completedJobs > 0 ? (
        <StatusPill label={`${completedJobs} job${completedJobs === 1 ? '' : 's'} via Plumb Direct`} icon={AppIcons.hired} />
      ) : null}
    </View>
  );
}

/**
 * What a customer compares plumbers on, in one block: photo, name, score,
 * then the trust badges. Used on job replies, invites and profiles.
 */
export function PlumberSummary({
  name,
  photoUrl = '',
  rating,
  reviewCount = 0,
  gasSafe = false,
  completedJobs = 0,
  subtitle,
  score,
  avatarSize = AppSize.avatar,
  large = false,
  trailing,
}: {
  name: string;
  photoUrl?: string | null;
  rating?: number | null;
  reviewCount?: number;
  gasSafe?: boolean;
  completedJobs?: number;
  /** A quiet line under the score, e.g. distance or base town. */
  subtitle?: string | null;
  /** Replaces the score badge. */
  score?: React.ReactNode;
  avatarSize?: number;
  /** Profile header size: bigger name. */
  large?: boolean;
  trailing?: React.ReactNode;
}) {
  return (
    <View style={styles.row}>
      <AppAvatar name={name} photoUrl={photoUrl} size={avatarSize} />
      <View style={styles.body}>
        <Text numberOfLines={2} style={large ? text.titleLarge : text.titleMedium}>
          {name}
        </Text>
        <View style={styles.gap1} />
        {score ?? <ScoreBadge score={rating} count={reviewCount} />}
        {subtitle ? <Text style={[text.bodySmall, styles.subtitle]}>{subtitle}</Text> : null}
        <View style={styles.gap3} />
        <PlumberBadges gasSafe={gasSafe} completedJobs={completedJobs} />
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  body: { flex: 1, marginLeft: AppSpace.x3 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: AppSpace.x2 },
  subtitle: { color: colors.textSecondary, marginTop: AppSpace.x1 },
  gap1: { height: AppSpace.x1 },
  gap3: { height: AppSpace.x3 },
  trailing: { marginLeft: AppSpace.x2 },
});
