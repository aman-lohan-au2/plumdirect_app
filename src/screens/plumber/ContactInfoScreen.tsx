import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppPage, AppTextField, FieldLabel, PrimaryButton, showAppToast } from '../../components/ui';
import type { RootScreenProps } from '../../navigation/types';
import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import type { PlumberSelf } from '../../types/models';
import { prettyPhone } from '../../utils/format';
import { useSaveMe } from './components/plumberData';
import { WithMe } from './components/WithMe';

export default function ContactInfoScreen({ navigation }: RootScreenProps<'ContactInfo'>) {
  return <WithMe title="Contact info">{(me) => <ContactForm me={me} onDone={() => navigation.goBack()} />}</WithMe>;
}

function ContactForm({ me, onDone }: { me: PlumberSelf; onDone: () => void }) {
  const saveMe = useSaveMe();
  const [name, setName] = useState(me.displayName);

  const save = async () => {
    if (name.trim().length < 2) {
      showAppToast('Enter your name');
      return;
    }
    if (await saveMe({ displayName: name.trim() }, 'Saved')) onDone();
  };

  return (
    <AppPage title="Contact info" bottom={<PrimaryButton label="Save" onPress={save} />}>
      <AppTextField label="Your name" value={name} onChangeText={setName} autoCapitalize="words" placeholder="Full name" />
      <View style={{ height: AppSpace.x5 }} />
      <Locked label="Mobile number (verified)" value={prettyPhone(me.phone)} />
      <Locked label="Email (verified)" value={me.email} />
      <Text style={[text.bodySmall, { color: colors.textTertiary }]}>
        Your mobile and email were verified with a code. To change either, contact us so we can check it is you.
      </Text>
    </AppPage>
  );
}

/** A verified value he can see but not edit here. */
function Locked({ label, value }: { label: string; value: string }) {
  const Verified = AppIcons.verified;
  return (
    <View style={{ marginBottom: AppSpace.x5 }}>
      <FieldLabel>{label}</FieldLabel>
      <View style={styles.locked}>
        <Text style={[text.bodyLarge, styles.value]}>{value}</Text>
        <View accessible accessibilityLabel="Verified">
          <Verified size={AppSize.icon} color={colors.success} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  locked: {
    minHeight: AppSize.field,
    paddingHorizontal: AppSpace.x4,
    paddingVertical: AppSpace.x3,
    backgroundColor: colors.surfaceMuted,
    borderRadius: AppRadius.control,
    flexDirection: 'row',
    alignItems: 'center',
  },
  value: { flex: 1, color: colors.textSecondary },
});
