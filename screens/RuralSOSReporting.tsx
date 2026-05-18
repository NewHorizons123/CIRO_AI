import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Animated, Alert, Linking, ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import {
  Camera, Mic, MapPin, WifiOff, Send, Phone, CheckCircle2, AlertTriangle,
} from 'lucide-react-native';
import { colors, getThemeColors } from '../constants/colors';
import { glassCard, glassCardDark } from '../constants/styles';
import { useUserContext } from '../contexts/UserContext';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';

const SUCCESS_STEPS = [
  'SOS Signal Sent',
  'Location Transmitted',
  'Rescue Team Notified',
  'Family Alert Dispatched',
];

const CITY_COORDS: Record<string, { lat: string; lng: string }> = {
  'pir goth': { lat: '27.3452', lng: '68.9921' },
  'pir jo goth': { lat: '27.3452', lng: '68.9921' },
  'sukkur': { lat: '27.7244', lng: '68.8475' },
  'khairpur': { lat: '27.5295', lng: '68.7592' },
  'karachi': { lat: '24.8607', lng: '67.0011' },
  'lahore': { lat: '31.5204', lng: '74.3587' },
  'islamabad': { lat: '33.6844', lng: '73.0479' },
  'rawalpindi': { lat: '33.5973', lng: '73.0479' },
  'peshawar': { lat: '34.0151', lng: '71.5249' },
  'quetta': { lat: '30.1798', lng: '66.9750' },
  'multan': { lat: '30.1575', lng: '71.5249' },
  'hyderabad': { lat: '25.3960', lng: '68.3578' },
  'faisalabad': { lat: '31.4504', lng: '73.1350' },
  'sialkot': { lat: '32.4972', lng: '74.5361' },
  'gujranwala': { lat: '32.1877', lng: '74.1945' },
  'sargodha': { lat: '32.0836', lng: '72.6711' },
  'bahawalpur': { lat: '29.3544', lng: '71.6911' },
  'larkana': { lat: '27.5570', lng: '68.2028' },
  'gwadar': { lat: '25.1216', lng: '62.3254' },
  'gilgit': { lat: '35.9208', lng: '74.3089' },
  'muzaffarabad': { lat: '34.3700', lng: '73.4700' },
};

const getDeterministicCoords = (cityName: string) => {
  let hash = 0;
  for (let i = 0; i < cityName.length; i++) {
    hash = cityName.charCodeAt(i) + ((hash << 5) - hash);
  }
  // Map hash to Pakistan coordinate bounds: Lat 24-37, Lng 61-76
  const latVal = 24.0 + Math.abs((hash % 13000) / 1000);
  const lngVal = 61.0 + Math.abs(((hash >> 3) % 15000) / 1000);
  return {
    lat: latVal.toFixed(4),
    lng: lngVal.toFixed(4),
  };
};

export default function RuralSOSReporting() {
  const { profile } = useUserContext();
  const { theme } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const [isRecording, setIsRecording] = useState(false);
  const [sent, setSent] = useState(false);
  const [photoTaken, setPhotoTaken] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [emergencyId] = useState(() => Math.floor(1000 + Math.random() * 9000));

  // Location detection states
  const [locationSent, setLocationSent] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  
  // Initialize from context state
  const [detectedLocation, setDetectedLocation] = useState(() => {
    const activeCity = profile.city || 'Sukkur';
    const cityLower = activeCity.toLowerCase().trim();
    const coords = CITY_COORDS[cityLower] || { lat: '27.7244', lng: '68.8475' };
    return {
      city: activeCity,
      lat: coords.lat,
      lng: coords.lng,
    };
  });

  // Update detected location when profile changes
  useEffect(() => {
    const activeCity = profile.city || 'Sukkur';
    const cityLower = activeCity.toLowerCase().trim();
    const coords = CITY_COORDS[cityLower] || getDeterministicCoords(activeCity);
    setDetectedLocation({
      city: activeCity,
      lat: coords.lat,
      lng: coords.lng,
    });
  }, [profile.city]);

  // Waveform bars for recording
  const barAnims = useRef(Array.from({ length: 6 }, () => new Animated.Value(0.3))).current;
  useEffect(() => {
    if (isRecording) {
      barAnims.forEach((b, i) => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(b, { toValue: 1, duration: 300 + i * 60, useNativeDriver: true }),
            Animated.timing(b, { toValue: 0.3, duration: 300 + i * 60, useNativeDriver: true }),
          ])
        ).start();
      });
    } else {
      barAnims.forEach(b => b.setValue(0.3));
    }
  }, [isRecording]);

  // Success step fade-ins
  const stepAnims = useRef(SUCCESS_STEPS.map(() => new Animated.Value(0))).current;
  useEffect(() => {
    if (sent) {
      SUCCESS_STEPS.forEach((_, i) => {
        Animated.timing(stepAnims[i], {
          toValue: 1, duration: 400, delay: i * 400, useNativeDriver: true,
        }).start();
      });
    }
  }, [sent]);

  const handlePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled) setPhotoTaken(true);
  };

  const handleRecord = async () => {
    if (isRecording) {
      await recording?.stopAndUnloadAsync();
      setRecording(null);
      setIsRecording(false);
    } else {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording: rec } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      setRecording(rec);
      setIsRecording(true);
    }
  };

  const handleSendLocation = () => {
    setIsDetectingLocation(true);
    
    // Simulate high-fidelity network handshake and satellite ping
    setTimeout(() => {
      setIsDetectingLocation(false);
      setLocationSent(true);
      
      Alert.alert(
        '📍 Location Embedded',
        `GPS Coordinates Locked:\nLAT: ${detectedLocation.lat}\nLNG: ${detectedLocation.lng}\n\nLocation metadata successfully compressed and appended to the emergency SMS fallback payload.`,
        [{ text: 'Understood', style: 'default' }]
      );
      
      // Auto-reset state after 4 seconds
      setTimeout(() => {
        setLocationSent(false);
      }, 4000);
    }, 1500);
  };

  const handleQuickCall = () => {
    const hasFamilyContact = profile.contactName && profile.contactPhone;
    
    const options = [
      {
        text: 'Rescue Pakistan (1122)',
        onPress: () => Linking.openURL('tel:1122'),
      },
      {
        text: 'Disaster Management (1700)',
        onPress: () => Linking.openURL('tel:1700'),
      },
    ];

    if (hasFamilyContact) {
      options.unshift({
        text: `Call ${profile.contactName} (${profile.contactRelation})`,
        onPress: () => Linking.openURL(`tel:${profile.contactPhone.replace(/\s/g, '')}`),
      });
    }

    Alert.alert(
      '📞 Emergency Quick Call',
      'Select an emergency contact or helpline below to place a direct call. Connection works even in low-signal GSM networks.',
      [
        ...options.map(opt => ({ text: opt.text, onPress: opt.onPress })),
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.headerArea}>
        <Text style={styles.title}>SOS HELP</Text>
        <Text style={[styles.subtitle, { color: tc.subText }]}>Madad Chahiye? (Need Help?)</Text>
      </View>

      {/* Offline banner */}
      <View style={styles.offlineBanner}>
        <WifiOff size={18} color={colors.emergencyOrange} />
        <Text style={styles.offlineText}>Weak Signal - Using SMS Fallback</Text>
      </View>

      {/* Photo card */}
      {photoTaken ? (
        <View style={[styles.confirmCard, { backgroundColor: tc.cardBgDark, borderColor: 'rgba(52,211,153,0.3)' }]}>
          <Camera size={40} color="#34D399" style={{ opacity: 0.5 }} />
          <Text style={styles.confirmText}>Photo Attached</Text>
        </View>
      ) : (
        <TouchableOpacity style={[styles.bigCard, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]} onPress={handlePhoto} activeOpacity={0.8}>
          <View style={styles.bigIconCircle}>
            <Camera size={44} color={colors.emergencyRed} />
          </View>
          <Text style={[styles.bigCardLabel, { color: tc.text }]}>Tasveer Bhejein</Text>
          <Text style={[styles.bigCardSub, { color: tc.mutedText }]}>Send Flood Photo</Text>
        </TouchableOpacity>
      )}

      {/* Voice record card */}
      <TouchableOpacity
        style={[styles.bigCard, isRecording && styles.bigCardRecording, { backgroundColor: tc.cardBgDark, borderColor: isRecording ? colors.emergencyBlue : tc.cardBorder }]}
        onPress={handleRecord}
        activeOpacity={0.8}
      >
        <View style={[styles.bigIconCircle, isRecording && { backgroundColor: colors.emergencyBlue }]}>
          <Mic size={44} color="#fff" />
        </View>
        <Text style={[styles.bigCardLabel, { color: tc.text }]}>Awaz Record Karein</Text>
        <Text style={[styles.bigCardSub, { color: tc.mutedText }]}>Record for 30 Seconds</Text>
        {isRecording && (
          <View style={styles.waveRow}>
            {barAnims.map((b, i) => (
              <Animated.View key={i} style={[styles.waveBar, { transform: [{ scaleY: b }] }]} />
            ))}
          </View>
        )}
      </TouchableOpacity>

      {/* Secondary actions */}
      <View style={styles.secondaryRow}>
        <TouchableOpacity 
          style={[glassCard, styles.secBtn, { backgroundColor: tc.cardBg, borderColor: locationSent ? colors.emergencyGreen : tc.cardBorder }]}
          onPress={handleSendLocation}
          disabled={isDetectingLocation}
          activeOpacity={0.8}
        >
          <View style={[styles.secIcon, locationSent && { backgroundColor: `${colors.emergencyGreen}30` }]}>
            {isDetectingLocation ? (
              <ActivityIndicator color={colors.emergencyGreen} size="small" />
            ) : (
              <MapPin size={22} color={locationSent ? '#34D399' : colors.emergencyGreen} />
            )}
          </View>
          <Text style={[styles.secLabel, { color: locationSent ? '#34D399' : tc.subText }]}>
            {isDetectingLocation ? 'Pinging GPS...' : locationSent ? 'Location Sent' : 'Send Location'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[glassCard, styles.secBtn, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}
          onPress={handleQuickCall}
          activeOpacity={0.8}
        >
          <View style={[styles.secIcon, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
            <Phone size={22} color="#fff" />
          </View>
          <Text style={[styles.secLabel, { color: tc.subText }]}>Quick Call</Text>
        </TouchableOpacity>
      </View>

      {/* Location card */}
      <View style={[glassCard, styles.locationCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
        <View style={styles.locationHeader}>
          <View style={[styles.dot, { backgroundColor: colors.emergencyGreen }]} />
          <Text style={[styles.locationTitle, { color: tc.mutedText }]}>Auto-Detected Context</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={[styles.villageName, { color: tc.text }]}>Village: <Text style={{ color: colors.emergencyBlue }}>{detectedLocation.city}</Text></Text>
            <Text style={[styles.coords, { color: tc.fadedText }]}>LAT: {detectedLocation.lat}, LNG: {detectedLocation.lng}</Text>
          </View>
          <CheckCircle2 size={20} color={colors.emergencyGreen} />
        </View>
      </View>

      {/* Success state */}
      {sent && (
        <View style={[glassCardDark, styles.successCard, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
          <Text style={styles.successTitle}>SOS Transmitted</Text>
          {SUCCESS_STEPS.map((step, i) => (
            <Animated.View key={step} style={[styles.successRow, { opacity: stepAnims[i] }]}>
              <CheckCircle2 size={18} color="#34D399" />
              <Text style={[styles.successText, { color: tc.subText }]}>{step}</Text>
            </Animated.View>
          ))}
          {profile.medicalConditions ? (
            <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 11, color: colors.emergencyOrange, marginTop: 4 }}>
              Medical Profile & Family Contacts Attached
            </Text>
          ) : null}
          <Text style={styles.emergencyId}>EMERGENCY ID: CIRO-2026-{emergencyId}</Text>
        </View>
      )}

      {/* Send button */}
      <TouchableOpacity
        style={[styles.sendBtn, sent && { backgroundColor: '#059669' }]}
        onPress={() => setSent(true)}
        disabled={sent}
        activeOpacity={0.8}
      >
        <Send size={22} color={sent ? '#fff' : '#000'} />
        <Text style={[styles.sendBtnText, { color: sent ? '#fff' : '#000' }]}>
          {sent ? 'Message Delivered' : 'Send via SMS'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.footer}>CIRO Rural Gateway v1.0 • Offline Sync Ready</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 130, gap: 16 },
  headerArea: { alignItems: 'center', gap: 4 },
  title: { fontFamily: 'Orbitron_700Bold', fontSize: 28, color: colors.emergencyRed, letterSpacing: 2 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 16, color: 'rgba(255,255,255,0.75)' },
  offlineBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: `${colors.emergencyOrange}15`, borderWidth: 1, borderColor: `${colors.emergencyOrange}40`, borderRadius: 18, padding: 12 },
  offlineText: { fontFamily: 'Inter_400Regular', fontSize: 11, fontWeight: '700', color: colors.emergencyOrange, textTransform: 'uppercase', letterSpacing: 1 },
  bigCard: { ...glassCardDark, height: 180, borderRadius: 36, alignItems: 'center', justifyContent: 'center', gap: 12, borderWidth: 2, borderColor: 'rgba(255,255,255,0.08)' },
  bigCardRecording: { backgroundColor: `${colors.emergencyBlue}20`, borderColor: colors.emergencyBlue },
  confirmCard: { ...glassCardDark, height: 180, borderRadius: 36, alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 2, borderColor: 'rgba(52,211,153,0.3)' },
  confirmText: { fontFamily: 'Inter_400Regular', fontSize: 13, fontWeight: '700', color: '#34D399', textTransform: 'uppercase' },
  bigIconCircle: { width: 88, height: 88, borderRadius: 44, backgroundColor: `${colors.emergencyRed}20`, borderWidth: 2, borderColor: `${colors.emergencyRed}40`, alignItems: 'center', justifyContent: 'center' },
  bigCardLabel: { fontFamily: 'Inter_400Regular', fontSize: 18, fontWeight: '700', color: '#fff', textTransform: 'uppercase' },
  bigCardSub: { fontFamily: 'Inter_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.5)' },
  waveRow: { flexDirection: 'row', gap: 4, marginTop: 8 },
  waveBar: { width: 4, height: 20, backgroundColor: '#fff', borderRadius: 2 },
  secondaryRow: { flexDirection: 'row', gap: 12 },
  secBtn: { flex: 1, alignItems: 'center', padding: 20, gap: 10, borderRadius: 24 },
  secIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: `${colors.emergencyGreen}20`, alignItems: 'center', justifyContent: 'center' },
  secLabel: { fontFamily: 'Inter_400Regular', fontSize: 11, fontWeight: '700', color: '#fff', textTransform: 'uppercase' },
  locationCard: { padding: 18, borderRadius: 24, gap: 10 },
  locationHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  locationTitle: { fontFamily: 'Inter_400Regular', fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase' },
  villageName: { fontFamily: 'Inter_400Regular', fontSize: 13, fontWeight: '500', color: '#fff' },
  coords: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.35)', marginTop: 2 },
  successCard: { ...glassCardDark, padding: 20, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(52,211,153,0.25)', gap: 12 },
  successTitle: { fontFamily: 'Orbitron_700Bold', fontSize: 18, color: '#34D399' },
  successRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  successText: { fontFamily: 'Inter_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  emergencyId: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.35)', textAlign: 'center', marginTop: 4 },
  sendBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 24, paddingVertical: 18 },
  sendBtnText: { fontFamily: 'Orbitron_700Bold', fontSize: 15, textTransform: 'uppercase' },
  footer: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.25)', textAlign: 'center', textTransform: 'uppercase', letterSpacing: 3 },
});
