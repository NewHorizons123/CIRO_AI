import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from 'react-native';
import Svg, { Path, Circle, G } from 'react-native-svg';
import {
  Anchor, Truck, AlertTriangle, Play, RotateCcw,
  Activity, CheckCircle2, ChevronRight,
} from 'lucide-react-native';
import { colors } from '../constants/colors';
import { glassCard, glassCardDark } from '../constants/styles';
import { useUserContext } from '../contexts/UserContext';
import { MAPS_KEY } from '../services/api';

// NOTE: The Google Maps API key is fully imported as MAPS_KEY for future integration with react-native-maps.
// For now, the app maintains the lightweight SVG vector coordinate map to conserve bandwidth in remote disaster zones.

// CORRECTION 2: SVG map using react-native-svg, background #0f2027, no react-native-maps
const layers = [
  { name: 'Flood Zones', color: '#EF4444', activeBg: '#EF4444' },
  { name: 'Rescue Routes', color: '#22C55E', activeBg: '#22C55E' },
  { name: 'Blocked Roads', color: '#F97316', activeBg: '#F97316' },
  { name: 'Assets', color: '#3B82F6', activeBg: '#3B82F6' },
];

const assets = [
  { type: 'BOAT', top: '38%', left: '30%', status: 'DISPATCHED' },
  { type: 'TRUCK', top: '58%', left: '52%', status: 'ON_SITE' },
  { type: 'BOAT', top: '22%', left: '44%', status: 'ON_SITE' },
];

export default function LiveCrisisMap() {
  const { profile } = useUserContext();
  const [activeLayers, setActiveLayers] = useState<string[]>(['Flood Zones', 'Rescue Routes', 'Blocked Roads', 'Assets']);
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    console.log('Maps API ready:', MAPS_KEY ? 'YES' : 'NO');
  }, []);

  const toggleLayer = (name: string) => {
    setActiveLayers(prev =>
      prev.includes(name) ? prev.filter(l => l !== name) : [...prev, name]
    );
  };

  const hasLayer = (name: string) => activeLayers.includes(name);

  return (
    <View style={styles.container}>
      {/* SVG Map — CORRECTION 2: dark bg + SVG art */}
      <View style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Indus River */}
          <Path
            d="M 55 0 C 50 20, 60 40, 45 60 C 35 75, 40 90, 30 100"
            stroke="#1e40af"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />
          {/* Flood zones */}
          {hasLayer('Flood Zones') && (
            <G>
              <Circle cx="48" cy="35" r="8" fill="rgba(255,59,48,0.3)" stroke="#FF3B30" strokeWidth="0.5" />
              <Circle cx="35" cy="58" r="12" fill="rgba(255,59,48,0.25)" stroke="#FF3B30" strokeWidth="0.5" />
              <Circle cx="42" cy="75" r="6" fill="rgba(255,59,48,0.2)" stroke="#FF3B30" strokeWidth="0.5" />
            </G>
          )}
          {/* Rescue routes */}
          {hasLayer('Rescue Routes') && (
            <G>
              <Path d="M 55 30 L 45 55" stroke="#34C759" strokeWidth="0.8" strokeDasharray="2,2" />
              <Path d="M 38 50 L 30 72" stroke="#34C759" strokeWidth="0.8" strokeDasharray="2,2" />
              <Path d="M 50 20 L 70 35 L 85 60" stroke="#34C759" strokeWidth="0.8" strokeDasharray="2,2" />
            </G>
          )}
        </Svg>

        {/* Blocked road markers */}
        {hasLayer('Blocked Roads') && (
          <>
            <View style={[styles.mapMarker, { top: '35%', left: '55%' }]}>
              <AlertTriangle size={18} color={colors.emergencyOrange} />
            </View>
            <View style={[styles.mapMarker, { top: '60%', left: '40%' }]}>
              <AlertTriangle size={18} color={colors.emergencyOrange} />
            </View>
            <View style={[styles.mapMarker, { top: '80%', left: '25%' }]}>
              <AlertTriangle size={18} color={colors.emergencyOrange} />
            </View>
          </>
        )}

        {/* Asset markers */}
        {hasLayer('Assets') && assets.map((asset, i) => (
          <View key={i} style={[styles.assetMarker, { top: asset.top as any, left: asset.left as any }]}>
            <View style={[
              styles.assetIcon,
              asset.status === 'DISPATCHED'
                ? { backgroundColor: colors.emergencyBlue }
                : { backgroundColor: colors.emergencyGreen },
            ]}>
              {asset.type === 'BOAT'
                ? <Anchor size={14} color="#fff" />
                : <Truck size={14} color="#fff" />}
            </View>
            <Text style={styles.assetStatus}>{asset.status}</Text>
          </View>
        ))}
      </View>

      {/* Top controls */}
      <View style={styles.topControls}>
        <View style={[glassCard, { padding: 12, borderRadius: 16 }]}>
          <Text style={styles.mapTitle}>{profile.city ? `${profile.city.toUpperCase()} Sector Map` : 'SUKKUR Sector Map'}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
            <View style={[styles.dot, { backgroundColor: colors.emergencyRed }]} />
            <Text style={styles.liveText}>Live Data Link Est.</Text>
          </View>
        </View>
        <TouchableOpacity style={[glassCard, { padding: 10, borderRadius: 20 }]}>
          <Activity size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Layer toggles */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.layerRow}
        contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}
      >
        {layers.map(layer => {
          const active = hasLayer(layer.name);
          return (
            <TouchableOpacity
              key={layer.name}
              style={[styles.layerPill, active
                ? { backgroundColor: layer.activeBg, borderColor: 'rgba(255,255,255,0.3)' }
                : { borderColor: `${layer.color}50` }
              ]}
              onPress={() => toggleLayer(layer.name)}
            >
              <Text style={[styles.layerText, !active && { color: 'rgba(255,255,255,0.4)' }]}>
                {layer.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Flood Simulation Panel */}
      <View style={[glassCardDark, styles.simPanelNew]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <View>
            <Text style={styles.simTitleNew}>FLOOD SIMULATION</Text>
            <Text style={styles.simSubNew}>{isSimulating ? 'Running scenario...' : 'Press play to run'}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity style={styles.simBtnNew} onPress={() => setIsSimulating(true)}>
              <Play size={16} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.simBtnNew, { backgroundColor: 'rgba(255,255,255,0.1)' }]} onPress={() => setIsSimulating(false)}>
              <RotateCcw size={16} color="rgba(255,255,255,0.6)" />
            </TouchableOpacity>
          </View>
        </View>
        {isSimulating && (
          <>
            {['Flood expansion projected +12%', 'Road closure: Shahrah-e-Faisal', 'Rescue priority: Sector B'].map((row, i) => (
              <View key={i} style={styles.simRowNew}>
                <CheckCircle2 size={14} color={colors.emergencyGreen} />
                <Text style={styles.simRowTextNew}>{row}</Text>
              </View>
            ))}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f2027' },
  mapMarker: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  assetMarker: { position: 'absolute', alignItems: 'center', gap: 2 },
  assetIcon: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  assetStatus: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 7, color: '#fff', backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 4, borderRadius: 4, textTransform: 'uppercase' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  topControls: { position: 'absolute', top: 16, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 20 },
  mapTitle: { fontFamily: 'Orbitron_700Bold', fontSize: 12, color: '#fff', textTransform: 'uppercase', letterSpacing: 1 },
  liveText: { fontFamily: 'Inter_400Regular', fontSize: 9, fontWeight: '700', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' },
  layerRow: { position: 'absolute', top: 108, left: 0, right: 0, zIndex: 20 },
  layerPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: 1, backgroundColor: 'transparent' },
  layerText: { fontFamily: 'Inter_400Regular', fontSize: 10, fontWeight: '700', color: '#fff', textTransform: 'uppercase', letterSpacing: 1 },
  simPanelNew: { margin: 12, padding: 14, borderRadius: 20, position: 'absolute', top: 170, left: 0, right: 0, zIndex: 20 },
  simTitleNew: { fontFamily: 'Orbitron_700Bold', fontSize: 11, color: '#fff', letterSpacing: 2 },
  simSubNew: { fontFamily: 'Inter_400Regular', fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 2 },
  simBtnNew: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.emergencyBlue, alignItems: 'center', justifyContent: 'center' },
  simRowNew: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  simRowTextNew: { fontFamily: 'Inter_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.7)' },
});
