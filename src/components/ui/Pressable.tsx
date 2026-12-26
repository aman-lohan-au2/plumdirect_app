import React, { useRef } from 'react';
import {
  AccessibilityRole,
  AccessibilityState,
  Animated,
  Pressable as RNPressable,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';

import { AppMotion, AppRadius, colors } from '../../theme';

type Props = {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  /** Surface colour. Defaults to transparent. */
  color?: string;
  /** Colour while held. Defaults to a soft darker tone of `color`. */
  pressedColor?: string;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  /** Outer wrapper style (margins, flex). */
  containerStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
  accessibilityState?: AccessibilityState;
  accessibilityHint?: string;
  /** Absolutely positioned elements drawn over the surface (e.g. a bookmark button). */
  overlay?: React.ReactNode;
  hitSlop?: number;
};

const pressedTone: Record<string, string> = {
  [colors.surfaceMuted]: colors.surfacePressed,
  [colors.canvas]: colors.surfaceMuted,
  [colors.primary]: colors.primaryPressed,
  [colors.primarySoft]: colors.primarySoftPressed,
  [colors.emergency]: colors.emergencyPressed,
};

/**
 * A tappable surface with the app's press state: a slight shrink and a soft
 * darker tone, 150ms ease-out. Cards and list rows use this.
 */
export function Pressable({
  children,
  onPress,
  onLongPress,
  color,
  pressedColor,
  borderRadius = AppRadius.card,
  style,
  containerStyle,
  disabled,
  accessibilityLabel,
  accessibilityRole,
  accessibilityState,
  accessibilityHint,
  overlay,
  hitSlop,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const interactive = !disabled && (onPress != null || onLongPress != null);

  const animate = (to: number) =>
    Animated.timing(scale, {
      toValue: to,
      duration: AppMotion.fast,
      easing: AppMotion.easing,
      useNativeDriver: true,
    }).start();

  const base = color ?? 'transparent';
  const held = pressedColor ?? pressedTone[base] ?? colors.pressOverlay;

  return (
    <Animated.View style={[{ transform: [{ scale }] }, containerStyle]}>
      <RNPressable
        onPress={interactive ? onPress : undefined}
        onLongPress={interactive ? onLongPress : undefined}
        onPressIn={interactive ? () => animate(AppMotion.pressScale) : undefined}
        onPressOut={interactive ? () => animate(1) : undefined}
        disabled={!interactive}
        hitSlop={hitSlop}
        accessibilityRole={accessibilityRole ?? (interactive ? 'button' : undefined)}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={accessibilityState}
        style={({ pressed }) => [
          { backgroundColor: pressed && interactive ? held : base, borderRadius, overflow: 'hidden' },
          style,
        ]}>
        {children}
      </RNPressable>
      {overlay ? <View style={{ position: 'absolute', top: 0, right: 0 }}>{overlay}</View> : null}
    </Animated.View>
  );
}
