/**
 * Every colour in the app. Components read these through `useColors()` (or
 * `colors` directly) and never name a hex value, so a dark palette is one
 * more constant in this file.
 *
 * Look: a warm cream page with white cards and lime-green actions.
 *
 * Rules: green is for positive things (primary actions, "Interested",
 * "Accept", done, verified). Red is for negative things ("Not interested",
 * "Withdraw", "Remove"), emergencies and form errors. Amber means wait or
 * check. Everything else is warm neutral.
 */
export const lightColors = {
  /** Page background: warm cream. */
  canvas: '#F7F5EC',
  /** Sheets, dialogs, the tab bar. Same cream, so white cards and fields stand out inside them. */
  surface: '#F7F5EC',
  /** Cards, text fields and chips: white on the cream page. */
  surfaceMuted: '#FFFFFF',
  surfacePressed: '#EEEADB',
  /** Hairlines between list rows and above the tab bar. */
  divider: '#ECE8DA',
  /** Outline of unselected checkboxes, radios and switches. */
  border: '#D6D1BE',

  textPrimary: '#1C1B16',
  textSecondary: '#55524A',
  /** Meta lines and hints. Still 4.5:1 on white and on cream. */
  textTertiary: '#6A675B',
  textDisabled: '#A6A290',

  /** Lime green: fills of primary buttons, selected states, indicators. */
  primary: '#B4EC86',
  primaryPressed: '#9FDD6E',
  /** Dark green text and icons that sit on `primary`. */
  onPrimary: '#14290A',
  /** Background of selected chips and active controls. */
  primarySoft: '#E6F6D3',
  onPrimarySoft: '#2A5712',
  /** Deep green for text, links and icons on cream or white (lime is too light to read). */
  primaryInk: '#2E6B12',

  /** Negative: red, for "Not interested", "Withdraw", "Remove" and emergencies. */
  emergency: '#D92D20',
  emergencySoft: '#FDECEA',
  onEmergencySoft: '#B42318',
  onEmergency: '#FFFFFF',
  emergencyPressed: '#B8241A',

  /** Positive: green, for done, verified, accepted. */
  success: '#2E7A16',
  successSoft: '#E6F6D3',
  onSuccessSoft: '#25600F',

  warning: '#B54708',
  warningSoft: '#FFF6DD',
  onWarningSoft: '#93370D',

  /** Toasts. */
  inverseSurface: '#1C1B16',
  onInverseSurface: '#FFFFFF',

  scrim: 'rgba(28, 27, 22, 0.4)',
  shadow: '#1C1B16',
  skeleton: '#ECE8DA',
  skeletonHighlight: '#F7F5EC',
  /** The brand mark's ring on lime. */
  onPrimaryRing: 'rgba(20, 41, 10, 0.12)',
  /** Press tones for surfaces that have no darker token of their own. */
  primarySoftPressed: '#D8EFBF',
  pressOverlay: 'rgba(28, 27, 22, 0.05)',
  primaryOverlay: 'rgba(46, 107, 18, 0.08)',
  /** Behind small text laid over a map. */
  surfaceTranslucent: 'rgba(255, 255, 255, 0.75)',
  /** Photo viewer background. */
  photoBackdrop: '#000000',

  /** The darker "side" under 3D buttons, cards and chips. */
  primaryEdge: '#7FC24E',
  emergencyEdge: '#9E1C14',
  surfaceEdge: '#E2DBC4',
  emergencySoftEdge: '#F2BDB6',
  /** Thin outline around raised white surfaces. */
  cardBorder: '#EBE6D4',
} as const;

export type AppColors = { [K in keyof typeof lightColors]: string };

export const colors: AppColors = lightColors;

export function useColors(): AppColors {
  return colors;
}

/**
 * Sleek bento card finish: a crisp 1px rim and soft ambient lift, matching
 * modern floating-dock dashboards without heavy bottom ledges.
 */
export const cardDepth = {
  borderWidth: 1,
  borderColor: lightColors.cardBorder,
  shadowColor: lightColors.shadow,
  shadowOpacity: 0.06,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;

/** Crisp 1px rim for chips, segmented switches and round header buttons. */
export const chipDepth = {
  borderWidth: 1,
  borderColor: lightColors.cardBorder,
} as const;

/** Bento finish for the pink emergency card. */
export const emergencyDepth = {
  borderWidth: 1,
  borderColor: lightColors.emergencySoftEdge,
  shadowColor: lightColors.emergency,
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;

/**
 * Shadows are only for things that float over content without a scrim
 * (toasts, map labels).
 */
export const floatingShadow = {
  shadowColor: lightColors.shadow,
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 4,
} as const;
