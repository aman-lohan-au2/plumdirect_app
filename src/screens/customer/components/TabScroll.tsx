import React from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FLOATING_TAB_CLEARANCE } from '../../../components/ui';
import { AppSpace, colors } from '../../../theme';

/** A customer tab's scrolling body: page margins, title space at the top. */
export function TabScroll({
  children,
  refreshing,
  onRefresh,
  paddingBottom = FLOATING_TAB_CLEARANCE,
  scrollRef,
}: {
  children: React.ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  paddingBottom?: number;
  scrollRef?: React.Ref<ScrollView>;
}) {
  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        contentContainerStyle={[styles.body, { paddingBottom }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          onRefresh ? <RefreshControl refreshing={refreshing ?? false} onRefresh={onRefresh} tintColor={colors.primaryInk} /> : undefined
        }>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  body: { paddingHorizontal: AppSpace.page, paddingTop: AppSpace.x6 },
});
