import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Animated, Platform,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import {
  Terminal, Activity, ShieldAlert, Zap, Database, Bell, BarChart3,
  Bot, CheckCircle2, Send, Code, Loader2,
} from 'lucide-react-native';
import { colors, getThemeColors } from '../constants/colors';
import { glassCard, glassCardDark } from '../constants/styles';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import { useOrchestrationEngine } from '../hooks/useOrchestrationEngine';

const LOCAL_TEXTS: Record<string, Record<string, string>> = {
  distributed_intel: {
    en: "Distributed Intelligence",
    ur: "تقسیم شدہ ذہانت",
    sd: "ورهايل ذهانت",
    pa: "تقسیم شدہ ذہانت",
    ps: "ویشل شوی هوش",
    skr: "ونڈی ہوئی ذہانت"
  },
  neural_orchestrator: {
    en: "NEURAL ORCHESTRATOR",
    ur: "نیورل آرکیسٹریٹر",
    sd: "نيورل آرڪسٽريٽر",
    pa: "نیورل آرکیسٹریٹر",
    ps: "نیورل آرکیسٹریټر",
    skr: "نیورل آرکیسٹریٹر"
  },
  incident_context: {
    en: "Incident Context Input",
    ur: "واقعہ کا سیاق و سباق درج کریں",
    sd: "حادثي جو پس منظر داخل ڪريو",
    pa: "حادثے دا سیاق و سباق پاؤ",
    ps: "د پېښې د متن داخلول",
    skr: "حادثے دا سیاق و سباق پاؤ"
  },
  enter_crisis: {
    en: "Enter crisis details...",
    ur: "بحران کی تفصیلات درج کریں...",
    sd: "بحران جا تفصيل داخل ڪريو...",
    pa: "بحران دی تفصیل پاؤ...",
    ps: "د بحران توضیحات دننه کړئ...",
    skr: "بحران دی تفصیل پاؤ..."
  },
  live_execution: {
    en: "Live Execution Logs",
    ur: "لائیو عمل درآمد لاگز",
    sd: "لائيو عملدرآمد لاگز",
    pa: "لائیو عمل درآمد لاگز",
    ps: "د ریښتیني وخت پروسې لاګونه",
    skr: "لائیو عمل درآمد لاگز"
  },
  agent_output: {
    en: "Agent Output JSON",
    ur: "ایجنٹ آؤٹ پٹ JSON",
    sd: "ايجنٽ آئوٽ پٽ JSON",
    pa: "ایجنٹ آؤٹ پٹ JSON",
    ps: "د اجنټ محصول JSON",
    skr: "ایجنٹ آؤٹ پٹ JSON"
  },
  execute_pipeline: {
    en: "Execute Live Pipeline",
    ur: "لائیو پائپ لائن چلائیں",
    sd: "لائيو پائيپ لائين هلايو",
    pa: "لائیو پائپ لائن چلاؤ",
    ps: "ژوندۍ پایپ لاین پرمخ بوځئ",
    skr: "لائیو پائپ لائن چلاؤ"
  },
  processing: {
    en: "Processing Pipeline...",
    ur: "پائپ لائن پروسیس ہو رہی ہے...",
    sd: "پائيپ لائين تي ڪم هلي پيو...",
    pa: "پائپ لائن پروسیس ہو رہی اے۔..",
    ps: "پایپ لاین پروسس کیږي...",
    skr: "پائپ لائن پروسیس تھیندی پئی اے۔.."
  },
  default_incident: {
    en: "Urban flooding in Karachi East. 4 sectors submerged. Verify SOS signals.",
    ur: "کراچی ایسٹ میں شہری سیلاب۔ 4 سیکٹر زیر آب آگئے۔ SOS سگنلز کی تصدیق کریں۔",
    sd: "ڪراچي ايسٽ ۾ شهري ٻوڏ. 4 سيڪٽر پاڻي هيٺ اچي ويا. SOS سگنلن جي تصديق ڪريو.",
    pa: "کراچی ایسٹ وچ شہری ہڑھ۔ 4 سیکٹر پانی وچ ڈوب گئے۔ SOS سگنلز دی تصدیق کرو۔",
    ps: "په ختیځ کراچۍ کې ښاري سیلاب. ۴ سکټورونه ډوب شول. د SOS نښې تایید کړئ.",
    skr: "کراچی ایسٹ وچ شہری ہڑھ۔ 4 سیکٹر پانی وچ ڈوب گئے۔ SOS سگنلز دی تصدیق کرو۔"
  }
};

const AGENT_TRANSLATIONS: Record<string, Record<string, { name: string; desc: string }>> = {
  ingestion: {
    en: { name: 'Ingestion Agent', desc: 'Scanning SOS radio frequencies and social pings.' },
    ur: { name: 'انجیسشن ایجنٹ', desc: 'SOS ریڈیو فریکوئنسی اور سوشل پنگز کو اسکین کر رہا ہے۔' },
    sd: { name: 'انجسشن ايجنٽ', desc: 'SOS ريڊيو فریکوئنسي ۽ سوشل پنگز کي اسڪين ڪري رهيو آهي.' },
    pa: { name: 'انجیسشن ایجنٹ', desc: 'SOS ریڈیو فریکوئنسی تے سوشل پنگز نوں اسکین کر رہا اے۔' },
    ps: { name: 'د انضمام اجنټ', desc: 'د SOS راډیو فریکونسۍ او ټولنیز پینګونه سکین کوي.' },
    skr: { name: 'انجیسشن ایجنٹ', desc: 'SOS ریڈیو فریکوئنسی تے سوشل پنگز نوں اسکین کریندا پئے۔' }
  },
  detection: {
    en: { name: 'Detection Agent', desc: 'Running YOLO image scanning for stranded persons.' },
    ur: { name: 'ڈیٹیکشن ایجنٹ', desc: 'پھنسے ہوئے افراد کے لیے YOLO امیج اسکیننگ چلا رہا ہے۔' },
    sd: { name: 'تلاش جو ايجنٽ', desc: 'ڦاٿل ماڻهن لاءِ YOLO تصويري اسڪيننگ هلائي رهيو آهي.' },
    pa: { name: 'ڈیٹیکشن ایجنٹ', desc: 'پھنسے ہوئے لوکاں لئی YOLO امیج اسکیننگ چلا رہا اے۔' },
    ps: { name: 'د کشف اجنټ', desc: 'د بند پاتې خلکو لپاره د YOLO عکس سکین پرمخ وړي.' },
    skr: { name: 'ڈیٹیکشن ایجنٹ', desc: 'پھنسے ہوئے لوکاں سانگے YOLO امیج اسکیننگ کریندا پئے۔' }
  },
  severity: {
    en: { name: 'Severity Agent', desc: 'Calculating threat level and rescue priority.' },
    ur: { name: 'شدت کا ایجنٹ', desc: 'خطرے کی سطح اور بچاؤ کی ترجیح کا حساب لگا رہا ہے۔' },
    sd: { name: 'شدت جو ايجنٽ', desc: 'خطرن جي سطح ۽ امدادي ترجیح جو حساب لڳائي رهيو آهي.' },
    pa: { name: 'شدت دا ایجنٹ', desc: 'خطرے دی سطح تے بچاؤ دی ترجیح دا حساب لا رہا اے۔' },
    ps: { name: 'د شدت اجنټ', desc: 'د ګواښ کچه او د ژغورنې لومړیتوب محاسبه کوي.' },
    skr: { name: 'شدت دا ایجنٹ', desc: 'خطرے دی سطح تے بچاؤ دی ترجیح دا حساب لیندا پئے۔' }
  },
  rescue: {
    en: { name: 'Rural Rescue Agent', desc: 'Allocating rescue boats and humanitarian assets.' },
    ur: { name: 'دیہی بچاؤ ایجنٹ', desc: 'بچاؤ کشتیاں اور انسانی ہمدردی کے اثاثے مختص کر رہا ہے۔' },
    sd: { name: 'ڏيهي امداد ايجنٽ', desc: 'امدادي ٻيڙيون ۽ انساني سهولتون مختص ڪري رهيو آهي.' },
    pa: { name: 'دیہی بچاؤ ایجنٹ', desc: 'بچاؤ کشتیاں تے انسانی اثاثے مختص کر رہا اے۔' },
    ps: { name: 'د کلیوالي ژغورنې اجنټ', desc: 'د ژغورنې کښتۍ او بشري مرستې توکي ځانګړي کوي.' },
    skr: { name: 'دیہی بچاؤ ایجنٹ', desc: 'بچاؤ کشتیاں تے انسانی اثاثے مختص کریندا پئے۔' }
  },
  planning: {
    en: { name: 'Planning Agent', desc: 'Synthesizing multi-agent logistics and satellite routes.' },
    ur: { name: 'پلاننگ ایجنٹ', desc: 'ملٹی ایجنٹ لاجسٹکس اور سیٹلائٹ روٹس کو مربوط کر رہا ہے۔' },
    sd: { name: 'منصوبه بندي ايجنٽ', desc: 'ملٽي ايجنٽ لاجسٽڪس ۽ سيٽلائيٽ رستن کي ترتيب ڏئي رهيو آهي.' },
    pa: { name: 'پلاننگ ایجنٹ', desc: 'ملٹی ایجنٹ لاجسٹکس تے سیٹلائٹ روٹس نوں جوڑ رہا اے۔' },
    ps: { name: 'د پلان جوړونې اجنټ', desc: 'د څو اجنټانو لوژستیک او د سپوږمکۍ لارې همغږي کوي.' },
    skr: { name: 'پلاننگ ایجنٹ', desc: 'ملٹی ایجنٹ لاجسٹکس تے سیٹلائٹ روٹس نوں جوڑیندا پئے۔' }
  },
  notification: {
    en: { name: 'Notification Agent', desc: 'Dispatching multilingual alerts via SMS, WhatsApp, and broadcast.' },
    ur: { name: 'اطلاعاتی ایجنٹ', desc: 'ایس ایم ایس، واٹس ایپ اور براڈکاسٹ کے ذریعے کثیر لسانی الرٹ بھیج رہا ہے۔' },
    sd: { name: 'اطلاع ڏيندڙ ايجنٽ', desc: 'ايس ايم ايس، واٽس اپ ۽ براڊڪاسٽ ذريعي الرٽ موڪلي رهيو آهي.' },
    pa: { name: 'نوٹیفیکیشن ایجنٹ', desc: 'ایس ایم ایس، واٹس ایپ تے براڈکاسٹ نال الرٹس بھیج رہا اے۔' },
    ps: { name: 'د خبرتیا اجنټ', desc: 'د SMS، واټساپ او نشراتو له لارې خبرتیاوې لیږي.' },
    skr: { name: 'نوٹیفیکیشن ایجنٹ', desc: 'ایس ایم ایس، واٹس ایپ تے براڈکاسٹ نال الرٹس بھیجیندا پئے۔' }
  },
  simulation: {
    en: { name: 'Simulation Agent', desc: 'Generating before vs after flood scenario projections.' },
    ur: { name: 'سمولیشن ایجنٹ', desc: 'سیلاب سے پہلے اور بعد کے منظر نامے کی پیش گوئیاں تیار کر رہا ہے۔' },
    sd: { name: 'تخميني جو ايجنٽ', desc: 'ٻوڏ کان اڳ ۽ پوءِ جي صورتحال جا نقشا تيار ڪري رهيو آهي.' },
    pa: { name: 'سمولیشن ایجنٹ', desc: 'ہڑھ توں پہلے تے بعد دے منظر نامے دی پیش گوئی بنا رہا اے۔' },
    ps: { name: 'د سمولیشن اجنټ', desc: 'د سیلاب څخه دمخه او وروسته سناریوګانې رامینځته کوي.' },
    skr: { name: 'سمولیشن ایجنٹ', desc: 'ہڑھ توں پہلے تے بعد دے منظر نامے دی پیش گوئی بناویندا پئے۔' }
  }
};

export default function MultiAgentOrchestration() {
  const { lang, theme } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const route = useRoute<any>();
  const l = lang || 'en';

  // Aligned 7 rescue agents
  const agents = [
    { key: 'ingestion', name: 'Ingestion Agent', role: 'Verification', icon: Terminal, desc: 'Scanning SOS radio frequencies and social pings.' },
    { key: 'detection', name: 'Detection Agent', role: 'Computer Vision', icon: Activity, desc: 'Running YOLO image scanning for stranded persons.' },
    { key: 'severity', name: 'Severity Agent', role: 'Decision', icon: ShieldAlert, desc: 'Calculating threat level and rescue priority.' },
    { key: 'rescue', name: 'Rural Rescue Agent', role: 'Dispatch', icon: Zap, desc: 'Allocating rescue boats and humanitarian assets.' },
    { key: 'planning', name: 'Planning Agent', role: 'Optimization', icon: Database, desc: 'Synthesizing multi-agent logistics and satellite routes.' },
    { key: 'notification', name: 'Notification Agent', role: 'Alerting', icon: Bell, desc: 'Dispatching multilingual alerts via SMS, WhatsApp, and broadcast.' },
    { key: 'simulation', name: 'Simulation Agent', role: 'Outcomes', icon: BarChart3, desc: 'Generating before vs after flood scenario projections.' },
  ];

  const {
    isProcessing,
    agentLogs,
    activeStep,
    simulationMetrics,
    runEmergencyPipeline,
  } = useOrchestrationEngine();

  const [incidentInput, setIncidentInput] = useState('');
  const [weatherSeverity, setWeatherSeverity] = useState<'CLEAR'|'MODERATE'|'HEAVY'|'EXTREME'>('HEAVY');
  const [trafficCongestion, setTrafficCongestion] = useState<'NORMAL'|'MODERATE'|'SEVERE'|'GRIDLOCK'>('SEVERE');
  const [emergencyCallCount, setEmergencyCallCount] = useState(14);
  const [citizenReports, setCitizenReports] = useState(23);
  const [conflictingSignal, setConflictingSignal] = useState(false);

  // Extract Route parameters for Hackathon Demo Trigger
  const demoIncident = route.params?.demoIncident;
  const demoCoords = route.params?.demoCoords;
  const demoTags = route.params?.demoTags;

  useEffect(() => {
    if (demoIncident) {
      setIncidentInput(demoIncident);
      // Auto-trigger pipeline after screen transition
      const timer = setTimeout(() => {
        runEmergencyPipeline(
          demoIncident,
          demoCoords || { lat: 27.3452, lng: 68.9921 },
          demoTags || ['flood_water', 'stranded_person']
        );
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [demoIncident]);

  useEffect(() => {
    if (!demoIncident) {
      setIncidentInput(LOCAL_TEXTS.default_incident[l] || LOCAL_TEXTS.default_incident['en']);
    }
  }, [l, demoIncident]);

  // Rotating concentric rings looping animation (only active when processing)
  const rotation = useRef(new Animated.Value(0)).current;
  const spinAnimation = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (isProcessing) {
      spinAnimation.current = Animated.loop(
        Animated.timing(rotation, {
          toValue: 1,
          duration: 10000,
          useNativeDriver: true,
        })
      );
      spinAnimation.current.start();
    } else {
      if (spinAnimation.current) {
        spinAnimation.current.stop();
      }
      rotation.setValue(0);
    }
  }, [isProcessing]);

  const spin = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const startPipeline = () => {
    if (isProcessing) return;
    runEmergencyPipeline(
      incidentInput,
      { lat: 27.3452, lng: 68.9921 },
      ['flood_water', 'stranded_person'],
      { weatherSeverity, trafficCongestion, emergencyCallCount, citizenReports, conflictingSignal }
    );
  };

  const activeAgentKey = activeStep >= 0 && activeStep < agents.length ? agents[activeStep].key : null;
  const activeAgentName = activeAgentKey ? (AGENT_TRANSLATIONS[activeAgentKey]?.[l]?.name || agents[activeStep].name) : 'NONE';

  const jsonOutput = JSON.stringify({
    incident_id: 'PAK-FLOOD-2026-X41',
    status: isProcessing ? 'PROCESSING' : activeStep >= 6 ? 'COMPLETED' : 'READY',
    active_step: activeStep,
    active_agent: activeAgentName,
    logs_streamed: agentLogs,
    simulation_metrics: simulationMetrics,
    timestamp: new Date().toISOString(),
  }, null, 2);

  // Card fade-in animations
  const cardAnims = useRef(agents.map(() => new Animated.Value(0))).current;
  useEffect(() => {
    agents.forEach((_, i) => {
      Animated.timing(cardAnims[i], { toValue: 1, duration: 400, delay: i * 80, useNativeDriver: true }).start();
    });
  }, []);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 4 }}>
        <View>
          <Text style={[styles.subLabel, { color: tc.mutedText }]}>{LOCAL_TEXTS.distributed_intel[l]}</Text>
          <Text style={[styles.title, { color: tc.text }]}>{LOCAL_TEXTS.neural_orchestrator[l]}</Text>
        </View>
        <Activity size={22} color={colors.emergencyBlue} />
      </View>

      {/* Incident Input Context */}
      <View style={[glassCard, styles.inputCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Terminal size={14} color={colors.emergencyBlue} />
          <Text style={[styles.inputTitle, { color: tc.mutedText }]}>{LOCAL_TEXTS.incident_context[l]}</Text>
        </View>
        <View style={{ backgroundColor: tc.cardBgDark, borderRadius: 16, borderWidth: 1, borderColor: tc.cardBorder, padding: 12 }}>
          <TextInput
            style={[styles.textarea, { color: tc.text, borderWidth: 0, backgroundColor: 'transparent', padding: 0, textAlign: l !== 'en' ? 'right' : 'left' }]}
            value={incidentInput}
            onChangeText={setIncidentInput}
            placeholder={LOCAL_TEXTS.enter_crisis[l]}
            placeholderTextColor={tc.fadedText}
            multiline
            numberOfLines={4}
          />
          <View style={{ alignSelf: 'flex-end', marginTop: 8 }}>
            <TouchableOpacity
              style={[styles.sendBtn, isProcessing && { backgroundColor: '#374151' }]}
              onPress={startPipeline}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <Loader2 size={16} color="rgba(255,255,255,0.7)" style={styles.spinningLoader} />
              ) : (
                <Send size={16} color="#fff" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Signal Panel */}
      <View style={{ padding: 18, borderRadius: 24, backgroundColor: tc.cardBg, borderColor: tc.cardBorder, borderWidth: 1, gap: 12 }}>
        <Text style={{ fontFamily: 'JetBrainsMono_400Regular', fontSize: 10, color: colors.emergencyBlue || '#007AFF', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2 }}>LIVE SIGNAL INPUTS</Text>

        {/* Weather row */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: tc.text, fontSize: 12, fontFamily: 'Inter_500Medium' }}>Weather Severity</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 16, gap: 6, flexDirection: 'row' }}>
            {(['CLEAR','MODERATE','HEAVY','EXTREME'] as const).map(v => (
              <TouchableOpacity key={v} onPress={() => setWeatherSeverity(v)}
                style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1,
                  borderColor: weatherSeverity === v ? (colors.emergencyBlue || '#007AFF') : tc.cardBorder,
                  backgroundColor: weatherSeverity === v ? `${colors.emergencyBlue || '#007AFF'}20` : 'transparent' }}>
                <Text style={{ fontSize: 9, fontFamily: 'Inter_400Regular', color: weatherSeverity === v ? (colors.emergencyBlue || '#007AFF') : tc.mutedText }}>{v}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Traffic row */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: tc.text, fontSize: 12, fontFamily: 'Inter_500Medium' }}>Traffic Status</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 16, gap: 6, flexDirection: 'row' }}>
            {(['NORMAL','MODERATE','SEVERE','GRIDLOCK'] as const).map(v => (
              <TouchableOpacity key={v} onPress={() => setTrafficCongestion(v)}
                style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1,
                  borderColor: trafficCongestion === v ? (colors.emergencyOrange || '#FF9500') : tc.cardBorder,
                  backgroundColor: trafficCongestion === v ? `${colors.emergencyOrange || '#FF9500'}20` : 'transparent' }}>
                <Text style={{ fontSize: 9, fontFamily: 'Inter_400Regular', color: trafficCongestion === v ? (colors.emergencyOrange || '#FF9500') : tc.mutedText }}>{v}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Counts row */}
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'stretch' }}>
          <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: tc.cardBgDark, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: tc.cardBorder }}>
            <View>
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: tc.text }}>{emergencyCallCount}</Text>
              <Text style={{ fontSize: 9, color: tc.mutedText, fontFamily: 'Inter_400Regular' }}>Emergency Calls</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 4 }}>
              <TouchableOpacity onPress={() => setEmergencyCallCount(Math.max(0, emergencyCallCount - 1))} style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: tc.cardBg, borderWidth: 1, borderColor: tc.cardBorder, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: tc.text, fontWeight: 'bold' }}>−</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setEmergencyCallCount(emergencyCallCount + 1)} style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: tc.cardBg, borderWidth: 1, borderColor: tc.cardBorder, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: tc.text, fontWeight: 'bold' }}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: tc.cardBgDark, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: tc.cardBorder }}>
            <View>
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: tc.text }}>{citizenReports}</Text>
              <Text style={{ fontSize: 9, color: tc.mutedText, fontFamily: 'Inter_400Regular' }}>Citizen Reports</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 4 }}>
              <TouchableOpacity onPress={() => setCitizenReports(Math.max(0, citizenReports - 1))} style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: tc.cardBg, borderWidth: 1, borderColor: tc.cardBorder, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: tc.text, fontWeight: 'bold' }}>−</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setCitizenReports(citizenReports + 1)} style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: tc.cardBg, borderWidth: 1, borderColor: tc.cardBorder, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: tc.text, fontWeight: 'bold' }}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <TouchableOpacity onPress={() => setConflictingSignal(v => !v)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 8, borderTopWidth: 0.5, borderTopColor: tc.cardBorder }}>
          <View style={{ width: 16, height: 16, borderRadius: 4, borderWidth: 1, borderColor: conflictingSignal ? (colors.emergencyRed || '#FF3B3B') : tc.cardBorder, backgroundColor: conflictingSignal ? `${colors.emergencyRed || '#FF3B3B'}20` : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            {conflictingSignal && <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: colors.emergencyRed || '#FF3B3B' }} />}
          </View>
          <Text style={{ fontSize: 11, fontFamily: 'Inter_400Regular', color: tc.text }}>
            Simulate conflicting signal (field report contradicts weather data)
          </Text>
        </TouchableOpacity>
      </View>

      {/* Concurrent Incident Card */}
      <View style={{ padding: 14, borderRadius: 20, backgroundColor: tc.cardBg, borderColor: tc.cardBorder, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ fontFamily: 'Orbitron_700Bold', fontSize: 10, color: colors.emergencyOrange || '#FF9500', textTransform: 'uppercase', letterSpacing: 1.5 }}>Concurrent Incident — Lower Priority</Text>
          <Text style={{ color: tc.mutedText, fontSize: 11, fontFamily: 'Inter_400Regular' }}>Heatwave alert · DHA Karachi · MODERATE · Resources: 30% allocated</Text>
        </View>
        <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: `${colors.emergencyOrange || '#FF9500'}20` }}>
          <Text style={{ fontSize: 9, fontFamily: 'Orbitron_700Bold', color: colors.emergencyOrange || '#FF9500' }}>ACTIVE</Text>
        </View>
      </View>

      {/* Concentric Reactive Thread Rings */}
      <View style={styles.hubArea}>
        {[...Array(6)].map((_, index) => {
          const size = 180 - index * 18;
          // Determine if this concentric ring's agent is currently active or completed
          const isActive = isProcessing && activeStep === index;
          const isCompleted = activeStep > index;

          return (
            <Animated.View
              key={index}
              style={[
                styles.concentricRing,
                {
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  borderColor: isActive
                    ? colors.emergencyBlue
                    : isCompleted
                    ? colors.emergencyGreen
                    : 'rgba(255,255,255,0.06)',
                  borderWidth: isActive ? 2 : 1,
                  opacity: isActive ? 1 : isCompleted ? 0.7 : 0.15,
                  transform: [
                    {
                      rotate: isProcessing
                        ? rotation.interpolate({
                            inputRange: [0, 1],
                            outputRange: index % 2 === 0 ? ['0deg', '360deg'] : ['360deg', '0deg'],
                          })
                        : ('0deg' as any),
                    },
                  ],
                },
              ]}
            />
          );
        })}
        <View style={styles.hubCore}>
          <Bot size={40} color={isProcessing ? colors.emergencyBlue : activeStep >= 6 ? colors.emergencyGreen : 'rgba(255,255,255,0.3)'} />
        </View>
      </View>

      {/* Aligned Live Agent Pipeline */}
      {agents.map((agent, i) => {
        // Log statuses matching pipeline execution
        const isActive = isProcessing && activeStep === i;
        const isCompleted = activeStep > i;
        const isIdle = activeStep < i;
        const status = isActive ? 'ACTIVE' : isCompleted ? 'COMPLETED' : 'IDLE';

        const localizedAgentName = AGENT_TRANSLATIONS[agent.key]?.[l]?.name || agent.name;
        const localizedAgentDesc = isActive && agentLogs[i] ? agentLogs[i] : (AGENT_TRANSLATIONS[agent.key]?.[l]?.desc || agent.desc);

        return (
          <Animated.View
            key={i}
            style={[
              glassCard,
              styles.agentCard,
              isActive && styles.agentCardActive,
              {
                backgroundColor: isActive ? `${colors.emergencyBlue}08` : tc.cardBg,
                borderColor: isActive ? colors.emergencyBlue : tc.cardBorder,
                opacity: cardAnims[i],
              },
            ]}
          >
            <View
              style={[
                styles.agentIcon,
                isActive
                  ? { backgroundColor: colors.emergencyBlue }
                  : isCompleted
                  ? { backgroundColor: `${colors.emergencyGreen}25` }
                  : { backgroundColor: tc.cardBg },
              ]}
            >
              {isCompleted ? (
                <CheckCircle2 size={22} color={colors.emergencyGreen} />
              ) : (
                (() => {
                  const IconComp = agent.icon || Activity;
                  return <IconComp size={22} color={isActive ? '#fff' : tc.mutedText} />;
                })()
              )}
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <Text style={[styles.agentName, { color: tc.text }]}>{localizedAgentName}</Text>
                <View
                  style={[
                    styles.statusPill,
                    isActive
                      ? { backgroundColor: colors.emergencyBlue }
                      : isCompleted
                      ? { backgroundColor: `${colors.emergencyGreen}25` }
                      : { backgroundColor: tc.cardBg },
                  ]}
                >
                  <Text style={[styles.statusText, { color: isActive ? '#fff' : isCompleted ? colors.emergencyGreen : tc.mutedText }]}>
                    {status}
                  </Text>
                </View>
              </View>
              <Text style={[styles.agentDesc, { color: tc.mutedText }]}>
                {localizedAgentDesc}
              </Text>
            </View>
          </Animated.View>
        );
      })}

      {/* Live Stream Logs */}
      {agentLogs.length > 0 && (
        <View style={[glassCard, styles.logsCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
          <Text style={[styles.logsTitle, { color: colors.emergencyBlue }]}>{LOCAL_TEXTS.live_execution[l]}</Text>
          {agentLogs.map((log, index) => (
            <Text key={index} style={[styles.logItem, { color: tc.text }]}>
              ➔ {log}
            </Text>
          ))}
        </View>
      )}

      {/* JSON Output Viewer */}
      <View style={[glassCardDark, styles.jsonCard, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Code size={14} color="#34D399" />
          <Text style={styles.jsonTitle}>{LOCAL_TEXTS.agent_output[l]}</Text>
        </View>
        <ScrollView style={{ maxHeight: 180 }} horizontal={false}>
          <Text style={[styles.jsonText, { color: theme === 'dark' ? 'rgba(52,211,153,0.8)' : '#047857' }]}>
            {jsonOutput}
          </Text>
        </ScrollView>
      </View>

      {/* Pipeline Executor Button */}
      <TouchableOpacity
        style={[styles.execBtn, isProcessing && { backgroundColor: '#1F2937' }]}
        onPress={startPipeline}
        disabled={isProcessing}
        activeOpacity={0.8}
      >
        <Zap size={22} color={isProcessing ? 'rgba(255,255,255,0.25)' : '#fff'} />
        <Text style={[styles.execBtnText, isProcessing && { color: 'rgba(255,255,255,0.25)' }]}>
          {isProcessing ? LOCAL_TEXTS.processing[l] : LOCAL_TEXTS.execute_pipeline[l]}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 130, gap: 14 },
  subLabel: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: colors.emergencyBlue, textTransform: 'uppercase', letterSpacing: 2 },
  title: { fontFamily: 'Orbitron_700Bold', fontSize: 22 },
  inputCard: { padding: 18, borderRadius: 24 },
  inputTitle: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, textTransform: 'uppercase', letterSpacing: 2 },
  textarea: { backgroundColor: 'rgba(0,0,0,0.4)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', borderRadius: 16, padding: 14, fontFamily: 'JetBrainsMono_400Regular', fontSize: 12, minHeight: 80, textAlignVertical: 'top' },
  sendBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.emergencyBlue, alignItems: 'center', justifyContent: 'center' },
  spinningLoader: { opacity: 0.8 },
  hubArea: { height: 200, alignItems: 'center', justifyContent: 'center' },
  concentricRing: { position: 'absolute', borderStyle: 'dashed' },
  hubCore: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#0f172a', borderWidth: 4, borderColor: `${colors.emergencyBlue}50`, alignItems: 'center', justifyContent: 'center', shadowColor: colors.emergencyBlue, shadowOpacity: 0.3, shadowRadius: 20, shadowOffset: { width: 0, height: 0 } },
  agentCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 24, borderWidth: 1 },
  agentCardActive: { borderColor: colors.emergencyBlue, backgroundColor: `${colors.emergencyBlue}08`, shadowColor: colors.emergencyBlue, shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 0 } },
  agentIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  agentName: { fontFamily: 'Inter_400Regular', fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusText: { fontFamily: 'Inter_400Regular', fontSize: 8, fontWeight: '700' },
  agentDesc: { fontFamily: 'Inter_400Regular', fontSize: 10, lineHeight: 14 },
  logsCard: { padding: 16, borderRadius: 24, gap: 6 },
  logsTitle: { fontFamily: 'Orbitron_700Bold', fontSize: 12, textTransform: 'uppercase', marginBottom: 6 },
  logItem: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 10, lineHeight: 14 },
  jsonCard: { padding: 18, borderRadius: 24 },
  jsonTitle: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: '#34D399', textTransform: 'uppercase', letterSpacing: 2 },
  jsonText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, lineHeight: 16 },
  execBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: colors.emergencyBlue, borderRadius: 24, paddingVertical: 18, marginBottom: 10, shadowColor: colors.emergencyBlue, shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 4 } },
  execBtnText: { fontFamily: 'Orbitron_700Bold', fontSize: 15, color: '#fff', textTransform: 'uppercase', letterSpacing: 1 },
});
