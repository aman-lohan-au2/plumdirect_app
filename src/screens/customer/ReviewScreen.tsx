import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScoreBadge, ScorePicker } from '../../components/shared/Scores';
import { AppPage, AppTextField, Callout, PrimaryButton, showAppToast, SwitchTile, TileGroup } from '../../components/ui';
import { REVIEW_MIN_TEXT, REVIEW_QUESTIONS } from '../../constants/reviewQuestions';
import { qk, useInvalidate } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { jobService } from '../../services/jobService';
import type { CloseReason } from '../../types/models';
import { AppIcons, AppSize, AppSpace, colors, text } from '../../theme';

/** Required before a job with a hired plumber can close. */
export default function ReviewScreen({ route, navigation }: RootScreenProps<'Review'>) {
  const { jobId, plumberId, plumberName, reason = 'hired_plumbnow' } = route.params;
  const invalidate = useInvalidate();
  const [scores, setScores] = useState<Record<string, number>>(() => Object.fromEntries(REVIEW_QUESTIONS.map((q) => [q.id, 0])));
  const [body, setBody] = useState('');
  const [recommend, setRecommend] = useState(true);
  const [busy, setBusy] = useState(false);

  const given = Object.values(scores).filter((v) => v > 0);
  const overall = given.length === 0 ? 0 : given.reduce((a, b) => a + b, 0) / given.length;
  const chars = body.trim().length;
  const enough = chars >= REVIEW_MIN_TEXT;

  const submit = async () => {
    if (Object.values(scores).some((v) => v === 0)) {
      showAppToast('Score every question from 1 to 10');
      return;
    }
    if (!enough) {
      showAppToast(`Write at least ${REVIEW_MIN_TEXT} characters about the job`);
      return;
    }
    setBusy(true);
    try {
      await jobService.closeJob(jobId, reason as CloseReason, plumberId, { scores, text: body.trim(), recommend });
      invalidate(qk.customerJobs, qk.customerJob(jobId), qk.reviews(plumberId), qk.profile(plumberId));
      navigation.goBack();
      showAppToast('Thank you. Your review is live and the job is closed.');
    } catch (e) {
      setBusy(false);
      showAppToast(friendlyError(e));
    }
  };

  const Success = AppIcons.success;
  return (
    <AppPage
      title={`Review ${plumberName}`}
      bottom={<PrimaryButton label={busy ? 'Posting…' : 'Post review and close job'} onPress={busy ? undefined : submit} />}>
      <Callout
        icon={AppIcons.shield}
        title="A review is needed to close this job"
        text="Honest reviews are how Plumb Direct keeps standards high. They help us reward reliable plumbers, remove poor ones, and give the next homeowner a trustworthy choice. It takes about a minute."
      />
      {REVIEW_QUESTIONS.map((q) => (
        <View key={q.id} style={{ marginTop: AppSpace.x8 }}>
          <Text style={text.titleMedium} accessibilityRole="header">
            {q.title}
          </Text>
          <Text style={[text.bodyMedium, styles.secondary, { marginTop: AppSpace.x1, marginBottom: AppSpace.x3 }]}>{q.prompt}</Text>
          <ScorePicker
            value={scores[q.id]}
            low={`1  ${q.low}`}
            high={`${q.high}  10`}
            onChange={(v) => setScores((s) => ({ ...s, [q.id]: v }))}
          />
        </View>
      ))}
      <View style={{ height: AppSpace.x8 }} />
      {overall > 0 ? (
        <View style={[styles.row, { marginBottom: AppSpace.x4 }]}>
          <Text style={[text.titleSmall, { marginRight: AppSpace.x3 }]}>Overall score</Text>
          <ScoreBadge score={Math.round(overall * 10) / 10} />
        </View>
      ) : null}
      <TileGroup dividerIndent={AppSpace.x4}>
        <SwitchTile title="I would recommend this plumber" value={recommend} onChange={setRecommend} />
      </TileGroup>
      <AppTextField
        label="Tell others about the job"
        value={body}
        onChangeText={setBody}
        multiline
        minLines={5}
        maxLength={2000}
        autoCapitalize="sentences"
        placeholder="What did they do, was the price as agreed, and would you use them again?"
      />
      <View style={[styles.row, { marginTop: AppSpace.x2 }]}>
        {enough ? <Success size={AppSize.iconSm} color={colors.success} style={{ marginRight: AppSpace.x1 }} /> : null}
        <Text style={[text.bodySmall, { color: enough ? colors.onSuccessSoft : colors.textTertiary }]}>
          {enough ? 'Looks good' : `${REVIEW_MIN_TEXT - chars} more characters needed`}
        </Text>
      </View>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  secondary: { color: colors.textSecondary },
  row: { flexDirection: 'row', alignItems: 'center' },
});
