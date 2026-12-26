import React, { useState } from 'react';
import { View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';

import { CoverageMap } from '../../components/JobMap';
import { PostcodePlaceHint } from '../../components/shared/PostcodePlaceHint';
import { usePostcodePlace } from '../../hooks/usePostcodePlace';
import { AppPage, AppTextField, ChoiceChips, FieldLabel, MapPlaceholder, PrimaryButton, showAppToast } from '../../components/ui';
import { qk } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { plumberService } from '../../services/plumberService';
import { AppIcons, AppSize, AppSpace } from '../../theme';
import type { PlumberSelf } from '../../types/models';
import { radiusMiles } from '../../utils/jobs';
import { WithMe } from './components/WithMe';

const OPTIONS = [5, 10, 15, 20, 25, 30, 40, 50];
const nearest = (m: number) => OPTIONS.reduce((a, b) => (Math.abs(a - m) <= Math.abs(b - m) ? a : b));

export default function CoverageAreaScreen({ navigation }: RootScreenProps<'CoverageArea'>) {
  return <WithMe title="Coverage area">{(me) => <Coverage me={me} onDone={() => navigation.goBack()} />}</WithMe>;
}

function Coverage({ me, onDone }: { me: PlumberSelf; onDone: () => void }) {
  const client = useQueryClient();
  const [postcode, setPostcode] = useState(me.basePostcode);
  const [miles, setMiles] = useState(nearest(radiusMiles(me)));
  const [busy, setBusy] = useState(false);
  const lookedUp = usePostcodePlace(postcode);

  const submit = async () => {
    setBusy(true);
    try {
      const res = await plumberService.updateCoverage(postcode.trim(), miles);
      client.setQueryData(qk.plumberMe, res.plumber);
      client.invalidateQueries({ queryKey: qk.feed });
      onDone();
      showAppToast(`Saved. You now get jobs within ${miles} miles of ${res.address || res.town || 'your base'}.`);
    } catch (e) {
      showAppToast(friendlyError(e));
      setBusy(false);
    }
  };

  const base = lookedUp.place ?? me.baseLocation;
  const town = lookedUp.place?.address || me.baseAddress || me.baseTown;
  return (
    <AppPage
      title="Coverage area"
      intro="Where you're happy to travel. We only send you jobs inside this area."
      bottom={<PrimaryButton label={busy ? 'Saving…' : 'Save'} disabled={busy} onPress={submit} />}>
      <AppTextField
        label="Base postcode"
        value={postcode}
        onChangeText={setPostcode}
        autoCapitalize="characters"
        placeholder="e.g. RG1 3AB"
        icon={AppIcons.coverage}
      />
      <PostcodePlaceHint postcode={postcode} />
      <View style={{ height: AppSpace.x5 }} />
      <FieldLabel>How far will you travel?</FieldLabel>
      <ChoiceChips options={OPTIONS} value={miles} label={(m) => `${m} miles`} onChange={setMiles} />
      <View style={{ height: AppSpace.x5 }} />
      {base ? (
        <CoverageMap lat={base.lat} lng={base.lng} miles={miles} label={town || undefined} />
      ) : (
        <MapPlaceholder height={AppSize.mapLarge} label={`${town} · ${miles} mi`} />
      )}
    </AppPage>
  );
}
