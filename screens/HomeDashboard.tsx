import React, { useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import {
  AlertTriangle, CloudRain, MapPin, Waves, Camera,
  Navigation, Users, Activity, TrendingUp, ChevronRight, Bot, Phone,
} from 'lucide-react-native';
import { colors, getThemeColors } from '../constants/colors';
import { glassCard, glassCardDark } from '../constants/styles';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import { useUserContext } from '../contexts/UserContext';

export default function HomeDashboard() {
  const navigation = useNavigation<any>();
  const { t, lang, theme } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const { profile } = useUserContext();

  const sosScale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(sosScale, { toValue: 1.08, duration: 700, useNativeDriver: true }),
        Animated.timing(sosScale, { toValue: 1.0, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-20)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const shimmerX = useRef(new Animated.Value(-1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmerX, { toValue: 1, duration: 2000, useNativeDriver: true })
    ).start();
  }, []);

  const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient);

  // CORRECTION 1: Each quick action has a unique destination screen
  const quickActions = [
    { label: t('sos'), icon: AlertTriangle, color: colors.emergencyRed, screen: 'RuralSOS' },
    { label: t('report_flood'), icon: Camera, color: colors.emergencyOrange, screen: 'YOLODetection' },
    { label: t('share_location'), icon: MapPin, color: colors.emergencyBlue, screen: 'Communication' },
    { label: t('request_boat'), icon: Waves, color: '#4F46E5', screen: 'MapCoordination' },
    { label: t('notify_family'), icon: Users, color: '#059669', screen: 'Communication' },
    { label: t('emergency_guide'), icon: Navigation, color: '#475569', screen: 'AIAssistant' },
  ];

  const feedItems = [
    { time: '2m ago', text: 'Flood level rising in Village Khairpur', type: 'CRITICAL' },
    { time: '15m ago', text: 'Rescue Boat assigned to Sector B', type: 'INFO' },
    { time: '1h ago', text: 'Main Bridge reported blocked', type: 'WARNING' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Weather Banner — CORRECTION 4: bilingual */}
      <Animated.View style={[
        styles.weatherBanner, 
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }
      ]}>
        <View style={styles.weatherIcon}>
          <CloudRain size={22} color={colors.emergencyOrange} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.weatherTitle, { color: tc.text }]}>{t('active_weather_alert')}</Text>
          <Text style={[styles.weatherSub, { color: tc.subText }]}>
            {lang === 'ur'
              ? `${profile.city || 'سکھر'} اور گردونواح میں شدید مون سون کی توقع ہے۔ بلندی والی جگہوں پر منتقلی کی سفارش کی جاتی ہے۔`
              : `Severe monsoon expected in ${profile.city || 'Sukkur'} & surrounding areas. Elevation recommended.`}
          </Text>
        </View>
        <ChevronRight size={18} color={tc.mutedText} />
      </Animated.View>

      {/* Status Grid */}
      <View style={styles.statusGrid}>
        <View style={[glassCard, styles.statusCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
          <Activity size={22} color={colors.emergencyBlue} />
          <Text style={[styles.statusLabel, { color: tc.subText }]}>{t('regional_risk')}</Text>
          <Text style={[styles.statusValue, { color: colors.emergencyBlue }]}>{t('critical')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
            <View style={[styles.dot, { backgroundColor: colors.emergencyRed }]} />
            <Text style={[styles.monoSm, { color: tc.mutedText }]}>{t('live_updates')}</Text>
          </View>
        </View>
        <View style={[glassCard, styles.statusCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
          <TrendingUp size={22} color={colors.emergencyGreen} />
          <Text style={[styles.statusLabel, { color: tc.subText }]}>{t('rescue_status')}</Text>
          <Text style={[styles.statusValue, { color: colors.emergencyGreen }]}>{t('active')}</Text>
          <Text style={[styles.monoSm, { marginTop: 8, color: tc.mutedText }]}>
            {lang === 'ur' ? '12 ٹیمیں میدان میں' : '12 Teams in Field'}
          </Text>
        </View>
      </View>

      {/* SOS Button */}
      <View style={{ alignItems: 'center', marginBottom: 28 }}>
        <TouchableOpacity onPress={() => navigation.navigate('AIAssistant')} activeOpacity={0.85}>
          <AnimatedGradient
            colors={['#FF3B30', '#7f1d1d']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={[styles.sosCircle, { transform: [{ scale: sosScale }] }]}
          >
            <AlertTriangle size={44} color="#fff" />
            <Text style={styles.sosLabel}>{t('sos')}</Text>
            <Text style={styles.sosSub}>{t('one_tap_rescue')}</Text>
          </AnimatedGradient>
        </TouchableOpacity>
      </View>

      {/* Quick Actions Grid */}
      <View style={{ marginBottom: 20 }}>
        <Text style={[styles.sectionLabel, { color: tc.mutedText }]}>{t('dashboard')}</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map(({ label, icon: Icon, color, screen }) => (
            <TouchableOpacity key={label} style={[glassCard, styles.actionBtn, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]} onPress={() => navigation.navigate(screen)} activeOpacity={0.7}>
              <View style={[styles.actionIcon, { backgroundColor: color }]}>
                <Icon size={18} color="#fff" />
              </View>
              <Text style={[styles.actionLabel, { color: tc.subText }]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* AI Assistant Card */}
      <TouchableOpacity style={[glassCardDark, styles.aiCard, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]} onPress={() => navigation.navigate('AIAssistant')} activeOpacity={0.8}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={styles.aiAvatar}><Bot size={22} color="#fff" /></View>
            <View>
              <Text style={[styles.aiTitle, { color: tc.text }]}>{t('ai_assistant')}</Text>
              <Text style={styles.aiStatus}>{t('operational')}</Text>
            </View>
          </View>
          <Phone size={18} color={tc.mutedText} />
        </View>
        <Text style={[styles.aiQuote, { color: tc.subText }]}>
          {lang === 'ur'
            ? '"سلام، میں کلرو ہوں۔ میں اس ایمرجنسی میں آپ کی کیسے مدد کر سکتا ہوں؟"'
            : '"Salam, I am CIRO. How can I assist you in this emergency? I understand Urdu and English."'}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {['Flood help', 'Safe zones', 'Medical'].map(chip => (
            <View key={chip} style={[styles.chip, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
              <Text style={[styles.chipText, { color: tc.mutedText }]}>{chip}</Text>
            </View>
          ))}
        </View>
        <Animated.View
          pointerEvents="none"
          style={{
            ...StyleSheet.absoluteFillObject,
            width: '40%',
            backgroundColor: 'rgba(255,255,255,0.04)',
            transform: [
              { translateX: shimmerX.interpolate({ inputRange: [-1, 1], outputRange: [-300, 300] }) },
              { skewX: '-12deg' }
            ],
          }}
        />
      </TouchableOpacity>

      {/* Live Intel Feed */}
      <View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
          <Text style={[styles.sectionLabel, { color: tc.mutedText }]}>Local Intelligence</Text>
          <Text style={[styles.monoSm, { color: colors.emergencyBlue }]}>LIVE UPDATES</Text>
        </View>
        {feedItems.map((item, i) => (
          <View key={i} style={[glassCard, styles.feedItem, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
            <Text style={[styles.feedTime, { color: tc.fadedText }]}>{item.time}</Text>
            <Text style={[styles.feedText, { color: tc.subText }]}>{item.text}</Text>
            <View style={[styles.dot, {
              backgroundColor: item.type === 'CRITICAL' ? colors.emergencyRed : item.type === 'WARNING' ? colors.emergencyOrange : colors.emergencyBlue,
            }]} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 130 },
  weatherBanner: {
    ...glassCardDark, borderLeftWidth: 4, borderLeftColor: colors.emergencyOrange,
    flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12, marginBottom: 16, borderRadius: 16,
  },
  weatherIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: `${colors.emergencyOrange}20`, alignItems: 'center', justifyContent: 'center' },
  weatherTitle: { fontFamily: 'Orbitron_700Bold', fontSize: 10, color: '#fff', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 },
  weatherSub: { fontFamily: 'Inter_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.65)', lineHeight: 16 },
  statusGrid: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  statusCard: { flex: 1, padding: 18, borderRadius: 28, gap: 4 },
  statusLabel: { fontFamily: 'Inter_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.55)' },
  statusValue: { fontFamily: 'Orbitron_700Bold', fontSize: 20 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  monoSm: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' },
  sosCircle: {
    width: 160, height: 160, borderRadius: 80, backgroundColor: colors.emergencyRed,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.emergencyRed, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.55, shadowRadius: 24, elevation: 24,
    borderWidth: 8, borderColor: 'rgba(255,255,255,0.1)',
  },
  sosLabel: { fontFamily: 'Orbitron_700Bold', fontSize: 22, color: '#fff', letterSpacing: 2, marginTop: 4 },
  sosSub: { fontFamily: 'Inter_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: 2, marginTop: 2 },
  sectionLabel: { fontFamily: 'Orbitron_700Bold', fontSize: 10, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: 3, marginBottom: 12 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionBtn: { width: '30%', alignItems: 'center', padding: 14, gap: 8, borderRadius: 20 },
  actionIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700', color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', textAlign: 'center' },
  aiCard: { padding: 20, marginBottom: 20, borderRadius: 28 },
  aiAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.emergencyBlue, alignItems: 'center', justifyContent: 'center' },
  aiTitle: { fontFamily: 'Inter_400Regular', fontSize: 15, fontWeight: '700', color: '#fff' },
  aiStatus: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 10, color: colors.emergencyBlue, marginTop: 2 },
  aiQuote: { fontFamily: 'Inter_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.7)', fontStyle: 'italic', lineHeight: 18, marginBottom: 12 },
  chip: { paddingHorizontal: 10, paddingVertical: 4, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 999 },
  chipText: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700', color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase' },
  feedItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 16, marginBottom: 8, gap: 10 },
  feedTime: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.35)', width: 44 },
  feedText: { fontFamily: 'Inter_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.8)', flex: 1 },
});
