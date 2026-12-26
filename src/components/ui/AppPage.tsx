import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcons, AppRadius, AppSpace, colors, text } from '../../theme';
import { FLOATING_TAB_CLEARANCE } from './AppNavBar';
import { IconButton } from './Buttons';
import { Skeleton, SkeletonBox } from './Skeleton';

/** The bar at the top of a pushed page: back button and optional actions. */
export function AppBar({
  actions,
  showBack = true,
  title,
  onBack,
}: {
  actions?: React.ReactNode;
  showBack?: boolean;
  /** Small centred title, for screens without a large PageTitle. */
  title?: string;
  onBack?: () => void;
}) {
  const navigation = useNavigation();
  const canBack = showBack && (onBack != null || navigation.canGoBack());
  return (
    <View style={styles.appBar}>
      <View style={styles.appBarSide}>
        {canBack ? (
          <IconButton
            icon={Platform.OS === 'ios' ? AppIcons.back : AppIcons.backAndroid}
            label="Back"
            onPress={onBack ?? (() => navigation.goBack())}
          />
        ) : null}
      </View>
      {title ? (
        <Text style={[text.titleMedium, styles.appBarTitle]} numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
      ) : (
        <View style={styles.flex} />
      )}
      <View style={[styles.appBarSide, styles.appBarActions]}>{actions}</View>
    </View>
  );
}

/** The large title at the top of a page or tab, with an optional intro. */
export function PageTitle({ title, intro, trailing }: { title: string; intro?: string; trailing?: React.ReactNode }) {
  const heading = (
    <Text style={[text.headlineMedium, trailing ? styles.flex : null]} accessibilityRole="header">
      {title}
    </Text>
  );
  return (
    <View style={{ paddingBottom: AppSpace.x6 }}>
      {trailing ? (
        <View style={styles.row}>
          {heading}
          {trailing}
        </View>
      ) : (
        heading
      )}
      {intro ? <Text style={[text.bodyLarge, styles.intro]}>{intro}</Text> : null}
    </View>
  );
}

/**
 * Pinned area for a page's main action: a hairline above, page margins and
 * the home indicator's safe area below.
 */
export function BottomActionBar({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
      <View style={styles.bottomBarInner}>{children}</View>
    </SafeAreaView>
  );
}

type AppPageProps = {
  title: string;
  intro?: string;
  children?: React.ReactNode;
  /** The page's main action, pinned above the home indicator. */
  bottom?: React.ReactNode;
  actions?: React.ReactNode;
  showBack?: boolean;
  onBack?: () => void;
  refreshing?: boolean;
  onRefresh?: () => void;
};

/**
 * A pushed page: back button, large title, optional intro, a scrolling body
 * with page margins, and an optional pinned bar for the main action. The bar
 * rides above the keyboard.
 */
export function AppPage({ title, intro, children, bottom, actions, showBack = true, onBack, refreshing, onRefresh }: AppPageProps) {
  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <AppBar actions={actions} showBack={showBack} onBack={onBack} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          refreshControl={
            onRefresh ? <RefreshControl refreshing={refreshing ?? false} onRefresh={onRefresh} tintColor={colors.primaryInk} /> : undefined
          }>
          <PageTitle title={title} intro={intro} />
          {children}
        </ScrollView>
        {bottom ? <BottomActionBar>{bottom}</BottomActionBar> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Placeholder for a page whose content is still loading. */
export function PageSkeleton() {
  return (
    <View style={styles.skeletonPage} accessibilityLabel="Loading">
      <Skeleton>
        <SkeletonBox width={240} height={28} />
        <View style={{ height: AppSpace.x3 }} />
        <SkeletonBox width={180} height={16} />
        <View style={{ height: AppSpace.x6 }} />
        <SkeletonBox height={160} radius={AppRadius.card} />
        <View style={{ height: AppSpace.x6 }} />
        <SkeletonBox width={300} height={14} />
        <View style={{ height: AppSpace.x3 }} />
        <SkeletonBox width={260} height={14} />
        <View style={{ height: AppSpace.x3 }} />
        <SkeletonBox width={200} height={14} />
      </Skeleton>
    </View>
  );
}

/** A full page that is still loading: back button, skeleton body. */
export function LoadingPage() {
  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <AppBar />
      <PageSkeleton />
    </SafeAreaView>
  );
}

/** A tab's root: safe area, no back button, scrolling body. */
export function TabPage({
  children,
  refreshing,
  onRefresh,
  header,
}: {
  children: React.ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Pinned above the scroll area (e.g. a search field). */
  header?: React.ReactNode;
}) {
  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      {header}
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.body, { paddingTop: AppSpace.x4, paddingBottom: FLOATING_TAB_CLEARANCE }]}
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
  row: { flexDirection: 'row', alignItems: 'center' },
  appBar: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: AppSpace.x1 },
  appBarSide: { minWidth: 48, flexDirection: 'row', alignItems: 'center' },
  appBarActions: { justifyContent: 'flex-end' },
  appBarTitle: { flex: 1, textAlign: 'center' },
  body: { paddingHorizontal: AppSpace.page, paddingTop: AppSpace.x1, paddingBottom: AppSpace.x10 },
  intro: { color: colors.textSecondary, marginTop: AppSpace.x2 },
  bottomBar: { backgroundColor: colors.canvas, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.divider },
  bottomBarInner: { paddingHorizontal: AppSpace.page, paddingVertical: AppSpace.x3 },
  skeletonPage: { paddingHorizontal: AppSpace.page, paddingTop: AppSpace.x1 },
});
