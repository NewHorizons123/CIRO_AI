import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Animated,
} from 'react-native';
import {
  Network, Database, ShieldCheck, Zap, Bell, BarChart3,
  Bot, Activity, CheckCircle2, Send, Loader2, Code, Terminal,
} from 'lucide-react-native';
import { colors, getThemeColors } from '../constants/colors';
import { glassCard, glassCardDark } from '../constants/styles';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';

// CORRECTION 3: agents array defined INSIDE the component
export default function MultiAgentOrchestration() {
  const { theme } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const agents = [
    { name: 'Signal Agent', role: 'Verification', icon: Network, desc: 'Scanning SOS radio frequencies and social pings.' },
    { name: 'Crisis Agent', role: 'Contextualization', icon: Database, desc: 'Aligning reports with satellite flood indices.' },
    { name: 'Severity Agent', role: 'Decision', icon: ShieldCheck, desc: 'Calculating threat level and rescue priority.' },
    { name: 'Response Agent', role: 'Dispatch', icon: Zap, desc: 'Allocating boats and humanitarian assets.' },
    { name: 'Notification Agent', role: 'Alerting', icon: Bell, desc: 'Dispatching multilingual alerts via SMS, WhatsApp, and broadcast.' },
    { name: 'Simulation Agent', role: 'Outcomes', icon: BarChart3, desc: 'Generating before vs after rescue scenario projections.' },
  ];

  const [activeStep, setActiveStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [incidentInput, setIncidentInput] = useState('Urban flooding in Karachi East. 4 sectors submerged. Verify SOS signals.');
  const [agentStatuses, setAgentStatuses] = useState<string[]>(agents.map(() => 'IDLE'));

  // Rotating ring animation
  const rotation = useRef(new Animated.Value(0)).current;
  const innerRot = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(rotation, { toValue: 1, duration: 20000, useNativeDriver: true })
    ).start();
    Animated.loop(
      Animated.timing(innerRot, { toValue: -1, duration: 15000, useNativeDriver: true })
    ).start();
  }, []);

  const spin = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const spinInner = innerRot.interpolate({ inputRange: [-1, 0], outputRange: ['-360deg', '0deg'] });

  // CORRECTION 3: same setInterval logic as web, final agent correctly COMPLETED
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRunning) {
      interval = setInterval(() => {
        setActiveStep(prev => {
          const next = prev + 1;
          if (next >= agents.length) {
            setIsRunning(false);
            setAgentStatuses(prevStatuses => {
              const ns = [...prevStatuses];
              ns[prev] = 'COMPLETED';
              return ns;
            });
            return agents.length - 1;
          }
          setAgentStatuses(prevStatuses => {
            const ns = [...prevStatuses];
            ns[prev] = 'COMPLETED';
            ns[next] = 'ACTIVE';
            return ns;
          });
          return next;
        });
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const startPipeline = () => {
    if (isRunning) return;
    setIsRunning(true);
    setActiveStep(0);
    setAgentStatuses(agents.map((_, i) => (i === 0 ? 'ACTIVE' : 'IDLE')));
  };

  const jsonOutput = JSON.stringify({
    incident_id: 'PAK-FLOOD-2026-X41',
    status: isRunning ? 'PROCESSING' : 'READY',
    active_agents: agents.map((a, i) => ({ name: a.name, status: agentStatuses[i] })),
    timestamp: new Date().toISOString(),
  }, null, 2);

  // Card fade-in anims
  const cardAnims = useRef(agents.map(() => new Animated.Value(0))).current;
  useEffect(() => {
    agents.forEach((_, i) => {
      Animated.timing(cardAnims[i], { toValue: 1, duration: 400, delay: i * 100, useNativeDriver: true }).start();
    });
  }, []);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 4 }}>
        <View>
          <Text style={[styles.subLabel, { color: tc.mutedText }]}>Distributed Intelligence</Text>
          <Text style={[styles.title, { color: tc.text }]}>NEURAL ORCHESTRATOR</Text>
        </View>
        <Activity size={22} color={colors.emergencyBlue} />
      </View>

      {/* Incident input */}
      <View style={[glassCard, styles.inputCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Terminal size={14} color={colors.emergencyBlue} />
          <Text style={[styles.inputTitle, { color: tc.mutedText }]}>Incident Context Input</Text>
        </View>
        <View>
          <TextInput
            style={[styles.textarea, { color: tc.text, backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}
            value={incidentInput}
            onChangeText={setIncidentInput}
            placeholder="Enter crisis details..."
            placeholderTextColor={tc.fadedText}
            multiline
            numberOfLines={4}
          />
          <TouchableOpacity
            style={[styles.sendBtn, isRunning && { backgroundColor: '#374151' }]}
            onPress={startPipeline}
            disabled={isRunning}
          >
            {isRunning
              ? <Activity size={16} color="rgba(255,255,255,0.3)" />
              : <Send size={16} color="#fff" />}
          </TouchableOpacity>
        </View>
      </View>

      {/* Hub visualization */}
      <View style={styles.hubArea}>
        <Animated.View style={[styles.ringOuter, { transform: [{ rotate: spin }] }]} />
        <Animated.View style={[styles.ringInner, { transform: [{ rotate: spinInner }] }]} />
        <View style={styles.hubCore}>
          <Bot size={40} color={isRunning ? colors.emergencyBlue : 'rgba(255,255,255,0.3)'} />
        </View>
      </View>

      {/* Agent pipeline */}
      {agents.map((agent, i) => {
        const status = agentStatuses[i];
        const isActive = status === 'ACTIVE';
        const isCompleted = status === 'COMPLETED';
        return (
          <Animated.View
            key={i}
            style={[
              glassCard,
              styles.agentCard,
              isActive && styles.agentCardActive,
              { backgroundColor: isActive ? `${colors.emergencyBlue}08` : tc.cardBg, borderColor: isActive ? colors.emergencyBlue : tc.cardBorder },
              { opacity: cardAnims[i] },
            ]}
          >
            <View style={[
              styles.agentIcon,
              isActive ? { backgroundColor: colors.emergencyBlue } : isCompleted ? { backgroundColor: `${colors.emergencyGreen}25` } : { backgroundColor: tc.cardBg },
            ]}>
              {isCompleted
                ? <CheckCircle2 size={22} color={colors.emergencyGreen} />
                : <agent.icon size={22} color={isActive ? '#fff' : tc.mutedText} />}
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <Text style={[styles.agentName, { color: tc.text }]}>{agent.name}</Text>
                <View style={[
                  styles.statusPill,
                  isActive ? { backgroundColor: colors.emergencyBlue } : isCompleted ? { backgroundColor: `${colors.emergencyGreen}25` } : { backgroundColor: tc.cardBg },
                ]}>
                  <Text style={[styles.statusText, { color: isActive ? '#fff' : isCompleted ? colors.emergencyGreen : tc.mutedText }]}>
                    {status}
                  </Text>
                </View>
              </View>
              <Text style={[styles.agentDesc, { color: tc.mutedText }]}>{agent.desc}</Text>
            </View>
          </Animated.View>
        );
      })}

      {/* JSON Output */}
      <View style={[glassCardDark, styles.jsonCard, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Code size={14} color='#34D399' />
          <Text style={styles.jsonTitle}>Agent Output JSON</Text>
        </View>
        <ScrollView style={{ maxHeight: 180 }} horizontal={false}>
          <Text style={[styles.jsonText, { color: theme === 'dark' ? 'rgba(52,211,153,0.8)' : '#047857' }]}>{jsonOutput}</Text>
        </ScrollView>
      </View>

      {/* Execute button */}
      <TouchableOpacity
        style={[styles.execBtn, isRunning && { backgroundColor: '#1F2937' }]}
        onPress={startPipeline}
        disabled={isRunning}
        activeOpacity={0.8}
      >
        <Zap size={22} color={isRunning ? 'rgba(255,255,255,0.25)' : '#fff'} />
        <Text style={[styles.execBtnText, isRunning && { color: 'rgba(255,255,255,0.25)' }]}>
          {isRunning ? 'Running Pipeline...' : 'Execute Full Pipeline'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 130, gap: 14 },
  subLabel: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: colors.emergencyBlue, textTransform: 'uppercase', letterSpacing: 2 },
  title: { fontFamily: 'Orbitron_700Bold', fontSize: 22, color: '#fff' },
  inputCard: { padding: 18, borderRadius: 24 },
  inputTitle: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 2 },
  textarea: { backgroundColor: 'rgba(0,0,0,0.4)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', borderRadius: 16, padding: 14, fontFamily: 'JetBrainsMono_400Regular', fontSize: 12, color: '#fff', minHeight: 80, textAlignVertical: 'top' },
  sendBtn: { position: 'absolute', bottom: 8, right: 8, width: 36, height: 36, borderRadius: 10, backgroundColor: colors.emergencyBlue, alignItems: 'center', justifyContent: 'center' },
  hubArea: { height: 160, alignItems: 'center', justifyContent: 'center' },
  ringOuter: { position: 'absolute', width: 140, height: 140, borderRadius: 70, borderWidth: 1, borderColor: `${colors.emergencyBlue}25`, borderStyle: 'dashed' },
  ringInner: { position: 'absolute', width: 110, height: 110, borderRadius: 55, borderWidth: 1, borderColor: `${colors.emergencyBlue}12` },
  hubCore: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#0f172a', borderWidth: 4, borderColor: `${colors.emergencyBlue}50`, alignItems: 'center', justifyContent: 'center', shadowColor: colors.emergencyBlue, shadowOpacity: 0.3, shadowRadius: 20, shadowOffset: { width: 0, height: 0 } },
  agentCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  agentCardActive: { borderColor: colors.emergencyBlue, backgroundColor: `${colors.emergencyBlue}08`, shadowColor: colors.emergencyBlue, shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 0 } },
  agentIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  agentName: { fontFamily: 'Inter_400Regular', fontSize: 13, fontWeight: '700', color: '#fff', textTransform: 'uppercase', letterSpacing: 0.5 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusText: { fontFamily: 'Inter_400Regular', fontSize: 8, fontWeight: '700' },
  agentDesc: { fontFamily: 'Inter_400Regular', fontSize: 10, color: 'rgba(255,255,255,0.5)', lineHeight: 14 },
  jsonCard: { padding: 18, borderRadius: 24 },
  jsonTitle: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: '#34D399', textTransform: 'uppercase', letterSpacing: 2 },
  jsonText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(52,211,153,0.8)', lineHeight: 16 },
  execBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: colors.emergencyBlue, borderRadius: 24, paddingVertical: 18, marginBottom: 10, shadowColor: colors.emergencyBlue, shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 4 } },
  execBtnText: { fontFamily: 'Orbitron_700Bold', fontSize: 15, color: '#fff', textTransform: 'uppercase', letterSpacing: 1 },
});
