import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import Svg, { Rect, G, Path } from 'react-native-svg';
import { ShieldAlert, Zap, Camera, SwitchCamera, AlertTriangle } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { glassCard } from '../constants/styles';

export default function YOLODetection() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [scanning, setScanning] = useState(true);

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

  // Scanning line animation
  const scanY = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanY, { toValue: 1, duration: 3000, useNativeDriver: true }),
        Animated.timing(scanY, { toValue: 0, duration: 3000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // HUD slide-in
  const hudAnim = useRef(new Animated.Value(20)).current;
  const hudOpacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(hudAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      Animated.timing(hudOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  if (!permission) return <View style={{ flex: 1, backgroundColor: '#000' }} />;
  if (!permission.granted) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center', gap: 20 }]}>
        <AlertTriangle size={48} color={colors.emergencyOrange} />
        <Text style={{ color: '#fff', fontFamily: 'Inter_400Regular', textAlign: 'center', paddingHorizontal: 40 }}>
          Camera permission is required for YOLO hazard detection.
        </Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera view */}
      <CameraView style={StyleSheet.absoluteFill} facing={facing}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.35)' }]} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'transparent', borderWidth: 40, borderColor: 'rgba(0,0,0,0.25)' }]} />
      </CameraView>

      {/* SVG bounding boxes */}
      {scanning && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
            {/* Flood water box */}
            <YoloBox x={10} y={20} w={80} h={50} color={colors.emergencyBlue} />
            {/* Stranded person box */}
            <YoloBox x={55} y={52} w={20} h={22} color={colors.emergencyRed} />
          </Svg>
        </View>
      )}

      {/* Scanning line */}
      {scanning && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.scanLine,
            {
              transform: [{
                translateY: scanY.interpolate({ inputRange: [0, 1], outputRange: [0, 600] }),
              }],
            },
          ]}
        />
      )}

      {/* Top controls */}
      <View style={styles.topControls}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={[styles.recDot, { backgroundColor: colors.emergencyRed }]} />
            <Text style={styles.recText}>REC • 00:12:44</Text>
          </View>
          <Text style={styles.zoneText}>PAK-SINDH-ZONE_04</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity
            style={[styles.hudBtn, { backgroundColor: scanning ? colors.emergencyBlue : 'rgba(255,255,255,0.1)' }]}
            onPress={() => setScanning(s => !s)}
          >
            <Text style={{ color: '#fff', fontFamily: 'JetBrainsMono_400Regular', fontSize: 10 }}>
              {scanning ? '◉ SCAN' : '◻ STOP'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[glassCard, { padding: 8, borderRadius: 20 }]}
            onPress={() => setFacing(f => f === 'back' ? 'front' : 'back')}
          >
            <SwitchCamera size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Floating HUD */}
      <Animated.View style={[styles.hud, { transform: [{ translateX: hudAnim }], opacity: hudOpacity }]}>
        <View style={[glassCard, styles.hudCard]}>
          <ShieldAlert size={18} color={colors.emergencyRed} />
          <Text style={styles.hudLabel}>Threat Level</Text>
          <Text style={[styles.hudValue, { color: colors.emergencyRed }]}>CRITICAL</Text>
        </View>
        <View style={[glassCard, styles.hudCard]}>
          <Zap size={18} color={colors.emergencyBlue} />
          <Text style={styles.hudLabel}>Confidence</Text>
          <Text style={[styles.hudValue, { color: colors.emergencyBlue }]}>94.2%</Text>
        </View>
      </Animated.View>

      {/* Detection Results HUD */}
      {scanning && (
        <View style={styles.detectionPanel}>
          <Text style={styles.detectionTitle}>DETECTIONS — 2 objects</Text>
          {[
            { label: 'Flood Water', conf: 99.8, color: colors.emergencyBlue },
            { label: 'Stranded Person', conf: 92.4, color: colors.emergencyRed },
          ].map(d => (
            <View key={d.label} style={styles.detectionRow}>
              <View style={[styles.detectionBadge, { backgroundColor: d.color }]}>
                <Text style={styles.detectionBadgeText}>{d.label}</Text>
              </View>
              <Text style={styles.detectionConf}>{d.conf}%</Text>
            </View>
          ))}
        </View>
      )}

      {/* Bottom actions */}
      <View style={styles.bottom}>
        <View style={[glassCard, styles.alertCard]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <AlertTriangle size={14} color={colors.emergencyRed} />
            <Text style={styles.alertTitle}>Emergency Detected</Text>
          </View>
          <Text style={styles.alertDesc}>
            Stranded person detected in deep water. High rescue urgency suggested.
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8}>
            <Camera size={16} color="#fff" />
            <Text style={styles.actionText}>Capture & Analyze</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.emergencyRed }]} activeOpacity={0.8}>
            <Zap size={16} color="#fff" />
            <Text style={styles.actionText}>Trigger Rescue Alert</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  scanLine: {
    position: 'absolute', left: 0, right: 0, height: 2,
    backgroundColor: colors.emergencyBlue,
    shadowColor: colors.emergencyBlue, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 8,
    zIndex: 10,
  },
  topControls: { position: 'absolute', top: 20, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 20 },
  recDot: { width: 8, height: 8, borderRadius: 4 },
  recText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.8)', fontWeight: '700', letterSpacing: 2 },
  zoneText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 8, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', marginTop: 2 },
  hud: { position: 'absolute', right: 16, top: 100, gap: 10, zIndex: 20 },
  hudCard: { width: 110, padding: 12, borderRadius: 18, gap: 2 },
  hudLabel: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', marginTop: 2 },
  hudValue: { fontFamily: 'Orbitron_700Bold', fontSize: 18 },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, paddingBottom: 140, gap: 12, zIndex: 20 },
  alertCard: { padding: 14, borderRadius: 22, borderLeftWidth: 4, borderLeftColor: colors.emergencyRed },
  alertTitle: { fontFamily: 'Inter_400Regular', fontSize: 12, fontWeight: '700', color: '#fff', textTransform: 'uppercase' },
  alertDesc: { fontFamily: 'Inter_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.65)', lineHeight: 16 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.emergencyBlue, paddingVertical: 16, borderRadius: 18 },
  actionText: { fontFamily: 'Inter_400Regular', fontSize: 11, fontWeight: '700', color: '#fff', textTransform: 'uppercase' },
  permBtn: { backgroundColor: colors.emergencyBlue, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 16 },
  hudBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  detectionPanel: { position: 'absolute', bottom: 90, left: 16, right: 16, ...glassCard, padding: 14, borderRadius: 16, gap: 8, zIndex: 25 },
  detectionTitle: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 4 },
  detectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  detectionBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  detectionBadgeText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 10, color: '#fff', fontWeight: '700' },
  detectionConf: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 12, color: '#fff', fontWeight: '700' },
});
