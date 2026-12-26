import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EmptyState, FadeInUp, PageTitle, PrimaryButton, SegmentedTabs, SkeletonList } from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { useCustomerJobs } from '../../hooks/queries';
import { goToCustomerTab } from '../../navigation/navigationRef';
import { AppIcons, AppSpace } from '../../theme';
import { isActiveJob } from '../../utils/jobs';
import { useCustomerSignIn, withoutWithdrawn } from './components/customerSession';
import { CustomerJobCard } from './components/CustomerJobCard';
import { SignInPrompt } from './components/SignInPrompt';
import { TabScroll } from './components/TabScroll';

/** My jobs: a button to post another, an Active / Closed switch, then the job cards. */
export default function MyJobsTab() {
  const { accountType } = useAuth();
  const signIn = useCustomerSignIn();
  const { data, isLoading, isRefetching, refetch } = useCustomerJobs();
  const [tab, setTab] = useState(0);

  if (accountType !== 'customer') {
    return (
      <SignInPrompt title="My jobs" text="Sign in to see the jobs you posted and who is interested." onSignIn={() => signIn()} />
    );
  }

  const jobs = (data ?? []).map(withoutWithdrawn);
  const active = jobs.filter(isActiveJob);
  const done = jobs.filter((j) => !isActiveJob(j));
  const shown = tab === 0 ? active : done;
  const postJob = () => goToCustomerTab('PostTab');

  return (
    <TabScroll refreshing={isRefetching} onRefresh={refetch}>
      <PageTitle title="My jobs" trailing={<PrimaryButton label="Post" icon={AppIcons.plus} expand={false} onPress={postJob} />} />
      {isLoading && jobs.length === 0 ? (
        <SkeletonList count={3} />
      ) : jobs.length === 0 ? (
        <>
          <EmptyState icon={AppIcons.jobs} message="You haven't posted a job yet. It's free and only takes a couple of minutes." />
          <PrimaryButton label="Post a job" icon={AppIcons.plus} onPress={postJob} />
        </>
      ) : (
        <>
          <SegmentedTabs labels={[`Active (${active.length})`, `Closed (${done.length})`]} index={tab} onChange={setTab} />
          <View style={styles.gap} />
          {shown.length === 0 ? (
            <EmptyState
              icon={tab === 0 ? AppIcons.jobs : AppIcons.archive}
              message={tab === 0 ? 'No open jobs right now.' : 'Jobs you close or that run out of time will be kept here.'}
              actionLabel={tab === 0 ? 'Post a job' : undefined}
              onAction={tab === 0 ? postJob : undefined}
            />
          ) : (
            shown.map((j, i) => (
              <FadeInUp key={j.id} delay={Math.min(i, 5) * 60}>
                <CustomerJobCard job={j} />
              </FadeInUp>
            ))
          )}
        </>
      )}
    </TabScroll>
  );
}

const styles = StyleSheet.create({
  gap: { height: AppSpace.x4 },
});
