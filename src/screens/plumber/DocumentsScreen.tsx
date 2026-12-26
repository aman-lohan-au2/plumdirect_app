import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppPage, AppTextField, ButtonPair, SecondaryButton, showAppToast, StatusPill } from '../../components/ui';
import { friendlyError } from '../../services/api';
import { uploadsService } from '../../services/sharedServices';
import { AppIcons, AppSpace, colors, text } from '../../theme';
import type { PlumberSelf } from '../../types/models';
import { pickPhotos, useSaveMe } from './components/plumberData';
import { WithMe } from './components/WithMe';

/** Photo ID and Gas Safe number. */
export default function DocumentsScreen() {
  return <WithMe title="ID and certificates">{(me) => <Documents me={me} />}</WithMe>;
}

function Documents({ me }: { me: PlumberSelf }) {
  const saveMe = useSaveMe();
  const [gas, setGas] = useState(me.gasSafeNumber ?? '');
  const [busy, setBusy] = useState(false);

  const uploadId = async (camera: boolean) => {
    try {
      const [file] = await pickPhotos({ camera, maxWidth: 2000, quality: 0.9 });
      if (!file) return;
      setBusy(true);
      const path = await uploadsService.verificationDocument('photoId', file);
      await saveMe({ documents: { photoId: path }, verification: 'pending' }, 'Uploaded. We will check it within one working day.');
    } catch (e) {
      showAppToast(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const saveGas = () => {
    const n = gas.replace(/\D/g, '');
    if (n.length > 0 && (n.length < 6 || n.length > 7)) {
      showAppToast('A Gas Safe number is 6 or 7 digits');
      return;
    }
    saveMe({ gasSafeNumber: n.length === 0 ? null : n }, 'Saved. We will check it.');
  };

  const pill =
    me.verification === 'approved' ? (
      <StatusPill label="Checked" tone="success" icon={AppIcons.verified} />
    ) : me.verification === 'rejected' ? (
      <StatusPill label="Not approved" tone="warning" icon={AppIcons.error} />
    ) : (
      <StatusPill label="Being checked" tone="warning" icon={AppIcons.pending} />
    );

  return (
    <AppPage title="ID and certificates">
      <View style={styles.row}>
        <Text style={[text.titleMedium, styles.flex]}>Photo ID</Text>
        {pill}
      </View>
      <Text style={[text.bodyMedium, styles.sub]}>
        {me.verification === 'rejected'
          ? me.rejectionReason ?? 'Please upload a clearer photo.'
          : 'Passport, driving licence, UK residence card, or any other photo ID. Only our checking team can see it.'}
      </Text>
      <View style={{ height: AppSpace.x4 }} />
      <ButtonPair
        secondary={<SecondaryButton label="Camera" icon={AppIcons.camera} disabled={busy} onPress={() => uploadId(true)} />}
        primary={<SecondaryButton label="Gallery" icon={AppIcons.gallery} disabled={busy} onPress={() => uploadId(false)} />}
      />
      <View style={{ height: AppSpace.x8 }} />
      <View style={styles.row}>
        <Text style={[text.titleMedium, styles.flex]}>Gas Safe number</Text>
        {me.gasSafeNumber ? (
          me.gasSafeVerified ? (
            <StatusPill label="Verified" tone="success" icon={AppIcons.gasSafe} />
          ) : (
            <StatusPill label="Being checked" tone="warning" icon={AppIcons.pending} />
          )
        ) : null}
      </View>
      <Text style={[text.bodyMedium, styles.sub]}>Needed to see gas jobs. We check it on the Gas Safe Register.</Text>
      <View style={{ height: AppSpace.x3 }} />
      <AppTextField value={gas} onChangeText={setGas} keyboardType="number-pad" maxLength={7} placeholder="6 or 7 digits" />
      <View style={{ height: AppSpace.x3 }} />
      <SecondaryButton label="Save Gas Safe number" disabled={busy} onPress={saveGas} />
    </AppPage>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  sub: { color: colors.textSecondary, marginTop: AppSpace.x2 },
});
