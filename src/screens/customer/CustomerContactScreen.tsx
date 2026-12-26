import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppPage, AppTextField, CheckTile, FieldLabel, LoadingPage, PrimaryButton, showAppToast, TileGroup } from '../../components/ui';
import { qk, useCustomerMe, useInvalidate } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { authService } from '../../services/authService';
import { customerService } from '../../services/customerService';
import type { CustomerMe } from '../../types/models';
import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import { prettyPhone } from '../../utils/format';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default function CustomerContactScreen(props: RootScreenProps<'CustomerContact'>) {
  const { data: me } = useCustomerMe();
  if (!me) return <LoadingPage />;
  return <ContactForm me={me} {...props} />;
}

function ContactForm({ me, navigation }: RootScreenProps<'CustomerContact'> & { me: CustomerMe }) {
  const invalidate = useInvalidate();
  const [name, setName] = useState(me.name);
  const [email, setEmail] = useState(me.email);
  const [marketing, setMarketing] = useState(me.marketing);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const n = name.trim();
    const e = email.trim();
    if (n.length < 2) return showAppToast('Enter your name');
    if (!EMAIL_RE.test(e)) return showAppToast('Enter a valid email address');
    setBusy(true);
    try {
      if (e !== me.email) {
        const problem = await authService.checkEmail(e);
        if (problem) {
          showAppToast(problem);
          return;
        }
      }
      await customerService.update({ name: n, email: e.toLowerCase(), marketing });
      invalidate(qk.customerMe);
      navigation.goBack();
      showAppToast('Saved');
    } catch (err) {
      showAppToast(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  const Lock = AppIcons.privacy;
  return (
    <AppPage title="Contact info" bottom={<PrimaryButton label={busy ? 'Saving…' : 'Save'} onPress={busy ? undefined : save} />}>
      <AppTextField label="Name" value={name} onChangeText={setName} autoCapitalize="words" placeholder="Your name" />
      <View style={{ height: AppSpace.x5 }} />
      <AppTextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        placeholder="you@example.com"
      />
      <View style={{ height: AppSpace.x5 }} />
      <FieldLabel>Mobile number</FieldLabel>
      <View style={styles.readOnly}>
        <Text style={[text.bodyLarge, styles.readOnlyText]}>{prettyPhone(me.phone)}</Text>
        <Lock size={AppSize.iconSm} color={colors.textTertiary} />
      </View>
      <Text style={[text.bodySmall, styles.note]}>Your mobile is how you sign in. To change it, contact us.</Text>
      <View style={{ height: AppSpace.x6 }} />
      <TileGroup dividerIndent={AppSpace.x4}>
        <CheckTile label="Send me plumbing tips and offers" value={marketing} onChange={setMarketing} />
      </TileGroup>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  readOnly: {
    minHeight: AppSize.field,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: AppSpace.x4,
    paddingVertical: AppSpace.x3,
    backgroundColor: colors.surfaceMuted,
    borderRadius: AppRadius.control,
  },
  readOnlyText: { flex: 1, color: colors.textSecondary },
  note: { color: colors.textTertiary, marginTop: AppSpace.x2 },
});
