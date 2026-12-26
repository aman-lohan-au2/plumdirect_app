import { Easing } from 'react-native';

/**
 * Spacing on a 4/8pt grid. `page` is the left and right margin of every
 * screen, `card` the padding inside a card.
 */
export const AppSpace = {
  x1: 4,
  x2: 8,
  x3: 12,
  x4: 16,
  x5: 20,
  x6: 24,
  x8: 32,
  x10: 40,
  x12: 48,
  page: 20,
  card: 16,
  /** Gap between two cards in a list. */
  cardGap: 12,
  /** Gap above a new section on a page. */
  section: 32,
} as const;

/** 16 for controls, 24 for cards, 28 for sheets and dialogs, round for pills and buttons. */
export const AppRadius = {
  sm: 8,
  control: 16,
  card: 24,
  sheet: 28,
  pill: 999,
} as const;

/** Fixed sizes. Every tappable thing is at least `tapTarget` square. */
export const AppSize = {
  tapTarget: 48,
  button: 52,
  field: 52,
  chip: 36,
  pill: 24,
  iconXs: 14,
  iconSm: 16,
  icon: 20,
  iconLg: 24,
  /** The pastel circle behind a list-row icon. */
  badge: 40,
  avatar: 48,
  avatarLg: 64,
  map: 160,
  mapLarge: 220,
  preview: 200,
} as const;

/** Subtle, ease-out motion. Nothing bouncy. */
export const AppMotion = {
  fast: 150,
  medium: 200,
  slow: 250,
  easing: Easing.out(Easing.cubic),
  /** How far a pressed card or button shrinks. */
  pressScale: 0.98,
} as const;
