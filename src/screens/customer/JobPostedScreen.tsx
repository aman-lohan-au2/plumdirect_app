import React, { useCallback, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppPage, Callout, PrimaryButton } from '../../components/ui';
import { openCustomerJob } from '../../navigation/notificationRouter';
import type { RootScreenProps } from '../../navigation/types';
import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';

/** Shown after an emergency job goes out, or after inviting plumbers. */
export default function JobPostedScreen({ route, navigation }: RootScreenProps<'JobPosted'>) {
  const { jobId, notified, area, emergency } = route.params;
  // Set by PickPlumbers after sending invites; not part of the typed params yet.
  const invited = route.params.invited ?? 0;

  const openJob = useCallback(() => openCustomerJob(jobId, { replaceStack: true }), [jobId]);

  // Back goes to the job, with My jobs underneath, never back into the wizard.
  useEffect(
    () =>
      navigation.addListener('beforeRemove', (e) => {
        const type = e.data.action.type;
        if (type !== 'GO_BACK' && type !== 'POP') return;
        e.preventDefault();
        openJob();
      }),
    [navigation, openJob],
  );

  const where = area ? `around ${area}` : 'near you';
  const headline =
    notified === 0 ? 'Your job is live' : `${notified} plumber${notified === 1 ? '' : 's'} ${where} ${notified === 1 ? 'has' : 'have'} been alerted`;
  const body =
    notified === 0
      ? "We'll keep sending it to plumbers as they come online and widen the search if needed."
      : emergency
        ? "We sent it as an urgent alert. When a plumber is interested you'll get a notification and can tap Interested to swap numbers with them."
        : "When a plumber is interested you'll get a notification and can tap Interested to swap numbers.";
  const Icon = emergency ? AppIcons.emergency : AppIcons.check;

  return (
    <AppPage
      title={emergency ? 'Help is on the way' : 'Job posted'}
      onBack={openJob}
      bottom={<PrimaryButton label="See my job" onPress={openJob} />}>
      <View style={{ height: AppSpace.x4 }} />
      <View style={[styles.circle, { backgroundColor: emergency ? colors.emergencySoft : colors.successSoft }]}>
        <Icon size={AppSize.iconLg + AppSpace.x5} color={emergency ? colors.emergency : colors.success} />
      </View>
      <View style={{ height: AppSpace.x6 }} />
      <Text style={[text.titleLarge, styles.center]}>{headline}</Text>
      <Text style={[text.bodyLarge, styles.center, styles.secondary, { marginTop: AppSpace.x2 }]}>{body}</Text>
      {invited > 0 ? (
        <Text style={[text.titleSmall, styles.center, { marginTop: AppSpace.x3 }]}>
          You also invited {invited} plumber{invited === 1 ? '' : 's'} directly.
        </Text>
      ) : null}
      <View style={{ height: AppSpace.x8 }} />
      {emergency ? (
        <Callout
          icon={AppIcons.drop}
          title="While you wait"
          text="Turn off the water at the stopcock, switch off electrics near the leak if it is safe, and move valuables away from the water."
        />
      ) : null}
    </AppPage>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignSelf: 'center',
    width: AppSize.avatarLg + AppSpace.x6,
    height: AppSize.avatarLg + AppSpace.x6,
    borderRadius: AppRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { textAlign: 'center' },
  secondary: { color: colors.textSecondary },
});
