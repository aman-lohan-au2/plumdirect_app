import React, { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable as RNPressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { AppIcon, AppRadius, AppSize, colors, text } from '../../theme';

export type AppNavItem = { icon: AppIcon; label: string };

/** A round action button (not a tab) docked after one of the tabs, e.g. the + to post a job. */
export type AppNavAction = { icon: AppIcon; label: string; onPress: () => void; afterRoute: string };

const SLOT_W = 68;
const SLOT_H = 52;
const PAD = 5;
const DOCK_H = SLOT_H + PAD * 2;
const DOCK_R = DOCK_H / 2;
const SLOT_R = SLOT_H / 2;
const SHADOW_PAD = 18;

/** Clearance needed at the bottom of tab ScrollViews so content clears the floating dock. */
export const FLOATING_TAB_CLEARANCE = DOCK_H + 44;

/**
 * Floating glass capsule dock: hovers over scrolling cards at the bottom
 * centre of the screen, icon-only, in the app's cream and white, with a
 * spring-gliding lime bubble on the active tab.
 */
export function AppNavBar({
  state,
  navigation,
  items,
  badges = {},
  centerAction,
}: BottomTabBarProps & {
  items: Record<string, AppNavItem>;
  badges?: Record<string, number>;
  centerAction?: AppNavAction;
}) {
  const insets = useSafeAreaInsets();
  const count = state.routes.length;
  const actionAfter = centerAction ? state.routes.findIndex((route) => route.name === centerAction.afterRoute) : -1;
  const hasAction = Boolean(centerAction) && actionAfter >= 0;
  // Visual slot of a tab: tabs after the action button shift one slot to the right
  const slotOf = (i: number) => (hasAction && i > actionAfter ? i + 1 : i);
  const dockW = (count + (hasAction ? 1 : 0)) * SLOT_W + PAD * 2;
  const slide = useRef(new Animated.Value(state.index)).current;

  useEffect(() => {
    Animated.spring(slide, {
      toValue: state.index,
      speed: 24,
      bounciness: 5,
      useNativeDriver: true,
    }).start();
  }, [slide, state.index]);

  const translateX =
    count > 1
      ? slide.interpolate({
          inputRange: state.routes.map((_, i) => i),
          outputRange: state.routes.map((_, i) => slotOf(i) * SLOT_W),
        })
      : 0;

  const svgW = dockW + SHADOW_PAD * 2;
  const svgH = DOCK_H + SHADOW_PAD * 2;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom: Math.max(insets.bottom, 10) + 6 }]}>
      <View style={[styles.dock, { width: dockW, height: DOCK_H }]}>
        {/* Soft warm shadow + frosted cream-white glass capsule + crisp rim */}
        <Svg
          width={svgW}
          height={svgH}
          pointerEvents="none"
          style={{ position: 'absolute', left: -SHADOW_PAD, top: -SHADOW_PAD + 4 }}>
          <Defs>
            <LinearGradient id="glassBody" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <Stop offset="100%" stopColor="#FBF9F1" stopOpacity="0.985" />
            </LinearGradient>
            <LinearGradient id="topGloss" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </LinearGradient>
            <LinearGradient id="glassRim" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <Stop offset="50%" stopColor="#E6E0CB" stopOpacity="0.9" />
              <Stop offset="100%" stopColor="#D9D2B8" stopOpacity="1" />
            </LinearGradient>
          </Defs>
          {[
            [1, 2, 0.04],
            [2, 4, 0.035],
            [3.5, 6, 0.03],
            [5, 8, 0.024],
            [7, 10, 0.018],
            [9, 12, 0.012],
          ].map(([spread, dy, op], idx) => (
            <Rect
              key={idx}
              x={SHADOW_PAD - spread}
              y={SHADOW_PAD - 4 + dy}
              width={dockW + spread * 2}
              height={DOCK_H + spread}
              rx={DOCK_R + spread}
              fill="#5B5538"
              fillOpacity={op}
            />
          ))}
          <Rect x={SHADOW_PAD} y={SHADOW_PAD - 4} width={dockW} height={DOCK_H} rx={DOCK_R} fill="url(#glassBody)" />
          <Rect x={SHADOW_PAD + 18} y={SHADOW_PAD - 2.5} width={dockW - 36} height={14} rx={7} fill="url(#topGloss)" />
          <Rect
            x={SHADOW_PAD + 0.5}
            y={SHADOW_PAD - 3.5}
            width={dockW - 1}
            height={DOCK_H - 1}
            rx={DOCK_R - 0.5}
            fill="none"
            stroke="url(#glassRim)"
            strokeWidth={1}
          />
        </Svg>

        {/* Gliding lime bubble behind the active icon */}
        <Animated.View
          pointerEvents="none"
          style={[styles.activeBubble, { transform: [{ translateX }] }]}>
          <Svg width={SLOT_W} height={SLOT_H}>
            <Defs>
              <LinearGradient id="pillFill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#C6F29E" />
                <Stop offset="100%" stopColor="#A9E57A" />
              </LinearGradient>
              <LinearGradient id="pillGloss" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
                <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Rect x={0} y={0} width={SLOT_W} height={SLOT_H} rx={SLOT_R} fill="url(#pillFill)" />
            <Rect x={10} y={3} width={SLOT_W - 20} height={SLOT_H * 0.38} rx={SLOT_H * 0.19} fill="url(#pillGloss)" />
            <Rect
              x={0.5}
              y={0.5}
              width={SLOT_W - 1}
              height={SLOT_H - 1}
              rx={SLOT_R - 0.5}
              fill="none"
              stroke={colors.primaryEdge}
              strokeOpacity={0.55}
              strokeWidth={1}
            />
          </Svg>
        </Animated.View>
        {state.routes.map((route, i) => {
          const item = items[route.name];
          if (!item) return null;
          const ActionIcon = centerAction?.icon;
          const selected = state.index === i;
          const badge = badges[route.name] ?? 0;
          const Icon = item.icon;
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!selected && !event.defaultPrevented) navigation.navigate(route.name);
          };
          return (
            <React.Fragment key={route.key}>
              <RNPressable
                onPress={onPress}
                style={styles.tab}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                accessibilityLabel={badge > 0 ? `${item.label}, ${badge} unread` : item.label}>
                <View>
                  <Icon
                    size={AppSize.iconLg}
                    color={selected ? colors.onPrimary : colors.textSecondary}
                  />
                  {badge > 0 ? (
                    <View style={styles.badge}>
                      <Text style={[text.labelSmall, styles.badgeText]}>{badge > 99 ? '99+' : badge}</Text>
                    </View>
                  ) : null}
                </View>
              </RNPressable>
              {hasAction && centerAction && ActionIcon && i === actionAfter ? (
                <RNPressable
                  onPress={centerAction.onPress}
                  style={styles.tab}
                  accessibilityRole="button"
                  accessibilityLabel={centerAction.label}>
                  <View style={styles.actionButton}>
                    <ActionIcon size={AppSize.iconLg} color={colors.onPrimary} />
                  </View>
                </RNPressable>
              ) : null}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  dock: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PAD,
    borderRadius: DOCK_R,
    ...(Platform.OS === 'ios'
      ? {
          shadowColor: '#000000',
          shadowOpacity: 0.28,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 10 },
        }
      : null),
  },
  activeBubble: {
    position: 'absolute',
    left: PAD,
    top: PAD,
    width: SLOT_W,
    height: SLOT_H,
  },
  tab: {
    width: SLOT_W,
    height: SLOT_H,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButton: {
    width: SLOT_H - 6,
    height: SLOT_H - 6,
    borderRadius: (SLOT_H - 6) / 2,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primaryEdge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: -10,
    top: -7,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: AppRadius.pill,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.onPrimary, fontSize: 10, lineHeight: 12 },
});
