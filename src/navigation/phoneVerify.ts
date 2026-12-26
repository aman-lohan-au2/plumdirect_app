import type { NavigationProp } from '@react-navigation/native';

import type { RootStackParamList } from './types';

type CanNavigate = Pick<NavigationProp<RootStackParamList>, 'navigate'>;

const waiting = new Map<string, (ok: boolean) => void>();
let next = 0;

/**
 * Pushes the phone sign-in screen and resolves true once the person has
 * verified their mobile with the texted code (and is signed in), false if
 * they went back. Mirrors PhoneAuthScreen.verify in the Flutter app.
 */
export function verifyPhone(navigation: CanNavigate, opts: { title?: string; intro?: string } = {}): Promise<boolean> {
  return new Promise((resolve) => {
    const requestId = `phone-${++next}`;
    waiting.set(requestId, resolve);
    navigation.navigate('PhoneAuth', { requestId, ...opts });
  });
}

/** Called by PhoneAuthScreen: true after sign-in, false when it closes without one. */
export function settlePhoneAuth(requestId: string, ok: boolean) {
  const resolve = waiting.get(requestId);
  if (!resolve) return;
  waiting.delete(requestId);
  resolve(ok);
}
