import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  AppPage,
  CheckBox,
  EmptyState,
  PrimaryButton,
  Pressable,
  showAppToast,
  SkeletonList,
  TertiaryButton,
} from '../../components/ui';
import { qk, useCustomerJob, useInvalidate } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { jobService } from '../../services/jobService';
import type { RecommendedPlumber } from '../../types/models';
import { AppIcons, AppSpace, colors, text } from '../../theme';
import { MAX_INVITES } from './components/customerSession';
import { PlumberSummary } from './components/PlumberSummary';

const displayName = (p: RecommendedPlumber) => (p.businessName ? p.businessName : p.name);

/**
 * Optional step after posting a non-emergency job: invite specific plumbers.
 * The job has already gone to everyone nearby; an invite is a direct nudge.
 */
export default function PickPlumbersScreen({ route, navigation }: RootScreenProps<'PickPlumbers'>) {
  const { jobId, firstTime = false, notified = 0 } = route.params;
  const { data: job } = useCustomerJob(jobId);
  const invalidate = useInvalidate();
  const [list, setList] = useState<RecommendedPlumber[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const leaving = useRef(false);

  const room = Math.max(0, MAX_INVITES - (job?.invitedIds.length ?? 0));
  const roomRef = useRef(room);
  roomRef.current = room;

  const load = useCallback(async () => {
    setList(null);
    setLoadError(null);
    try {
      const raw = await jobService.recommendPlumbers(jobId);
      setList(raw);
      // Straight after posting, the best five are ticked for you.
      if (firstTime) {
        const best = raw.slice(0, Math.min(5, roomRef.current)).map((p) => p.id);
        setPicked((prev) => [...new Set([...prev, ...best])]);
      }
    } catch (e) {
      setLoadError(friendlyError(e));
    }
  }, [jobId, firstTime]);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = (p: RecommendedPlumber) => {
    if (picked.includes(p.id)) {
      setPicked(picked.filter((id) => id !== p.id));
    } else if (picked.length >= room) {
      showAppToast(`You can invite up to ${MAX_INVITES} plumbers per job`);
    } else {
      setPicked([...picked, p.id]);
    }
  };

  const finish = useCallback(
    (invited: number) => {
      leaving.current = true;
      const params = { jobId, notified, area: job?.areaLabel ?? '', emergency: false, invited };
      navigation.replace('JobPosted', params);
    },
    [jobId, notified, job?.areaLabel, navigation],
  );

  const skip = useCallback(() => {
    if (firstTime) {
      finish(0);
    } else {
      leaving.current = true;
      navigation.goBack();
    }
  }, [firstTime, finish, navigation]);

  const send = async () => {
    setSending(true);
    try {
      const n = await jobService.invitePlumbers(jobId, picked);
      invalidate(qk.customerJobs, qk.customerJob(jobId));
      if (firstTime) {
        finish(n);
      } else {
        leaving.current = true;
        navigation.goBack();
        showAppToast(`Invited ${n} more plumber${n === 1 ? '' : 's'}`);
      }
    } catch (e) {
      setSending(false);
      showAppToast(friendlyError(e));
    }
  };

  // Straight after posting, Back means Skip.
  useLayoutEffect(() => {
    navigation.setOptions({ gestureEnabled: !firstTime });
  }, [navigation, firstTime]);
  useEffect(
    () =>
      navigation.addListener('beforeRemove', (e) => {
        if (!firstTime || leaving.current) return;
        const type = e.data.action.type;
        if (type !== 'GO_BACK' && type !== 'POP') return;
        e.preventDefault();
        skip();
      }),
    [navigation, firstTime, skip],
  );

  const n = picked.length;
  const intro =
    (firstTime && notified > 0 ? `We already sent it to ${notified} plumbers nearby. ` : '') +
    'Invited plumbers get a direct alert, so they usually reply faster. This step is optional.';

  return (
    <AppPage
      title={firstTime ? 'Your job is live. Want to invite anyone?' : 'Invite more plumbers'}
      intro={intro}
      showBack={!firstTime}
      actions={firstTime ? <TertiaryButton label="Skip" onPress={sending ? undefined : skip} /> : undefined}
      refreshing={false}
      onRefresh={load}
      bottom={
        <View>
          <Text
            accessibilityLiveRegion="polite"
            style={[text.labelMedium, styles.center, { color: n === 0 ? colors.textSecondary : colors.textPrimary }]}>
            {n === 0 ? 'Tick the plumbers you want to invite' : `${n} of ${room} picked`}
          </Text>
          <View style={{ height: AppSpace.x2 }} />
          <PrimaryButton
            label={sending ? 'Sending…' : n === 0 ? 'Send invites' : `Send ${n} invite${n === 1 ? '' : 's'}`}
            icon={AppIcons.send}
            onPress={n === 0 || sending ? undefined : send}
          />
        </View>
      }>
      {loadError != null ? (
        <EmptyState icon={AppIcons.offline} message={loadError} actionLabel="Try again" onAction={load} />
      ) : list == null ? (
        <SkeletonList count={3} />
      ) : list.length === 0 ? (
        <EmptyState icon={AppIcons.invite} message="No more plumbers to invite right now. Everyone nearby can already see your job." />
      ) : (
        list.map((p) => (
          <PlumberPickCard
            key={p.id}
            plumber={p}
            picked={picked.includes(p.id)}
            onToggle={() => toggle(p)}
            onProfile={() => navigation.navigate('PlumberProfile', { plumberId: p.id })}
          />
        ))
      )}
    </AppPage>
  );
}

/** A plumber to invite, laid out for comparing; the whole card ticks. */
function PlumberPickCard({
  plumber: p,
  picked,
  onToggle,
  onProfile,
}: {
  plumber: RecommendedPlumber;
  picked: boolean;
  onToggle: () => void;
  onProfile: () => void;
}) {
  const name = displayName(p);
  return (
    <Pressable
      onPress={onToggle}
      color={picked ? colors.primarySoft : colors.surfaceMuted}
      containerStyle={styles.outer}
      style={styles.card}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: picked }}
      accessibilityLabel={name}>
      <PlumberSummary
        name={name}
        photoUrl={p.photoUrl}
        rating={p.rating}
        reviewCount={p.reviewCount}
        gasSafe={p.gasSafeVerified}
        completedJobs={p.completedJobs}
        subtitle={p.distanceMiles == null ? null : `${p.distanceMiles.toFixed(1)} miles away`}
        trailing={<CheckBox value={picked} />}
      />
      <View style={styles.profileRow}>
        <TertiaryButton label="View profile" icon={AppIcons.view} onPress={onProfile} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  outer: { marginBottom: AppSpace.cardGap },
  card: { paddingLeft: AppSpace.card, paddingTop: AppSpace.card, paddingRight: AppSpace.x2, paddingBottom: AppSpace.x2 },
  profileRow: { alignItems: 'flex-end' },
});
