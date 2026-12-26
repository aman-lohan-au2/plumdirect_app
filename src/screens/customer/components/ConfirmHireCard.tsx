import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppHaptics, ButtonPair, NegativeButton, PositiveButton, showAppToast } from '../../../components/ui';
import { qk, useInvalidate } from '../../../hooks/queries';
import { friendlyError } from '../../../services/api';
import { jobService } from '../../../services/jobService';
import type { CJob, CResponder } from '../../../types/models';
import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../../theme';
import { responderName } from '../../../utils/jobs';

/** The plumber says he was hired: the customer answers Yes or No. */
export function ConfirmHireCard({ job, plumber }: { job: CJob; plumber: CResponder }) {
  const [busy, setBusy] = useState(false);
  const invalidate = useInvalidate();
  const name = responderName(plumber);

  const answer = async (yes: boolean) => {
    setBusy(true);
    try {
      await jobService.confirmHired(job.id, yes);
      AppHaptics.light();
      showAppToast(yes ? 'Confirmed. Close the job when the work is done.' : "Thanks, we've let them know.");
      invalidate(qk.customerJobs, qk.customerJob(job.id));
    } catch (e) {
      showAppToast(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const Hired = AppIcons.hired;
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Hired size={AppSize.iconLg} color={colors.primaryInk} />
        <Text style={[text.titleMedium, styles.title]}>Did you hire {name}?</Text>
      </View>
      <Text style={[text.bodyMedium, styles.body]}>
        {name} says you hired them for this job. Please confirm so we can keep track and ask for your review when the work is
        finished.
      </Text>
      <ButtonPair
        secondary={<NegativeButton label="No" onPress={busy ? undefined : () => answer(false)} />}
        primary={<PositiveButton label={busy ? 'Saving…' : 'Yes'} onPress={busy ? undefined : () => answer(true)} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: AppSpace.card, backgroundColor: colors.primarySoft, borderRadius: AppRadius.card },
  row: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, marginLeft: AppSpace.x3 },
  body: { color: colors.textSecondary, marginTop: AppSpace.x2, marginBottom: AppSpace.x4 },
});
