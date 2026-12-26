import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PlumberDashboardHeader } from '../../components/shared/DashboardHeader';
import {
  AppTextField,
  EmptyState,
  FilterChipButton,
  FLOATING_TAB_CLEARANCE,
  Pressable,
  Skeleton,
  SkeletonBox,
  SkeletonList,
} from '../../components/ui';
import { useFeed, useMyJobs, usePlumberMe } from '../../hooks/queries';
import type { RootNavigation } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import { allCategories, canReceiveJobs, homeJobs, radiusMiles } from '../../utils/jobs';
import { AccountStatusBanner } from './components/AccountStatusBanner';
import { CategoriesSheet, SortSheet } from './components/HomeFilterSheets';
import { clearHomeFilters, isFiltered, setHomeFilters, useHomeFilters } from './components/homeFilters';
import { JobCard } from './components/JobCard';

/**
 * Plumber Home: jobs near the plumber, with search, one filter and sort row,
 * and the job cards. Emergency jobs stay pinned at the top.
 */
export default function HomeTab() {
  const navigation = useNavigation<RootNavigation>();
  const me = usePlumberMe();
  const feed = useFeed();
  const myJobs = useMyJobs();
  const filters = useHomeFilters();
  const [sheet, setSheet] = useState<'sort' | 'categories' | null>(null);

  const openCoverage = () => navigation.navigate('CoverageArea');

  if (!me.data) {
    return (
      <SafeAreaView edges={['top']} style={styles.screen}>
        {me.isError ? (
          <View style={styles.page}>
            <EmptyState icon={AppIcons.offline} message={friendlyError(me.error)} actionLabel="Try again" onAction={() => me.refetch()} />
          </View>
        ) : (
          <HomeSkeleton />
        )}
      </SafeAreaView>
    );
  }

  const plumber = me.data;
  const jobs = homeJobs(feed.data, myJobs.data, filters);
  const sortLabel = filters.sort === 'newest' ? 'Newest' : 'Nearest';
  const catLabel =
    filters.categories.length === 0 ? 'All jobs' : filters.categories.length === 1 ? filters.categories[0] : `${filters.categories.length} types`;
  const town = plumber.baseTown || 'Your area';
  const miles = radiusMiles(plumber);
  const refreshing = me.isRefetching || feed.isRefetching || myJobs.isRefetching;
  const refresh = () => {
    me.refetch();
    feed.refetch();
    myJobs.refetch();
  };

  let empty: React.ReactNode;
  if ((feed.data?.length ?? 0) > 0 && isFiltered(filters)) {
    empty = <EmptyState icon={AppIcons.noResults} message="No jobs match these filters." actionLabel="Clear filters" onAction={clearHomeFilters} />;
  } else if (!canReceiveJobs(plumber)) {
    empty = <EmptyState icon={AppIcons.pending} message="Jobs will appear here once your account is active." />;
  } else {
    empty = (
      <EmptyState
        icon={AppIcons.empty}
        message="No jobs near you yet. New ones appear here the moment they're posted, and we'll notify you."
        actionLabel="Widen your area"
        onAction={openCoverage}
      />
    );
  }

  const Location = AppIcons.location;
  const ChevronDown = AppIcons.chevronDown;
  const gap = <View style={{ width: AppSpace.x2 }} />;

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primaryInk} />}>
        <View style={styles.page}>
          <PlumberDashboardHeader />
        </View>
        <View style={styles.areaOuter}>
          <Pressable
            onPress={openCoverage}
            borderRadius={AppRadius.control}
            style={styles.area}
            accessibilityLabel={`Your area: ${town}, within ${miles} miles. Change area`}>
            <Location size={AppSize.icon} color={colors.primaryInk} />
            <Text numberOfLines={2} style={[text.titleLarge, styles.areaText]}>
              {town}
              <Text style={[text.bodyLarge, { color: colors.textSecondary }]}>{`  ·  within ${miles} mi`}</Text>
            </Text>
            <ChevronDown size={AppSize.icon} color={colors.textSecondary} />
          </Pressable>
        </View>
        <View style={{ height: AppSpace.x2 }} />
        <View style={styles.page}>
          <AccountStatusBanner me={plumber} />
          <AppTextField
            placeholder="Search jobs, towns or materials"
            icon={AppIcons.search}
            clearable
            value={filters.search}
            onChangeText={(v) => setHomeFilters({ search: v })}
            returnKeyType="search"
          />
        </View>
        <View style={{ height: AppSpace.x1 }} />
        {/* One row for sort and filters. Scrolls sideways, with the page margin at both ends. */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
          <FilterChipButton
            label={sortLabel}
            icon={AppIcons.sort}
            menu
            accessibilityLabel={`Order jobs: ${sortLabel}`}
            onPress={() => setSheet('sort')}
          />
          {gap}
          <FilterChipButton
            label={catLabel}
            icon={AppIcons.filter}
            menu
            selected={filters.categories.length > 0}
            accessibilityLabel={`Type of job: ${catLabel}`}
            onPress={() => setSheet('categories')}
          />
          {gap}
          <FilterChipButton label="Emergency" selected={filters.emergencyOnly} onPress={() => setHomeFilters({ emergencyOnly: !filters.emergencyOnly })} />
          {gap}
          <FilterChipButton label="Invited" selected={filters.invitedOnly} onPress={() => setHomeFilters({ invitedOnly: !filters.invitedOnly })} />
          {gap}
          <FilterChipButton
            label="Few replies"
            selected={filters.fewRepliesOnly}
            onPress={() => setHomeFilters({ fewRepliesOnly: !filters.fewRepliesOnly })}
          />
        </ScrollView>
        <Text style={[text.labelMedium, styles.count]} accessibilityLiveRegion="polite">
          {jobs.length === 1 ? '1 job near you' : `${jobs.length} jobs near you`}
        </Text>
        <View style={styles.page}>
          {feed.isLoading ? (
            <SkeletonList count={4} />
          ) : jobs.length === 0 ? (
            empty
          ) : (
            jobs.map((j) => (
              <View key={j.id} style={{ marginBottom: AppSpace.cardGap }}>
                <JobCard job={j} />
              </View>
            ))
          )}
        </View>
      </ScrollView>
      <SortSheet visible={sheet === 'sort'} onClose={() => setSheet(null)} current={filters.sort} />
      <CategoriesSheet
        visible={sheet === 'categories'}
        onClose={() => setSheet(null)}
        all={allCategories(feed.data)}
        current={filters.categories}
      />
    </SafeAreaView>
  );
}

/** Placeholder in the shape of the page while the first data arrives. */
function HomeSkeleton() {
  return (
    <View style={styles.skeleton} accessibilityLabel="Loading jobs" accessible>
      <Skeleton>
        <SkeletonBox width={180} height={28} />
        <View style={{ height: AppSpace.x5 }} />
        <SkeletonBox height={AppSize.field} radius={AppRadius.control} />
        <View style={{ height: AppSpace.x4 }} />
        <View style={styles.row}>
          <SkeletonBox width={100} height={AppSize.chip} radius={AppRadius.pill} />
          <View style={{ width: AppSpace.x2 }} />
          <SkeletonBox width={108} height={AppSize.chip} radius={AppRadius.pill} />
          <View style={{ width: AppSpace.x2 }} />
          <SkeletonBox width={96} height={AppSize.chip} radius={AppRadius.pill} />
        </View>
        <View style={{ height: AppSpace.x6 }} />
      </Skeleton>
      <SkeletonList count={4} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  row: { flexDirection: 'row' },
  body: { paddingTop: AppSpace.x2, paddingBottom: FLOATING_TAB_CLEARANCE },
  page: { paddingHorizontal: AppSpace.page },
  areaOuter: { paddingHorizontal: AppSpace.page - AppSpace.x2 },
  area: { flexDirection: 'row', alignItems: 'center', padding: AppSpace.x2 },
  areaText: { flexShrink: 1, marginLeft: AppSpace.x2, marginRight: AppSpace.x1 },
  chips: { paddingHorizontal: AppSpace.page },
  count: { color: colors.textSecondary, paddingHorizontal: AppSpace.page, paddingTop: AppSpace.x2, paddingBottom: AppSpace.x3 },
  skeleton: { paddingHorizontal: AppSpace.page, paddingTop: AppSpace.x4, paddingBottom: AppSpace.x6 },
});
