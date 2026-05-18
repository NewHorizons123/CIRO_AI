import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated, Dimensions, ActivityIndicator, ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Shield, Radio, Heart } from 'lucide-react-native';
import { colors } from '../constants/colors';

const { width } = Dimensions.get('window');

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const [loadingText, setLoadingText] = useState('Initializing emergency OS modules...');
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([]);
  const [progressVal, setProgressVal] = useState(0);

  // Animations
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoGlow = useRef(new Animated.Value(0)).current;
  const screenFade = useRef(new Animated.Value(1)).current;
  const progressBarWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1. Logo Entrance Animation
    Animated.parallel([
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: false,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: false,
      })
    ]).start();

    // 2. Pulsing Glow Animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(logoGlow, { toValue: 1, duration: 1200, useNativeDriver: false }),
        Animated.timing(logoGlow, { toValue: 0.2, duration: 1200, useNativeDriver: false }),
      ])
    ).start();

    // 3. Telemetry Stream Sequence
    const logs = [
      '🚀 BOOTING CIRO_EMERGENCY_OS v1.5... [OK]',
      '🛰️ SYNCING SATELLITE COMMUNICATIONS (PAK-SAT)... [CONNECTED]',
      '⛈️ FETCHING LATEST METEOROLOGICAL ADVISORIES... [UPDATED]',
      '🧠 INJECTING YOLOv11 TENSOR GRID WEIGHTS... [LOADED]',
      '🇵🇰 MOBILIZING COMMUNITY VOLUNTEER NETWORK... [14,820 READY]',
      '🔒 ENCRYPTING COGNITIVE OFFLINE MESH... [SECURED]',
    ];

    let currentLogIndex = 0;
    const logInterval = setInterval(() => {
      if (currentLogIndex < logs.length) {
        setTelemetryLogs(prev => [...prev, logs[currentLogIndex]]);
        setLoadingText(`Loading: ${logs[currentLogIndex].split('...')[0]}`);
        currentLogIndex++;
      } else {
        clearInterval(logInterval);
      }
    }, 450);

    // 4. Progress Bar Loader
    Animated.timing(progressBarWidth, {
      toValue: 1,
      duration: 3200,
      useNativeDriver: false,
    }).start();

    // Progress percentage tracker
    let currentPct = 0;
    const pctInterval = setInterval(() => {
      currentPct += 2.5;
      if (currentPct >= 100) {
        currentPct = 100;
        clearInterval(pctInterval);
        
        // 5. Exit Transition Fade
        setTimeout(() => {
          Animated.timing(screenFade, {
            toValue: 0,
            duration: 600,
            useNativeDriver: false,
          }).start(() => {
            onFinish();
          });
        }, 300);
      }
      setProgressVal(Math.floor(currentPct));
    }, 80);

    return () => {
      clearInterval(logInterval);
      clearInterval(pctInterval);
    };
  }, []);

  const interpolatedGlow = logoGlow.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(0, 122, 255, 0.2)', 'rgba(0, 122, 255, 0.7)']
  });

  return (
    <Animated.View style={[styles.container, { opacity: screenFade }]}>
      <LinearGradient
        colors={['#020617', '#090d1f', '#020617']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Decorative Grid Lines */}
      <View style={styles.gridOverlay}>
        <View style={styles.gridLineH} />
        <View style={styles.gridLineH2} />
        <View style={styles.gridLineV} />
        <View style={styles.gridLineV2} />
      </View>

      {/* Pulsing Central Glowing Logo */}
      <Animated.View style={[
        styles.logoContainer,
        {
          opacity: logoOpacity,
          transform: [{ scale: logoScale }],
        }
      ]}>
        <Animated.View style={{
          shadowColor: '#007AFF',
          shadowRadius: logoGlow.interpolate({ inputRange: [0, 1], outputRange: [10, 35] }),
          shadowOpacity: logoGlow,
          alignItems: 'center',
          justifyContent: 'center',
          width: 110,
          height: 110,
          borderRadius: 55,
        }}>
          <LinearGradient
            colors={['rgba(0,122,255,0.15)', 'rgba(0,122,255,0.02)']}
            style={styles.logoBorder}
          >
            <Animated.View style={[styles.glowRing, { borderColor: interpolatedGlow }]} />
            <Shield size={54} color={colors.emergencyBlue} />
          </LinearGradient>
        </Animated.View>
        <Text style={styles.brandTitle}>CIRO AI</Text>
        <Text style={styles.brandSub}>HUMANITARIAN ORCHESTRATION ENGINE</Text>
      </Animated.View>

      {/* Telemetry Log Terminal */}
      <View style={styles.terminalContainer}>
        <View style={styles.terminalHeader}>
          <View style={[styles.terminalDot, { backgroundColor: colors.emergencyRed }]} />
          <View style={[styles.terminalDot, { backgroundColor: colors.emergencyOrange }]} />
          <View style={[styles.terminalDot, { backgroundColor: colors.emergencyGreen }]} />
          <Text style={styles.terminalTitle}>system_diagnostics.log</Text>
        </View>
        <ScrollView style={styles.terminalLogs} contentContainerStyle={{ paddingBottom: 10 }}>
          {telemetryLogs.map((log, index) => (
            <Text key={index} style={styles.logText}>{log}</Text>
          ))}
        </ScrollView>
      </View>

      {/* Bottom Loading Indicator & Progress Bar */}
      <View style={styles.loaderFooter}>
        <View style={styles.loaderTextRow}>
          <Text style={styles.loaderText}>{loadingText}</Text>
          <Text style={styles.loaderPct}>{progressVal}%</Text>
        </View>
        <View style={styles.progressBarBg}>
          <Animated.View style={[
            styles.progressBarFill,
            {
              width: progressBarWidth.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%']
              })
            }
          ]} />
        </View>
        <Text style={styles.footerBranding}>🇵🇰 DEMOCRATIZING CRISIS RESPONSES IN PAKISTAN</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.05,
    pointerEvents: 'none',
  },
  gridLineH: { position: 'absolute', top: '30%', left: 0, right: 0, height: 1, backgroundColor: '#007AFF' },
  gridLineH2: { position: 'absolute', top: '70%', left: 0, right: 0, height: 1, backgroundColor: '#007AFF' },
  gridLineV: { position: 'absolute', top: 0, bottom: 0, left: '25%', width: 1, backgroundColor: '#007AFF' },
  gridLineV2: { position: 'absolute', top: 0, bottom: 0, left: '75%', width: 1, backgroundColor: '#007AFF' },
  logoContainer: {
    alignItems: 'center',
    marginTop: 40,
    elevation: 20,
  },
  logoBorder: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 2,
    borderColor: 'rgba(0,122,255,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(2, 6, 23, 0.8)',
    position: 'relative',
    overflow: 'hidden',
  },
  glowRing: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 55,
    borderWidth: 4,
    opacity: 0.6,
  },
  brandTitle: {
    fontFamily: 'Orbitron_700Bold',
    fontSize: 32,
    color: '#fff',
    letterSpacing: 8,
    marginTop: 20,
    textShadowColor: 'rgba(0,122,255,0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  brandSub: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 9,
    color: colors.emergencyBlue,
    letterSpacing: 2,
    marginTop: 6,
    textTransform: 'uppercase',
  },
  terminalContainer: {
    width: '100%',
    height: 160,
    backgroundColor: 'rgba(2, 6, 23, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.25)',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  terminalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    gap: 6,
  },
  terminalDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  terminalTitle: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 9,
    color: 'rgba(255,255,255,0.4)',
    marginLeft: 6,
  },
  terminalLogs: {
    flex: 1,
    padding: 12,
  },
  logText: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 10,
    color: '#34D399',
    lineHeight: 18,
    marginBottom: 4,
  },
  loaderFooter: {
    width: '100%',
    gap: 12,
  },
  loaderTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  loaderText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase',
  },
  loaderPct: {
    fontFamily: 'JetBrainsMono_500Medium',
    fontSize: 11,
    color: colors.emergencyBlue,
  },
  progressBarBg: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.emergencyBlue,
    shadowColor: colors.emergencyBlue,
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  footerBranding: {
    fontFamily: 'Orbitron_700Bold',
    fontSize: 8,
    color: 'rgba(255,255,255,0.25)',
    textAlign: 'center',
    letterSpacing: 1.5,
    marginTop: 6,
  },
});
