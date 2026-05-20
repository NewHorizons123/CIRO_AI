import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../constants/colors';
import { glassCard } from '../constants/styles';
import { Shield } from 'lucide-react-native';

export default function LoginScreen({ onLogin, navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }
    onLogin();
  };

  return (
    <LinearGradient
      colors={['#0a1628', '#0a0a0f', '#130a0f']}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.content}>
          {/* Logo & Tagline */}
          <View style={styles.header}>
            <Shield size={48} color={colors.emergencyBlue} style={{ marginBottom: 16 }} />
            <View style={styles.logoRow}>
              <Text style={styles.logoText}>CIRO </Text>
              <Text style={styles.logoSub}>AI</Text>
            </View>
            <Text style={styles.tagline}>Crisis Intelligence & Response Orchestrator</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <TextInput
              style={[glassCard, styles.input]}
              placeholder="Email address"
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={[glassCard, styles.input]}
              placeholder="Password"
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity style={styles.loginBtn} onPress={handleLogin} activeOpacity={0.8}>
              <Text style={styles.loginBtnText}>Login</Text>
            </TouchableOpacity>
          </View>

          {/* Links */}
          <View style={styles.links}>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={styles.linkText}>Don't have an account? <Text style={{ color: colors.emergencyBlue }}>Sign Up</Text></Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onLogin} style={styles.guestBtn}>
              <Text style={styles.guestText}>Continue as Guest</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  content: { flex: 1, padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 40 },
  logoRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 8 },
  logoText: { fontFamily: 'Orbitron_700Bold', fontSize: 36, color: colors.emergencyBlue, letterSpacing: 2 },
  logoSub: { fontFamily: 'Orbitron_700Bold', fontSize: 22, color: `${colors.emergencyBlue}99`, letterSpacing: 1 },
  tagline: { fontFamily: 'Inter_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.6)', textAlign: 'center' },
  form: { gap: 16, marginBottom: 32 },
  input: {
    color: '#fff',
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderColor: 'rgba(255,255,255,0.1)',
  },
  loginBtn: {
    backgroundColor: colors.emergencyBlue,
    borderRadius: 24,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  loginBtnText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    color: '#fff',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  links: { alignItems: 'center', gap: 24 },
  linkText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  guestBtn: { padding: 10 },
  guestText: { fontFamily: 'Inter_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.4)', textDecorationLine: 'underline' },
});
