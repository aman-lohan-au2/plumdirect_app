import React from 'react';

import { AppPage, AppTile, EmptyState, PrimaryButton, SkeletonList, TileGroup } from '../../components/ui';
import { useCustomerMe } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { AppIcons, AppSize, colors } from '../../theme';

export default function AddressesScreen({ navigation }: RootScreenProps<'Addresses'>) {
  const { data: me, isLoading } = useCustomerMe();
  const addresses = me?.addresses ?? [];
  const Edit = AppIcons.edit;

  return (
    <AppPage
      title="My addresses"
      intro="Save each property you look after, like your home, a rental or a parent's house. They fill in the postcode when you post a job. Plumbers only see the town."
      bottom={<PrimaryButton label="Add an address" icon={AppIcons.plus} onPress={() => navigation.navigate('AddressEdit', {})} />}>
      {isLoading && !me ? (
        <SkeletonList count={2} />
      ) : addresses.length === 0 ? (
        <EmptyState icon={AppIcons.addresses} message="No addresses saved yet" />
      ) : (
        <TileGroup>
          {addresses.map((a, i) => (
            <AppTile
              key={`${a.label}-${i}`}
              icon={AppIcons.addresses}
              label={a.label}
              subtitle={[a.line, a.address && a.address !== a.line ? a.address : a.town, a.postcode]
                .filter((s) => !!s && String(s).length > 0)
                .join(', ')}
              trailing={<Edit size={AppSize.iconSm} color={colors.textTertiary} />}
              onPress={() => navigation.navigate('AddressEdit', { index: i })}
            />
          ))}
        </TileGroup>
      )}
    </AppPage>
  );
}
