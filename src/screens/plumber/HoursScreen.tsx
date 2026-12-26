import React, { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { AppPage, AppSheet, ChoiceRow, PrimaryButton, Pressable } from '../../components/ui';
import type { RootScreenProps } from '../../navigation/types';
import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import type { PlumberSelf } from '../../types/models';
import { clockTime } from '../../utils/format';
import { DAY_NAMES, hoursOf, hoursToMap, type DayHours } from '../../utils/jobs';
import { useSaveMe } from './components/plumberData';
import { WithMe } from './components/WithMe';

/** Every half hour from 05:00 to 23:00. */
const SLOTS = Array.from({ length: (23 * 60 - 5 * 60) / 30 + 1 }, (_, i) => 5 * 60 + i * 30);

type Picking = { weekday: number; field: 'start' | 'end' };

export default function HoursScreen({ navigation }: RootScreenProps<'Hours'>) {
  return <WithMe title="Working hours">{(me) => <Hours me={me} onDone={() => navigation.goBack()} />}</WithMe>;
}

function Hours({ me, onDone }: { me: PlumberSelf; onDone: () => void }) {
  const saveMe = useSaveMe();
  const [days, setDays] = useState<DayHours[]>(() => hoursOf(me.workingHours));
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState<Picking | null>(null);

  const change = (weekday: number, patch: Partial<DayHours>) =>
    setDays((all) => all.map((d) => (d.weekday === weekday ? { ...d, ...patch } : d)));

  const submit = async () => {
    setBusy(true);
    const ok = await saveMe({ workingHours: hoursToMap(days) }, 'Working hours saved');
    setBusy(false);
    if (ok) onDone();
  };

  const pickedDay = picking ? days.find((d) => d.weekday === picking.weekday) : undefined;
  const options = pickedDay && picking ? SLOTS.filter((m) => (picking.field === 'start' ? m < pickedDay.end : m > pickedDay.start)) : [];
  const dayName = (d: DayHours) => DAY_NAMES[d.weekday - 1];

  return (
    <AppPage
      title="Working hours"
      intro="Outside these hours you won't get normal jobs. Emergency jobs still reach you if emergency alerts are on. UK time."
      bottom={<PrimaryButton label={busy ? 'Saving…' : 'Save'} disabled={busy} onPress={submit} />}>
      {days.map((d) => (
        <View key={d.weekday} style={styles.day}>
          <View style={styles.row}>
            <Text style={[text.titleSmall, styles.flex]} importantForAccessibility="no">
              {dayName(d)}
            </Text>
            <Switch
              accessibilityLabel={dayName(d)}
              value={d.on}
              onValueChange={(v) => change(d.weekday, { on: v })}
              trackColor={{ true: colors.primary, false: colors.surfacePressed }}
              thumbColor={colors.surface}
              ios_backgroundColor={colors.surfacePressed}
            />
          </View>
          {d.on ? (
            <View style={styles.times}>
              <HourPick value={d.start} label={`${dayName(d)} start`} onPress={() => setPicking({ weekday: d.weekday, field: 'start' })} />
              <Text style={[text.bodyMedium, styles.to]}>to</Text>
              <HourPick value={d.end} label={`${dayName(d)} finish`} onPress={() => setPicking({ weekday: d.weekday, field: 'end' })} />
            </View>
          ) : (
            <Text style={[text.bodyMedium, { color: colors.textTertiary }]}>Closed</Text>
          )}
        </View>
      ))}
      <AppSheet
        visible={picking != null}
        title={pickedDay && picking ? `${dayName(pickedDay)} ${picking.field === 'start' ? 'start' : 'finish'}` : ''}
        onClose={() => setPicking(null)}>
        {options.map((m) => (
          <ChoiceRow
            key={m}
            label={clockTime(m)}
            selected={pickedDay != null && picking != null && pickedDay[picking.field] === m}
            onPress={() => {
              if (picking) change(picking.weekday, { [picking.field]: m });
              setPicking(null);
            }}
          />
        ))}
      </AppSheet>
    </AppPage>
  );
}

/** A time chip on white; opens the list of half-hour slots. */
function HourPick({ value, label, onPress }: { value: number; label: string; onPress: () => void }) {
  const Chevron = AppIcons.chevronDown;
  return (
    <Pressable
      onPress={onPress}
      color={colors.canvas}
      borderRadius={AppRadius.control}
      style={styles.pick}
      accessibilityLabel={`${label}, ${clockTime(value)}`}>
      <Text style={text.labelLarge}>{clockTime(value)}</Text>
      <Chevron size={AppSize.iconSm} color={colors.textSecondary} style={{ marginLeft: AppSpace.x1 }} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  day: {
    marginBottom: AppSpace.x2,
    paddingLeft: AppSpace.x4,
    paddingRight: AppSpace.x2,
    paddingTop: AppSpace.x2,
    paddingBottom: AppSpace.x3,
    backgroundColor: colors.surfaceMuted,
    borderRadius: AppRadius.card,
  },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: AppSize.tapTarget },
  times: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: AppSpace.x2 },
  to: { color: colors.textSecondary },
  pick: {
    minHeight: AppSize.chip + AppSpace.x1,
    paddingLeft: AppSpace.x3,
    paddingRight: AppSpace.x2,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
