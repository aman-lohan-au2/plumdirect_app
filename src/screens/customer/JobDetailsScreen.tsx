import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PhotoStrip } from '../../components/shared/PhotoStrip';
import { AppPage, DetailLine, LoadingPage, SectionHeader } from '../../components/ui';
import { URGENCY_QUESTION } from '../../constants/categories';
import { useCustomerJob } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { AppSpace, colors, text } from '../../theme';
import { postedLabel } from '../../utils/jobs';

/** The customer's own job, as posted. */
export default function JobDetailsScreen({ route }: RootScreenProps<'JobDetails'>) {
  const { data: job, isLoading } = useCustomerJob(route.params.jobId);
  if (!job) return isLoading ? <LoadingPage /> : <AppPage title="Job details" />;

  const urgency = URGENCY_QUESTION.options.find((o) => (o.value ?? o.label) === job.urgency)?.label;
  return (
    <AppPage title="Job details">
      <DetailLine label="Headline" value={job.title} />
      <DetailLine label="Category" value={job.categoryName} />
      {Object.entries(job.answers).map(([k, v]) => (
        <DetailLine key={k} label={k} value={v} />
      ))}
      {urgency ? <DetailLine label="How soon" value={urgency} /> : null}
      <DetailLine label="Area" value={job.areaLabel} />
      <DetailLine label="Posted" value={postedLabel(job).replace('Posted ', '')} />
      <View style={{ height: AppSpace.x4 }} />
      <SectionHeader title="Description" />
      <View style={styles.gap3} />
      <Text style={text.bodyLarge}>{job.description}</Text>
      <View style={styles.gap8} />
      <SectionHeader title="Photos" />
      <View style={styles.gap3} />
      <PhotoStrip urls={job.photoUrls} />
      <View style={styles.gap8} />
      <Text style={[text.bodySmall, styles.note]}>
        To change a live job, close it and post it again. Plumbers who already replied keep the original details.
      </Text>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  gap3: { height: AppSpace.x3 },
  gap8: { height: AppSpace.x8 },
  note: { color: colors.textTertiary },
});
