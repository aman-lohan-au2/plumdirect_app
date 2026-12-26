import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable as RNPressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcons, AppMotion, AppRadius, AppSpace, colors, text } from '../../theme';
import { ButtonPair, IconButton, NegativeButton, PrimaryButton, SecondaryButton } from './Buttons';

/**
 * A bottom sheet with a drag handle, a title and a close button. Controlled:
 * the screen keeps `visible` in state, so the sheet body can hold its own
 * state like any component.
 */
export function AppSheet({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView style={styles.sheetRoot} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <RNPressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.sheetHeader}>
            <Text style={[text.titleMedium, { flex: 1 }]} accessibilityRole="header">
              {title}
            </Text>
            <IconButton icon={AppIcons.close} label="Close" onPress={onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: AppSpace.x4 }} bounces={false}>
            {children}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── Confirm dialog ─────────────────────────────────────────────────────────

type ConfirmRequest = { title: string; message: string; yes: string; no: string; danger: boolean; resolve: (v: boolean) => void };
let confirmListener: ((r: ConfirmRequest) => void) | null = null;

/** A yes/no question. Resolves true only if the person tapped `yes`. `danger` makes `yes` red (withdraw, remove, sign out). */
export function showAppConfirm(opts: { title: string; message: string; yes?: string; no?: string; danger?: boolean }): Promise<boolean> {
  return new Promise((resolve) => {
    if (!confirmListener) {
      resolve(false);
      return;
    }
    confirmListener({ title: opts.title, message: opts.message, yes: opts.yes ?? 'Yes', no: opts.no ?? 'Cancel', danger: opts.danger ?? false, resolve });
  });
}

// ── Toast ──────────────────────────────────────────────────────────────────

let toastListener: ((message: string) => void) | null = null;

/** A short message at the bottom of the screen. */
export function showAppToast(message: string) {
  toastListener?.(message);
}

/** Mount once near the root: hosts the confirm dialog and the toast. */
export function OverlayHost() {
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    confirmListener = setConfirm;
    toastListener = (message) => {
      if (timer.current) clearTimeout(timer.current);
      setToast(message);
      Animated.timing(opacity, { toValue: 1, duration: AppMotion.medium, easing: AppMotion.easing, useNativeDriver: true }).start();
      timer.current = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: AppMotion.medium, useNativeDriver: true }).start(() => setToast(null));
      }, 3200);
    };
    return () => {
      confirmListener = null;
      toastListener = null;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [opacity]);

  const answer = (v: boolean) => {
    confirm?.resolve(v);
    setConfirm(null);
  };

  return (
    <>
      <Modal visible={confirm != null} transparent animationType="fade" onRequestClose={() => answer(false)} statusBarTranslucent>
        <View style={styles.dialogRoot}>
          <View style={styles.dialog} accessibilityViewIsModal>
            <Text style={text.titleMedium} accessibilityRole="header">
              {confirm?.title}
            </Text>
            <Text style={[text.bodyMedium, { color: colors.textSecondary, marginTop: AppSpace.x3 }]}>{confirm?.message}</Text>
            <View style={{ marginTop: AppSpace.x6 }}>
              <ButtonPair
                secondary={<SecondaryButton label={confirm?.no ?? 'Cancel'} onPress={() => answer(false)} />}
                primary={
                  confirm?.danger ? (
                    <NegativeButton label={confirm?.yes ?? 'Yes'} onPress={() => answer(true)} />
                  ) : (
                    <PrimaryButton label={confirm?.yes ?? 'Yes'} onPress={() => answer(true)} />
                  )
                }
              />
            </View>
          </View>
        </View>
      </Modal>
      {toast ? (
        <Animated.View
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={[styles.toast, { opacity, bottom: insets.bottom + 72 }]}>
          <Text style={[text.bodyMedium, { color: colors.onInverseSurface }]}>{toast}</Text>
        </Animated.View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  sheetRoot: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.scrim },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: AppRadius.sheet,
    borderTopRightRadius: AppRadius.sheet,
    paddingHorizontal: AppSpace.page,
    paddingTop: AppSpace.x2,
    maxHeight: '92%',
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: AppRadius.pill,
    backgroundColor: colors.border,
    marginBottom: AppSpace.x2,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: AppSpace.x2 },
  dialogRoot: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'center', padding: AppSpace.x6 },
  dialog: { backgroundColor: colors.surface, borderRadius: AppRadius.sheet, padding: AppSpace.x6 },
  toast: {
    position: 'absolute',
    left: AppSpace.x4,
    right: AppSpace.x4,
    backgroundColor: colors.inverseSurface,
    borderRadius: AppRadius.control,
    paddingHorizontal: AppSpace.x4,
    paddingVertical: AppSpace.x3,
  },
});
