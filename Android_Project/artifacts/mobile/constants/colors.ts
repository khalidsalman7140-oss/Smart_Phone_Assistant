/**
 * Semantic design tokens for the mobile app.
 *
 * These tokens mirror the naming conventions used in web artifacts (index.css)
 * so that multi-artifact projects share a cohesive visual identity.
 *
 * Replace the placeholder values below with values that match the project's
 * brand. If a sibling web artifact exists, read its index.css and convert the
 * HSL values to hex so both artifacts use the same palette.
 *
 * To add dark mode, add a `dark` key with the same token names.
 * The useColors() hook will automatically pick it up.
 */

export const appColors = {
  light: {
    text: '#10272B',
    tint: '#087E76',
    background: '#F1F7F5',
    foreground: '#10272B',
    card: '#FFFFFF',
    cardForeground: '#10272B',
    primary: '#087E76',
    primaryForeground: '#FFFFFF',
    secondary: '#E4F0ED',
    secondaryForeground: '#163D3B',
    muted: '#EAF1EF',
    mutedForeground: '#647A78',
    accent: '#D2F3E9',
    accentForeground: '#0A5149',
    destructive: '#C44747',
    destructiveForeground: '#FFFFFF',
    border: '#DCE8E5',
    input: '#DCE8E5',
    hero: '#071B23',
    success: '#138A69',
    warning: '#B97819',
  },
  dark: {
    text: '#EFF8F5',
    tint: '#6BE0C6',
    background: '#08171E',
    foreground: '#EFF8F5',
    card: '#10252D',
    cardForeground: '#EFF8F5',
    primary: '#57D7BB',
    primaryForeground: '#06241F',
    secondary: '#19343B',
    secondaryForeground: '#D5EAE4',
    muted: '#142B33',
    mutedForeground: '#A0B5B2',
    accent: '#173C3B',
    accentForeground: '#A6F2DC',
    destructive: '#E26D6D',
    destructiveForeground: '#2B1010',
    border: '#24404A',
    input: '#24404A',
    hero: '#07151D',
    success: '#6BE0B1',
    warning: '#F0BD64',
  },
  radius: 18,
};

const colors = appColors;

export default colors;
