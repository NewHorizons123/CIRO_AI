// CIRO AI — Emergency Color Palette
export const colors = {
  // Emergency palette
  emergencyRed: '#FF3B30',
  emergencyOrange: '#FF9500',
  emergencyBlue: '#007AFF',
  emergencyGreen: '#34C759',

  // Backgrounds
  bgDark: '#0a0a0f',
  bgPrimary: '#020617',
  bgCard: 'rgba(255,255,255,0.05)',
  bgCardDark: 'rgba(0,0,0,0.4)',
  bgCardLight: 'rgba(255,255,255,0.7)',

  // Borders
  border: 'rgba(255,255,255,0.1)',
  borderLight: 'rgba(0,0,0,0.1)',

  // Glass (dark theme)
  glassBg: 'rgba(20,20,25,0.7)',
  glassBgLight: 'rgba(255,255,255,0.7)',

  // Text
  textPrimary: '#f8fafc',
  textMuted: 'rgba(248,250,252,0.6)',
  textFaded: 'rgba(248,250,252,0.4)',

  // Special
  indigo: '#4F46E5',
  emerald: '#059669',
  slate: '#475569',
  emeraldLight: '#34D399',
  amber: '#F59E0B',
};

export const getThemeColors = (theme: 'dark' | 'light') => {
  const isDark = theme === 'dark';
  return {
    text: isDark ? '#f8fafc' : '#0f172a',
    subText: isDark ? 'rgba(248,250,252,0.65)' : 'rgba(15,23,42,0.65)',
    mutedText: isDark ? 'rgba(248,250,252,0.45)' : 'rgba(15,23,42,0.45)',
    fadedText: isDark ? 'rgba(248,250,252,0.35)' : 'rgba(15,23,42,0.35)',
    cardBg: isDark ? 'rgba(20,20,25,0.7)' : 'rgba(255,255,255,0.7)',
    cardBgDark: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.4)',
    cardBorder: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
  };
};

