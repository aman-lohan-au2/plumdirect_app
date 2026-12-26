import React, { useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Modal, Pressable as RNPressable, StyleSheet, Text, View } from 'react-native';

import { LetterAvatar, Pressable, showAppConfirm } from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { resetTo } from '../../navigation/navigationRef';
import { AppIcons, AppRadius, AppSpace, colors, floatingShadow, text } from '../../theme';

const MENU_WIDTH = 200;

/**
 * A small letter avatar for the top right of a dashboard. Tap it and a card
 * drops down with just two actions: View profile and Sign out.
 * Used by the admin, plumber and customer apps.
 */
export function AccountMenu({
  name,
  signOutHint,
  onProfile,
}: {
  /** Its first letter is the avatar. */
  name: string;
  signOutHint: string;
  onProfile: () => void;
}) {
  const { signOut } = useAuth();
  const anchor = useRef<View>(null);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const fade = useRef(new Animated.Value(0)).current;

  const open = () => {
    anchor.current?.measureInWindow((x, y, w, h) => {
      // Right-align the card with the avatar, just below it.
      const screenW = Dimensions.get('window').width;
      setPos({ top: y + h + AppSpace.x2, right: Math.max(AppSpace.x4, screenW - (x + w)) });
      fade.setValue(0);
      Animated.timing(fade, { toValue: 1, duration: 180, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    });
  };
  const close = () => setPos(null);

  const viewProfile = () => {
    close();
    onProfile();
  };

  const confirmSignOut = async () => {
    close();
    const ok = await showAppConfirm({
      title: 'Sign out?',
      message: signOutHint,
      yes: 'Sign out',
      danger: true,
    });
    if (!ok) return;
    await signOut();
    resetTo('RoleGate');
  };

  const Person = AppIcons.user;
  const SignOut = AppIcons.signOut;

  return (
    <>
      <RNPressable
        ref={anchor}
        onPress={open}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Account menu"
        accessibilityHint="Shows your profile and sign out">
        <LetterAvatar letter={name} size={44} />
      </RNPressable>

      <Modal visible={pos != null} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
        <RNPressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close menu" />
        {pos ? (
          <Animated.View
            style={[
              styles.menu,
              floatingShadow,
              {
                top: pos.top,
                right: pos.right,
                opacity: fade,
                transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }, { scale: fade.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }],
              },
            ]}>
            <MenuRow label="View profile" onPress={viewProfile} icon={<Person size={18} color={colors.textSecondary} />} />
            <MenuRow label="Sign out" onPress={confirmSignOut} danger icon={<SignOut size={18} color={colors.onEmergencySoft} />} />
          </Animated.View>
        ) : null}
      </Modal>
    </>
  );
}

function MenuRow({ label, icon, onPress, danger = false }: { label: string; icon: React.ReactNode; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      borderRadius={AppRadius.control}
      style={styles.menuRow}
      accessibilityRole="button"
      accessibilityLabel={label}>
      {icon}
      <Text style={[text.labelLarge, { color: danger ? colors.onEmergencySoft : colors.textPrimary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  menu: {
    position: 'absolute',
    width: MENU_WIDTH,
    padding: AppSpace.x3,
    backgroundColor: colors.surfaceMuted,
    borderRadius: AppRadius.card,
  },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: AppSpace.x3, minHeight: 44, paddingHorizontal: AppSpace.x3 },
});
