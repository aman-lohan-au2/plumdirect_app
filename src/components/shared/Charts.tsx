import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { BadgeTone } from '../ui';
import { AppFont, AppIcon, AppRadius, AppSpace, cardDepth, colors, text } from '../../theme';

/** Grows from 0 to 1 once, after `delay` ms. Drives bar heights and widths. */
function useGrow(delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.timing(v, { toValue: 1, duration: 700, delay, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [v, delay]);
  return v;
}

/** A white rounded card with a title row, the frame for every chart. */
export function ChartCard({ title, caption, children }: { title: string; caption?: string; children: React.ReactNode }) {
  return (
    <View style={styles.card}>
      <Text style={text.titleMedium}>{title}</Text>
      {caption ? <Text style={[text.bodySmall, styles.muted]}>{caption}</Text> : null}
      <View style={{ height: AppSpace.x4 }} />
      {children}
    </View>
  );
}

/** Bento stat card: clean title at top-left, editorial serif metric + inline hint at bottom-left. */
export function StatCard({
  label,
  value,
  hint,
}: {
  icon?: AppIcon;
  tone?: BadgeTone;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}${hint ? `, ${hint}` : ''}`}>
      <Text style={styles.statLabel} numberOfLines={2}>
        {label}
      </Text>
      <View style={styles.statBottom}>
        <Text style={styles.statNumber} numberOfLines={1}>
          {value}
        </Text>
        {hint ? (
          <Text style={[text.bodySmall, styles.statHint]} numberOfLines={1}>
            {hint}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** Vertical bars, one per day. The last bar (today) is darker. */
export function BarChart({ data, height = 140 }: { data: { label: string; value: number }[]; height?: number }) {
  const grow = useGrow(150);
  const max = Math.max(1, ...data.map((d) => d.value));
  const last = data.length - 1;
  return (
    <View accessible accessibilityLabel={`Jobs per day: ${data.map((d) => `${d.label} ${d.value}`).join(', ')}`}>
      <View style={[styles.bars, { height }]}>
        {[1, 0.5].map((f) => (
          <View key={f} style={[styles.gridLine, { bottom: height * f - 1 }]}>
            <Text style={[text.labelSmall, styles.gridLabel]}>{Math.round(max * f)}</Text>
          </View>
        ))}
        {data.map((d, i) => {
          const h = Math.max(d.value === 0 ? 3 : 8, (d.value / max) * (height - 18));
          return (
            <View key={d.label + i} style={styles.barSlot}>
              {d.value > 0 && (i === last || d.value === max) ? (
                <Text style={[text.labelSmall, styles.barValue]}>{d.value}</Text>
              ) : null}
              <Animated.View
                style={[
                  styles.bar,
                  {
                    height: grow.interpolate({ inputRange: [0, 1], outputRange: [0, h] }),
                    backgroundColor: i === last ? colors.primaryInk : d.value === 0 ? colors.divider : colors.primary,
                  },
                ]}
              />
            </View>
          );
        })}
      </View>
      <View style={styles.axis}>
        {data.map((d, i) => (
          <Text key={d.label + i} style={[text.labelSmall, styles.axisLabel]}>
            {data.length <= 8 || i % 2 === last % 2 ? d.label : ''}
          </Text>
        ))}
      </View>
    </View>
  );
}

export type Segment = { label: string; value: number; color: string };

/** A ring split by share, with the total in the middle and a legend beside it. */
export function Donut({ segments, centerLabel, size = 128, stroke = 16 }: { segments: Segment[]; centerLabel: string; size?: number; stroke?: number }) {
  const spin = useGrow(200);
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <View style={styles.donutRow} accessible accessibilityLabel={`${centerLabel}: ${segments.map((s) => `${s.label} ${s.value}`).join(', ')}`}>
      <Animated.View
        style={{
          width: size,
          height: size,
          opacity: spin,
          transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] }) }],
        }}>
        <Svg width={size} height={size}>
          <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
            <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.divider} strokeWidth={stroke} fill="none" />
            {total > 0
              ? segments.map((s) => {
                  const len = (s.value / total) * c;
                  const el = (
                    <Circle
                      key={s.label}
                      cx={size / 2}
                      cy={size / 2}
                      r={r}
                      stroke={s.color}
                      strokeWidth={stroke}
                      fill="none"
                      strokeDasharray={`${Math.max(0, len - 2)} ${c}`}
                      strokeDashoffset={-offset}
                    />
                  );
                  offset += len;
                  return el;
                })
              : null}
          </G>
        </Svg>
        <View style={[StyleSheet.absoluteFill, styles.donutCenter]}>
          <Text style={text.headlineSmall}>{total}</Text>
          <Text style={[text.labelSmall, styles.muted]}>{centerLabel}</Text>
        </View>
      </Animated.View>
      <View style={styles.legend}>
        {segments.map((s) => (
          <View key={s.label} style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: s.color }]} />
            <Text style={[text.bodySmall, styles.flex]} numberOfLines={1}>
              {s.label}
            </Text>
            <Text style={text.labelMedium}>{s.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Horizontal bars, longest first, each with its count. */
export function HBarList({ items, color = colors.primary }: { items: { label: string; value: number }[]; color?: string }) {
  const grow = useGrow(250);
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <View style={{ gap: AppSpace.x3 }}>
      {items.map((it) => (
        <View key={it.label} accessible accessibilityLabel={`${it.label}: ${it.value}`}>
          <View style={styles.hHead}>
            <Text style={[text.bodyMedium, styles.flex]} numberOfLines={1}>
              {it.label}
            </Text>
            <Text style={text.labelMedium}>{it.value}</Text>
          </View>
          <View style={styles.hTrack}>
            <Animated.View
              style={[
                styles.hFill,
                {
                  backgroundColor: color,
                  width: grow.interpolate({ inputRange: [0, 1], outputRange: ['0%', `${(it.value / max) * 100}%`] }),
                },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

/** One bar split into coloured parts, for a quick share at a glance. */
export function StackedBar({ segments }: { segments: Segment[] }) {
  const grow = useGrow(300);
  const total = segments.reduce((s, x) => s + x.value, 0);
  return (
    <View>
      <Animated.View style={[styles.stack, { opacity: grow }]}>
        {total === 0 ? <View style={[styles.flex, { backgroundColor: colors.divider }]} /> : null}
        {segments.map((s) => (s.value > 0 ? <View key={s.label} style={{ flex: s.value, backgroundColor: s.color }} /> : null))}
      </Animated.View>
      <View style={styles.stackLegend}>
        {segments.map((s) => (
          <View key={s.label} style={styles.legendInline}>
            <View style={[styles.dot, { backgroundColor: s.color }]} />
            <Text style={[text.bodySmall, styles.muted]}>{`${s.label} ${s.value}`}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  muted: { color: colors.textTertiary },
  card: { backgroundColor: colors.surfaceMuted, borderRadius: 20, ...cardDepth, padding: AppSpace.card + 2 },
  stat: {
    flex: 1,
    minHeight: 136,
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 20,
    ...cardDepth,
    paddingHorizontal: AppSpace.card + 2,
    paddingTop: AppSpace.card,
    paddingBottom: AppSpace.card - 2,
  },
  statLabel: {
    fontFamily: AppFont.medium,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.15,
    color: colors.textPrimary,
  },
  statBottom: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    columnGap: 6,
    rowGap: 2,
    marginTop: AppSpace.x4,
  },
  statNumber: {
    fontFamily: AppFont.serif,
    fontSize: 44,
    lineHeight: 46,
    letterSpacing: -1,
    color: colors.textPrimary,
  },
  statHint: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  gridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: colors.divider },
  gridLabel: { position: 'absolute', right: 0, top: -14, color: colors.textTertiary },
  barSlot: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 6 },
  barValue: { color: colors.textPrimary, marginBottom: 2 },
  axis: { flexDirection: 'row', gap: 4, marginTop: AppSpace.x2 },
  axisLabel: { flex: 1, textAlign: 'center', color: colors.textTertiary },
  donutRow: { flexDirection: 'row', alignItems: 'center', gap: AppSpace.x5 },
  donutCenter: { alignItems: 'center', justifyContent: 'center' },
  legend: { flex: 1, gap: AppSpace.x2 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: AppSpace.x2 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  hHead: { flexDirection: 'row', alignItems: 'center', marginBottom: AppSpace.x1 },
  hTrack: { height: 10, borderRadius: AppRadius.pill, backgroundColor: colors.canvas, overflow: 'hidden' },
  hFill: { height: '100%', borderRadius: AppRadius.pill },
  stack: { flexDirection: 'row', height: 14, borderRadius: AppRadius.pill, overflow: 'hidden', gap: 2 },
  stackLegend: { flexDirection: 'row', flexWrap: 'wrap', gap: AppSpace.x3, marginTop: AppSpace.x3 },
  legendInline: { flexDirection: 'row', alignItems: 'center', gap: AppSpace.x1 + 2 },
});
