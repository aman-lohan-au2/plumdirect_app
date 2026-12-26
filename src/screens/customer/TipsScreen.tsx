import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppPage, TertiaryButton } from '../../components/ui';
import { categoryById } from '../../constants/categories';
import { AppIcon, AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import { useStartPostJob } from './components/customerSession';

const TIPS: [AppIcon, string, string, string][] = [
  [
    AppIcons.drop,
    'Find your stopcock today',
    "It's usually under the kitchen sink. Knowing where it is turns a flood into a puddle.",
    'leaks',
  ],
  [
    AppIcons.coldPipes,
    'Stop pipes freezing',
    'Lag pipes in the loft and garage, and keep the heating on low when you are away in winter.',
    'pressure',
  ],
  [AppIcons.catBoilers, 'Service your boiler every year', 'A yearly service keeps it safe and usually keeps the warranty valid.', 'boilers'],
  [
    AppIcons.catDrains,
    'Keep fat out of the sink',
    'Fat sets hard in drains. Let it cool, scrape it into the bin, then wipe the pan.',
    'drains',
  ],
];

export default function TipsScreen() {
  const startPostJob = useStartPostJob();
  return (
    <AppPage title="Home plumbing tips">
      {TIPS.map(([Icon, title, body, categoryId]) => {
        const cat = categoryById(categoryId);
        return (
          <View key={title} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.icon}>
                <Icon size={AppSize.icon} color={colors.textPrimary} />
              </View>
              <Text style={[text.titleSmall, styles.title]}>{title}</Text>
            </View>
            <Text style={[text.bodyMedium, styles.body]}>{body}</Text>
            {cat ? (
              <View style={styles.action}>
                <TertiaryButton label="Need a plumber for this?" onPress={() => startPostJob(cat.id)} />
              </View>
            ) : null}
          </View>
        );
      })}
    </AppPage>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: AppSpace.cardGap,
    paddingTop: AppSpace.card,
    paddingHorizontal: AppSpace.card,
    paddingBottom: AppSpace.x2,
    backgroundColor: colors.surfaceMuted,
    borderRadius: AppRadius.card,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: {
    width: AppSize.tapTarget - AppSpace.x2,
    height: AppSize.tapTarget - AppSpace.x2,
    borderRadius: (AppSize.tapTarget - AppSpace.x2) / 2,
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1, marginLeft: AppSpace.x3 },
  body: { color: colors.textSecondary, marginTop: AppSpace.x3 },
  action: { alignItems: 'flex-start', marginLeft: -AppSpace.x3 },
});
