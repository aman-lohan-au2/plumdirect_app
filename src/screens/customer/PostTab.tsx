import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';

import { CustomerDashboardHeader } from '../../components/shared/DashboardHeader';
import {
  AppTextField,
  Callout,
  FeatureRow,
  PageTitle,
  Pressable,
  SectionHeader,
} from '../../components/ui';
import { CATEGORIES, type CCategory } from '../../constants/categories';
import { AppIcons, AppSize, AppSpace, cardDepth, colors, emergencyDepth, text } from '../../theme';
import { CustomerStats } from './components/CustomerStats';
import { useStartPostJob } from './components/customerSession';
import { TabScroll } from './components/TabScroll';
import type { CustomerTabParamList } from '../../navigation/types';

/** First tab: pick what needs fixing. */
export default function PostTab() {
  const [query, setQuery] = useState('');
  const startPostJob = useStartPostJob();
  const scroller = useRef<ScrollView>(null);
  const typesY = useRef(0);
  // The + in the bottom bar opens this tab with a new scrollToTypes value: jump to the job types
  const scrollToTypes = useRoute<RouteProp<CustomerTabParamList, 'PostTab'>>().params?.scrollToTypes;
  useEffect(() => {
    if (!scrollToTypes) return;
    scroller.current?.scrollTo({ y: Math.max(0, typesY.current - AppSpace.x4), animated: true });
  }, [scrollToTypes]);
  const q = query.trim().toLowerCase();
  const cats = CATEGORIES.filter((c) => q.length === 0 || `${c.name} ${c.blurb}`.toLowerCase().includes(q));

  return (
    <TabScroll scrollRef={scroller}>
      <CustomerDashboardHeader />
      <PageTitle title="What needs fixing?" />
      <AppTextField
        placeholder="Search, e.g. boiler, toilet, tap"
        icon={AppIcons.search}
        returnKeyType="search"
        value={query}
        onChangeText={setQuery}
      />
      <View style={{ height: AppSpace.x4 }} />
      <EmergencyCard onPress={() => startPostJob('leaks', true)} />
      <CustomerStats />
      <View style={{ height: AppSpace.x8 }} onLayout={(e) => { typesY.current = e.nativeEvent.layout.y; }} />
      {cats.length > 0 ? (
        <>
          <SectionHeader title="Choose the type of job" />
          <View style={{ height: AppSpace.x4 }} />
        </>
      ) : (
        <View style={{ marginBottom: AppSpace.x3 }}>
          <Callout
            icon={AppIcons.noResults}
            text="We couldn't find that. Pick Something else and describe the job in your own words."
            actionLabel="Something else"
            onAction={() => startPostJob('other')}
          />
        </View>
      )}
      <CategoryGrid cats={cats} onPick={(c) => startPostJob(c.id)} />
      <View style={{ height: AppSpace.x10 }} />
      <SectionHeader title="Why use Plumb Direct?" />
      <View style={{ height: AppSpace.x4 }} />
      <FeatureRow icon={AppIcons.money} iconColor={colors.success} title="Free to post" text="No fees and no obligation to hire." />
      <FeatureRow
        icon={AppIcons.verified}
        iconColor={colors.success}
        title="Checked plumbers"
        text="Mobile, email and photo ID checked. Gas jobs only go to Gas Safe engineers."
      />
      <FeatureRow
        icon={AppIcons.star}
        iconColor={colors.success}
        title="Honest reviews"
        text="Scored out of 10 on 5 questions by customers who hired them."
      />
    </TabScroll>
  );
}

function EmergencyCard({ onPress }: { onPress: () => void }) {
  const Emergency = AppIcons.emergency;
  const Chevron = AppIcons.chevronRight;
  return (
    <Pressable
      onPress={onPress}
      color={colors.emergencySoft}
      style={styles.emergencyCard}
      accessibilityLabel="Plumbing emergency? Burst pipe, flooding or no water. Sent straight to nearby plumbers.">
      <View style={styles.emergencyIcon}>
        <Emergency size={AppSize.iconLg} color={colors.onEmergency} />
      </View>
      <View style={styles.emergencyBody}>
        <Text style={text.titleMedium}>Plumbing emergency?</Text>
        <Text style={[text.bodyMedium, styles.secondary, { marginTop: AppSpace.x1 / 2 }]}>
          Burst pipe, flooding or no water. Sent straight to nearby plumbers.
        </Text>
      </View>
      <Chevron size={AppSize.iconSm} color={colors.textTertiary} style={{ marginLeft: AppSpace.x2 }} />
    </Pressable>
  );
}

/**
 * Category tiles, two across on phones and more on wider screens. Rows size
 * to their content, so tiles grow with the text size setting.
 */
function CategoryGrid({ cats, onPick }: { cats: CCategory[]; onPick: (c: CCategory) => void }) {
  const [width, setWidth] = useState(0);
  const columns = width >= 900 ? 4 : width >= 560 ? 3 : 2;
  const rows: CCategory[][] = [];
  for (let start = 0; start < cats.length; start += columns) rows.push(cats.slice(start, start + columns));

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {rows.map((row, r) => (
        <View key={row[0].id} style={[styles.gridRow, r < rows.length - 1 ? styles.rowGap : null]}>
          {Array.from({ length: columns }, (_, k) => {
            const cat = row[k];
            return (
              <React.Fragment key={cat?.id ?? `empty-${k}`}>
                {k > 0 ? <View style={{ width: AppSpace.cardGap }} /> : null}
                {cat ? <CategoryTile cat={cat} onPress={() => onPick(cat)} /> : <View style={styles.flex} />}
              </React.Fragment>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function CategoryTile({ cat, onPress }: { cat: CCategory; onPress: () => void }) {
  const Icon = cat.icon;
  return (
    <Pressable
      onPress={onPress}
      color={colors.surfaceMuted}
      containerStyle={styles.flex}
      style={styles.tile}
      accessibilityLabel={`${cat.name}. ${cat.blurb}`}>
      <View style={styles.tileIcon}>
        <Icon size={AppSize.icon} color={colors.textPrimary} />
      </View>
      <Text numberOfLines={3} style={[text.titleSmall, { marginTop: AppSpace.x3 }]}>
        {cat.name}
      </Text>
      <Text numberOfLines={3} style={[text.bodySmall, styles.secondary, { marginTop: AppSpace.x1 }]}>
        {cat.blurb}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  secondary: { color: colors.textSecondary },
  emergencyCard: { flexDirection: 'row', alignItems: 'center', padding: AppSpace.card, ...emergencyDepth },
  emergencyIcon: {
    width: AppSize.avatar,
    height: AppSize.avatar,
    borderRadius: AppSize.avatar / 2,
    backgroundColor: colors.emergency,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emergencyBody: { flex: 1, marginLeft: AppSpace.x4 },
  gridRow: { flexDirection: 'row', alignItems: 'stretch' },
  rowGap: { marginBottom: AppSpace.cardGap },
  tile: { flex: 1, padding: AppSpace.x4, ...cardDepth },
  tileIcon: {
    width: AppSize.tapTarget - AppSpace.x2,
    height: AppSize.tapTarget - AppSpace.x2,
    borderRadius: (AppSize.tapTarget - AppSpace.x2) / 2,
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
