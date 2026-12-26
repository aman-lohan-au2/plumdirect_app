import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useInvalidate, qk } from '../../hooks/queries';
import { openNotification } from '../../navigation/notificationRouter';
import { updatesService } from '../../services/sharedServices';
import type { AppUpdate } from '../../types/models';
import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import { timeAgo } from '../../utils/format';
import { updateIcon } from '../../utils/jobs';
import { EmptyState, FLOATING_TAB_CLEARANCE, PageTitle, Pressable, SkeletonList, TertiaryButton } from '../ui';

/** Opening a row and Mark all read, shared by the tab lists and the admin's pushed screen. */
export function useUpdateActions() {
  const invalidate = useInvalidate();
  const open = (u: AppUpdate) => {
    if (!u.read) {
      updatesService
        .markRead(u.id)
        .then(() => {
          invalidate(qk.updates);
        })
        .catch(() => undefined);
    }
    openNotification({ type: u.type, jobId: u.jobId, plumberId: u.plumberId }, true);
  };
  const markAll = async () => {
    await updatesService.markAllRead().catch(() => undefined);
    invalidate(qk.updates);
  };
  return { open, markAll };
}

/**
 * The Notifications tab, shared by both apps. Unread rows have a bolder title
 * and a dot. Tapping a row routes exactly like tapping the push did.
 */
export function UpdatesList({
  updates,
  loading,
  refreshing,
  onRefresh,
  emptyText,
}: {
  updates: AppUpdate[] | undefined;
  loading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  emptyText?: string;
}) {
  const { open, markAll } = useUpdateActions();
  const list = updates ?? [];
  const unread = list.filter((u) => !u.read).length;

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView
        contentContainerStyle={{ paddingTop: AppSpace.x6, paddingBottom: FLOATING_TAB_CLEARANCE }}
        refreshControl={onRefresh ? <RefreshControl refreshing={refreshing ?? false} onRefresh={onRefresh} tintColor={colors.primaryInk} /> : undefined}>
        <View style={{ paddingLeft: AppSpace.page, paddingRight: AppSpace.page - AppSpace.x3 }}>
          <PageTitle title="Notifications" trailing={unread > 0 ? <TertiaryButton label="Mark all read" onPress={markAll} /> : undefined} />
        </View>
        {loading && list.length === 0 ? (
          <View style={{ paddingHorizontal: AppSpace.page }}>
            <SkeletonList count={4} />
          </View>
        ) : list.length === 0 ? (
          <EmptyState icon={AppIcons.updates} message={emptyText ?? "Nothing yet. We'll let you know here when something happens."} />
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

export function UpdateRow({ update: u, onPress }: { update: AppUpdate; onPress: () => void }) {
  const Icon = updateIcon(u);
  return (
    <Pressable onPress={onPress} borderRadius={0} style={styles.row} accessibilityLabel={`${u.read ? '' : 'Unread. '}${u.title}. ${u.body}`}>
      <View style={styles.icon}>
        <Icon size={AppSize.icon} color={colors.textSecondary} />
      </View>
      <View style={{ flex: 1, marginLeft: AppSpace.x3 }}>
        <Text style={u.read ? text.bodyLarge : text.titleSmall}>{u.title}</Text>
        <Text style={[text.bodyMedium, { color: colors.textSecondary, marginTop: AppSpace.x1 / 2 }]}>{u.body}</Text>
        <Text style={[text.bodySmall, { color: colors.textTertiary, marginTop: AppSpace.x1 }]}>{timeAgo(u.createdAt)}</Text>
      </View>
      {!u.read ? <View style={styles.dot} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.divider,
    marginLeft: AppSpace.page + AppSize.avatar - AppSpace.x2 + AppSpace.x3,
  },
  row: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: AppSpace.page, paddingVertical: AppSpace.x4 },
  icon: {
    width: AppSize.avatar - AppSpace.x2,
    height: AppSize.avatar - AppSpace.x2,
    borderRadius: AppRadius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: AppSpace.x2, height: AppSpace.x2, borderRadius: AppRadius.pill, backgroundColor: colors.primary, marginLeft: AppSpace.x3, marginTop: AppSpace.x2 },
});
