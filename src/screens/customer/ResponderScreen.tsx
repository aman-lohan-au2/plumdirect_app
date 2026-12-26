import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppBar,
  AppHaptics,
  AppPage,
  AppSheet,
  AppTextField,
  ButtonPair,
  Callout,
  CheckTile,
  EmptyState,
  IconButton,
  InfoRow,
  LoadingPage,
  type PillTone,
  NegativeButton,
  PositiveButton,
  PrimaryButton,
  SegmentedTabs,
  showAppConfirm,
  showAppToast,
  SkeletonList,
  StatusPill,
  TileGroup,
} from '../../components/ui';
import { qk, useCustomerJob, useInvalidate, usePublicProfile } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { jobService } from '../../services/jobService';
import type { CJob, CResponder } from '../../types/models';
import { AppIcon, AppIcons, AppRadius, AppSize, AppSpace, cardDepth, colors, text } from '../../theme';
import { callNumber, prettyPhone, timeAgo } from '../../utils/format';
import { isActiveJob, responderName, responderOf } from '../../utils/jobs';
import { useCloseJob } from './components/CloseJobSheet';
import { ConfirmHireCard } from './components/ConfirmHireCard';
import { withoutWithdrawn } from './components/customerSession';
import { PlumberSummary } from './components/PlumberSummary';
import { ProfileDetails, ProfileHeader, ProfileReviews } from './components/ProfileParts';

const REASONS = [
  'Price',
  "They're too far away",
  'I found someone else',
  'Their reply was too slow',
  'Their profile was incomplete',
  'Other',
];

/**
 * One interested plumber on one job.
 *
 * Interested: both sides get each other's mobile number, nothing else.
 * Not interested: he is told politely, and we keep the reason.
 * Below that, his Profile and Reviews. There is no chat.
 */
export default function ResponderScreen({ route }: RootScreenProps<'Responder'>) {
  const { jobId, plumberId } = route.params;
  const { data, isLoading } = useCustomerJob(jobId);
  const { data: profile } = usePublicProfile(plumberId);
  const invalidate = useInvalidate();
  const job = data ? withoutWithdrawn(data) : null;
  const closeJob = useCloseJob(job);
  const [tab, setTab] = useState(0);
  const [busy, setBusy] = useState(false);
  const [reasonsOpen, setReasonsOpen] = useState(false);

  const p = job ? responderOf(job, plumberId) : null;
  if (!job || !p) {
    if (isLoading) return <LoadingPage />;
    return (
      <AppPage title="Plumber">
        <EmptyState icon={AppIcons.user} message="This plumber is no longer on this job." />
      </AppPage>
    );
  }

  const name = responderName(p);
  const phone = job.plumberPhones?.[p.plumberId] || null;

  const respond = async (share: boolean, reason?: string) => {
    setBusy(true);
    try {
      await jobService.respondToInterest(jobId, p.plumberId, share, reason);
      AppHaptics.light();
      showAppToast(share ? `Numbers swapped. You can call ${name} now.` : "Thanks, we've let them know.");
      invalidate(qk.customerJobs, qk.customerJob(jobId), qk.updates);
    } catch (e) {
      showAppToast(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const interested = async () => {
    const ok = await showAppConfirm({
      title: `Interested in ${name}?`,
      message: `You'll get ${name}'s mobile number and they'll get yours, so you can talk about the job. They'll also see the job postcode. Your email stays private.`,
      yes: 'Interested',
    });
    if (ok) await respond(true);
  };

  const statusLine = <StatusLine job={job} plumber={p} />;
  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <AppBar actions={phone ? <IconButton icon={AppIcons.call} label="Call" onPress={() => callNumber(phone)} /> : undefined} />
      <ScrollView style={styles.flex} contentContainerStyle={styles.body}>
        {profile ? (
          <ProfileHeader data={profile} statusLine={statusLine} />
        ) : (
          <>
            <PlumberSummary
              name={name}
              photoUrl={p.photoUrl}
              rating={p.rating}
              reviewCount={p.reviewCount}
              gasSafe={p.gasSafeVerified}
              avatarSize={AppSize.avatarLg}
              large
            />
            <View style={{ height: AppSpace.x4 }} />
            {statusLine}
          </>
        )}
        <View style={{ height: AppSpace.x5 }} />
        <Decision
          job={job}
          plumber={p}
          phone={phone}
          busy={busy}
          onInterested={interested}
          onNotInterested={() => setReasonsOpen(true)}
          onClose={closeJob.open}
        />
        <View style={{ height: AppSpace.x8 }} />
        <SegmentedTabs labels={['Profile', 'Reviews']} index={tab} onChange={setTab} />
        <View style={{ height: AppSpace.x5 }} />
        {tab === 0 ? profile ? <ProfileDetails data={profile} /> : <SkeletonList count={2} /> : <ProfileReviews plumberId={p.plumberId} />}
      </ScrollView>
      <NotInterestedSheet
        visible={reasonsOpen}
        onClose={() => setReasonsOpen(false)}
        onSend={(reason) => {
          setReasonsOpen(false);
          respond(false, reason ?? undefined);
        }}
      />
      {closeJob.sheet}
    </SafeAreaView>
  );
}

/** The decision for this plumber, on one card. */
function Decision({
  job,
  plumber: p,
  phone,
  busy,
  onInterested,
  onNotInterested,
  onClose,
}: {
  job: CJob;
  plumber: CResponder;
  phone: string | null;
  busy: boolean;
  onInterested: () => void;
  onNotInterested: () => void;
  onClose: () => void;
}) {
  const name = responderName(p);
  const number = phone ? <InfoRow icon={AppIcons.phone} text={prettyPhone(phone)} onPress={() => callNumber(phone)} /> : null;

  if (job.status === 'hiredPending' && job.hiredPendingPlumberId === p.plumberId) {
    return <ConfirmHireCard job={job} plumber={p} />;
  }
  if (job.hiredPlumberId === p.plumberId) {
    return (
      <View style={styles.card}>
        <Text style={text.titleMedium}>{job.status === 'closed' ? `You hired ${name} for this job.` : `You hired ${name}.`}</Text>
        {number}
        {job.status === 'hired' ? (
          <View style={{ marginTop: AppSpace.x3 }}>
            <PrimaryButton label="Work is done: close job and review" onPress={onClose} />
          </View>
        ) : null}
      </View>
    );
  }

  switch (p.status) {
    case 'interested':
      if (!isActiveJob(job)) return null;
      return (
        <View style={styles.card}>
          <Text style={text.titleMedium}>{name} is interested in your job.</Text>
          {p.comment ? (
            <View style={styles.note}>
              <Text style={text.bodyLarge}>{`"${p.comment}"`}</Text>
            </View>
          ) : null}
          <Text style={[text.bodyMedium, styles.secondary, { marginTop: AppSpace.x1, marginBottom: AppSpace.x4 }]}>
            Tap Interested to swap mobile numbers so you can talk about the job by phone. They also see the job postcode.
          </Text>
          <ButtonPair
            secondary={<NegativeButton label="Not interested" onPress={busy ? undefined : onNotInterested} />}
            primary={<PositiveButton label={busy ? 'Please wait…' : 'Interested'} onPress={busy ? undefined : onInterested} />}
          />
        </View>
      );
    case 'shortlisted':
      return (
        <View style={styles.card}>
          <Text style={text.titleMedium}>You and {name} have each other's numbers.</Text>
          <Text style={[text.bodyMedium, styles.secondary, { marginTop: AppSpace.x1 }]}>
            Call to agree a visit and a price. If you hire {name}, they confirm it in their app and we ask you to check.
          </Text>
          {phone ? (
            <>
              <View style={{ height: AppSpace.x2 }} />
              {number}
              <View style={{ height: AppSpace.x2 }} />
              <PrimaryButton label={`Call ${name}`} icon={AppIcons.call} onPress={() => callNumber(phone)} />
            </>
          ) : null}
        </View>
      );
    case 'declined':
      return <Callout icon={AppIcons.declined} text="You said you're not interested in this plumber." />;
    default:
      return number;
  }
}

function StatusLine({ job, plumber }: { job: CJob; plumber: CResponder }) {
  let label: string;
  let tone: PillTone;
  let icon: AppIcon;
  if (job.hiredPlumberId === plumber.plumberId) {
    [label, tone, icon] = ['Hired', 'success', AppIcons.hired];
  } else if (plumber.status === 'shortlisted') {
    [label, tone, icon] = ['Numbers swapped', 'success', AppIcons.phone];
  } else if (plumber.status === 'declined') {
    [label, tone, icon] = ['Not interested', 'negative', AppIcons.declined];
  } else {
    [label, tone, icon] = [`Interested ${timeAgo(plumber.respondedAt)}`, 'accent', AppIcons.waving];
  }
  return <StatusPill label={label} tone={tone} icon={icon} />;
}

/** Why the customer isn't interested. Every reason is optional. */
function NotInterestedSheet({
  visible,
  onClose,
  onSend,
}: {
  visible: boolean;
  onClose: () => void;
  onSend: (reason: string | null) => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const [other, setOther] = useState('');

  useEffect(() => {
    if (!visible) return;
    setPicked([]);
    setOther('');
  }, [visible]);

  const toggle = (r: string, on: boolean) => setPicked((list) => (on ? [...list, r] : list.filter((x) => x !== r)));

  const send = () => {
    const parts = REASONS.filter((r) => r !== 'Other' && picked.includes(r));
    if (picked.includes('Other')) parts.push(other.trim() ? `Other: ${other.trim()}` : 'Other');
    onSend(parts.length > 0 ? parts.join(', ') : null);
  };

  return (
    <AppSheet visible={visible} title="Why aren't you interested in this plumber?" onClose={onClose}>
      <TileGroup dividerIndent={AppSpace.x4}>
        {REASONS.map((r) => (
          <CheckTile key={r} label={r} value={picked.includes(r)} onChange={(on) => toggle(r, on)} />
        ))}
      </TileGroup>
      {picked.includes('Other') ? (
        <AppTextField value={other} onChangeText={setOther} maxLength={200} placeholder="Tell us more (optional)" />
      ) : null}
      <View style={{ marginTop: AppSpace.x4 }}>
        <PrimaryButton label="Send" onPress={send} />
      </View>
    </AppSheet>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  body: { paddingHorizontal: AppSpace.page, paddingTop: AppSpace.x1, paddingBottom: AppSpace.x10 },
  card: { padding: AppSpace.card, backgroundColor: colors.surfaceMuted, borderRadius: AppRadius.card, ...cardDepth },
  secondary: { color: colors.textSecondary },
  note: { marginTop: AppSpace.x3, padding: AppSpace.x3, borderRadius: AppRadius.control, backgroundColor: colors.canvas },
});
