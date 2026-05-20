import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { I18nManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Theme = 'dark' | 'light';
type Language = 'en' | 'ur' | 'sd' | 'pa' | 'ps' | 'skr';

interface ThemeLanguageContextType {
  theme: Theme;
  toggleTheme: () => void;
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: string) => string;
}

const ThemeLanguageContext = createContext<ThemeLanguageContextType | undefined>(undefined);

// All translation keys preserved and expanded for 6 languages
const translations: Record<Language, Record<string, string>> = {
  en: {
    dashboard: 'Dashboard',
    sos: 'SOS',
    ai_assistant: 'AI Assistant',
    crisis_analysis: 'Crisis Analysis',
    rural_sos: 'Rural SOS',
    live_detection: 'Live Detection',
    rescue_map: 'Rescue Map',
    ai_agents: 'AI Agents',
    communication: 'Communication',
    system_menu: 'SYSTEM MENU',
    one_tap_rescue: 'One Tap Rescue',
    active_weather_alert: 'Active Weather Alert',
    regional_risk: 'Regional Risk',
    rescue_status: 'Rescue Status',
    report_flood: 'Report Flood',
    share_location: 'Share Location',
    request_boat: 'Request Boat',
    notify_family: 'Notify Family',
    emergency_guide: 'Emergency Guide',
    critical: 'CRITICAL',
    active: 'ACTIVE',
    operational: 'OPERATIONAL',
    live_updates: 'LIVE UPDATES',
    ai_initial_message: 'Salam, I am CIRO. I am here to help you during this flood emergency. Are you in a safe place?',
    chat_placeholder: 'Emergency message...',
    fm_radio: 'FM Radio',
    active_station: 'Active Station',
    static_noise: 'Static Noise',
    emergency_broadcast: 'Emergency Broadcast',
    critical_override: 'EMERGENCY OVERRIDE ACTIVE',
    fire_sos: 'Fire SOS',
    report_fire: 'Report Fire',
  },
  ur: {
    dashboard: 'ڈیش بورڈ',
    sos: 'ایس او ایس',
    ai_assistant: 'اے آئی اسسٹنٹ',
    crisis_analysis: 'بحران کا تجزیہ',
    rural_sos: 'دیہی مدد',
    live_detection: 'براہ راست سراغ لگانا',
    rescue_map: 'امدادی نقشہ',
    ai_agents: 'اے آئی ایجنٹس',
    communication: 'مواصلات',
    system_menu: 'سستم مینو',
    one_tap_rescue: 'ایک وقت میں امداد',
    active_weather_alert: 'موسم کی وارننگ',
    regional_risk: 'علاقائی خطرہ',
    rescue_status: 'امدادی صورتحال',
    report_flood: 'سیلاب کی اطلاع دیں',
    share_location: 'مقام شیئر کریں',
    request_boat: 'کشتی کی درخواست کریں',
    notify_family: 'خاندان کو مطلع کریں',
    emergency_guide: 'ہنگامی گائیڈ',
    critical: 'انتہائی نازک',
    active: 'فعال',
    operational: 'فعال ہے',
    live_updates: 'تازہ ترین خبریں',
    ai_initial_message: 'سلام، میں کلرو ہوں۔ میں یہاں سیلاب کی ہنگامی صورتحال میں آپ کی مدد کے لیے موجود ہوں۔ کیا آپ کسی محفوظ جگہ پر ہیں؟',
    chat_placeholder: 'پیغام لکھیں...',
    fm_radio: 'ایف ایم ریڈیو',
    active_station: 'فعال اسٹیشن',
    static_noise: 'اسٹیٹک شور',
    emergency_broadcast: 'ہنگامی نشریات',
    critical_override: 'ہنگامی اوور رائیڈ فعال ہے',
    fire_sos: 'فائر ایس او ایس',
    report_fire: 'آگ کی رپورٹ دیں',
  },
  sd: {
    dashboard: 'ڊيش بورڊ',
    sos: 'ايس او ايس',
    ai_assistant: 'اي آءِ مددگار',
    crisis_analysis: 'بحران جو تجزيو',
    rural_sos: 'ٻهراڙي مدد',
    live_detection: 'لائيو سڃاڻپ',
    rescue_map: 'امدادي نقشو',
    ai_agents: 'اي آءِ ايجنٽ',
    communication: 'رابطو',
    system_menu: 'سسٽم مينيو',
    one_tap_rescue: 'هڪ ٽيپ امداد',
    active_weather_alert: 'موسم جي وارننگ',
    regional_risk: 'علاقائي خطرو',
    rescue_status: 'امدادي صورتحال',
    report_flood: 'ٻوڏ جي خبر ڏيو',
    share_location: 'مقام شيئر ڪريو',
    request_boat: 'ٻيڙي جي درخواست ڪريو',
    notify_family: 'خاندان کي آگاهه ڪريو',
    emergency_guide: 'هنگامي گائيڊ',
    critical: 'انتشار',
    active: 'فعال',
    operational: 'ڪم ڪري رهيو آهي',
    live_updates: 'تازو خبرون',
    ai_initial_message: 'سلام، مان سيرو آهيان. مان هتي ٻوڏ جي هنگامي صورتحال ۾ توهان جي مدد لاء آهيان. ڇا توهان محفوظ جڳهه تي آهيو؟',
    chat_placeholder: 'پيغام لکو...',
    fm_radio: 'ايف ايم ريڊيو',
    active_station: 'فعال اسٽيشن',
    static_noise: 'اسٽيٹڪ شور',
    emergency_broadcast: 'هنگامي نشريات',
    critical_override: 'هنگامي اوور رائيد فعال آهي',
    fire_sos: 'فائر ايس او ايس',
    report_fire: 'باه جي رپورٽ ڏيو',
  },
  pa: {
    dashboard: 'ڈیش بورڈ',
    sos: 'ایس او ایس',
    ai_assistant: 'اے آئی مددگار',
    crisis_analysis: 'بحران دا تجزیہ',
    rural_sos: 'پینڈو مدد',
    live_detection: 'لائیو لبھنا',
    rescue_map: 'امدادی نقشہ',
    ai_agents: 'اے آئی ایجنٹ',
    communication: 'رابطہ',
    system_menu: 'سسٹم مینو',
    one_tap_rescue: 'اک ٹیپ امداد',
    active_weather_alert: 'موسم دی وارننگ',
    regional_risk: 'علاقائی خطرہ',
    rescue_status: 'امدادی حالت',
    report_flood: 'ہڑھ دی اطلاع دیو',
    share_location: 'تھاں شیئر کرو',
    request_boat: 'بیڑی دی درخواست کرو',
    notify_family: 'ٹبر نوں دسو',
    emergency_guide: 'ہنگامی گائیڈ',
    critical: 'بہت نازک',
    active: 'فعال',
    operational: 'چالو ہے',
    live_updates: 'تازہ خبراں',
    ai_initial_message: 'سلام، میں ہیرو واں۔ میں ایتھے ہڑھ دی ہنگامی حالت وچ تواڈی مدد لئی واں۔ کی تسیں محفوظ تھاں تے او؟',
    chat_placeholder: 'سنیہا لکھو...',
    fm_radio: 'ایف ایم ریڈیو',
    active_station: 'فعال اسٹیشن',
    static_noise: 'اسٹیٹک شور',
    emergency_broadcast: 'ہنگامی خبراں',
    critical_override: 'ہنگامی اوور رائیڈ چالو ہے',
    fire_sos: 'فائر ایس او ایس',
    report_fire: 'اگ دی رپورٹ دیو',
  },
  ps: {
    dashboard: 'ډیش بورډ',
    sos: 'ایس او ایس',
    ai_assistant: 'ای آی مرستندوی',
    crisis_analysis: 'د بحران تحلیل',
    rural_sos: 'د کلي مرسته',
    live_detection: 'ژوندۍ موندنه',
    rescue_map: 'د ژغورنې نقشه',
    ai_agents: 'ای آی استازي',
    communication: 'اړیکه',
    system_menu: 'سیسټم مینو',
    one_tap_rescue: 'یو ټپ ژغورنه',
    active_weather_alert: 'د هوا خبرداری',
    regional_risk: 'سیمه ایز خطر',
    rescue_status: 'د ژغورنې حالت',
    report_flood: 'د سیلاب راپور ورکړئ',
    share_location: 'ځای شریک کړئ',
    request_boat: 'د کښتۍ غوښتنه وکړئ',
    notify_family: 'کورنۍ خبر کړئ',
    emergency_guide: 'د بیړني حالت لارښود',
    critical: 'خورا نازک',
    active: 'فعال',
    operational: 'فعال دی',
    live_updates: 'تازه خبرونه',
    ai_initial_message: 'سلام، زه سیرو یم. زه دلته د سیلاب په بیړني حالت کې ستاسو د مرستې لپاره یم. ایا تاسو په خوندي ځای کې یاست؟',
    chat_placeholder: 'پیغام ولیکئ...',
    fm_radio: 'ایف ایم راډیو',
    active_station: 'فعال سټیشن',
    static_noise: 'اسټیټک شور',
    emergency_broadcast: 'بیړنۍ خپرونه',
    critical_override: 'بیړنی اوور رایډ فعال دی',
    fire_sos: 'اور ایس او ایس',
    report_fire: 'د اور راپور ورکړئ',
  },
  skr: {
    dashboard: 'ڈیش بورڈ',
    sos: 'ایس او ایس',
    ai_assistant: 'اے آئی بیلی',
    crisis_analysis: 'بحران دا تجزیہ',
    rural_sos: 'روہی مدد',
    live_detection: 'لائیو گولا سنبھال',
    rescue_map: 'امدادی نقشہ',
    ai_agents: 'اے آئی ایجنٹ',
    communication: 'گالھ مہاڑ',
    system_menu: 'سسٹم مینو',
    one_tap_rescue: 'ہک ٹپی بچاؤ',
    active_weather_alert: 'موسم دی دڑکی',
    regional_risk: 'علاقائی خطرہ',
    rescue_status: 'امدادی حال',
    report_flood: 'بوڈ دی خبر ڈیو',
    share_location: 'تھاں دسو',
    request_boat: 'بیڑی دی عرضی پاو',
    notify_family: 'گھر والیاں کوں دسو',
    emergency_guide: 'سوجھلا راہنما',
    critical: 'ڈھیر اوکھا',
    active: 'کم کار وچ',
    operational: 'چلدا پئے',
    live_updates: 'تازہ خبراں',
    ai_initial_message: 'سلام، میں سیرو ہاں۔ میں ایتھاں ہڑھ دی تنگی اچ تواڈی مدد کیتے ہاں۔ کیا تسیں بچی ہوئی تھاں تے او؟',
    chat_placeholder: 'سنیہا لکھو...',
    fm_radio: 'ایف ایم ریڈیو',
    active_station: 'فعال اسٹیشن',
    static_noise: 'اسٹیٹک شور',
    emergency_broadcast: 'ہنگامی خبراں',
    critical_override: 'ہنگامی اوور رائیڈ چالو ہے',
    fire_sos: 'فائر ایس او ایس',
    report_fire: 'اگ دی خبر ڈیو',
  },
};

export function ThemeLanguageProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [lang, setLangState] = useState<Language>('en');

  useEffect(() => {
    AsyncStorage.getItem('ciro_theme').then(v => {
      if (v === 'dark' || v === 'light') setTheme(v as Theme);
    });
    AsyncStorage.getItem('ciro_lang').then(v => {
      if (v) setLangState(v as Language);
    });
  }, []);

  const toggleTheme = () => setTheme(prev => {
    const next = prev === 'dark' ? 'light' : 'dark';
    AsyncStorage.setItem('ciro_theme', next);
    return next;
  });

  const setLang = (l: Language) => {
    AsyncStorage.setItem('ciro_lang', l);
    setLangState(l);
    // Set RTL for all local languages written in Arabic/Perso-Arabic script
    if (l !== 'en') {
      I18nManager.forceRTL(true);
    } else {
      I18nManager.forceRTL(false);
    }
  };

  const t = (key: string): string => {
    return translations[lang][key] || key;
  };

  return (
    <ThemeLanguageContext.Provider value={{ theme, toggleTheme, lang, setLang, t }}>
      {children}
    </ThemeLanguageContext.Provider>
  );
}

export function useThemeLanguage() {
  const context = useContext(ThemeLanguageContext);
  if (!context) throw new Error('useThemeLanguage must be used within ThemeLanguageProvider');
  return context;
}
