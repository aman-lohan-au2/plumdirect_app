import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppBar, AppPage, EmptyState, LoadingPage, SectionHeader } from '../../components/ui';
import { usePublicProfile } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { AppIcons, AppSpace, colors } from '../../theme';
import { ProfileDetails, ProfileHeader, ProfileReviews } from './components/ProfileParts';

/** A plumber's full public profile with reviews underneath. */
export default function PlumberProfileScreen({ route }: RootScreenProps<'PlumberProfile'>) {
  const { plumberId } = route.params;
  const { data: profile, isLoading } = usePublicProfile(plumberId);

  if (isLoading) return <LoadingPage />;
  if (!profile) {
    return (
      <AppPage title="Profile">
        <EmptyState icon={AppIcons.user} message="This plumber is no longer on Plumb Direct." />
      </AppPage>
    );
  }
  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <AppBar />
      <ScrollView style={styles.flex} contentContainerStyle={styles.body}>
        <ProfileHeader data={profile} />
        <View style={{ height: AppSpace.x6 }} />
        <ProfileDetails data={profile} />
        <View style={{ height: AppSpace.x8 }} />
        <SectionHeader title="Reviews" />
        <View style={{ height: AppSpace.x4 }} />
        <ProfileReviews plumberId={plumberId} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  body: { paddingHorizontal: AppSpace.page, paddingTop: AppSpace.x1, paddingBottom: AppSpace.x10 },
});
