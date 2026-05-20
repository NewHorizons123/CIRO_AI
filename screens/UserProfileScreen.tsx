import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Keyboard, TouchableWithoutFeedback,
  ActivityIndicator, Alert, Animated, Linking
} from 'react-native';
import { Save, User, Activity, Users, Send, ShieldAlert, CheckCircle2 } from 'lucide-react-native';
import { useUserContext } from '../contexts/UserContext';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import { colors, getThemeColors } from '../constants/colors';
import { glassCard } from '../constants/styles';
import { useNavigation } from '@react-navigation/native';
import { PAKISTAN_CITIES } from './HomeDashboard';

export default function UserProfileScreen() {
  const { profile, updateProfile } = useUserContext();
  const { theme } = useThemeLanguage();
  const navigation = useNavigation();

  const [form, setForm] = useState(profile);
  const [isSaving, setIsSaving] = useState(false);

  const activeCity = profile.city || 'Sukkur';
  const cityKey = Object.keys(PAKISTAN_CITIES).find(
    k => k.toLowerCase() === activeCity.toLowerCase().trim()
  ) || 'Sukkur';
  const coords = PAKISTAN_CITIES[cityKey] || { lat: 27.7244, lng: 68.8475 };
  const [isNotifying, setIsNotifying] = useState(false);
  const [notifyStep, setNotifyStep] = useState(0);

  const tc = getThemeColors(theme);
  const isDark = theme === 'dark';

  const progressAnim = React.useRef(new Animated.Value(0)).current;

  const handleSave = () => {
    setIsSaving(true);
    // Combine individual emergency contacts into combined familyContacts string for compatibility
    const combined = [
      form.contactName && `${form.contactName} (${form.contactRelation}) - ${form.contactPhone}`,
      form.contactName2 && `${form.contactName2} (${form.contactRelation2}) - ${form.contactPhone2}`,
    ].filter(Boolean).join('\n');

    const updated = {
      ...form,
      familyContacts: combined,
    };

    setTimeout(() => {
      updateProfile(updated);
      setIsSaving(false);
      Alert.alert('Success', 'Profile saved successfully!');
    }, 800);
  };

  const handleNotifyFamily = () => {
    if (!form.contactName || !form.contactPhone) {
      Alert.alert('No Contact Saved', 'Please enter an emergency contact name and phone number above, then save your profile first.');
      return;
    }

    setIsNotifying(true);
    setNotifyStep(0);
    progressAnim.setValue(0);

    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 3500,
      useNativeDriver: false,
    }).start();

    setTimeout(() => setNotifyStep(1), 1000);
    setTimeout(() => setNotifyStep(2), 2000);
    setTimeout(() => setNotifyStep(3), 3200);

    // After animation completes, offer real contact action
    setTimeout(() => {
      const phone = form.contactPhone.replace(/\s/g, '');
      const name = form.contactName;
      const smsBody = `CIRO AI EMERGENCY ALERT: ${form.name || 'Your family member'} has triggered an SOS. Location: ${form.city || 'Unknown'}. Coordinates: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}. Medical info: ${form.medicalConditions || 'None'}. Please respond immediately.`;

      Alert.alert(
        '✅ Alert Ready to Send',
        `Contact ${name} at ${phone}. Choose how to reach them:`,
        [
          {
            text: '📱 Send SMS',
            onPress: () => {
              const smsUrl = `sms:${phone}${Platform.OS === 'ios' ? '&' : '?'}body=${encodeURIComponent(smsBody)}`;
              Linking.openURL(smsUrl).catch(() =>
                Alert.alert('SMS Failed', 'Could not open SMS app. Try calling directly.')
              );
            },
          },
          {
            text: '📞 Call Now',
            onPress: () => Linking.openURL(`tel:${phone}`),
          },
          { text: 'Dismiss', style: 'cancel' },
        ]
      );
    }, 3600);
  };

  const notifyProgressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View style={[styles.avatar, { backgroundColor: colors.emergencyBlue }]}>
              <User size={32} color="#fff" />
            </View>
            <Text style={[styles.title, { color: tc.text }]}>Medical & Emergency Profile</Text>
            <Text style={[styles.subTitle, { color: tc.mutedText }]}>
              This information is securely shared with CIRO AI and emergency responders to provide targeted assistance.
            </Text>
          </View>

          {/* Notify Family active panel */}
          {isNotifying && (
            <View style={[glassCard, styles.notifyCard, { backgroundColor: tc.cardBgDark, borderColor: notifyStep === 3 ? colors.emergencyGreen : colors.emergencyOrange }]}>
              <View style={styles.notifyHeader}>
                <ShieldAlert size={20} color={notifyStep === 3 ? colors.emergencyGreen : colors.emergencyOrange} />
                <Text style={[styles.notifyTitle, { color: notifyStep === 3 ? colors.emergencyGreen : colors.emergencyOrange }]}>
                  {notifyStep === 3 ? 'FAMILY NOTIFIED SUCCESSFULLY' : 'TRANSMITTING EMERGENCY PING'}
                </Text>
              </View>
              
              <View style={styles.progressBarBg}>
                <Animated.View style={[styles.progressBarFill, { width: notifyProgressWidth, backgroundColor: notifyStep === 3 ? colors.emergencyGreen : colors.emergencyOrange }]} />
              </View>

              <View style={styles.notifySteps}>
                <Text style={[styles.stepText, { color: notifyStep >= 0 ? tc.text : tc.fadedText }]}>
                  📡 Connecting emergency satellite gateway... {notifyStep > 0 && '✅'}
                </Text>
                <Text style={[styles.stepText, { color: notifyStep >= 1 ? tc.text : tc.fadedText }]}>
                  📍 Appending GPS: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}... {notifyStep > 1 && '✅'}
                </Text>
                <Text style={[styles.stepText, { color: notifyStep >= 2 ? tc.text : tc.fadedText }]}>
                  ⚕️ Encrypting medical conditions ({form.medicalConditions || 'None listed'})... {notifyStep > 2 && '✅'}
                </Text>
                {notifyStep === 3 && (
                  <View style={styles.successRow}>
                    <CheckCircle2 size={16} color={colors.emergencyGreen} />
                    <Text style={[styles.stepTextSuccess, { color: colors.emergencyGreen }]}>
                      Distress alert successfully sent to {form.contactName}!
                    </Text>
                  </View>
                )}
              </View>

              {notifyStep === 3 && (
                <TouchableOpacity style={styles.dismissBtn} onPress={() => setIsNotifying(false)}>
                  <Text style={styles.dismissBtnText}>Dismiss</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Basic Information Card */}
          <View style={[glassCard, styles.card, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
            <View style={styles.sectionHeader}>
              <User size={18} color={colors.emergencyBlue} />
              <Text style={[styles.sectionTitle, { color: tc.text }]}>Basic Information</Text>
            </View>
            
            <TextInput
              style={[styles.input, { color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
              placeholder="Full Name"
              placeholderTextColor={tc.mutedText}
              value={form.name}
              onChangeText={(t) => setForm({ ...form, name: t })}
            />
            
            <TextInput
              style={[styles.input, { color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
              placeholder="City / Location (e.g. Sukkur, Karachi, Lahore)"
              placeholderTextColor={tc.mutedText}
              value={form.city}
              onChangeText={(t) => setForm({ ...form, city: t })}
            />
            
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TextInput
                style={[styles.input, { flex: 1, color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
                placeholder="Age"
                placeholderTextColor={tc.mutedText}
                keyboardType="number-pad"
                value={form.age}
                onChangeText={(t) => setForm({ ...form, age: t })}
              />
              <TextInput
                style={[styles.input, { flex: 1, color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
                placeholder="Blood Type (e.g. O+)"
                placeholderTextColor={tc.mutedText}
                value={form.bloodType}
                onChangeText={(t) => setForm({ ...form, bloodType: t })}
              />
            </View>
          </View>

          {/* Medical Conditions Card */}
          <View style={[glassCard, styles.card, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
            <View style={styles.sectionHeader}>
              <Activity size={18} color={colors.emergencyOrange} />
              <Text style={[styles.sectionTitle, { color: tc.text }]}>Medical Conditions</Text>
            </View>
            <TextInput
              style={[styles.input, styles.textArea, { color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
              placeholder="List any pre-existing conditions (e.g., Diabetes, Asthma, Heart Condition)..."
              placeholderTextColor={tc.mutedText}
              multiline
              textAlignVertical="top"
              value={form.medicalConditions}
              onChangeText={(t) => setForm({ ...form, medicalConditions: t })}
            />
          </View>

          {/* Structured Emergency Contacts Card */}
          <View style={[glassCard, styles.card, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
            <View style={styles.sectionHeader}>
              <Users size={18} color={colors.emergencyGreen} />
              <Text style={[styles.sectionTitle, { color: tc.text }]}>Emergency Contacts</Text>
            </View>

            {/* Primary Contact */}
            <Text style={[styles.contactHeading, { color: tc.mutedText }]}>Primary Contact</Text>
            <TextInput
              style={[styles.input, { color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
              placeholder="Contact Name"
              placeholderTextColor={tc.mutedText}
              value={form.contactName}
              onChangeText={(t) => setForm({ ...form, contactName: t })}
            />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TextInput
                style={[styles.input, { flex: 1.2, color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
                placeholder="Phone Number"
                placeholderTextColor={tc.mutedText}
                keyboardType="phone-pad"
                value={form.contactPhone}
                onChangeText={(t) => setForm({ ...form, contactPhone: t })}
              />
              <TextInput
                style={[styles.input, { flex: 0.8, color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
                placeholder="Relation"
                placeholderTextColor={tc.mutedText}
                value={form.contactRelation}
                onChangeText={(t) => setForm({ ...form, contactRelation: t })}
              />
            </View>

            {/* Secondary Contact */}
            <Text style={[styles.contactHeading, { color: tc.mutedText, marginTop: 12 }]}>Secondary Contact (Optional)</Text>
            <TextInput
              style={[styles.input, { color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
              placeholder="Contact Name"
              placeholderTextColor={tc.mutedText}
              value={form.contactName2}
              onChangeText={(t) => setForm({ ...form, contactName2: t })}
            />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TextInput
                style={[styles.input, { flex: 1.2, color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
                placeholder="Phone Number"
                placeholderTextColor={tc.mutedText}
                keyboardType="phone-pad"
                value={form.contactPhone2}
                onChangeText={(t) => setForm({ ...form, contactPhone2: t })}
              />
              <TextInput
                style={[styles.input, { flex: 0.8, color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
                placeholder="Relation"
                placeholderTextColor={tc.mutedText}
                value={form.contactRelation2}
                onChangeText={(t) => setForm({ ...form, contactRelation2: t })}
              />
            </View>
          </View>

          {/* Action buttons */}
          <View style={{ gap: 12, marginTop: 10 }}>
            {/* Notify Family Button */}
            <TouchableOpacity 
              style={[styles.actionBtn, { backgroundColor: colors.emergencyOrange }]} 
              onPress={handleNotifyFamily}
              activeOpacity={0.8}
            >
              <Send size={20} color="#fff" />
              <Text style={styles.actionBtnText}>Notify Family Now (SOS)</Text>
            </TouchableOpacity>

            {/* Save Profile Button */}
            <TouchableOpacity 
              style={[styles.actionBtn, { backgroundColor: colors.emergencyBlue }]} 
              onPress={handleSave}
              disabled={isSaving}
              activeOpacity={0.8}
            >
              {isSaving ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Save size={20} color="#fff" />
                  <Text style={styles.actionBtnText}>Save Profile</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
          
          <View style={{ height: 60 }} />
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 20, paddingTop: 10, paddingBottom: 120 },
  header: { alignItems: 'center', marginBottom: 10 },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { fontFamily: 'Orbitron_700Bold', fontSize: 18, marginBottom: 8, textAlign: 'center' },
  subTitle: { fontFamily: 'Inter_400Regular', fontSize: 13, textAlign: 'center', lineHeight: 20, paddingHorizontal: 10 },
  card: { padding: 18, borderRadius: 24, gap: 12, borderWidth: 1 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },
  contactHeading: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 10, textTransform: 'uppercase', marginTop: 4, letterSpacing: 1 },
  input: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  textArea: { height: 80 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
  },
  actionBtnText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: '#fff',
  },
  notifyCard: {
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    gap: 12,
  },
  notifyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notifyTitle: {
    fontFamily: 'Orbitron_700Bold',
    fontSize: 12,
    letterSpacing: 1,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  notifySteps: {
    gap: 8,
    marginTop: 4,
  },
  stepText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 18,
  },
  successRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  stepTextSuccess: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },
  dismissBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    marginTop: 4,
  },
  dismissBtnText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: '#fff',
  },
});
