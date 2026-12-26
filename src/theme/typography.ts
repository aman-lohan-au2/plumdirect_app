import { Platform, type TextStyle } from 'react-native';

import { lightColors } from './colors';

/**
 * Two families, both bundled in src/assets/fonts (SIL Open Font License):
 *  - Newsreader, a book serif, for page titles and big names.
 *  - Inter for everything else: 400 Regular, 500 Medium, 600 SemiBold, 700 Bold.
 * Each weight is its own font file so Android and iOS pick the same face.
 *
 * | Role           | Size/line | Font               | Use                           |
 * |----------------|-----------|--------------------|-------------------------------|
 * | headlineMedium | 34/40     | Newsreader 400     | Page titles                   |
 * | titleLarge     | 26/32     | Newsreader 400     | Big numbers, profile names    |
 * | titleMedium    | 16/22     | Inter 500          | Card and list titles, sheets  |
 * | titleSmall     | 15/22     | Inter 500          | Emphasis                      |
 * | labelLarge     | 15/22     | Inter 600          | Buttons                       |
 * | bodyLarge      | 15/22     | Inter 400          | Body text, fields (bodyMedium)|
 * | bodySmall      | 13/18     | Inter 400          | Meta lines, helper text       |
 * | labelMedium    | 13/18     | Inter 600          | Chips, pills, tab labels      |
 * | labelSmall     | 11/14     | Inter 600          | Counter badges only           |
 * | sectionLabel   | 14/20     | Inter 500          | Small grey group headings     |
 */
export const AppFont = {
  regular: 'Inter-Regular',
  /** Not linked on iPhone yet (run react-native-asset), so iOS uses SemiBold there. */
  medium: Platform.select({ ios: 'Inter-SemiBold', default: 'Inter-Medium' }) as string,
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
  /** Not linked on iPhone yet, so iOS uses Georgia there. */
  serif: Platform.select({ ios: 'Georgia', default: 'Newsreader-Regular' }) as string,
} as const;

const s = (size: number, line: number, fontFamily: string, letterSpacing: number): TextStyle => ({
  fontFamily,
  fontSize: size,
  lineHeight: line,
  letterSpacing,
  color: lightColors.textPrimary,
});

const heading = (size: number, line: number, letterSpacing: number): TextStyle => ({
  ...s(size, line, AppFont.serif, letterSpacing),
  fontWeight: '400',
});

const title34 = heading(34, 40, -0.6);
const title26 = heading(26, 32, -0.4);
const title16 = s(16, 22, AppFont.medium, -0.15);
const body15Medium = s(15, 22, AppFont.medium, -0.1);
const body15Strong = s(15, 22, AppFont.semibold, -0.1);
const body15 = s(15, 22, AppFont.regular, -0.1);
const meta13 = s(13, 18, AppFont.regular, 0);
const label13 = s(13, 18, AppFont.semibold, 0);
const micro11 = s(11, 14, AppFont.semibold, 0.1);
const section14: TextStyle = { ...s(14, 20, AppFont.medium, 0), color: lightColors.textTertiary };

/** The type scale, named like Flutter's TextTheme so screens read the same. */
export const text = {
  headlineMedium: title34,
  headlineSmall: title26,
  titleLarge: title26,
  titleMedium: title16,
  titleSmall: body15Medium,
  labelLarge: body15Strong,
  bodyLarge: body15,
  bodyMedium: body15,
  bodySmall: meta13,
  labelMedium: label13,
  labelSmall: micro11,
  /** Small grey heading above a group ("Yesterday", "Your details"). */
  sectionLabel: section14,
} as const;

export type TextRole = keyof typeof text;
