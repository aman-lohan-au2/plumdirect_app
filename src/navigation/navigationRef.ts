import { CommonActions, createNavigationContainerRef, StackActions } from '@react-navigation/native';

import type { CustomerTabParamList, PlumberTabParamList, RootStackParamList } from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

/** Replaces the whole stack with one screen (e.g. after sign-in or sign-out). */
export function resetTo<K extends keyof RootStackParamList>(name: K, params?: RootStackParamList[K]) {
  if (!navigationRef.isReady()) return;
  navigationRef.dispatch(CommonActions.reset({ index: 0, routes: [{ name, params } as never] }));
}

/**
 * Returns to the first screen of the root stack, but only when a screen is
 * actually stacked on top of the tabs. `canGoBack()` is also true after
 * switching tabs, and popping then shows "POP_TO_TOP was not handled".
 */
export function popToTabs() {
  if (!navigationRef.isReady()) return;
  const root = navigationRef.getRootState();
  if (root && root.index > 0) navigationRef.dispatch(StackActions.popToTop());
}

/** Pops back to the tab app and selects a tab. */
export function goToCustomerTab(tab: keyof CustomerTabParamList) {
  if (!navigationRef.isReady()) return;
  popToTabs();
  navigationRef.navigate('CustomerTabs', { screen: tab });
}

export function goToPlumberTab(tab: keyof PlumberTabParamList) {
  if (!navigationRef.isReady()) return;
  popToTabs();
  navigationRef.navigate('PlumberTabs', { screen: tab });
}
