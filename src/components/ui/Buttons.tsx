import React, { useRef } from 'react';
import { Animated, Pressable as RNPressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import { Pressable } from './Pressable';

type ButtonProps = {
  label: string;
  onPress?: () => void;
  icon?: AppIcon;
  /** Full width (the default) or as narrow as its label. */
  expand?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
};

function ButtonLabel({ label, icon: Icon, color }: { label: string; icon?: AppIcon; color: string }) {
  return (
    <View style={styles.labelRow}>
      {Icon ? <Icon size={AppSize.icon} color={color} style={{ marginRight: AppSpace.x2 }} /> : null}
      <Text numberOfLines={1} style={[text.labelLarge, { color, flexShrink: 1 }]}>
        {label}
      </Text>
    </View>
  );
}

const DEPTH = 4;

/**
 * A tactile 3D button: a coloured face sitting on a darker edge. Pressing
 * pushes the face down onto the edge, like a real key.
 */
function Button3D({
  face,
  edge,
  border,
  expand,
  off,
  onPress,
  accessibilityLabel,
  children,
}: {
  face: string;
  edge: string;
  border: string;
  expand: boolean;
  off: boolean;
  onPress?: () => void;
  accessibilityLabel: string;
  children: React.ReactNode;
}) {
  const press = useRef(new Animated.Value(0)).current;
  const to = (v: number) => Animated.spring(press, { toValue: v, speed: 40, bounciness: 4, useNativeDriver: true }).start();
  const translateY = press.interpolate({ inputRange: [0, 1], outputRange: [0, DEPTH] });
  return (
    <RNPressable
      onPress={off ? undefined : onPress}
      onPressIn={off ? undefined : () => to(1)}
      onPressOut={off ? undefined : () => to(0)}
      disabled={off}
      style={[expand ? styles.expand : null, { paddingBottom: DEPTH }]}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled: off }}>
      <View style={[styles.edge, { backgroundColor: edge }]} />
      <Animated.View style={[styles.button, styles.face, { backgroundColor: face, borderColor: border, transform: [{ translateY }] }]}>
        <View style={styles.gloss} pointerEvents="none" />
        {children}
      </Animated.View>
    </RNPressable>
  );
}

/** The main action on a screen: a raised lime-green 3D button, full width by default. */
export function PrimaryButton({ label, onPress, icon, expand = true, disabled, accessibilityLabel }: ButtonProps) {
  const off = !!disabled || !onPress;
  return (
    <Button3D
      face={off ? colors.surfacePressed : colors.primary}
      edge={off ? colors.surfaceEdge : colors.primaryEdge}
      border={off ? colors.surfaceEdge : colors.primaryEdge}
      expand={expand}
      off={off}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel ?? label}>
      <ButtonLabel label={label} icon={icon} color={off ? colors.textDisabled : colors.onPrimary} />
    </Button3D>
  );
}

/**
 * A positive decision: lime green. "I'm interested", "Interested" (accept),
 * "Yes, I was hired". Looks like [PrimaryButton] on purpose, so the green
 * always means "yes".
 */
export function PositiveButton(props: ButtonProps) {
  return <PrimaryButton {...props} />;
}

/**
 * A negative decision: raised red. "Not interested", "Withdraw interest",
 * "Not this time". Always red, so people learn red means "no".
 */
export function NegativeButton({ label, onPress, icon, expand = true, disabled, accessibilityLabel }: ButtonProps) {
  const off = !!disabled || !onPress;
  return (
    <Button3D
      face={off ? colors.surfacePressed : colors.emergency}
      edge={off ? colors.surfaceEdge : colors.emergencyEdge}
      border={off ? colors.surfaceEdge : colors.emergencyEdge}
      expand={expand}
      off={off}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel ?? label}>
      <ButtonLabel label={label} icon={icon} color={off ? colors.textDisabled : colors.onEmergency} />
    </Button3D>
  );
}

/** Secondary action: a raised white 3D button with dark text. */
export function SecondaryButton({
  label,
  onPress,
  icon,
  expand = true,
  disabled,
  onCard = false,
  accessibilityLabel,
}: ButtonProps & { onCard?: boolean }) {
  const off = !!disabled || !onPress;
  return (
    <Button3D
      face={off ? colors.surfacePressed : onCard ? colors.canvas : colors.surfaceMuted}
      edge={colors.surfaceEdge}
      border={colors.surfaceEdge}
      expand={expand}
      off={off}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel ?? label}>
      <ButtonLabel label={label} icon={icon} color={off ? colors.textDisabled : colors.textPrimary} />
    </Button3D>
  );
}
/** Low-emphasis action: green text, no fill. "Clear", "Skip", "See all". */
export function TertiaryButton({ label, onPress, icon, disabled, accessibilityLabel }: Omit<ButtonProps, 'expand'>) {
  const off = disabled || !onPress;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      borderRadius={AppRadius.control}
      pressedColor={colors.primaryOverlay}
      style={styles.tertiary}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button">
      <ButtonLabel label={label} icon={icon} color={off ? colors.textDisabled : colors.primaryInk} />
    </Pressable>
  );
}

/** Two actions side by side: secondary on the left, primary on the right. */
export function ButtonPair({ secondary, primary }: { secondary: React.ReactNode; primary: React.ReactNode }) {
  return (
    <View style={styles.pair}>
      <View style={styles.flex}>{secondary}</View>
      <View style={{ width: AppSpace.x3 }} />
      <View style={styles.flex}>{primary}</View>
    </View>
  );
}

/** A round icon-only button with a tooltip-style accessibility label. */
export function IconButton({
  icon: Icon,
  onPress,
  label,
  color = colors.textPrimary,
  size = AppSize.iconLg,
}: {
  icon: AppIcon;
  onPress?: () => void;
  label: string;
  color?: string;
  size?: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      borderRadius={AppRadius.pill}
      style={styles.iconButton}
      accessibilityLabel={label}
      accessibilityRole="button">
      <Icon size={size} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  expand: { alignSelf: 'stretch' },
  button: {
    minHeight: AppSize.button,
    minWidth: AppSize.tapTarget,
    paddingHorizontal: AppSpace.x5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tertiary: {
    minHeight: AppSize.tapTarget,
    minWidth: AppSize.tapTarget,
    paddingHorizontal: AppSpace.x3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  face: { borderRadius: AppRadius.pill, borderWidth: 1, overflow: 'hidden' },
  edge: { position: 'absolute', left: 0, right: 0, top: DEPTH, bottom: 0, borderRadius: AppRadius.pill },
  gloss: {
    position: 'absolute',
    top: 3,
    left: '12%',
    right: '12%',
    height: '32%',
    borderRadius: AppRadius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  pair: { flexDirection: 'row' },
  flex: { flex: 1 },
  iconButton: {
    width: AppSize.tapTarget,
    height: AppSize.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
