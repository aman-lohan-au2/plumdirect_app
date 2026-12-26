import React, { useMemo } from 'react';
import { Platform, Pressable as RNPressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { AppRadius, AppSize, AppSpace, colors, floatingShadow, text } from '../theme';
import { openLink } from '../utils/format';

/** Opens the phone's maps app: Apple Maps on iPhone, Google Maps on Android. */
export function openInMaps(lat: number, lng: number, { directions = false, label }: { directions?: boolean; label?: string } = {}) {
  const at = `${lat},${lng}`;
  const ios = Platform.OS === 'ios';
  const url = ios
    ? directions
      ? `https://maps.apple.com/?daddr=${at}`
      : `https://maps.apple.com/?ll=${at}&q=${encodeURIComponent(label ?? 'Job')}`
    : directions
      ? `https://www.google.com/maps/dir/?api=1&destination=${at}`
      : `https://www.google.com/maps/search/?api=1&query=${at}`;
  return openLink(url);
}

type Shape =
  | { kind: 'pin'; zoom: number }
  | { kind: 'area'; zoom: number; radiusM: number; fillOpacity: number }
  | { kind: 'coverage'; radiusM: number; fillOpacity: number };

/** A still Leaflet map with OpenStreetMap tiles, drawn in a WebView. */
function leafletHtml(lat: number, lng: number, shape: Shape) {
  const blue = colors.primaryInk;
  const white = colors.surface;
  const draw =
    shape.kind === 'pin'
      ? `map.setView(c, ${shape.zoom});
         L.circleMarker(c, {radius: 8, color: '${white}', weight: 3, fillColor: '${blue}', fillOpacity: 1}).addTo(map);`
      : shape.kind === 'area'
        ? `map.setView(c, ${shape.zoom});
           L.circle(c, {radius: ${shape.radiusM}, color: '${blue}', weight: 2, fillColor: '${blue}', fillOpacity: ${shape.fillOpacity}}).addTo(map);`
        : `var circle = L.circle(c, {radius: ${shape.radiusM}, color: '${blue}', weight: 2, fillColor: '${blue}', fillOpacity: ${shape.fillOpacity}}).addTo(map);
           map.fitBounds(circle.getBounds(), {padding: [16, 16]});
           L.circleMarker(c, {radius: 6, color: '${white}', weight: 3, fillColor: '${blue}', fillOpacity: 1}).addTo(map);`;
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#m{margin:0;height:100%;background:${colors.surfaceMuted}}.leaflet-control-attribution{display:none}</style>
</head><body><div id="m"></div><script>
var c = [${lat}, ${lng}];
var map = L.map('m', {zoomControl: false, attributionControl: false, dragging: false, touchZoom: false,
  scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, tap: false});
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19}).addTo(map);
${draw}
</script></body></html>`;
}

function MapChip({ label, link }: { label: string; link?: boolean }) {
  return (
    <View style={[styles.chip, floatingShadow]} pointerEvents="none">
      <Text style={[text.labelMedium, { color: link ? colors.primaryInk : colors.textPrimary }]}>{label}</Text>
    </View>
  );
}

/** Rounded map with the OpenStreetMap credit and optional labels on top. */
function MapFrame({
  height,
  html,
  topLeft,
  topRight,
  onPress,
  accessibilityLabel,
}: {
  height: number;
  html: string;
  topLeft?: string;
  topRight?: string;
  onPress?: () => void;
  accessibilityLabel: string;
}) {
  return (
    <View style={[styles.frame, { height }]} accessibilityLabel={accessibilityLabel} accessible>
      <WebView
        source={{ html, baseUrl: 'https://plumbdirect.app/' }}
        originWhitelist={['*']}
        scrollEnabled={false}
        style={styles.web}
        pointerEvents="none"
        androidLayerType="hardware"
      />
      {onPress ? (
        <RNPressable style={StyleSheet.absoluteFill} onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel} />
      ) : null}
      <Text style={[text.labelSmall, styles.credit]} pointerEvents="none">
        © OpenStreetMap
      </Text>
      {topLeft ? (
        <View style={styles.topLeft} pointerEvents="none">
          <MapChip label={topLeft} />
        </View>
      ) : null}
      {topRight ? (
        <View style={styles.topRight} pointerEvents="none">
          <MapChip label={topRight} link />
        </View>
      ) : null}
    </View>
  );
}

/**
 * A small, still map of a job. Tapping it opens the maps app.
 *
 * `exact` puts a pin on the address (only once the customer said
 * Interested). Otherwise it shades a circle around the rounded area, so the
 * plumber sees roughly where the job is without the house.
 */
export function JobMap({ lat, lng, exact = false, label, height = AppSize.map }: { lat: number; lng: number; exact?: boolean; label?: string; height?: number }) {
  const html = useMemo(
    () => leafletHtml(lat, lng, exact ? { kind: 'pin', zoom: 15 } : { kind: 'area', zoom: 13, radiusM: 1200, fillOpacity: 0.15 }),
    [lat, lng, exact],
  );
  return (
    <MapFrame
      height={height}
      html={html}
      topLeft={label}
      topRight={exact ? 'Tap for directions' : 'Tap to open map'}
      onPress={() => openInMaps(lat, lng, { directions: exact, label })}
      accessibilityLabel={exact ? 'Map of the job address. Opens directions' : `Map of the job area${label ? `, ${label}` : ''}. Opens your maps app`}
    />
  );
}

/** The area a plumber covers: a circle of `miles` around their base. */
export function CoverageMap({ lat, lng, miles, label, height = AppSize.mapLarge }: { lat: number; lng: number; miles: number; label?: string; height?: number }) {
  const html = useMemo(() => leafletHtml(lat, lng, { kind: 'coverage', radiusM: miles * 1609.34, fillOpacity: 0.12 }), [lat, lng, miles]);
  return (
    <MapFrame
      height={height}
      html={html}
      topLeft={label ? `${label} · ${miles} mi` : `${miles} mi`}
      accessibilityLabel={`Map of your coverage area: within ${miles} miles${label ? ` of ${label}` : ''}`}
    />
  );
}

const styles = StyleSheet.create({
  frame: { borderRadius: AppRadius.card, overflow: 'hidden', backgroundColor: colors.surfaceMuted },
  web: { flex: 1, backgroundColor: colors.surfaceMuted },
  credit: {
    position: 'absolute',
    right: AppSpace.x2,
    bottom: AppSpace.x1,
    color: colors.textSecondary,
    backgroundColor: colors.surfaceTranslucent,
  },
  chip: {
    paddingHorizontal: AppSpace.x3,
    paddingVertical: AppSpace.x1,
    backgroundColor: colors.surface,
    borderRadius: AppRadius.pill,
  },
  topLeft: { position: 'absolute', left: AppSpace.x3, top: AppSpace.x3 },
  topRight: { position: 'absolute', right: AppSpace.x3, top: AppSpace.x3 },
});
