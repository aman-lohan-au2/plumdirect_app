import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { Pressable } from '../../../components/ui';
import { usePublicProfile } from '../../../hooks/queries';
import type { RootNavigation } from '../../../navigation/types';
import type { CJob, CResponder } from '../../../types/models';
import { AppIcon, AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../../theme';
import { callNumber, timeAgo } from '../../../utils/format';
import { responderName } from '../../../utils/jobs';
import { PlumberSummary } from './PlumberSummary';

/**
 * One plumber on the job, laid out for comparing: photo, name, live score,
 * trust badges, and where things stand. Tapping opens their page with
 * Interested / Not interested, their number once swapped, profile and reviews.
 */
export function ResponderCard({ job, plumber: p, phone }: { job: CJob; plumber: CResponder; phone?: string | null }) {
  const navigation = useNavigation<RootNavigation>();
  // The live public profile, so score and jobs count are current rather than
  // the numbers saved when the plumber tapped Interested.
  const { data: m } = usePublicProfile(p.plumberId);
  const name = responderName(p);
  const hired = job.hiredPlumberId === p.plumberId;
  const declined = p.status === 'declined';

  let line: string;
  let color: string;
  let Icon: AppIcon;
  if (hired) {
    [line, color, Icon] = ['Hired', colors.success, AppIcons.hired];
  } else if (p.status === 'shortlisted') {
    [line, color, Icon] = ['Numbers swapped', colors.success, AppIcons.phone];
  } else if (declined) {
    [line, color, Icon] = ['You said not interested', colors.emergency, AppIcons.declined];
  } else {
    [line, color, Icon] = [`Interested ${timeAgo(p.respondedAt)}`, colors.textSecondary, AppIcons.waving];
  }

  const Chevron = AppIcons.chevronRight;
  const Call = AppIcons.call;
  return (
    <Pressable
      onPress={() => navigation.navigate('Responder', { jobId: job.id, plumberId: p.plumberId })}
      color={colors.surfaceMuted}
      containerStyle={styles.outer}
      style={styles.card}
      accessibilityLabel={`${name}. ${line}`}
      overlay={
        phone ? (
          <View style={styles.callWrap}>
            <Pressable
              onPress={() => callNumber(phone)}
              color={colors.successSoft}
              borderRadius={AppRadius.pill}
              style={styles.call}
              accessibilityLabel={`Call ${name}`}
              accessibilityRole="button">
              <Call size={AppSize.icon} color={colors.success} />
            </Pressable>
          </View>
        ) : undefined
      }>
      <View style={declined ? styles.faded : null}>
        <View style={phone ? styles.callRoom : null}>
          <PlumberSummary
            name={name}
            photoUrl={p.photoUrl}
            rating={m ? m.rating : p.rating}
            reviewCount={m ? m.reviewCount : p.reviewCount}
            gasSafe={p.gasSafeVerified}
            completedJobs={m ? m.completedJobs : p.completedJobs}
            trailing={phone ? undefined : <Chevron size={AppSize.iconSm} color={colors.textTertiary} />}
          />
        </View>
        {p.comment ? (
          <View style={styles.note}>
            <Text style={[text.bodyMedium, { color: colors.textPrimary }]} numberOfLines={3}>{`"${p.comment}"`}</Text>
          </View>
        ) : null}
        <View style={styles.divider} />
        <View style={styles.statusRow}>
          <Icon size={AppSize.iconSm} color={color} />
          <Text style={[text.labelMedium, styles.statusText, { color }]}>{line}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: { marginBottom: AppSpace.cardGap },
  card: { padding: AppSpace.card },
  faded: { opacity: 0.6 },
  callRoom: { paddingRight: AppSpace.x12 },
  callWrap: { paddingTop: AppSpace.x2, paddingRight: AppSpace.x2 },
  call: { width: AppSize.tapTarget, height: AppSize.tapTarget, alignItems: 'center', justifyContent: 'center' },
  note: { marginTop: AppSpace.x3, padding: AppSpace.x3, borderRadius: AppRadius.control, backgroundColor: colors.canvas },
  divider: { height: 1, backgroundColor: colors.canvas, marginVertical: AppSpace.x3 },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  statusText: { flex: 1, marginLeft: AppSpace.x2 },
});
