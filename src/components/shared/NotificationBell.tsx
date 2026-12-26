import React from 'react';
import { Pressable as RNPressable, StyleSheet, Text, View } from 'react-native';

import { useUnreadCount } from '../../hooks/queries';
import { AppIcons, AppRadius, chipDepth, colors, text } from '../../theme';

/** A round bell button. The badge counts unread notifications. */
export function NotificationBell({ onPress }: { onPress: () => void }) {
  const unread = useUnreadCount();
  const Bell = AppIcons.updates;
  return (
    <RNPressable
      onPress={onPress}
      hitSlop={8}
      style={styles.btn}
      accessibilityRole="button"
      accessibilityLabel={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}>
      <Bell size={22} color={colors.textPrimary} />
      {unread > 0 ? (
        <View style={styles.badge}>
          <Text style={[text.labelSmall, styles.badgeText]}>{unread > 9 ? '9+' : unread}</Text>
        </View>
      ) : null}
    </RNPressable>
  );
}

const styles = StyleSheet.create({
  btn: { width: 44, height: 44, borderRadius: AppRadius.pill, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center', ...chipDepth },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.emergency,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.onEmergency, fontSize: 11, lineHeight: 14 },
});
