import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Dimensions, Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');

const ONBOARDING_KEY = 'ciro_onboarding_complete';

const slides = [
  {
    id: '1',
    icon: '🛰️',
    title: 'Welcome to CIRO AI',
    subtitle: 'Crisis Intelligence & Response Operations',
    description: 'CIRO AI is your real-time disaster response system built for emergency operations across all of Pakistan—including Sindh, Punjab, KPK, Balochistan, Gilgit-Baltistan, and AJK. This guide will walk you through every feature.',
  },
  {
    id: '2',
    icon: '🏠',
    title: 'Home Dashboard',
    subtitle: 'Your Command Center',
    description: 'The Home screen gives you instant access to all emergency tools. Use the Quick Action cards to report floods, request boats, send SOS, or launch AI assistance in one tap.',
  },
  {
    id: '3',
    icon: '📷',
    title: 'Crisis Detection Camera',
    subtitle: 'AI-Powered Disaster Analysis',
    description: 'Tap "Report Flood" to open the camera. Point it at any disaster scene — CIRO AI uses Gemini Vision to instantly analyze severity, detect objects, and recommend emergency actions.',
  },
  {
    id: '4',
    icon: '🆘',
    title: 'SOS Reporting',
    subtitle: 'Send Emergency Alerts Fast',
    description: 'Tap the red SOS button at the center of the bottom bar anytime. Fill in your location and situation — your report is sent immediately to rescue coordinators.',
  },
  {
    id: '5',
    icon: '🗺️',
    title: 'Live Crisis Map',
    subtitle: 'Real-Time Flood Zone Tracking',
    description: 'The Map screen shows live flood zones around your location. Search any city or district to see risk levels (CRITICAL / HIGH / MODERATE). Switch between standard, satellite, and hybrid views.',
  },
  {
    id: '6',
    icon: '🤖',
    title: 'AI Crisis Assistant',
    subtitle: 'Ask Anything, Get Help Instantly',
    description: 'The AI Assistant answers your emergency questions in real time — evacuation routes, first aid steps, rescue contacts, flood safety. Available 24/7, even in low connectivity.',
  },
  {
    id: '7',
    icon: '📻',
    title: 'Emergency Communications',
    subtitle: 'Stay Connected During Crisis',
    description: 'The Communication screen keeps you linked to emergency channels, rescue teams, and broadcast alerts. Use it to coordinate with field agents and receive critical updates.',
  },
  {
    id: '8',
    icon: '⚙️',
    title: 'Multi-Agent Orchestration',
    subtitle: 'Coordinate the Full Response',
    description: 'The Agents screen lets you monitor and manage multiple AI response agents working in parallel — tracking rescue missions, analyzing incoming reports, and optimizing resource deployment.',
  },
  {
    id: '9',
    icon: '🔥',
    title: 'Karachi Fire SOS',
    subtitle: 'Report Fires Instantly',
    description: 'A custom emergency feature built to combat urban fire disasters. Instantly report location coordinates, attach micro-recordings, rate the severity level, and dial Fire Brigades (16) promptly.',
  },
  {
    id: '10',
    icon: '🔴',
    title: 'Bottom Navigation',
    subtitle: 'Always Within Reach',
    description: 'The floating tab bar gives you one-tap access to Home, Map, AI Assistant, Communications, and Agents. The center SOS button is always visible on main screens for instant emergency reporting.',
  },
  {
    id: '11',
    icon: '✅',
    title: "You're Ready",
    subtitle: 'CIRO AI is Active',
    description: 'You now know everything you need to respond to a crisis. Stay safe, act fast, and trust CIRO AI to guide every step of your emergency response.',
  },
];

interface Props {
  onComplete: () => void;
  triggerReset?: boolean;
}

export default function OnboardingGuide({ onComplete, triggerReset }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    checkFirstLaunch();
  }, []);

  useEffect(() => {
    if (triggerReset) {
      setCurrentIndex(0);
      setVisible(true);
      animateIn();
    }
  }, [triggerReset]);

  const checkFirstLaunch = async () => {
    try {
      const done = await AsyncStorage.getItem(ONBOARDING_KEY);
      if (!done) {
        setVisible(true);
        animateIn();
      }
    } catch {
      setVisible(true);
      animateIn();
    }
  };

  const animateIn = () => {
    fadeAnim.setValue(0);
    slideAnim.setValue(40);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1, duration: 400, useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0, duration: 400, useNativeDriver: true,
      }),
    ]).start();
  };

  const animateSlide = () => {
    slideAnim.setValue(30);
    fadeAnim.setValue(0.3);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1, duration: 300, useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0, duration: 300, useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: (currentIndex + 1) / slides.length,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [currentIndex]);

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      setCurrentIndex(prev => prev + 1);
      animateSlide();
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      animateSlide();
    }
  };

  const handleComplete = async () => {
    Animated.timing(fadeAnim, {
      toValue: 0, duration: 300, useNativeDriver: true,
    }).start(async () => {
      try {
        await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      } catch {}
      setVisible(false);
      onComplete();
    });
  };

  const handleSkip = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    } catch {}
    setVisible(false);
    onComplete();
  };

  if (!visible) return null;

  const slide = slides[currentIndex];
  const isLast = currentIndex === slides.length - 1;
  const isFirst = currentIndex === 0;

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <View style={styles.overlay}>
        <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
        
        <Animated.View
          style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
        >
          {/* Skip Button */}
          {!isLast && (
            <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          )}

          {/* Step Counter */}
          <Text style={styles.stepCounter}>
            {currentIndex + 1} / {slides.length}
          </Text>

          {/* Progress Bar */}
          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>

          {/* Icon */}
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>{slide.icon}</Text>
          </View>

          {/* Content */}
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.subtitle}>{slide.subtitle}</Text>
          <Text style={styles.description}>{slide.description}</Text>

          {/* Dot Indicators */}
          <View style={styles.dotsRow}>
            {slides.map((_, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => { setCurrentIndex(i); animateSlide(); }}
              >
                <View style={[styles.dot, i === currentIndex && styles.dotActive]} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Buttons */}
          <View style={styles.buttonsRow}>
            {!isFirst && (
              <TouchableOpacity style={styles.prevBtn} onPress={handlePrev}>
                <Text style={styles.prevBtnText}>← Back</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.nextBtn, isFirst && styles.nextBtnFull]}
              onPress={handleNext}
            >
              <Text style={styles.nextBtnText}>
                {isLast ? '🚀 Get Started' : 'Next →'}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5,10,20,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: '#0a1628',
    borderRadius: 24,
    padding: 24,
    width: width - 40,
    borderWidth: 1.5,
    borderColor: 'rgba(0,163,255,0.18)',
    shadowColor: '#00A3FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 20,
  },
  skipBtn: {
    position: 'absolute', top: 20, right: 20,
    zIndex: 10,
  },
  skipText: {
    color: 'rgba(255,255,255,0.4)', fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  stepCounter: {
    color: 'rgba(0,163,255,0.7)', fontSize: 12,
    fontFamily: 'JetBrainsMono_400Regular',
    fontWeight: '600', marginBottom: 10,
  },
  progressTrack: {
    height: 3, backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2, marginBottom: 28, overflow: 'hidden',
  },
  progressFill: {
    height: '100%', backgroundColor: '#00A3FF', borderRadius: 2,
  },
  iconContainer: {
    width: 80, height: 80,
    backgroundColor: 'rgba(0,163,255,0.08)',
    borderRadius: 40,
    justifyContent: 'center', alignItems: 'center',
    alignSelf: 'center', marginBottom: 20,
    borderWidth: 1.5, borderColor: 'rgba(0,163,255,0.15)',
  },
  icon: { fontSize: 36 },
  title: {
    color: '#FFFFFF', fontSize: 20, fontFamily: 'Orbitron_700Bold',
    textAlign: 'center', marginBottom: 6,
  },
  subtitle: {
    color: '#00A3FF', fontSize: 11, fontFamily: 'JetBrainsMono_400Regular',
    fontWeight: '600', textAlign: 'center', marginBottom: 16,
    textTransform: 'uppercase', letterSpacing: 0.8,
  },
  description: {
    color: 'rgba(255,255,255,0.75)', fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20, textAlign: 'center', marginBottom: 24,
  },
  dotsRow: {
    flexDirection: 'row', justifyContent: 'center',
    gap: 6, marginBottom: 24,
  },
  dot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dotActive: {
    backgroundColor: '#00A3FF', width: 18,
  },
  buttonsRow: {
    flexDirection: 'row', gap: 10,
  },
  prevBtn: {
    flex: 1, paddingVertical: 14,
    borderRadius: 12, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
  },
  prevBtnText: { color: 'rgba(255,255,255,0.6)', fontSize: 14, fontFamily: 'Inter_400Regular', fontWeight: '600' },
  nextBtn: {
    flex: 2, paddingVertical: 14,
    backgroundColor: '#00A3FF', borderRadius: 12,
    alignItems: 'center',
  },
  nextBtnFull: { flex: 1 },
  nextBtnText: { color: '#fff', fontSize: 15, fontFamily: 'Inter_400Regular', fontWeight: '700' },
});
