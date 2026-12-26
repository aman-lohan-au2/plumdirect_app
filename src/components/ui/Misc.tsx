import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppIcon, AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import { fileUrl } from '../../utils/fileUrl';
import { SecondaryButton } from './Buttons';
import { Pressable } from './Pressable';

export type PillTone = 'neutral' | 'accent' | 'success' | 'warning' | 'emergency' | 'negative';

/** A small status label: icon plus text, so status never relies on colour alone. */
export function StatusPill({ label, tone = 'neutral', icon: Icon }: { label: string; tone?: PillTone; icon?: AppIcon }) {
  const [bg, fg] = {
    neutral: [colors.surfacePressed, colors.textSecondary],
    accent: [colors.primarySoft, colors.onPrimarySoft],
    success: [colors.successSoft, colors.onSuccessSoft],
    warning: [colors.warningSoft, colors.onWarningSoft],
    emergency: [colors.emergency, colors.onEmergency],
    negative: [colors.emergencySoft, colors.onEmergencySoft],
  }[tone];
  return (
    <View style={[styles.pill, { backgroundColor: bg, paddingLeft: Icon ? AppSpace.x2 : AppSpace.x3 }]}>
      {Icon ? <Icon size={AppSize.iconXs} color={fg} style={{ marginRight: AppSpace.x1 }} /> : null}
      <Text numberOfLines={2} style={[text.labelMedium, { color: fg, flexShrink: 1 }]}>
        {label}
      </Text>
    </View>
  );
}

export type BadgeTone = 'neutral' | 'green' | 'yellow' | 'peach' | 'sand' | 'negative';

/** Soft pastel circle plus dark glyph, the icon style used on list rows. */
export function IconBadge({ icon: Icon, tone = 'neutral', size = 40 }: { icon: AppIcon; tone?: BadgeTone; size?: number }) {
  const [bg, fg, edge] = {
    neutral: [colors.canvas, colors.textPrimary, colors.surfaceEdge],
    green: [colors.primarySoft, colors.primaryInk, '#C3E3A4'],
    yellow: ['#FBEBA4', '#5C4400', '#E9CF6E'],
    peach: ['#FAD6BF', '#7A3412', '#EDB592'],
    sand: ['#E9E4D2', '#4A463A', '#D3CBB2'],
    negative: [colors.emergencySoft, colors.onEmergencySoft, colors.emergencySoftEdge],
  }[tone];
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, borderWidth: 1, borderColor: edge, alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={Math.round(size * 0.5)} color={fg} />
    </View>
  );
}

export type CalloutTone = 'neutral' | 'success' | 'warning' | 'emergency';

/**
 * A tinted box for guidance or account status. Neutral grey by default;
 * colour only when the message is a status (done, waiting, problem).
 */
export function Callout({
  text: body,
  title,
  icon: Icon = AppIcons.info,
  tone = 'neutral',
  actionLabel,
  onAction,
}: {
  text: string;
  title?: string;
  icon?: AppIcon;
  tone?: CalloutTone;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const [bg, iconColor, actionColor] = {
    neutral: [colors.surfaceMuted, colors.textSecondary, colors.primaryInk],
    success: [colors.successSoft, colors.success, colors.onSuccessSoft],
    warning: [colors.warningSoft, colors.warning, colors.onWarningSoft],
    emergency: [colors.emergencySoft, colors.emergency, colors.onEmergencySoft],
  }[tone];
  const Chevron = AppIcons.chevronRight;
  return (
    <View style={[styles.callout, { backgroundColor: bg }]}>
      <Icon size={AppSize.icon} color={iconColor} style={{ marginTop: 1 }} />
      <View style={{ flex: 1, marginLeft: AppSpace.x3 }}>
        {title ? <Text style={[text.titleSmall, { marginBottom: AppSpace.x1 }]}>{title}</Text> : null}
        <Text style={[text.bodyMedium, { color: colors.textSecondary }]}>{body}</Text>
        {actionLabel ? (
          <Pressable onPress={onAction} borderRadius={AppRadius.sm} style={styles.calloutAction} accessibilityRole="button">
            <Text style={[text.labelLarge, { color: actionColor }]}>{actionLabel}</Text>
            <Chevron size={AppSize.iconSm} color={actionColor} style={{ marginLeft: AppSpace.x1 }} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

/** Nothing to show yet: one friendly line and, where it helps, one action. */
export function EmptyState({ icon: Icon, message, actionLabel, onAction }: { icon: AppIcon; message: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon size={AppSize.iconLg} color={colors.textSecondary} />
      </View>
      <Text style={[text.bodyLarge, styles.emptyText]}>{message}</Text>
      {actionLabel ? (
        <View style={{ marginTop: AppSpace.x4 }}>
          <SecondaryButton label={actionLabel} onPress={onAction} expand={false} />
        </View>
      ) : null}
    </View>
  );
}

/** Initials from a name: "Dave Mitchell" gives "DM". */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** A round photo, or initials on neutral grey when there is no photo. */
export function AppAvatar({ name, photoUrl = '', size = AppSize.avatar, icon: Icon }: { name: string; photoUrl?: string | null; size?: number; icon?: AppIcon }) {
  const uri = fileUrl(photoUrl);
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.surfacePressed, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size }} />
      ) : Icon ? (
        <Icon size={size * 0.42} color={colors.textSecondary} />
      ) : (
        <Text style={[text.titleMedium, { color: colors.textSecondary, fontSize: size * 0.36, lineHeight: size * 0.5 }]}>{initialsOf(name)}</Text>
      )}
    </View>
  );
}

/** A lime circle with one serif letter, for someone with no photo. */
export function LetterAvatar({ letter, size = 48 }: { letter: string; size?: number }) {
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary, borderWidth: 1, borderColor: colors.primaryEdge, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={[text.headlineSmall, { color: colors.onPrimary, fontSize: size * 0.46, lineHeight: size * 0.62 }]}>
        {letter.trim().charAt(0).toUpperCase() || '?'}
      </Text>
    </View>
  );
}

/**
 * The Plumb Direct mark: a drop in a circle, the same as the app icon. It is
 * the logo, so it keeps its filled drop rather than an outline icon.
 */
export function BrandMark({ size = 104, onBrand = true }: { size?: number; onBrand?: boolean }) {
  const drop = size * 0.58;
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: onBrand ? colors.onPrimaryRing : colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Svg width={drop} height={drop} viewBox="0 0 24 24">
        <Path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill={colors.onPrimary} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: AppSize.pill,
    paddingRight: AppSpace.x3,
    borderRadius: AppRadius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  callout: { flexDirection: 'row', padding: AppSpace.card, borderRadius: AppRadius.card },
  calloutAction: { minHeight: AppSize.tapTarget, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  empty: { paddingVertical: AppSpace.x10, paddingHorizontal: AppSpace.x6, alignItems: 'center' },
  emptyIcon: {
    width: AppSize.avatarLg,
    height: AppSize.avatarLg,
    borderRadius: AppRadius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { color: colors.textSecondary, textAlign: 'center', marginTop: AppSpace.x4 },
});
