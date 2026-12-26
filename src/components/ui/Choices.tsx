import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppIcon, AppIcons, AppRadius, AppSize, AppSpace, chipDepth, colors, text } from '../../theme';
import { Pressable } from './Pressable';

/** The round tick used by ChoiceCard: an empty ring, or a blue disc with a tick. */
export function RadioDot({ selected }: { selected: boolean }) {
  const Check = AppIcons.check;
  return (
    <View
      style={[
        styles.dot,
        selected ? { backgroundColor: colors.primary } : { borderWidth: 1.5, borderColor: colors.border },
      ]}>
      {selected ? <Check size={AppSize.iconXs} color={colors.onPrimary} strokeWidth={3} /> : null}
    </View>
  );
}

/** A square tick box. */
export function CheckBox({ value }: { value: boolean }) {
  const Check = AppIcons.check;
  return (
    <View
      style={[
        styles.box,
        value ? { backgroundColor: colors.primary } : { borderWidth: 1.5, borderColor: colors.border },
      ]}>
      {value ? <Check size={AppSize.iconXs} color={colors.onPrimary} strokeWidth={3} /> : null}
    </View>
  );
}

/**
 * One answer in a single-choice question, as a card: label, optional hint,
 * and a round tick on the right. Selected cards turn soft blue.
 */
export function ChoiceCard({ label, hint, selected, onPress }: { label: string; hint?: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      color={selected ? colors.primarySoft : colors.surfaceMuted}
      containerStyle={{ marginBottom: AppSpace.x2 }}
      style={styles.choiceCard}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={hint ? `${label}. ${hint}` : label}>
      <View style={{ flex: 1 }}>
        <Text style={[selected ? text.titleSmall : text.bodyLarge, { color: selected ? colors.onPrimarySoft : colors.textPrimary }]}>{label}</Text>
        {hint ? <Text style={[text.bodySmall, { color: colors.textSecondary, marginTop: AppSpace.x1 / 2 }]}>{hint}</Text> : null}
      </View>
      <View style={{ width: AppSpace.x3 }} />
      <RadioDot selected={selected} />
    </Pressable>
  );
}

/** Pick one value from a short list, as a wrap of chips ("5 miles", "10 miles"). */
export function ChoiceChips<T>({
  options,
  value,
  label,
  onChange,
}: {
  options: readonly T[];
  value: T;
  label: (o: T) => string;
  onChange: (o: T) => void;
}) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => {
        const on = o === value;
        return (
          <Pressable
            key={label(o)}
            onPress={() => onChange(o)}
            color={on ? colors.primarySoft : colors.surfaceMuted}
            borderRadius={AppRadius.pill}
            containerStyle={styles.chipOuter}
            style={styles.chip}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={label(o)}>
            <Text style={[text.labelMedium, { color: on ? colors.onPrimarySoft : colors.textPrimary }]}>{label(o)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * One chip in a filter and sort row. Toggles show a tick when on; menus show
 * a chevron. Soft grey fill, blue tint when active, never an outline.
 */
export function FilterChipButton({
  label,
  onPress,
  selected = false,
  icon,
  menu = false,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  selected?: boolean;
  icon?: AppIcon;
  /** Opens a sheet instead of toggling. */
  menu?: boolean;
  accessibilityLabel?: string;
}) {
  const fg = selected ? colors.onPrimarySoft : colors.textPrimary;
  const iconColor = selected ? colors.onPrimarySoft : colors.textSecondary;
  const Leading = selected && !menu ? AppIcons.check : icon;
  const Chevron = AppIcons.chevronDown;
  return (
    <Pressable
      onPress={onPress}
      color={selected ? colors.primarySoft : colors.surfaceMuted}
      borderRadius={AppRadius.pill}
      containerStyle={styles.chipOuter}
      style={[
        styles.filterChip,
        { paddingLeft: Leading ? AppSpace.x3 : AppSpace.x4, paddingRight: menu ? AppSpace.x3 : AppSpace.x4 },
      ]}
      accessibilityRole={menu ? 'button' : 'togglebutton'}
      accessibilityState={menu ? undefined : { checked: selected }}
      accessibilityLabel={accessibilityLabel ?? label}>
      {Leading ? <Leading size={AppSize.iconSm} color={iconColor} style={{ marginRight: AppSpace.x1 }} /> : null}
      <Text style={[text.labelMedium, { color: fg }]}>{label}</Text>
      {menu ? <Chevron size={AppSize.iconSm} color={iconColor} style={{ marginLeft: AppSpace.x1 }} /> : null}
    </Pressable>
  );
}

/** One option in a single-choice list (sort order, reasons). The chosen row gets a tick. */
export function ChoiceRow({ label, subtitle, selected, onPress }: { label: string; subtitle?: string; selected: boolean; onPress: () => void }) {
  const Check = AppIcons.check;
  return (
    <Pressable
      onPress={onPress}
      borderRadius={AppRadius.control}
      style={styles.choiceRow}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={subtitle ? `${label}. ${subtitle}` : label}>
      <View style={{ flex: 1 }}>
        <Text style={selected ? text.titleSmall : text.bodyLarge}>{label}</Text>
        {subtitle ? <Text style={[text.bodySmall, { color: colors.textTertiary }]}>{subtitle}</Text> : null}
      </View>
      <Check size={AppSize.iconLg} color={colors.primaryInk} style={{ opacity: selected ? 1 : 0 }} />
    </Pressable>
  );
}

/** One option in a multi-choice list, with a checkbox on the right. */
export function CheckRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      borderRadius={AppRadius.control}
      style={styles.choiceRow}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}>
      <Text style={[text.bodyLarge, { flex: 1 }]}>{label}</Text>
      <CheckBox value={value} />
    </Pressable>
  );
}

/** Two or three equal tabs on a grey track; the chosen one sits on white. */
export function SegmentedTabs({ labels, index, onChange }: { labels: string[]; index: number; onChange: (i: number) => void }) {
  return (
    <View style={styles.segTrack}>
      {labels.map((l, i) => {
        const on = i === index;
        return (
          <Pressable
            key={l}
            onPress={() => onChange(i)}
            color={on ? colors.primary : 'transparent'}
            pressedColor={on ? colors.primary : colors.surfacePressed}
            borderRadius={AppRadius.sm}
            containerStyle={{ flex: 1 }}
            style={styles.segTab}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={l}>
            <Text style={[on ? text.labelLarge : text.bodyLarge, { color: on ? colors.textPrimary : colors.textSecondary }]}>{l}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: {
    width: AppSize.icon + 2,
    height: AppSize.icon + 2,
    borderRadius: AppRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: AppRadius.sm / 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: AppSpace.x3,
  },
  choiceCard: {
    minHeight: AppSize.tapTarget + AppSpace.x2,
    paddingHorizontal: AppSpace.x4,
    paddingVertical: AppSpace.x3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', columnGap: AppSpace.x2 },
  chipOuter: { paddingVertical: (AppSize.tapTarget - AppSize.chip) / 2 },
  chip: {
    ...chipDepth,
    minHeight: AppSize.chip,
    minWidth: AppSize.tapTarget,
    paddingHorizontal: AppSpace.x4,
    paddingVertical: AppSpace.x1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChip: {
    ...chipDepth,
    minHeight: AppSize.chip,
    paddingVertical: AppSpace.x1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  choiceRow: {
    minHeight: AppSize.tapTarget + AppSpace.x2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  segTrack: {
    ...chipDepth,
    flexDirection: 'row',
    padding: AppSpace.x1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: AppRadius.control,
  },
  segTab: { minHeight: AppSize.tapTarget - AppSpace.x2, alignItems: 'center', justifyContent: 'center' },
});
