import React, { useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Animated, TouchableOpacity, Image,
} from 'react-native';
import {
  Zap, CloudRain, Map as MapIcon, Search, CheckCircle2,
  Clock, Database, ArrowRight, Droplets, Eye, BarChart3, ChevronRight,
} from 'lucide-react-native';
import Svg, { Rect, Circle, G, Path } from 'react-native-svg';
import { colors, getThemeColors } from '../constants/colors';
import { glassCard, glassCardDark } from '../constants/styles';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';

const reasoningLogs = [
  { time: '14:20', Icon: Zap, color: '#FBBF24', text: 'Signal ingested: 14 citizen reports received' },
  { time: '14:22', Icon: CloudRain, color: '#60A5FA', text: 'Heavy rainfall detected — OpenWeather API' },
  { time: '14:25', Icon: MapIcon, color: '#FB923C', text: 'Traffic congestion spike — Shahrah-e-Faisal blocked' },
  { time: '14:28', Icon: Search, color: '#60A5FA', text: 'YOLO: Flood water confirmed at 98.4% confidence' },
  { time: '14:30', Icon: CheckCircle2, color: '#4ADE80', text: 'Conclusion: CRITICAL Urban Flooding — activating Response Agent' },
];

const analysisTimeline = [
  { time: '14:20', event: 'Sensor Alert: Water Level +2.4m', status: 'CRITICAL', confidence: 99 },
  { time: '14:25', event: "Social Report: 'Bridge Road under water'", status: 'VERIFIED', confidence: 85 },
  { time: '14:28', event: 'Satellite: Heavy cloud cluster detected over catchment', status: 'INFO', confidence: 92 },
  { time: '14:32', event: 'AI Analysis: Predicting road closure in 15 mins', status: 'WARNING', confidence: 88 },
];

const stats = [
  { label: 'Water Level', value: '+3.2m', color: colors.emergencyRed, trend: '+12%' },
  { label: 'Population Risk', value: 'HIGH', color: colors.emergencyOrange, trend: 'Static' },
  { label: 'Traffic Flow', value: '-85%', color: colors.emergencyRed, trend: 'Critical' },
  { label: 'Rescue Nodes', value: '14', color: colors.emergencyGreen, trend: '+4 Local' },
];

const agents = ['Signal Agent', 'Crisis Agent', 'Severity Agent'];

// Helper component for a YOLO-style bounding box with L corners:
function YoloBox({ x, y, w, h, color }: { x: number; y: number; w: number; h: number; color: string }) {
  const cs = 6; // corner size in viewBox units
  return (
    <G>
      <Rect x={x} y={y} width={w} height={h} stroke={color} strokeWidth="0.8" fill={`${color}10`} />
      <Path d={`M ${x} ${y + cs} L ${x} ${y} L ${x + cs} ${y}`} stroke={color} strokeWidth="1.5" fill="none" />
      <Path d={`M ${x + w - cs} ${y} L ${x + w} ${y} L ${x + w} ${y + cs}`} stroke={color} strokeWidth="1.5" fill="none" />
      <Path d={`M ${x} ${y + h - cs} L ${x} ${y + h} L ${x + cs} ${y + h}`} stroke={color} strokeWidth="1.5" fill="none" />
      <Path d={`M ${x + w - cs} ${y + h} L ${x + w} ${y + h} L ${x + w} ${y + h - cs}`} stroke={color} strokeWidth="1.5" fill="none" />
    </G>
  );
}

export default function CrisisDetectionAnalysis() {
  const { theme } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const logAnims = useRef(reasoningLogs.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    reasoningLogs.forEach((_, i) => {
      Animated.timing(logAnims[i], {
        toValue: 1, duration: 500, delay: i * 300, useNativeDriver: true,
      }).start();
    });
  }, []);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.subLabel, { color: tc.mutedText }]}>Global Surveillance</Text>
          <Text style={[styles.title, { color: tc.text }]}>DETECTION ENGINE</Text>
        </View>
        <View style={styles.livePill}>
          <View style={[styles.dot, { backgroundColor: colors.emergencyRed }]} />
          <Text style={styles.liveText}>LIVE ANALYSIS</Text>
        </View>
      </View>

      {/* Detection Hero with SVG overlay */}
      <View style={styles.heroContainer}>
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&q=80&w=800' }}
          style={styles.heroImg}
          resizeMode="cover"
        />
        <View style={styles.heroOverlay} />
        {/* SVG bounding boxes */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
            <YoloBox x={15} y={30} w={45} h={35} color={colors.emergencyBlue} />
            <YoloBox x={62} y={52} w={20} h={20} color={colors.emergencyRed} />
          </Svg>
        </View>
        <View style={styles.heroBadges}>
          <View style={styles.badgeRed}><Text style={styles.badgeText}>Threat Detected</Text></View>
          <View style={styles.badgeBlack}><Text style={styles.badgeText}>YOLO v8.2-Pak</Text></View>
        </View>
        <Text style={styles.waterLabel}>WATER (98.4%)</Text>
      </View>

      {/* Stats grid */}
      <View style={styles.statsGrid}>
        {stats.map((s, i) => (
          <View key={i} style={[glassCard, styles.statCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={[styles.statTrend, { color: s.color }]}>{s.trend}</Text>
            </View>
            <Text style={[styles.statLabel, { color: tc.mutedText }]}>{s.label}</Text>
            <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
          </View>
        ))}
      </View>

      {/* AI Reasoning Log */}
      <View style={[glassCardDark, styles.reasoningCard, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Database size={14} color={colors.emergencyBlue} />
          <Text style={[styles.reasoningTitle, { color: tc.mutedText }]}>AI Reasoning Log</Text>
        </View>
        {reasoningLogs.map((log, i) => (
          <Animated.View
            key={i}
            style={[
              styles.logRow,
              { opacity: logAnims[i], transform: [{ translateX: logAnims[i].interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) }] },
            ]}
          >
            <Text style={[styles.logTime, { color: tc.fadedText }]}>{log.time}</Text>
            <log.Icon size={13} color={log.color} />
            <Text style={[styles.logText, { color: tc.subText }]}>
              {log.text}
              {i === reasoningLogs.length - 1 && (
                <Text style={{ color: '#4ADE80' }}> ●</Text>
              )}
            </Text>
          </Animated.View>
        ))}

        {/* Agent workflow */}
        <View style={styles.agentStrip}>
          {agents.map((name, i) => (
            <View key={name} style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <View style={styles.agentPill}>
                <Text style={styles.agentPillText}>{name}</Text>
              </View>
              {i < agents.length - 1 && <ArrowRight size={12} color={`${colors.emergencyBlue}80`} />}
            </View>
          ))}
        </View>
      </View>

      {/* Timeline */}
      <View style={[glassCard, styles.timelineCard, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Clock size={16} color={colors.emergencyBlue} />
          <Text style={[styles.timelineTitle, { color: tc.text }]}>Analysis Timeline</Text>
        </View>
        {analysisTimeline.map((item, i) => {
          const sc =
            item.status === 'CRITICAL' ? colors.emergencyRed
            : item.status === 'VERIFIED' ? colors.emergencyGreen
            : colors.emergencyBlue;
          return (
            <View key={i} style={styles.timelineRow}>
              <View style={[styles.timelineNode, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
                <Text style={[styles.timelineNodeText, { color: tc.mutedText }]}>{item.time}</Text>
              </View>
              <View style={{ flex: 1, paddingBottom: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <View style={[styles.statusBadge, { backgroundColor: `${sc}20` }]}>
                    <Text style={[styles.statusBadgeText, { color: sc }]}>{item.status}</Text>
                  </View>
                  <Text style={[styles.confText, { color: tc.fadedText }]}>Conf: {item.confidence}%</Text>
                </View>
                <Text style={[styles.eventText, { color: tc.subText }]}>{item.event}</Text>
              </View>
              <ChevronRight size={14} color={tc.fadedText} />
            </View>
          );
        })}
      </View>

      {/* Callout */}
      <View style={styles.callout}>
        <BarChart3 size={28} color="#fff" />
        <View style={{ flex: 1 }}>
          <Text style={styles.calloutTitle}>Coordination Model</Text>
          <Text style={styles.calloutSub}>Rerouting emergency resources based on live detection data.</Text>
        </View>
        <CheckCircle2 size={22} color="#fff" />
      </View>

      <View style={[styles.agentStripBottom, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
        {['Signal Agent', 'Crisis Agent', 'Severity Agent'].map((name, i, arr) => (
          <React.Fragment key={name}>
            <View style={styles.agentChip}>
              <Text style={styles.agentChipText}>{name}</Text>
            </View>
            {i < arr.length - 1 && <ArrowRight size={14} color={tc.mutedText} />}
          </React.Fragment>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 130, gap: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  subLabel: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: 2 },
  title: { fontFamily: 'Orbitron_700Bold', fontSize: 22, color: '#fff' },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: 'rgba(255,59,48,0.1)', borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,59,48,0.3)' },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  liveText: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700', color: colors.emergencyRed, textTransform: 'uppercase' },
  heroContainer: { borderRadius: 24, height: 200, overflow: 'hidden', position: 'relative' },
  heroImg: { width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  heroBadges: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', gap: 6 },
  badgeRed: { backgroundColor: colors.emergencyRed, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  badgeBlack: { backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  badgeText: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700', color: '#fff', textTransform: 'uppercase' },
  waterLabel: { position: 'absolute', bottom: 12, left: 12, fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: '#fff', backgroundColor: colors.emergencyBlue, paddingHorizontal: 6, paddingVertical: 2 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '47%', padding: 14, borderRadius: 18 },
  statTrend: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700' },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', fontWeight: '700', marginBottom: 2 },
  statValue: { fontFamily: 'Orbitron_700Bold', fontSize: 18 },
  reasoningCard: { padding: 20, borderRadius: 24 },
  reasoningTitle: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 10, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: 2 },
  logRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  logTime: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.35)', width: 36 },
  logText: { fontFamily: 'Inter_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.75)', flex: 1, lineHeight: 16 },
  agentStrip: { flexDirection: 'row', marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  agentPill: { flex: 1, backgroundColor: `${colors.emergencyBlue}22`, borderWidth: 1, borderColor: `${colors.emergencyBlue}40`, borderRadius: 8, paddingVertical: 4, paddingHorizontal: 4 },
  agentPillText: { fontFamily: 'Inter_400Regular', fontSize: 8, fontWeight: '700', color: colors.emergencyBlue, textAlign: 'center', textTransform: 'uppercase' },
  timelineCard: { padding: 20, borderRadius: 24 },
  timelineTitle: { fontFamily: 'Orbitron_700Bold', fontSize: 11, color: '#fff', textTransform: 'uppercase', letterSpacing: 2 },
  timelineRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  timelineNode: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  timelineNodeText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 7, color: 'rgba(255,255,255,0.6)' },
  statusBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  statusBadgeText: { fontFamily: 'Inter_400Regular', fontSize: 8, fontWeight: '700' },
  confText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.35)' },
  eventText: { fontFamily: 'Inter_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  callout: { backgroundColor: colors.emergencyBlue, borderRadius: 24, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 14 },
  calloutTitle: { fontFamily: 'Inter_400Regular', fontSize: 14, fontWeight: '700', color: '#fff', marginBottom: 2 },
  calloutSub: { fontFamily: 'Inter_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.75)', lineHeight: 16 },
  agentStripBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 16, padding: 14, ...glassCardDark, borderRadius: 16 },
  agentChip: { paddingHorizontal: 10, paddingVertical: 6, backgroundColor: `${colors.emergencyBlue}20`, borderWidth: 1, borderColor: `${colors.emergencyBlue}40`, borderRadius: 8 },
  agentChipText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 10, color: colors.emergencyBlue },
});
