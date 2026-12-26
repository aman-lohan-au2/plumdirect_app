import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { AppPage, EmptyState, PrimaryButton, Pressable, showAppConfirm, showAppToast } from '../../components/ui';
import { friendlyError } from '../../services/api';
import { uploadsService } from '../../services/sharedServices';
import { AppIcons, AppRadius, AppSpace, colors } from '../../theme';
import type { PlumberSelf } from '../../types/models';
import { fileUrl } from '../../utils/fileUrl';
import { pickPhotos, useSaveMe } from './components/plumberData';
import { WithMe } from './components/WithMe';

const MAX = 12;

export default function GalleryScreen() {
  return <WithMe title="Work gallery">{(me) => <Gallery me={me} />}</WithMe>;
}

function Gallery({ me }: { me: PlumberSelf }) {
  const saveMe = useSaveMe();
  const [busy, setBusy] = useState(false);
  const [width, setWidth] = useState(0);
  const gallery = me.gallery;

  const add = async () => {
    const room = MAX - gallery.length;
    if (room <= 0) {
      showAppToast(`You can show up to ${MAX} photos`);
      return;
    }
    try {
      const files = await pickPhotos({ maxWidth: 1400, quality: 0.8, limit: room });
      if (files.length === 0) return;
      setBusy(true);
      const urls: string[] = [];
      for (const f of files.slice(0, room)) urls.push(await uploadsService.profileImage(f));
      await saveMe({ gallery: [...gallery, ...urls.filter((u) => !gallery.includes(u))] }, `${urls.length} photo${urls.length === 1 ? '' : 's'} added`);
    } catch (e) {
      showAppToast(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (url: string) => {
    const ok = await showAppConfirm({ title: 'Remove photo?', message: 'It will be taken off your profile.', yes: 'Remove', danger: true });
    if (ok) await saveMe({ gallery: gallery.filter((g) => g !== url) }, 'Removed');
  };

  const gap = AppSpace.x2;
  const tile = width > 0 ? (width - 2 * gap) / 3 : 0;
  return (
    <AppPage
      title="Work gallery"
      intro="Show finished jobs. Customers look at photos before they pick a plumber. Long-press a photo to remove it."
      bottom={<PrimaryButton label={busy ? 'Uploading…' : 'Add photos'} icon={AppIcons.addPhoto} disabled={busy} onPress={add} />}>
      {gallery.length === 0 ? (
        <EmptyState icon={AppIcons.gallery} message="No photos yet" />
      ) : (
        <View style={[styles.grid, { gap }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {tile > 0
            ? gallery.map((url, i) => (
                <Pressable
                  key={url}
                  onLongPress={() => remove(url)}
                  borderRadius={AppRadius.control}
                  color={colors.surfaceMuted}
                  accessibilityRole="image"
                  accessibilityLabel={`Work photo ${i + 1}. Long-press to remove`}>
                  <Image source={{ uri: fileUrl(url) }} style={{ width: tile, height: tile }} />
                </Pressable>
              ))
            : null}
        </View>
      )}
    </AppPage>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
});
