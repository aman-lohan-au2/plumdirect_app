import React from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { AppPage, SwitchTile, TileGroup } from '../../components/ui';
import { qk } from '../../hooks/queries';
import { AppSpace } from '../../theme';
import type { PlumberSelf } from '../../types/models';
import { alertOn } from '../../utils/jobs';
import { useSaveMe } from './components/plumberData';
import { WithMe } from './components/WithMe';

export default function AlertsScreen() {
  const client = useQueryClient();
  const saveMe = useSaveMe();

  const set = async (key: string, on: boolean) => {
    // Flip the switch at once; the saved record replaces it, or a refetch puts it back.
    client.setQueryData<PlumberSelf>(qk.plumberMe, (me) => (me ? { ...me, alerts: { ...me.alerts, [key]: on } } : me));
    const ok = await saveMe({ alerts: { [key]: on } }, on ? 'On' : 'Off');
    if (!ok) client.invalidateQueries({ queryKey: qk.plumberMe });
  };

  return (
    <WithMe title="Alerts">
      {(me) => (
        <AppPage title="Alerts" intro="Customer replies, hires and reviews always notify you.">
          <TileGroup dividerIndent={AppSpace.x4}>
            <SwitchTile
              title="New jobs near me"
              subtitle="A notification for each new job in your area, during your working hours"
              value={alertOn(me, 'newJobs')}
              onChange={(v) => set('newJobs', v)}
            />
            <SwitchTile
              title="Emergency jobs"
              subtitle="Urgent jobs, even outside your working hours"
              value={alertOn(me, 'emergency')}
              onChange={(v) => set('emergency', v)}
            />
          </TileGroup>
        </AppPage>
      )}
    </WithMe>
  );
}
