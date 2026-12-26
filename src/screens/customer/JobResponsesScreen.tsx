import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppBar,
  AppPage,
  Callout,
  type CalloutTone,
  EmptyState,
  LoadingPage,
  Pressable,
  SecondaryButton,
  SectionHeader,
  StatusPill,
} from '../../components/ui';
import { useCustomerJob } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import type { CJob, CResponder } from '../../types/models';
import { AppIcon, AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import {
  declinedOf,
  interestedOf,
  isActiveJob,
  postedLabel,
  responderName,
  responderOf,
  shortlistedOf,
} from '../../utils/jobs';
import { useCloseJob } from './components/CloseJobSheet';
import { ConfirmHireCard } from './components/ConfirmHireCard';
import { MAX_INVITES, withoutWithdrawn } from './components/customerSession';
import { ResponderCard } from './components/ResponderCard';

/**
 * Everything about one posted job: interested plumbers, shared numbers,
 * the hire confirmation, and closing with a review.
 */
export default function JobResponsesScreen({ route, navigation }: RootScreenProps<'JobResponses'>) {
  const { jobId } = route.params;
  const { data, isLoading } = useCustomerJob(jobId);
  const job = data ? withoutWithdrawn(data) : null;
  const closeJob = useCloseJob(job);

  if (!job) {
    if (isLoading) return <LoadingPage />;
    return (
      <AppPage title="Job not found">
        <EmptyState icon={AppIcons.noResults} message="This job isn't on your account. It may have been removed." />
      </AppPage>
    );
  }

  const active = isActiveJob(job);
  const open = job.status === 'open';
  const pending = job.status === 'hiredPending' ? responderOf(job, job.hiredPendingPlumberId) : null;
  const hired = job.status === 'hired' || job.status === 'closed' ? responderOf(job, job.hiredPlumberId) : null;
  const interested = interestedOf(job);
  const shortlisted = shortlistedOf(job);
  const declined = declinedOf(job);
  const phones = job.plumberPhones ?? {};

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <AppBar />
      <ScrollView style={styles.flex} contentContainerStyle={styles.body}>
        {job.isEmergency && active ? (
          <View style={{ marginBottom: AppSpace.x3 }}>
            <StatusPill label="Emergency" tone="emergency" icon={AppIcons.emergency} />
          </View>
        ) : null}
        <Text style={text.headlineMedium} accessibilityRole="header">
          {job.title}
        </Text>
        <Text style={[text.bodyMedium, styles.secondary, { marginTop: AppSpace.x2 }]}>
          {job.categoryName} · {job.areaLabel} · {postedLabel(job)}
        </Text>
        <View style={styles.pills}>
          <ActionPill icon={AppIcons.legal} label="Job details" onPress={() => navigation.navigate('JobDetails', { jobId: job.id })} />
          {active || job.status === 'expired' ? <ActionPill icon={AppIcons.success} label="Close job" onPress={closeJob.open} /> : null}
        </View>
        <View style={{ height: AppSpace.x5 }} />
        {pending ? (
          <View style={{ marginBottom: AppSpace.x4 }}>
            <ConfirmHireCard job={job} plumber={pending} />
          </View>
        ) : null}
        <StatusBanner job={job} hired={hired} onClose={closeJob.open} />
        {shortlisted.length > 0 ? (
          <>
            <View style={styles.sectionGap} />
            <SectionHeader title="Numbers swapped" subtitle="You and these plumbers have each other's mobile numbers." />
            <View style={styles.headerGap} />
            {shortlisted.map((r) => (
              <ResponderCard key={r.plumberId} job={job} plumber={r} phone={phones[r.plumberId]} />
            ))}
          </>
        ) : null}
        {/* Once anyone has replied, an empty "waiting" section is just noise. */}
        {active && (interested.length > 0 || job.responders.length === 0) ? (
          <>
            <View style={styles.sectionGap} />
            {interested.length === 0 ? (
              <>
                <SectionHeader title="Interested plumbers" />
                <View style={styles.headerGap} />
                <Callout icon={AppIcons.pending} text="Waiting for plumbers. We'll notify you the moment one is interested." />
              </>
            ) : (
              <>
                <SectionHeader
                  title="Interested plumbers"
                  subtitle="These plumbers want your job. Open one to see their profile and reviews, then tap Interested to swap mobile numbers."
                />
                <View style={styles.headerGap} />
                {interested.map((r) => (
                  <ResponderCard key={r.plumberId} job={job} plumber={r} />
                ))}
              </>
            )}
          </>
        ) : null}
        {open && job.invitedIds.length < MAX_INVITES && !job.isEmergency ? (
          <>
            <View style={styles.sectionGap} />
            <SectionHeader
              title="Want more replies?"
              subtitle={
                job.invitedIds.length === 0
                  ? 'Invite recommended plumbers directly. They get an alert and usually reply faster.'
                  : `You can invite ${MAX_INVITES - job.invitedIds.length} more plumbers.`
              }
            />
            <View style={styles.headerGap} />
            <SecondaryButton label="Invite plumbers" icon={AppIcons.invite} onPress={() => navigation.navigate('PickPlumbers', { jobId: job.id })} />
          </>
        ) : null}
        {declined.length > 0 && active ? (
          <>
            <View style={styles.sectionGap} />
            <SectionHeader title="Not interested" />
            <View style={styles.headerGap} />
            {declined.map((r) => (
              <ResponderCard key={r.plumberId} job={job} plumber={r} />
            ))}
          </>
        ) : null}
      </ScrollView>
      {closeJob.sheet}
    </SafeAreaView>
  );
}

/** A small grey pill that opens something: "Job details", "Close job". */
function ActionPill({ icon: Icon, label, onPress }: { icon: AppIcon; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      color={colors.surfaceMuted}
      borderRadius={AppRadius.pill}
      containerStyle={styles.pillOuter}
      style={styles.pill}
      accessibilityLabel={label}>
      <Icon size={AppSize.iconSm} color={colors.textSecondary} />
      <Text style={[text.labelMedium, { marginLeft: AppSpace.x2 }]}>{label}</Text>
    </Pressable>
  );
}

function StatusBanner({ job, hired, onClose }: { job: CJob; hired: CResponder | null; onClose: () => void }) {
  const hiredName = hired ? responderName(hired) : null;
  switch (job.status) {
    case 'hired':
      return (
        <Callout
          tone="success"
          icon={AppIcons.hired}
          title={`You hired ${hiredName ?? 'a plumber'}`}
          text="Your job stays open until you close it. When the work is finished, close the job and leave a quick review."
          actionLabel="Work is done, close job"
          onAction={onClose}
        />
      );
    case 'closed':
      return (
        <Callout
          icon={AppIcons.archive}
          text={
            job.reviewed
              ? `Closed and reviewed. Thank you, your review is live on ${hiredName ?? 'their'} profile.`
              : 'This job is closed. Plumbers can no longer see it.'
          }
        />
      );
    case 'expired':
      return (
        <Callout
          tone="warning"
          icon={AppIcons.expired}
          text="No plumber picked this emergency up in time, so we stopped sending it. Post it again without the emergency tag to reach more plumbers."
        />
      );
    case 'hiredPending':
      return null;
    default: {
      const n = interestedOf(job).length;
      // Once any plumber has replied, the "we'll notify you" message is out
      // of date; the lists below say where things stand.
      if (n === 0 && job.responders.length > 0) return null;
      const tone: CalloutTone = n > 0 ? 'success' : job.isEmergency ? 'emergency' : 'neutral';
      const icon = n > 0 ? AppIcons.waving : job.isEmergency ? AppIcons.emergency : AppIcons.alerts;
      const sent = job.notifiedCount;
      const body =
        n === 0
          ? sent === 0
            ? `Your job is live. We're still finding plumbers near ${job.areaLabel}.`
            : `Sent to ${sent} plumber${sent === 1 ? '' : 's'} near ${job.areaLabel}. We'll notify you when one is interested.`
          : `${n} plumber${n === 1 ? ' is' : 's are'} interested. Check their profile, then share your number with the ones you like so they can call you.`;
      return <Callout tone={tone} icon={icon} text={body} />;
    }
  }
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  body: { paddingHorizontal: AppSpace.page, paddingTop: AppSpace.x1, paddingBottom: AppSpace.x10 },
  secondary: { color: colors.textSecondary },
  pills: { flexDirection: 'row', flexWrap: 'wrap', columnGap: AppSpace.x2, marginTop: AppSpace.x3 },
  pillOuter: { paddingVertical: (AppSize.tapTarget - AppSize.chip) / 2 },
  pill: {
    minHeight: AppSize.chip,
    paddingHorizontal: AppSpace.x4,
    paddingVertical: AppSpace.x1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionGap: { height: AppSpace.x8 },
  headerGap: { height: AppSpace.x4 },
});
