import { CommonActions, createNavigationContainerRef, StackActions } from '@react-navigation/native';

import type { CustomerTabParamList, PlumberTabParamList, RootStackParamList } from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

/** Replaces the whole stack with one screen (e.g. after sign-in or sign-out). */
export function resetTo<K extends keyof RootStackParamList>(name: K, params?: RootStackParamList[K]) {
  if (!navigationRef.isReady()) return;
  navigationRef.dispatch(CommonActions.reset({ index: 0, routes: [{ name, params } as never] }));
}

/** Pops back to the tab app and selects a tab. */
export function goToCustomerTab(tab: keyof CustomerTabParamList) {
  if (!navigationRef.isReady()) return;
  if (navigationRef.canGoBack()) navigationRef.dispatch(StackActions.popToTop());
  navigationRef.navigate('CustomerTabs', { screen: tab });
}

export function goToPlumberTab(tab: keyof PlumberTabParamList) {
  if (!navigationRef.isReady()) return;
  if (navigationRef.canGoBack()) navigationRef.dispatch(StackActions.popToTop());
  navigationRef.navigate('PlumberTabs', { screen: tab });
}
