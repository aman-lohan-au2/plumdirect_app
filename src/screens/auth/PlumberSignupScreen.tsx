import React, { useEffect, useState } from 'react';
import { Image, Modal, StyleSheet, Text, View } from 'react-native';
import { useNavigation, usePreventRemove } from '@react-navigation/native';
import { launchCamera, launchImageLibrary, type ImagePickerResponse } from 'react-native-image-picker';

import {
  AppPage,
  AppTextField,
  ButtonPair,
  Callout,
  CheckTile,
  ChoiceChips,
  FeatureRow,
  FieldLabel,
  InlineError,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  showAppToast,
  TertiaryButton,
  TileGroup,
} from '../../components/ui';
import { PostcodePlaceHint } from '../../components/shared/PostcodePlaceHint';
import { useAuth } from '../../contexts/AuthContext';
import { verifyPhone } from '../../navigation/phoneVerify';
import type { RootNavigation, RootScreenProps } from '../../navigation/types';
import { friendlyError, type PickedFile } from '../../services/api';
import { authService } from '../../services/authService';
import { uploadsService } from '../../services/sharedServices';
import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';

const TITLES = ['Join Plumb Direct', 'About you', 'Where you work', 'Photo ID', 'Your free trial'];
const RADII = [5, 10, 15, 20, 25, 30, 40, 50] as const;

/**
 * Registering as a plumber:
 *   1. mobile number, verified by text
 *   2. name, business and email, verified by an emailed code
 *   3. where you work, and a Gas Safe number if he takes gas jobs
 *   4. a photo of your ID
 *
 * Card details for the subscription are added later (see the note on the
 * last step and the README).
 */
export default function PlumberSignupScreen({ navigation }: RootScreenProps<'PlumberSignup'>) {
  const { currentUser, refreshUser, signOut } = useAuth();
  const rootNav = useNavigation<RootNavigation>();
  // Already verified a phone but didn't finish? Carry on from step 1.
  const [step, setStep] = useState(() => (currentUser && !currentUser.accountType ? 1 : 0));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);

  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [email, setEmail] = useState('');
  const [emailCode, setEmailCode] = useState('');
  const [emailDevCode, setEmailDevCode] = useState<string | null>(null);
  const [postcode, setPostcode] = useState('');
  const [doesGas, setDoesGas] = useState(false);
  const [gasSafe, setGasSafe] = useState('');
  const [radius, setRadius] = useState(15);
  const [codeSent, setCodeSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [photoId, setPhotoId] = useState<PickedFile | null>(null);

  const fail = (e: unknown) => {
    setBusy(false);
    setUploading(false);
    setError(typeof e === 'string' ? e : friendlyError(e));
  };

  const back = () => {
    if (step <= 1) {
      navigation.goBack();
    } else {
      setStep(step - 1);
      setError(null);
    }
  };

  // Back from step 2 onwards goes to the previous step, not off the screen.
  usePreventRemove(step > 1 && !leaving, () => back());

  useEffect(() => {
    if (leaving) navigation.reset({ index: 0, routes: [{ name: 'PlumberTabs' }] });
  }, [leaving, navigation]);

  const verifyMobile = async () => {
    const ok = await verifyPhone(rootNav, {
      intro: 'Customers call you on this number once they choose you. We text you a code to check it.',
    });
    if (!ok) return;
    const user = await refreshUser();
    const type = user?.accountType ?? null;
    if (type === 'plumber') {
      setLeaving(true);
    } else if (type === 'customer') {
      fail('This number already has a customer account. Use a different mobile number to register as a plumber.');
      await signOut();
    } else {
      setStep(1);
      setError(null);
    }
  };

  const sendEmailCode = async () => {
    setBusy(true);
    setError(null);
    try {
      const problem = await authService.checkEmail(email);
      if (problem) return fail(problem);
      const res = await authService.sendEmailCode(email);
      setBusy(false);
      setCodeSent(true);
      setEmailDevCode(res.devCode ?? null);
      showAppToast(`Code sent to ${email.trim()}`);
    } catch (e) {
      fail(e);
    }
  };

  const verifyEmail = async () => {
    setBusy(true);
    setError(null);
    try {
      await authService.verifyEmailCode(emailCode);
      setBusy(false);
      setEmailVerified(true);
      setVerifiedEmail(email.trim().toLowerCase());
    } catch (e) {
      fail(e);
    }
  };

  const pickId = async (camera: boolean) => {
    const options = { mediaType: 'photo', maxWidth: 2000, maxHeight: 2000, quality: 0.8 } as const;
    const failText = camera ? "Couldn't open the camera." : "Couldn't open your photos.";
    try {
      const res: ImagePickerResponse = camera ? await launchCamera(options) : await launchImageLibrary(options);
      if (res.didCancel) return;
      const asset = res.assets?.[0];
      if (res.errorCode || !asset?.uri) return fail(failText);
      setPhotoId({ uri: asset.uri, name: asset.fileName ?? 'photo_id.jpg', type: asset.type ?? 'image/jpeg' });
    } catch {
      fail(failText);
    }
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      setUploading(true);
      const idPath = await uploadsService.verificationDocument('photoId', photoId!);
      setUploading(false);
      await authService.completePlumberSignup({
        name: name.trim(),
        businessName: business.trim() === '' ? null : business.trim(),
        postcode: postcode.trim(),
        radiusMiles: radius,
        gasSafeNumber: doesGas && gasSafe.trim() !== '' ? gasSafe.trim() : null,
        photoIdPath: idPath,
      });
      // Push registers itself once the account type is set.
      await refreshUser();
      setLeaving(true);
    } catch (e) {
      fail(e);
    }
  };

  const next = () => {
    setError(null);
    switch (step) {
      case 1:
        if (name.trim().length < 2) return fail('Enter your full name.');
        if (!emailVerified || verifiedEmail !== email.trim().toLowerCase()) {
          return fail('Verify your email address with the code we send you.');
        }
        break;
      case 2: {
        if (postcode.trim().length < 5) return fail('Enter the postcode you work from.');
        if (doesGas) {
          const gs = gasSafe.replace(/\D/g, '');
          if (gs.length !== 6 && gs.length !== 7) {
            return fail('Enter your 6 or 7 digit Gas Safe registration number.');
          }
        }
        break;
      }
      case 3:
        if (!photoId) return fail('Add a photo of your passport, driving licence, UK residence card or other proof.');
        break;
    }
    if (step < TITLES.length - 1) {
      setStep(step + 1);
    } else {
      submit();
    }
  };

  const last = TITLES.length - 1;

  return (
    <>
      <AppPage
        title={TITLES[step]}
        onBack={back}
        bottom={
          step === 0 ? (
            <PrimaryButton label="Verify my mobile number" icon={AppIcons.sms} onPress={verifyMobile} />
          ) : (
            <ButtonPair
              secondary={<SecondaryButton label="Back" onPress={busy ? undefined : back} />}
              primary={
                <PrimaryButton
                  label={busy ? 'Please wait…' : step === last ? 'Create account' : 'Next'}
                  onPress={busy ? undefined : next}
                />
              }
            />
          )
        }>
        {step > 0 ? (
          <View
            style={styles.track}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={`Step ${step} of ${last}`}>
            <View style={[styles.bar, { width: `${(step / last) * 100}%` }]} />
          </View>
        ) : null}
        {step === 0 ? <Intro /> : null}
        {step === 1 ? (
          <>
            <AppTextField
              label="Full name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              placeholder="As it appears on your ID"
            />
            <View style={{ height: AppSpace.x5 }} />
            <AppTextField
              label="Business name (optional)"
              value={business}
              onChangeText={setBusiness}
              autoCapitalize="words"
              placeholder="E.g. Smith Plumbing & Heating"
            />
            <View style={{ height: AppSpace.x5 }} />
            <AppTextField
              label="Email"
              value={email}
              enabled={!busy}
              onChangeText={(v) => {
                setEmail(v);
                if (v.trim().toLowerCase() !== verifiedEmail) setEmailVerified(false);
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              placeholder="you@example.com"
              suffix={
                emailVerified ? (
                  <View style={styles.suffix} accessible accessibilityLabel="Verified">
                    <AppIcons.verified size={AppSize.iconLg} color={colors.success} />
                  </View>
                ) : undefined
              }
            />
            <View style={{ height: AppSpace.x3 }} />
            {emailVerified ? (
              <View style={styles.row}>
                <AppIcons.success size={AppSize.iconSm} color={colors.success} />
                <Text style={[text.labelMedium, styles.verified]}>Email verified</Text>
              </View>
            ) : !codeSent ? (
              <SecondaryButton label="Send me a code" icon={AppIcons.mail} onPress={busy ? undefined : sendEmailCode} />
            ) : (
              <>
                <Text style={[text.bodyMedium, styles.secondary]}>
                  Enter the 6-digit code we emailed you. Check your spam folder if it’s not there.
                </Text>
                <View style={{ height: AppSpace.x3 }} />
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <AppTextField
                      value={emailCode}
                      onChangeText={setEmailCode}
                      keyboardType="number-pad"
                      textContentType="oneTimeCode"
                      maxLength={6}
                      placeholder="000000"
                      accessibilityLabel="Email code"
                      inputStyle={styles.emailCode}
                    />
                  </View>
                  <View style={{ width: AppSpace.x3 }} />
                  <PrimaryButton label="Verify" expand={false} onPress={busy ? undefined : verifyEmail} />
                </View>
                <View style={styles.start}>
                  <TertiaryButton label="Send a new code" onPress={busy ? undefined : sendEmailCode} />
                </View>
                {emailDevCode ? (
                  <Callout icon={AppIcons.emulator} title="Test mode" text={`No real email is sent. Your code is ${emailDevCode}.`} />
                ) : null}
              </>
            )}
          </>
        ) : null}
        {step === 2 ? (
          <>
            <AppTextField
              label="Postcode you work from"
              value={postcode}
              onChangeText={setPostcode}
              autoCapitalize="characters"
              autoComplete="postal-code"
              placeholder="E.g. RG1 3AB"
              icon={AppIcons.coverage}
            />
            <PostcodePlaceHint postcode={postcode} />
            <View style={{ height: AppSpace.x5 }} />
            <FieldLabel>How far will you travel?</FieldLabel>
            <ChoiceChips options={RADII} value={radius as (typeof RADII)[number]} label={(m) => `${m} miles`} onChange={setRadius} />
            <View style={{ height: AppSpace.x5 }} />
            <TileGroup dividerIndent={AppSpace.x4}>
              <CheckTile
                label="I take Gas Safe jobs"
                value={doesGas}
                onChange={(on) => {
                  setDoesGas(on);
                  if (!on) setGasSafe('');
                }}
              />
            </TileGroup>
            {doesGas ? (
              <>
                <AppTextField
                  label="Gas Safe registration number"
                  value={gasSafe}
                  onChangeText={(v) => setGasSafe(v.replace(/\D/g, '').slice(0, 7))}
                  keyboardType="number-pad"
                  maxLength={7}
                  placeholder="6 or 7 digits"
                />
                <View style={{ height: AppSpace.x2 }} />
                <Text style={[text.bodyMedium, styles.secondary]}>
                  Boiler, heating and gas jobs only go to plumbers whose Gas Safe number we have checked.
                </Text>
              </>
            ) : (
              <Text style={[text.bodyMedium, styles.secondary]}>
                Tick this if you want boiler, heating and gas jobs. We will then ask for your Gas Safe number.
              </Text>
            )}
          </>
        ) : null}
        {step === 3 ? (
          <>
            <Text style={text.bodyLarge}>
              Upload a clear photo of any proof of who you are. We use it only to confirm your identity; customers never
              see it.
            </Text>
            <View style={{ height: AppSpace.x3 }} />
            <Text style={[text.bodyMedium, styles.secondary]}>
              Passport, driving licence, UK residence card, or any other photo ID.
            </Text>
            <View style={{ height: AppSpace.x5 }} />
            {photoId ? (
              <Image source={{ uri: photoId.uri }} style={styles.preview} resizeMode="cover" accessibilityLabel="Your photo ID" />
            ) : (
              <View style={styles.placeholder}>
                <AppIcons.idCard size={AppSize.iconLg + AppSpace.x4} color={colors.textTertiary} />
              </View>
            )}
            <View style={{ height: AppSpace.x4 }} />
            <ButtonPair
              secondary={<SecondaryButton label="Take photo" icon={AppIcons.camera} onPress={() => pickId(true)} />}
              primary={<SecondaryButton label="Choose photo" icon={AppIcons.photos} onPress={() => pickId(false)} />}
            />
          </>
        ) : null}
        {step === 4 ? <WhatNext /> : null}
        {error ? <InlineError>{error}</InlineError> : null}
      </AppPage>
      <Modal visible={uploading} transparent animationType="fade" statusBarTranslucent>
        <View style={styles.scrim}>
          <View style={styles.dialog} accessibilityViewIsModal accessibilityLiveRegion="polite">
            <Text style={text.titleMedium}>Uploading your ID…</Text>
            <Text style={[text.bodyMedium, styles.secondary, { marginTop: AppSpace.x2 }]}>This can take a moment.</Text>
          </View>
        </View>
      </Modal>
    </>
  );
}

function Intro() {
  return (
    <>
      <Text style={text.bodyLarge}>
        Get alerts for plumbing jobs near you, from emergencies to bathroom refits. Customers choose who to talk to and
        call you directly.
      </Text>
      <View style={{ height: AppSpace.x6 }} />
      <FeatureRow icon={AppIcons.mobile} title="A UK mobile number" />
      <FeatureRow icon={AppIcons.email} title="An email address" />
      <FeatureRow icon={AppIcons.idCard} title="Photo ID: passport, driving licence, UK residence card or other proof" />
      <FeatureRow icon={AppIcons.location} title="The postcode you work from" />
      <FeatureRow icon={AppIcons.gasSafe} title="Your Gas Safe number, if you do gas work" />
      <View style={{ height: AppSpace.x2 }} />
      <Callout icon={AppIcons.calendar} text="Your first 30 days are free. We check every plumber’s ID before jobs reach them." />
    </>
  );
}

function WhatNext() {
  return (
    <>
      <Callout
        tone="success"
        icon={AppIcons.success}
        title="Your free trial starts today"
        text="You get 30 days of job alerts free. We will contact you to set up billing before your trial ends."
      />
      <View style={{ height: AppSpace.x8 }} />
      <SectionHeader title="What happens next" />
      <View style={{ height: AppSpace.x4 }} />
      <FeatureRow icon={AppIcons.checklist} title="We check your ID, usually within one working day." />
      <FeatureRow icon={AppIcons.alerts} title="Once approved, you start getting job alerts near you." />
      <FeatureRow icon={AppIcons.call} title="When a customer is interested too, you both get each other's mobile number." />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  start: { alignItems: 'flex-start' },
  secondary: { color: colors.textSecondary },
  verified: { color: colors.onSuccessSoft, marginLeft: AppSpace.x2 },
  suffix: { paddingHorizontal: AppSpace.x3 },
  emailCode: { ...text.titleLarge, letterSpacing: AppSpace.x2 - 2 },
  track: { height: 4, backgroundColor: colors.surfaceMuted, marginBottom: AppSpace.x6, overflow: 'hidden' },
  bar: { height: 4, backgroundColor: colors.primary },
  preview: { width: '100%', height: AppSize.preview, borderRadius: AppRadius.card },
  placeholder: {
    height: AppSize.map,
    borderRadius: AppRadius.card,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrim: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'center', padding: AppSpace.x6 },
  dialog: { backgroundColor: colors.surface, borderRadius: AppRadius.sheet, padding: AppSpace.x6 },
});
