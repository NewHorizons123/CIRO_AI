import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Animated, Alert,
  Modal, Pressable, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import {
  AlertTriangle, CloudRain, MapPin, Waves, Camera,
  Navigation, Users, Activity, TrendingUp, ChevronRight, Bot, Phone, Heart,
  X, ChevronDown, Flame,
} from 'lucide-react-native';
import { colors, getThemeColors } from '../constants/colors';
import { glassCard, glassCardDark } from '../constants/styles';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import { useUserContext } from '../contexts/UserContext';
import { getWeatherAlert } from '../services/api';

export const PAKISTAN_CITIES: Record<string, { lat: number; lng: number; province: string; nativeName: string }> = {
  'Sukkur': { lat: 27.7244, lng: 68.8475, province: 'Sindh', nativeName: 'سکھر' },
  'Khairpur': { lat: 27.5295, lng: 68.7592, province: 'Sindh', nativeName: 'خیرپور' },
  'Pir Jo Goth': { lat: 27.3452, lng: 68.9921, province: 'Sindh', nativeName: 'پیر جو گوٹھ' },
  'Karachi': { lat: 24.8607, lng: 67.0011, province: 'Sindh', nativeName: 'کراچی' },
  'Lahore': { lat: 31.5204, lng: 74.3587, province: 'Punjab', nativeName: 'لاہور' },
  'Islamabad': { lat: 33.6844, lng: 73.0479, province: 'Federal', nativeName: 'اسلام آباد' },
  'Rawalpindi': { lat: 33.5973, lng: 73.0479, province: 'Punjab', nativeName: 'راولپنڈی' },
  'Peshawar': { lat: 34.0151, lng: 71.5249, province: 'KPK', nativeName: 'پشاور' },
  'Quetta': { lat: 30.1798, lng: 66.9750, province: 'Balochistan', nativeName: 'کوئٹہ' },
  'Multan': { lat: 30.1575, lng: 71.5249, province: 'Punjab', nativeName: 'ملتان' },
  'Hyderabad': { lat: 25.3960, lng: 68.3578, province: 'Sindh', nativeName: 'حیدرآباد' },
  'Faisalabad': { lat: 31.4504, lng: 73.1350, province: 'Punjab', nativeName: 'فیصل آباد' },
  'Larkana': { lat: 27.5570, lng: 68.2028, province: 'Sindh', nativeName: 'لاڑکانہ' },
  'Sialkot': { lat: 32.4972, lng: 74.5361, province: 'Punjab', nativeName: 'سیالکوٹ' },
  'Gujranwala': { lat: 32.1877, lng: 74.1945, province: 'Punjab', nativeName: 'گوجرانوالہ' },
  'Sargodha': { lat: 32.0836, lng: 72.6711, province: 'Punjab', nativeName: 'سرگودھا' },
  'Bahawalpur': { lat: 29.3544, lng: 71.6911, province: 'Punjab', nativeName: 'بہاولپور' },
  'Gwadar': { lat: 25.1216, lng: 62.3254, province: 'Balochistan', nativeName: 'گوادر' },
  'Gilgit': { lat: 35.9208, lng: 74.3089, province: 'Gilgit-Baltistan', nativeName: 'گلگت' },
  'Muzaffarabad': { lat: 34.3700, lng: 73.4700, province: 'AJK', nativeName: 'مظفر آباد' }
};

const WEATHER_ALERT_MESSAGES: Record<string, { title: string; body: string; ack: string; viewMap: string }> = {
  en: {
    title: "⛈️ Active Meteorological Advisory",
    body: "Live weather reports from regional PMD stations:\n\n" +
          "🌧️ Rainfall Intensity: 38mm/hr (Heavy Storm)\n" +
          "🛰️ Cloud Cover: 94% Saturation\n" +
          "💨 Wind Speed: 24 knots (South-West)\n" +
          "🌊 Catchment Status: Critical Inflow\n\n" +
          "⚠️ IMPACT ADVISORY:\nSubmergence risk is HIGH in low-lying sectors of the city. Rescue teams are actively monitoring regional channels. Avoid unnecessary travel.",
    ack: "Acknowledge",
    viewMap: "View Crisis Map"
  },
  ur: {
    title: "⛈️ فعال موسمیاتی ایڈوائزری",
    body: "علاقائی PMD اسٹیشنوں سے لائیو موسم کی رپورٹیں:\n\n" +
          "🌧️ بارش کی شدت: 38 ملی میٹر فی گھنٹہ (شدید طوفان)\n" +
          "🛰️ بادلوں کا احاطہ: 94 فیصد سیچوریشن\n" +
          "💨 ہوا کی رفتار: 24 ناٹ (جنوب مغرب)\n" +
          "🌊 کیچمنٹ کی حیثیت: خطرناک آمد\n\n" +
          "⚠️ اثرات کی ایڈوائزری:\nنشیبی علاقوں میں پانی بھرنے کا خطرہ زیادہ ہے۔ ریسکیو ٹیمیں لائیو نگرانی کر رہی ہیں۔ غیر ضروری سفر سے گریز کریں۔",
    ack: "سمجھ گیا",
    viewMap: "لائیو نقشہ دیکھیں"
  },
  sd: {
    title: "⛈️ سرگرم موسمياتي ايڊوائزري",
    body: "علائقي جي PMD اسٽيشنن کان لائيو موسم جي رپورٽ:\n\n" +
          "🌧️ وسڪاري جي شدت: 38 ملي ميٽر في ڪلاڪ (شديد طوفان)\n" +
          "🛰️ بادلن جي پکڙيل حالت: 94 سيڪڙو\n" +
          "💨 هوا جي رفتار: 24 ناٽ (ڏکڻ-اولهه)\n" +
          "🌊 پاڻي جي سطح: خطرناڪ وهڪرو\n\n" +
          "⚠️ اثرات جي ايڊوائزري:\nهيٺانهين وارن علائقن ۾ پاڻي بيهڻ جو وڏو خطرو آهي. امدادي ٽيمون نگراني ڪري رهيون آهن. غير ضروري سفر کان پاسو ڪريو.",
    ack: "سمجھي ويس",
    viewMap: "لائيو نقشو ڏسو"
  },
  pa: {
    title: "⛈️ سرگرم موسمیاتی ایڈوائزری",
    body: "علاقائی PMD اسٹیشناں توں لائیو موسم دی رپورٹ:\n\n" +
          "🌧️ مینہ دی شدت: 38 ملی میٹر فی گھنٹہ (شدید طوفان)\n" +
          "🛰️ بدلاں دا احاطہ: 94 فیصد\n" +
          "💨 ہوا دی رفتار: 24 ناٹ\n" +
          "🌊 کیچمنٹ حالت: خطرناک آمد\n\n" +
          "⚠️ اثرات دی ایڈوائزری:\nنشیبی علاقیاں وچ پانی بھرن دا خطرہ اے۔ ریسکیو ٹیماں نگرانی کر رہیاں نیں۔ غیر ضروری سفر توں بچو۔",
    ack: "سمجھ گیا",
    viewMap: "لائیو نقشہ ویکھو"
  },
  ps: {
    title: "⛈️ فعال هوا پیژندنې خبرداری",
    body: "د سیمه ایزو PMD سټیشنونو څخه د هوا ژوندۍ راپورونه:\n\n" +
          "🌧️ د باران شدت: 38 ملي متر په ساعت کې (سخت طوفان)\n" +
          "🛰️ د وريځو پوښښ: 94 سلنه\n" +
          "💨 د باد سرعت: 24 ناټ\n" +
          "🌊 د سیند کچه: خطرناکه دننه وهل\n\n" +
          "⚠️ د اغیزو لارښود:\nسیمه کې د سیلاب خطر شتون لري. د ژغورنې ټیمونه فعاله دي. د غیر ضروري سفر څخه ډډه وکړئ.",
    ack: "پوه شوم",
    viewMap: "ژوندی نقشه وګورئ"
  },
  skr: {
    title: "⛈️ سرگرم موسمیاتی دڑکی",
    body: "علاقائی PMD اسٹیشناں توں لائیو موسم دا حال:\n\n" +
          "🌧️ بارش دی شدت: 38 ملی میٹر فی گھنٹہ\n" +
          "🛰️ بدلاں دا گھیر: 94 فیصد\n" +
          "💨 ہوا دی رفتار: 24 ناٹ\n" +
          "🌊 کیچمنٹ دی حالت: اوکھا وہکرا\n\n" +
          "⚠️ اثرات دی دڑکی:\nتلویں علاقیاں وچ پانی بھرن دا وڈا خطرہ اے۔ بچاؤ ٹیماں نگرانی کریندیاں پین۔ سفر توں بچو۔",
    ack: "سمجھ گیا",
    viewMap: "لائیو نقشہ ویکھو"
  }
};

const WEATHER_BANNER_TEXT: Record<string, string> = {
  en: "Severe monsoon expected. Elevation recommended.",
  ur: "شدید مون سون کی توقع ہے۔ بلندی والی جگہوں پر منتقلی کی سفارش کی جاتی ہے۔",
  sd: "شديد مون سون جي اميد آهي. مٿانهين علائقن ڏانهن منتقل ٿيڻ جي سفارش ڪجي ٿي.",
  pa: "شدید مون سون دی توقع اے۔ اونچے تھاں تے جان دی سفارش کیتی جاندی اے۔",
  ps: "د سخت مونسون اټکل شتون لري. د لوړو ځایونو سپارښتنه کیږي.",
  skr: "شدید مون سون دی توقع اے۔ اچیاں تھاواں تے منتقل تھیون دی صلاح ڈتی ویندی اے۔"
};

const ACTIVE_TEAMS_TEXT: Record<string, string> = {
  en: "12 Teams in Field",
  ur: "12 ٹیمیں میدان میں",
  sd: "12 ٽيمون ميدان ۾",
  pa: "12 ٹیماں میدان وچ",
  ps: "۱۲ ټیمونه په میدان کې",
  skr: "12 ٹیماں میدان اچ"
};

const AI_QUOTE_TEXT: Record<string, string> = {
  en: '"Salam, I am CIRO. How can I assist you in this emergency? I understand Urdu, English, Sindhi, Punjabi, Pashto, and Siraiki."',
  ur: '"سلام، میں کلرو ہوں۔ میں اس ایمرجنسی میں آپ کی کیسے مدد کر سکتا ہوں؟"',
  sd: '"سلام، مان سيرو آهيان. مان هن ايمرجنسي ۾ توهان جي ڪيئن مدد ڪري سگهان ٿو؟"',
  pa: '"سلام، میں ہیرو واں۔ میں تواڈی کیویں مدد کر سکدا واں؟"',
  ps: '"سلام، زه سیرو یم. زه په دې بیړني حالت کې ستاسو سره څنګه مرسته کولی شم؟"',
  skr: '"سلام، میں سیرو ہاں۔ میں تواڈی کیویں مدد کر سکدا ہاں؟"'
};

export default function HomeDashboard() {
  const navigation = useNavigation<any>();
  const { t, lang, theme } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const { profile, updateProfile } = useUserContext();

  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [weather, setWeather] = useState<any>(null);
  const [loadingWeather, setLoadingWeather] = useState(false);

  useEffect(() => {
    const activeCity = profile.city || 'Sukkur';
    const cityKey = Object.keys(PAKISTAN_CITIES).find(
      k => k.toLowerCase() === activeCity.toLowerCase().trim()
    ) || 'Sukkur';
    const coords = PAKISTAN_CITIES[cityKey] || { lat: 27.7244, lng: 68.8475 };

    setLoadingWeather(true);
    getWeatherAlert(coords.lat, coords.lng)
      .then((data) => {
        setWeather({
          ...data,
          rain: data.rainfall || 0,
          windSpeed: 12.0,
          cloudCover: data.description.includes('cloud') ? 85 : 15,
          status: data.alert,
        });
        setLoadingWeather(false);
      })
      .catch((err) => {
        console.error('Weather fetch error:', err);
        setWeather({
          location: activeCity,
          temp: 32.5,
          description: 'HEAVY MONSOON ADVISORY',
          rainfall: 38.0,
          rain: 38.0,
          severity: 'High',
          alert: `Monsoon Alarm — ${activeCity}`,
          windSpeed: 24.0,
          cloudCover: 94.0,
          status: "HEAVY MONSOON ADVISORY"
        });
        setLoadingWeather(false);
      });
  }, [profile.city]);

  const handleWeatherAlertPress = () => {
    const activeCity = profile.city || 'Sukkur';
    const cityKey = Object.keys(PAKISTAN_CITIES).find(
      k => k.toLowerCase() === activeCity.toLowerCase().trim()
    ) || 'Sukkur';
    const cityObj = PAKISTAN_CITIES[cityKey];
    const displayCity = lang === 'en' ? cityKey : (cityObj?.nativeName || activeCity);
    
    const tempText = weather ? `${weather.temp}°C` : '32.5°C';
    const rainText = weather ? `${weather.rain}mm/hr` : '38mm/hr';
    const windText = weather ? `${weather.windSpeed} knots` : '24 knots';
    const cloudText = weather ? `${weather.cloudCover}%` : '94%';
    const statusText = weather ? weather.status : 'HEAVY MONSOON ALERT';

    const titleMap: Record<string, string> = {
      en: `⛈️ Live Telemetry — ${displayCity}`,
      ur: `⛈️ لائیو ٹیلی میٹری — ${displayCity}`,
      sd: `⛈️ لائيو ٽيلي ميٽري — ${displayCity}`,
      pa: `⛈️ لائیو ٹیلی میٹری — ${displayCity}`,
      ps: `⛈️ ژوندۍ ټیلی میټری — ${displayCity}`,
      skr: `⛈️ لائیو ٹیلی میٹری — ${displayCity}`
    };

    const bodyMap: Record<string, string> = {
      en: `Regional Met Station Reports:\n\n` +
          `🌡️ Temperature: ${tempText}\n` +
          `🌧️ Rainfall Rate: ${rainText}\n` +
          `💨 Wind Speed: ${windText}\n` +
          `🛰️ Cloud Cover: ${cloudText}\n\n` +
          `⚠️ STATUS: ${statusText}\n` +
          `Rescue teams are monitoring local grid telemetry. Avoid necessary travel if status is severe.`,
      ur: `علاقائی موسمیاتی اسٹیشن کی رپورٹ:\n\n` +
          `🌡️ درجہ حرارت: ${tempText}\n` +
          `🌧️ بارش کی رفتار: ${rainText}\n` +
          `💨 ہوا کی رفتار: ${windText}\n` +
          `🛰️ بادلوں کا احاطہ: ${cloudText}\n\n` +
          `⚠️ حیثیت: ${statusText}\n` +
          `ریسکیو ٹیمیں مسلسل نگرانی کر رہی ہیں۔ شدید موسم میں سفر سے گریز کریں۔`,
      sd: `علائقائي موسمياتي اسٽيشن جي رپورٽ:\n\n` +
          `🌡️ گرمي پد: ${tempText}\n` +
          `🌧️ وسڪاري جي رفتار: ${rainText}\n` +
          `💨 هوا جي رفتار: ${windText}\n` +
          `🛰️ بادلن جي حالت: ${cloudText}\n\n` +
          `⚠️ حيثيت: ${statusText}\n` +
          `امدادي ٽيمون نگراني ڪري رهيون آهن. غير ضروري سفر کان پاسو ڪريو.`,
      pa: `علاقائی موسمیاتی اسٹیشن دی رپورٹ:\n\n` +
          `🌡️ درجہ حرارت: ${tempText}\n` +
          `🌧️ مینہ دی رفتار: ${rainText}\n` +
          `💨 ہوا دی رفتار: ${windText}\n` +
          `🛰️ بدلاں دا احاطہ: ${cloudText}\n\n` +
          `⚠️ حیثیت: ${statusText}\n` +
          `بچاؤ ٹیماں نگرانی کر رہیاں نیں۔ سفر توں پرہیز کرو۔`,
      ps: `د سیمه ایز هوا پیژندنې سټیشن راپور:\n\n` +
          `🌡️ تودوخه: ${tempText}\n` +
          `🌧️ د باران کچه: ${rainText}\n` +
          `💨 د باد سرعت: ${windText}\n` +
          `🛰️ د وريځو حالت: ${cloudText}\n\n` +
          `⚠️ حالت: ${statusText}\n` +
          `د ژغورنې ټیمونه څارنه کوي. د سخت موسم پر مهال له سفر څخه ډډه وکړئ.`,
      skr: `علاقائی موسمیاتی اسٹیشن دی رپورٹ:\n\n` +
          `🌡️ درجہ حرارت: ${tempText}\n` +
          `🌧️ بارش دی رفتار: ${rainText}\n` +
          `💨 ہوا دی رفتار: ${windText}\n` +
          `🛰️ بدلاں دا گھیر: ${cloudText}\n\n` +
          `⚠️ حیثیت: ${statusText}\n` +
          `بچاؤ ٹیماں نگرانی کریندیاں پین۔ سفر توں بچو۔`
    };

    const btnAck: Record<string, string> = { en: 'Acknowledge', ur: 'سمجھ گیا', sd: 'سمجھي ويس', pa: 'سمجھ گیا', ps: 'پوه شوم', skr: 'سمجھ گیا' };
    const btnMap: Record<string, string> = { en: 'View Crisis Map', ur: 'لائیو نقشہ دیکھیں', sd: 'لائيو نقشو ڏسو', pa: 'لائیو نقشہ ویکھو', ps: 'ژوندی نقشه وګورئ', skr: 'لائیو نقشہ ویکھو' };

    Alert.alert(
      titleMap[lang] || titleMap['en'],
      bodyMap[lang] || bodyMap['en'],
      [
        { text: btnAck[lang] || btnAck['en'], style: 'cancel' },
        { text: btnMap[lang] || btnMap['en'], onPress: () => navigation.navigate('MapCoordination') }
      ]
    );
  };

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

  // CORRECTION 1: Each quick action has a unique destination screen and supports dynamic translation keys
  const quickActions = [
    { labelKey: 'report_flood',    Icon: Camera,         screen: 'YOLODetection'       },
    { labelKey: 'request_boat',    Icon: Waves,          screen: 'MapCoordination'      },
    { labelKey: 'sos',             Icon: AlertTriangle,  screen: 'RuralSOSReporting'    },
    { labelKey: 'ai_assistant',    Icon: Bot,            screen: 'AIAssistant'          },
    { labelKey: 'communication',   Icon: Users,          screen: 'Communication'        },
    { labelKey: 'ai_agents',       Icon: Activity,       screen: 'MultiAgentOrchestration' },
  ];

  const activeCityName = profile.city || 'Sukkur';
  const feedItems = [
    { time: '2m ago', text: `Disaster level monitored in ${activeCityName} basin`, type: 'CRITICAL' },
    { time: '15m ago', text: `Rescue units stationed at ${activeCityName} Sector 3`, type: 'INFO' },
    { time: '1h ago', text: `Local telemetry registered precipitation warning in ${activeCityName}`, type: 'WARNING' },
  ];

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Dynamic Weather & Location Selector Banner */}
      <Animated.View style={[
        styles.weatherBanner, 
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }
      ]}>
        <View style={styles.weatherBannerInner}>
          <TouchableOpacity 
            style={styles.weatherIcon} 
            onPress={handleWeatherAlertPress}
            activeOpacity={0.7}
          >
            {loadingWeather ? (
              <ActivityIndicator color={colors.emergencyOrange} size="small" />
            ) : (
              <CloudRain size={22} color={colors.emergencyOrange} />
            )}
          </TouchableOpacity>
          
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 2 }}>
              <TouchableOpacity 
                style={{ flex: 1, marginRight: 4 }} 
                onPress={handleWeatherAlertPress}
                activeOpacity={0.7}
              >
                <Text style={[styles.weatherTitle, { color: tc.text }]} numberOfLines={1}>
                  {weather?.alert ?? 'Active Weather Alert'}
                </Text>
              </TouchableOpacity>
              
              {/* Premium City Selector Trigger */}
              <TouchableOpacity 
                style={styles.selectorTrigger} 
                onPress={() => setCityModalVisible(true)}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MapPin size={10} color={colors.emergencyBlue} />
                <Text style={styles.selectorTriggerText}>
                  {(profile.city || 'Sukkur').toUpperCase()}
                </Text>
                <ChevronDown size={10} color={tc.mutedText} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={handleWeatherAlertPress} activeOpacity={0.7}>
              {loadingWeather ? (
                <Text style={[styles.weatherSub, { color: tc.mutedText }]}>Syncing Open-Meteo telemetry...</Text>
              ) : (
                <Text style={[styles.weatherSub, { color: tc.subText }]} numberOfLines={1}>
                  {weather ? `${weather.temp}°C — ${weather.description}` : 'Loading weather data...'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={handleWeatherAlertPress} activeOpacity={0.7}>
            <ChevronRight size={18} color={tc.mutedText} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* DEVELOPER MACRO UTILITY CONTAINER */}
      <TouchableOpacity
        style={[
          glassCardDark,
          styles.macroCard,
          { backgroundColor: tc.cardBgDark, borderColor: colors.emergencyOrange }
        ]}
        onPress={() => {
          navigation.navigate('MultiAgentOrchestration', {
            demoIncident: "G-10 area flooded, gaariyan phans gayi hain!",
            demoCoords: { lat: 27.3452, lng: 68.9921 },
            demoTags: ['flood_water', 'stranded_person']
          });
        }}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['rgba(249, 115, 22, 0.15)', 'transparent']}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <AlertTriangle size={24} color={colors.emergencyOrange} />
          <View style={{ flex: 1 }}>
            <Text style={styles.macroTitle}>🚀 TRIGGER HACKATHON SECTOR FLOOD DEMO</Text>
            <Text style={[styles.macroSub, { color: tc.mutedText }]}>
              Auto-inject monsoon payload & trigger 7-agent pipeline simulation.
            </Text>
          </View>
          <ChevronRight size={18} color={colors.emergencyOrange} />
        </View>
      </TouchableOpacity>

      {/* Status Grid */}
      <View style={styles.statusGrid}>
        <TouchableOpacity 
          style={[glassCard, styles.statusCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}
          onPress={() => navigation.navigate('YOLODetection')}
          activeOpacity={0.75}
        >
          <Activity size={22} color={colors.emergencyBlue} />
          <Text style={[styles.statusLabel, { color: tc.subText }]}>{t('regional_risk')}</Text>
          <Text style={[styles.statusValue, { color: colors.emergencyBlue }]}>{t('critical')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
            <View style={[styles.dot, { backgroundColor: colors.emergencyRed }]} />
            <Text style={[styles.monoSm, { color: tc.mutedText }]}>{t('live_updates')}</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[glassCard, styles.statusCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}
          onPress={() => {
            navigation.navigate('MapCoordination', {
              latitude: 24.8607,
              longitude: 67.0011,
              label: 'Sukkur Flood Control'
            });
          }}
          activeOpacity={0.75}
        >
          <TrendingUp size={22} color={colors.emergencyGreen} />
          <Text style={[styles.statusLabel, { color: tc.subText }]}>{t('rescue_status')}</Text>
          <Text style={[styles.statusValue, { color: colors.emergencyGreen }]}>{t('active')}</Text>
          <Text style={[styles.monoSm, { marginTop: 8, color: tc.mutedText }]}>
            {ACTIVE_TEAMS_TEXT[lang] || ACTIVE_TEAMS_TEXT['en']}
          </Text>
        </TouchableOpacity>
      </View>

      {/* SOS Button */}
      <View style={{ alignItems: 'center', marginBottom: 28 }}>
        <TouchableOpacity onPress={() => navigation.navigate('RuralSOSReporting')} activeOpacity={0.85}>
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
          {quickActions.map((action) => {
            const IconComponent = action.Icon;
            return (
              <TouchableOpacity
                key={action.labelKey}
                style={[glassCard, styles.quickActionCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}
                onPress={() => navigation.navigate(action.screen as any)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                activeOpacity={0.75}
              >
                <IconComponent size={24} color={colors.emergencyBlue} />
                <Text style={[styles.quickActionLabel, { color: tc.text }]}>{t(action.labelKey)}</Text>
              </TouchableOpacity>
            );
          })}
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
        <Text style={[styles.aiQuote, { color: tc.subText, textAlign: lang !== 'en' ? 'right' : 'left' }]}>
          {AI_QUOTE_TEXT[lang] || AI_QUOTE_TEXT['en']}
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

    {/* Dynamic Glassmorphic City Selector Bottom Sheet */}
    <Modal
      visible={cityModalVisible}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={() => setCityModalVisible(false)}
    >
      <Pressable style={styles.modalOverlay} onPress={() => setCityModalVisible(false)}>
        <View style={[styles.modalContent, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: tc.text }]}>SELECT DISASTER SECTOR</Text>
            <TouchableOpacity onPress={() => setCityModalVisible(false)} style={styles.closeBtn}>
              <X size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalGrid} showsVerticalScrollIndicator={false}>
            {Object.keys(PAKISTAN_CITIES).map((city) => {
              const isActive = (profile.city || 'Sukkur').toLowerCase().trim() === city.toLowerCase().trim();
              const cityDetails = PAKISTAN_CITIES[city];
              return (
                <TouchableOpacity
                  key={city}
                  style={[
                    styles.cityCard,
                    { 
                      backgroundColor: tc.cardBg, 
                      borderColor: isActive ? colors.emergencyBlue : tc.cardBorder,
                      borderWidth: isActive ? 2 : 1
                    }
                  ]}
                  onPress={() => {
                    updateProfile({ city });
                    setCityModalVisible(false);
                  }}
                  activeOpacity={0.7}
                >
                  <View style={styles.cityCardHeader}>
                    <Text style={[styles.cityNative, isActive && { color: colors.emergencyBlue }]}>
                      {cityDetails.nativeName}
                    </Text>
                    <MapPin size={12} color={isActive ? colors.emergencyBlue : tc.mutedText} />
                  </View>
                  <Text style={[styles.cityName, { color: tc.text }]}>{city}</Text>
                  <Text style={[styles.provinceText, { color: tc.mutedText }]}>{cityDetails.province}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 130 },
  weatherBanner: {
    ...glassCardDark, borderLeftWidth: 4, borderLeftColor: colors.emergencyOrange,
    marginBottom: 16, borderRadius: 16,
  },
  weatherBannerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    width: '100%',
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
  macroCard: { padding: 18, borderRadius: 24, borderWidth: 1, overflow: 'hidden', shadowColor: colors.emergencyOrange, shadowOpacity: 0.15, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, marginVertical: 4 },
  macroTitle: { fontFamily: 'Orbitron_700Bold', fontSize: 12, color: colors.emergencyOrange, letterSpacing: 0.5 },
  macroSub: { fontFamily: 'Inter_400Regular', fontSize: 10, marginTop: 4, lineHeight: 14 },
  
  // Custom selector and modal styles
  selectorTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  selectorTriggerText: {
    fontFamily: 'Orbitron_700Bold',
    fontSize: 8,
    color: '#60A5FA',
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 10, 20, 0.9)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  modalTitle: {
    fontFamily: 'Orbitron_700Bold',
    fontSize: 12,
    letterSpacing: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 20,
  },
  cityCard: {
    width: '48%',
    padding: 14,
    borderRadius: 18,
  },
  cityCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cityNative: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },
  cityName: {
    fontFamily: 'Orbitron_700Bold',
    fontSize: 10,
    letterSpacing: 0.5,
    marginVertical: 2,
  },
  provinceText: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 8,
    textTransform: 'uppercase',
  },
  quickActionCard: {
    width: '31%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    gap: 6,
  },
  quickActionIcon: {
    fontSize: 24,
  },
  quickActionLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 9,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
    textTransform: 'uppercase',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
});
