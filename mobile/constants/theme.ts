export const Colors = {
  // Backgrounds
  background: '#090D16',
  surface: '#0F172A',
  card: '#131D31',
  cardHover: '#1E293B',
  inputBg: '#18243E',
  modalBg: '#0F172A',

  // Borders
  border: '#1E293B',
  borderLight: '#334155',
  borderAccent: '#0284C7',

  // Accents & Highlights
  primary: '#38BDF8', // Cyan/Sky
  primaryDark: '#0284C7',
  primaryGlow: 'rgba(56, 189, 248, 0.25)',
  secondary: '#818CF8', // Indigo
  accent: '#6366F1',
  purple: '#A855F7',
  emerald: '#10B981', // Green / Success
  amber: '#F59E0B', // Yellow / Warning / Streak
  rose: '#EF4444', // Red / Danger / End call

  // Typography
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textInverse: '#090D16',
};

export const Typography = {
  titleLarge: { fontSize: 26, fontWeight: '700' as const, color: Colors.text, letterSpacing: -0.5 },
  titleMedium: { fontSize: 20, fontWeight: '700' as const, color: Colors.text, letterSpacing: -0.3 },
  titleSmall: { fontSize: 16, fontWeight: '600' as const, color: Colors.text },
  bodyLarge: { fontSize: 15, color: Colors.textSecondary, lineHeight: 22 },
  bodyMedium: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  caption: { fontSize: 11, color: Colors.textMuted, fontWeight: '500' as const },
};
