import React from 'react';
import { Dimensions, FlatList, Image, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconButton } from '../../components/ui';
import type { RootScreenProps } from '../../navigation/types';
import { AppIcons, colors } from '../../theme';
import { fileUrl } from '../../utils/fileUrl';

/** Full-screen photos on dark, swipe between them. */
export default function PhotoViewerScreen({ route, navigation }: RootScreenProps<'PhotoViewer'>) {
  const { urls, index } = route.params;
  const { width } = Dimensions.get('window');
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" />
      <View style={styles.bar}>
        <IconButton icon={AppIcons.close} label="Close" color={colors.onInverseSurface} onPress={() => navigation.goBack()} />
      </View>
      <FlatList
        data={urls}
        horizontal
        pagingEnabled
        initialScrollIndex={index}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        keyExtractor={(u, i) => `${u}-${i}`}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item, index: i }) => (
          <View style={{ width, flex: 1, justifyContent: 'center' }}>
            <Image
              source={{ uri: fileUrl(item) }}
              style={{ width, height: '100%' }}
              resizeMode="contain"
              accessibilityLabel={`Photo ${i + 1} of ${urls.length}`}
            />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.photoBackdrop },
  bar: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
});
