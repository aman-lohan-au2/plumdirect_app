import React, { useState } from 'react';
import { View } from 'react-native';

import { PostcodePlaceHint } from '../../components/shared/PostcodePlaceHint';
import { AppPage, AppTextField, IconButton, LoadingPage, PrimaryButton, showAppToast } from '../../components/ui';
import { qk, useCustomerMe, useInvalidate } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { customerService } from '../../services/customerService';
import type { CAddress, CustomerMe } from '../../types/models';
import { AppIcons, AppSpace } from '../../theme';

const POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

/** Edit one saved address, or add one when there is no index. */
export default function AddressEditScreen(props: RootScreenProps<'AddressEdit'>) {
  const { data: me } = useCustomerMe();
  if (!me) return <LoadingPage />;
  return <AddressForm me={me} {...props} />;
}

function AddressForm({ me, route, navigation }: RootScreenProps<'AddressEdit'> & { me: CustomerMe }) {
  const index = route.params?.index;
  const address: CAddress | undefined = index == null ? undefined : me.addresses[index];
  const editing = address != null;
  const invalidate = useInvalidate();
  const [label, setLabel] = useState(address?.label ?? '');
  const [line, setLine] = useState(address?.line ?? '');
  const [postcode, setPostcode] = useState(address?.postcode ?? '');
  const [busy, setBusy] = useState(false);

  const persist = async (addresses: CAddress[], done: string) => {
    setBusy(true);
    try {
      await customerService.update({ addresses });
      invalidate(qk.customerMe);
      navigation.goBack();
      showAppToast(done);
    } catch (e) {
      setBusy(false);
      showAppToast(friendlyError(e));
    }
  };

  const save = () => {
    if (label.trim().length === 0) return showAppToast('Give it a name, e.g. Home');
    if (!POSTCODE_RE.test(postcode.trim())) return showAppToast('Enter a full UK postcode');
    const next: CAddress = { label: label.trim(), line: line.trim(), postcode: postcode.trim().toUpperCase() };
    if (!editing) {
      if (me.addresses.length >= 10) return showAppToast('You can save up to 10 addresses');
      return persist([...me.addresses, next], 'Address saved');
    }
    return persist(
      me.addresses.map((a, i) => (i === index ? next : a)),
      'Address saved',
    );
  };

  const remove = () =>
    persist(
      me.addresses.filter((_, i) => i !== index),
      'Address removed',
    );

  return (
    <AppPage
      title={editing ? 'Edit address' : 'Add an address'}
      actions={editing ? <IconButton icon={AppIcons.delete} label="Remove address" onPress={busy ? undefined : remove} /> : undefined}
      bottom={<PrimaryButton label={busy ? 'Saving…' : 'Save'} onPress={busy ? undefined : save} />}>
      <AppTextField label="Name" value={label} onChangeText={setLabel} placeholder="E.g. Home, Mum's house, Rental flat" />
      <View style={{ height: AppSpace.x5 }} />
      <AppTextField
        label="First line of address"
        value={line}
        onChangeText={setLine}
        placeholder="E.g. 12 Station Road"
        helperText="Only for your reference. Never shown to plumbers."
      />
      <View style={{ height: AppSpace.x5 }} />
      <AppTextField
        label="Postcode"
        value={postcode}
        onChangeText={setPostcode}
        autoCapitalize="characters"
        autoCorrect={false}
        placeholder="E.g. RG1 3AB"
      />
      <PostcodePlaceHint postcode={postcode} />
    </AppPage>
  );
}
