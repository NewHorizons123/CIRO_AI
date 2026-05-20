import React, { useState, useEffect } from 'react';
import {
  View, TouchableOpacity, StyleSheet, Keyboard, Text, Alert, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { Shield, Map as MapIcon, Cpu, Bot } from 'lucide-react-native';

import { colors } from '../constants/colors';
import { TopBar, MenuModal } from './AppShell';

import HomeDashboard from '../screens/HomeDashboard';
import AICrisisAssistant from '../screens/AICrisisAssistant';
import CrisisDetectionAnalysis from '../screens/CrisisDetectionAnalysis';
import RuralSOSReporting from '../screens/RuralSOSReporting';
import LiveCrisisMap from '../screens/LiveCrisisMap';
import MultiAgentOrchestration from '../screens/MultiAgentOrchestration';
import EmergencyCommunication from '../screens/EmergencyCommunication';
import UserProfileScreen from '../screens/UserProfileScreen';
import FireSOSReporting from '../screens/FireSOSReporting';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import OnboardingGuide from '../components/OnboardingGuide';

export const OnboardingEvents = {
  listeners: [] as (() => void)[],
  subscribe(cb: () => void) {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter(l => l !== cb);
    };
  },
  trigger() {
    this.listeners.forEach(cb => cb());
  }
};

const Stack = createStackNavigator();

// FloatingTabBar with Center SOS button navigating directly to RuralSOSReporting
function FloatingTabBar({ currentRoute }: { currentRoute: string }) {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const tabs = [
    { key: 'HomeDashboard', Icon: Shield },
    { key: 'MapCoordination', Icon: MapIcon },
    { key: '__SOS__', Icon: null },
    { key: 'MultiAgentOrchestration', Icon: Cpu },
    { key: 'AIAssistant', Icon: Bot },
  ];

  return (
    <View style={[styles.tabBarContainer, { bottom: insets.bottom + 16 }]}>
      <BlurView
        intensity={90}
        tint="dark"
        style={[StyleSheet.absoluteFill, { borderRadius: 22, overflow: 'hidden' }]}
      />
      <View style={styles.tabBarInner}>
        {tabs.map((tab) => {
          if (tab.key === '__SOS__') {
            return (
              <TouchableOpacity
                key="sos"
                style={styles.sosButton}
                onPress={() => {
                  Alert.alert(
                    'Select Emergency Type',
                    'What kind of emergency are you reporting?',
                    [
                      { text: 'Flood / Rural SOS', onPress: () => navigation.navigate('RuralSOSReporting') },
                      { text: 'Fire SOS', onPress: () => navigation.navigate('FireSOS') },
                      { text: 'Cancel', style: 'cancel' },
                    ]
                  );
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#FF3B3B', '#CC0000']}
                  style={styles.sosGradient}
                >
                  <Text style={styles.sosText}>SOS</Text>
                </LinearGradient>
              </TouchableOpacity>
            );
          }
          const isActive = currentRoute === tab.key;
          const { Icon } = tab;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabBtn, isActive && styles.tabBtnActive]}
              onPress={() => navigation.navigate(tab.key)}
              activeOpacity={0.7}
            >
              {Icon && (
                <Icon
                  size={22}
                  color={isActive ? colors.emergencyBlue : 'rgba(255,255,255,0.4)'}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function ScreenWrapper({
  children,
  canGoBack,
  routeName,
  onLogout,
}: {
  children: React.ReactNode;
  canGoBack?: boolean;
  routeName?: string;
  onLogout?: () => void;
}) {
  const [menuVisible, setMenuVisible] = useState(false);
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const topBarHeight = insets.top + 56;

  const { theme } = useThemeLanguage();
  const isDark = theme === 'dark';

  return (
    <LinearGradient
      colors={isDark ? ['#0a1628', '#0a0a0f', '#130a0f'] : ['#f8fafc', '#e2e8f0', '#cbd5e1']}
      locations={[0, 0.5, 1]}
      style={{ flex: 1 }}
    >
      <TopBar
        onMenuOpen={() => setMenuVisible(true)}
        canGoBack={canGoBack}
      />
      <MenuModal
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onNavigate={(screen) => {
          setMenuVisible(false);
          let target = screen;
          if (screen === 'Home') target = 'HomeDashboard';
          else if (screen === 'CrisisDetection') target = 'YOLODetection';
          else if (screen === 'RuralSOS') target = 'RuralSOSReporting';
          else if (screen === 'Orchestration') target = 'MultiAgentOrchestration';
          navigation.navigate(target as any);
        }}
        currentRoute={routeName ?? 'HomeDashboard'}
        onLogout={onLogout}
      />
      <View style={{ flex: 1, marginTop: topBarHeight }}>
        {children}
      </View>
    </LinearGradient>
  );
}

// Dynamic Higher-Order Component wrap helper to satisfy ScreenWrapper constraints
function wrapScreen(name: string, Component: React.ComponentType<any>, canGoBack = false) {
  return (props: any) => (
    <ScreenWrapper routeName={name} canGoBack={canGoBack} onLogout={props.onLogout}>
      <Component {...props} />
    </ScreenWrapper>
  );
}

const HomeDashboardWrap = wrapScreen('HomeDashboard', HomeDashboard);
const YOLODetectionWrap = wrapScreen('YOLODetection', CrisisDetectionAnalysis, true);
const RuralSOSReportingWrap = wrapScreen('RuralSOSReporting', RuralSOSReporting, true);
const MapCoordinationWrap = wrapScreen('MapCoordination', LiveCrisisMap, true);
const AIAssistantWrap = wrapScreen('AIAssistant', AICrisisAssistant, true);
const CommunicationWrap = wrapScreen('Communication', EmergencyCommunication, true);
const MultiAgentOrchestrationWrap = wrapScreen('MultiAgentOrchestration', MultiAgentOrchestration, true);
const UserProfileWrap = wrapScreen('UserProfile', UserProfileScreen, true);
const FireSOSWrap = wrapScreen('FireSOS', FireSOSReporting, true);

// AppInner manages route state and only renders tab bar on the 5 main screens
function AppInner({ onLogout }: { onLogout: () => void }) {
  const [ready, setReady] = useState(false);
  const [currentRoute, setCurrentRoute] = useState('HomeDashboard');
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [resetTrigger, setResetTrigger] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    const unsubscribe = OnboardingEvents.subscribe(() => {
      setResetTrigger(p => !p);
    });
    return unsubscribe;
  }, []);

  const TAB_SCREENS = [
    'HomeDashboard',
    'MapCoordination',
    'Communication',
    'MultiAgentOrchestration',
  ];

  const showTabBar = TAB_SCREENS.includes(currentRoute) && !keyboardVisible;

  return (
    <View style={{ flex: 1 }}>
      <NavigationContainer
        onReady={() => setReady(true)}
        onStateChange={(state) => {
          const getActiveRouteName = (navState: any): string => {
            if (!navState) return 'HomeDashboard';
            const route = navState.routes[navState.index];
            if (route.state) {
              return getActiveRouteName(route.state);
            }
            return route.name;
          };
          const routeName = getActiveRouteName(state);
          if (routeName) setCurrentRoute(routeName);
        }}
      >
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            cardStyle: { backgroundColor: colors.bgDark },
            cardOverlayEnabled: false,
            animation: 'fade',
          }}
          initialRouteName="HomeDashboard"
        >
          <Stack.Screen name="HomeDashboard">{(props) => <HomeDashboardWrap {...props} onLogout={onLogout} />}</Stack.Screen>
          <Stack.Screen name="YOLODetection">{(props) => <YOLODetectionWrap {...props} onLogout={onLogout} />}</Stack.Screen>
          <Stack.Screen name="RuralSOSReporting">{(props) => <RuralSOSReportingWrap {...props} onLogout={onLogout} />}</Stack.Screen>
          <Stack.Screen name="MapCoordination">{(props) => <MapCoordinationWrap {...props} onLogout={onLogout} />}</Stack.Screen>
          <Stack.Screen name="AIAssistant">{(props) => <AIAssistantWrap {...props} onLogout={onLogout} />}</Stack.Screen>
          <Stack.Screen name="Communication">{(props) => <CommunicationWrap {...props} onLogout={onLogout} />}</Stack.Screen>
          <Stack.Screen name="MultiAgentOrchestration">{(props) => <MultiAgentOrchestrationWrap {...props} onLogout={onLogout} />}</Stack.Screen>
          <Stack.Screen name="UserProfile">{(props) => <UserProfileWrap {...props} onLogout={onLogout} />}</Stack.Screen>
          <Stack.Screen name="FireSOS">{(props) => <FireSOSWrap {...props} onLogout={onLogout} />}</Stack.Screen>
        </Stack.Navigator>

        {ready && showTabBar && (
          <FloatingTabBar currentRoute={currentRoute} />
        )}
      </NavigationContainer>
      <OnboardingGuide onComplete={() => {}} triggerReset={resetTrigger} />
    </View>
  );
}

export default function RootNavigator({ onLogout }: { onLogout: () => void }) {
  return <AppInner onLogout={onLogout} />;
}

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'absolute',
    left: 20,
    right: 20,
    height: 66,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(10, 22, 40, 0.65)',
  },
  tabBarInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 22,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  tabBtnActive: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  sosButton: {
    marginTop: -24,
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
    height: 60,
    borderRadius: 30,
    shadowColor: '#FF3B3B',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 10,
  },
  sosGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  sosText: {
    color: '#fff',
    fontFamily: 'Orbitron_700Bold',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});