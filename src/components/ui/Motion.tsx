import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleProp, ViewStyle } from 'react-native';

/** True once we know the user asked the OS to reduce motion. Starts false. */
function useReduceMotion() {
  const reduce = useRef(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      reduce.current = v;
    });
  }, []);
  return reduce;
}

/**
 * Fades in while sliding up a little. Stagger a list by giving each child a
 * larger `delay`. Runs once when it first appears.
 */
export function FadeInUp({
  children,
  delay = 0,
  distance = 16,
  duration = 420,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const progress = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();

  useEffect(() => {
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: reduce.current ? 0 : duration,
      delay: reduce.current ? 0 : delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [progress, delay, duration, reduce]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }],
        },
      ]}>
      {children}
    </Animated.View>
  );
}

/** Pops in with a small overshoot, then drifts up and down forever. */
export function Float({
  children,
  delay = 0,
  amplitude = 6,
  period = 3200,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  amplitude?: number;
  period?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const pop = useRef(new Animated.Value(0)).current;
  const drift = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();

  useEffect(() => {
    const popIn = Animated.spring(pop, { toValue: 1, delay, friction: 5, tension: 70, useNativeDriver: true });
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, { toValue: 1, duration: period / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(drift, { toValue: 0, duration: period / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    popIn.start();
    if (!reduce.current) loop.start();
    return () => {
      popIn.stop();
      loop.stop();
    };
  }, [pop, drift, delay, period, reduce]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: pop.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] }),
          transform: [
            { translateY: drift.interpolate({ inputRange: [0, 1], outputRange: [amplitude, -amplitude] }) },
            { scale: pop },
          ],
        },
      ]}>
      {children}
    </Animated.View>
  );
}

/** A slow breathing scale, for a logo on a loading screen. */
export function Pulse({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [t]);
  return (
    <Animated.View style={[style, { transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }] }]}>
      {children}
    </Animated.View>
  );
}
