import React, { useState } from 'react';
import { Image, Pressable as RNPressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import { fileUrl } from '../../utils/fileUrl';

/** Job photos, three across; tap one to see it full screen. */
export function PhotoStrip({ urls }: { urls: string[] }) {
  const navigation = useNavigation();
  const [width, setWidth] = useState(0);
  const PhotoIcon = AppIcons.photo;

  if (urls.length === 0) {
    return (
      <View style={styles.row}>
        <PhotoIcon size={AppSize.icon} color={colors.textTertiary} />
        <Text style={[text.bodyMedium, { color: colors.textTertiary, marginLeft: AppSpace.x2 }]}>No photos.</Text>
      </View>
    );
  }

  const gap = AppSpace.x2;
  const tile = width > 0 ? (width - 2 * gap) / 3 : 96;
  return (
    <View style={[styles.wrap, { gap }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {urls.map((u, i) => (
        <PhotoTile
          key={`${u}-${i}`}
          uri={fileUrl(u)}
          size={tile}
          label={`Photo ${i + 1} of ${urls.length}. Opens full screen`}
          onPress={() => navigation.navigate('PhotoViewer', { urls, index: i })}
        />
      ))}
    </View>
  );
}

/** One square photo with a grey fallback if it can't load. */
export function PhotoTile({ uri, size, label, onPress }: { uri: string; size: number; label?: string; onPress?: () => void }) {
  const [failed, setFailed] = useState(false);
  const PhotoIcon = AppIcons.photo;
  return (
    <RNPressable onPress={onPress} accessibilityRole={onPress ? 'imagebutton' : 'image'} accessibilityLabel={label}>
      {failed ? (
        <View style={[styles.fallback, { width: size, height: size }]}>
          <PhotoIcon size={AppSize.iconLg} color={colors.textTertiary} />
        </View>
      ) : (
        <Image source={{ uri }} style={{ width: size, height: size, borderRadius: AppRadius.control }} onError={() => setFailed(true)} />
      )}
    </RNPressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  fallback: {
    borderRadius: AppRadius.control,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
