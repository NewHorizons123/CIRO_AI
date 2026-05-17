import React, { createContext, useContext, useState, ReactNode } from 'react';
import { I18nManager } from 'react-native';

type Theme = 'dark' | 'light';
type Language = 'en' | 'ur';

interface ThemeLanguageContextType {
  theme: Theme;
  toggleTheme: () => void;
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: string) => string;
}

const ThemeLanguageContext = createContext<ThemeLanguageContextType | undefined>(undefined);

// All translation keys preserved from web source — including the 2 most commonly forgotten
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
    system_menu: 'سسٹم مینو',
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
  },
};

export function ThemeLanguageProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [lang, setLangState] = useState<Language>('en');

  const toggleTheme = () => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));

  const setLang = (l: Language) => {
    setLangState(l);
    // Set RTL for Urdu
    if (l === 'ur') {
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
