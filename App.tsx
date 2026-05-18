import React, { useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFonts } from 'expo-font';
import {
  Orbitron_700Bold,
} from '@expo-google-fonts/orbitron';
import {
  Inter_300Light,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
} from '@expo-google-fonts/jetbrains-mono';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ThemeLanguageProvider } from './contexts/ThemeLanguageContext';
import { UserProvider } from './contexts/UserContext';
import RootNavigator from './navigation/RootNavigator';
import { colors } from './constants/colors';

import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import SplashScreen from './screens/SplashScreen';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authView, setAuthView] = useState<'login' | 'signup'>('login');
  
  const [fontsLoaded, fontError] = useFonts({
    Orbitron_700Bold,
    Inter_300Light,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.emergencyBlue} />
      </View>
    );
  }

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  // Simple mock navigation for auth screens
  const authNavigation = {
    navigate: (screen: string) => setAuthView(screen.toLowerCase() as any),
    goBack: () => setAuthView('login'),
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeLanguageProvider>
          <UserProvider>
            <StatusBar style="light" backgroundColor="transparent" translucent />
            {!isLoggedIn ? (
              authView === 'login' ? (
                <LoginScreen onLogin={() => setIsLoggedIn(true)} navigation={authNavigation} />
              ) : (
                <SignupScreen onLogin={() => setIsLoggedIn(true)} navigation={authNavigation} />
              )
            ) : (
              <RootNavigator onLogout={() => setIsLoggedIn(false)} />
            )}
          </UserProvider>
        </ThemeLanguageProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
