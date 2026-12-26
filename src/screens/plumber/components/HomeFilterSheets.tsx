import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { AppSheet, ButtonPair, CheckRow, ChoiceRow, PrimaryButton, SecondaryButton } from '../../../components/ui';
import { AppSpace, colors, text } from '../../../theme';
import type { JobSort } from '../../../utils/jobs';
import { setHomeFilters } from './homeFilters';

/** "Filter by type of job": a tick list of the types in his feed. Applies on Apply. */
export function CategoriesSheet({
  visible,
  onClose,
  all,
  current,
}: {
  visible: boolean;
  onClose: () => void;
  all: string[];
  current: string[];
}) {
  const [picked, setPicked] = useState<string[]>(current);
  const { height } = useWindowDimensions();

  useEffect(() => {
    if (visible) setPicked(current);
  }, [visible, current]);

  const toggle = (t: string, on: boolean) => setPicked((p) => (on ? [...p, t] : p.filter((x) => x !== t)));

  return (
    <AppSheet visible={visible} title="Filter by type of job" onClose={onClose}>
      {all.length === 0 ? <Text style={[text.bodyLarge, styles.none]}>No jobs to filter yet.</Text> : null}
      <ScrollView style={{ maxHeight: height * 0.45 }} nestedScrollEnabled>
        {all.map((t) => (
          <CheckRow key={t} label={t} value={picked.includes(t)} onChange={(v) => toggle(t, v)} />
        ))}
      </ScrollView>
      <View style={{ height: AppSpace.x4 }} />
      <ButtonPair
        secondary={<SecondaryButton label="Clear" onPress={() => setPicked([])} />}
        primary={
          <PrimaryButton
            label="Apply"
            onPress={() => {
              setHomeFilters({ categories: picked });
              onClose();
            }}
          />
        }
      />
    </AppSheet>
  );
}

/** "Order jobs by": newest or nearest. Applies on Apply. */
export function SortSheet({ visible, onClose, current }: { visible: boolean; onClose: () => void; current: JobSort }) {
  const [choice, setChoice] = useState<JobSort>(current);

  useEffect(() => {
    if (visible) setChoice(current);
  }, [visible, current]);

  return (
    <AppSheet visible={visible} title="Order jobs by" onClose={onClose}>
      <ChoiceRow label="Most recent first" selected={choice === 'newest'} onPress={() => setChoice('newest')} />
      <ChoiceRow label="Closest to me first" selected={choice === 'nearest'} onPress={() => setChoice('nearest')} />
      <View style={{ height: AppSpace.x4 }} />
      <PrimaryButton
        label="Apply"
        onPress={() => {
          setHomeFilters({ sort: choice });
          onClose();
        }}
      />
    </AppSheet>
  );
}

const styles = StyleSheet.create({
  none: { color: colors.textSecondary, paddingVertical: AppSpace.x4 },
});
