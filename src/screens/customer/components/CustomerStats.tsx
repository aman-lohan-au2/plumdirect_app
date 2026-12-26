import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BarChart, ChartCard, Donut, HBarList, StatCard } from '../../../components/shared/Charts';
import { FadeInUp, SectionHeader } from '../../../components/ui';
import { useCustomerJobs } from '../../../hooks/queries';
import { AppIcons, AppSpace, colors, text } from '../../../theme';
import { interestedOf, isActiveJob } from '../../../utils/jobs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const STATUS = [
  { key: 'open', label: 'Waiting for plumbers', color: colors.primary },
  { key: 'hiredPending', label: 'Confirm your hire', color: '#F2D45C' },
  { key: 'hired', label: 'Plumber hired', color: colors.primaryInk },
  { key: 'closed', label: 'Finished', color: '#CFC8B0' },
  { key: 'expired', label: 'Ran out of time', color: '#F4B48F' },
] as const;

const short = (s: string) => (s.length > 22 ? `${s.slice(0, 21)}…` : s);

/**
 * "Your jobs at a glance" for the customer dashboard: four plain numbers, a
 * bar chart of jobs posted each month, where every job stands, and how many
 * plumbers replied to each recent job. Hidden until the first job is posted.
 */
export function CustomerStats() {
  const { data: jobs } = useCustomerJobs();
  if (!jobs || jobs.length === 0) return null;

  const active = jobs.filter(isActiveJob);
  const toRead = active.reduce((n, j) => n + interestedOf(j).length, 0);
  const hired = jobs.filter((j) => j.status === 'hired').length;

  // Jobs posted in each of the last 6 months, this month last.
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { y: d.getFullYear(), m: d.getMonth(), label: MONTHS[d.getMonth()], value: 0 };
  });
  for (const j of jobs) {
    if (!j.createdAt) continue;
    const d = new Date(j.createdAt);
    const slot = months.find((x) => x.y === d.getFullYear() && x.m === d.getMonth());
    if (slot) slot.value += 1;
  }

  const segments = STATUS.map((s) => ({ label: s.label, color: s.color, value: jobs.filter((j) => j.status === s.key).length })).filter(
    (s) => s.value > 0,
  );

  const recent = [...jobs]
    .sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')))
    .slice(0, 4)
    .map((j) => ({ label: short(j.title || j.categoryName), value: j.responders.filter((r) => r.status === 'interested' || r.status === 'shortlisted').length }));

  return (
    <View style={styles.wrap}>
      <SectionHeader title="Your jobs at a glance" />
      <View style={{ height: AppSpace.x4 }} />
      <View style={{ gap: AppSpace.cardGap }}>
        <FadeInUp style={styles.row}>
          <StatCard label="Jobs in progress" value={String(active.length)} hint="still open" />
          <StatCard
            label="Replies to read"
            value={String(toRead)}
            hint={toRead > 0 ? 'waiting on you' : 'all caught up'}
          />
        </FadeInUp>
        <FadeInUp delay={60} style={styles.row}>
          <StatCard label="Plumbers hired" value={String(hired)} hint={hired > 0 ? 'booked' : undefined} />
          <StatCard label="Total jobs" value={String(jobs.length)} hint="all time" />
        </FadeInUp>

        <FadeInUp delay={120}>
          <ChartCard title="Jobs you posted" caption="Each month, last 6 months">
            <BarChart data={months.map((m) => ({ label: m.label, value: m.value }))} />
          </ChartCard>
        </FadeInUp>

        <FadeInUp delay={180}>
          <ChartCard title="Where your jobs are" caption="All your jobs, by what happens next">
            <Donut centerLabel="jobs" segments={segments} />
          </ChartCard>
        </FadeInUp>

        <FadeInUp delay={240}>
          <ChartCard title="Replies per job" caption="Plumbers interested in your latest jobs">
            <HBarList items={recent} />
            {recent.every((r) => r.value === 0) ? (
              <Text style={[text.bodySmall, styles.hint]}>No replies yet. Plumbers nearby have been alerted.</Text>
            ) : null}
          </ChartCard>
        </FadeInUp>
      </View>
      <View style={{ height: AppSpace.x10 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: AppSpace.x8 },
  row: { flexDirection: 'row', gap: AppSpace.cardGap },
  hint: { color: colors.textTertiary, marginTop: AppSpace.x3 },
});
