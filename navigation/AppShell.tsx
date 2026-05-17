import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  Pressable, ScrollView, StatusBar, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Shield, Bot, AlertTriangle, Radio, Camera,
  Users, User, Cpu, Map as MapIcon, Menu, ChevronLeft,
  Sun, Moon, Globe, X,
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

export function TopBar({ onMenuOpen, canGoBack }: TopBarProps) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme, toggleTheme, lang, setLang, t } = useThemeLanguage();
  const isDark = theme === 'dark';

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
          onPress={() => setLang(lang === 'en' ? 'ur' : 'en')}
        >
          <Globe size={18} color={isDark ? '#fff' : '#000'} />
          <Text style={[styles.langLabel, { color: isDark ? '#fff' : '#000' }]}>
            {lang === 'en' ? 'UR' : 'EN'}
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

        <TouchableOpacity style={styles.iconBtn} onPress={onMenuOpen}>
          <Menu size={22} color={isDark ? '#fff' : '#000'} />
        </TouchableOpacity>
      </View>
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
    { id: 'Home', label: t('dashboard'), Icon: Shield },
    { id: 'AIAssistant', label: t('ai_assistant'), Icon: Bot },
    { id: 'CrisisDetection', label: t('crisis_analysis'), Icon: AlertTriangle },
    { id: 'RuralSOS', label: t('rural_sos'), Icon: Radio },
    { id: 'YOLODetection', label: t('live_detection'), Icon: Camera },
    { id: 'MapCoordination', label: t('rescue_map'), Icon: MapIcon },
    { id: 'Orchestration', label: t('ai_agents'), Icon: Cpu },
    { id: 'Communication', label: t('communication'), Icon: Users },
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
          {navItems.map(({ id, label, Icon }) => {
            const isActive = currentRoute === id;
            return (
              <TouchableOpacity
                key={id}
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
          
          <TouchableOpacity
            style={[styles.menuItem, styles.menuItemInactive, { width: '100%', borderColor: colors.emergencyRed }]}
            onPress={() => { onClose(); onLogout?.(); }}
          >
            <Text style={[styles.menuItemLabel, { color: colors.emergencyRed, fontWeight: 'bold' }]}>Logout</Text>
          </TouchableOpacity>
        </ScrollView>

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
});
