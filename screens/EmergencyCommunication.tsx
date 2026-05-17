import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Animated, Linking,
} from 'react-native';
import {
  Users, MessageSquare, Radio, ShieldCheck, Plus, Send,
  CheckCircle2, AlertTriangle, Volume2, Heart,
} from 'lucide-react-native';
import { colors, getThemeColors } from '../constants/colors';
import { glassCard, glassCardDark } from '../constants/styles';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import { useUserContext } from '../contexts/UserContext';

const rescueCircle = [
  { name: 'Ahmed Khan', role: 'Primary Rescue', status: 'ONLINE', phone: '+92 300 1234567' },
  { name: 'Dr. Sara Malik', role: 'Medical Unit', status: 'BUSY', phone: '+92 321 9876543' },
  { name: 'Major Zafar', role: 'Logistic Hub', status: 'ONLINE', phone: '+92 333 4567890' },
  { name: 'Rescue 1122', role: 'Emergency', status: 'ONLINE', phone: '1122' },
];

const broadcastRows = [
  { title: 'Rescue Team Notified', desc: 'Team Alpha dispatched to Sector B', time: '2m ago' },
  { title: 'Family Alert Sent', desc: 'SMS to 3 emergency contacts', time: 'just now' },
  { title: 'PDMA Notified', desc: 'Critical alert — Korangi sector', time: 'just now' },
];

export default function EmergencyCommunication() {
  const { theme } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const { profile } = useUserContext();
  const [activeTab, setActiveTab] = useState<'CIRCLE' | 'BROADCAST' | 'RADIO'>('CIRCLE');
  const [broadcastSent, setBroadcastSent] = useState(false);
  const [isSafe, setIsSafe] = useState(false);

  const tabUnderlineX = useRef(new Animated.Value(0)).current;
  const tabOrder: Array<'CIRCLE' | 'BROADCAST' | 'RADIO'> = ['CIRCLE', 'BROADCAST', 'RADIO'];
  const [rowWidth, setRowWidth] = useState(0);

  const handleTabChange = (tab: typeof activeTab) => {
    setActiveTab(tab);
    if (rowWidth > 0) {
      Animated.timing(tabUnderlineX, {
        toValue: tabOrder.indexOf(tab) * (rowWidth / 3),
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  };

  // Safety bg transition
  const safeBgAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(safeBgAnim, {
      toValue: isSafe ? 1 : 0, duration: 400, useNativeDriver: false,
    }).start();
  }, [isSafe]);

  // Broadcast row anims
  const rowAnims = useRef(broadcastRows.map(() => new Animated.Value(0))).current;
  useEffect(() => {
    if (broadcastSent) {
      broadcastRows.forEach((_, i) => {
        Animated.timing(rowAnims[i], { toValue: 1, duration: 400, delay: i * 300, useNativeDriver: true }).start();
      });
    }
  }, [broadcastSent]);

  // Contact card anims
  const contactAnims = useRef(rescueCircle.map(() => new Animated.Value(0))).current;
  useEffect(() => {
    if (activeTab === 'CIRCLE') {
      rescueCircle.forEach((_, i) => {
        Animated.timing(contactAnims[i], { toValue: 1, duration: 350, delay: i * 80, useNativeDriver: true }).start();
      });
    }
  }, [activeTab]);

  const safeBg = safeBgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(239,68,68,0.1)', 'rgba(16,185,129,0.1)'],
  });

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <View>
          <Text style={[styles.subLabel, { color: tc.mutedText }]}>Collaborative Network</Text>
          <Text style={[styles.title, { color: tc.text }]}>RESCUE CHANNEL</Text>
        </View>
        <Radio size={22} color='#34D399' />
      </View>

      {/* Safety status toggle */}
      <Animated.View style={[glassCard, styles.safetyCard, { backgroundColor: safeBg, borderColor: tc.cardBorder }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 }}>
          <View style={[styles.safetyIcon, { backgroundColor: isSafe ? '#10B981' : colors.emergencyRed }]}>
            {isSafe ? <ShieldCheck size={22} color="#fff" /> : <Heart size={22} color="#fff" />}
          </View>
          <View>
            <Text style={[styles.safetyLabel, { color: tc.text }]}>{isSafe ? 'I Am Safe' : 'Crisis Mode'}</Text>
            <Text style={[styles.safetyMeta, { color: tc.mutedText }]}>{isSafe ? 'Last updated: Just now' : 'Requesting Status Update'}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.safetyBtn, isSafe ? { backgroundColor: `${colors.emergencyRed}20`, borderColor: `${colors.emergencyRed}40` } : { backgroundColor: '#10B981' }]}
          onPress={() => setIsSafe(!isSafe)}
        >
          <Text style={[styles.safetyBtnText, { color: isSafe ? colors.emergencyRed : '#fff' }]}>
            {isSafe ? 'Need Help' : 'Mark Safe'}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Tabs */}
      <View
        style={[styles.tabRow, { borderBottomColor: tc.cardBorder }]}
        onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}
      >
        {tabOrder.map(tab => (
          <TouchableOpacity key={tab} style={styles.tabBtn} onPress={() => handleTabChange(tab)}>
            <Text style={[styles.tabText, activeTab === tab ? { color: tc.text } : { color: tc.mutedText }]}>{tab}</Text>
          </TouchableOpacity>
        ))}
        <Animated.View style={[styles.tabUnderline, { width: rowWidth / 3, transform: [{ translateX: tabUnderlineX }] }]} />
      </View>

      {/* CIRCLE tab */}
      {activeTab === 'CIRCLE' && (
        <View style={{ gap: 10 }}>
          {profile.contactName ? (
            <View style={{ gap: 10, marginBottom: 12 }}>
              <Text style={[styles.sectionLabel, { color: colors.emergencyOrange }]}>Family Contacts</Text>
              
              <View style={[glassCard, styles.contactCard, { backgroundColor: tc.cardBg, borderColor: `${colors.emergencyOrange}40` }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 }}>
                  <View style={[styles.contactAvatar, { backgroundColor: `${colors.emergencyOrange}20`, borderColor: `${colors.emergencyOrange}40` }]}>
                    <Text style={[styles.contactInitial, { color: colors.emergencyOrange }]}>{profile.contactName[0]}</Text>
                  </View>
                  <View>
                    <Text style={[styles.contactName, { color: tc.text }]}>{profile.contactName}</Text>
                    <Text style={[styles.contactRole, { color: colors.emergencyOrange, fontWeight: 'bold' }]}>FAMILY ({profile.contactRelation || 'Primary'})</Text>
                    <Text style={[styles.contactPhone, { color: tc.fadedText }]}>{profile.contactPhone}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.callBtn, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}
                  onPress={() => Linking.openURL(`tel:${profile.contactPhone.replace(/\s/g, '')}`)}
                >
                  <MessageSquare size={18} color={colors.emergencyOrange} />
                </TouchableOpacity>
              </View>

              {profile.contactName2 ? (
                <View style={[glassCard, styles.contactCard, { backgroundColor: tc.cardBg, borderColor: `${colors.emergencyOrange}20` }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 }}>
                    <View style={[styles.contactAvatar, { backgroundColor: `${colors.emergencyOrange}10`, borderColor: `${colors.emergencyOrange}20` }]}>
                      <Text style={[styles.contactInitial, { color: colors.emergencyOrange }]}>{profile.contactName2[0]}</Text>
                    </View>
                    <View>
                      <Text style={[styles.contactName, { color: tc.text }]}>{profile.contactName2}</Text>
                      <Text style={[styles.contactRole, { color: colors.emergencyOrange, opacity: 0.8 }]}>FAMILY ({profile.contactRelation2 || 'Secondary'})</Text>
                      <Text style={[styles.contactPhone, { color: tc.fadedText }]}>{profile.contactPhone2}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={[styles.callBtn, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}
                    onPress={() => Linking.openURL(`tel:${profile.contactPhone2.replace(/\s/g, '')}`)}
                  >
                    <MessageSquare size={18} color={colors.emergencyOrange} />
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <Text style={[styles.sectionLabel, { color: tc.mutedText }]}>My Rescue Circle</Text>
            <TouchableOpacity style={[styles.addBtn, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
              <Plus size={16} color={tc.text} />
            </TouchableOpacity>
          </View>
          {rescueCircle.map((contact, i) => (
            <Animated.View
              key={i}
              style={[glassCard, styles.contactCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder, opacity: contactAnims[i], transform: [{ translateY: contactAnims[i].interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 }}>
                <View style={{ position: 'relative' }}>
                  <View style={[styles.contactAvatar, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
                    <Text style={[styles.contactInitial, { color: tc.text }]}>{contact.name[0]}</Text>
                  </View>
                  <View style={[styles.onlineDot, { backgroundColor: contact.status === 'ONLINE' ? '#34D399' : '#F97316' }]} />
                </View>
                <View>
                  <Text style={[styles.contactName, { color: tc.text }]}>{contact.name}</Text>
                  <Text style={[styles.contactRole, { color: tc.mutedText }]}>{contact.role}</Text>
                  <Text style={[styles.contactPhone, { color: tc.fadedText }]}>{contact.phone}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={[styles.callBtn, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}
                onPress={() => Linking.openURL(`tel:${contact.phone.replace(/\s/g, '')}`)}
              >
                <MessageSquare size={18} color="#34D399" />
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      )}

      {/* BROADCAST tab */}
      {activeTab === 'BROADCAST' && (
        <View style={{ gap: 14 }}>
          {broadcastSent && broadcastRows.map((row, i) => (
            <Animated.View
              key={i}
              style={[glassCard, styles.broadcastRow, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder, opacity: rowAnims[i] }]}
            >
              <CheckCircle2 size={18} color="#34D399" />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={styles.broadcastTitle}>{row.title}</Text>
                  <Text style={[styles.broadcastTime, { color: tc.fadedText }]}>{row.time}</Text>
                </View>
                <Text style={[styles.broadcastDesc, { color: tc.mutedText }]}>{row.desc}</Text>
              </View>
            </Animated.View>
          ))}          <View style={[glassCard, { padding: 20, borderRadius: 28, gap: 12, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
            <View style={styles.warningBox}>
              <AlertTriangle size={18} color='#F97316' />
              <Text style={styles.warningText}>Urgent: Flood Surge Warning</Text>
            </View>
            <Text style={[styles.broadcastMsg, { color: tc.text }]}>
              "Flood levels rising in {profile.city ? `${profile.city} and surrounding sectors` : 'Sukkur Sector D'}. Immediate evacuation recommended. Use nearest highway for safe passage."
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {['English', 'Urdu', 'Sindhi'].map(l => (
                <View key={l} style={[styles.langTag, { backgroundColor: tc.cardBg }]}><Text style={[styles.langTagText, { color: tc.mutedText }]}>{l}</Text></View>
              ))}
            </View>
          </View>
 
          <TouchableOpacity
            style={styles.dispatchBtn}
            onPress={() => setBroadcastSent(true)}
            activeOpacity={0.8}
          >
            <Send size={22} color="#fff" />
            <Text style={styles.dispatchText}>Dispatch Alerts</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[glassCard, styles.voiceBtn, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
            <Volume2 size={16} color={tc.mutedText} />
            <Text style={[styles.voiceBtnText, { color: tc.mutedText }]}>Preview Voice Message</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* RADIO tab */}
      {activeTab === 'RADIO' && (
        <View style={{ alignItems: 'center', paddingVertical: 32, gap: 14 }}>
          <View style={styles.radioCircle}>
            <View style={styles.radioPing} />
            <Radio size={36} color="#34D399" />
          </View>
          <Text style={styles.radioTitle}>HF Radio Mesh</Text>
          <Text style={styles.radioSub}>Connecting to Pakistan Emergency HF Band...</Text>
        </View>
      )}

      {/* Global Status HUD */}
      <View style={[glassCard, styles.hudCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={18} color='#34D399' />
            <Text style={[styles.hudTitle, { color: tc.text }]}>Active Responders</Text>
          </View>
          <Text style={[styles.hudRadius, { color: tc.text }]}>12.4 Km Radius</Text>
        </View>
        <View style={{ flexDirection: 'row' }}>
          {[1, 2, 3, 4, 5].map(i => (
            <View key={i} style={[styles.responder, { marginLeft: i > 1 ? -12 : 0 }]}>
              <Text style={styles.responderText}>{String.fromCharCode(64 + i)}</Text>
            </View>
          ))}
          <View style={[styles.responder, { marginLeft: -12, backgroundColor: '#10B981' }]}>
            <Text style={[styles.responderText, { color: '#fff' }]}>+8</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 130, gap: 16 },
  subLabel: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: '#34D399', textTransform: 'uppercase', letterSpacing: 2 },
  title: { fontFamily: 'Orbitron_700Bold', fontSize: 22, color: '#fff' },
  safetyCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 24, gap: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  safetyIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  safetyLabel: { fontFamily: 'Inter_400Regular', fontSize: 13, fontWeight: '700', color: '#fff', textTransform: 'uppercase' },
  safetyMeta: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.45)', marginTop: 2 },
  safetyBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  safetyBtnText: { fontFamily: 'Inter_400Regular', fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  tabRow: { flexDirection: 'row', gap: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)', paddingBottom: 8 },
  tabBtn: { flex: 1, alignItems: 'center', paddingBottom: 12 },
  tabText: { fontFamily: 'Inter_400Regular', fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: 2 },
  tabUnderline: { position: 'absolute', bottom: 0, left: 0, height: 2, backgroundColor: colors.emergencyBlue, borderRadius: 1 },
  sectionLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' },
  addBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  contactCard: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 24, gap: 0 },
  contactAvatar: { width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.07)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  contactInitial: { fontFamily: 'Inter_400Regular', fontSize: 16, fontWeight: '700', color: '#fff' },
  onlineDot: { position: 'absolute', bottom: -2, right: -2, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: colors.bgDark },
  contactName: { fontFamily: 'Inter_400Regular', fontSize: 13, fontWeight: '700', color: '#fff' },
  contactRole: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', marginTop: 1 },
  contactPhone: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 10, color: 'rgba(255,255,255,0.5)', marginTop: 2 },
  callBtn: { padding: 12, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  broadcastRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(52,211,153,0.2)' },
  broadcastTitle: { fontFamily: 'Inter_400Regular', fontSize: 11, fontWeight: '700', color: '#34D399' },
  broadcastTime: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 8, color: 'rgba(255,255,255,0.3)' },
  broadcastDesc: { fontFamily: 'Inter_400Regular', fontSize: 10, color: 'rgba(255,255,255,0.5)', marginTop: 2 },
  warningBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(249,115,22,0.12)', borderWidth: 1, borderColor: 'rgba(249,115,22,0.3)', borderRadius: 14, padding: 10 },
  warningText: { fontFamily: 'Inter_400Regular', fontSize: 11, fontWeight: '700', color: '#F97316', textTransform: 'uppercase' },
  broadcastMsg: { fontFamily: 'Inter_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.75)', lineHeight: 20, fontStyle: 'italic' },
  langTag: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 8 },
  langTagText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 8, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' },
  dispatchBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#10B981', borderRadius: 24, paddingVertical: 18, shadowColor: '#10B981', shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  dispatchText: { fontFamily: 'Orbitron_700Bold', fontSize: 15, color: '#fff', textTransform: 'uppercase' },
  voiceBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  voiceBtnText: { fontFamily: 'Inter_400Regular', fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase' },
  radioCircle: { width: 88, height: 88, borderRadius: 44, borderWidth: 2, borderColor: 'rgba(52,211,153,0.2)', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  radioPing: { position: 'absolute', inset: 0, width: '100%', height: '100%', borderRadius: 44, borderWidth: 2, borderColor: '#34D399', opacity: 0.15 },
  radioTitle: { fontFamily: 'Inter_400Regular', fontSize: 16, fontWeight: '700', color: '#34D399', textTransform: 'uppercase', letterSpacing: 2 },
  radioSub: { fontFamily: 'Inter_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.4)' },
  hudCard: { padding: 20, borderRadius: 24, marginBottom: 10 },
  hudTitle: { fontFamily: 'Inter_400Regular', fontSize: 12, fontWeight: '700', color: '#fff', textTransform: 'uppercase' },
  hudRadius: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 11, color: '#34D399', textDecorationLine: 'underline' },
  responder: { width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: colors.bgDark, backgroundColor: '#1E293B', alignItems: 'center', justifyContent: 'center' },
  responderText: { fontFamily: 'Inter_400Regular', fontSize: 10, fontWeight: '700', color: '#fff' },
});
