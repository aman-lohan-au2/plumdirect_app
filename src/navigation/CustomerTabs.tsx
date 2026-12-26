import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { AppNavBar } from '../components/ui';
import { useUnreadCount } from '../hooks/queries';
import CustomerAccountTab from '../screens/customer/CustomerAccountTab';
import CustomerUpdatesTab from '../screens/customer/CustomerUpdatesTab';
import MyJobsTab from '../screens/customer/MyJobsTab';
import PostTab from '../screens/customer/PostTab';
import { pushService } from '../services/pushService';
import { AppIcons } from '../theme';
import type { CustomerTabParamList } from './types';

const Tab = createBottomTabNavigator<CustomerTabParamList>();

const ITEMS = {
  PostTab: { icon: AppIcons.dashboard, label: 'Dashboard' },
  MyJobsTab: { icon: AppIcons.jobs, label: 'My jobs' },
  CustomerUpdatesTab: { icon: AppIcons.updates, label: 'Notifications' },
  CustomerAccountTab: { icon: AppIcons.account, label: 'Account' },
};

/** Customer side: four tabs. Guests can browse and post; the mobile is verified when they post. */
export default function CustomerTabs() {
  const unread = useUnreadCount();
  useEffect(() => pushService.consumePending(), []);

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false, lazy: true }}
      tabBar={(props) => (
        <AppNavBar
          {...props}
          items={ITEMS}
          badges={{ CustomerUpdatesTab: unread }}
          centerAction={{
            icon: AppIcons.plus,
            label: 'Post a job',
            afterRoute: 'MyJobsTab',
            onPress: () => props.navigation.navigate('PostTab', { scrollToTypes: Date.now() }),
          }}
        />
      )}>
      <Tab.Screen name="PostTab" component={PostTab} />
      <Tab.Screen name="MyJobsTab" component={MyJobsTab} />
      <Tab.Screen name="CustomerUpdatesTab" component={CustomerUpdatesTab} />
      <Tab.Screen name="CustomerAccountTab" component={CustomerAccountTab} />
    </Tab.Navigator>
  );
}
