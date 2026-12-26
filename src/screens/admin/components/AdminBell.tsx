import React from 'react';
import { useNavigation } from '@react-navigation/native';

import { NotificationBell } from '../../../components/shared/NotificationBell';
import type { RootNavigation } from '../../../navigation/types';

/** The bell next to the admin avatar. */
export function AdminBell() {
  const navigation = useNavigation<RootNavigation>();
  return <NotificationBell onPress={() => navigation.navigate('AdminNotifications')} />;
}
