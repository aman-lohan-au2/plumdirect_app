import React, { useState } from 'react';

import { AppPage, CheckTile, PrimaryButton, showAppToast, TileGroup } from '../../components/ui';
import type { RootScreenProps } from '../../navigation/types';
import { AppSpace } from '../../theme';
import type { PlumberSelf } from '../../types/models';
import { useSaveMe } from './components/plumberData';
import { WithMe } from './components/WithMe';

const ALL_SERVICES = [
  'General plumbing',
  'Emergency call-outs',
  'Leak detection',
  'Blocked drains',
  'Boiler repair',
  'Boiler installation',
  'Central heating',
  'Radiators',
  'Bathroom fitting',
  'Showers',
  'Taps and toilets',
  'Kitchen plumbing',
  'Outside taps and pipes',
  'Water pressure',
  'Hot water cylinders',
  'Gas work',
  'Underfloor heating',
];

export default function ServicesScreen({ navigation }: RootScreenProps<'Services'>) {
  return <WithMe title="Services">{(me) => <Services me={me} onDone={() => navigation.goBack()} />}</WithMe>;
}

function Services({ me, onDone }: { me: PlumberSelf; onDone: () => void }) {
  const saveMe = useSaveMe();
  const [picked, setPicked] = useState<string[]>(me.services);

  const save = async () => {
    if (picked.length === 0) {
      showAppToast('Pick at least one service');
      return;
    }
    const ordered = ALL_SERVICES.filter((s) => picked.includes(s));
    if (await saveMe({ services: ordered }, 'Services saved')) onDone();
  };

  return (
    <AppPage title="Services" intro="Shown on your profile so customers know what you do." bottom={<PrimaryButton label="Save" onPress={save} />}>
      <TileGroup dividerIndent={AppSpace.x4}>
        {ALL_SERVICES.map((s) => (
          <CheckTile
            key={s}
            label={s}
            value={picked.includes(s)}
            onChange={(v) => setPicked((p) => (v ? [...p, s] : p.filter((x) => x !== s)))}
          />
        ))}
      </TileGroup>
    </AppPage>
  );
}
