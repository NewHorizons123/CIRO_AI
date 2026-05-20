import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../constants/colors';
import { glassCard } from '../constants/styles';
import { ChevronLeft } from 'lucide-react-native';

export default function SignupScreen({ onLogin, navigation }: any) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSignup = () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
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
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Back button */}
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <ChevronLeft size={24} color="#fff" />
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoRow}>
              <Text style={styles.logoText}>CIRO </Text>
              <Text style={styles.logoSub}>AI</Text>
            </View>
            <Text style={styles.title}>Create Account</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <TextInput
              style={[glassCard, styles.input]}
              placeholder="Full Name"
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={name}
              onChangeText={setName}
            />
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
            <TextInput
              style={[glassCard, styles.input]}
              placeholder="Confirm Password"
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />

            <TouchableOpacity style={styles.signupBtn} onPress={handleSignup} activeOpacity={0.8}>
              <Text style={styles.signupBtnText}>Create Account</Text>
            </TouchableOpacity>
          </View>

          {/* Links */}
          <View style={styles.links}>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.linkText}>Already have an account? <Text style={{ color: colors.emergencyBlue }}>Login</Text></Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 24, paddingVertical: 60, justifyContent: 'center' },
  backBtn: { position: 'absolute', top: 50, left: 20, zIndex: 10, padding: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20 },
  header: { alignItems: 'center', marginBottom: 40, marginTop: 40 },
  logoRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 12 },
  logoText: { fontFamily: 'Orbitron_700Bold', fontSize: 30, color: colors.emergencyBlue, letterSpacing: 2 },
  logoSub: { fontFamily: 'Orbitron_700Bold', fontSize: 18, color: `${colors.emergencyBlue}99`, letterSpacing: 1 },
  title: { fontFamily: 'Inter_600SemiBold', fontSize: 20, color: '#fff' },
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
  signupBtn: {
    backgroundColor: colors.emergencyBlue,
    borderRadius: 24,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  signupBtnText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    color: '#fff',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  links: { alignItems: 'center' },
  linkText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: 'rgba(255,255,255,0.7)' },
});
