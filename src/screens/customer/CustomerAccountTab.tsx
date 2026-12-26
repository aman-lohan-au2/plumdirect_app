import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import {
  AppAvatar,
  AppTile,
  ButtonPair,
  PageTitle,
  PrimaryButton,
  SecondaryButton,
  showAppConfirm,
  Skeleton,
  SkeletonBox,
  StatusPill,
  TileGroup,
} from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { useCustomerMe } from '../../hooks/queries';
import { goToCustomerTab, resetTo } from '../../navigation/navigationRef';
import type { RootNavigation } from '../../navigation/types';
import { AppIcons, AppRadius, AppSize, AppSpace, cardDepth, colors, text } from '../../theme';
import { prettyPhone } from '../../utils/format';
import { useCustomerSignIn } from './components/customerSession';
import { TabScroll } from './components/TabScroll';

export default function CustomerAccountTab() {
  const navigation = useNavigation<RootNavigation>();
  const { accountType, signOut } = useAuth();
  const signIn = useCustomerSignIn();
  const { data: me, isLoading } = useCustomerMe();
  const signedIn = accountType === 'customer';
  const hasProfile = !!me?.name;

  const leave = async () => {
    await signOut();
    resetTo('RoleGate');
  };

  return (
    <TabScroll>
      <PageTitle title="Account" />
      <View style={styles.card}>
        {signedIn && isLoading && !me ? (
          <Skeleton>
            <View style={styles.row}>
              <SkeletonBox width={AppSize.avatarLg} height={AppSize.avatarLg} radius={AppRadius.pill} />
              <View style={styles.profileText}>
                <SkeletonBox width={160} height={18} />
                <View style={{ height: AppSpace.x2 }} />
                <SkeletonBox width={120} height={14} />
              </View>
            </View>
          </Skeleton>
        ) : signedIn && me && hasProfile ? (
          <View style={styles.row}>
            <AppAvatar name={me.name} size={AppSize.avatarLg} />
            <View style={styles.profileText}>
              <Text style={text.titleMedium}>{me.name}</Text>
              <Text style={[text.bodyMedium, styles.secondary, { marginTop: AppSpace.x1 / 2 }]}>{prettyPhone(me.phone)}</Text>
            </View>
          </View>
        ) : (
          <View>
            <Text style={text.titleMedium}>Welcome to Plumb Direct</Text>
            <Text style={[text.bodyMedium, styles.secondary, { marginTop: AppSpace.x1 }]}>
              Post your first job and your account is set up as you go. Already posted? Sign in.
            </Text>
            <View style={{ height: AppSpace.x4 }} />
            <ButtonPair
              secondary={<SecondaryButton label="Sign in" onCard onPress={() => signIn()} />}
              primary={<PrimaryButton label="Post a job" onPress={() => goToCustomerTab('PostTab')} />}
            />
          </View>
        )}
      </View>
      <View style={{ height: AppSpace.x6 }} />
      {signedIn ? (
        <TileGroup title="Your details">
          <AppTile icon={AppIcons.user} label="Contact info" onPress={() => navigation.navigate('CustomerContact')} />
          <AppTile
            icon={AppIcons.addresses}
            label="My addresses"
            badge={me && me.addresses.length > 0 ? <StatusPill label={`${me.addresses.length}`} /> : undefined}
            onPress={() => navigation.navigate('Addresses')}
          />
        </TileGroup>
      ) : null}
      <TileGroup title="Plumbing advice">
        <AppTile icon={AppIcons.tips} label="Home plumbing tips" onPress={() => navigation.navigate('Tips')} />
      </TileGroup>
      <TileGroup title="Help">
        <AppTile icon={AppIcons.help} label="Help centre" onPress={() => navigation.navigate('HelpCentre', { audience: 'customer' })} />
        {signedIn ? (
          <AppTile icon={AppIcons.support} label="Contact us" onPress={() => navigation.navigate('ContactUs', { audience: 'customer' })} />
        ) : null}
        {signedIn ? <AppTile icon={AppIcons.feedback} label="Send feedback" onPress={() => navigation.navigate('Feedback')} /> : null}
      </TileGroup>
      <TileGroup title="Legal">
        <AppTile icon={AppIcons.legal} label="Terms of use" onPress={() => navigation.navigate('Legal', { doc: 'customerTerms' })} />
        <AppTile icon={AppIcons.privacy} label="Privacy notice" onPress={() => navigation.navigate('Legal', { doc: 'customerPrivacy' })} />
      </TileGroup>
      <TileGroup>
        {signedIn ? (
          <AppTile
            icon={AppIcons.signOut}
            tone="negative"
            label="Sign out"
            chevron={false}
            onPress={async () => {
              const ok = await showAppConfirm({
                title: 'Sign out?',
                message: "You'll stop getting notifications about your jobs on this phone.",
                yes: 'Sign out',
                danger: true,
              });
              if (ok) await leave();
            }}
          />
        ) : (
          <AppTile icon={AppIcons.backAndroid} label="Back to the welcome screen" chevron={false} onPress={leave} />
        )}
      </TileGroup>
      <Text style={[text.bodySmall, styles.version]}>Plumb Direct 0.2.0</Text>
    </TabScroll>
  );
}

const styles = StyleSheet.create({
  card: { padding: AppSpace.card, backgroundColor: colors.surfaceMuted, borderRadius: AppRadius.card, ...cardDepth },
  row: { flexDirection: 'row', alignItems: 'center' },
  profileText: { flex: 1, marginLeft: AppSpace.x4 },
  secondary: { color: colors.textSecondary },
  version: { color: colors.textTertiary, textAlign: 'center' },
});
