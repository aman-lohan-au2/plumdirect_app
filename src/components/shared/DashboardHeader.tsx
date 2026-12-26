import React from 'react';
import { View } from 'react-native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../../contexts/AuthContext';
import { useCustomerMe, usePlumberMe } from '../../hooks/queries';
import type { CustomerTabParamList, PlumberTabParamList } from '../../navigation/types';
import { AppSpace } from '../../theme';
import { plumberName } from '../../utils/jobs';
import { PageTitle } from '../ui';
import { AccountMenu } from './AccountMenu';
import { NotificationBell } from './NotificationBell';

function Header({ children }: { children: React.ReactNode }) {
  return <PageTitle title="Dashboard" trailing={<View style={{ flexDirection: 'row', alignItems: 'center', gap: AppSpace.x3 }}>{children}</View>} />;
}

/** "Dashboard", the notification bell and the plumber's avatar menu, like the admin's. */
export function PlumberDashboardHeader() {
  const navigation = useNavigation<BottomTabNavigationProp<PlumberTabParamList>>();
  const me = usePlumberMe();
  const name = me.data ? plumberName(me.data) : '';
  return (
    <Header>
      <NotificationBell onPress={() => navigation.navigate('PlumberUpdatesTab')} />
      <AccountMenu
        name={name || 'Plumber'}
        signOutHint="You can sign back in with your mobile number."
        onProfile={() => navigation.navigate('PlumberAccountTab')}
      />
    </Header>
  );
}

/** Same header for customers. Hidden while browsing without an account. */
export function CustomerDashboardHeader() {
  const navigation = useNavigation<BottomTabNavigationProp<CustomerTabParamList>>();
  const { accountType } = useAuth();
  const me = useCustomerMe();
  if (accountType !== 'customer') return null;
  return (
    <Header>
      <NotificationBell onPress={() => navigation.navigate('CustomerUpdatesTab')} />
      <AccountMenu
        name={me.data?.name || 'Me'}
        signOutHint="You can sign back in with your mobile number."
        onProfile={() => navigation.navigate('CustomerAccountTab')}
      />
    </Header>
  );
}
