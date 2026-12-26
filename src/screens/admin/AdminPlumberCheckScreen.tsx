import React, { useEffect, useState } from 'react';
import { Image, Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  AppPage,
  AppTextField,
  ButtonPair,
  Callout,
  CheckTile,
  DetailLine,
  EmptyState,
  FieldLabel,
  InlineError,
  LoadingPage,
  PrimaryButton,
  SecondaryButton,
  showAppToast,
  Skeleton,
  SkeletonBox,
  TileGroup,
} from '../../components/ui';
import { qk, useAdminPending, useInvalidate } from '../../hooks/queries';
import type { RootScreenProps } from '../../navigation/types';
import { friendlyError } from '../../services/api';
import { apiBaseUrl } from '../../services/axiosConfig';
import { adminService } from '../../services/sharedServices';
import { AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import type { PendingPlumber } from '../../types/models';
import { openLink, prettyPhone } from '../../utils/format';
import { getToken } from '../../utils/tokenStorage';

/** One plumber waiting for review: details, photo ID, Gas Safe check, approve or reject. */
export default function AdminPlumberCheckScreen({ route, navigation }: RootScreenProps<'AdminPlumberCheck'>) {
  const { plumberId } = route.params;
  const { data, isPending } = useAdminPending();
  const plumber = data?.find((p) => p.id === plumberId);

  if (isPending && !data) return <LoadingPage />;
  if (!plumber) {
    return (
      <AppPage title="Plumber">
        <EmptyState icon={AppIcons.empty} message="This plumber is no longer waiting for review." />
      </AppPage>
    );
  }
  return <PlumberCheck plumber={plumber} onDone={() => navigation.goBack()} />;
}

function PlumberCheck({ plumber: d, onDone }: { plumber: PendingPlumber; onDone: () => void }) {
  const invalidate = useInvalidate();
  const [gasOk, setGasOk] = useState(d.gasSafeVerified);
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const gas = d.gasSafeNumber;

  const decide = async (approve: boolean, reason?: string) => {
    setBusy(true);
    try {
      await adminService.reviewPlumber(d.id, {
        approve,
        gasSafeVerified: gas == null ? undefined : gasOk,
        reason,
      });
      invalidate(qk.admin('pending'));
      onDone();
      showAppToast(approve ? 'Approved' : 'Rejected');
    } catch (e) {
      setBusy(false);
      showAppToast(friendlyError(e));
    }
  };

  return (
    <>
      <AppPage
        title={d.displayName}
        bottom={
          <ButtonPair
            secondary={<SecondaryButton label="Reject" onPress={busy ? undefined : () => setRejecting(true)} />}
            primary={<PrimaryButton label="Approve" onPress={busy ? undefined : () => decide(true)} />}
          />
        }>
        <DetailLine label="Business" value={d.businessName || '-'} />
        <DetailLine label="Mobile" value={prettyPhone(d.phone)} />
        {/* Sign-up only completes once the email code is verified. */}
        <DetailLine label="Email" value={`${d.email} (verified)`} />
        <DetailLine label="Base" value={`${d.baseTown} ${d.basePostcode}`} />
        <View style={{ height: AppSpace.x2 }} />
        <FieldLabel>Photo ID</FieldLabel>
        {d.hasPhotoId ? <PhotoId plumberId={d.id} /> : <Text style={text.bodyLarge}>No ID uploaded.</Text>}
        <View style={{ height: AppSpace.x3 }} />
        <Text style={[text.bodyMedium, styles.secondary]}>Check the name matches and the document is in date.</Text>
        {gas != null ? (
          <>
            <View style={{ height: AppSpace.x5 }} />
            <Callout
              icon={AppIcons.gasSafe}
              title={`Gas Safe ${gas}`}
              text="Look this number up on the Gas Safe Register before ticking."
              actionLabel="Open the register"
              onAction={() => openLink('https://www.gassaferegister.co.uk/find-an-engineer/')}
            />
            <View style={{ height: AppSpace.x3 }} />
            <TileGroup dividerIndent={AppSpace.x4}>
              <CheckTile label="Gas Safe number checked and valid" value={gasOk} onChange={setGasOk} />
            </TileGroup>
          </>
        ) : null}
      </AppPage>
      <RejectDialog
        visible={rejecting}
        onCancel={() => setRejecting(false)}
        onReject={(reason) => {
          setRejecting(false);
          decide(false, reason);
        }}
      />
    </>
  );
}

type IdState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; uri: string; headers: Record<string, string>; ratio: number };

/** The ID photo, loaded with the admin's token (it is never public). */
function PhotoId({ plumberId }: { plumberId: string }) {
  const [state, setState] = useState<IdState>({ status: 'loading' });

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const token = await getToken();
        const uri = `${apiBaseUrl}${adminService.photoIdPath(plumberId)}`;
        const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
        const { width, height } = await Image.getSizeWithHeaders(uri, headers);
        if (live) setState({ status: 'ready', uri, headers, ratio: width > 0 && height > 0 ? width / height : 4 / 3 });
      } catch (e) {
        if (live) setState({ status: 'error', message: friendlyError(e) });
      }
    })();
    return () => {
      live = false;
    };
  }, [plumberId]);

  if (state.status === 'error') return <InlineError>{`Could not load ID: ${state.message}`}</InlineError>;
  if (state.status === 'loading') {
    return (
      <Skeleton>
        <SkeletonBox height={AppSize.preview} radius={AppRadius.card} />
      </Skeleton>
    );
  }
  return (
    <ScrollView
      style={styles.idFrame}
      maximumZoomScale={Platform.OS === 'ios' ? 4 : 1}
      minimumZoomScale={1}
      centerContent
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}>
      <Image
        source={{ uri: state.uri, headers: state.headers }}
        style={[styles.idImage, { aspectRatio: state.ratio }]}
        resizeMode="contain"
        accessibilityLabel="Photo ID"
      />
    </ScrollView>
  );
}

function RejectDialog({ visible, onCancel, onReject }: { visible: boolean; onCancel: () => void; onReject: (reason: string) => void }) {
  const [reason, setReason] = useState('');
  useEffect(() => {
    if (visible) setReason('');
  }, [visible]);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={styles.scrim}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <Text style={text.titleMedium} accessibilityRole="header">
            Reason for rejecting
          </Text>
          <View style={{ height: AppSpace.x4 }} />
          <AppTextField
            value={reason}
            onChangeText={setReason}
            multiline
            minLines={3}
            autoFocus
            placeholder={'Shown to the plumber, e.g. "Photo is blurry"'}
          />
          <View style={{ height: AppSpace.x6 }} />
          <ButtonPair
            secondary={<SecondaryButton label="Cancel" onPress={onCancel} />}
            primary={<PrimaryButton label="Reject" onPress={() => onReject(reason.trim())} />}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  secondary: { color: colors.textSecondary },
  idFrame: { borderRadius: AppRadius.card, overflow: 'hidden' },
  idImage: { width: '100%' },
  scrim: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'center', padding: AppSpace.x6 },
  dialog: { backgroundColor: colors.surface, borderRadius: AppRadius.sheet, padding: AppSpace.x6 },
});
