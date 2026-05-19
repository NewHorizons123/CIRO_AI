import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Animated, Linking, Alert, ActivityIndicator,
} from 'react-native';
import {
  Users, MessageSquare, Radio, ShieldCheck, Plus, Send,
  CheckCircle2, AlertTriangle, Volume2, Heart, Power, VolumeX,
} from 'lucide-react-native';
import { Audio } from 'expo-av';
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

const EMERGENCY_NEWS: Record<string, Record<string, { title: string; desc: string }>> = {
  FLOOD: {
    en: { title: "🌊 SECTOR D MONSOON FLASH FLOOD WARNING", desc: "Monsoon surge approaching. Water level has crossed 14 feet. Evacuation highly recommended immediately." },
    ur: { title: "🌊 سیکٹر ڈی مون سون سیلاب کی وارننگ", desc: "سیلابی ریلہ قریب آ رہا ہے۔ پانی کی سطح 14 فٹ سے تجاوز کر چکی ہے۔ فوری انخلا کی سفارش کی جاتی ہے۔" },
    sd: { title: "🌊 سيڪٽر ڊي مون سون ٻوڏ جي وارننگ", desc: "ٻوڏ جو ريلو ويجهو اچي رهيو آهي. پاڻي جي سطح 14 فٽ کان وڌي وئي آهي. فوري طور تي علائقو خالي ڪرڻ جي صلاح ڏجي ٿي." },
    pa: { title: "🌊 سیکٹر ڈی مون سون ہڑھ دی وارننگ", desc: "ہڑھ دا پانی نیڑے آ رہا اے۔ پانی دی سطح 14 فٹ توں اچی ہو گئی اے۔ فوراً تھاں خالی کرن دی سفارش کیتی جاندی اے۔" },
    ps: { title: "🌊 د سیکټر ډي مونسون سیلاب خبرداری", desc: "د سیلاب اوبه رانږدې کیږي. د اوبو کچه ۱۴ فوټو څخه اوښتې ده. سمدستي د سیمې خالي کولو سپارښتنه کیږي." },
    skr: { title: "🌊 سیکٹر ڈی مون سون بوڈ دی دڑکی", desc: "بوڈ دا پانی نیڑے آوندا پئے۔ پانی دی سطح 14 فٹ توں اچی تھی گئی اے۔ فوراً تھاں خالی کرن دی صلاح ڈتی ویندی اے۔" }
  },
  LANDSLIDE: {
    en: { title: "⛰️ MOUNTAIN SECTOR B LANDSLIDE BLOCKAGE", desc: "Critical landslide reported near Sukkur-Quetta highway. Sector fully blocked. Avoid mountain passes." },
    ur: { title: "⛰️ پہاڑی سیکٹر بی لینڈ سلائیڈ بلاکیج", desc: "سکھر کوئٹہ ہائی وے کے قریب شدید لینڈ سلائیڈ کی اطلاع ہے۔ سیکٹر مکمل طور پر بلاک ہے۔ پہاڑی راستوں سے گریز کریں۔" },
    sd: { title: "⛰️ جبل سيڪٽر بي لينڊ سلائيڊ بلاڪيج", desc: "سکر ڪوئيٽا هاءِ وي ويجهو لينڊ سلائيڊ جي رپورٽ آهي. رستو مڪمل بند آهي. جبلن جي رستن کان پاسو ڪريو." },
    pa: { title: "⛰️ پہاڑی سیکٹر بی لینڈ سلائیڈ بلاکیج", desc: "سکھر کوئٹہ ہائی وے دے نیڑے لینڈ سلائیڈ دی اطلاع اے۔ سڑک پوری بند اے۔ پہاڑی رستیاں توں پاسہ کرو۔" },
    ps: { title: "⛰️ د غره سیکټر بي غره ښوېدنې بندښت", desc: "د سکر کویټې لویې لارې ته څېرمه د غره ښوېدنې خبر ورکړل شوی دی. لاره په بشپړ ډول بنده ده. له غره ایزو لارو ډډه وکړئ." },
    skr: { title: "⛰️ پہاڑی سیکٹر بی لینڈ سلائیڈ بلاکیج", desc: "سکھر کوئٹہ ہائی وے دے نیڑے لینڈ سلائیڈ دے خبر ملی اے۔ سڑک پوری بند اے۔ پہاڑی رستیاں توں پرے رہو۔" }
  },
  DAM: {
    en: { title: "🚨 RURAL SECTOR G RESIDUAL DAM BREACH ADVISORY", desc: "Upstream reservoir breach detected. High velocity outflow expected. Low-lying villages must relocate now." },
    ur: { title: "🚨 دیہی سیکٹر جی ڈیم ٹوٹنے کی ایڈوائزری", desc: "پانی کے ذخیرے میں دراڑ کی نشاندہی ہوئی ہے۔ تیز بہاؤ متوقع ہے۔ نشیبی دیہات کے لوگ فوری محفوظ مقامات پر منتقل ہو جائیں۔" },
    sd: { title: "🚨 ڳوٺاڻي سيڪٽر جي ڊيم ٽٽڻ جي ايڊوائيزري", desc: "پاڻي جي ذخيري ۾ ڏار پئجي ويو آهي. تيز وهڪري جو امڪان آهي. هيٺانهين علائقن وارا ماڻهو فوري طور محفوظ هنڌن ڏانهن منتقل ٿين." },
    pa: { title: "🚨 پینڈو سیکٹر جی ڈیم ٹٹن دی ایڈوائزری", desc: "پانی دے ذخیرے وچ دراڑ پے گئی اے۔ تیز بہاؤ دی توقع اے۔ نیویں پنڈاں دے لوگ فوراً محفوظ تھاں تے چلے جان۔" },
    ps: { title: "🚨 د کلیوالي سیکټر جي بند د ماتیدو خبرداری", desc: "د اوبو په بند کې درز موندل شوی دی. د اوبو د تیز بهیر تمه کیږي. د ټیټو سیمو اوسیدونکي باید سمدستي خوندي ځایونو ته انتقال شي." },
    skr: { title: "🚨 روہی سیکٹر جی ڈیم ٹٹن دی دڑکی", desc: "پانی دے ڈیم اچ تریڑ آ گئی اے۔ تیز وہا متوقع اے۔ نیویاں جھوکاں والے لوک فوراً بچی ہوئی تھاں تے لڈ ونجن۔" }
  }
};

export default function EmergencyCommunication() {
  const { t, theme, lang } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const { profile } = useUserContext();
  const [activeTab, setActiveTab] = useState<'CIRCLE' | 'BROADCAST' | 'RADIO' | 'VOLUNTEERS'>('CIRCLE');
  const [broadcastSent, setBroadcastSent] = useState(false);
  const [isSafe, setIsSafe] = useState(false);

  // Radio Receiver States
  const [fmPower, setFmPower] = useState(false);
  const [frequency, setFrequency] = useState(98.8);
  const [activeOverride, setActiveOverride] = useState<'NONE' | 'FLOOD' | 'LANDSLIDE' | 'DAM'>('NONE');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  // Volunteers states
  const [isRegistered, setIsRegistered] = useState(false);
  const [activeSkill, setActiveSkill] = useState('Water Rescue');

  const tabUnderlineX = useRef(new Animated.Value(0)).current;
  const tabOrder: Array<'CIRCLE' | 'BROADCAST' | 'RADIO' | 'VOLUNTEERS'> = ['CIRCLE', 'BROADCAST', 'RADIO', 'VOLUNTEERS'];
  const [rowWidth, setRowWidth] = useState(0);

  const soundRef = useRef<Audio.Sound | null>(null);

  const stopSound = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
    } catch (e) {
      console.log('Error stopping radio sound', e);
    }
  };

  const playSound = async () => {
    try {
      await stopSound();
      if (!fmPower || !isAudioPlaying) return;

      const sourceUri = activeOverride !== 'NONE'
        ? 'https://www.soundjay.com/buttons/sounds/beep-07.mp3' // Emergency alert beep loop
        : 'https://www.soundjay.com/misc/sounds/radio-static-1.mp3'; // Standard radio white noise

      const { sound } = await Audio.Sound.createAsync(
        { uri: sourceUri },
        { shouldPlay: true, isLooping: true, volume: 0.25 }
      );
      soundRef.current = sound;
    } catch (e) {
      console.log('Error playing radio sound', e);
    }
  };

  useEffect(() => {
    playSound();
    return () => {
      stopSound();
    };
  }, [fmPower, isAudioPlaying, activeOverride]);

  const handleTabChange = (tab: typeof activeTab) => {
    setActiveTab(tab);
    if (rowWidth > 0) {
      Animated.timing(tabUnderlineX, {
        toValue: tabOrder.indexOf(tab) * (rowWidth / 4),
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

  // Animated visualizer waves
  const waveAnims = useRef(Array.from({ length: 15 }, () => new Animated.Value(0.15))).current;
  useEffect(() => {
    if (fmPower) {
      const loops = waveAnims.map((anim) => {
        return Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: 0.3 + Math.random() * 0.7,
              duration: 300 + Math.random() * 400,
              useNativeDriver: false
            }),
            Animated.timing(anim, {
              toValue: 0.15,
              duration: 300 + Math.random() * 400,
              useNativeDriver: false
            })
          ])
        );
      });
      loops.forEach(l => l.start());
      return () => {
        loops.forEach(l => l.stop());
      };
    } else {
      waveAnims.forEach(anim => anim.setValue(0.15));
    }
  }, [fmPower]);

  const handleAcceptVolunteerWork = (oppTitle: string) => {
    Alert.alert(
      "🤝 Mobilization Successful",
      `Thank you! You have accepted the assignment:\n"${oppTitle}"\n\nYour active status signal has been broadcast to surrounding coordination meshes. Responders in your sector have been notified.`,
      [{ text: "LOCKED IN", style: "default" }]
    );
  };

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
            <Text style={[styles.tabText, activeTab === tab ? { color: tc.text } : { color: tc.mutedText }, { fontSize: 8 }]}>{tab}</Text>
          </TouchableOpacity>
        ))}
        <Animated.View style={[styles.tabUnderline, { width: rowWidth / 4, transform: [{ translateX: tabUnderlineX }] }]} />
      </View>

      {/* CIRCLE tab */}
      {activeTab === 'CIRCLE' ? (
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
      ) : null}

      {/* BROADCAST tab */}
      {activeTab === 'BROADCAST' ? (
        <View style={{ gap: 14 }}>
          {broadcastSent ? broadcastRows.map((row, i) => (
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
          )) : null}          <View style={[glassCard, { padding: 20, borderRadius: 28, gap: 12, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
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
      ) : null}

      {/* RADIO tab */}
      {activeTab === 'RADIO' ? (
        <View style={{ gap: 16, width: '100%' }}>
          
          {/* POWER TOGGLE HUD */}
          <View style={[glassCard, { padding: 16, borderRadius: 24, backgroundColor: tc.cardBg, borderColor: tc.cardBorder, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={[styles.powerIndicatorCircle, { backgroundColor: fmPower ? '#34D399' : colors.emergencyRed }]}>
                <Radio size={20} color="#fff" />
              </View>
              <View>
                <Text style={[styles.radioTitleText, { color: tc.text }]}>{t('fm_radio')}</Text>
                <Text style={[styles.radioSubtext, { color: fmPower ? '#34D399' : tc.mutedText }]}>
                  {fmPower ? `${t('active_station')}: ${frequency.toFixed(1)} MHz` : t('static_noise')}
                </Text>
              </View>
            </View>
            <TouchableOpacity 
              style={[styles.powerBtn, { backgroundColor: fmPower ? 'rgba(52,211,153,0.15)' : 'rgba(239,68,68,0.15)', borderColor: fmPower ? '#34D399' : colors.emergencyRed }]}
              onPress={() => {
                const next = !fmPower;
                setFmPower(next);
                setIsAudioPlaying(next);
              }}
              activeOpacity={0.7}
            >
              <Power size={20} color={fmPower ? '#34D399' : colors.emergencyRed} />
            </TouchableOpacity>
          </View>

          {!fmPower ? (
            <View style={[glassCardDark, { padding: 32, borderRadius: 28, alignItems: 'center', gap: 14, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center' }}>
                <VolumeX size={28} color={tc.mutedText} />
              </View>
              <Text style={{ fontFamily: 'Orbitron_700Bold', fontSize: 13, color: tc.mutedText, letterSpacing: 1.5, textTransform: 'uppercase' }}>Receiver Powered Down</Text>
              <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 10, color: tc.fadedText, textAlign: 'center', lineHeight: 14 }}>Turn on FM Radio power to stream local warning networks and simulated rescue broadcasts.</Text>
            </View>
          ) : (
            <>
              {/* EMERGENCY OVERRIDE BEACON */}
              {activeOverride !== 'NONE' ? (
                <View style={[styles.overrideBanner, { backgroundColor: `${colors.emergencyRed}20`, borderColor: colors.emergencyRed }]}>
                  <View style={[styles.alertDot, { backgroundColor: colors.emergencyRed }]} />
                  <Text style={styles.overrideBannerText}>{t('critical_override')}</Text>
                </View>
              ) : null}

              {/* STATIONS DIAL PANEL */}
              <View style={[glassCardDark, { padding: 20, borderRadius: 28, gap: 16, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
                
                {/* Visual Audio Waveform */}
                <View style={styles.waveContainer}>
                  {waveAnims.map((anim, i) => {
                    const barHeight = anim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['5%', '100%']
                    });
                    const color = activeOverride !== 'NONE' ? colors.emergencyRed : '#34D399';
                    return (
                      <Animated.View 
                        key={i} 
                        style={[
                          styles.waveIndicatorBar, 
                          { 
                            height: barHeight, 
                            backgroundColor: color,
                            opacity: activeOverride !== 'NONE' ? 0.9 : 0.7 
                          }
                        ]} 
                      />
                    );
                  })}
                </View>

                {/* Tuner Screen HUD */}
                <View style={{ alignItems: 'center', paddingVertical: 10 }}>
                  <Text style={styles.tunerFreq}>{frequency.toFixed(1)}</Text>
                  <Text style={[styles.tunerStationText, { color: activeOverride !== 'NONE' ? colors.emergencyRed : '#34D399' }]}>
                    {activeOverride !== 'NONE' 
                      ? `${t('emergency_broadcast')} (98.8)` 
                      : frequency === 92.4 
                        ? 'Sindh Relief Network' 
                        : frequency === 98.8 
                          ? 'Govt Emergency Alert' 
                          : frequency === 101.0 
                            ? 'PMD Weather Stream' 
                            : 'Static Noise Channels'}
                  </Text>
                </View>

                {/* Dial Tuner Slider Controller */}
                <View style={{ width: '100%', height: 40, position: 'relative', justifyContent: 'center' }}>
                  
                  {/* Horizontal visual slider */}
                  <View style={{ height: 2, backgroundColor: 'rgba(255,255,255,0.1)', width: '100%' }} />
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', position: 'absolute', width: '100%', paddingHorizontal: 10 }}>
                    {/* Tick lines */}
                    {Array.from({ length: 11 }).map((_, i) => (
                      <View key={i} style={{ width: 1, height: i % 5 === 0 ? 12 : 6, backgroundColor: 'rgba(255,255,255,0.2)' }} />
                    ))}
                  </View>

                  {/* Active slider thumb */}
                  <View 
                    style={[
                      styles.sliderThumb, 
                      { 
                        left: `${((frequency - 87.5) / (108.0 - 87.5)) * 100}%`,
                        backgroundColor: activeOverride !== 'NONE' ? colors.emergencyRed : '#34D399'
                      }
                    ]} 
                  />
                </View>

                {/* Step tuning controls */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                  <TouchableOpacity 
                    style={[styles.tunerStepBtn, { flex: 1, backgroundColor: tc.cardBg, borderColor: tc.cardBorder, alignItems: 'center' }]}
                    onPress={() => {
                      if (activeOverride !== 'NONE') return;
                      setFrequency(prev => Math.max(87.5, prev - 0.1));
                    }}
                  >
                    <Text style={{ fontFamily: 'Orbitron_700Bold', fontSize: 13, color: tc.text }}>- 0.1 MHz</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.tunerStepBtn, { flex: 1, backgroundColor: tc.cardBg, borderColor: tc.cardBorder, alignItems: 'center' }]}
                    onPress={() => {
                      if (activeOverride !== 'NONE') return;
                      setFrequency(prev => Math.min(108.0, prev + 0.1));
                    }}
                  >
                    <Text style={{ fontFamily: 'Orbitron_700Bold', fontSize: 13, color: tc.text }}>+ 0.1 MHz</Text>
                  </TouchableOpacity>
                </View>

                {/* Station Presets buttons */}
                <View style={{ gap: 8 }}>
                  <Text style={{ fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: tc.mutedText, textTransform: 'uppercase', letterSpacing: 1 }}>Station Presets</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {[92.4, 98.8, 101.0].map(preset => (
                      <TouchableOpacity 
                        key={preset} 
                        style={[
                          styles.presetBtn, 
                          { 
                            backgroundColor: frequency === preset ? 'rgba(52,211,153,0.1)' : tc.cardBg, 
                            borderColor: frequency === preset ? '#34D399' : tc.cardBorder 
                          }
                        ]}
                        onPress={() => {
                          if (activeOverride !== 'NONE') return;
                          setFrequency(preset);
                        }}
                      >
                        <Text style={{ fontFamily: 'Orbitron_700Bold', fontSize: 11, color: frequency === preset ? '#34D399' : tc.text }}>{preset.toFixed(1)}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

              </View>

              {/* OVERRIDE SCENARIO BROADCASTER INTERFACES */}
              <View style={[glassCard, { padding: 18, borderRadius: 28, gap: 12, backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
                
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Volume2 size={18} color={activeOverride !== 'NONE' ? colors.emergencyRed : colors.emergencyOrange} />
                  <Text style={{ fontFamily: 'Orbitron_700Bold', fontSize: 11, color: activeOverride !== 'NONE' ? colors.emergencyRed : tc.text, letterSpacing: 1 }}>
                    {activeOverride !== 'NONE' ? 'OVERRIDE NEWS FEED' : 'EMERGENCY SIMULATOR'}
                  </Text>
                </View>

                {activeOverride !== 'NONE' ? (
                  <View style={{ gap: 10 }}>
                    <View style={{ padding: 12, borderRadius: 16, backgroundColor: 'rgba(239,68,68,0.06)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.15)' }}>
                      <Text style={{ fontFamily: 'Orbitron_700Bold', fontSize: 11, color: colors.emergencyRed, letterSpacing: 0.5 }}>
                        {EMERGENCY_NEWS[activeOverride][lang]?.title || EMERGENCY_NEWS[activeOverride]['en'].title}
                      </Text>
                      <Text style={[styles.broadcastMsgContent, { color: tc.subText, marginTop: 6, fontStyle: 'italic', lineHeight: 16 }]}>
                        "{EMERGENCY_NEWS[activeOverride][lang]?.desc || EMERGENCY_NEWS[activeOverride]['en'].desc}"
                      </Text>
                    </View>
                    
                    {/* Play audio simulation toggle */}
                    <TouchableOpacity 
                      style={{ 
                        flexDirection: 'row', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        gap: 8, 
                        paddingVertical: 10, 
                        borderRadius: 14, 
                        backgroundColor: isAudioPlaying ? 'rgba(52,211,153,0.12)' : 'rgba(255,255,255,0.05)', 
                        borderWidth: 1, 
                        borderColor: isAudioPlaying ? '#34D399' : 'rgba(255,255,255,0.08)' 
                      }}
                      onPress={() => setIsAudioPlaying(!isAudioPlaying)}
                    >
                      <Volume2 size={16} color={isAudioPlaying ? '#34D399' : tc.mutedText} />
                      <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 10, fontWeight: '700', color: isAudioPlaying ? '#34D399' : tc.mutedText, textTransform: 'uppercase' }}>
                        {isAudioPlaying ? 'Mute Simulated Audio' : 'Play Simulated Audio'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 10, color: tc.mutedText, lineHeight: 14 }}>
                    Use the developer simulation board below to trigger unwanted situations and verify immediate broadcasting alerts over rural radio frequencies.
                  </Text>
                )}

              </View>

              {/* EMERGENCIES SIMULATION PANEL FOR REMOTE AREA BROADCAST */}
              <View style={[glassCard, { padding: 16, borderRadius: 28, gap: 10, backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
                <Text style={{ fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: tc.mutedText, textTransform: 'uppercase', letterSpacing: 1 }}>Developer Inject Overrides</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {[
                    { key: 'FLOOD', label: 'Monsoon Flood' },
                    { key: 'LANDSLIDE', label: 'Landslip Block' },
                    { key: 'DAM', label: 'Dam Breach' }
                  ].map(scenario => {
                    const active = activeOverride === scenario.key;
                    return (
                      <TouchableOpacity
                        key={scenario.key}
                        style={[
                          styles.scenarioBtn,
                          { 
                            flex: 1,
                            backgroundColor: active ? `${colors.emergencyRed}20` : tc.cardBgDark,
                            borderColor: active ? colors.emergencyRed : tc.cardBorder
                          }
                        ]}
                        onPress={() => {
                          if (active) {
                            setActiveOverride('NONE');
                            setIsAudioPlaying(false);
                          } else {
                            setActiveOverride(scenario.key as any);
                            setFmPower(true);
                            setFrequency(98.8); // Auto set frequency to emergency override band when override active
                            setIsAudioPlaying(true);
                          }
                        }}
                      >
                        <Text style={{ 
                          fontFamily: 'Inter_400Regular', 
                          fontSize: 10, 
                          color: active ? colors.emergencyRed : tc.mutedText,
                          fontWeight: '700'
                        }}>
                          {scenario.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </>
          )}
        </View>
      ) : null}

      {/* VOLUNTEERS tab */}
      {activeTab === 'VOLUNTEERS' ? (
        <View style={{ gap: 14 }}>
          {/* Volunteer Status Header */}
          <View style={[glassCardDark, styles.volunteerRegCard, { backgroundColor: isRegistered ? 'rgba(236,72,153,0.1)' : tc.cardBgDark, borderColor: isRegistered ? 'rgba(236,72,153,0.3)' : tc.cardBorder }]}>
            <Heart size={26} color="#EC4899" fill={isRegistered ? "#EC4899" : "transparent"} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.volunteerRegTitle, { color: tc.text }]}>
                {isRegistered ? 'Active Volunteer Duty' : 'Mobilization Mesh'}
              </Text>
              <Text style={[styles.volunteerRegSub, { color: tc.mutedText }]}>
                {isRegistered 
                  ? 'Your location & skill tags are actively advertised to nearby response nests.' 
                  : 'Register as an emergency volunteer to support local search & rescue units.'}
              </Text>
            </View>
            <TouchableOpacity 
              style={[styles.volunteerRegBtn, { backgroundColor: isRegistered ? 'transparent' : '#EC4899', borderColor: isRegistered ? 'rgba(236,72,153,0.5)' : '#EC4899' }]}
              onPress={() => {
                setIsRegistered(!isRegistered);
                if (!isRegistered) {
                  Alert.alert(
                    "❤️ Registered as Volunteer",
                    `Success! You are now registered under specialized role: "${activeSkill}". Your coordinates are securely shared with rescue dispatchers.`,
                    [{ text: "Understood", style: "default" }]
                  );
                }
              }}
            >
              <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 10, fontWeight: '700', color: isRegistered ? '#EC4899' : '#fff' }}>
                {isRegistered ? 'Stand Down' : 'Activate Signal'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Skill Selector if not active */}
          {!isRegistered ? (
            <View style={[glassCard, { padding: 16, borderRadius: 20, backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
              <Text style={[styles.sectionLabel, { color: tc.text, marginBottom: 12 }]}>Choose Your Specialization</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {['Water Rescue', 'First Aid & Medical', 'Ration & Logistics', 'Comms Mesh Setup', 'Urdu/Sindhi Translation'].map(skill => {
                  const selected = activeSkill === skill;
                  return (
                    <TouchableOpacity 
                      key={skill} 
                      style={[styles.skillChip, selected ? { backgroundColor: '#EC4899', borderColor: '#EC4899' } : { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
                      onPress={() => setActiveSkill(skill)}
                    >
                      <Text style={[styles.skillChipText, { color: selected ? '#fff' : tc.mutedText }]}>{skill}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Live Volunteer Opportunities in Sindh/Pakistan */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <Text style={[styles.sectionLabel, { color: tc.mutedText }]}>Live Mobilization Alerts (Sindh)</Text>
            <View style={styles.livePillGreen}>
              <Text style={styles.livePillTextGreen}>4 ACTIVE NEST PINGS</Text>
            </View>
          </View>

          {[
            { id: 1, title: '🌊 Water Rescue Support', desc: 'Need 4 volunteers with water-boots for ration dispatch in Sukkur, Pir Goth sector.', urgency: 'CRITICAL', volunteers: 2, limit: 4 },
            { id: 2, title: '🩺 Relief Medical Camp', desc: 'Seeking First Aid trained members to support PMD health node in Khairpur.', urgency: 'HIGH', volunteers: 5, limit: 6 },
            { id: 3, title: '🗣️ Language Translation Support', desc: 'Translators required (Urdu/Sindhi) for relief registration forms.', urgency: 'MEDIUM', volunteers: 1, limit: 2 },
            { id: 4, title: '🔌 HF Mesh Antenna Deployment', desc: 'Volunteer tech crew needed to deploy local radio setups in rural flood zones.', urgency: 'STANDBY', volunteers: 0, limit: 3 }
          ].map(op => (
            <View key={op.id} style={[glassCard, styles.opCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={[styles.opTitle, { color: tc.text }]}>{op.title}</Text>
                  <Text style={[styles.opDesc, { color: tc.subText }]}>{op.desc}</Text>
                </View>
                <View style={[styles.urgencyBadge, { backgroundColor: op.urgency === 'CRITICAL' ? `${colors.emergencyRed}20` : op.urgency === 'HIGH' ? `${colors.emergencyOrange}20` : 'rgba(255,255,255,0.06)' }]}>
                  <Text style={[styles.urgencyText, { color: op.urgency === 'CRITICAL' ? colors.emergencyRed : op.urgency === 'HIGH' ? colors.emergencyOrange : tc.mutedText }]}>{op.urgency}</Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' }}>
                <Text style={[styles.opCounter, { color: tc.fadedText }]}>
                  {op.volunteers}/{op.limit} Volunteers Registered
                </Text>
                <TouchableOpacity 
                  style={[styles.opBtn, { backgroundColor: '#EC4899' }]}
                  onPress={() => handleAcceptVolunteerWork(op.title)}
                >
                  <Text style={styles.opBtnText}>Accept & Mobilize</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      ) : null}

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
  tabRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)', paddingBottom: 8 },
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

  // New Volunteer Mobilization Styles
  volunteerRegCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 24, gap: 14, borderWidth: 1 },
  volunteerRegTitle: { fontFamily: 'Inter_400Regular', fontSize: 13, fontWeight: '700', textTransform: 'uppercase' },
  volunteerRegSub: { fontFamily: 'Inter_400Regular', fontSize: 10, lineHeight: 14, marginTop: 2 },
  volunteerRegBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  skillChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  skillChipText: { fontFamily: 'Inter_400Regular', fontSize: 10, fontWeight: '700' },
  livePillGreen: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: 'rgba(52,211,153,0.12)', borderWidth: 1, borderColor: 'rgba(52,211,153,0.3)', borderRadius: 999 },
  livePillTextGreen: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 8, color: '#34D399', fontWeight: '700' },
  opCard: { padding: 18, borderRadius: 24, marginBottom: 4 },
  opTitle: { fontFamily: 'Inter_400Regular', fontSize: 12, fontWeight: '700' },
  opDesc: { fontFamily: 'Inter_400Regular', fontSize: 10, lineHeight: 14, marginTop: 4 },
  opCounter: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9 },
  opBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  opBtnText: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700', color: '#fff', textTransform: 'uppercase' },
  urgencyBadge: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  urgencyText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 8, fontWeight: '700' },

  // New FM Radio Styles
  powerIndicatorCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  radioTitleText: { fontFamily: 'Orbitron_700Bold', fontSize: 13, fontWeight: '700', letterSpacing: 1 },
  radioSubtext: { fontFamily: 'Inter_400Regular', fontSize: 10, marginTop: 2 },
  powerBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  overrideBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10, borderRadius: 16, borderWidth: 1, width: '100%' },
  overrideBannerText: { fontFamily: 'Orbitron_700Bold', fontSize: 11, color: colors.emergencyRed, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase' },
  alertDot: { width: 8, height: 8, borderRadius: 4 },
  waveContainer: { flexDirection: 'row', height: 44, alignItems: 'center', justifyContent: 'center', gap: 6, marginVertical: 6 },
  waveIndicatorBar: { width: 6, height: '100%', borderRadius: 3 },
  tunerFreq: { fontFamily: 'Orbitron_700Bold', fontSize: 32, color: '#fff' },
  tunerStationText: { fontFamily: 'Inter_400Regular', fontSize: 12, fontWeight: '700', marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'center' },
  tunerStepBtn: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  sliderThumb: { position: 'absolute', width: 6, height: 28, top: 6, borderRadius: 3, marginLeft: -3 },
  presetBtn: { flex: 1, paddingVertical: 8, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  scenarioBtn: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  broadcastMsgContent: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 18, fontStyle: 'italic' },
  secIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
});
