import { TextStyle } from 'react-native';

// Colors and type from the RoomFit pitch deck (TSIS 2-4).
export const colors = {
  navy: '#1F1B3A',
  navySoft: '#332E52', // rows on dark backgrounds
  purple: '#5B4BDB',
  purpleDark: '#4535C4',
  coral: '#E8553D',
  coralDark: '#B53A24', // coral text on light backgrounds (WCAG AA)
  teal: '#1FA187',
  tealDark: '#12735F', // teal text on light backgrounds (WCAG AA)
  yellow: '#FFC857',
  lavender: '#F1EFFF',
  lavenderDeep: '#E4E0FF',
  bg: '#FFFFFF',
  card: '#F1EFFF',
  text: '#1F1B3A',
  muted: '#5F5B7A', // 6.4:1 on white, WCAG AA
  onDark: '#C9C5E8',
  border: '#E2DFF2',
  danger: '#C2381F',
  white: '#FFFFFF',
};

export const radius = { sm: 8, md: 14, lg: 20, pill: 999 };
export const space = (n: number) => n * 4;

// Inter is loaded in App.tsx. On Android a custom font ignores fontWeight,
// so every weight is its own family.
export const font = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
};

export const type = {
  hero: { fontFamily: font.extrabold, fontSize: 32, lineHeight: 38, color: colors.text, letterSpacing: -0.5 },
  h1: { fontFamily: font.extrabold, fontSize: 26, lineHeight: 32, color: colors.text, letterSpacing: -0.3 },
  h2: { fontFamily: font.bold, fontSize: 20, lineHeight: 26, color: colors.text },
  h3: { fontFamily: font.bold, fontSize: 17, lineHeight: 22, color: colors.text },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: colors.text },
  bodyMedium: { fontFamily: font.medium, fontSize: 15, lineHeight: 22, color: colors.text },
  small: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: colors.muted },
  label: { fontFamily: font.semibold, fontSize: 15, lineHeight: 20, color: colors.text },
  // Uppercase labels like "WHY YOU MATCH" and the pills on the slides
  eyebrow: { fontFamily: font.bold, fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase' },
} satisfies Record<string, TextStyle>;
