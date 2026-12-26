import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { usePostcodePlace } from '../../hooks/usePostcodePlace';
import { AppIcons, AppSize, AppSpace, colors, text } from '../../theme';
import { InlineError } from '../ui';

/** Shows the town and map place for a postcode as soon as it can be looked up. */
export function PostcodePlaceHint({ postcode }: { postcode: string }) {
  const { place, error, busy } = usePostcodePlace(postcode);
  if (error) {
    return (
      <View style={styles.gap}>
        <InlineError>{error}</InlineError>
      </View>
    );
  }
  if (busy && !place) {
    return <Text style={[text.bodyMedium, styles.hint]}>Looking up that postcode…</Text>;
  }
  if (!place) return null;
  return (
    <View style={styles.row} accessibilityLabel={`Address ${place.address}`}>
      <AppIcons.location size={AppSize.iconSm} color={colors.success} />
      <Text style={[text.bodyMedium, styles.place]}>{place.address}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: AppSpace.x2 },
  hint: { color: colors.textSecondary, marginTop: AppSpace.x2 },
  row: { flexDirection: 'row', alignItems: 'flex-start', marginTop: AppSpace.x2 },
  place: { flex: 1, color: colors.textSecondary, marginLeft: AppSpace.x2 },
});
