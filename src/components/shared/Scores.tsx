import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { REVIEW_QUESTIONS } from '../../constants/reviewQuestions';
import type { Review } from '../../types/models';
import { AppIcons, AppRadius, AppSize, AppSpace, cardDepth, colors, text } from '../../theme';
import { shortDate } from '../../utils/format';
import { Pressable, StatusPill } from '../ui';

/**
 * Pick a score from 1 to 10. Two rows of five on a phone, so every number is
 * a full-size target; one row on wider screens.
 */
export function ScorePicker({ value, onChange, low, high }: { value: number; onChange: (v: number) => void; low?: string; high?: string }) {
  const [width, setWidth] = useState(0);
  const gap = AppSpace.x2;
  const perRow = width >= 10 * AppSize.tapTarget + 9 * gap ? 10 : 5;
  const cell = width > 0 ? (width - (perRow - 1) * gap) / perRow : AppSize.tapTarget;
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View style={[styles.wrap, { gap }]}>
        {Array.from({ length: 10 }, (_, k) => k + 1).map((i) => {
          const on = i === value;
          return (
            <Pressable
              key={i}
              onPress={() => onChange(i)}
              color={on ? colors.primary : colors.surfaceMuted}
              borderRadius={AppRadius.control}
              style={{ width: cell, height: AppSize.tapTarget, alignItems: 'center', justifyContent: 'center' }}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${i} out of 10`}>
              <Text style={[text.labelLarge, { color: on ? colors.onPrimary : colors.textPrimary }]}>{i}</Text>
            </Pressable>
          );
        })}
      </View>
      {low || high ? (
        <View style={styles.ends} importantForAccessibility="no-hide-descendants">
          <Text style={[text.bodySmall, { color: colors.textTertiary }]}>{low ?? ''}</Text>
          <Text style={[text.bodySmall, { color: colors.textTertiary }]}>{high ?? ''}</Text>
        </View>
      ) : null}
    </View>
  );
}

/**
 * A plumber's score: "★ 8.6 / 10 · 12 reviews". Scores of 8 and above sit on
 * green; anything lower is neutral, never red.
 */
export function ScoreBadge({ score, count }: { score: number | null | undefined; count?: number }) {
  if (score == null || count === 0) return <StatusPill label="New to Plumb Direct" icon={AppIcons.verified} />;
  const great = score >= 8;
  const fg = great ? colors.onSuccessSoft : colors.textPrimary;
  const reviews = count == null ? '' : `${count} review${count === 1 ? '' : 's'}`;
  const Star = AppIcons.star;
  return (
    <View
      style={styles.badgeRow}
      accessible
      accessibilityLabel={`Scored ${score.toFixed(1)} out of 10${count == null ? '' : ` from ${reviews}`}`}>
      <View style={[styles.badge, { backgroundColor: great ? colors.successSoft : colors.surfacePressed }]}>
        <Star size={AppSize.iconXs} color={fg} />
        <Text style={[text.labelMedium, { color: fg, marginLeft: AppSpace.x1 }]}>{score.toFixed(1)}</Text>
      </View>
      <Text style={[text.bodySmall, { color: colors.textSecondary, marginLeft: AppSpace.x2, flexShrink: 1 }]}>
        {count == null ? '/ 10' : `/ 10 · ${reviews}`}
      </Text>
    </View>
  );
}

export function ReviewCard({ review: r, footer }: { review: Review; footer?: React.ReactNode }) {
  const who = `${r.customerFirstName || 'A customer'}${r.areaLabel ? `, ${r.areaLabel}` : ''}`;
  const ThumbsUp = AppIcons.interested;
  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <ScoreBadge score={r.overall} />
        <Text style={[text.bodySmall, { color: colors.textTertiary }]}>{shortDate(r.createdAt)}</Text>
      </View>
      <Text style={[text.titleSmall, { marginTop: AppSpace.x3 }]}>{r.jobTitle}</Text>
      <Text style={[text.bodyLarge, { marginTop: AppSpace.x1 }]}>{r.text}</Text>
      <View style={[styles.wrap, { gap: AppSpace.x2, marginTop: AppSpace.x3 }]}>
        {REVIEW_QUESTIONS.filter((q) => r.scores[q.id] != null).map((q) => (
          <StatusPill key={q.id} label={`${q.title.split(' ')[0]} ${r.scores[q.id]}`} />
        ))}
      </View>
      <View style={[styles.badgeRow, { marginTop: AppSpace.x3 }]}>
        <Text style={[text.bodySmall, { color: colors.textSecondary, flexShrink: 1 }]}>{who}</Text>
        {r.recommend ? (
          <>
            <ThumbsUp size={AppSize.iconXs} color={colors.success} style={{ marginLeft: AppSpace.x2 }} />
            <Text style={[text.labelMedium, { color: colors.onSuccessSoft, marginLeft: AppSpace.x1 }]}>Recommends</Text>
          </>
        ) : null}
      </View>
      {r.status === 'disputed' ? (
        <View style={{ marginTop: AppSpace.x3 }}>
          <StatusPill label="Under review by Plumb Direct" tone="warning" icon={AppIcons.pending} />
        </View>
      ) : null}
      {r.plumberResponse ? (
        <View style={styles.reply}>
          <Text style={[text.labelMedium, { color: colors.textSecondary }]}>Reply</Text>
          <Text style={[text.bodyMedium, { marginTop: AppSpace.x1 }]}>{r.plumberResponse}</Text>
        </View>
      ) : null}
      {footer}
    </View>
  );
}

/** Averages each question across `reviews`, as thin dark bars. */
export function ScoreBreakdown({ reviews }: { reviews: Review[] }) {
  const live = reviews.filter((r) => r.status === 'live');
  if (live.length === 0) return null;
  return (
    <View style={{ marginBottom: AppSpace.x4 }}>
      {REVIEW_QUESTIONS.map((q) => {
        const vals = live.map((r) => r.scores[q.id]).filter((v): v is number => typeof v === 'number');
        const avg = vals.length === 0 ? 0 : vals.reduce((a, b) => a + b, 0) / vals.length;
        return (
          <View key={q.id} style={styles.barRow} accessible accessibilityLabel={`${q.title}: ${avg.toFixed(1)} out of 10`}>
            <Text style={[text.bodyMedium, { flex: 5 }]}>{q.title}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${(avg / 10) * 100}%` }]} />
            </View>
            <Text style={[text.labelMedium, { width: AppSpace.x10, textAlign: 'right' }]}>{avg.toFixed(1)}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  ends: { flexDirection: 'row', justifyContent: 'space-between', marginTop: AppSpace.x2 },
  badgeRow: { flexDirection: 'row', alignItems: 'center' },
  badge: {
    minHeight: AppSize.pill,
    paddingHorizontal: AppSpace.x2,
    borderRadius: AppRadius.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  card: { marginBottom: AppSpace.cardGap, padding: AppSpace.card, backgroundColor: colors.surfaceMuted, borderRadius: AppRadius.card, ...cardDepth },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  reply: { marginTop: AppSpace.x3, padding: AppSpace.x3, backgroundColor: colors.canvas, borderRadius: AppRadius.control },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: AppSpace.x3 },
  barTrack: { flex: 4, height: AppSpace.x1, borderRadius: AppRadius.pill, backgroundColor: colors.surfacePressed, overflow: 'hidden' },
  barFill: { height: AppSpace.x1, backgroundColor: colors.textPrimary },
});
