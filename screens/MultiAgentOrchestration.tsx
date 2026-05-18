import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Animated,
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

export default function MultiAgentOrchestration() {
  const { theme } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const route = useRoute<any>();

  // Aligned 7 rescue agents
  const agents = [
    { name: 'Ingestion Agent', role: 'Verification', icon: Terminal, desc: 'Scanning SOS radio frequencies and social pings.' },
    { name: 'Detection Agent', role: 'Computer Vision', icon: Activity, desc: 'Running YOLO image scanning for stranded persons.' },
    { name: 'Severity Agent', role: 'Decision', icon: ShieldAlert, desc: 'Calculating threat level and rescue priority.' },
    { name: 'Rural Rescue Agent', role: 'Dispatch', icon: Zap, desc: 'Allocating rescue boats and humanitarian assets.' },
    { name: 'Planning Agent', role: 'Optimization', icon: Database, desc: 'Synthesizing multi-agent logistics and satellite routes.' },
    { name: 'Notification Agent', role: 'Alerting', icon: Bell, desc: 'Dispatching multilingual alerts via SMS, WhatsApp, and broadcast.' },
    { name: 'Simulation Agent', role: 'Outcomes', icon: BarChart3, desc: 'Generating before vs after flood scenario projections.' },
  ];

  const {
    isProcessing,
    agentLogs,
    activeStep,
    simulationMetrics,
    runEmergencyPipeline,
  } = useOrchestrationEngine();

  const [incidentInput, setIncidentInput] = useState('Urban flooding in Karachi East. 4 sectors submerged. Verify SOS signals.');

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
      ['flood_water', 'stranded_person']
    );
  };

  const jsonOutput = JSON.stringify({
    incident_id: 'PAK-FLOOD-2026-X41',
    status: isProcessing ? 'PROCESSING' : activeStep >= 6 ? 'COMPLETED' : 'READY',
    active_step: activeStep,
    active_agent: activeStep >= 0 && activeStep < agents.length ? agents[activeStep].name : 'NONE',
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
          <Text style={[styles.subLabel, { color: tc.mutedText }]}>Distributed Intelligence</Text>
          <Text style={[styles.title, { color: tc.text }]}>NEURAL ORCHESTRATOR</Text>
        </View>
        <Activity size={22} color={colors.emergencyBlue} />
      </View>

      {/* Incident Input Context */}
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
                <Text style={[styles.agentName, { color: tc.text }]}>{agent.name}</Text>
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
                {isActive && agentLogs[i] ? agentLogs[i] : agent.desc}
              </Text>
            </View>
          </Animated.View>
        );
      })}

      {/* Live Stream Logs */}
      {agentLogs.length > 0 && (
        <View style={[glassCard, styles.logsCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
          <Text style={[styles.logsTitle, { color: colors.emergencyBlue }]}>Live Execution Logs</Text>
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
          <Text style={styles.jsonTitle}>Agent Output JSON</Text>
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
          {isProcessing ? 'Processing Pipeline...' : 'Execute Live Pipeline'}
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
  spinningLoader: { opacity: 0.8 },
  hubArea: { height: 200, alignItems: 'center', justifyContent: 'center' },
  concentricRing: { position: 'absolute', borderStyle: 'dashed' },
  hubCore: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#0f172a', borderWidth: 4, borderColor: `${colors.emergencyBlue}50`, alignItems: 'center', justifyContent: 'center', shadowColor: colors.emergencyBlue, shadowOpacity: 0.3, shadowRadius: 20, shadowOffset: { width: 0, height: 0 } },
  agentCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  agentCardActive: { borderColor: colors.emergencyBlue, backgroundColor: `${colors.emergencyBlue}08`, shadowColor: colors.emergencyBlue, shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 0 } },
  agentIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  agentName: { fontFamily: 'Inter_400Regular', fontSize: 13, fontWeight: '700', color: '#fff', textTransform: 'uppercase', letterSpacing: 0.5 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusText: { fontFamily: 'Inter_400Regular', fontSize: 8, fontWeight: '700' },
  agentDesc: { fontFamily: 'Inter_400Regular', fontSize: 10, color: 'rgba(255,255,255,0.5)', lineHeight: 14 },
  logsCard: { padding: 16, borderRadius: 24, gap: 6 },
  logsTitle: { fontFamily: 'Orbitron_700Bold', fontSize: 12, textTransform: 'uppercase', marginBottom: 6 },
  logItem: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 10, lineHeight: 14 },
  jsonCard: { padding: 18, borderRadius: 24 },
  jsonTitle: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: '#34D399', textTransform: 'uppercase', letterSpacing: 2 },
  jsonText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(52,211,153,0.8)', lineHeight: 16 },
  execBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: colors.emergencyBlue, borderRadius: 24, paddingVertical: 18, marginBottom: 10, shadowColor: colors.emergencyBlue, shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 4 } },
  execBtnText: { fontFamily: 'Orbitron_700Bold', fontSize: 15, color: '#fff', textTransform: 'uppercase', letterSpacing: 1 },
});

