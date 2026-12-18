const statusColor = {
  'Quero jogar': { background: '#2A3522', text: '#D5EDB4', border: '#46573A' },
  'A jogar': { background: '#26332D', text: '#B8D3C3', border: '#40554A' },
  Terminado: { background: '#302D35', text: '#D6C7E0', border: '#51485B' },
  Abandonado: { background: '#382C28', text: '#E1BBAA', border: '#59443C' },
} as const;

export const Colors = {
  background: '#101210',
  surface: '#1B201C',
  surfaceElevated: '#242A25',
  card: '#1B201C',
  cardPressed: '#303730',
  border: '#303730',
  borderLight: '#3A423B',
  accent: '#B5E878',
  accentPressed: '#9CCB5D',
  accentText: '#202719',
  accentSoft: 'rgba(181, 232, 120, 0.12)',
  text: '#F0F1EC',
  textSecondary: '#B0B7AE',
  textMuted: '#929990',
  error: '#F28F86',
  errorSoft: 'rgba(242, 143, 134, 0.12)',
  success: '#B5E878',
  inputBackground: '#171B17',
  placeholderText: '#929990',
  shadow: 'rgba(0, 0, 0, 0.24)',
  imageScrim: 'rgba(16, 18, 16, 0.28)',
  contentScrim: 'rgba(16, 18, 16, 0.86)',
  cardScrim: 'rgba(16, 18, 16, 0.84)',
  badgeScrim: 'rgba(16, 18, 16, 0.82)',
} as const;

export type AppColors = typeof Colors;
export const StatusColors = statusColor;
