import { Platform, Vibration } from 'react-native';

/**
 * A light tap on key actions only: saving a job, posting a job, responding
 * to a job and hiring. Nothing else buzzes.
 */
export const AppHaptics = {
  light() {
    if (Platform.OS === 'android') Vibration.vibrate(10);
  },
};
