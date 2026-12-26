import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ReviewCard, ScoreBadge, ScoreBreakdown } from '../../components/shared/Scores';
import {
  AppPage,
  AppSheet,
  AppTextField,
  EmptyState,
  PrimaryButton,
  showAppToast,
  SkeletonList,
  StatusPill,
  TertiaryButton,
} from '../../components/ui';
import { qk, useInvalidate, usePlumberMe, usePlumberReviews } from '../../hooks/queries';
import { friendlyError } from '../../services/api';
import { reviewsService } from '../../services/sharedServices';
import { AppIcons, AppRadius, AppSpace, cardDepth, colors, text } from '../../theme';
import type { Review } from '../../types/models';

type Action = { kind: 'reply' | 'dispute'; review: Review };

export default function ReviewsScreen() {
  const { data: me } = usePlumberMe();
  const uid = me?.id ?? '';
  const reviews = usePlumberReviews(uid, true);
  const invalidate = useInvalidate();
  const [action, setAction] = useState<Action | null>(null);
  const [draft, setDraft] = useState('');

  const open = (kind: Action['kind'], review: Review) => {
    setDraft(kind === 'reply' ? review.plumberResponse ?? '' : '');
    setAction({ kind, review });
  };

  const send = async () => {
    if (!action) return;
    const value = draft.trim();
    const reply = action.kind === 'reply';
    if (value.length < (reply ? 5 : 10)) return;
    setAction(null);
    try {
      if (reply) await reviewsService.respond(action.review.id, value);
      else await reviewsService.dispute(action.review.id, value);
      showAppToast(reply ? 'Reply posted' : 'Sent. We will look into it.');
      await invalidate(qk.reviews(uid, true), qk.reviews(uid, false));
    } catch (e) {
      showAppToast(friendlyError(e));
    }
  };

  const list = reviews.data;
  let body: React.ReactNode;
  if (!uid || reviews.isLoading) {
    body = <SkeletonList count={2} />;
  } else if (reviews.isError && !list) {
    body = <EmptyState icon={AppIcons.offline} message={friendlyError(reviews.error)} />;
  } else if (!list || list.length === 0) {
    body = <EmptyState icon={AppIcons.reviews} message="Reviews appear here after customers who hired you close their job." />;
  } else {
    body = (
      <View>
        <ScoreBreakdown reviews={list} />
        {list.map((r) => (
          <ReviewCard
            key={r.id}
            review={r}
            footer={
              r.status === 'removed' ? (
                <View style={{ marginTop: AppSpace.x3 }}>
                  <StatusPill label="Removed by Plumb Direct" />
                </View>
              ) : (
                <View style={styles.actions}>
                  <TertiaryButton label={r.plumberResponse == null ? 'Reply' : 'Edit reply'} icon={AppIcons.review} onPress={() => open('reply', r)} />
                  {r.status === 'live' ? <TertiaryButton label="Report" icon={AppIcons.report} onPress={() => open('dispute', r)} /> : null}
                </View>
              )
            }
          />
        ))}
      </View>
    );
  }

  const reply = action?.kind === 'reply';
  return (
    <AppPage title="Reviews" refreshing={reviews.isRefetching} onRefresh={reviews.refetch}>
      <View style={styles.score}>
        <Text style={text.titleMedium}>Your score</Text>
        <View style={{ height: AppSpace.x2 }} />
        <ScoreBadge score={me?.rating} count={me?.reviewCount ?? 0} />
        <Text style={[text.bodyMedium, styles.muted, { marginTop: AppSpace.x3 }]}>
          Customers score you out of 10 on quality, reliability, tidiness, behaviour and value when they close a job you were hired for.
        </Text>
      </View>
      <View style={{ height: AppSpace.x6 }} />
      {body}
      <AppSheet
        visible={action != null}
        title={reply ? `Reply to ${action?.review.customerFirstName ?? ''}` : 'Report this review'}
        onClose={() => setAction(null)}>
        <Text style={[text.bodyMedium, styles.muted]}>
          {reply
            ? 'Your reply shows under the review on your profile.'
            : 'Our team checks reported reviews. Tell us why this one is unfair or untrue, for example if the customer never hired you.'}
        </Text>
        <View style={{ height: AppSpace.x3 }} />
        <AppTextField
          value={draft}
          onChangeText={setDraft}
          multiline
          minLines={3}
          maxLength={500}
          placeholder={reply ? 'Thank you…' : 'What happened'}
        />
        <View style={{ height: AppSpace.x4 }} />
        <PrimaryButton label={reply ? 'Post reply' : 'Send to Plumb Direct'} onPress={send} />
      </AppSheet>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  score: { padding: AppSpace.card, backgroundColor: colors.surfaceMuted, borderRadius: AppRadius.card, ...cardDepth },
  muted: { color: colors.textSecondary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', marginTop: AppSpace.x2 },
});
