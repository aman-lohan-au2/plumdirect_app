import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, DimensionValue, StyleSheet, View } from 'react-native';

import { AppRadius, AppSpace, colors } from '../../theme';

/**
 * Loading placeholder with a soft pulse. Wrap a group of SkeletonBoxes (or
 * use SkeletonCard) so they pulse in sync. Respects reduce-motion.
 */
export function Skeleton({ children }: { children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((still) => {
      if (still || cancelled) return;
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.55, duration: 700, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        ]),
      );
      loop.start();
    });
    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [opacity]);

  return (
    <Animated.View style={{ opacity }} accessibilityLabel="Loading" accessible>
      {children}
    </Animated.View>
  );
}

/** A grey block standing in for text or an image. */
export function SkeletonBox({ width, height, radius = AppRadius.sm }: { width?: DimensionValue; height: number; radius?: number }) {
  return <View style={{ width: width ?? '100%', maxWidth: '100%', height, borderRadius: radius, backgroundColor: colors.skeleton }} />;
}

/** Placeholder in the shape of a job card. */
export function SkeletonCard() {
  return (
    <View style={styles.card}>
      <Skeleton>
        <SkeletonBox width={220} height={18} />
        <View style={{ height: AppSpace.x3 }} />
        <SkeletonBox width={140} height={14} />
        <View style={{ height: AppSpace.x2 }} />
        <SkeletonBox width={240} height={12} />
      </Skeleton>
    </View>
  );
}

/** A few skeleton cards, for a list that is still loading. */
export function SkeletonList({ count = 4 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ marginBottom: i < count - 1 ? AppSpace.cardGap : 0 }}>
          <SkeletonCard />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    padding: AppSpace.card,
    backgroundColor: colors.surfaceMuted,
    borderRadius: AppRadius.card,
  },
});
