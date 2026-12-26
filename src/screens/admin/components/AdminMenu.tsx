import React from 'react';
import { useNavigation } from '@react-navigation/native';

import { AccountMenu } from '../../../components/shared/AccountMenu';
import type { RootNavigation } from '../../../navigation/types';

export const ADMIN_NAME = 'Admin';

/** The admin's avatar menu: profile and sign out. */
export function AdminMenu() {
  const navigation = useNavigation<RootNavigation>();
  return (
    <AccountMenu
      name={ADMIN_NAME}
      signOutHint="You can sign back in with your admin number."
      onProfile={() => navigation.navigate('AdminProfile')}
    />
  );
}
