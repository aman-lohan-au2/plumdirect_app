import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PhotoStrip } from '../../../components/shared/PhotoStrip';
import { ReviewCard, ScoreBreakdown } from '../../../components/shared/Scores';
import { CheckLine, EmptyState, SectionHeader, SkeletonList, StatusPill } from '../../../components/ui';
import { usePlumberReviews } from '../../../hooks/queries';
import { friendlyError } from '../../../services/api';
import type { PublicProfile } from '../../../types/models';
import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../../theme';
import { PlumberSummary } from './PlumberSummary';

export const profileName = (m: Pick<PublicProfile, 'businessName' | 'displayName'>) =>
  m.businessName ? m.businessName : m.displayName || 'Plumber';

/** Photo, name, score, where they are based and their checks. */
export function ProfileHeader({ data: m, statusLine }: { data: PublicProfile; statusLine?: React.ReactNode }) {
  const person = m.businessName ? m.displayName : '';
  const town = m.baseTown;
  const sub = [person, town ? `Based in ${town}` : ''].filter(Boolean).join(' · ');
  return (
    <View>
      <View accessibilityRole="header">
        <PlumberSummary
          name={profileName(m)}
          photoUrl={m.photoUrl}
          rating={m.rating}
          reviewCount={m.reviewCount}
          gasSafe={m.gasSafeVerified}
          subtitle={sub || null}
          avatarSize={AppSize.avatarLg}
          large
        />
      </View>
      {statusLine ? <View style={{ marginTop: AppSpace.x4 }}>{statusLine}</View> : null}
    </View>
  );
}

/** Key numbers, about, services, checks and work photos. */
export function ProfileDetails({ data: m }: { data: PublicProfile }) {
  const completed = m.completedJobs;
  const reviews = m.reviewCount;
  const since = m.createdAt ? new Date(m.createdAt) : null;
  return (
    <View>
      <Stats
        facts={[
          [`${completed}`, completed === 1 ? 'job via Plumb Direct' : 'jobs via Plumb Direct'],
          [`${reviews}`, reviews === 1 ? 'review' : 'reviews'],
          [since == null || Number.isNaN(since.getTime()) ? 'New' : `${since.getFullYear()}`, 'member since'],
        ]}
      />
      {m.bio ? (
        <>
          <View style={styles.gap8} />
          <SectionHeader title="About" />
          <View style={styles.gap3} />
          <Text style={text.bodyLarge}>{m.bio}</Text>
        </>
      ) : null}
      {m.services.length > 0 ? (
        <>
          <View style={styles.gap8} />
          <SectionHeader title="Services" />
          <View style={styles.gap3} />
          <View style={styles.wrap}>
            {m.services.map((s) => (
              <StatusPill key={s} label={s} />
            ))}
          </View>
        </>
      ) : null}
      <View style={styles.gap8} />
      <SectionHeader title="Checks" />
      <View style={styles.gap3} />
      <CheckLine>Mobile number and email verified</CheckLine>
      <CheckLine>Photo ID checked by Plumb Direct</CheckLine>
      {m.gasSafeVerified ? <CheckLine>On the Gas Safe Register</CheckLine> : null}
      {m.offersGuarantee ? <CheckLine>Offers a written guarantee on work</CheckLine> : null}
      {m.gallery.length > 0 ? (
        <>
          <View style={{ height: AppSpace.x5 }} />
          <SectionHeader title="Recent work" />
          <View style={styles.gap3} />
          <PhotoStrip urls={m.gallery.slice(0, 9)} />
        </>
      ) : null}
    </View>
  );
}

/** Score breakdown and every review. */
export function ProfileReviews({ plumberId }: { plumberId: string }) {
  const { data, error, isLoading } = usePlumberReviews(plumberId);
  if (error) return <EmptyState icon={AppIcons.offline} message={friendlyError(error)} />;
  if (isLoading || !data) return <SkeletonList count={2} />;
  if (data.length === 0) return <EmptyState icon={AppIcons.reviews} message="No reviews yet." />;
  return (
    <View>
      <ScoreBreakdown reviews={data} />
      {data.map((r) => (
        <ReviewCard key={r.id} review={r} />
      ))}
    </View>
  );
}

/** Three numbers side by side on one grey card. */
function Stats({ facts }: { facts: [string, string][] }) {
  return (
    <View style={styles.stats}>
      {facts.map(([value, label], i) => (
        <React.Fragment key={label}>
          {i > 0 ? <View style={styles.statDivider} /> : null}
          <View style={styles.stat} accessible accessibilityLabel={`${value} ${label}`}>
            <Text style={[text.titleLarge, styles.center]}>{value}</Text>
            <Text style={[text.bodySmall, styles.center, styles.statLabel]}>{label}</Text>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  gap3: { height: AppSpace.x3 },
  gap8: { height: AppSpace.x8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: AppSpace.x2 },
  stats: {
    flexDirection: 'row',
    paddingVertical: AppSpace.x4,
    backgroundColor: colors.surfaceMuted,
    borderRadius: AppRadius.card,
  },
  statDivider: { width: 1, backgroundColor: colors.canvas },
  stat: { flex: 1, paddingHorizontal: AppSpace.x2 },
  center: { textAlign: 'center' },
  statLabel: { color: colors.textSecondary, marginTop: AppSpace.x1 / 2 },
});
