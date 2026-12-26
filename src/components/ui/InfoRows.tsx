import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppIcon, AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import { Pressable } from './Pressable';

/**
 * An icon and a line of text: "1.0 mi away", "Posted 2 hr ago". With
 * `onPress` it reads as a link in brand blue (a phone number to call).
 */
export function InfoRow({ icon: Icon, text: label, onPress }: { icon: AppIcon; text: string; onPress?: () => void }) {
  const link = onPress != null;
  const row = (
    <View style={[styles.row, { alignItems: link ? 'center' : 'flex-start' }]}>
      <Icon size={AppSize.icon} color={link ? colors.primaryInk : colors.textTertiary} style={{ marginTop: link ? 0 : 1 }} />
      <Text style={[link ? text.titleSmall : text.bodyLarge, link ? { color: colors.primaryInk } : null, styles.flexText]}>{label}</Text>
    </View>
  );
  if (!link) return <View style={{ paddingVertical: AppSpace.x1 }}>{row}</View>;
  return (
    <Pressable onPress={onPress} borderRadius={AppRadius.sm} style={{ minHeight: AppSize.tapTarget, justifyContent: 'center' }}>
      {row}
    </Pressable>
  );
}

/** A label above its value: "Type of job" / "Leaks & burst pipes". */
export function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ marginBottom: AppSpace.x4 }} accessible>
      <Text style={[text.bodySmall, { color: colors.textTertiary }]}>{label}</Text>
      <Text style={[text.titleSmall, { marginTop: AppSpace.x1 / 2 }]}>{value}</Text>
    </View>
  );
}

/** A green tick and a line of text, for checks and what's included. */
export function CheckLine({ children }: { children: string }) {
  const Icon = AppIcons.success;
  return (
    <View style={[styles.row, { alignItems: 'flex-start', marginBottom: AppSpace.x3 }]}>
      <Icon size={AppSize.icon} color={colors.success} style={{ marginTop: 1 }} />
      <Text style={[text.bodyLarge, styles.flexText]}>{children}</Text>
    </View>
  );
}

/** An icon in a soft circle beside a title and a line of text. */
export function FeatureRow({ icon: Icon, title, text: body, iconColor }: { icon: AppIcon; title: string; text?: string; iconColor?: string }) {
  return (
    <View style={[styles.row, { alignItems: body ? 'flex-start' : 'center', marginBottom: AppSpace.x4 }]} accessible>
      <View style={styles.featureIcon}>
        <Icon size={AppSize.icon} color={iconColor ?? colors.textPrimary} />
      </View>
      <View style={[styles.flexText, { paddingTop: body ? AppSpace.x1 : 0 }]}>
        <Text style={body ? text.titleSmall : text.bodyLarge}>{title}</Text>
        {body ? <Text style={[text.bodyMedium, { color: colors.textSecondary, marginTop: AppSpace.x1 / 2 }]}>{body}</Text> : null}
      </View>
    </View>
  );
}

/** Title above a group of content, with an optional action on the right. */
export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={[styles.row, { alignItems: 'center' }]} accessibilityRole="header">
      <View style={{ flex: 1 }}>
        <Text style={text.titleMedium}>{title}</Text>
        {subtitle ? <Text style={[text.bodyMedium, { color: colors.textSecondary, marginTop: AppSpace.x1 }]}>{subtitle}</Text> : null}
      </View>
      {actionLabel ? (
        <Pressable onPress={onAction} borderRadius={AppRadius.control} pressedColor={colors.primaryOverlay} style={styles.action}>
          <Text style={[text.labelLarge, { color: colors.primaryInk }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Stands in for a map when there is no location to show yet. */
export function MapPlaceholder({ label, height = 140 }: { label?: string; height?: number }) {
  const Icon = AppIcons.location;
  return (
    <View style={[styles.mapPlaceholder, { height }]}>
      <Icon size={AppSize.iconLg} color={colors.textTertiary} />
      {label ? <Text style={[text.labelMedium, { color: colors.textSecondary, marginTop: AppSpace.x2 }]}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  flexText: { flex: 1, marginLeft: AppSpace.x3 },
  featureIcon: {
    width: AppSize.tapTarget - AppSpace.x2,
    height: AppSize.tapTarget - AppSpace.x2,
    borderRadius: AppRadius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  action: { minHeight: AppSize.tapTarget, paddingHorizontal: AppSpace.x3, justifyContent: 'center' },
  mapPlaceholder: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: AppRadius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
