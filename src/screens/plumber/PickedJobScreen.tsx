import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { JobMap, openInMaps } from '../../components/JobMap';
import {
  AppAvatar,
  AppHaptics,
  AppPage,
  ButtonPair,
  Callout,
  DetailLine,
  EmptyState,
  InfoRow,
  NegativeButton,
  PositiveButton,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  showAppConfirm,
  showAppToast,
  Skeleton,
  SkeletonBox,
} from '../../components/ui';
import { qk, useInvalidate, useJobContact, useMyJobs, usePlumberJob } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { jobService } from '../../services/jobService';
import { AppIcons, AppRadius, AppSize, AppSpace, cardDepth, colors, text } from '../../theme';
import { callNumber, openLink, prettyPhone } from '../../utils/format';
import { archivedLabel } from '../../utils/jobs';

/**
 * A job where the customer tapped Interested: their mobile, a Call button,
 * then "Did you get hired?".
 */
export default function PickedJobScreen({ route, navigation }: RootScreenProps<'PickedJob'>) {
  const { jobId } = route.params;
  const { data: myJobs, refetch: refetchMine, isRefetching } = useMyJobs();
  const { data: job } = usePlumberJob(jobId);
  const contact = useJobContact(jobId);
  const invalidate = useInvalidate();
  const [busy, setBusy] = useState(false);

  const mine = myJobs?.find((m) => m.id === jobId);
  const stage = mine?.stage ?? 'open';
  const title = mine?.title ?? job?.title ?? 'Job';

  const run = async (work: () => Promise<unknown>, done: string, haptic = false) => {
    setBusy(true);
    try {
      await work();
      if (haptic) AppHaptics.light();
      showAppToast(done);
      await invalidate(qk.myJobs, qk.feed, qk.plumberJob(jobId));
      return true;
    } catch (e) {
      showAppToast(friendlyError(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const hired = async () => {
    const ok = await showAppConfirm({
      title: 'Did the customer hire you?',
      message: "We'll ask the customer to confirm. Once they do, it counts towards your completed jobs.",
      yes: 'Yes, I was hired',
    });
    if (ok) await run(() => jobService.markHired(jobId), 'Thanks. We asked the customer to confirm.', true);
  };

  const notHired = async () => {
    const ok = await showAppConfirm({
      title: 'Not hired for this one?',
      message: "We'll move it to Archived. The customer can still call you if they change their mind.",
      yes: 'Archive job',
      danger: true,
    });
    if (!ok) return;
    if (await run(() => jobService.markNotHired(jobId), 'Moved to Archived')) navigation.goBack();
  };

  let callout: React.ReactNode;
  if (stage === 'hiredPending') {
    callout = <Callout icon={AppIcons.pending} text="We've asked the customer to confirm they hired you. You'll get a notification." />;
  } else if (stage === 'won') {
    callout = (
      <Callout
        tone="success"
        icon={AppIcons.won}
        title="You were hired"
        text="When the work is done the customer closes the job and leaves you a review."
      />
    );
  } else if (stage === 'archived') {
    callout = <Callout icon={AppIcons.archive} text={mine ? archivedLabel(mine) : 'Closed'} />;
  } else {
    callout = <Callout tone="success" icon={AppIcons.success} text="The customer is interested too. Call them to agree a visit and a price." />;
  }

  const data = contact.data;
  const name = data?.customerName || mine?.customerFirstName || '';
  const phone = data?.customerPhone ?? '';
  const postcode = data?.postcode ?? '';
  const at = data?.exactLocation ?? null;
  const live = stage !== 'archived';

  const bottom =
    stage === 'shortlisted' ? (
      <View>
        <Text style={[text.titleSmall, styles.center]}>Did you get hired?</Text>
        <View style={{ height: AppSpace.x3 }} />
        <ButtonPair
          secondary={<NegativeButton label="Not this time" disabled={busy} onPress={notHired} />}
          primary={<PositiveButton label={busy ? 'Saving…' : 'Yes, I was hired'} disabled={busy} onPress={hired} />}
        />
      </View>
    ) : undefined;

  return (
    <AppPage
      title={title}
      bottom={bottom}
      refreshing={isRefetching}
      onRefresh={() => {
        refetchMine();
        contact.refetch();
      }}>
      {callout}
      <View style={{ height: AppSpace.x5 }} />
      {contact.isError && !data ? (
        <EmptyState icon={AppIcons.privacy} message="Contact details are no longer available for this job." />
      ) : !data ? (
        <ContactSkeleton />
      ) : (
        <>
          <View style={styles.card}>
            <View style={styles.row}>
              <AppAvatar name={name} />
              <Text style={[text.titleLarge, styles.name]}>{name}</Text>
            </View>
            <View style={{ height: AppSpace.x3 }} />
            {phone ? <InfoRow icon={AppIcons.phone} text={prettyPhone(phone)} onPress={() => callNumber(phone)} /> : null}
            {postcode ? <InfoRow icon={AppIcons.location} text={data?.address ? `${postcode} · ${data.address}` : postcode} /> : null}
            {at && live ? (
              <View style={{ marginTop: AppSpace.x3 }}>
                <JobMap lat={at.lat} lng={at.lng} exact label={postcode || undefined} />
              </View>
            ) : null}
            {phone && live ? (
              <View style={{ marginTop: AppSpace.x4 }}>
                <PrimaryButton label={`Call ${name.split(' ')[0]}`} icon={AppIcons.call} onPress={() => callNumber(phone)} />
              </View>
            ) : null}
            {(at || postcode) && live ? (
              <View style={{ marginTop: AppSpace.x2 }}>
                <SecondaryButton
                  label="Directions"
                  onCard
                  icon={AppIcons.directions}
                  onPress={() =>
                    at
                      ? openInMaps(at.lat, at.lng, { directions: true })
                      : openLink(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(postcode)}`)
                  }
                />
              </View>
            ) : null}
          </View>
          <Text style={[text.bodySmall, styles.note]}>Only use these details for this job. Never add the customer to a marketing list.</Text>
        </>
      )}
      {job ? (
        <>
          <View style={{ height: AppSpace.x8 }} />
          <SectionHeader title="In the customer's words" />
          <View style={{ height: AppSpace.x3 }} />
          <Text style={text.bodyLarge}>{job.description}</Text>
          <View style={{ height: AppSpace.x4 }} />
          {Object.entries(job.answers ?? {}).map(([k, v]) => (
            <DetailLine key={k} label={k} value={v} />
          ))}
        </>
      ) : null}
    </AppPage>
  );
}

/** The contact card's shape while the customer's details load. */
function ContactSkeleton() {
  return (
    <View style={styles.card}>
      <Skeleton>
        <View style={styles.row}>
          <SkeletonBox width={AppSize.avatar} height={AppSize.avatar} radius={AppRadius.pill} />
          <View style={{ width: AppSpace.x3 }} />
          <SkeletonBox width={160} height={22} />
        </View>
        <View style={{ height: AppSpace.x4 }} />
        <SkeletonBox width={140} height={14} />
        <View style={{ height: AppSpace.x3 }} />
        <SkeletonBox width={100} height={14} />
        <View style={{ height: AppSpace.x4 }} />
        <SkeletonBox height={AppSize.button} radius={AppRadius.control} />
      </Skeleton>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  card: { padding: AppSpace.card, backgroundColor: colors.surfaceMuted, borderRadius: AppRadius.card, ...cardDepth },
  row: { flexDirection: 'row', alignItems: 'center' },
  name: { flex: 1, marginLeft: AppSpace.x3 },
  note: { color: colors.textTertiary, marginTop: AppSpace.x3 },
});
