import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { AppIcon, AppIcons, AppRadius, AppSize, AppSpace, cardDepth, colors, text } from '../../theme';
import { CheckBox } from './Choices';
import { BadgeTone, IconBadge } from './Misc';
import { Pressable } from './Pressable';

/**
 * Rows that belong together on one grey card, with an optional small title
 * above (Account sections, settings, lists of options).
 */
export function TileGroup({ title, children, dividerIndent = AppSpace.x4 + AppSize.badge + AppSpace.x3 }: { title?: string; children: React.ReactNode; dividerIndent?: number }) {
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={{ marginBottom: AppSpace.x6 }}>
      {title ? (
        <Text style={[text.sectionLabel, styles.groupTitle]} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      <View style={styles.group}>
        {items.map((child, i) => (
          <View key={i}>
            {i > 0 ? <View style={[styles.divider, { marginLeft: dividerIndent }]} /> : null}
            {child}
          </View>
        ))}
      </View>
    </View>
  );
}

/** One row in a TileGroup: icon, label, optional detail and badge, chevron. */
export function AppTile({
  label,
  icon: Icon,
  subtitle,
  badge,
  trailing,
  onPress,
  chevron = true,
  tone = 'neutral',
}: {
  label: string;
  icon?: AppIcon;
  /** Colour of the icon circle. */
  tone?: BadgeTone;
  subtitle?: string;
  /** A small status on the right, usually a StatusPill. */
  badge?: React.ReactNode;
  /** Replaces the chevron. */
  trailing?: React.ReactNode;
  onPress?: () => void;
  chevron?: boolean;
}) {
  const Chevron = AppIcons.chevronRight;
  const end = trailing ?? (onPress && chevron ? <Chevron size={AppSize.iconSm} color={colors.textTertiary} /> : null);
  return (
    <Pressable onPress={onPress} borderRadius={0} style={styles.tile} accessibilityLabel={subtitle ? `${label}. ${subtitle}` : label}>
      {Icon ? (
        <View style={{ marginRight: AppSpace.x3 }}>
          <IconBadge icon={Icon} tone={tone} size={AppSize.badge} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={text.bodyLarge}>{label}</Text>
        {subtitle ? <Text style={[text.bodySmall, { color: colors.textTertiary, marginTop: AppSpace.x1 / 2 }]}>{subtitle}</Text> : null}
      </View>
      {badge ? <View style={{ marginLeft: AppSpace.x2 }}>{badge}</View> : null}
      {end ? <View style={{ marginLeft: AppSpace.x2 }}>{end}</View> : null}
    </Pressable>
  );
}

/** An on/off setting row. The whole row toggles, not just the switch. */
export function SwitchTile({ title, subtitle, value, onChange }: { title: string; subtitle?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      borderRadius={0}
      style={[styles.tile, { paddingRight: AppSpace.x3 }]}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}>
      <View style={{ flex: 1 }}>
        <Text style={text.bodyLarge}>{title}</Text>
        {subtitle ? <Text style={[text.bodySmall, { color: colors.textTertiary, marginTop: AppSpace.x1 / 2 }]}>{subtitle}</Text> : null}
      </View>
      <View style={{ width: AppSpace.x3 }} />
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.primary, false: colors.surfacePressed }}
        thumbColor={colors.surface}
        ios_backgroundColor={colors.surfacePressed}
      />
    </Pressable>
  );
}

/** A tick-box row in a TileGroup. The whole row toggles. */
export function CheckTile({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      borderRadius={0}
      style={[styles.tile, { minHeight: AppSize.tapTarget + AppSpace.x1, paddingVertical: 0, paddingRight: AppSpace.x1 }]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}>
      <Text style={[text.bodyLarge, { flex: 1 }]}>{label}</Text>
      <CheckBox value={value} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  groupTitle: { marginLeft: AppSpace.x1, marginBottom: AppSpace.x2 },
  group: { backgroundColor: colors.surfaceMuted, borderRadius: AppRadius.card, ...cardDepth, overflow: 'hidden' },
  divider: { height: 1, backgroundColor: colors.canvas },
  tile: {
    minHeight: AppSize.tapTarget + AppSpace.x2,
    paddingHorizontal: AppSpace.x4,
    paddingVertical: AppSpace.x3,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
