import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { UpdateRow, useUpdateActions } from '../../components/shared/UpdatesList';
import { AppBar, EmptyState, PageTitle, SkeletonList, TertiaryButton } from '../../components/ui';
import { useUpdates } from '../../hooks/queries';
import { AppIcons, AppSize, AppSpace, colors } from '../../theme';

/** Everything waiting on the admin: new plumbers to check, disputes. Newest first. */
export default function AdminNotificationsScreen() {
  const { data, isLoading, isRefetching, refetch } = useUpdates();
  const { open, markAll } = useUpdateActions();
  const list = data ?? [];
  const unread = list.filter((u) => !u.read).length;

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <AppBar />
      <ScrollView
        contentContainerStyle={{ paddingBottom: AppSpace.x8 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primaryInk} />}>
        <View style={{ paddingLeft: AppSpace.page, paddingRight: AppSpace.page - AppSpace.x3 }}>
          <PageTitle title="Notifications" trailing={unread > 0 ? <TertiaryButton label="Mark all read" onPress={markAll} /> : undefined} />
        </View>
        {isLoading && list.length === 0 ? (
          <View style={{ paddingHorizontal: AppSpace.page }}>
            <SkeletonList count={4} />
          </View>
        ) : list.length === 0 ? (
          <EmptyState icon={AppIcons.updates} message="Nothing pending. New plumbers to check and disputed reviews will show up here." />
        ) : (
          list.map((u, i) => (
            <View key={u.id}>
              {i > 0 ? <View style={styles.divider} /> : null}
              <UpdateRow update={u} onPress={() => open(u)} />
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.divider,
    marginLeft: AppSpace.page + AppSize.avatar - AppSpace.x2 + AppSpace.x3,
  },
});
