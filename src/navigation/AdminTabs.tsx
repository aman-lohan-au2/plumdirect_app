import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { AppNavBar } from '../components/ui';
import { useAdminDisputes, useAdminPending } from '../hooks/queries';
import { AdminDisputesTab, AdminJobsTab, AdminOverviewTab, AdminPlumbersTab } from '../screens/admin/AdminDashboardScreen';
import { AppIcons } from '../theme';
import type { AdminTabParamList } from './types';

const Tab = createBottomTabNavigator<AdminTabParamList>();

const ITEMS = {
  AdminOverviewTab: { icon: AppIcons.dashboard, label: 'Dashboard' },
  AdminPlumbersTab: { icon: AppIcons.idCard, label: 'Plumbers' },
  AdminJobsTab: { icon: AppIcons.jobs, label: 'Live jobs' },
  AdminDisputesTab: { icon: AppIcons.disputes, label: 'Disputes' },
};

/** Admin side: four tabs, badges show what needs a decision. */
export default function AdminTabs() {
  const pending = useAdminPending().data?.length ?? 0;
  const disputes = useAdminDisputes().data?.length ?? 0;

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false, lazy: true }}
      tabBar={(props) => <AppNavBar {...props} items={ITEMS} badges={{ AdminPlumbersTab: pending, AdminDisputesTab: disputes }} />}>
      <Tab.Screen name="AdminOverviewTab" component={AdminOverviewTab} />
      <Tab.Screen name="AdminPlumbersTab" component={AdminPlumbersTab} />
      <Tab.Screen name="AdminJobsTab" component={AdminJobsTab} />
      <Tab.Screen name="AdminDisputesTab" component={AdminDisputesTab} />
    </Tab.Navigator>
  );
}
