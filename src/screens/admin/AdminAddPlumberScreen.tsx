import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PostcodePlaceHint } from '../../components/shared/PostcodePlaceHint';
import { AppPage, AppTextField, CheckTile, Callout, PositiveButton, showAppToast, TileGroup } from '../../components/ui';
import { qk, useInvalidate } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { adminService } from '../../services/sharedServices';
import { AppIcons, AppSpace } from '../../theme';

/** The admin onboards a plumber. He is approved straight away and signs in with his own number. */
export default function AdminAddPlumberScreen({ navigation }: RootScreenProps<'AdminAddPlumber'>) {
  const invalidate = useInvalidate();
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [postcode, setPostcode] = useState('');
  const [radius, setRadius] = useState('15');
  const [doesGas, setDoesGas] = useState(false);
  const [gas, setGas] = useState('');
  const [gasOk, setGasOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ready = name.trim().length >= 2 && phone.replace(/\D/g, '').length >= 10 && postcode.trim().length >= 5;

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const gasDigits = gas.replace(/\D/g, '');
      if (doesGas && gasDigits.length !== 6 && gasDigits.length !== 7) {
        setError('Enter his 6 or 7 digit Gas Safe registration number.');
        setBusy(false);
        return;
      }
      await adminService.createPlumber({
        displayName: name.trim(),
        businessName: business.trim() || undefined,
        phone: phone.trim(),
        email: email.trim() || undefined,
        postcode: postcode.trim(),
        radiusMiles: Number(radius) || 15,
        gasSafeNumber: doesGas ? gasDigits : undefined,
        gasSafeVerified: doesGas ? gasOk : undefined,
      });
      invalidate(qk.admin('metrics'));
      showAppToast('Plumber added');
      navigation.goBack();
    } catch (e) {
      setError(friendlyError(e));
      setBusy(false);
    }
  };

  return (
    <AppPage
      title="Add a plumber"
      intro="He is approved straight away and signs in with this mobile number."
      bottom={<PositiveButton label={busy ? 'Adding…' : 'Add plumber'} icon={AppIcons.invite} disabled={!ready || busy} onPress={save} />}>
      <View style={styles.form}>
        <AppTextField label="Full name" value={name} onChangeText={setName} autoCapitalize="words" maxLength={80} />
        <AppTextField label="Business name (optional)" value={business} onChangeText={setBusiness} autoCapitalize="words" maxLength={80} />
        <AppTextField
          label="Mobile number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="07700 900123"
          helperText="UK mobile. This is what he signs in with."
        />
        <AppTextField label="Email (optional)" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
        <View>
          <AppTextField label="Base postcode" value={postcode} onChangeText={setPostcode} autoCapitalize="characters" maxLength={9} placeholder="RG1 3AB" />
          <PostcodePlaceHint postcode={postcode} />
        </View>
        <AppTextField label="Work within (miles)" value={radius} onChangeText={(v) => setRadius(v.replace(/\D/g, '').slice(0, 2))} keyboardType="number-pad" helperText="5 to 50 miles." />
        <TileGroup dividerIndent={AppSpace.x4}>
          <CheckTile
            label="He takes Gas Safe jobs"
            value={doesGas}
            onChange={(on) => {
              setDoesGas(on);
              if (!on) {
                setGas('');
                setGasOk(false);
              }
            }}
          />
        </TileGroup>
        {doesGas ? (
          <>
            <AppTextField
              label="Gas Safe registration number"
              value={gas}
              onChangeText={(v) => setGas(v.replace(/\D/g, '').slice(0, 7))}
              keyboardType="number-pad"
              maxLength={7}
              placeholder="6 or 7 digits"
            />
            <TileGroup>
              <CheckTile label="I checked this on the Gas Safe Register" value={gasOk} onChange={setGasOk} />
            </TileGroup>
          </>
        ) : null}
        {error ? <Callout icon={AppIcons.alerts} title="Could not add" text={error} /> : null}
      </View>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  form: { gap: AppSpace.x4 },
});
