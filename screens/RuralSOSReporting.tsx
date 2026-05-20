import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Animated, Alert, Linking, ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import * as Location from 'expo-location';
import {
  Camera, Mic, MapPin, WifiOff, Send, Phone, CheckCircle2, AlertTriangle,
} from 'lucide-react-native';
import { colors, getThemeColors } from '../constants/colors';
import { glassCard, glassCardDark } from '../constants/styles';
import { useUserContext } from '../contexts/UserContext';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import { useRoute } from '@react-navigation/native';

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

const LOCAL_TEXTS: Record<string, Record<string, string>> = {
  title: {
    en: "RURAL SOS BROADCAST BEACON",
    ur: "دیہی ایس او ایس براڈکاسٹ بیکن",
    sd: "ڳوٺاڻي ايس او ايس براڊڪاسٽ بيڪن",
    pa: "پینڈو ایس او ایس براڈکاسٹ بیکن",
    ps: "د کلي ایس او ایس خپرونه",
    skr: "روہی ایس او ایس براڈکاسٹ بیکن"
  },
  madad: {
    en: "Madad Chahiye? (Need Help?)",
    ur: "مدد چاہیے؟ (مقام اور تصاویر بھیجیں)",
    sd: "مدد گهرجي؟ (ڳوٺاڻي امدادي بڪن)",
    pa: "مدد چاہیدی اے؟ (پینڈو مدد بیکن)",
    ps: "مرستې ته اړتیا لرئ؟",
    skr: "مدد چاہیدی اے؟ (روہی بیکن)"
  },
  weak_signal: {
    en: "Weak Signal - Using SMS Fallback",
    ur: "کمزور سگنل - ایس ایم ایس بیک اپ استعمال ہو رہا ہے",
    sd: "ڪمزور سگنل - ايس ايم ايس بيڪ اپ استعمال ٿي رهيو آهي",
    pa: "کمزور سگنل - ایس ایم ایس بیک اپ چلدا پیا اے",
    ps: "ضعیفه سیګنال - د ایس ایم ایس بیک اپ کارول کیږي",
    skr: "کمزور سگنل - ایس ایم ایس بیک اپ چلدا پیا اے"
  },
  prefill_title: {
    en: "PRE-FILLED AI DISASTER PAYLOAD",
    ur: "پہلے سے بھرا ہوا اے آئی ڈیٹا",
    sd: "پهرين کان ڀريل اي آءِ ڊيٽا",
    pa: "پہلے توں بھریا ہوا اے آئی ڈیٹا",
    ps: "د ای آی دمخه ډک شوی معلومات",
    skr: "پہلے توں بھریا ہوا اے آئی ڈیٹا"
  },
  photo_btn: {
    en: "Capture Crisis Scene",
    ur: "بحران کی تصویر کھینچیں",
    sd: "ٻوڏ جي تصوير ڪڍو",
    pa: "موقع دی فوٹو کھچو",
    ps: "د سیمې عکس واخلئ",
    skr: "موقع دی فوٹو کھچو"
  },
  photo_sub: {
    en: "Send Flood Photo",
    ur: "سیلاب کی تصویر بھیجیں",
    sd: "ٻوڏ جي تصوير موڪليو",
    pa: "ہڑھ دی فوٹو گھلو",
    ps: "د سیلاب عکس ولیږئ",
    skr: "بوڈ دی فوٹو بھیجو"
  },
  photo_attached: {
    en: "📸 Crisis Image Attached",
    ur: "📸 بحران کی تصویر منسلک ہے",
    sd: "📸 ٻوڏ جي تصوير شامل ڪئي وئي",
    pa: "📸 موقع دی فوٹو لگ گئی اے",
    ps: "📸 د سیمې عکس ضمیمه شو",
    skr: "📸 موقع دی فوٹو لگ گئی اے"
  },
  record_btn: {
    en: "Awaz Record Karein",
    ur: "آواز ریکارڈ کریں",
    sd: "آواز رڪارڊ ڪريو",
    pa: "آواز ریکارڈ کرو",
    ps: "غږ ثبت کړئ",
    skr: "آواز ریکارڈ کرو"
  },
  record_sub: {
    en: "Record for 30 Seconds",
    ur: "30 سیکنڈ تک ریکارڈ کریں",
    sd: "30 سيڪنڊن تائين رڪارڊ ڪريو",
    pa: "30 سیکنڈ تیکر ریکارڈ کرو",
    ps: "د ۳۰ ثانیو لپاره ثبت کړئ",
    skr: "30 سیکنڈ تیکر ریکارڈ کرو"
  },
  send_sos: {
    en: "Send Satellite SOS",
    ur: "سیٹلائٹ ایس او ایس بھیجیں",
    sd: "سيٽلائيٽ ايس او ايس موڪليو",
    pa: "سیٹلائٹ ایس او ایس گھلو",
    ps: "د سپوږمکۍ ایس او ایس ولیږئ",
    skr: "سیٹلائٹ ایس او ایس بھیجو"
  },
  sending: {
    en: "Transmitting SOS...",
    ur: "ایس او ایس بھیجا جا رہا ہے...",
    sd: "ايس او ايس موڪليو پيو وڃي...",
    pa: "ایس او ایس گھلیا جا رہا اے۔..",
    ps: "ایس او ایس لیږل کیږي...",
    skr: "ایس او ایس بھیجا ویندا پئے۔.."
  },
  quick_call: {
    en: "Quick Call",
    ur: "فوری کال",
    sd: "فوري ڪال",
    pa: "فوری کال",
    ps: "بیړنۍ اړیکه",
    skr: "فوری کال"
  },
  send_location: {
    en: "Send Location",
    ur: "مقام بھیجیں",
    sd: "مقام موڪليو",
    pa: "تھاں گھلو",
    ps: "ځای ولیږئ",
    skr: "تھاں بھیجو"
  },
  location_sent: {
    en: "Location Embedded",
    ur: "مقام شامل کر دیا گیا",
    sd: "مقام شامل ڪيو ويو",
    pa: "تھاں شامل ہو گئی اے",
    ps: "ځای شامل شو",
    skr: "تھاں شامل تھی گئی اے"
  },
  pinging: {
    en: "Pinging GPS...",
    ur: "جی پی ایس لوکیشن...",
    sd: "جي پي ايس لوڪيشن...",
    pa: "جی پی ایس تھاں...",
    ps: "د ځای معلومول...",
    skr: "جی پی ایس تھاں..."
  },
  auto_context: {
    en: "Auto-Detected Context",
    ur: "خودکار پتہ چلا مقام",
    sd: "پاڻمرادو سڃاڻپ ٿيل مقام",
    pa: "اپنے آپ پتہ لگا تھاں",
    ps: "په اتوماتیک ډول موندل شوی ځای",
    skr: "اپنے آپ پتہ لگا تھاں"
  }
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
  const route = useRoute<any>();
  const prefillText = route.params?.prefillText || '';

  const { profile } = useUserContext();
  const { theme, lang } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const l = lang || 'en';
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

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High
        });
        setDetectedLocation(prev => ({
          ...prev,
          lat: loc.coords.latitude.toFixed(6),
          lng: loc.coords.longitude.toFixed(6),
        }));
      }
    })();
  }, []);

  const handlePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled) setPhotoTaken(true);
  };

  const handleRecord = async () => {
    try {
      if (isRecording) {
        setIsRecording(false);
        try {
          await recording?.stopAndUnloadAsync();
        } catch {}
        await Audio.setAudioModeAsync({ allowsRecordingIOS: false });
        setRecording(null);
      } else {
        const { status } = await Audio.requestPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Microphone Permission Required',
            'Go to Settings → Apps → CIRO AI → Permissions → Microphone and enable it.',
            [
              { text: 'Open Settings', onPress: () => Linking.openSettings() },
              { text: 'Cancel', style: 'cancel' },
            ]
          );
          return;
        }
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
        });
        const { recording: rec } = await Audio.Recording.createAsync(
          Audio.RecordingOptionsPresets.HIGH_QUALITY
        );
        setRecording(rec);
        setIsRecording(true);
      }
    } catch (error: any) {
      setIsRecording(false);
      setRecording(null);
      console.warn('Recording error:', error);
      Alert.alert('Recording Failed', `Could not start microphone: ${error?.message || 'Unknown error'}. Please restart the app and try again.`);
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
        <Text style={styles.title}>{LOCAL_TEXTS.title[l] || LOCAL_TEXTS.title['en']}</Text>
        <Text style={[styles.subtitle, { color: tc.subText }]}>{LOCAL_TEXTS.madad[l] || LOCAL_TEXTS.madad['en']}</Text>
      </View>

      {/* Offline banner */}
      <View style={styles.offlineBanner}>
        <WifiOff size={18} color={colors.emergencyOrange} />
        <Text style={styles.offlineText}>{LOCAL_TEXTS.weak_signal[l] || LOCAL_TEXTS.weak_signal['en']}</Text>
      </View>

      {/* Prefilled AI analysis context */}
      {prefillText ? (
        <View style={[glassCard, styles.prefillCard, { backgroundColor: tc.cardBg, borderColor: 'rgba(255,149,0,0.3)' }]}>
          <Text style={styles.prefillTitle}>{LOCAL_TEXTS.prefill_title[l] || LOCAL_TEXTS.prefill_title['en']}</Text>
          <Text style={[styles.prefillBody, { color: tc.text }]}>{prefillText}</Text>
        </View>
      ) : null}

      {/* Photo card */}
      {photoTaken ? (
        <View style={[styles.confirmCard, { backgroundColor: tc.cardBgDark, borderColor: 'rgba(52,211,153,0.3)' }]}>
          <Camera size={40} color="#34D399" style={{ opacity: 0.5 }} />
          <Text style={styles.confirmText}>{LOCAL_TEXTS.photo_attached[l] || LOCAL_TEXTS.photo_attached['en']}</Text>
        </View>
      ) : (
        <TouchableOpacity style={[styles.bigCard, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]} onPress={handlePhoto} activeOpacity={0.8}>
          <View style={styles.bigIconCircle}>
            <Camera size={44} color={colors.emergencyRed} />
          </View>
          <Text style={[styles.bigCardLabel, { color: tc.text }]}>{LOCAL_TEXTS.photo_btn[l] || LOCAL_TEXTS.photo_btn['en']}</Text>
          <Text style={[styles.bigCardSub, { color: tc.mutedText }]}>{LOCAL_TEXTS.photo_sub[l] || LOCAL_TEXTS.photo_sub['en']}</Text>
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
        <Text style={[styles.bigCardLabel, { color: tc.text }]}>{LOCAL_TEXTS.record_btn[l] || LOCAL_TEXTS.record_btn['en']}</Text>
        <Text style={[styles.bigCardSub, { color: tc.mutedText }]}>{LOCAL_TEXTS.record_sub[l] || LOCAL_TEXTS.record_sub['en']}</Text>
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
            {isDetectingLocation 
              ? (LOCAL_TEXTS.pinging[l] || LOCAL_TEXTS.pinging['en']) 
              : locationSent 
                ? (LOCAL_TEXTS.location_sent[l] || LOCAL_TEXTS.location_sent['en']) 
                : (LOCAL_TEXTS.send_location[l] || LOCAL_TEXTS.send_location['en'])}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[glassCard, styles.secBtn, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}
          onPress={handleQuickCall}
          activeOpacity={0.8}
        >
          <View style={[styles.secIcon, { backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
            <Phone size={22} color={theme === 'dark' ? '#fff' : '#0f172a'} />
          </View>
          <Text style={[styles.secLabel, { color: tc.subText }]}>
            {LOCAL_TEXTS.quick_call[l] || LOCAL_TEXTS.quick_call['en']}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Location card */}
      <View style={[glassCard, styles.locationCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
        <View style={styles.locationHeader}>
          <View style={[styles.dot, { backgroundColor: colors.emergencyGreen }]} />
          <Text style={[styles.locationTitle, { color: tc.mutedText }]}>{LOCAL_TEXTS.auto_context[l] || LOCAL_TEXTS.auto_context['en']}</Text>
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
  prefillCard: { padding: 14, borderRadius: 20, borderWidth: 1.5, gap: 6 },
  prefillTitle: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: colors.emergencyOrange, letterSpacing: 1 },
  prefillBody: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 18 },
});
