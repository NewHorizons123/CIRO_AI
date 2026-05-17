import React, { useState, useEffect } from 'react';
import {
  View, TouchableOpacity, StyleSheet, Keyboard,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  NavigationContainer,
  useNavigation,
} from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, {
  useSharedValue, withRepeat, withSequence, withTiming, useAnimatedStyle, Easing,
} from 'react-native-reanimated';
import { Shield, Map as MapIcon, Radio, Cpu, Bot } from 'lucide-react-native';

import { colors } from '../constants/colors';
import { TopBar, MenuModal } from './AppShell';

import HomeDashboard from '../screens/HomeDashboard';
import AICrisisAssistant from '../screens/AICrisisAssistant';
import CrisisDetectionAnalysis from '../screens/CrisisDetectionAnalysis';
import RuralSOSReporting from '../screens/RuralSOSReporting';
import YOLODetection from '../screens/YOLODetection';
import LiveCrisisMap from '../screens/LiveCrisisMap';
import MultiAgentOrchestration from '../screens/MultiAgentOrchestration';
import EmergencyCommunication from '../screens/EmergencyCommunication';
import UserProfileScreen from '../screens/UserProfileScreen';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';

const Stack = createStackNavigator();

function SOSButton({ onPress }: { onPress: () => void }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.0, { duration: 700, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
    );
  }, []);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <TouchableOpacity onPress={onPress} style={styles.sosBtnWrapper} activeOpacity={0.85}>
      <Animated.View style={[styles.sosBtn, animStyle]}>
        <Radio size={26} color="#fff" />
      </Animated.View>
    </TouchableOpacity>
  );
}

// FloatingTabBar uses NO navigation hooks - uses callback instead
function FloatingTabBar({ onNavigate, currentRoute }: { onNavigate: (r: string) => void; currentRoute: string }) {
  const insets = useSafeAreaInsets();

  const tabs = [
    { key: 'Home', Icon: Shield },
    { key: 'MapCoordination', Icon: MapIcon },
    { key: '__SOS__', Icon: null },
    { key: 'Orchestration', Icon: Cpu },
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
            <SOSButton
              key="sos"
              onPress={() => onNavigate('RuralSOS')}
            />
          );
        }
        const isActive = currentRoute === tab.key;
        const { Icon } = tab;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tabBtn, isActive && styles.tabBtnActive]}
            onPress={() => onNavigate(tab.key)}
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
          navigation.navigate(screen as any);
        }}
        currentRoute={routeName ?? 'Home'}
        onLogout={onLogout}
      />
      <View style={{ flex: 1, marginTop: topBarHeight }}>
        {children}
      </View>
    </LinearGradient>
  );
}

const HomeScreen        = ({ onLogout }: any) => <ScreenWrapper routeName="Home" onLogout={onLogout}><HomeDashboard /></ScreenWrapper>;
const AIAssistantScreen = ({ onLogout }: any) => <ScreenWrapper canGoBack routeName="AIAssistant" onLogout={onLogout}><AICrisisAssistant /></ScreenWrapper>;
const CrisisScreen      = ({ onLogout }: any) => <ScreenWrapper canGoBack routeName="CrisisDetection" onLogout={onLogout}><CrisisDetectionAnalysis /></ScreenWrapper>;
const RuralSOSScreen    = ({ onLogout }: any) => <ScreenWrapper canGoBack routeName="RuralSOS" onLogout={onLogout}><RuralSOSReporting /></ScreenWrapper>;
const YOLOScreen        = ({ onLogout }: any) => <ScreenWrapper canGoBack routeName="YOLODetection" onLogout={onLogout}><YOLODetection /></ScreenWrapper>;
const MapScreen         = ({ onLogout }: any) => <ScreenWrapper canGoBack routeName="MapCoordination" onLogout={onLogout}><LiveCrisisMap /></ScreenWrapper>;
const OrchScreen        = ({ onLogout }: any) => <ScreenWrapper canGoBack routeName="Orchestration" onLogout={onLogout}><MultiAgentOrchestration /></ScreenWrapper>;
const CommScreen        = ({ onLogout }: any) => <ScreenWrapper canGoBack routeName="Communication" onLogout={onLogout}><EmergencyCommunication /></ScreenWrapper>;
const UserProfileScreenWrap = ({ onLogout }: any) => <ScreenWrapper canGoBack routeName="UserProfile" onLogout={onLogout}><UserProfileScreen /></ScreenWrapper>;

// AppInner manages route state itself — no useNavigationState needed
function AppInner({ onLogout }: { onLogout: () => void }) {
  const [currentRoute, setCurrentRoute] = useState('Home');
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const navigation = useNavigation<any>();

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleNavigate = (screen: string) => {
    setCurrentRoute(screen);
    navigation.navigate(screen as any);
  };

  const mainTabs = ['Home', 'MapCoordination', 'Orchestration', 'AIAssistant', 'RuralSOS'];
  const showTabBar = mainTabs.includes(currentRoute) && !keyboardVisible;

  return (
    <View style={{ flex: 1 }}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: colors.bgDark },
          cardOverlayEnabled: false,
        }}
      >
        <Stack.Screen name="Home">{(props) => <HomeScreen {...props} onLogout={onLogout} />}</Stack.Screen>
        <Stack.Screen name="AIAssistant">{(props) => <AIAssistantScreen {...props} onLogout={onLogout} />}</Stack.Screen>
        <Stack.Screen name="CrisisDetection">{(props) => <CrisisScreen {...props} onLogout={onLogout} />}</Stack.Screen>
        <Stack.Screen name="RuralSOS">{(props) => <RuralSOSScreen {...props} onLogout={onLogout} />}</Stack.Screen>
        <Stack.Screen name="YOLODetection">{(props) => <YOLOScreen {...props} onLogout={onLogout} />}</Stack.Screen>
        <Stack.Screen name="MapCoordination">{(props) => <MapScreen {...props} onLogout={onLogout} />}</Stack.Screen>
        <Stack.Screen name="Orchestration">{(props) => <OrchScreen {...props} onLogout={onLogout} />}</Stack.Screen>
        <Stack.Screen name="Communication">{(props) => <CommScreen {...props} onLogout={onLogout} />}</Stack.Screen>
        <Stack.Screen name="UserProfile">{(props) => <UserProfileScreenWrap {...props} onLogout={onLogout} />}</Stack.Screen>
      </Stack.Navigator>
      {showTabBar && <FloatingTabBar onNavigate={handleNavigate} currentRoute={currentRoute} />}
    </View>
  );
}

export default function RootNavigator({ onLogout }: { onLogout: () => void }) {
  return (
    <NavigationContainer>
      <AppInner onLogout={onLogout} />
    </NavigationContainer>
  );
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
    // Removed overflow: 'hidden' to allow SOS button to pop out!
  },
  tabBarInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 22, // Keep inner contents clipped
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
  sosBtnWrapper: {
    marginTop: -24,
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  sosBtn: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 18,
    elevation: 18,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.18)',
  },
});