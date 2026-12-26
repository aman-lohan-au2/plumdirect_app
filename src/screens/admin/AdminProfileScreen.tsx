import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppPage, DetailLine, FadeInUp, LetterAvatar, PrimaryButton, showAppConfirm, StatusPill } from '../../components/ui';
import { NegativeButton } from '../../components/ui/Buttons';
import { useAuth } from '../../contexts/AuthContext';
import { resetTo } from '../../navigation/navigationRef';
import { AppIcons, AppRadius, AppSpace, cardDepth, colors, text } from '../../theme';
import { prettyPhone } from '../../utils/format';
import { ADMIN_NAME } from './components/AdminMenu';

/** The signed-in admin in detail, with sign out. Opens from the dashboard's top card. */
export default function AdminProfileScreen() {
  const { currentUser, signOut } = useAuth();
  const phone = currentUser?.phone ? prettyPhone(currentUser.phone) : 'Not available';

  const confirmSignOut = async () => {
    const ok = await showAppConfirm({
      title: 'Sign out?',
      message: 'You can sign back in with your admin number.',
      yes: 'Sign out',
      danger: true,
    });
    if (!ok) return;
    await signOut();
    resetTo('RoleGate');
  };

  return (
    <AppPage
      title="Profile"
      bottom={<NegativeButton label="Sign out" icon={AppIcons.signOut} onPress={confirmSignOut} />}>
      <FadeInUp>
        <View style={styles.hero}>
          <LetterAvatar letter={ADMIN_NAME} size={88} />
          <Text style={[text.headlineSmall, styles.name]}>Plumb Direct admin</Text>
          <View style={styles.pillRow}>
            <StatusPill label="Admin" tone="success" icon={AppIcons.verified} />
          </View>
        </View>
      </FadeInUp>

      <FadeInUp delay={120}>
        <View style={styles.card}>
          <DetailLine label="Mobile number" value={phone} />
          <DetailLine label="Role" value="Administrator" />
          <DetailLine label="Account ID" value={currentUser?.id ?? 'Not available'} />
          <DetailLine label="Session" value="Signed in on this phone. Signing in on another phone signs this one out." />
        </View>
      </FadeInUp>

      <FadeInUp delay={220}>
        <Text style={[text.sectionLabel, styles.label]}>What you can do</Text>
        <View style={styles.card}>
          <DetailLine label="Plumbers" value="Check ID photos, approve or reject, and mark Gas Safe numbers as checked." />
          <DetailLine label="Jobs" value="Watch live jobs and see how many plumbers were alerted and replied." />
          <DetailLine label="Disputes" value="Keep or remove reviews that plumbers have disputed." />
        </View>
      </FadeInUp>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: AppSpace.x3, paddingVertical: AppSpace.x4 },
  name: { textAlign: 'center' },
  pillRow: { flexDirection: 'row', justifyContent: 'center' },
  label: { marginTop: AppSpace.x6, marginBottom: AppSpace.x2, marginLeft: AppSpace.x1 },
  card: { marginTop: AppSpace.x2, padding: AppSpace.card, paddingBottom: AppSpace.x1, backgroundColor: colors.surfaceMuted, borderRadius: AppRadius.card, ...cardDepth },
});
