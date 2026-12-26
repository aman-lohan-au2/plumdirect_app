import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PushBannerHost, showPushBanner } from './src/components/shared/PushBanner';
import { OverlayHost } from './src/components/ui';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { navigationRef } from './src/navigation/navigationRef';
import { openNotification, setNotificationRole } from './src/navigation/notificationRouter';
import RootNavigator from './src/navigation/RootNavigator';
import { pushService } from './src/services/pushService';
import { queryClient } from './src/services/queryClient';
import { colors } from './src/theme';

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.canvas,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.divider,
    notification: colors.primary,
  },
};

pushService.init({ onOpen: (data) => openNotification(data), onBanner: showPushBanner });

function Root() {
  const { accountType } = useAuth();
  useEffect(() => setNotificationRole(accountType), [accountType]);

  return (
    <>
      <NavigationContainer ref={navigationRef} theme={navTheme}>
        <RootNavigator />
      </NavigationContainer>
      <PushBannerHost onView={(data) => pushService.open(data)} />
      <OverlayHost />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor={colors.canvas} />
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Root />
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
