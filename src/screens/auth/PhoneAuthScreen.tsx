import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { AppPage, AppTextField, Callout, InlineError, PrimaryButton, TertiaryButton } from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { settlePhoneAuth } from '../../navigation/phoneVerify';
import type { RootScreenProps } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { authService } from '../../services/authService';
import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import { looksLikeUkMobile, prettyPhone, toE164 } from '../../utils/format';

const DEFAULT_TITLE = 'Your mobile number';
const DEFAULT_INTRO = "We'll text you a code to check it's you.";

/**
 * Verifies a UK mobile number with a texted 6-digit code.
 *
 * Settles the verifyPhone() promise with true once signed in. Used for
 * customer sign-in, the end of the job-posting flow, plumber registration
 * and admin sign-in.
 */
export default function PhoneAuthScreen({ route, navigation }: RootScreenProps<'PhoneAuth'>) {
  const { requestId, title = DEFAULT_TITLE, intro = DEFAULT_INTRO } = route.params;
  const { signIn } = useAuth();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Going back without signing in resolves the caller with false.
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      settlePhoneAuth(requestId, false);
    },
    [requestId],
  );

  const startResendTimer = () => {
    if (timer.current) clearInterval(timer.current);
    setResendIn(30);
    timer.current = setInterval(() => {
      setResendIn((s) => {
        if (s <= 1 && timer.current) {
          clearInterval(timer.current);
          timer.current = null;
        }
        return s - 1;
      });
    }, 1000);
  };

  const send = async () => {
    if (!looksLikeUkMobile(phone)) {
      setError('Enter a UK mobile number, for example 07700 900123.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await authService.sendCode(phone);
      setSentTo(res.phone ?? toE164(phone));
      setDevCode(res.devCode ?? null);
      setBusy(false);
      startResendTimer();
    } catch (e) {
      setBusy(false);
      setError(friendlyError(e));
    }
  };

  const verify = async (value = code) => {
    if (value.trim().length !== 6) {
      setError('Enter the 6-digit code.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await authService.verifyCode(sentTo!, value);
      await signIn(res.token, res.user);
      settlePhoneAuth(requestId, true);
      navigation.goBack();
    } catch (e) {
      setBusy(false);
      setError(friendlyError(e));
    }
  };

  const awaiting = sentTo != null;
  const number = toE164(phone);

  return (
    <AppPage
      title={awaiting ? 'Enter your code' : title}
      intro={awaiting ? `We sent a 6-digit code to ${prettyPhone(number)}.` : intro}
      bottom={
        <PrimaryButton
          label={busy ? 'Please wait…' : awaiting ? 'Verify' : 'Send code'}
          onPress={busy ? undefined : awaiting ? () => verify() : send}
        />
      }>
      {!awaiting ? (
        <PhoneField value={phone} onChangeText={setPhone} onSubmit={send} />
      ) : (
        <>
          <AppTextField
            key="code"
            value={code}
            onChangeText={(v) => {
              setCode(v);
              if (v.trim().length === 6 && !busy) verify(v);
            }}
            autoFocus
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            maxLength={6}
            placeholder="000000"
            inputStyle={styles.codeInput}
          />
          <View style={{ height: AppSpace.x2 }} />
          <View style={styles.codeActions}>
            <TertiaryButton
              label={resendIn > 0 ? `Send a new code in ${resendIn}s` : 'Send a new code'}
              onPress={resendIn > 0 || busy ? undefined : send}
            />
            <TertiaryButton
              label="Change number"
              onPress={
                busy
                  ? undefined
                  : () => {
                      setSentTo(null);
                      setDevCode(null);
                      setCode('');
                      setError(null);
                    }
              }
            />
          </View>
        </>
      )}
      {error ? <InlineError>{error}</InlineError> : null}
      {awaiting && devCode ? (
        <View style={{ marginTop: AppSpace.x5 }}>
          <Callout icon={AppIcons.emulator} title="Test mode" text={`No real text is sent. Your code is ${devCode}.`} />
        </View>
      ) : null}
      <Text style={[text.bodySmall, styles.footnote]}>
        Standard text message rates may apply. Your number is only shared with plumbers you tap Interested on.
      </Text>
    </AppPage>
  );
}

/** The mobile number field, with a fixed +44 in front. */
function PhoneField({ value, onChangeText, onSubmit }: { value: string; onChangeText: (v: string) => void; onSubmit: () => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.phoneField, focused ? styles.phoneFocused : null]}>
      <Text style={[text.titleMedium, styles.prefix]}>+44</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        autoFocus
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        placeholder="07700 900123"
        placeholderTextColor={colors.textTertiary}
        selectionColor={colors.primary}
        cursorColor={colors.primary}
        returnKeyType="done"
        onSubmitEditing={onSubmit}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel="Mobile number"
        style={[text.titleMedium, styles.phoneInput]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  codeInput: { ...text.headlineMedium, letterSpacing: AppSpace.x2, textAlign: 'center', paddingLeft: AppSpace.x4 },
  codeActions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  footnote: { color: colors.textTertiary, marginTop: AppSpace.x5 },
  phoneField: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: AppSize.field,
    borderRadius: AppRadius.control,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: colors.surfaceMuted,
  },
  phoneFocused: { borderColor: colors.primaryInk },
  prefix: { color: colors.textSecondary, marginLeft: AppSpace.x4, marginRight: AppSpace.x2 },
  phoneInput: { flex: 1, paddingRight: AppSpace.x4, paddingVertical: AppSpace.x3, minHeight: AppSize.field - 3 },
});
