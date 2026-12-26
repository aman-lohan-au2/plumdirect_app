import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { NotificationData } from '../../types/models';
import { AppMotion, AppRadius, AppSize, AppSpace, colors, floatingShadow, text } from '../../theme';
import { BrandMark, TertiaryButton } from '../ui';

type Banner = { title: string; body: string; data: NotificationData };
let bannerListener: ((b: Banner) => void) | null = null;

/** Shows a notification that arrived while the app is open. */
export function showPushBanner(title: string, body: string, data: NotificationData) {
  bannerListener?.({ title, body, data });
}

/**
 * The banner at the top of the app for foreground pushes: Dismiss or View.
 * Hides itself after 8 seconds. Mount once near the root.
 */
export function PushBannerHost({ onView }: { onView: (data: NotificationData) => void }) {
  const [banner, setBanner] = useState<Banner | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const hide = () => {
    if (timer.current) clearTimeout(timer.current);
    Animated.timing(opacity, { toValue: 0, duration: AppMotion.fast, useNativeDriver: true }).start(() => setBanner(null));
  };

  useEffect(() => {
    bannerListener = (b) => {
      if (timer.current) clearTimeout(timer.current);
      setBanner(b);
      Animated.timing(opacity, { toValue: 1, duration: AppMotion.medium, easing: AppMotion.easing, useNativeDriver: true }).start();
      timer.current = setTimeout(hide, 8000);
    };
    return () => {
      bannerListener = null;
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opacity]);

  if (!banner) return null;
  return (
    <Animated.View style={[styles.banner, { opacity, top: insets.top + AppSpace.x2 }]} accessibilityLiveRegion="polite">
      <View style={styles.row}>
        <BrandMark size={AppSize.tapTarget - AppSpace.x1} onBrand={false} />
        <View style={{ flex: 1, marginLeft: AppSpace.x3 }}>
          <Text style={text.titleSmall}>{banner.title}</Text>
          {banner.body ? (
            <Text numberOfLines={2} style={[text.bodyMedium, { color: colors.textSecondary }]}>
              {banner.body}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={styles.actions}>
        <TertiaryButton label="Dismiss" onPress={hide} />
        <TertiaryButton
          label="View"
          onPress={() => {
            const data = banner.data;
            hide();
            onView(data);
          }}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: AppSpace.x3,
    right: AppSpace.x3,
    backgroundColor: colors.surface,
    borderRadius: AppRadius.card,
    paddingTop: AppSpace.x3,
    paddingHorizontal: AppSpace.x4,
    ...floatingShadow,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
});
