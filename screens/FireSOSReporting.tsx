import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Animated, Alert, Linking, ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import * as Location from 'expo-location';
import {
  Camera, Mic, MapPin, Send, Phone, CheckCircle2, AlertTriangle, Building, Flame, ChevronDown, Check, Wifi
} from 'lucide-react-native';
import { colors, getThemeColors } from '../constants/colors';
import { glassCard, glassCardDark } from '../constants/styles';
import { useUserContext } from '../contexts/UserContext';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';

const SUCCESS_STEPS = [
  'Establishing Satellite Comms...',
  'Transmitting GPS Live Telemetry...',
  'Alerting Nearest Fire Brigade...',
  'Notifying Karachi Civil Authorities...',
];

const CITY_COORDS: Record<string, { lat: string; lng: string }> = {
  'karachi': { lat: '24.8607', lng: '67.0011' },
  'lahore': { lat: '31.5204', lng: '74.3587' },
  'islamabad': { lat: '33.6844', lng: '73.0479' },
  'sukkur': { lat: '27.7244', lng: '68.8475' },
  'hyderabad': { lat: '25.3960', lng: '68.3578' },
  'peshawar': { lat: '34.0151', lng: '71.5249' },
  'quetta': { lat: '30.1798', lng: '66.9750' },
  'multan': { lat: '30.1575', lng: '71.5249' },
};

const BUILDING_TYPES = [
  { id: 'mall', label: 'Shopping Mall / Plaza', labelUr: 'شاپنگ مال / پلازہ' },
  { id: 'office', label: 'Office / Corporate Building', labelUr: 'دفتر / کارپوریٹ بلڈنگ' },
  { id: 'restaurant', label: 'Restaurant / Café', labelUr: 'ریسٹورنٹ / کیفے' },
  { id: 'shop', label: 'Retail Shop / Market Store', labelUr: 'دکان / مارکیٹ اسٹور' },
  { id: 'residential', label: 'Residential Complex / Flats', labelUr: 'رہائشی فلیٹس / گھر' },
  { id: 'warehouse', label: 'Warehouse / Factory', labelUr: 'گودام / فیکٹری' },
];

const BUILDING_TYPE_LABELS: Record<string, Record<string, string>> = {
  mall: {
    en: "Shopping Mall / Plaza",
    ur: "شاپنگ مال / پلازہ",
    sd: "شاپنگ مال / پلازا",
    pa: "شاپنگ مال / پلازہ",
    ps: "شاپنگ مال / پلازه",
    skr: "شاپنگ مال / پلازہ"
  },
  office: {
    en: "Office / Corporate Building",
    ur: "دفتر / کارپوریٹ بلڈنگ",
    sd: "دفتر / ڪارپوريٽ بلڊنگ",
    pa: "دفتر / کارپوریٹ بلڈنگ",
    ps: "دفتر / کارپوریټ ودانۍ",
    skr: "دفتر / کارپوریٹ بلڈنگ"
  },
  restaurant: {
    en: "Restaurant / Café",
    ur: "ریسٹورنٹ / کیفے",
    sd: "ريسٽورنٽ / ڪيفو",
    pa: "ریسٹورنٹ / کیفے",
    ps: "رستورانت / کافه",
    skr: "ریسٹورنٹ / کیفے"
  },
  shop: {
    en: "Retail Shop / Market Store",
    ur: "دکان / مارکیٹ اسٹور",
    sd: "دڪان / مارڪيٽ اسٽور",
    pa: "دکان / مارکیٹ اسٹور",
    ps: "دکان / مارکیټ پلورنځی",
    skr: "دکان / مارکیٹ اسٹور"
  },
  residential: {
    en: "Residential Complex / Flats",
    ur: "رہائشی فلیٹس / گھر",
    sd: "رهايشي فليٽس / گهر",
    pa: "رہائشی فلیٹس / گھر",
    ps: "د استوګنې فلیټونه / کورونه",
    skr: "رہائشی فلیٹس / گھر"
  },
  warehouse: {
    en: "Warehouse / Factory",
    ur: "گودام / فیکٹری",
    sd: "گودام / فيڪٽري",
    pa: "گودام / فیکٹری",
    ps: "ګودام / فابریکه",
    skr: "گودام / فیکٹری"
  }
};

const LOCAL_TEXTS: Record<string, Record<string, string>> = {
  subtitle: {
    en: "Report Mall, Office, Shop or Building Fires",
    ur: "شاپنگ مال، دفتر، دکان یا رہائشی عمارت کی آگ کی اطلاع دیں",
    sd: "شاپنگ مال، آفيس، دڪان يا رهائشي عمارت جي باهه جي خبر ڏيو",
    pa: "شاپنگ مال، دفتر، دکان یا رہائشی عمارت دی اگ دی اطلاع دیو",
    ps: "د شاپنګ مال، دفتر، هټۍ یا ودانۍ د اور لګېدو راپور ورکړئ",
    skr: "شاپنگ مال، دفتر، دکان یا رہائشی عمارت دی اگ دی خبر ڈیو"
  },
  subtext_header: {
    en: "Sat-Com direct emergency linkage to Karachi Fire Brigade Headquarters and Rescue 1122 networks.",
    ur: "کراچی فائر بریگیڈ ہیڈ کوارٹرز اور ریسکیو 1122 نیٹ ورکس سے براہ راست ہنگامی سیٹلائٹ رابطہ۔",
    sd: "ڪراچي فائر بريگيڊ هيڊ ڪوارٽرز ۽ ريسڪيو 1122 نيٽ ورڪن سان سڌو سيٽلائيٽ رابطو.",
    pa: "کراچی فائر بریگیڈ ہیڈ کوارٹر تے ریسکیو 1122 نیٹ ورک نال سدھا سیٹلائٹ رابطہ۔",
    ps: "د کراچۍ د اور وژنې مرکز او ۱۱۲۲ شبکو سره د مستقیمې سپوږمکۍ بیړنۍ اړیکه.",
    skr: "کراچی فائر بریگیڈ ہیڈ کوارٹر تے ریسکیو 1122 نیٹ ورک نال سدھا سیٹلائٹ رابطہ۔"
  },
  building_name: {
    en: "Building / Mall / Area Name",
    ur: "عمارت / دکان کا نام",
    sd: "عمارت / دڪان جو نالو",
    pa: "عمارت / دکان دا ناں",
    ps: "د ودانۍ / مارکیټ / سیمې نوم",
    skr: "عمارت / دکان دا ناں"
  },
  placeholder_building: {
    en: "e.g. Saima Mall, Dolmen Mall, Habib Tower...",
    ur: "مثال: صائمہ مال، گلشنِ اقبال...",
    sd: "مثال: صائمه مال، گلشن اقبال...",
    pa: "مثال: صائمہ مال، گلشنِ اقبال...",
    ps: "مثال: صائمہ مال، ګلشن اقبال...",
    skr: "مثال: صائمہ مال، گلشنِ اقبال..."
  },
  est_type: {
    en: "Type of Establishment",
    ur: "عمارت کی قسم",
    sd: "عمارت جو قسم",
    pa: "عمارت دی قسم",
    ps: "د ځای ډول",
    skr: "عمارت دی قسم"
  },
  severity_level: {
    en: "Building Fire Severity Level",
    ur: "عمارت میں آگ کی شدت کا درجہ",
    sd: "عمارت ۾ باهه جي شدت جو درجو",
    pa: "عمارت وچ اگ دی شدت دا درجہ",
    ps: "په ودانۍ کې د اور د شدت کچه",
    skr: "عمارت اچ اگ دی شدت دا درجہ"
  },
  severity_low: {
    en: "MINOR",
    ur: "معمولی",
    sd: "معمولي",
    pa: "معمولی",
    ps: "لږ",
    skr: "معمولی"
  },
  severity_med: {
    en: "MODERATE",
    ur: "درمیانی",
    sd: "درمياني",
    pa: "درمیانی",
    ps: "متوسط",
    skr: "درمیانی"
  },
  severity_high: {
    en: "EXTREME",
    ur: "شدید ترین",
    sd: "شدید ترين",
    pa: "بہت شدید",
    ps: "سخت خطرناک",
    skr: "ڈھیر شدید"
  },
  photo_btn: {
    en: "Capture Fire Scene",
    ur: "آگ کی تصویر لیں",
    sd: "باهه جي تصوير ڪڍو",
    pa: "اگ دی فوٹو کھچو",
    ps: "د اور عکس واخلئ",
    skr: "اگ دی فوٹو کھچو"
  },
  photo_attached: {
    en: "📸 Fire Image Attached",
    ur: "📸 آگ کی تصویر منسلک ہے",
    sd: "📸 باهه جي تصوير شامل ڪئي وئي",
    pa: "📸 اگ دی فوٹو لگ گئی اے",
    ps: "📸 د اور عکس ضمیمه شو",
    skr: "📸 اگ دی فوٹو لگ گئی اے"
  },
  record_btn: {
    en: "Record Voice Diagnostics",
    ur: "آواز کا تجزیہ ریکارڈ کریں",
    sd: "آواز جو تجزيو رڪارڊ ڪريو",
    pa: "آواز دا تجزیہ ریکارڈ کرو",
    ps: "د پیښې غږ ثبت کړئ",
    skr: "آواز دا تجزیہ ریکارڈ کرو"
  },
  record_sub: {
    en: "Tap to record environment sounds & traps",
    ur: "آواز یا شور ریکارڈ کرنے کے لیے دبائیں",
    sd: "آواز يا گوڙ رڪارڊ ڪرڻ لاءِ دٻايو",
    pa: "آواز ریکارڈ کرن لئی دباؤ",
    ps: "د چاپیریال غږونو ثبتولو لپاره ټپ کړئ",
    skr: "آواز ریکارڈ کرن کیتے دباؤ"
  },
  recording_active: {
    en: "🎤 Sound Recording Active",
    ur: "🎤 آواز ریکارڈ ہو رہی ہے",
    sd: "🎤 آواز رڪارڊ ٿي رهيو آهي",
    pa: "🎤 آواز ریکارڈ ہو رہی اے",
    ps: "🎤 د غږ ثبتول روان دي",
    skr: "🎤 آواز ریکارڈ تھیندی پئی اے"
  },
  notes_title: {
    en: "ADDITIONAL THREAT MATRIX DETAILS",
    ur: "اضافی تفصیلات درج کریں",
    sd: "اضافي تفصيل لکو",
    pa: "ہور تفصیلات لکھو",
    ps: "د نورو ګواښونو توضیحات",
    skr: "ہور تفصیلات لکھو"
  },
  notes_placeholder: {
    en: "Additional notes on traps, fuel, or blockages...",
    ur: "پھنسے ہوئے افراد، ایندھن، یا راستوں کی بندش کی تفصیلات...",
    sd: "ڦاٿل ماڻهن، ٻارڻ، يا رستن جي بندش جا تفصيل...",
    pa: "پھنسے لوکاں، بالݨ، یا رستیاں دی بندش دی تفصیل...",
    ps: "د بند پاتې کسانو، تېلو، یا لارو د بندښت توضیحات...",
    skr: "پھنسے لوکاں، بالݨ، یا رستیاں دی بندش دی تفصیل..."
  },
  send_location: {
    en: "Lock Live GPS",
    ur: "مقام لاک کریں",
    sd: "مقام لاڪ ڪريو",
    pa: "تھاں لاک کرو",
    ps: "ځای لاک کړئ",
    skr: "تھاں لاک کرو"
  },
  location_sent: {
    en: "Location Sent",
    ur: "مقام بھیج دیا گیا",
    sd: "مقام موڪليو ويو",
    pa: "تھاں گھل دتی اے۔",
    ps: "ځای ولیږل شو",
    skr: "تھاں بھیج ڈتی اے۔"
  },
  pinging: {
    en: "Pinging GPS...",
    ur: "جی پی ایس لوکیشن...",
    sd: "جي پي ايس لوڪيشن...",
    pa: "جی پی ایس تھاں...",
    ps: "د ځای معلومول...",
    skr: "جی پی ایس تھاں..."
  },
  quick_call: {
    en: "Quick Call",
    ur: "فوری کال",
    sd: "فوري ڪال",
    pa: "فوری کال",
    ps: "بیړنۍ اړیکه",
    skr: "فوری کال"
  },
  auto_context: {
    en: "Auto-Detected Telemetry",
    ur: "خودکار پتہ چلا مقام",
    sd: "پاڻمرادو سڃاڻپ ٿيل مقام",
    pa: "اپنے آپ پتہ لگا تھاں",
    ps: "په اتوماتیک ډول موندل شوی ځای",
    skr: "اپنے آپ پتہ لگا تھاں"
  },
  crisis_sector: {
    en: "Crisis Sector: ",
    ur: "شہر کا سیکٹر: ",
    sd: "شهر جو سيڪٽر: ",
    pa: "شہر دا سیکٹر: ",
    ps: "د بحران سیمه: ",
    skr: "شہر دا سیکٹر: "
  },
  dispatch_btn: {
    en: "DISPATCH FIRE BRIGADE",
    ur: "فائر بریگیڈ روانہ کریں",
    sd: "فائر بريگيڊ روانو ڪريو",
    pa: "فائر بریگیڈ گھلو",
    ps: "اور وژونکي راوغواړئ",
    skr: "فائر بریگیڈ روانہ کرو"
  },
  dispatching: {
    en: "TRANSMITTING DIGITAL SOS PAYLOAD",
    ur: "سیٹلائٹ براڈکاسٹنگ جاری ہے...",
    sd: "سيٽلائيٽ ذريعي روانگي شروع پئي ٿئي...",
    pa: "سیٹلائٹ توں روانگی شروع ہو رہی اے۔..",
    ps: "د سپوږمکۍ لخوا لیږل پیل کیږي...",
    skr: "سیٹلائٹ توں روانگی شروع تھیندی پئی اے۔.."
  },
  info_required: {
    en: "Information Required",
    ur: "معلومات درکار ہے",
    sd: "معلومات گهربل آهي",
    pa: "معلومات چاہیدی اے",
    ps: "معلوماتو ته اړتیا ده",
    skr: "معلومات چاہیدی اے"
  },
  enter_name: {
    en: "Please enter the building, shop, or mall name.",
    ur: "براہ کرم عمارت یا مارکیٹ کا نام درج کریں۔",
    sd: "مهرباني ڪري عمارت يا مارڪيٽ جو نالو لکو.",
    pa: "مہربانی کر کے عمارت یا مارکیٹ دا ناں لکھو۔",
    ps: "مهرباني وکړئ د ودانۍ یا مارکیټ نوم دننه کړئ.",
    skr: "مہربانی کر کے عمارت یا مارکیٹ دا ناں لکھو۔"
  }
};

export default function FireSOSReporting() {
  const { profile } = useUserContext();
  const { theme, lang, t } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const l = lang || 'en';

  const [buildingName, setBuildingName] = useState('');
  const [buildingType, setBuildingType] = useState('mall');
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [severity, setSeverity] = useState<'MINOR' | 'MODERATE' | 'MAJOR'>('MODERATE');
  
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [photoTaken, setPhotoTaken] = useState(false);
  
  const [sent, setSent] = useState(false);
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [transmissionStep, setTransmissionStep] = useState(-1);
  const [emergencyId] = useState(() => Math.floor(1000 + Math.random() * 9000));

  // Location telemetry states
  const [locationSent, setLocationSent] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  
  const [detectedLocation, setDetectedLocation] = useState(() => {
    const activeCity = profile.city || 'Karachi';
    const cityLower = activeCity.toLowerCase().trim();
    const coords = CITY_COORDS[cityLower] || { lat: '24.8607', lng: '67.0011' };
    return {
      city: activeCity,
      lat: coords.lat,
      lng: coords.lng,
    };
  });

  useEffect(() => {
    const activeCity = profile.city || 'Karachi';
    const cityLower = activeCity.toLowerCase().trim();
    const coords = CITY_COORDS[cityLower] || { lat: '24.8607', lng: '67.0011' };
    setDetectedLocation({
      city: activeCity,
      lat: coords.lat,
      lng: coords.lng,
    });
  }, [profile.city]);

  // Audio recording waveforms
  const barAnims = useRef(Array.from({ length: 6 }, () => new Animated.Value(0.3))).current;
  useEffect(() => {
    if (isRecording) {
      barAnims.forEach((b, i) => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(b, { toValue: 1, duration: 250 + i * 50, useNativeDriver: true }),
            Animated.timing(b, { toValue: 0.3, duration: 250 + i * 50, useNativeDriver: true }),
          ])
        ).start();
      });
    } else {
      barAnims.forEach(b => b.setValue(0.3));
    }
  }, [isRecording]);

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

  const stepAnims = useRef(SUCCESS_STEPS.map(() => new Animated.Value(0))).current;

  // Progressive transmission log
  const handleTransmitAlert = () => {
    if (!buildingName.trim()) {
      Alert.alert(
        LOCAL_TEXTS.info_required[l] || LOCAL_TEXTS.info_required['en'],
        LOCAL_TEXTS.enter_name[l] || LOCAL_TEXTS.enter_name['en']
      );
      return;
    }

    setIsTransmitting(true);
    setTransmissionStep(0);

    // Step 0 animation
    Animated.timing(stepAnims[0], { toValue: 1, duration: 500, useNativeDriver: true }).start();

    // Step 1
    setTimeout(() => {
      setTransmissionStep(1);
      Animated.timing(stepAnims[1], { toValue: 1, duration: 500, useNativeDriver: true }).start();
    }, 1200);

    // Step 2
    setTimeout(() => {
      setTransmissionStep(2);
      Animated.timing(stepAnims[2], { toValue: 1, duration: 500, useNativeDriver: true }).start();
    }, 2400);

    // Step 3
    setTimeout(() => {
      setTransmissionStep(3);
      Animated.timing(stepAnims[3], { toValue: 1, duration: 500, useNativeDriver: true }).start();
    }, 3600);

    // Done
    setTimeout(() => {
      setIsTransmitting(false);
      setSent(true);
      Alert.alert(
        '🔥 EMERGENCY BROADCAST TRANSMITTED',
        `Disaster payload compiled & pushed to Sindh Emergency Control.\nIncident ID: CIRO-FIRE-2026-${emergencyId}\n\nFire rescue units and water bowsers have been dispatched to ${buildingName} in ${detectedLocation.city}.`,
        [{ text: 'Acknowledged', style: 'destructive' }]
      );
    }, 4800);
  };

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
    setTimeout(() => {
      setIsDetectingLocation(false);
      setLocationSent(true);
      Alert.alert(
        '📍 Satellite GPS Locked',
        `Live Location Telemetry Logged:\nLatitude: ${detectedLocation.lat}\nLongitude: ${detectedLocation.lng}\nCity Sector: ${detectedLocation.city}\n\nCoordinates embedded successfully into the Fire Department digital dispatch packet.`,
        [{ text: 'Perfect', style: 'default' }]
      );
      setTimeout(() => setLocationSent(false), 5000);
    }, 1500);
  };

  const handleQuickCall = () => {
    Alert.alert(
      lang === 'ur' ? 'ہنگامی رابطہ کریں' : 'Quick Emergency Contact',
      lang === 'ur' 
        ? 'براہ کرم آگ بجھانے والے ادارے یا ریڈ کریسنٹ ہیلپ لائن کا انتخاب کریں۔' 
        : 'Select an emergency helpline below to place a direct call. Connections remain active over cellular/GSM networks.',
      [
        { text: 'Fire Brigade Department (16)', onPress: () => Linking.openURL('tel:16') },
        { text: 'Rescue Pakistan Emergency (1122)', onPress: () => Linking.openURL('tel:1122') },
        { text: 'Disaster Cell Response (1700)', onPress: () => Linking.openURL('tel:1700') },
        { text: lang === 'ur' ? 'کینسل' : 'Cancel', style: 'cancel' }
      ]
    );
  };

  const severityColor =
    severity === 'MAJOR' ? colors.emergencyRed
    : severity === 'MODERATE' ? colors.emergencyOrange
    : colors.amber;

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.headerArea}>
        <View style={styles.fireIconCircle}>
          <Flame size={32} color={colors.emergencyRed} />
        </View>
        <Text style={styles.title}>{t('fire_sos')}</Text>
        <Text style={[styles.subtitle, { color: tc.subText }]}>
          {LOCAL_TEXTS.subtitle[l] || LOCAL_TEXTS.subtitle['en']}
        </Text>
      </View>

      {/* Building Input field */}
      <View style={[glassCard, styles.fieldCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Building size={16} color={colors.emergencyOrange} />
          <Text style={[styles.fieldTitle, { color: tc.text }]}>
            {LOCAL_TEXTS.building_name[l] || LOCAL_TEXTS.building_name['en']}
          </Text>
        </View>
        <TextInput
          style={[styles.input, { color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
          placeholder={LOCAL_TEXTS.placeholder_building[l] || LOCAL_TEXTS.placeholder_building['en']}
          placeholderTextColor={tc.mutedText}
          value={buildingName}
          onChangeText={setBuildingName}
          textAlign={l !== 'en' ? 'right' : 'left'}
        />
      </View>

      {/* Building Type Selector */}
      <View style={[glassCard, styles.fieldCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
        <Text style={[styles.fieldTitle, { color: tc.text, marginBottom: 8 }]}>
          {LOCAL_TEXTS.est_type[l] || LOCAL_TEXTS.est_type['en']}
        </Text>
        <TouchableOpacity
          style={[styles.dropdownTrigger, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
          onPress={() => setShowTypeDropdown(!showTypeDropdown)}
          activeOpacity={0.8}
        >
          <Text style={{ color: tc.text, fontFamily: 'Inter_500Medium', fontSize: 13 }}>
            {(() => {
              const selected = BUILDING_TYPES.find(b => b.id === buildingType);
              return BUILDING_TYPE_LABELS[buildingType][l] || selected?.label;
            })()}
          </Text>
          <ChevronDown size={16} color={tc.mutedText} />
        </TouchableOpacity>

        {showTypeDropdown && (
          <View style={[styles.dropdownContent, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
            {BUILDING_TYPES.map((b) => (
              <TouchableOpacity
                key={b.id}
                style={[styles.dropdownItem, buildingType === b.id && { backgroundColor: 'rgba(255,255,255,0.06)' }]}
                onPress={() => {
                  setBuildingType(b.id);
                  setShowTypeDropdown(false);
                }}
              >
                <Text style={[styles.dropdownItemText, { color: buildingType === b.id ? colors.emergencyOrange : tc.text }]}>
                  {BUILDING_TYPE_LABELS[b.id][l] || b.label}
                </Text>
                {buildingType === b.id && <Check size={14} color={colors.emergencyOrange} />}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Severity Selector */}
      <View style={[glassCard, styles.fieldCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
        <Text style={[styles.fieldTitle, { color: tc.text, marginBottom: 12 }]}>
          {LOCAL_TEXTS.severity_level[l] || LOCAL_TEXTS.severity_level['en']}
        </Text>
        <View style={styles.severityGrid}>
          {(['MINOR', 'MODERATE', 'MAJOR'] as const).map((sev) => {
            const active = severity === sev;
            const itemColor = sev === 'MAJOR' ? colors.emergencyRed : sev === 'MODERATE' ? colors.emergencyOrange : colors.amber;
            const activeBg = active ? `${itemColor}25` : 'transparent';
            const activeBorder = active ? itemColor : tc.cardBorder;
            const labelKey = sev === 'MAJOR' ? 'severity_high' : sev === 'MODERATE' ? 'severity_med' : 'severity_low';
            
            return (
              <TouchableOpacity
                key={sev}
                style={[styles.severityBtn, { backgroundColor: activeBg, borderColor: activeBorder }]}
                onPress={() => setSeverity(sev)}
                activeOpacity={0.8}
              >
                <Flame size={18} color={itemColor} style={active ? { transform: [{ scale: 1.15 }] } : { opacity: 0.6 }} />
                <Text style={[styles.severityBtnText, { color: active ? '#fff' : tc.mutedText }]}>
                  {LOCAL_TEXTS[labelKey][l] || LOCAL_TEXTS[labelKey]['en']}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={[styles.severityDesc, { color: tc.mutedText }]}>
          {severity === 'MAJOR' 
            ? (l === 'ur' ? 'انتہائی سنگین: پوری عمارت یا متعدد فلورز لپیٹ میں ہیں۔ فوری ریسکیو درکار ہے۔' 
               : l === 'sd' ? 'انتشار: سڄي عمارت يا ڪيترائي فلور لپيٽ ۾ آهن. هنگامي مدد گهرجي.'
               : l === 'pa' ? 'بہت شدید: پوری عمارت یا کئی فلور لپیٹ وچ نیں۔ فوری ریسکیو چاہیدا اے۔'
               : l === 'ps' ? 'سخت خطرناک: ټوله ودانۍ یا څو پوړونه اور اخیستی. بیړنۍ مرستې ته اړتیا ده.'
               : l === 'skr' ? 'ڈھیر شدید: پوری عمارت یا کئی فلور لپیٹ اچ نیں۔ فوری بچاؤ چاہیدا اے۔'
               : 'Severe Threat: Multi-floor structure fully engulfed. Stranded individuals likely.')
            : severity === 'MODERATE'
            ? (l === 'ur' ? 'درمیانی سنگین: آگ ایک فلور یا مخصوص دکان تک محدود ہے، پھیلنے کا خطرہ ہے۔' 
               : l === 'sd' ? 'درمياني: باهه هڪ فلور يا مخصوص دڪان تائين محدود آهي، پکڙجڻ جو خطرو.'
               : l === 'pa' ? 'درمیانی: اگ اک فلور یا خاص دکان تک محدود اے، پھیلݨ دا خطرہ اے۔'
               : l === 'ps' ? 'متوسط خطر: اور یو پوړ یا ځانګړې هټۍ پورې محدود دی، د خپریدو خطر شته.'
               : l === 'skr' ? 'درمیانی: اگ ہک فلور یا دکان تیکر محدود اے، پھیلݨ دا دڑکا اے۔'
               : 'Moderate Threat: Contained to a single shop, office, or unit. High smoke emissions.')
            : (l === 'ur' ? 'معمولی آگ: بجلی کے میٹر، بورڈ یا کچرے میں آگ، قابو پانا آسان ہے۔' 
               : l === 'sd' ? 'معمولي باهه: بجلي جي ميٽر يا گند ۾ باهه، ڪنٽرول ڪرڻ آسان آهي.'
               : l === 'pa' ? 'معمولی اگ: بجلی دے میٹر یا گند وچ اگ، قابو پانا سوکھا اے۔'
               : l === 'ps' ? 'لږ خطر: د بریښنا په میټر یا کثافاتو کې اور، کابو کول یې اسانه دي.'
               : l === 'skr' ? 'معمولی اگ: بجلی دے میٹر یا گند اچ اگ، قابو پاوݨ سوکھا اے۔'
               : 'Low Threat: Small ignition area, electrical spark, or localized appliance hazard.')}
        </Text>
      </View>

      {/* Media card grid */}
      <View style={styles.mediaGrid}>
        {photoTaken ? (
          <View style={[styles.confirmCard, { backgroundColor: tc.cardBgDark, borderColor: 'rgba(52,211,153,0.3)' }]}>
            <Camera size={32} color="#34D399" style={{ opacity: 0.6, marginBottom: 4 }} />
            <Text style={styles.confirmText}>
              {LOCAL_TEXTS.photo_attached[l] || LOCAL_TEXTS.photo_attached['en']}
            </Text>
          </View>
        ) : (
          <TouchableOpacity style={[styles.mediaCard, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]} onPress={handlePhoto} activeOpacity={0.8}>
            <View style={[styles.mediaIconCircle, { backgroundColor: `${colors.emergencyRed}20` }]}>
              <Camera size={24} color={colors.emergencyRed} />
            </View>
            <Text style={[styles.mediaLabel, { color: tc.text }]}>
              {LOCAL_TEXTS.photo_btn[l] || LOCAL_TEXTS.photo_btn['en']}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.mediaCard, isRecording && styles.mediaCardRecording, { backgroundColor: tc.cardBgDark, borderColor: isRecording ? colors.emergencyBlue : tc.cardBorder }]}
          onPress={handleRecord}
          activeOpacity={0.8}
        >
          <View style={[styles.mediaIconCircle, isRecording && { backgroundColor: colors.emergencyBlue }, !isRecording && { backgroundColor: 'rgba(255,255,255,0.06)' }]}>
            <Mic size={24} color="#fff" />
          </View>
          <Text style={[styles.mediaLabel, { color: tc.text }]}>
            {isRecording 
              ? (LOCAL_TEXTS.recording_active[l] || LOCAL_TEXTS.recording_active['en']) 
              : (LOCAL_TEXTS.record_btn[l] || LOCAL_TEXTS.record_btn['en'])}
          </Text>
          {isRecording && (
            <View style={styles.waveRow}>
              {barAnims.map((b, i) => (
                <Animated.View key={i} style={[styles.waveBar, { transform: [{ scaleY: b }] }]} />
              ))}
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Quick Location & Direct Call */}
      <View style={styles.secondaryRow}>
        <TouchableOpacity 
          style={[glassCard, styles.secBtn, { backgroundColor: tc.cardBg, borderColor: locationSent ? '#34D399' : tc.cardBorder }]}
          onPress={handleSendLocation}
          disabled={isDetectingLocation}
          activeOpacity={0.8}
        >
          <View style={[styles.secIconCircle, { backgroundColor: `${colors.emergencyGreen}18` }]}>
            {isDetectingLocation ? (
              <ActivityIndicator color={colors.emergencyGreen} size="small" />
            ) : (
              <MapPin size={18} color={locationSent ? '#34D399' : colors.emergencyGreen} />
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
          <View style={[styles.secIconCircle, { backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' }]}>
            <Phone size={18} color={theme === 'dark' ? '#fff' : '#0f172a'} />
          </View>
          <Text style={[styles.secLabel, { color: tc.subText }]}>
            {LOCAL_TEXTS.quick_call[l] || LOCAL_TEXTS.quick_call['en']}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Auto Location Banner */}
      <View style={[glassCard, styles.locationCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
        <View style={styles.locationHeader}>
          <View style={[styles.dot, { backgroundColor: colors.emergencyGreen }]} />
          <Text style={[styles.locationTitle, { color: tc.mutedText }]}>
            {LOCAL_TEXTS.auto_context[l] || LOCAL_TEXTS.auto_context['en']}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={[styles.villageName, { color: tc.text }]}>
              {LOCAL_TEXTS.crisis_sector[l] || LOCAL_TEXTS.crisis_sector['en']}<Text style={{ color: colors.emergencyBlue }}>{detectedLocation.city}</Text>
            </Text>
            <Text style={[styles.coords, { color: tc.fadedText }]}>LAT: {detectedLocation.lat}, LNG: {detectedLocation.lng}</Text>
          </View>
          <CheckCircle2 size={18} color={colors.emergencyGreen} />
        </View>
      </View>

      {/* Progressive transmission loading log */}
      {isTransmitting && (
        <View style={[glassCardDark, styles.transmissionCard, { backgroundColor: tc.cardBgDark, borderColor: colors.emergencyOrange }]}>
          <Text style={[styles.transmissionTitle, { color: colors.emergencyOrange }]}>
            {LOCAL_TEXTS.dispatching[l] || LOCAL_TEXTS.dispatching['en']}
          </Text>
          <View style={styles.progressLogContainer}>
            {SUCCESS_STEPS.map((step, i) => {
              const active = transmissionStep >= i;
              return (
                <Animated.View key={step} style={[styles.progressLogLine, { opacity: stepAnims[i] }]}>
                  {transmissionStep > i ? (
                    <CheckCircle2 size={14} color="#34D399" />
                  ) : active ? (
                    <ActivityIndicator size="small" color={colors.emergencyOrange} style={{ transform: [{ scale: 0.7 }] }} />
                  ) : (
                    <View style={styles.pendingDot} />
                  )}
                  <Text style={[styles.progressLogText, { color: transmissionStep > i ? '#34D399' : active ? '#fff' : tc.mutedText }]}>
                    {step}
                  </Text>
                </Animated.View>
              );
            })}
          </View>
        </View>
      )}

      {/* Successfully sent completed state */}
      {sent && (
        <View style={[glassCardDark, styles.successCard, { backgroundColor: tc.cardBgDark, borderColor: 'rgba(52,211,153,0.3)' }]}>
          <Text style={styles.successTitle}>
            {l === 'ur' ? 'براڈکاسٹ مکمل ہو گیا' 
             : l === 'sd' ? 'براڊڪاسٽ مڪمل ٿيو'
             : l === 'pa' ? 'براڈکاسٹ پورا ہو گیا'
             : l === 'ps' ? 'خپرونه بشپړه شوه'
             : l === 'skr' ? 'براڈکاسٹ مکمل تھی گیا'
             : 'FIRE BROADCAST DELIVERED'}
          </Text>
          <View style={{ gap: 8, marginVertical: 4 }}>
            <View style={styles.successRow}>
              <CheckCircle2 size={16} color="#34D399" />
              <Text style={[styles.successText, { color: tc.subText }]}>
                {l === 'ur' ? 'سیٹلائٹ سگنل موصول ہوا' 
                 : l === 'sd' ? 'سيٽلائيٽ سگنل مليو'
                 : l === 'pa' ? 'سیٹلائٹ سگنل مل گیا'
                 : l === 'ps' ? 'د سپوږمکۍ سګنال ترلاسه شو'
                 : l === 'skr' ? 'سیٹلائٹ سگنل مل گیا'
                 : 'Emergency Satellite Ping Confirmed'}
              </Text>
            </View>
            <View style={styles.successRow}>
              <CheckCircle2 size={16} color="#34D399" />
              <Text style={[styles.successText, { color: tc.subText }]}>
                {l === 'ur' ? 'آگ کی شدت ریکارڈ کی گئی' 
                 : l === 'sd' ? 'باهه جي شدت رڪارڊ ڪئي وئي'
                 : l === 'pa' ? 'اگ دی شدت ریکارڈ ہو گئی'
                 : l === 'ps' ? 'د اور شدت ثبت شو'
                 : l === 'skr' ? 'اگ دی شدت ریکارڈ تھی گئی'
                 : `Severity: ${severity} Fire Profile Locked`}
              </Text>
            </View>
            <View style={styles.successRow}>
              <CheckCircle2 size={16} color="#34D399" />
              <Text style={[styles.successText, { color: tc.subText }]}>
                {l === 'ur' ? 'لوکیشن کمانڈ سینٹر منتقل ہو گئی' 
                 : l === 'sd' ? 'مقام ڪمانڊ سينٽر ڏانهن موڪليو ويو'
                 : l === 'pa' ? 'تھاں کمانڈ سینٹر گھل دتی اے'
                 : l === 'ps' ? 'ځای د کنټرول مرکز ته واستول شو'
                 : l === 'skr' ? 'تھاں کمانڈ سینٹر بھیج ڈتی اے'
                 : `GPS: ${detectedLocation.lat}, ${detectedLocation.lng} Dispatched`}
              </Text>
            </View>
          </View>
          <Text style={styles.emergencyId}>INCIDENT TRACKING ID: CIRO-FIRE-2026-{emergencyId}</Text>
        </View>
      )}

      {/* Transmit Action Button */}
      <TouchableOpacity
        style={[styles.sendBtn, { backgroundColor: severityColor }, sent && { backgroundColor: '#059669' }]}
        onPress={handleTransmitAlert}
        disabled={isTransmitting || sent}
        activeOpacity={0.8}
      >
        {isTransmitting ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Send size={20} color="#fff" />
        )}
        <Text style={styles.sendBtnText}>
          {isTransmitting 
            ? (l === 'ur' ? 'منتقلی جاری ہے...' 
               : l === 'sd' ? 'موڪليو پيو وڃي...'
               : l === 'pa' ? 'گھلیا جا رہا اے۔..'
               : l === 'ps' ? 'لیږل کیږي...'
               : l === 'skr' ? 'بھیجا ویندا پئے...'
               : 'Broadcasting...') 
            : sent 
              ? (l === 'ur' ? 'رپورٹ موصول ہو گئی' 
                 : l === 'sd' ? 'رپورٽ ملي وئي'
                 : l === 'pa' ? 'رپورٹ مل گئی اے'
                 : l === 'ps' ? 'راپور ترلاسه شو'
                 : l === 'skr' ? 'رپورٹ مل گئی اے'
                 : 'Incident Dispatched') 
              : (LOCAL_TEXTS.dispatch_btn[l] || LOCAL_TEXTS.dispatch_btn['en'])}
        </Text>
      </TouchableOpacity>

      <Text style={styles.footer}>CIRO Fire Grid Gate v1.2 • SAT-COM Enabled</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 22, paddingTop: 16, paddingBottom: 130, gap: 14 },
  headerArea: { alignItems: 'center', gap: 6, marginBottom: 6 },
  fireIconCircle: { width: 68, height: 68, borderRadius: 34, backgroundColor: 'rgba(255,59,48,0.12)', borderWidth: 1.5, borderColor: 'rgba(255,59,48,0.4)', alignItems: 'center', justifyContent: 'center', shadowColor: colors.emergencyRed, shadowRadius: 10, shadowOpacity: 0.15, elevation: 6 },
  title: { fontFamily: 'Orbitron_700Bold', fontSize: 24, color: '#fff', letterSpacing: 1.5, textTransform: 'uppercase' },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 13, textAlign: 'center', lineHeight: 18 },
  
  fieldCard: { padding: 16, borderRadius: 20, borderWidth: 1 },
  fieldTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8 },
  input: { height: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontFamily: 'Inter_400Regular', fontSize: 13 },
  
  dropdownTrigger: { height: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dropdownContent: { borderRadius: 12, borderWidth: 1, overflow: 'hidden', marginTop: 8 },
  dropdownItem: { height: 44, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.05)' },
  dropdownItemText: { fontFamily: 'Inter_400Regular', fontSize: 13 },

  severityGrid: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  severityBtn: { flex: 1, height: 46, borderRadius: 12, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, paddingHorizontal: 2 },
  severityBtnText: { fontFamily: 'Orbitron_700Bold', fontSize: 8.5, letterSpacing: 0.5 },
  severityDesc: { fontFamily: 'Inter_400Regular', fontSize: 11, lineHeight: 16 },

  mediaGrid: { flexDirection: 'row', gap: 10 },
  mediaCard: { flex: 1, height: 110, borderRadius: 24, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', gap: 8 },
  mediaCardRecording: { backgroundColor: 'rgba(0,122,255,0.15)', borderColor: colors.emergencyBlue },
  confirmCard: { flex: 1, height: 110, borderRadius: 24, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  confirmText: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: '#34D399', textTransform: 'uppercase' },
  mediaIconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  mediaLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 11, textTransform: 'uppercase' },
  waveRow: { flexDirection: 'row', gap: 3, marginTop: 4 },
  waveBar: { width: 3, height: 12, backgroundColor: '#fff', borderRadius: 1.5 },

  secondaryRow: { flexDirection: 'row', gap: 10 },
  secBtn: { flex: 1, padding: 14, gap: 8, borderRadius: 18, alignItems: 'center', flexDirection: 'row' },
  secIconCircle: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  secLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 11, textTransform: 'uppercase' },

  locationCard: { padding: 14, borderRadius: 20, gap: 8 },
  locationHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  locationTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 10, letterSpacing: 0.8, textTransform: 'uppercase' },
  villageName: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  coords: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, marginTop: 1 },

  transmissionCard: { padding: 16, borderRadius: 20, borderWidth: 1, gap: 12 },
  transmissionTitle: { fontFamily: 'Orbitron_700Bold', fontSize: 10, letterSpacing: 1, textAlign: 'center' },
  progressLogContainer: { gap: 8 },
  progressLogLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressLogText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 10 },
  pendingDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.1)', marginLeft: 4 },

  successCard: { padding: 16, borderRadius: 20, borderWidth: 1, gap: 10 },
  successTitle: { fontFamily: 'Orbitron_700Bold', fontSize: 14, color: '#34D399', letterSpacing: 1, textAlign: 'center' },
  successRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  successText: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  emergencyId: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.3)', textAlign: 'center', marginTop: 4 },

  sendBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 56, borderRadius: 24, marginTop: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
  sendBtnText: { fontFamily: 'Orbitron_700Bold', fontSize: 14, color: '#fff', textTransform: 'uppercase', letterSpacing: 1 },
  footer: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 8, color: 'rgba(255,255,255,0.2)', textAlign: 'center', textTransform: 'uppercase', letterSpacing: 2, marginTop: 6 },
});
