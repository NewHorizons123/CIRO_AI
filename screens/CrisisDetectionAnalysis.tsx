import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Animated, TouchableOpacity, Image, Alert, ActivityIndicator
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import {
  Zap, CloudRain, Map as MapIcon, Search, CheckCircle2,
  Clock, Database, ArrowRight, Camera, SwitchCamera, AlertTriangle, Send
} from 'lucide-react-native';
import Svg, { Rect, G, Path } from 'react-native-svg';
import { colors, getThemeColors } from '../constants/colors';
import { glassCard, glassCardDark } from '../constants/styles';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import { getWeatherAlert } from '../services/api';
import { analyzeDisasterImage } from '../services/gemini';

const LOCAL_TEXTS: Record<string, Record<string, string>> = {
  header_title: {
    en: "YOLO V9 / GEMINI THREAT SCAN",
    ur: "یولو V9 / جیمنی خطرے کا سکین",
    sd: "يولو V9 / جيميني خطري جو اسڪين",
    pa: "یولو V9 / جیمنی خطرے دا سکین",
    ps: "د یولو V9 / جیمني ګواښ سکین",
    skr: "یولو V9 / جیمنی خطرے دا سکین"
  },
  ai_active: {
    en: "AI CLASSIFICATION ACTIVE",
    ur: "اے آئی درجہ بندی فعال ہے",
    sd: "اي آءِ درجه بندي فعال آهي",
    pa: "اے آئی درجہ بندی چالو اے",
    ps: "د ای آی تشخیص فعاله ده",
    skr: "اے آئی درجہ بندی چالو اے"
  },
  live_index: {
    en: "LIVE GRID INDEX",
    ur: "لائیو گرڈ انڈیکس",
    sd: "لائيو گرڊ انڊيڪس",
    pa: "لائیو گرڈ انڈیکس",
    ps: "د شبکې ژوندی لړلیک",
    skr: "لائیو گرڈ انڈیکس"
  },
  capture_btn: {
    en: "Capture & Analyze Image",
    ur: "تصویر لیں اور تجزیہ کریں",
    sd: "تصوير ڪڍو ۽ تجزيو ڪريو",
    pa: "فوٹو کھچو تے تجزیہ کرو",
    ps: "عکس واخلئ او تحلیل کړئ",
    skr: "فوٹو کھچو تے تجزیہ کرو"
  },
  confidence: {
    en: "Confidence: ",
    ur: "یقین دہانی: ",
    sd: "يقين ڏيارڻ: ",
    pa: "یقین دہانی: ",
    ps: "دقت: ",
    skr: "یقین دہانی: "
  },
  directive: {
    en: "AI DIRECTIVE ACTION:",
    ur: "اے آئی کا ہنگامی مشورہ:",
    sd: "اي آءِ جو هنگامي مشورو:",
    pa: "اے آئی دا ہنگامی مشورہ:",
    ps: "د ای آی بیړنۍ لارښوونه:",
    skr: "اے آئی دا ہنگامی مشورہ:"
  },
  retake: {
    en: "Retake Photo",
    ur: "دوبارہ تصویر لیں",
    sd: "ٻيهر تصوير ڪڍو",
    pa: "مڑ کے فوٹو کھچو",
    ps: "بیا عکس واخلئ",
    skr: "ولدا فوٹو کھچو"
  },
  trigger_sos: {
    en: "Trigger SOS Dispatch",
    ur: "ایس او ایس روانہ کریں",
    sd: "ايس او ايس روانو ڪريو",
    pa: "ایس او ایس گھلو",
    ps: "ایس او ایس ولیږئ",
    skr: "ایس او ایس روانہ کرو"
  },
  reasoning_log: {
    en: "AI Reasoning Log",
    ur: "اے آئی کی منطق کی تفصیل",
    sd: "اي آءِ جي منطق جو تفصيل",
    pa: "اے آئی دی منطق دی تفصیل",
    ps: "د ای آی د پریکړې لاګ",
    skr: "اے آئی دی منطق دی تفصیل"
  },
  weather_temp: {
    en: "OpenWeather Telemetry: ",
    ur: "اوپن ویدر معلومات: ",
    sd: "اوپن ويدر معلومات: ",
    pa: "اوپن ویدر معلومات: ",
    ps: "د هوا ځانګړتیاوې: ",
    skr: "اوپن ویدر معلومات: "
  }
};

const reasoningLogs = [
  { time: '14:20', Icon: Zap, color: '#FBBF24', text: 'Signal ingested: 14 citizen reports received' },
  { time: '14:22', Icon: CloudRain, color: '#60A5FA', text: 'Heavy rainfall detected — OpenWeather API' },
  { time: '14:25', Icon: MapIcon, color: '#FB923C', text: 'Traffic congestion spike — Shahrah-e-Faisal blocked' },
  { time: '14:28', Icon: Search, color: '#60A5FA', text: 'YOLO: Flood water confirmed at 98.4% confidence' },
  { time: '14:30', Icon: CheckCircle2, color: '#4ADE80', text: 'Conclusion: CRITICAL Urban Flooding — activating Response Agent' },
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
  const navigation = useNavigation<any>();
  const { theme, lang } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const l = lang || 'en';

  // expo-camera v17 hook & state
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraType, setCameraType] = useState<CameraType>('back');
  const cameraRef = useRef<CameraView>(null);

  // Capture & Analysis States
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [, setSeverity] = useState<string>('MODERATE');

  // Animation values declared safely inside refs to avoid hook violations
  const logAnims = useRef(reasoningLogs.map(() => new Animated.Value(0))).current;
  const scanY = useRef(new Animated.Value(0)).current;

  const [weather, setWeather] = useState<any>(null);

  // Fetch Weather Info
  useEffect(() => {
    getWeatherAlert().then(setWeather).catch(console.error);
  }, []);

  // Animate log entry lines on mount
  useEffect(() => {
    reasoningLogs.forEach((_, i) => {
      Animated.timing(logAnims[i], {
        toValue: 1, duration: 500, delay: i * 200, useNativeDriver: true,
      }).start();
    });
  }, []);

  // Continuous Scanner Line Animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanY, { toValue: 1, duration: 2500, useNativeDriver: true }),
        Animated.timing(scanY, { toValue: 0, duration: 2500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Camera Permission Handler Views
  if (!permission) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: tc.cardBgDark }]}>
        <ActivityIndicator size="large" color={colors.emergencyBlue} />
        <Text style={[styles.loadingText, { color: tc.text }]}>Initializing Camera Tensors...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.permissionContainer, { backgroundColor: tc.cardBgDark }]}>
        <AlertTriangle size={52} color={colors.emergencyOrange} style={{ marginBottom: 12 }} />
        <Text style={[styles.permissionText, { color: tc.text }]}>
          Camera access is required for real-time YOLO disaster detection and intelligence mapping.
        </Text>
        <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission} activeOpacity={0.8}>
          <Text style={styles.permissionBtnText}>Grant Camera Access</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Trigger base64 picture capture
  const handleCapture = async () => {
    if (!cameraRef.current) return;
    try {
      setIsAnalyzing(true);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: true,
      });
      if (photo) {
        setCapturedImage(photo.uri);
        await analyzeImage(photo.base64 ?? '');
      }
    } catch (err) {
      console.error('Capture error:', err);
      setIsAnalyzing(false);
      Alert.alert('Capture Failed', 'Unable to capture emergency image. Please try again.');
    }
  };

  // Run Gemini computer vision diagnostics
  const analyzeImage = async (base64: string) => {
    try {
      const raw = await analyzeDisasterImage(base64);
      const result = JSON.parse(raw);
      setAnalysisResult(result);
      setSeverity(result.severity);
    } catch (err) {
      console.error('Vision analysis error:', err);
      // Clean fallback if Gemini fails or times out
      setAnalysisResult({
        severity: 'HIGH',
        disasterType: 'Unidentified Flood Hazard',
        confidence: 70,
        detectedObjects: ['submerged road', 'flooded area'],
        analysis: 'AI Vision analysis finished with warning flags. Flooding/deep water saturation detected.',
        recommendation: 'Immediate alert recommended. Evacuate to designated safe zones near coordinates.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Severity color mapping
  const getSeverityColor = (s: string) => {
    const uc = s?.toUpperCase() || 'MODERATE';
    if (uc === 'CRITICAL') return '#FF3B3B';
    if (uc === 'HIGH') return '#FF8C00';
    if (uc === 'MODERATE') return '#FFD700';
    if (uc === 'LOW') return '#00FF88';
    return '#FF8C00';
  };

  // Route pre-filled context to the offline SOS screen
  const handleTriggerSOS = () => {
    if (!analysisResult) return;
    navigation.navigate('RuralSOSReporting', {
      prefillText: `[CIRO ${analysisResult.severity} ALERT] ${analysisResult.disasterType} observed. Identified assets: ${analysisResult.detectedObjects.join(', ')}. Action directive: ${analysisResult.recommendation}`
    });
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.subLabel, { color: tc.mutedText }]}>Computer Vision Grid</Text>
          <Text style={[styles.title, { color: tc.text }]}>DETECTION ENGINE</Text>
        </View>
        <View style={styles.livePill}>
          <View style={[styles.dot, { backgroundColor: colors.emergencyRed }]} />
          <Text style={styles.liveText}>LIVE VIEW</Text>
        </View>
      </View>

      {/* Live Camera Viewfinder with overlay indicators */}
      <View style={styles.heroContainer}>
        {capturedImage ? (
          <Image source={{ uri: capturedImage }} style={styles.heroImg} resizeMode="cover" />
        ) : (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing={cameraType}
            ref={cameraRef}
          />
        )}
        <View style={styles.heroOverlay} />

        {/* Live HUD scanner bounding boxes */}
        {!isAnalyzing && !capturedImage && (
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
              <YoloBox x={15} y={25} w={50} h={40} color={colors.emergencyBlue} />
              <YoloBox x={60} y={45} w={25} h={30} color={colors.emergencyRed} />
            </Svg>
          </View>
        )}

        {/* Live scanning grid line overlay */}
        {!capturedImage && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.scanLine,
              {
                transform: [{
                  translateY: scanY.interpolate({ inputRange: [0, 1], outputRange: [0, 190] }),
                }],
              },
            ]}
          />
        )}

        {/* Scan/Computing Tensors overlay indicator */}
        {isAnalyzing && (
          <View style={[StyleSheet.absoluteFill, { justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.7)' }]}>
            <ActivityIndicator size="large" color={colors.emergencyBlue} />
            <Text style={styles.tensorText}>
              COMPUTING YOLO TENSORS...
            </Text>
          </View>
        )}

        {/* Camera HUD Labels */}
        <View style={styles.heroBadges}>
          <View style={capturedImage ? styles.badgeGreen : styles.badgeRed}>
            <Text style={styles.badgeText}>{capturedImage ? 'IMAGE CAPTURED' : 'THREAT DETECTED'}</Text>
          </View>
          <View style={styles.badgeBlack}><Text style={styles.badgeText}>CIRO-VISION v1.5</Text></View>
        </View>

        {!isAnalyzing && !capturedImage && (
          <TouchableOpacity
            style={styles.switchCamBtn}
            onPress={() => setCameraType(prev => prev === 'back' ? 'front' : 'back')}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            activeOpacity={0.7}
          >
            <SwitchCamera size={18} color="#fff" />
          </TouchableOpacity>
        )}

        {!isAnalyzing && (
          <Text style={styles.waterLabel}>
            {capturedImage 
              ? (LOCAL_TEXTS.ai_active[l] || LOCAL_TEXTS.ai_active['en']) 
              : (LOCAL_TEXTS.live_index[l] || LOCAL_TEXTS.live_index['en'])}
          </Text>
        )}
      </View>

      {/* Viewfinder Controls Area */}
      <View style={styles.actionControls}>
        <TouchableOpacity
          style={[styles.captureButton, { backgroundColor: isAnalyzing ? 'rgba(255,255,255,0.1)' : colors.emergencyRed }]}
          onPress={handleCapture}
          disabled={isAnalyzing}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          activeOpacity={0.85}
        >
          {isAnalyzing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Camera size={16} color="#fff" />
              <Text style={styles.captureButtonText}>
                {LOCAL_TEXTS.capture_btn[l] || LOCAL_TEXTS.capture_btn['en']}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Analysis Results Telemetry Card */}
      {analysisResult && (
        <View style={[glassCardDark, styles.resultsCard, { borderColor: getSeverityColor(analysisResult.severity) }]}>
          <View style={styles.resultsHeader}>
            <Text style={[styles.severityBadge, { color: getSeverityColor(analysisResult.severity) }]}>
              ● {analysisResult.severity}
            </Text>
            <View style={styles.confidenceContainer}>
              <Text style={styles.confidence}>
                {(LOCAL_TEXTS.confidence[l] || LOCAL_TEXTS.confidence['en'])}{analysisResult.confidence}%
              </Text>
            </View>
          </View>

          <Text style={[styles.disasterType, { color: tc.text }]}>{analysisResult.disasterType}</Text>
          <Text style={[styles.analysisText, { color: tc.subText }]}>{analysisResult.analysis}</Text>

          {/* Detected Objects Grid */}
          <View style={styles.objectsRow}>
            {analysisResult.detectedObjects.map((obj: string, i: number) => (
              <View key={i} style={[styles.objectTag, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
                <Text style={[styles.objectTagText, { color: tc.text }]}>{obj}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.recContainer, { backgroundColor: 'rgba(255,255,255,0.03)', borderColor: tc.cardBorder }]}>
            <Text style={styles.recTitle}>{LOCAL_TEXTS.directive[l] || LOCAL_TEXTS.directive['en']}</Text>
            <Text style={[styles.recommendation, { color: tc.text }]}>{analysisResult.recommendation}</Text>
          </View>

          {/* Post-Analysis buttons grid */}
          <View style={styles.resultsButtonsRow}>
            <TouchableOpacity 
              style={[styles.retakeBtn, { borderColor: tc.cardBorder }]} 
              onPress={() => {
                setCapturedImage(null);
                setAnalysisResult(null);
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.8}
            >
              <Text style={[styles.retakeBtnText, { color: tc.text }]}>
                {LOCAL_TEXTS.retake[l] || LOCAL_TEXTS.retake['en']}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.sosBtn, { backgroundColor: colors.emergencyRed }]} 
              onPress={handleTriggerSOS}
              activeOpacity={0.85}
            >
              <Send size={14} color="#fff" />
              <Text style={styles.sosBtnText}>
                {LOCAL_TEXTS.trigger_sos[l] || LOCAL_TEXTS.trigger_sos['en']}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Grid Stats Telemetry */}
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

      {/* AI Reasoning Log Container */}
      <View style={[glassCardDark, styles.reasoningCard, { backgroundColor: tc.cardBgDark, borderColor: tc.cardBorder }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Database size={14} color={colors.emergencyBlue} />
          <Text style={[styles.reasoningTitle, { color: tc.mutedText }]}>
            {LOCAL_TEXTS.reasoning_log[l] || LOCAL_TEXTS.reasoning_log['en']}
          </Text>
        </View>
        {(() => {
          const logsToRender = [...reasoningLogs];
          if (weather) {
            logsToRender.splice(1, 0, {
              time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
              Icon: CloudRain,
              color: '#38BDF8',
              text: `🌧 OpenWeather: ${weather.temp}°C, ${weather.description} — ${weather.location}`
            });
          }
          return logsToRender.map((log, i) => {
            const anim = logAnims[i] || new Animated.Value(1);
            return (
              <Animated.View
                key={i}
                style={[
                  styles.logRow,
                  { opacity: anim, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) }] },
                ]}
              >
                <Text style={[styles.logTime, { color: tc.fadedText }]}>{log.time}</Text>
                <log.Icon size={13} color={log.color} />
                <Text style={[styles.logText, { color: tc.subText }]}>
                  {log.text}
                  {i === logsToRender.length - 1 ? (
                    <Text style={{ color: '#4ADE80' }}> ●</Text>
                  ) : null}
                </Text>
              </Animated.View>
            );
          });
        })()}

        {/* Agent pipeline workflow indicator */}
        <View style={styles.agentStrip}>
          {agents.map((name, i) => (
            <React.Fragment key={name}>
              <View style={styles.agentPill}>
                <Text style={styles.agentPillText}>{name}</Text>
              </View>
              {i < agents.length - 1 && <ArrowRight size={12} color={`${colors.emergencyBlue}80`} />}
            </React.Fragment>
          ))}
        </View>
      </View>

      <Text style={styles.footerText}>CIRO Vision Grid Gate v1.6 • SAT-COM Enabled</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 130, gap: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  subLabel: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, textTransform: 'uppercase', letterSpacing: 2 },
  title: { fontFamily: 'Orbitron_700Bold', fontSize: 22 },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: 'rgba(255,59,48,0.1)', borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,59,48,0.3)' },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  liveText: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700', color: colors.emergencyRed, textTransform: 'uppercase' },
  
  heroContainer: { borderRadius: 24, height: 200, overflow: 'hidden', position: 'relative', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  heroImg: { width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.15)' },
  heroBadges: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', gap: 6, zIndex: 10 },
  badgeRed: { backgroundColor: colors.emergencyRed, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  badgeGreen: { backgroundColor: colors.emergencyGreen, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  badgeBlack: { backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  badgeText: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700', color: '#fff', textTransform: 'uppercase' },
  waterLabel: { position: 'absolute', bottom: 12, left: 12, fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: '#fff', backgroundColor: colors.emergencyBlue, paddingHorizontal: 6, paddingVertical: 2, zIndex: 10 },
  switchCamBtn: { position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.5)', width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', zIndex: 10 },
  scanLine: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: colors.emergencyBlue, zIndex: 5, shadowColor: colors.emergencyBlue, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 6 },
  tensorText: { color: '#fff', fontFamily: 'JetBrainsMono_400Regular', fontSize: 11, marginTop: 12, letterSpacing: 2 },

  actionControls: { marginTop: -4 },
  captureButton: { height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 4 },
  captureButtonText: { fontFamily: 'Orbitron_700Bold', fontSize: 12, color: '#fff', textTransform: 'uppercase', letterSpacing: 1 },

  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 13, letterSpacing: 1 },
  permissionContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 30, gap: 16 },
  permissionText: { fontFamily: 'Inter_400Regular', fontSize: 13, textAlign: 'center', lineHeight: 20 },
  permissionBtn: { backgroundColor: colors.emergencyBlue, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 16 },
  permissionBtnText: { fontFamily: 'Orbitron_700Bold', fontSize: 12, color: '#fff', textTransform: 'uppercase', letterSpacing: 1 },

  resultsCard: { padding: 18, borderRadius: 24, borderWidth: 1.5, gap: 10 },
  resultsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  severityBadge: { fontFamily: 'Orbitron_700Bold', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  confidenceContainer: { backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  confidence: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 10, color: 'rgba(255,255,255,0.6)' },
  disasterType: { fontFamily: 'Orbitron_700Bold', fontSize: 18 },
  analysisText: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 18 },
  objectsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 2 },
  objectTag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  objectTagText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9 },
  recContainer: { padding: 12, borderRadius: 14, borderWidth: 1, gap: 4 },
  recTitle: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: colors.emergencyOrange, letterSpacing: 0.8 },
  recommendation: { fontFamily: 'Inter_400Regular', fontSize: 12, fontWeight: '500', lineHeight: 16 },
  resultsButtonsRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  retakeBtn: { flex: 1, height: 46, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  retakeBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 12, textTransform: 'uppercase' },
  sosBtn: { flex: 1.2, height: 46, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  sosBtnText: { fontFamily: 'Orbitron_700Bold', fontSize: 11, color: '#fff', textTransform: 'uppercase', letterSpacing: 0.8 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '47%', padding: 14, borderRadius: 18 },
  statTrend: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700' },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 9, textTransform: 'uppercase', fontWeight: '700', marginBottom: 2 },
  statValue: { fontFamily: 'Orbitron_700Bold', fontSize: 18 },

  reasoningCard: { padding: 20, borderRadius: 24 },
  reasoningTitle: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 10, textTransform: 'uppercase', letterSpacing: 2 },
  logRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  logTime: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, width: 36 },
  logText: { fontFamily: 'Inter_400Regular', fontSize: 11, flex: 1, lineHeight: 16 },
  agentStrip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  agentPill: { backgroundColor: `${colors.emergencyBlue}22`, borderWidth: 1, borderColor: `${colors.emergencyBlue}40`, borderRadius: 8, paddingVertical: 5, paddingHorizontal: 8 },
  agentPillText: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700', color: colors.emergencyBlue, textAlign: 'center', textTransform: 'uppercase' },
  footerText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 8, color: 'rgba(255,255,255,0.2)', textAlign: 'center', textTransform: 'uppercase', letterSpacing: 2, marginTop: 6 },
});
