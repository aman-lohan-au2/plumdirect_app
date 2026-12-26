import React, { useEffect, useRef, useState } from 'react';
import { Pressable as RNPressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark, FadeInUp, Float, IconBadge, Pressable, Pulse, showAppToast } from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { verifyPhone } from '../../navigation/phoneVerify';
import type { RootNavigation, RootScreenProps, RootStackParamList } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { authService } from '../../services/authService';
import { pushService } from '../../services/pushService';
import { AppIcons, AppRadius, AppSize, AppSpace, cardDepth, colors, floatingShadow, text } from '../../theme';
import type { AccountType } from '../../types/models';

const HOME: Record<Exclude<AccountType, null>, keyof RootStackParamList> = {
  customer: 'CustomerTabs',
  plumber: 'PlumberTabs',
  admin: 'AdminDashboard',
};

/**
 * The first screen. Signed-in users go straight to their app, decided by
 * the account type the server stored on their account. Everyone else sees
 * the welcome screen.
 */
export default function RoleGateScreen({ navigation }: RootScreenProps<'RoleGate'>) {
  const { accountType, isAuthLoading, refreshUser } = useAuth();
  const rootNav = useNavigation<RootNavigation>();
  const focused = useIsFocused();
  // While the admin flow runs, don't route a customer account to its app.
  const [adminFlow, setAdminFlow] = useState(false);
  const asked = useRef(false);

  // Ask for notification permission the first time the app opens.
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    pushService.askPermission();
  }, []);

  useEffect(() => {
    if (isAuthLoading || !focused || adminFlow || !accountType) return;
    // Wait a tick: a reset sent while the stack is still mounting is lost.
    const t = setTimeout(() => navigation.reset({ index: 0, routes: [{ name: HOME[accountType] }] }), 0);
    return () => clearTimeout(t);
  }, [isAuthLoading, focused, adminFlow, accountType, navigation]);

  const signIn = async () => {
    const ok = await verifyPhone(rootNav, {
      title: 'Sign in',
      intro: 'Enter the mobile number you registered with.',
    });
    if (!ok) return;
    const user = await refreshUser();
    if (!user?.accountType) {
      showAppToast('No account yet for this number. Post a job or register as a plumber to get started.');
    }
    // Otherwise the effect above routes to the right app.
  };

  const adminSignIn = async () => {
    setAdminFlow(true);
    try {
      const ok = await verifyPhone(rootNav, { title: 'Admin sign in' });
      if (!ok) return;
      await authService.makeMeAdmin();
      await refreshUser();
      navigation.reset({ index: 0, routes: [{ name: 'AdminDashboard' }] });
    } catch (e) {
      showAppToast(friendlyError(e));
    } finally {
      setAdminFlow(false);
    }
  };

  // While we check who is signed in: the brand screen with the mark, no spinner.
  const checking = isAuthLoading || accountType != null;

  if (checking) {
    return (
      <View style={styles.page}>
        {focused ? <StatusBar barStyle="dark-content" backgroundColor={colors.canvas} /> : null}
        <View style={styles.center}>
          <Pulse>
            <BrandMark onBrand={false} />
          </Pulse>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      {focused ? <StatusBar barStyle="dark-content" backgroundColor={colors.canvas} /> : null}
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Top bar: logo and name on the left, Sign in on the right. */}
          <FadeInUp distance={8} duration={350}>
            <View style={styles.topBar}>
              {/* Long-press the logo for admin sign-in. */}
              <RNPressable onLongPress={adminSignIn} accessibilityLabel="Plumb Direct logo" style={styles.brandRow}>
                <BrandMark size={40} onBrand={false} />
                <Text style={[text.titleMedium, styles.wordmark]}>Plumb Direct</Text>
              </RNPressable>
              <Pressable
                onPress={signIn}
                color={colors.surfaceMuted}
                pressedColor={colors.surfacePressed}
                borderRadius={AppRadius.pill}
                style={styles.signInPill}
                accessibilityRole="button"
                accessibilityLabel="Already have an account? Sign in">
                <Text style={[text.labelMedium, { color: colors.textPrimary }]}>Sign in</Text>
              </Pressable>
            </View>
          </FadeInUp>

          {/* Headline over a few soft icon circles that drift gently. */}
          <View style={styles.hero}>
            <Float style={[styles.orb, { left: '4%', top: 6 }]} delay={150} amplitude={5} period={3400}>
              <IconBadge icon={AppIcons.category} tone="yellow" size={56} />
            </Float>
            <Float style={[styles.orb, { left: '30%', top: 40 }]} delay={280} amplitude={7} period={3900}>
              <IconBadge icon={AppIcons.catLeaks} tone="peach" size={44} />
            </Float>
            <Float style={[styles.orb, { left: '55%', top: 0 }]} delay={410} amplitude={6} period={3100}>
              <IconBadge icon={AppIcons.gasSafe} tone="green" size={52} />
            </Float>
            <Float style={[styles.orb, { left: '80%', top: 46 }]} delay={540} amplitude={5} period={3600}>
              <IconBadge icon={AppIcons.time} tone="sand" size={40} />
            </Float>
          </View>

          <FadeInUp delay={200}>
            <Text style={[text.headlineMedium, styles.headline]} accessibilityRole="header">
              A verified local plumber, fast.
            </Text>
            <Text style={[text.bodyLarge, styles.sub]}>
              Tell us what needs fixing. Plumbers nearby get in touch. You choose who to hire.
            </Text>
          </FadeInUp>

          {/* Main action card. */}
          <FadeInUp delay={350} style={styles.cardGap}>
            <View style={styles.card}>
              <View style={styles.cardHead}>
                <IconBadge icon={AppIcons.post} tone="green" size={AppSize.badge} />
                <View style={styles.flex}>
                  <Text style={text.titleMedium}>Need a plumber?</Text>
                  <Text style={[text.bodyMedium, styles.muted]}>It only takes a couple of minutes.</Text>
                </View>
              </View>
              <GlowButton
                label="Post a job"
                onPress={() => navigation.reset({ index: 0, routes: [{ name: 'CustomerTabs' }] })}
              />
            </View>
          </FadeInUp>

          <FadeInUp delay={450} style={styles.cardGapSmall}>
            <Pressable
              onPress={() => navigation.navigate('PlumberSignup')}
              color={colors.surfaceMuted}
              pressedColor={colors.surfacePressed}
              borderRadius={AppRadius.card}
              style={styles.rowCard}
              accessibilityRole="button"
              accessibilityLabel="I'm a plumber">
              <IconBadge icon={AppIcons.category} tone="yellow" size={AppSize.badge} />
              <View style={styles.flex}>
                <Text style={text.titleMedium}>I'm a plumber</Text>
                <Text style={[text.bodyMedium, styles.muted]}>Register to see jobs near you.</Text>
              </View>
              <AppIcons.chevronRight size={AppSize.icon} color={colors.textTertiary} />
            </Pressable>
          </FadeInUp>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

/** The main call to action: a lime pill with a soft green glow, like a hero button. */
function GlowButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <View style={styles.glow}>
      <Pressable
        onPress={onPress}
        color={colors.primary}
        pressedColor={colors.primaryPressed}
        borderRadius={AppRadius.pill}
        style={styles.glowButton}
        accessibilityRole="button"
        accessibilityLabel={label}>
        <Text style={[text.labelLarge, { color: colors.onPrimary }]}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingHorizontal: AppSpace.page, paddingTop: AppSpace.x2, paddingBottom: AppSpace.x8 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: AppSize.tapTarget },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: AppSpace.x3 },
  wordmark: { color: colors.textPrimary },
  signInPill: { minHeight: 40, paddingHorizontal: AppSpace.x5, alignItems: 'center', justifyContent: 'center' },
  hero: { height: 110, marginTop: AppSpace.x4 },
  orb: { position: 'absolute' },
  headline: { marginTop: AppSpace.x2 },
  sub: { color: colors.textSecondary, marginTop: AppSpace.x2 },
  cardGap: { marginTop: AppSpace.x6 },
  cardGapSmall: { marginTop: AppSpace.x3 },
  card: { backgroundColor: colors.surfaceMuted, borderRadius: AppRadius.card, ...cardDepth, padding: AppSpace.x4, gap: AppSpace.x4, ...floatingShadow },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: AppSpace.x3 },
  muted: { color: colors.textTertiary },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: AppSpace.x3, padding: AppSpace.x4 },
  glow: {
    borderRadius: AppRadius.pill,
    backgroundColor: colors.primary,
    shadowColor: colors.primaryInk,
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  glowButton: { minHeight: AppSize.button, alignItems: 'center', justifyContent: 'center' },
});
