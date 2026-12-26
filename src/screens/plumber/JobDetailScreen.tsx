import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { JobMap } from '../../components/JobMap';
import { PhotoStrip } from '../../components/shared/PhotoStrip';
import {
  AppBar,
  AppHaptics,
  AppPage,
  AppSheet,
  AppTextField,
  BottomActionBar,
  Callout,
  DetailLine,
  EmptyState,
  IconButton,
  InfoRow,
  LoadingPage,
  MapPlaceholder,
  NegativeButton,
  PositiveButton,
  PrimaryButton,
  SectionHeader,
  showAppConfirm,
  showAppToast,
  StatusPill,
} from '../../components/ui';
import { qk, useInvalidate, useMyJobs, usePlumberJob, usePlumberMe } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { ApiError, friendlyError } from '../../services/api';
import { jobService } from '../../services/jobService';
import { AppIcons, AppSpace, colors, text } from '../../theme';
import type { PFeedJob } from '../../types/models';
import { timeAgo } from '../../utils/format';
import { archivedLabel, canReceiveJobs, milesLabel, stageOf, urgencyLabel } from '../../utils/jobs';
import { useToggleSaved } from './components/plumberData';

/** The full job, before the customer has said they're interested too. */
export default function JobDetailScreen({ route, navigation }: RootScreenProps<'JobDetail'>) {
  const { jobId } = route.params;
  const { data: job, error, isLoading } = usePlumberJob(jobId);

  if (job) return <Detail job={job} onOpenPicked={() => navigation.replace('PickedJob', { jobId })} />;
  if (isLoading || !error) return <LoadingPage />;
  if (error instanceof ApiError && error.status === 404) {
    return (
      <AppPage title="Job no longer available">
        <EmptyState
          icon={AppIcons.archive}
          message="The customer has closed this job or it has been filled."
          actionLabel="Back to jobs"
          onAction={() => navigation.goBack()}
        />
      </AppPage>
    );
  }
  return (
    <AppPage title="Job">
      <EmptyState icon={AppIcons.offline} message={friendlyError(error)} />
    </AppPage>
  );
}

function Detail({ job, onOpenPicked }: { job: PFeedJob; onOpenPicked: () => void }) {
  const { data: me } = usePlumberMe();
  const { data: myJobs } = useMyJobs();
  const invalidate = useInvalidate();
  const toggleSaved = useToggleSaved();
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [comment, setComment] = useState('');

  const stage = stageOf(myJobs, job.id);
  const saved = me?.savedJobIds.includes(job.id) ?? false;
  const open = job.status === 'open' || job.status === 'hiredPending';
  const canReply = me ? canReceiveJobs(me) : false;

  const run = async (work: () => Promise<unknown>, done: string, haptic = false) => {
    setBusy(true);
    try {
      await work();
      if (haptic) AppHaptics.light();
      showAppToast(done);
      await invalidate(qk.feed, qk.myJobs, qk.plumberJob(job.id));
    } catch (e) {
      showAppToast(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const sendInterest = async () => {
    setSheet(false);
    const note = comment.trim();
    setComment('');
    await run(() => jobService.expressInterest(job.id, note), 'Interest sent to the customer', true);
  };

  const withdraw = async () => {
    const ok = await showAppConfirm({ title: 'Withdraw interest?', message: "The customer won't see you on their job any more.", yes: 'Withdraw', danger: true });
    if (ok) await run(() => jobService.withdrawInterest(job.id), 'Interest withdrawn');
  };

  let bottom: React.ReactNode = null;
  if (stage === 'shortlisted' || stage === 'hiredPending' || stage === 'won') {
    bottom = <PrimaryButton label="Open job and call customer" icon={AppIcons.call} onPress={onOpenPicked} />;
  } else if (stage === 'interested') {
    bottom = <NegativeButton label={busy ? 'Please wait…' : 'Withdraw interest'} icon={AppIcons.withdraw} disabled={busy} onPress={withdraw} />;
  } else if (open && stage === 'open') {
    bottom = <PositiveButton label={busy ? 'Sending…' : "I'm interested"} icon={AppIcons.interested} disabled={busy || !canReply} onPress={() => setSheet(true)} />;
  }

  let status: React.ReactNode = null;
  if (!open) {
    status = <Callout icon={AppIcons.archive} text="This job is no longer taking replies." />;
  } else if (stage === 'interested') {
    status = (
      <Callout tone="success" icon={AppIcons.success} text="Interest sent. If the customer is interested too, you'll get their mobile number." />
    );
  } else if (stage === 'archived') {
    const mine = myJobs?.find((m) => m.id === job.id);
    status = <Callout icon={AppIcons.archive} text={mine ? archivedLabel(mine) : 'Closed'} />;
  } else if (!canReply) {
    status = <Callout tone="warning" icon={AppIcons.pending} text="You can reply to jobs once your account is approved and active." />;
  } else if (job.isEmergency) {
    status = (
      <Callout
        tone="emergency"
        icon={AppIcons.emergency}
        title="Emergency"
        text="The customer needs someone today. Only show interest if you can get there quickly."
      />
    );
  }

  const n = job.responderCount;
  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <AppBar
        actions={
          <View style={{ marginRight: AppSpace.x2 }}>
            <IconButton
              icon={saved ? AppIcons.bookmarked : AppIcons.bookmark}
              color={saved ? colors.primaryInk : colors.textPrimary}
              label={saved ? 'Remove from saved' : 'Save job'}
              onPress={() => toggleSaved(job.id)}
            />
          </View>
        }
      />
      <ScrollView style={styles.flex} contentContainerStyle={styles.body}>
        {job.isEmergency || job.gasSafeOnly || job.frequentUser || job.highHiringIntent ? (
          <View style={styles.pills}>
            {job.isEmergency ? <StatusPill label="Emergency" tone="emergency" icon={AppIcons.emergency} /> : null}
            {job.gasSafeOnly ? <StatusPill label="Gas Safe needed" icon={AppIcons.gas} /> : null}
            {job.frequentUser ? <StatusPill label="Frequent user" tone="warning" icon={AppIcons.refresh} /> : null}
            {job.highHiringIntent ? <StatusPill label="High hiring intent" tone="accent" icon={AppIcons.hired} /> : null}
          </View>
        ) : null}
        <Text style={text.headlineMedium} accessibilityRole="header">
          {job.title}
        </Text>
        <Text style={[text.bodyLarge, styles.sub]}>{[job.categoryName, job.areaLabel].filter(Boolean).join(' · ')}</Text>
        {status ? <View style={{ marginTop: AppSpace.x5 }}>{status}</View> : null}
        <View style={{ height: AppSpace.x5 }} />
        {job.approxLocation ? (
          <JobMap lat={job.approxLocation.lat} lng={job.approxLocation.lng} label={job.areaLabel} />
        ) : (
          <MapPlaceholder label={job.areaLabel} />
        )}
        <View style={{ height: AppSpace.x4 }} />
        <InfoRow icon={AppIcons.location} text={milesLabel(job)} />
        <InfoRow icon={AppIcons.time} text={`Posted ${timeAgo(job.createdAt)}`} />
        <InfoRow icon={AppIcons.calendar} text={urgencyLabel(job.urgency)} />
        <InfoRow icon={AppIcons.replies} text={n === 1 ? '1 plumber interested' : `${n} plumbers interested`} />
        <View style={{ height: AppSpace.x8 }} />
        <SectionHeader title="About the job" />
        <View style={{ height: AppSpace.x4 }} />
        <DetailLine label="Type of job" value={job.categoryName} />
        {Object.entries(job.answers ?? {}).map(([k, v]) => (
          <DetailLine key={k} label={k} value={v} />
        ))}
        <View style={{ height: AppSpace.x4 }} />
        <SectionHeader title="In the customer's words" />
        <View style={{ height: AppSpace.x3 }} />
        <Text style={text.bodyLarge}>{job.description}</Text>
        <View style={{ height: AppSpace.x8 }} />
        <SectionHeader title="Photos" />
        <View style={{ height: AppSpace.x3 }} />
        <PhotoStrip urls={job.photoUrls ?? []} />
        {job.gasSafeOnly ? (
          <View style={{ marginTop: AppSpace.x8 }}>
            <Callout
              icon={AppIcons.gasSafe}
              title="Gas Safe registration needed"
              text="This job involves gas work. Only Gas Safe engineers we have verified can see it."
            />
          </View>
        ) : null}
      </ScrollView>
      {bottom ? <BottomActionBar>{bottom}</BottomActionBar> : null}
      <AppSheet visible={sheet} title="Show interest in this job" onClose={() => setSheet(false)}>
        <View style={styles.sheetBody}>
          <Text style={[text.bodyMedium, styles.sub]}>
            We'll tell the customer you're interested. If they're interested too, you'll both get each other's mobile number and a Call button.
          </Text>
          <AppTextField
            label="Add a note for the customer (optional)"
            placeholder="e.g. I can come tomorrow morning"
            value={comment}
            onChangeText={setComment}
            multiline
            minLines={3}
            maxLength={300}
          />
          <PositiveButton label="Send interest" icon={AppIcons.send} onPress={sendInterest} />
        </View>
      </AppSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  body: { paddingHorizontal: AppSpace.page, paddingTop: AppSpace.x1, paddingBottom: AppSpace.x10 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: AppSpace.x2, marginBottom: AppSpace.x3 },
  sub: { color: colors.textSecondary, marginTop: AppSpace.x2 },
  sheetBody: { paddingHorizontal: AppSpace.page, gap: AppSpace.x4 },
});
