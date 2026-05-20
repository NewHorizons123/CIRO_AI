import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  Pressable, ScrollView, StatusBar, Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Shield, Bot, AlertTriangle, Radio,
  Users, User, Cpu, Map as MapIcon, Menu, ChevronLeft,
  Sun, Moon, Globe, X, Check, Flame, HelpCircle,
} from 'lucide-react-native';
import Animated, {
  useSharedValue, withTiming, useAnimatedStyle, withRepeat,
  withSequence, Easing,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { colors } from '../constants/colors';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';

interface TopBarProps {
  onMenuOpen: () => void;
  canGoBack?: boolean;
}

const LANGUAGES_LIST = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'ur', name: 'Urdu', native: 'اردو' },
  { code: 'sd', name: 'Sindhi', native: 'سنڌي' },
  { code: 'pa', name: 'Punjabi', native: 'پنجابی' },
  { code: 'ps', name: 'Pashto', native: 'پښتو' },
  { code: 'skr', name: 'Siraiki', native: 'سرائیکی' },
] as const;

export function TopBar({ onMenuOpen, canGoBack }: TopBarProps) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme, toggleTheme, lang, setLang } = useThemeLanguage();
  const isDark = theme === 'dark';
  const [langModalVisible, setLangModalVisible] = useState(false);

  return (
    <BlurView
      intensity={60}
      tint={isDark ? 'dark' : 'light'}
      style={[
        styles.topBar, 
        { paddingTop: insets.top + 8, borderBottomColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }
      ]}
    >
      <View style={styles.topBarLeft}>
        {canGoBack && (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.iconBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ChevronLeft size={22} color={isDark ? '#fff' : '#000'} />
          </TouchableOpacity>
        )}
        <View style={styles.logoRow}>
          <Text style={styles.logoText}>CIRO </Text>
          <Text style={styles.logoSub}>AI</Text>
        </View>
      </View>

      <View style={styles.topBarRight}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => setLangModalVisible(true)}
        >
          <Globe size={18} color={isDark ? '#fff' : '#000'} />
          <Text style={[styles.langLabel, { color: isDark ? '#fff' : '#000' }]}>
            {lang.toUpperCase()}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.iconBtn} onPress={toggleTheme}>
          {theme === 'dark'
            ? <Sun size={18} color="#fff" />
            : <Moon size={18} color="#000" />}
        </TouchableOpacity>
        
        {/* User Profile Info Icon */}
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('UserProfile')}>
          <User size={18} color={isDark ? '#fff' : '#000'} />
        </TouchableOpacity>

        {/* Replay Guide Icon Button */}
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={async () => {
            const { OnboardingEvents } = require('./RootNavigator');
            await AsyncStorage.removeItem('ciro_onboarding_complete');
            OnboardingEvents.trigger();
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <HelpCircle size={18} color={isDark ? '#fff' : '#000'} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconBtn} onPress={onMenuOpen}>
          <Menu size={22} color={isDark ? '#fff' : '#000'} />
        </TouchableOpacity>
      </View>

      {/* Language Selection Bottom Sheet / Modal */}
      <Modal
        visible={langModalVisible}
        animationType="slide"
        transparent
        statusBarTranslucent
        onRequestClose={() => setLangModalVisible(false)}
      >
        <Pressable style={styles.langModalOverlay} onPress={() => setLangModalVisible(false)}>
          <View style={styles.langModalContent}>
            <View style={styles.langModalHeader}>
              <Text style={styles.langModalTitle}>SELECT LANGUAGE</Text>
              <TouchableOpacity onPress={() => setLangModalVisible(false)} style={styles.langCloseBtn}>
                <X size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.langModalGrid} showsVerticalScrollIndicator={false}>
              {LANGUAGES_LIST.map((item) => {
                const isActive = lang === item.code;
                return (
                  <TouchableOpacity
                    key={item.code}
                    style={[
                      styles.langCard,
                      isActive ? styles.langCardActive : styles.langCardInactive
                    ]}
                    onPress={() => {
                      setLang(item.code);
                      setLangModalVisible(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={styles.langCardHeader}>
                      <Text style={[styles.langNativeName, isActive && { color: colors.emergencyBlue }]}>
                        {item.native}
                      </Text>
                      {isActive ? <Check size={16} color={colors.emergencyBlue} /> : null}
                    </View>
                    <Text style={styles.langEnglishName}>{item.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </BlurView>
  );
}

interface MenuModalProps {
  visible: boolean;
  onClose: () => void;
  onNavigate: (screen: string) => void;
  currentRoute?: string;
  onLogout?: () => void;
}

export function MenuModal({ visible, onClose, onNavigate, currentRoute, onLogout }: MenuModalProps) {
  const { t } = useThemeLanguage();

  const navItems = [
    { id: 'HomeDashboard', label: t('dashboard'), Icon: Shield },
    { id: 'AIAssistant', label: t('ai_assistant'), Icon: Bot },
    { id: 'YOLODetection', label: t('crisis_analysis'), Icon: AlertTriangle },
    { id: 'RuralSOSReporting', label: t('rural_sos'), Icon: Radio },
    { id: 'MapCoordination', label: t('rescue_map'), Icon: MapIcon },
    { id: 'MultiAgentOrchestration', label: t('ai_agents'), Icon: Cpu },
    { id: 'Communication', label: t('communication'), Icon: Users },
    { id: 'FireSOS', label: t('fire_sos'), Icon: Flame },
  ];

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={[styles.menuOverlay, { backgroundColor: 'rgba(5, 10, 20, 0.96)' }]}>
        <View style={styles.menuHeader}>
          <Text style={styles.menuTitle}>{t('system_menu')}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <X size={26} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.menuGrid}>
          {navItems.map(({ id, label, Icon }, index) => {
            const isActive = currentRoute === id;
            return (
              <TouchableOpacity
                key={`${id}-${index}`}
                style={[
                  styles.menuItem,
                  isActive ? styles.menuItemActive : styles.menuItemInactive,
                ]}
                onPress={() => { onNavigate(id); onClose(); }}
              >
                <Icon
                  size={32}
                  color={isActive ? colors.emergencyBlue : 'rgba(255,255,255,0.7)'}
                />
                <Text style={styles.menuItemLabel}>{label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Logout — full-width row outside the flex-wrap grid */}
        <TouchableOpacity
          style={[styles.logoutBtn]}
          onPress={() => { onClose(); onLogout?.(); }}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={styles.menuFooter}>
          <Text style={styles.menuFooterText}>CIRO-OS v1.0.4-PAK</Text>
          <Text style={styles.menuFooterSub}>HACKATHON BUILD 2026</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  iconBtn: {
    padding: 8,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  logoText: {
    fontFamily: 'Orbitron_700Bold',
    fontSize: 18,
    color: colors.emergencyBlue,
    letterSpacing: 2,
  },
  logoSub: {
    fontFamily: 'Orbitron_700Bold',
    fontSize: 11,
    color: `${colors.emergencyBlue}99`,
    letterSpacing: 1,
  },
  langLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  // Menu Modal
  menuOverlay: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  menuTitle: {
    fontFamily: 'Orbitron_700Bold',
    fontSize: 22,
    color: '#fff',
    letterSpacing: 2,
  },
  closeBtn: {
    padding: 8,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  menuItem: {
    width: '47%',
    alignItems: 'center',
    gap: 10,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
  },
  menuItemActive: {
    backgroundColor: `${colors.emergencyBlue}25`,
    borderColor: `${colors.emergencyBlue}60`,
  },
  menuItemInactive: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: 'rgba(255,255,255,0.1)',
  },
  menuItemLabel: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  logoutBtn: {
    marginTop: 12,
    marginHorizontal: 0,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.emergencyRed,
    backgroundColor: 'rgba(255,59,59,0.08)',
    alignItems: 'center',
  },
  logoutText: {
    color: colors.emergencyRed,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    fontWeight: '700',
  },
  menuFooter: {
    marginTop: 'auto',
    paddingTop: 24,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  menuFooterText: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 10,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  menuFooterSub: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 8,
    color: 'rgba(255,255,255,0.2)',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  // Language Modal styles
  langModalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(5, 10, 20, 0.4)',
  },
  langModalContent: {
    backgroundColor: 'rgba(10, 22, 40, 0.98)',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    maxHeight: '80%',
  },
  langModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  langModalTitle: {
    fontFamily: 'Orbitron_700Bold',
    fontSize: 14,
    color: '#fff',
    letterSpacing: 2,
  },
  langCloseBtn: {
    padding: 8,
  },
  langModalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingBottom: 20,
    justifyContent: 'space-between',
  },
  langCard: {
    width: '48%',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  langCardActive: {
    backgroundColor: 'rgba(0, 122, 255, 0.12)',
    borderColor: 'rgba(0, 122, 255, 0.4)',
  },
  langCardInactive: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderColor: 'rgba(255,255,255,0.1)',
  },
  langCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  langNativeName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Inter_400Regular',
  },
  langEnglishName: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
});
