import React, { useState } from 'react';
import { LayoutAnimation, StyleSheet, Text, View } from 'react-native';

import { ScorePicker } from '../../components/shared/Scores';
import {
  AppPage,
  AppTextField,
  AppTile,
  EmptyState,
  FieldLabel,
  PrimaryButton,
  Pressable,
  showAppToast,
  TileGroup,
} from '../../components/ui';
import type { Audience, LegalDoc, RootScreenProps } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { supportService } from '../../services/sharedServices';
import { AppIcons, AppMotion, AppRadius, AppSize, AppSpace, cardDepth, colors, text } from '../../theme';
import { openLink } from '../../utils/format';

type Faq = [question: string, answer: string];

const CUSTOMER_FAQS: Faq[] = [
  ['Is it free to post a job?', 'Yes. Posting is free and you never have to hire anyone who replies.'],
  [
    'Who sees my phone number?',
    'Only plumbers you choose. When a plumber is interested you tap Interested to swap mobile numbers, or ' +
      'Not interested. Those plumbers also see your postcode. They never see your email.',
  ],
  [
    'How are plumbers checked?',
    'Every plumber verifies their mobile and email and uploads photo ID, which our team checks before ' +
      'they can see jobs. Gas jobs only go to Gas Safe registered engineers.',
  ],
  [
    'Why do I have to leave a review to close a job?',
    'Honest reviews are how Plumb Direct keeps good plumbers at the top and removes poor ones. It takes under a minute.',
  ],
  ['How do I pay the plumber?', 'You agree the price and pay the plumber directly. Plumb Direct never takes payment for the work.'],
];

const PLUMBER_FAQS: Faq[] = [
  [
    'How does Plumb Direct charge?',
    'A flat monthly subscription with no lead fees. Your first month is free. Every job near you that ' +
      'matches your trades is yours to reply to.',
  ],
  [
    "How do I get a customer's number?",
    "Tap I'm interested on a job. If the customer taps Interested too, you swap mobile numbers and get " +
      'a Call button and the job postcode.',
  ],
  [
    'Why am I not seeing many jobs?',
    'Check your coverage area and working hours in Account. A wider area means more jobs. Emergency jobs ' +
      'still reach you outside your hours unless you turn that off in Alerts.',
  ],
  [
    'What happens when I tap I was hired?',
    'We ask the customer to confirm. Once they do, the job counts towards your completed jobs and the ' +
      'customer is asked for a review when they close it.',
  ],
  ['What does Gas Safe needed mean?', 'The job involves gas work. Only engineers we have verified on the Gas Safe Register see it.'],
];

const faqsFor = (a: Audience) => (a === 'plumber' ? PLUMBER_FAQS : CUSTOMER_FAQS);

export function HelpCentreScreen({ route, navigation }: RootScreenProps<'HelpCentre'>) {
  const { audience } = route.params;
  const [query, setQuery] = useState('');
  const q = query.toLowerCase();
  const list = faqsFor(audience).filter(([a, b]) => `${a} ${b}`.toLowerCase().includes(q));
  return (
    <AppPage title="Help centre">
      <AppTextField placeholder="Search help" icon={AppIcons.search} returnKeyType="search" value={query} onChangeText={setQuery} />
      <View style={{ height: AppSpace.x4 }} />
      {list.length === 0 ? (
        <EmptyState
          icon={AppIcons.noResults}
          message="Nothing found. Try Contact us."
          actionLabel="Contact us"
          onAction={() => navigation.replace('ContactUs', { audience })}
        />
      ) : null}
      {list.map(([question, answer]) => (
        <FaqTile key={question} question={question} answer={answer} />
      ))}
    </AppPage>
  );
}

function FaqTile({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  const Chevron = AppIcons.chevronDown;
  return (
    <View style={styles.faq}>
      <Pressable
        borderRadius={0}
        onPress={() => {
          LayoutAnimation.configureNext(LayoutAnimation.create(AppMotion.medium, 'easeOut', 'opacity'));
          setOpen(!open);
        }}
        style={styles.faqHead}
        accessibilityState={{ expanded: open }}
        accessibilityLabel={question}>
        <Text style={[text.titleSmall, { flex: 1 }]}>{question}</Text>
        <Chevron size={AppSize.icon} color={colors.textSecondary} style={{ marginLeft: AppSpace.x3, transform: [{ rotate: open ? '180deg' : '0deg' }] }} />
      </Pressable>
      {open ? <Text style={[text.bodyLarge, styles.faqBody]}>{answer}</Text> : null}
    </View>
  );
}

export function ContactUsScreen({ route, navigation }: RootScreenProps<'ContactUs'>) {
  const { audience } = route.params;
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async () => {
    const msg = message.trim();
    if (msg.length < 10) {
      showAppToast('Tell us a little more so we can help');
      return;
    }
    setBusy(true);
    try {
      await supportService.send({ kind: 'contact', message: msg });
      navigation.goBack();
      showAppToast("Sent. We'll reply by text or email within one working day.");
    } catch (e) {
      setBusy(false);
      showAppToast(friendlyError(e));
    }
  };

  const External = AppIcons.external;
  return (
    <AppPage
      title="Contact us"
      intro="We're around Monday to Saturday, 8am to 6pm."
      bottom={<PrimaryButton label={busy ? 'Sending…' : 'Send message'} onPress={busy ? undefined : send} />}>
      <AppTextField
        label="How can we help?"
        value={message}
        onChangeText={setMessage}
        multiline
        minLines={5}
        maxLength={2000}
        autoCapitalize="sentences"
        placeholder="Describe the problem, and which job it is about if any"
      />
      <View style={{ height: AppSpace.x6 }} />
      <TileGroup>
        <AppTile
          icon={AppIcons.mail}
          label="Email support"
          trailing={<External size={AppSize.iconSm} color={colors.textTertiary} />}
          onPress={() => openLink('mailto:support@plumbnow.app?subject=Help')}
        />
        <AppTile icon={AppIcons.help} label="Browse the help centre" onPress={() => navigation.replace('HelpCentre', { audience })} />
      </TileGroup>
    </AppPage>
  );
}

export function FeedbackScreen({ navigation }: RootScreenProps<'Feedback'>) {
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (score === 0 && message.trim().length === 0) {
      showAppToast('Add a score or a comment');
      return;
    }
    setBusy(true);
    try {
      await supportService.send({ kind: 'feedback', message: message.trim(), rating: score === 0 ? null : score });
      navigation.goBack();
      showAppToast('Thanks for the feedback');
    } catch (e) {
      setBusy(false);
      showAppToast(friendlyError(e));
    }
  };

  return (
    <AppPage
      title="Send feedback"
      intro="Tell us what works and what does not. We read everything."
      bottom={<PrimaryButton label={busy ? 'Sending…' : 'Send'} onPress={busy ? undefined : send} />}>
      <FieldLabel>How likely are you to recommend Plumb Direct to a friend?</FieldLabel>
      <ScorePicker value={score} low="1  Not likely" high="Very likely  10" onChange={setScore} />
      <View style={{ height: AppSpace.x6 }} />
      <AppTextField
        label="Anything else?"
        value={message}
        onChangeText={setMessage}
        multiline
        minLines={5}
        maxLength={2000}
        autoCapitalize="sentences"
        placeholder="Your thoughts"
      />
    </AppPage>
  );
}

const LEGAL: Record<LegalDoc, { title: string; paragraphs: string[] }> = {
  customerTerms: {
    title: 'Terms of use',
    paragraphs: [
      'Draft terms for testing. Have a solicitor review these before launch.',
      'Posting a job is free. You are under no obligation to hire any plumber who responds.',
      'Price, timing and payment for the work are agreed directly between you and the plumber. Plumb Direct is ' +
        'not a party to that agreement.',
      'Only review plumbers who have actually worked for you, and keep reviews honest and factual.',
    ],
  },
  customerPrivacy: {
    title: 'Privacy notice',
    paragraphs: [
      'Draft privacy notice for testing. Have it reviewed before launch.',
      'Plumbers near you see your job description, photos and town. Your mobile number is only shared ' +
        'with plumbers you choose. Your email and full address are never shown to plumbers.',
      'Contact details on a job are deleted 90 days after the job closes.',
      'You can ask us to export or delete your data at any time from Contact us.',
    ],
  },
  plumberTerms: {
    title: 'Terms of use',
    paragraphs: [
      'Draft terms for testing. Have a solicitor review these before launch.',
      'You must hold the right qualifications and insurance for every job you take on, including Gas Safe ' +
        'registration for any gas work.',
      'Your subscription gives access to jobs in your area. Payment for the work is agreed directly between ' +
        'you and the customer.',
      "Only use a customer's number for the job they posted. Never add them to marketing lists.",
    ],
  },
  plumberPrivacy: {
    title: 'Privacy notice',
    paragraphs: [
      'Draft privacy notice for testing. Have it reviewed before launch.',
      'We store your business details, coverage area, ID document and job history so the service works. ' +
        'Only our checking team can see your ID.',
      'Customers see your public profile: name, business, photo, reviews and completed jobs. Your mobile ' +
        'number is never shown to customers.',
      'You can ask us to export or delete your data at any time from Contact us.',
    ],
  },
};

export function LegalScreen({ route }: RootScreenProps<'Legal'>) {
  const doc = LEGAL[route.params.doc];
  return (
    <AppPage title={doc.title}>
      {doc.paragraphs.map((p) => (
        <Text key={p} style={[text.bodyLarge, { marginBottom: AppSpace.x4 }]}>
          {p}
        </Text>
      ))}
    </AppPage>
  );
}

const styles = StyleSheet.create({
  faq: { marginBottom: AppSpace.x2, borderRadius: AppRadius.card, overflow: 'hidden', backgroundColor: colors.surfaceMuted, ...cardDepth },
  faqHead: { flexDirection: 'row', alignItems: 'center', padding: AppSpace.x4 },
  faqBody: { color: colors.textSecondary, paddingHorizontal: AppSpace.x4, paddingBottom: AppSpace.x4 },
});
