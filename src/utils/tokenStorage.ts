import AsyncStorage from '@react-native-async-storage/async-storage';

import type { User } from '../types/models';

const TOKEN_KEY = 'token';
const USER_KEY = 'current_user';

let cachedToken: string | null | undefined;

export async function getToken(): Promise<string | null> {
  if (cachedToken !== undefined) return cachedToken;
  cachedToken = await AsyncStorage.getItem(TOKEN_KEY);
  return cachedToken;
}

export async function saveSession(token: string, user: User) {
  cachedToken = token;
  await AsyncStorage.setMany({ [TOKEN_KEY]: token, [USER_KEY]: JSON.stringify(user) });
}

export async function saveUser(user: User) {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function loadUser(): Promise<User | null> {
  const raw = await AsyncStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export async function clearSession() {
  cachedToken = null;
  await AsyncStorage.removeMany([TOKEN_KEY, USER_KEY]);
}
