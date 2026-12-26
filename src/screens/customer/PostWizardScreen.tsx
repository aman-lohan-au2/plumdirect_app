import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchCamera, launchImageLibrary, type ImagePickerResponse } from 'react-native-image-picker';

import {
  AppHaptics,
  AppTextField,
  BottomActionBar,
  ButtonPair,
  Callout,
  CheckTile,
  ChoiceCard,
  FilterChipButton,
  IconButton,
  InlineError,
  PrimaryButton,
  Pressable,
  SecondaryButton,
  showAppConfirm,
  showAppToast,
  TileGroup,
} from '../../components/ui';
import {
  categoryById,
  GAS_LEAK_ANSWER,
  PROPERTY_QUESTION,
  URGENCY_QUESTION,
  type COption,
  type CQuestion,
} from '../../constants/categories';
import { useAuth } from '../../contexts/AuthContext';
import { qk, useCustomerMe, useInvalidate } from '../../hooks/queries';
import { verifyPhone } from '../../navigation/phoneVerify';
import type { RootScreenProps } from '../../navigation/types';
import { ApiError, friendlyError, type PickedFile } from '../../services/api';
import { authService } from '../../services/authService';
import { jobService } from '../../services/jobService';
import { AppIcon, AppIcons, AppMotion, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import { callNumber } from '../../utils/format';
import { PostcodePlaceHint } from '../../components/shared/PostcodePlaceHint';
import { ProgressModal } from './components/ProgressModal';

const POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MAX_PHOTOS = 6;

type Step = CQuestion | 'description' | 'headline' | 'photos' | 'postcode' | 'details';

/**
 * One question per screen, with a progress bar, Back and Next.
 *
 * Guests can answer everything. On "Post my job" they verify their mobile
 * with a texted code, then the photos are uploaded and the job is posted.
 */
export default function PostWizardScreen({ route, navigation }: RootScreenProps<'PostWizard'>) {
  const category = categoryById(route.params.categoryId) ?? categoryById('other')!;
  const emergency = route.params.emergency ?? false;
  const { currentUser, refreshUser, setUser } = useAuth();
  const { data: me } = useCustomerMe();
  const invalidate = useInvalidate();

  // Question id to the option label shown.
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const start: Record<string, string> = {};
    if (emergency) start.urgency = URGENCY_QUESTION.options[0].label;
    return start;
  });
  const [photos, setPhotos] = useState<PickedFile[]>([]);
  const [index, setIndex] = useState(0);
  const [desc, setDesc] = useState('');
  const [headline, setHeadline] = useState('');
  const [postcode, setPostcode] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [marketing, setMarketing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [posting, setPosting] = useState(false);
  const [gasWarning, setGasWarning] = useState(false);
  const [photoWidth, setPhotoWidth] = useState(0);
  const leaving = useRef(false);
  const scroll = useRef<ScrollView>(null);

  // Fill in what we already know about a signed-in customer.
  const prefilled = useRef(false);
  useEffect(() => {
    if (!me || prefilled.current) return;
    prefilled.current = true;
    setPostcode((p) => p || me.addresses[0]?.postcode || '');
    setName((n) => n || me.name);
    setEmail((e) => e || me.email);
    setMarketing(me.marketing);
  }, [me]);

  const hasProfile = !!me?.name;
  const steps: Step[] = [
    ...category.questions,
    ...(emergency ? [] : [URGENCY_QUESTION]),
    PROPERTY_QUESTION,
    'description',
    'headline',
    'photos',
    'postcode',
    ...(hasProfile ? [] : (['details'] as const)),
  ];
  const i = Math.min(index, steps.length - 1);
  const step = steps[i];
  const isLast = i === steps.length - 1;

  // Async handlers read the latest values from here.
  const latest = useRef({ answers, photos, desc, headline, postcode, name, email, marketing, steps, i, busy, currentUser });
  latest.current = { answers, photos, desc, headline, postcode, name, email, marketing, steps, i, busy, currentUser };

  const progress = useRef(new Animated.Value((i + 1) / (steps.length + 1))).current;
  useEffect(() => {
    Animated.timing(progress, {
      toValue: (i + 1) / (steps.length + 1),
      duration: AppMotion.slow,
      easing: AppMotion.easing,
      useNativeDriver: false,
    }).start();
  }, [i, steps.length, progress]);

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [i]);

  const validate = async (s: Step): Promise<string | null> => {
    const v = latest.current;
    if (typeof s !== 'string') return v.answers[s.id] == null ? 'Choose an option to continue' : null;
    switch (s) {
      case 'description': {
        const t = v.desc.trim();
        if (t.length < 15) return 'Add a little more detail (at least 15 characters)';
        if (/(\d[\s-]?){10,}/.test(t) || t.includes('@')) {
          return "Please don't put phone numbers or emails in the description. You choose who gets your number.";
        }
        return null;
      }
      case 'headline':
        return v.headline.trim().length < 5 ? 'Give your job a short headline' : null;
      case 'photos':
        return null;
      case 'postcode':
        return POSTCODE_RE.test(v.postcode.trim()) ? null : 'Enter a full UK postcode, e.g. RG1 3AB';
      case 'details': {
        if (v.name.trim().length < 2) return 'Enter your name';
        if (!EMAIL_RE.test(v.email.trim())) return 'Enter a valid email address';
        setBusy(true);
        try {
          return await authService.checkEmail(v.email.trim());
        } catch {
          return null; // The server checks again on sign-up.
        } finally {
          setBusy(false);
        }
      }
    }
    return null;
  };

  const suggestHeadline = () => {
    const first = category.questions[0];
    const a = latest.current.answers[first.id];
    if (a == null || a.startsWith("I'm not sure")) return category.name;
    return a.length > 60 ? a.substring(0, 60) : a;
  };

  const valueOf = (q: CQuestion) => {
    const label = latest.current.answers[q.id];
    const o = q.options.find((x) => x.label === label);
    return o ? o.value ?? o.label : label ?? '';
  };

  const submit = async () => {
    const v = latest.current;
    setBusy(true);
    try {
      // 1. Verify the mobile number (skipped if already signed in).
      if (!v.currentUser) {
        const ok = await verifyPhone(navigation, {
          title: 'Verify your mobile',
          intro: "Last step. We'll text you a code. Plumbers only get your number if you choose to share it.",
        });
        if (!ok) return;
      }

      // 2. Create the customer account the first time.
      const user = await refreshUser();
      if (!user) throw new ApiError('No connection. Check your internet and try again.');
      if (user.accountType === 'plumber' || user.accountType === 'admin') {
        throw new ApiError('This number is registered as a plumber account. Use a different number to post jobs.');
      }
      if (user.accountType == null) {
        const res = await authService.completeCustomerSignup({ name: v.name.trim(), email: v.email.trim(), marketing: v.marketing });
        await setUser(res.user);
      }

      // 3. Upload photos and post.
      setPosting(true);
      const result = await jobService
        .postJob(
          {
            category: category.id,
            urgency: valueOf(URGENCY_QUESTION),
            property: v.answers.property ?? '',
            title: v.headline.trim(),
            description: v.desc.trim(),
            answers: Object.fromEntries(
              category.questions.filter((q) => v.answers[q.id] != null).map((q) => [q.title, v.answers[q.id]]),
            ),
            postcode: v.postcode.trim(),
          },
          v.photos,
        )
        .finally(() => setPosting(false));
      AppHaptics.light();
      invalidate(qk.customerJobs, qk.customerMe);

      leaving.current = true;
      if (emergency || result.isEmergency) {
        navigation.replace('JobPosted', { jobId: result.jobId, notified: result.notified, area: result.areaLabel, emergency: true });
      } else {
        navigation.replace('PickPlumbers', { jobId: result.jobId, firstTime: true, notified: result.notified });
      }
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const next = async () => {
    const v = latest.current;
    if (v.busy) return;
    const s = v.steps[v.i];
    const err = await validate(s);
    if (err != null) {
      setError(err);
      return;
    }
    if (s === 'description' && latest.current.headline.length === 0) setHeadline(suggestHeadline());
    Keyboard.dismiss();
    if (v.i === v.steps.length - 1) {
      await submit();
    } else {
      setError(null);
      setIndex(v.i + 1);
    }
  };

  const quit = useCallback(async () => {
    const stop = await showAppConfirm({
      title: 'Stop posting your job?',
      message: "You're only a few steps away from hearing back from local plumbers.",
      yes: 'Stop',
      danger: true,
      no: 'Keep going',
    });
    if (!stop) return;
    leaving.current = true;
    navigation.goBack();
  }, [navigation]);

  const back = useCallback(() => {
    const v = latest.current;
    if (v.busy) return;
    if (v.i === 0) {
      quit();
    } else {
      setError(null);
      setIndex(v.i - 1);
    }
  }, [quit]);

  // Back (button, gesture or Android key) steps back through the questions.
  useLayoutEffect(() => {
    navigation.setOptions({ gestureEnabled: false });
  }, [navigation]);
  useEffect(
    () =>
      navigation.addListener('beforeRemove', (e) => {
        if (leaving.current) return;
        const type = e.data.action.type;
        if (type !== 'GO_BACK' && type !== 'POP') return;
        e.preventDefault();
        back();
      }),
    [navigation, back],
  );

  const pick = async (q: CQuestion, o: COption) => {
    if (o.label === GAS_LEAK_ANSWER) {
      setGasWarning(true);
      return;
    }
    setAnswers((a) => ({ ...a, [q.id]: o.label }));
    setError(null);
    await new Promise<void>((r) => setTimeout(r, 220));
    if (latest.current.steps[latest.current.i] === q) next();
  };

  const addPhotos = async (camera: boolean) => {
    try {
      const room = MAX_PHOTOS - latest.current.photos.length;
      const res: ImagePickerResponse = camera
        ? await launchCamera({ mediaType: 'photo', maxWidth: 1600, maxHeight: 1600, quality: 0.8, saveToPhotos: false })
        : await launchImageLibrary({ mediaType: 'photo', selectionLimit: room, maxWidth: 1600, maxHeight: 1600, quality: 0.8 });
      if (res.didCancel) return;
      if (res.errorCode) throw new Error(res.errorMessage ?? res.errorCode);
      const files: PickedFile[] = (res.assets ?? [])
        .filter((a) => !!a.uri)
        .map((a) => ({ uri: a.uri!, name: a.fileName, type: a.type }));
      setPhotos((p) => [...p, ...files].slice(0, MAX_PHOTOS));
      setError(null);
    } catch {
      showAppToast("Couldn't open your photos. Check the app has permission in Settings.");
    }
  };

  const stepTitle = (t: string, help?: string) => (
    <View style={styles.stepTitle}>
      <Text style={text.titleLarge} accessibilityRole="header">
        {t}
      </Text>
      {help ? <Text style={[text.bodyLarge, styles.secondary, { marginTop: AppSpace.x2 }]}>{help}</Text> : null}
    </View>
  );

  const stepBody = () => {
    if (typeof step !== 'string') {
      return (
        <>
          {stepTitle(step.title, step.help)}
          {step.options.map((o) => (
            <ChoiceCard key={o.label} label={o.label} hint={o.hint} selected={answers[step.id] === o.label} onPress={() => pick(step, o)} />
          ))}
        </>
      );
    }
    switch (step) {
      case 'description':
        return (
          <>
            {stepTitle(
              'Describe the job',
              "What's happening, where in the property, and anything you've already tried. Don't include your phone number or email here.",
            )}
            <AppTextField
              value={desc}
              onChangeText={setDesc}
              autoFocus
              multiline
              minLines={6}
              maxLength={1000}
              autoCapitalize="sentences"
              placeholder="E.g. The pipe under the kitchen sink has been dripping since yesterday. I've put a bowl under it and the stopcock works."
            />
          </>
        );
      case 'headline':
        return (
          <>
            {stepTitle('Give your job a headline', 'A clear title gets more plumbers interested. We suggested one for you.')}
            <AppTextField
              value={headline}
              onChangeText={setHeadline}
              maxLength={60}
              autoCapitalize="sentences"
              placeholder={category.headlineHint}
            />
          </>
        );
      case 'photos': {
        const gap = AppSpace.x2;
        const tile = photoWidth > 0 ? (photoWidth - 2 * gap) / 3 : 96;
        const Close = AppIcons.close;
        return (
          <>
            {stepTitle(
              'Add photos',
              'Optional, but photos help plumbers understand the job, bring the right parts and give you a fairer price.',
            )}
            <View style={[styles.wrap, { gap }]} onLayout={(e) => setPhotoWidth(e.nativeEvent.layout.width)}>
              {photos.map((p, k) => (
                <View key={`${p.uri}-${k}`} style={{ width: tile, height: tile }}>
                  <Image source={{ uri: p.uri }} style={[styles.photo, { width: tile, height: tile }]} />
                  <Pressable
                    onPress={() => setPhotos((list) => list.filter((_, n) => n !== k))}
                    borderRadius={AppRadius.pill}
                    containerStyle={styles.removeWrap}
                    style={styles.remove}
                    accessibilityLabel={`Remove photo ${k + 1}`}
                    accessibilityRole="button">
                    <View style={styles.removeDot}>
                      <Close size={AppSize.iconXs} color={colors.onInverseSurface} />
                    </View>
                  </Pressable>
                </View>
              ))}
              {photos.length < MAX_PHOTOS ? (
                <>
                  <PhotoButton size={tile} icon={AppIcons.camera} label="Camera" onPress={() => addPhotos(true)} />
                  <PhotoButton size={tile} icon={AppIcons.photos} label="Gallery" onPress={() => addPhotos(false)} />
                </>
              ) : null}
            </View>
            <Text style={[text.bodyMedium, styles.secondary, { marginTop: AppSpace.x4 }]}>
              {photos.length === 0 ? 'No photos yet. You can skip this step.' : `${photos.length} of 6 added.`}
            </Text>
          </>
        );
      }
      case 'postcode': {
        const addresses = me?.addresses ?? [];
        return (
          <>
            {stepTitle('Where is the job?', 'We use the postcode to find plumbers near you. Plumbers only see your town.')}
            <AppTextField
              value={postcode}
              onChangeText={setPostcode}
              autoCapitalize="characters"
              autoCorrect={false}
              placeholder="E.g. RG1 3AB"
              icon={AppIcons.location}
            />
            <PostcodePlaceHint postcode={postcode} />
            {addresses.length > 1 ? (
              <View style={[styles.wrap, { columnGap: AppSpace.x2, marginTop: AppSpace.x2 }]}>
                {addresses.map((a, k) => (
                  <FilterChipButton
                    key={`${a.label}-${k}`}
                    label={`${a.label} · ${a.postcode}`}
                    icon={AppIcons.addresses}
                    selected={postcode.trim().toUpperCase() === a.postcode}
                    onPress={() => setPostcode(a.postcode)}
                  />
                ))}
              </View>
            ) : null}
          </>
        );
      }
      case 'details':
        return (
          <>
            {stepTitle('Your details', "Plumbers see your first name only. Next we'll text a code to your mobile to check it's you.")}
            <AppTextField
              label="Name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              placeholder="Your name"
            />
            <View style={{ height: AppSpace.x5 }} />
            <AppTextField
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              placeholder="you@example.com"
            />
            <View style={{ height: AppSpace.x5 }} />
            <TileGroup dividerIndent={AppSpace.x4}>
              <CheckTile
                label="Send me plumbing tips and offers. I can unsubscribe at any time."
                value={marketing}
                onChange={setMarketing}
              />
            </TileGroup>
            <Text style={[text.bodyMedium, styles.secondary]}>
              By posting, you agree to our{' '}
              <Text style={styles.link} accessibilityRole="link" onPress={() => navigation.navigate('Legal', { doc: 'customerTerms' })}>
                Terms
              </Text>{' '}
              and{' '}
              <Text style={styles.link} accessibilityRole="link" onPress={() => navigation.navigate('Legal', { doc: 'customerPrivacy' })}>
                Privacy notice
              </Text>
              .
            </Text>
          </>
        );
    }
    return null;
  };

  const CategoryIcon = category.icon;
  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View style={styles.header}>
        <CategoryIcon size={AppSize.icon} color={colors.textSecondary} />
        <Text numberOfLines={1} style={[text.labelLarge, styles.headerTitle]}>
          {category.name}
        </Text>
        <IconButton icon={AppIcons.close} label="Stop posting" onPress={busy ? undefined : quit} />
      </View>
      <View style={styles.progressWrap} accessible accessibilityLabel={`Step ${i + 1} of ${steps.length}`}>
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
            ]}
          />
        </View>
      </View>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scroll}
          style={styles.flex}
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          {i === 0 && emergency ? (
            <View style={{ marginBottom: AppSpace.x6 }}>
              <Callout
                tone="emergency"
                icon={AppIcons.emergency}
                text="Marked as an emergency. It goes straight to nearby plumbers who do emergency call-outs. If water is escaping, turn off your stopcock now. It's usually under the kitchen sink."
              />
            </View>
          ) : null}
          {stepBody()}
          {error ? <InlineError>{error}</InlineError> : null}
        </ScrollView>
        <BottomActionBar>
          <ButtonPair
            secondary={<SecondaryButton label="Back" onPress={busy ? undefined : back} />}
            primary={<PrimaryButton label={busy ? 'Please wait…' : isLast ? 'Post my job' : 'Next'} onPress={busy ? undefined : next} />}
          />
        </BottomActionBar>
      </KeyboardAvoidingView>
      <ProgressModal visible={posting} message="Posting your job" />
      <GasWarning visible={gasWarning} onClose={() => setGasWarning(false)} />
    </SafeAreaView>
  );
}

/** A square tile that adds photos from the camera or the gallery. */
function PhotoButton({ size, icon: Icon, label, onPress }: { size: number; icon: AppIcon; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      color={colors.surfaceMuted}
      borderRadius={AppRadius.control}
      style={[styles.photoButton, { width: size, height: size }]}
      accessibilityLabel={`Add photos from ${label.toLowerCase()}`}>
      <Icon size={AppSize.iconLg} color={colors.textPrimary} />
      <Text style={[text.labelMedium, { marginTop: AppSpace.x2 }]}>{label}</Text>
    </Pressable>
  );
}

/** "I can smell gas" stops the post and points at the emergency line. */
function GasWarning({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const Warning = AppIcons.warning;
  const Call = AppIcons.call;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.dialogRoot}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <Warning size={AppSize.iconLg + AppSpace.x2} color={colors.emergency} style={styles.dialogIcon} />
          <Text style={[text.titleMedium, styles.center]} accessibilityRole="header">
            If you can smell gas, act now
          </Text>
          <Text style={[text.bodyMedium, styles.secondary, { marginTop: AppSpace.x3 }]}>
            Don't post a job. Open doors and windows, don't use light switches or flames, turn off the gas at the meter if you can,
            and call the National Gas Emergency Service. The call is free, 24 hours a day.
          </Text>
          <View style={{ marginTop: AppSpace.x6 }}>
            <Pressable
              onPress={() => {
                onClose();
                callNumber('0800111999');
              }}
              color={colors.emergency}
              pressedColor={colors.emergencyPressed}
              borderRadius={AppRadius.control}
              style={styles.callButton}
              accessibilityLabel="Call 0800 111 999"
              accessibilityRole="button">
              <Call size={AppSize.icon} color={colors.onEmergency} style={{ marginRight: AppSpace.x2 }} />
              <Text style={[text.labelLarge, { color: colors.onEmergency }]}>0800 111 999</Text>
            </Pressable>
            <View style={{ height: AppSpace.x2 }} />
            <SecondaryButton label="Close" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  header: { height: 56, flexDirection: 'row', alignItems: 'center', paddingLeft: AppSpace.page, paddingRight: AppSpace.x2 },
  headerTitle: { flex: 1, color: colors.textSecondary, marginLeft: AppSpace.x2 },
  progressWrap: { paddingHorizontal: AppSpace.page, paddingBottom: AppSpace.x1 },
  progressTrack: { height: 4, borderRadius: AppRadius.pill, backgroundColor: colors.primarySoft, overflow: 'hidden' },
  progressFill: { height: 4, backgroundColor: colors.primary },
  body: { paddingHorizontal: AppSpace.page, paddingTop: AppSpace.x6, paddingBottom: AppSpace.x6 },
  stepTitle: { paddingBottom: AppSpace.x5 },
  secondary: { color: colors.textSecondary },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  photo: { borderRadius: AppRadius.control },
  removeWrap: { position: 'absolute', top: 0, right: 0 },
  remove: { width: AppSize.tapTarget, height: AppSize.tapTarget, alignItems: 'center', justifyContent: 'center' },
  removeDot: {
    width: AppSize.pill,
    height: AppSize.pill,
    borderRadius: AppSize.pill / 2,
    backgroundColor: colors.inverseSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoButton: { alignItems: 'center', justifyContent: 'center' },
  link: { ...text.labelLarge, color: colors.primaryInk, textDecorationLine: 'underline' },
  dialogRoot: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'center', padding: AppSpace.x6 },
  dialog: { backgroundColor: colors.surface, borderRadius: AppRadius.sheet, padding: AppSpace.x6 },
  dialogIcon: { alignSelf: 'center', marginBottom: AppSpace.x4 },
  center: { textAlign: 'center' },
  callButton: {
    minHeight: AppSize.button,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: AppSpace.x5,
  },
});
