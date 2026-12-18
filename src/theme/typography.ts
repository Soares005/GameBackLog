export const Typography = {
  display: { fontSize: 42, fontWeight: '800' as const, lineHeight: 48 },
  h1: { fontSize: 36, fontWeight: '800' as const, lineHeight: 42 },
  h2: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
  h3: { fontSize: 20, fontWeight: '700' as const, lineHeight: 28 },
  body: { fontSize: 16, lineHeight: 24 },
  bodySmall: { fontSize: 14, lineHeight: 20 },
  caption: { fontSize: 12, lineHeight: 16 },
  button: { fontSize: 15, fontWeight: '700' as const, lineHeight: 20 },
  label: { fontSize: 12, fontWeight: '700' as const, lineHeight: 16 },
  navigationTitle: { fontSize: 18, fontWeight: '700' as const, lineHeight: 22 },
} as const;
