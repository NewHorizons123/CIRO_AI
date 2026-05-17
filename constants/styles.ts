import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors } from './colors';

export const glassCard: ViewStyle = {
  backgroundColor: 'rgba(255,255,255,0.05)',
  borderRadius: 24,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.1)',
  overflow: 'hidden',
};

export const glassCardDark: ViewStyle = {
  backgroundColor: 'rgba(0,0,0,0.4)',
  borderRadius: 24,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.05)',
  overflow: 'hidden',
};

export const sosGlow: ViewStyle = {
  shadowColor: colors.emergencyRed,
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.6,
  shadowRadius: 20,
  elevation: 20,
};

export const fontDisplay = (size: number, weight?: TextStyle['fontWeight']): TextStyle => ({
  fontFamily: 'Orbitron_700Bold',
  fontSize: size,
  fontWeight: weight || '700',
});

export const fontMono = (size: number): TextStyle => ({
  fontFamily: 'JetBrainsMono_400Regular',
  fontSize: size,
});

export const fontBody = (size: number, weight?: TextStyle['fontWeight']): TextStyle => ({
  fontFamily: 'Inter_400Regular',
  fontSize: size,
  fontWeight: weight || '400',
});

export const commonStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bgDark,
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
