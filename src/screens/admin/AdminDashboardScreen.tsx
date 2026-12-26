import React from 'react';
import { Pressable as RNPressable, StyleSheet, Text, View } from 'react-native';
import type { UseQueryResult } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

import {
  AppTile,
  ButtonPair,
  Callout,
  EmptyState,
  FadeInUp,
  PageTitle,
  PrimaryButton,
  SecondaryButton,
  showAppToast,
  SkeletonList,
  StatusPill,
  TabPage,
  TileGroup,
} from '../../components/ui';
import { useAdminActiveJobs, useAdminDisputes, useAdminMetrics, useAdminPending } from '../../hooks/queries';
import type { AdminTabParamList, RootNavigation } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { adminService } from '../../services/sharedServices';
import { AppIcons, AppRadius, AppSize, AppSpace, cardDepth, colors, text } from '../../theme';
import type { AdminMetrics, CJob, PendingPlumber, Review } from '../../types/models';
import { timeAgo } from '../../utils/format';
import { AdminBell } from './components/AdminBell';
import { AdminMenu } from './components/AdminMenu';
import { BarChart, ChartCard, Donut, HBarList, StackedBar, StatCard } from '../../components/shared/Charts';

type AdminTabNav = BottomTabNavigationProp<AdminTabParamList>;

const STATUS_COLORS = {
  open: colors.primary,
  hiredPending: '#F2D45C',
  hired: colors.primaryInk,
  closed: '#CFC8B0',
  expired: '#F4B48F',
};

// ── Overview ───────────────────────────────────────────────────────────────

/** The admin's first tab: who is signed in, headline numbers and charts. */
export function AdminOverviewTab() {
  const tabs = useNavigation<AdminTabNav>();
  const metrics = useAdminMetrics();
  const m = metrics.data;

  return (
    <TabPage refreshing={metrics.isRefetching} onRefresh={metrics.refetch}>
      <PageTitle title="Dashboard" trailing={<View style={{ flexDirection: 'row', alignItems: 'center', gap: AppSpace.x3 }}><AdminBell /><AdminMenu /></View>} />
      {metrics.error && !m ? (
        <EmptyState icon={AppIcons.offline} message={friendlyError(metrics.error)} actionLabel="Try again" onAction={() => metrics.refetch()} />
      ) : !m ? (
        <SkeletonList count={4} />
      ) : (
        <Overview m={m} onPlumbers={() => tabs.navigate('AdminPlumbersTab')} onDisputes={() => tabs.navigate('AdminDisputesTab')} />
      )}
    </TabPage>
  );
}

function Overview({ m, onPlumbers, onDisputes }: { m: AdminMetrics; onPlumbers: () => void; onDisputes: () => void }) {
  const days = m.jobsByDay.map((d) => ({ label: String(Number(d.date.slice(8, 10))), value: d.count }));
  const week = m.jobsByDay.slice(-7).reduce((s, d) => s + d.count, 0);

  return (
    <View style={{ gap: AppSpace.cardGap }}>
      <FadeInUp delay={80} style={styles.statRow}>
        <StatCard label="Jobs today" value={String(m.jobsToday)} hint={`${week} this week`} />
        <StatCard label="Emergencies" value={String(m.emergencyOpen)} hint="open now" />
      </FadeInUp>
      <FadeInUp delay={140} style={styles.statRow}>
        <RNPressable style={styles.flex} onPress={onPlumbers} accessibilityRole="button" accessibilityLabel="Open plumbers to check">
          <StatCard label="Plumbers to check" value={String(m.plumbers.pending)} hint="review now" />
        </RNPressable>
        <RNPressable style={styles.flex} onPress={onDisputes} accessibilityRole="button" accessibilityLabel="Open disputes">
          <StatCard label="Open disputes" value={String(m.openDisputes)} hint={m.openDisputes ? 'settle now' : undefined} />
        </RNPressable>
      </FadeInUp>
      <FadeInUp delay={200} style={styles.statRow}>
        <StatCard label="Customers" value={String(m.customers)} />
        <StatCard label="Hire rate" value={`${m.hireRatePct}%`} hint={`${m.jobs30d} in 30d`} />
      </FadeInUp>

      <FadeInUp delay={260}>
        <ChartCard title="Jobs posted" caption="Last 14 days. Today is the dark bar.">
          <BarChart data={days} />
        </ChartCard>
      </FadeInUp>

      <FadeInUp delay={320}>
        <ChartCard title="Job status" caption="Every job on the platform">
          <Donut
            centerLabel="jobs"
            segments={[
              { label: 'Open', value: m.jobStatus.open, color: STATUS_COLORS.open },
              { label: 'Hire to confirm', value: m.jobStatus.hiredPending, color: STATUS_COLORS.hiredPending },
              { label: 'Hired', value: m.jobStatus.hired, color: STATUS_COLORS.hired },
              { label: 'Closed', value: m.jobStatus.closed, color: STATUS_COLORS.closed },
              { label: 'Expired', value: m.jobStatus.expired, color: STATUS_COLORS.expired },
            ]}
          />
        </ChartCard>
      </FadeInUp>

      <FadeInUp delay={380}>
        <ChartCard title="Top categories" caption="Jobs posted in the last 30 days">
          {m.topCategories.length === 0 ? (
            <Text style={[text.bodyMedium, styles.muted]}>No jobs in the last 30 days.</Text>
          ) : (
            <HBarList items={m.topCategories.map((c) => ({ label: c.name, value: c.count }))} />
          )}
        </ChartCard>
      </FadeInUp>

      <FadeInUp delay={440}>
        <ChartCard title="Plumbers" caption={`${m.plumbers.approved + m.plumbers.pending + m.plumbers.rejected} signed up`}>
          <StackedBar
            segments={[
              { label: 'Approved', value: m.plumbers.approved, color: colors.primaryInk },
              { label: 'Being checked', value: m.plumbers.pending, color: '#F2D45C' },
              { label: 'Rejected', value: m.plumbers.rejected, color: colors.emergency },
            ]}
          />
          <View style={{ height: AppSpace.x5 }} />
          <Text style={text.titleSmall}>Memberships</Text>
          <Text style={[text.bodySmall, styles.muted, { marginBottom: AppSpace.x3 }]}>
            {`Approved plumbers · ${m.trialConversionPct}% of free months now paying`}
          </Text>
          <StackedBar
            segments={[
              { label: 'Paying', value: m.subscriptions.active, color: colors.primary },
              { label: 'Free month', value: m.subscriptions.trialing, color: '#CFC8B0' },
              { label: 'Past due', value: m.subscriptions.pastDue, color: '#F4B48F' },
              { label: 'Cancelled', value: m.subscriptions.cancelled, color: colors.textTertiary },
            ]}
          />
        </ChartCard>
      </FadeInUp>

      <Text style={[text.bodySmall, styles.updated]}>
        {/* "Just now" reads as a sentence start elsewhere; mid-sentence it's lower case. */}
        {`Updated ${timeAgo(m.updatedAt).replace('Just now', 'just now')}`}
      </Text>
    </View>
  );
}

// ── Plumbers to check ─────────────────────────────────────────────────────

export function AdminPlumbersTab() {
  const navigation = useNavigation<RootNavigation>();
  const query = useAdminPending();
  return (
    <QueryPage title="Plumbers to check" query={query} countLabel={(n) => `${n} waiting, oldest first`} emptyLabel="Nothing waiting for review"
      trailing={<PrimaryButton label="Add" icon={AppIcons.invite} expand={false} onPress={() => navigation.navigate('AdminAddPlumber')} />}>
      {(list) => (
        <TileGroup>
          {list.map((p) => (
            <AppTile
              key={p.id}
              icon={AppIcons.idCard}
              tone="yellow"
              label={p.displayName || p.id}
              subtitle={plumberLine(p)}
              badge={p.hasPhotoId ? undefined : <StatusPill label="No ID" tone="warning" />}
              onPress={() => navigation.navigate('AdminPlumberCheck', { plumberId: p.id })}
            />
          ))}
        </TileGroup>
      )}
    </QueryPage>
  );
}

function plumberLine(p: PendingPlumber) {
  return [p.businessName ?? '', p.baseTown, p.gasSafeNumber ? `Gas Safe ${p.gasSafeNumber}` : '', `Joined ${timeAgo(p.createdAt)}`]
    .filter((s) => s.length > 0)
    .join(' · ');
}

// ── Live jobs ─────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<string, string> = { open: 'Open', hiredPending: 'Hire to confirm', hired: 'Hired' };

export function AdminJobsTab() {
  const query = useAdminActiveJobs();
  return (
    <QueryPage title="Live jobs" query={query} countLabel={(n) => `${n} open or in progress`} emptyLabel="No active jobs">
      {(list) => (
        <TileGroup>
          {list.map((j) => {
            const replies = j.responders?.length ?? 0;
            return (
              <AppTile
                key={j.id}
                icon={j.isEmergency ? AppIcons.emergency : AppIcons.newJob}
                tone={j.isEmergency ? 'negative' : j.status === 'open' ? 'green' : 'sand'}
                label={j.title || j.categoryName}
                subtitle={`${j.areaLabel} · ${replies} repl${replies === 1 ? 'y' : 'ies'} · ${j.notifiedCount ?? 0} alerted · ${timeAgo(j.createdAt)}`}
                badge={<StatusPill label={STATUS_LABEL[j.status] ?? j.status} tone={j.status === 'open' ? 'success' : 'neutral'} />}
                chevron={false}
              />
            );
          })}
        </TileGroup>
      )}
    </QueryPage>
  );
}

// ── Disputes ──────────────────────────────────────────────────────────────

export function AdminDisputesTab() {
  const query = useAdminDisputes();
  return (
    <QueryPage title="Disputes" query={query} countLabel={(n) => `${n} review${n === 1 ? '' : 's'} disputed by plumbers`} emptyLabel="No open disputes">
      {(list) => (
        <View style={{ gap: AppSpace.cardGap }}>
          {list.map((r) => (
            <DisputeItem key={r.id} review={r} onDone={() => query.refetch()} />
          ))}
        </View>
      )}
    </QueryPage>
  );
}

function DisputeItem({ review: r, onDone }: { review: Review; onDone: () => void }) {
  const resolve = async (remove: boolean) => {
    try {
      await adminService.resolveDispute(r.id, remove);
      showAppToast(remove ? 'Review removed' : 'Review kept');
      onDone();
    } catch (e) {
      showAppToast(friendlyError(e));
    }
  };

  return (
    <View style={styles.card}>
      <Text style={text.titleSmall}>{`${r.overall ?? '-'}/10 · ${r.jobTitle}`}</Text>
      <Text style={[text.bodyLarge, { marginTop: AppSpace.x1 }]}>{r.text}</Text>
      <View style={{ height: AppSpace.x3 }} />
      <Callout tone="warning" icon={AppIcons.report} text={`Plumber says: ${r.disputeReason || 'no reason given'}`} />
      <View style={{ height: AppSpace.x3 }} />
      <ButtonPair
        secondary={<SecondaryButton label="Remove review" onCard onPress={() => resolve(true)} />}
        primary={<SecondaryButton label="Keep review" onCard onPress={() => resolve(false)} />}
      />
    </View>
  );
}

// ── Shared ────────────────────────────────────────────────────────────────

/** A tab page from one list query: title, count, pull-to-refresh, skeleton, error and empty states. */
function QueryPage<T>({
  title,
  query,
  countLabel,
  emptyLabel,
  trailing,
  children,
}: {
  title: string;
  trailing?: React.ReactNode;
  query: UseQueryResult<T[]>;
  countLabel: (n: number) => string;
  emptyLabel: string;
  children: (list: T[]) => React.ReactNode;
}) {
  const { data, error, isRefetching, refetch } = query;
  return (
    <TabPage refreshing={isRefetching} onRefresh={refetch}>
      <PageTitle title={title} trailing={trailing} intro={data && data.length > 0 ? countLabel(data.length) : undefined} />
      {error && !data ? (
        <EmptyState icon={AppIcons.offline} message={friendlyError(error)} actionLabel="Try again" onAction={() => refetch()} />
      ) : !data ? (
        <SkeletonList count={4} />
      ) : data.length === 0 ? (
        <EmptyState icon={AppIcons.empty} message={emptyLabel} />
      ) : (
        <FadeInUp>{children(data)}</FadeInUp>
      )}
    </TabPage>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  muted: { color: colors.textTertiary },
  card: { padding: AppSpace.card, backgroundColor: colors.surfaceMuted, borderRadius: AppRadius.card, ...cardDepth },
  row: { flexDirection: 'row', alignItems: 'center' },
  who: { flex: 1, marginLeft: AppSpace.x4 },
  pillRow: { flexDirection: 'row' },
  statRow: { flexDirection: 'row', gap: AppSpace.cardGap },
  updated: { color: colors.textTertiary, textAlign: 'center', marginTop: AppSpace.x2 },
});
