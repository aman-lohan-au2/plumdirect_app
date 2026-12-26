import React from 'react';
import { Pressable as RNPressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { ScoreBadge } from '../../components/shared/Scores';
import {
  AppAvatar,
  AppTile,
  EmptyState,
  PageSkeleton,
  PageTitle,
  SecondaryButton,
  showAppConfirm,
  showAppToast,
  StatusPill,
  TabPage,
  TileGroup,
} from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { useFeed, usePlumberMe } from '../../hooks/queries';
import { resetTo } from '../../navigation/navigationRef';
import type { RootNavigation } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { uploadsService } from '../../services/sharedServices';
import { AppIcons, AppRadius, AppSize, AppSpace, cardDepth, colors, text } from '../../theme';
import { canReceiveJobs, plumberName } from '../../utils/jobs';
import { pickPhotos, savedJobsOf, useSaveMe } from './components/plumberData';

/** The plumber's Account tab: profile card, then grouped settings. */
export default function PlumberAccountTab() {
  const navigation = useNavigation<RootNavigation>();
  const { signOut } = useAuth();
  const me = usePlumberMe();
  const { data: feed } = useFeed();
  const saveMe = useSaveMe();

  if (!me.data) {
    return (
      <TabPage>
        <PageTitle title="Account" />
        {me.isError ? (
          <EmptyState icon={AppIcons.offline} message={friendlyError(me.error)} actionLabel="Try again" onAction={() => me.refetch()} />
        ) : (
          <PageSkeleton />
        )}
      </TabPage>
    );
  }

  const p = me.data;
  const name = plumberName(p);
  const savedCount = savedJobsOf(feed, p).length;
  const idBadge =
    p.verification === 'approved' ? undefined : p.verification === 'rejected' ? (
      <StatusPill label="Action needed" tone="warning" />
    ) : (
      <StatusPill label="Being checked" tone="warning" />
    );

  const changePhoto = async () => {
    try {
      const [file] = await pickPhotos({ maxWidth: 800, quality: 0.9 });
      if (!file) return;
      const url = await uploadsService.profileImage(file, true);
      await saveMe({ photoUrl: url }, 'Profile photo updated');
    } catch (e) {
      showAppToast(friendlyError(e));
    }
  };

  const confirmSignOut = async () => {
    const ok = await showAppConfirm({ title: 'Sign out?', message: "You'll stop getting job alerts on this phone.", yes: 'Sign out', danger: true });
    if (!ok) return;
    await signOut();
    resetTo('RoleGate');
  };

  const Camera = AppIcons.camera;
  return (
    <TabPage refreshing={me.isRefetching} onRefresh={me.refetch}>
      <PageTitle title="Account" />
      <View style={styles.card}>
        <View style={styles.row}>
          <RNPressable onPress={changePhoto} accessibilityRole="button" accessibilityLabel="Change profile photo">
            <AppAvatar name={name} photoUrl={p.photoUrl} size={AppSize.avatarLg} icon={p.photoUrl ? undefined : AppIcons.business} />
            <View style={styles.cameraBadge}>
              <Camera size={AppSize.iconXs - 2} color={colors.onPrimary} />
            </View>
          </RNPressable>
          <View style={styles.who}>
            <Text style={text.titleMedium}>{name}</Text>
            <View style={{ height: AppSpace.x2 }} />
            <ScoreBadge score={p.rating} count={p.reviewCount} />
          </View>
        </View>
        <View style={{ height: AppSpace.x4 }} />
        <SecondaryButton
          label="See your public profile"
          onCard
          icon={AppIcons.view}
          onPress={() => navigation.navigate('PlumberProfile', { plumberId: p.id })}
        />
      </View>
      <View style={{ height: AppSpace.x6 }} />
      <TileGroup title="Your business">
        <AppTile icon={AppIcons.bio} label="Business bio" onPress={() => navigation.navigate('BusinessBio')} />
        <AppTile
          icon={AppIcons.reviews}
          label="Reviews"
          badge={p.reviewCount === 0 ? undefined : <StatusPill label={String(p.reviewCount)} />}
          onPress={() => navigation.navigate('Reviews')}
        />
        <AppTile icon={AppIcons.gallery} label="Work gallery" onPress={() => navigation.navigate('Gallery')} />
        <AppTile icon={AppIcons.services} label="Services" onPress={() => navigation.navigate('Services')} />
      </TileGroup>
      <TileGroup title="Account">
        <AppTile icon={AppIcons.user} label="Contact info" onPress={() => navigation.navigate('ContactInfo')} />
        <AppTile icon={AppIcons.idCard} label="ID and certificates" badge={idBadge} onPress={() => navigation.navigate('Documents')} />
        <AppTile
          icon={AppIcons.membership}
          label="Membership"
          badge={p.subscription === 'trialing' && canReceiveJobs(p) ? <StatusPill label="Free month" tone="success" /> : undefined}
          onPress={() => navigation.navigate('Membership')}
        />
        <AppTile
          icon={AppIcons.saved}
          label="Saved jobs"
          badge={savedCount === 0 ? undefined : <StatusPill label={String(savedCount)} />}
          onPress={() => navigation.navigate('SavedJobs')}
        />
      </TileGroup>
      <TileGroup title="Job preferences">
        <AppTile icon={AppIcons.map} label="Coverage area" onPress={() => navigation.navigate('CoverageArea')} />
        <AppTile icon={AppIcons.hours} label="Working hours" onPress={() => navigation.navigate('Hours')} />
        <AppTile icon={AppIcons.alerts} label="Alerts" onPress={() => navigation.navigate('Alerts')} />
      </TileGroup>
      <TileGroup title="Help">
        <AppTile icon={AppIcons.help} label="Help centre" onPress={() => navigation.navigate('HelpCentre', { audience: 'plumber' })} />
        <AppTile icon={AppIcons.support} label="Contact us" onPress={() => navigation.navigate('ContactUs', { audience: 'plumber' })} />
        <AppTile icon={AppIcons.feedback} label="Send feedback" onPress={() => navigation.navigate('Feedback')} />
      </TileGroup>
      <TileGroup title="Legal">
        <AppTile icon={AppIcons.legal} label="Terms of use" onPress={() => navigation.navigate('Legal', { doc: 'plumberTerms' })} />
        <AppTile icon={AppIcons.privacy} label="Privacy notice" onPress={() => navigation.navigate('Legal', { doc: 'plumberPrivacy' })} />
      </TileGroup>
      <TileGroup>
        <AppTile icon={AppIcons.signOut} tone="negative" label="Sign out" chevron={false} onPress={confirmSignOut} />
      </TileGroup>
      <Text style={[text.bodySmall, styles.version]}>Plumb Direct 0.2.0</Text>
    </TabPage>
  );
}

const styles = StyleSheet.create({
  card: { padding: AppSpace.card, backgroundColor: colors.surfaceMuted, borderRadius: AppRadius.card, ...cardDepth },
  row: { flexDirection: 'row', alignItems: 'center' },
  who: { flex: 1, marginLeft: AppSpace.x4 },
  cameraBadge: {
    position: 'absolute',
    right: -AppSpace.x1 / 2,
    bottom: -AppSpace.x1 / 2,
    padding: AppSpace.x1 + 1,
    borderRadius: AppRadius.pill,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surfaceMuted,
  },
  version: { color: colors.textTertiary, textAlign: 'center' },
});
