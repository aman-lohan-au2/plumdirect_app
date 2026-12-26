import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { AppSheet, ChoiceCard, FieldLabel, PrimaryButton, showAppToast } from '../../../components/ui';
import { qk, useInvalidate } from '../../../hooks/queries';
import type { RootNavigation } from '../../../navigation/types';
import { friendlyError } from '../../../services/api';
import { jobService } from '../../../services/jobService';
import type { CJob, CloseReason } from '../../../types/models';
import { AppSpace, colors, text } from '../../../theme';
import { interestedOf, responderName, responderOf, shortlistedOf } from '../../../utils/jobs';

const CLOSE_REASONS: [CloseReason, string][] = [
  ['hired_plumbnow', 'I hired a plumber from Plumb Direct'],
  ['hired_elsewhere', 'I hired someone else'],
  ['not_needed', "I don't need it done any more"],
  ['fixed_myself', 'I fixed it myself'],
  ['other', 'Another reason'],
];

/**
 * Closing a job. A confirmed hire always closes with a review of that
 * plumber; otherwise the customer says why in a sheet. Render `sheet`
 * somewhere on the screen and call `open` from the Close job buttons.
 */
export function useCloseJob(job: CJob | null | undefined) {
  const navigation = useNavigation<RootNavigation>();
  const [visible, setVisible] = useState(false);

  const open = () => {
    if (!job) return;
    if (job.status === 'hired' && job.hiredPlumberId) {
      const r = responderOf(job, job.hiredPlumberId);
      navigation.navigate('Review', {
        jobId: job.id,
        plumberId: job.hiredPlumberId,
        plumberName: r ? responderName(r) : 'your plumber',
      });
      return;
    }
    setVisible(true);
  };

  const sheet = job ? <CloseJobSheet job={job} visible={visible} onClose={() => setVisible(false)} /> : null;
  return { open, sheet };
}

function CloseJobSheet({ job, visible, onClose }: { job: CJob; visible: boolean; onClose: () => void }) {
  const navigation = useNavigation<RootNavigation>();
  const invalidate = useInvalidate();
  const [picked, setPicked] = useState<CloseReason | null>(null);
  const [hired, setHired] = useState<string | null>(job.hiredPendingPlumberId);
  const [busy, setBusy] = useState(false);
  const candidates = [...shortlistedOf(job), ...interestedOf(job)];

  useEffect(() => {
    if (!visible) return;
    setPicked(null);
    setHired(job.hiredPendingPlumberId);
    setBusy(false);
    // Fresh answers each time the sheet opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const submit = async () => {
    if (!picked) return;
    if (picked === 'hired_plumbnow') {
      const who = candidates.find((c) => c.plumberId === hired);
      if (!who) return;
      onClose();
      navigation.navigate('Review', {
        jobId: job.id,
        plumberId: who.plumberId,
        plumberName: responderName(who),
        reason: 'hired_plumbnow',
      });
      return;
    }
    setBusy(true);
    try {
      await jobService.closeJob(job.id, picked);
      onClose();
      showAppToast('Job closed');
      invalidate(qk.customerJobs, qk.customerJob(job.id));
    } catch (e) {
      setBusy(false);
      showAppToast(friendlyError(e));
    }
  };

  const disabled = picked == null || busy || (picked === 'hired_plumbnow' && hired == null);
  return (
    <AppSheet visible={visible} title="Close this job" onClose={onClose}>
      <Text style={[text.bodyMedium, styles.intro]}>Plumbers will stop seeing it. Why are you closing it?</Text>
      {CLOSE_REASONS.filter(([id]) => id !== 'hired_plumbnow' || candidates.length > 0).map(([id, label]) => (
        <ChoiceCard key={id} label={label} selected={picked === id} onPress={() => setPicked(id)} />
      ))}
      {picked === 'hired_plumbnow' ? (
        <View style={styles.who}>
          <FieldLabel>Who did you hire?</FieldLabel>
          {candidates.map((c) => (
            <ChoiceCard key={c.plumberId} label={responderName(c)} selected={hired === c.plumberId} onPress={() => setHired(c.plumberId)} />
          ))}
        </View>
      ) : null}
      <View style={styles.action}>
        <PrimaryButton
          label={picked === 'hired_plumbnow' ? 'Next: review' : busy ? 'Closing…' : 'Close job'}
          onPress={disabled ? undefined : submit}
        />
      </View>
    </AppSheet>
  );
}

const styles = StyleSheet.create({
  intro: { color: colors.textSecondary, marginBottom: AppSpace.x4 },
  who: { marginTop: AppSpace.x3 },
  action: { marginTop: AppSpace.x4 },
});
