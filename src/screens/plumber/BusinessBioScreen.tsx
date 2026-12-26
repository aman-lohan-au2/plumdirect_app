import React, { useState } from 'react';
import { View } from 'react-native';

import { AppPage, AppTextField, ChoiceCard, PrimaryButton, SectionHeader, showAppToast } from '../../components/ui';
import type { RootScreenProps } from '../../navigation/types';
import { AppSpace } from '../../theme';
import type { PlumberSelf } from '../../types/models';
import { useSaveMe } from './components/plumberData';
import { WithMe } from './components/WithMe';

export default function BusinessBioScreen({ navigation }: RootScreenProps<'BusinessBio'>) {
  return <WithMe title="Business bio">{(me) => <BioForm me={me} onDone={() => navigation.goBack()} />}</WithMe>;
}

function BioForm({ me, onDone }: { me: PlumberSelf; onDone: () => void }) {
  const saveMe = useSaveMe();
  const [business, setBusiness] = useState(me.businessName ?? '');
  const [bio, setBio] = useState(me.bio);
  const [guarantee, setGuarantee] = useState<boolean | null>(me.offersGuarantee);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const text = bio.trim();
    if (/(\d[\s-]?){10,}/.test(text) || text.includes('@') || text.includes('www.')) {
      showAppToast('Please keep phone numbers, emails and websites out of your bio');
      return;
    }
    setBusy(true);
    const ok = await saveMe({ businessName: business.trim(), bio: text, offersGuarantee: guarantee }, 'Saved');
    setBusy(false);
    if (ok) onDone();
  };

  return (
    <AppPage
      title="Business bio"
      intro="Customers read this before they tap Interested. Say what you do and what makes you different."
      bottom={<PrimaryButton label={busy ? 'Saving…' : 'Save'} disabled={busy} onPress={submit} />}>
      <AppTextField
        label="Business name (optional)"
        value={business}
        onChangeText={setBusiness}
        autoCapitalize="words"
        placeholder="e.g. Smith Plumbing"
      />
      <View style={{ height: AppSpace.x5 }} />
      <AppTextField
        label="About your business"
        value={bio}
        onChangeText={setBio}
        multiline
        minLines={6}
        maxLength={600}
        autoCapitalize="sentences"
        placeholder="What you do, where you work, how long you have been trading"
      />
      <View style={{ height: AppSpace.x6 }} />
      <SectionHeader title="Workmanship guarantee" subtitle="Customers are more likely to pick you when your work comes with a guarantee." />
      <View style={{ height: AppSpace.x4 }} />
      <ChoiceCard label="Yes, my work is guaranteed" selected={guarantee === true} onPress={() => setGuarantee(true)} />
      <ChoiceCard label="No, I don't offer a guarantee" selected={guarantee === false} onPress={() => setGuarantee(false)} />
    </AppPage>
  );
}
