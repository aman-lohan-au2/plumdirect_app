import React from 'react';
import { ActivityIndicator, Modal, StyleSheet, Text, View } from 'react-native';

import { AppRadius, AppSpace, colors, text } from '../../../theme';

/** Full-screen "please wait" with a message, used while uploading. */
export function ProgressModal({ visible, message }: { visible: boolean; message: string }) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={() => undefined}>
      <View style={styles.root}>
        <View style={styles.dialog} accessibilityViewIsModal accessibilityLiveRegion="polite">
          <ActivityIndicator size="large" color={colors.primaryInk} />
          <Text style={[text.bodyLarge, styles.message]}>{message}</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'center', padding: AppSpace.x6 },
  dialog: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: AppRadius.sheet,
    padding: AppSpace.x6,
  },
  message: { flex: 1, marginLeft: AppSpace.x4 },
});
