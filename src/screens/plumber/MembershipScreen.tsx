import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { AppPage, Callout, CheckLine } from '../../components/ui';
import type { RootScreenProps } from '../../navigation/types';
import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import { shortDate } from '../../utils/format';
import { canReceiveJobs, trialDaysLeft } from '../../utils/jobs';
import { WithMe } from './components/WithMe';

/** Free month, then £89 a month. Payment isn't wired up yet. */
export default function MembershipScreen({ navigation }: RootScreenProps<'Membership'>) {
  // Apple doesn't allow prices or links to pay outside the App Store inside
  // an iOS app, so iOS only shows the status.
  const showPrice = Platform.OS !== 'ios';
  return (
    <WithMe title="Membership">
      {(me) => {
        const trialing = me.subscription === 'trialing';
        const ends = me.trialEndsAt;
        const active = canReceiveJobs(me);
        const Icon = active ? AppIcons.success : AppIcons.pending;
        return (
          <AppPage title="Membership">
            <View style={[styles.status, { backgroundColor: active ? colors.successSoft : colors.warningSoft }]}>
              <Icon size={AppSize.iconLg} color={active ? colors.success : colors.warning} />
              <View style={styles.statusText}>
                <Text style={text.titleLarge}>{trialing ? (active ? 'Free month' : 'Free month ended') : active ? 'Active' : 'Paused'}</Text>
                {trialing && ends ? (
                  <Text style={[text.bodyLarge, styles.sub]}>
                    {active ? `${trialDaysLeft(me)} days left. Ends ${shortDate(ends)}.` : `Ended ${shortDate(ends)}.`}
                  </Text>
                ) : null}
              </View>
            </View>
            <View style={{ height: AppSpace.x6 }} />
            <CheckLine>Every job near you that matches your trades</CheckLine>
            <CheckLine>No lead fees or per-contact charges</CheckLine>
            <CheckLine>Unlimited replies to customers</CheckLine>
            {showPrice ? <CheckLine>£89 a month after your free month. Cancel any time.</CheckLine> : null}
            <View style={{ height: AppSpace.x4 }} />
            <Callout
              icon={AppIcons.support}
              text="To change or cancel your membership, contact us and we will sort it the same day."
              actionLabel="Contact us"
              onAction={() => navigation.navigate('ContactUs', { audience: 'plumber' })}
            />
          </AppPage>
        );
      }}
    </WithMe>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', alignItems: 'flex-start', padding: AppSpace.card, borderRadius: AppRadius.card },
  statusText: { flex: 1, marginLeft: AppSpace.x3 },
  sub: { color: colors.textSecondary, marginTop: AppSpace.x1 },
});
