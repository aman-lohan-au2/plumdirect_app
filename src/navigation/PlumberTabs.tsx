import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { AppNavBar } from '../components/ui';
import { useUnreadCount } from '../hooks/queries';
import HomeTab from '../screens/plumber/HomeTab';
import JobsTab from '../screens/plumber/JobsTab';
import PlumberAccountTab from '../screens/plumber/PlumberAccountTab';
import PlumberUpdatesTab from '../screens/plumber/PlumberUpdatesTab';
import { pushService } from '../services/pushService';
import { AppIcons } from '../theme';
import type { PlumberTabParamList } from './types';

const Tab = createBottomTabNavigator<PlumberTabParamList>();

const ITEMS = {
  HomeTab: { icon: AppIcons.home, label: 'Home' },
  JobsTab: { icon: AppIcons.jobs, label: 'Jobs' },
  PlumberUpdatesTab: { icon: AppIcons.updates, label: 'Notifications' },
  PlumberAccountTab: { icon: AppIcons.account, label: 'Account' },
};

/** Plumber side: four tabs. Reached only with a plumber account. */
export default function PlumberTabs() {
  const unread = useUnreadCount();
  useEffect(() => pushService.consumePending(), []);

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false, lazy: true }}
      tabBar={(props) => <AppNavBar {...props} items={ITEMS} badges={{ PlumberUpdatesTab: unread }} />}>
      <Tab.Screen name="HomeTab" component={HomeTab} />
      <Tab.Screen name="JobsTab" component={JobsTab} />
      <Tab.Screen name="PlumberUpdatesTab" component={PlumberUpdatesTab} />
      <Tab.Screen name="PlumberAccountTab" component={PlumberAccountTab} />
    </Tab.Navigator>
  );
}
