import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, ActivityIndicator, ScrollView, Alert,
} from 'react-native';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRoute } from '@react-navigation/native';
import * as Location from 'expo-location';
import Constants from 'expo-constants';
import { colors } from '../constants/colors';
import { glassCard, glassCardDark } from '../constants/styles';
import { Play, RotateCcw, CheckCircle2, Layers, Map as MapIcon, CloudRain, Search, Locate } from 'lucide-react-native';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';

const MAPS_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY || Constants.expoConfig?.extra?.googleMapsKey || '';
const WEATHER_KEY = process.env.EXPO_PUBLIC_WEATHER_KEY || Constants.expoConfig?.extra?.weatherApiKey || '';

interface FloodZone {
  id: string;
  latitude: number;
  longitude: number;
  severity: 'CRITICAL' | 'HIGH' | 'MODERATE';
  label: string;
  radius: number;
}

interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

const SEVERITY_COLORS = {
  CRITICAL: 'rgba(255,59,59,0.35)',
  HIGH: 'rgba(255,140,0,0.3)',
  MODERATE: 'rgba(255,215,0,0.25)',
};

const SEVERITY_STROKE = {
  CRITICAL: '#FF3B3B',
  HIGH: '#FF8C00',
  MODERATE: '#FFD700',
};

const LOCAL_TEXTS: Record<string, Record<string, string>> = {
  search_placeholder: {
    en: "Search City, Village or Coordinate...",
    ur: "شہر، گاؤں یا کوآرڈینیٹس تلاش کریں...",
    sd: "شهر، ڳوٺ يا ڪوآرڊينيٽ ڳوليو...",
    pa: "شہر، پنڈ یا کوآرڈینیٹس لبھو...",
    ps: "ښار، کلی یا همغږي وپلټئ...",
    skr: "شہر، جھوک یا کوآرڈینیٹس لبھو..."
  },
  sat_com: {
    en: "Sat-Com Active",
    ur: "سیٹلائٹ سروس فعال ہے",
    sd: "سيٽلائيٽ سروس فعال آهي",
    pa: "سیٹلائٹ سروس چالو ہے",
    ps: "سپوږمکۍ فعاله ده",
    skr: "سیٹلائٹ سروس چالو ہے"
  },
  weather_metric: {
    en: "WEATHER METRIC",
    ur: "موسمیاتی معلومات",
    sd: "موسمي معلومات",
    pa: "موسمیاتی معلومات",
    ps: "د هوا ځانګړتیاوې",
    skr: "موسمیاتی معلومات"
  },
  simulate_floods: {
    en: "SIMULATE FLOOD THREATS",
    ur: "سیلاب کے خطرات کی نقل کریں",
    sd: "ٻوڏ جي خطرن جو تخمينو",
    pa: "ہڑھ دے خطرات دی نقل کرو",
    ps: "د سیلاب خطرونه وښایاست",
    skr: "ہڑھ دے خطرات دی نقل کرو"
  },
  predictive_model: {
    en: "Compute predictive models",
    ur: "پیش گوئی کرنے والے ماڈلز کا حساب لگائیں",
    sd: "پيش گوئي ڪندڙ ماڊل ڳڻيو",
    pa: "پیش گوئی کرن والے ماڈل دا حساب لاؤ",
    ps: "د وړاندوینو ماډلونه محاسبه کړئ",
    skr: "پیش گوئی کرن والے ماڈل دا حساب لاؤ"
  },
  simulating: {
    en: "Scenario: Sector B basin expansion...",
    ur: "منظر نامہ: سیکٹر بی بیسن پھیلاؤ...",
    sd: "منظرنامو: سيڪٽر بي بيسن جو ڦهلاءُ...",
    pa: "منظر نامہ: سیکٹر بی بیسن دا پھیلاؤ...",
    ps: "سناریو: د بی سکټور د حوزې پراخوالی...",
    skr: "منظر نامہ: سیکٹر بی بیسن دا پھیلاؤ..."
  },
  gps_locking: {
    en: "LOCKING SATELLITE GPS TENSORS...",
    ur: "سیٹلائٹ جی پی ایس لاک ہو رہا ہے...",
    sd: "سيٽلائيٽ جي پي ايس لاڪ ٿي رهيو آهي...",
    pa: "سیٹلائٹ جی پی ایس لاک ہو رہا اے۔..",
    ps: "د سپوږمکۍ جی پی ایس لاک کیږي...",
    skr: "سیٹلائٹ جی پی ایس لاک تھیندا پئے..."
  }
};

export default function LiveCrisisMap() {
  const { theme, lang } = useThemeLanguage();
  const l = lang || 'en';
  const mapRef = useRef<MapView>(null);
  const [region, setRegion] = useState<MapRegion>({
    latitude: 24.8607,
    longitude: 67.0011,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [locationName, setLocationName] = useState('Karachi, Sindh');
  const [weatherData, setWeatherData] = useState<any>(null);
  const [floodZones, setFloodZones] = useState<FloodZone[]>([]);
  const [, setSelectedZone] = useState<FloodZone | null>(null);
  const [showLayers, setShowLayers] = useState({
    floodZones: true,
    weather: true,
    rescue: true,
  });
  const [loading, setLoading] = useState(false);
  const [mapType, setMapType] = useState<'standard' | 'satellite' | 'hybrid'>('standard');
  const [isSimulating, setIsSimulating] = useState(false);

  const route = useRoute<any>();

  useEffect(() => {
    if (route?.params?.latitude && route?.params?.longitude) {
      const lat = parseFloat(route.params.latitude);
      const lng = parseFloat(route.params.longitude);
      const newRegion = {
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.15,
        longitudeDelta: 0.15,
      };
      setRegion(newRegion);
      mapRef.current?.animateToRegion(newRegion, 1000);
      if (route.params.label) setLocationName(route.params.label);
      fetchWeather(lat, lng);
      generateFloodZones(lat, lng);
    } else {
      requestLocationAndLoad();
    }
  }, [route?.params]);

  const requestLocationAndLoad = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      setLoading(true);
      try {
        const loc = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = loc.coords;
        const newRegion = {
          latitude,
          longitude,
          latitudeDelta: 0.3,
          longitudeDelta: 0.3,
        };
        setRegion(newRegion);
        mapRef.current?.animateToRegion(newRegion, 1000);
        await fetchLocationName(latitude, longitude);
        await fetchWeather(latitude, longitude);
        generateFloodZones(latitude, longitude);
      } catch (e) {
        loadDefaultLocation();
      } finally {
        setLoading(false);
      }
    } else {
      loadDefaultLocation();
    }
  };

  const loadDefaultLocation = async () => {
    await fetchWeather(24.8607, 67.0011);
    generateFloodZones(24.8607, 67.0011);
  };

  const fetchLocationName = async (lat: number, lon: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
        { headers: { 'User-Agent': 'CIRO-AI-Emergency-OS' } }
      );
      const data = await res.json();
      const name = data.display_name ?? 'Current Location';
      setLocationName(name.split(',').slice(0, 2).join(','));
    } catch {
      try {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${MAPS_KEY}`
        );
        const data = await res.json();
        const name = data.results?.[0]?.formatted_address ?? 'Current Location';
        setLocationName(name.split(',').slice(0, 2).join(','));
      } catch {
        setLocationName('Current Location');
      }
    }
  };

  const fetchWeather = async (lat: number, lon: number) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_KEY}&units=metric`
      );
      const data = await res.json();
      setWeatherData({
        temp: Math.round(data.main?.temp ?? 0),
        description: data.weather?.[0]?.description ?? '',
        humidity: data.main?.humidity ?? 0,
        wind: Math.round(data.wind?.speed ?? 0),
        rainfall: data.rain?.['1h'] ?? 0,
        city: data.name ?? '',
      });
    } catch {
      setWeatherData(null);
    }
  };

  const generateFloodZones = (centerLat: number, centerLon: number) => {
    const zones: FloodZone[] = [
      {
        id: '1',
        latitude: centerLat + 0.02,
        longitude: centerLon - 0.015,
        severity: 'CRITICAL',
        label: 'Critical Flood Zone',
        radius: 2000,
      },
      {
        id: '2',
        latitude: centerLat - 0.03,
        longitude: centerLon + 0.02,
        severity: 'HIGH',
        label: 'High Risk Area',
        radius: 2500,
      },
      {
        id: '3',
        latitude: centerLat + 0.015,
        longitude: centerLon + 0.025,
        severity: 'MODERATE',
        label: 'Moderate Flooding',
        radius: 3000,
      }
    ];
    setFloodZones(zones);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`,
        { headers: { 'User-Agent': 'CIRO-AI-Emergency-OS' } }
      );
      const data = await res.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        const newRegion = {
          latitude: lat,
          longitude: lng,
          latitudeDelta: 0.15,
          longitudeDelta: 0.15,
        };
        setRegion(newRegion);
        mapRef.current?.animateToRegion(newRegion, 1000);
        const name = data[0].display_name;
        setLocationName(name.split(',').slice(0, 2).join(','));
        await fetchWeather(lat, lng);
        generateFloodZones(lat, lng);
      } else {
        const gRes = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(searchQuery)}&key=${MAPS_KEY}`
        );
        const gData = await gRes.json();
        if (gData.results && gData.results.length > 0) {
          const { lat, lng } = gData.results[0].geometry.location;
          const newRegion = {
            latitude: lat,
            longitude: lng,
            latitudeDelta: 0.15,
            longitudeDelta: 0.15,
          };
          setRegion(newRegion);
          mapRef.current?.animateToRegion(newRegion, 1000);
          const name = gData.results[0].formatted_address;
          setLocationName(name.split(',').slice(0, 2).join(','));
          await fetchWeather(lat, lng);
          generateFloodZones(lat, lng);
        } else {
          Alert.alert('Search Error', 'Location not found.');
        }
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Network Error', 'Unable to fetch location details.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Map View */}
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={PROVIDER_GOOGLE}
        initialRegion={region}
        mapType={mapType}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {/* Render Flood Zones */}
        {showLayers.floodZones && floodZones.map(zone => (
          <React.Fragment key={zone.id}>
            <Marker
              coordinate={{ latitude: zone.latitude, longitude: zone.longitude }}
              title={zone.label}
              description={`Threat level: ${zone.severity}`}
              onPress={() => setSelectedZone(zone)}
            />
            <Circle
              center={{ latitude: zone.latitude, longitude: zone.longitude }}
              radius={zone.radius}
              fillColor={SEVERITY_COLORS[zone.severity]}
              strokeColor={SEVERITY_STROKE[zone.severity]}
              strokeWidth={2}
            />
          </React.Fragment>
        ))}

        {/* Rescue routes / Blocked road markers */}
        {showLayers.rescue && (
          <>
            <Marker
              coordinate={{ latitude: region.latitude - 0.01, longitude: region.longitude + 0.015 }}
              title="Blocked Highway"
              description="Heavy water accumulation"
            >
              <View style={styles.blockedMarkerCircle}>
                <Text style={{ fontSize: 14 }}>⚠️</Text>
              </View>
            </Marker>
            <Marker
              coordinate={{ latitude: region.latitude + 0.01, longitude: region.longitude - 0.02 }}
              title="Rescue Boat Node"
              description="Boats active: 4, Operators: Emergency Services"
            >
              <View style={styles.rescueMarkerCircle}>
                <Text style={{ fontSize: 14 }}>🚤</Text>
              </View>
            </Marker>
          </>
        )}
      </MapView>

      {/* Floating Header & Search Bar */}
      <View style={styles.searchHeader}>
        <View style={[glassCard, styles.searchCard]}>
          <TextInput
            style={styles.searchInput}
            placeholder={LOCAL_TEXTS.search_placeholder[l] || LOCAL_TEXTS.search_placeholder['en']}
            placeholderTextColor="rgba(255,255,255,0.4)"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch} disabled={isSearching}>
            {isSearching ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Search size={16} color="#fff" />
            )}
          </TouchableOpacity>
        </View>

        {/* Location & Connection Health Pill */}
        <View style={styles.locationPillRow}>
          <View style={[glassCard, styles.locationPill]}>
            <Text style={styles.locationName} numberOfLines={1}>{locationName}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={[styles.dot, { backgroundColor: colors.emergencyGreen }]} />
              <Text style={styles.telemetryText}>{LOCAL_TEXTS.sat_com[l] || LOCAL_TEXTS.sat_com['en']}</Text>
            </View>
          </View>
          <TouchableOpacity style={[glassCard, styles.locateBtn]} onPress={requestLocationAndLoad}>
            <Locate size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Right Controls Panel (Layers & Map Type) */}
      <View style={styles.rightControlsPanel}>
        {/* Toggle Layers */}
        <TouchableOpacity
          style={[glassCard, styles.panelIconBtn, showLayers.floodZones && styles.activePanelBtn]}
          onPress={() => setShowLayers(p => ({ ...p, floodZones: !p.floodZones }))}
          activeOpacity={0.75}
        >
          <Layers size={18} color="#fff" />
        </TouchableOpacity>

        {/* Map View Mode */}
        <TouchableOpacity
          style={[glassCard, styles.panelIconBtn]}
          onPress={() => {
            const nextType = mapType === 'standard' ? 'satellite' : mapType === 'satellite' ? 'hybrid' : 'standard';
            setMapType(nextType);
          }}
          activeOpacity={0.75}
        >
          <MapIcon size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Dynamic Weather overlay */}
      {weatherData && showLayers.weather && (
        <View style={[glassCardDark, styles.weatherOverlay]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <CloudRain size={16} color={colors.emergencyBlue} />
            <Text style={styles.weatherTitle}>{weatherData.city.toUpperCase()} {LOCAL_TEXTS.weather_metric[l] || LOCAL_TEXTS.weather_metric['en']}</Text>
          </View>
          <Text style={styles.weatherText}>
            Temp: <Text style={{ color: '#fff', fontWeight: '700' }}>{weatherData.temp}°C</Text> • Humidity: <Text style={{ color: '#fff', fontWeight: '700' }}>{weatherData.humidity}%</Text> • Wind: <Text style={{ color: '#fff', fontWeight: '700' }}>{weatherData.wind} km/h</Text>
          </Text>
          <Text style={styles.weatherDesc}>
            Advice: {weatherData.description.toUpperCase()} • Rainfall: {weatherData.rainfall} mm/hr
          </Text>
        </View>
      )}

      {/* Simulation Controller Drawer */}
      <View style={[glassCardDark, styles.simPanel]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={styles.simTitle}>{LOCAL_TEXTS.simulate_floods[l] || LOCAL_TEXTS.simulate_floods['en']}</Text>
            <Text style={styles.simSubText}>
              {isSimulating 
                ? (LOCAL_TEXTS.simulating[l] || LOCAL_TEXTS.simulating['en']) 
                : (LOCAL_TEXTS.predictive_model[l] || LOCAL_TEXTS.predictive_model['en'])}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity style={styles.simActionBtn} onPress={() => setIsSimulating(true)}>
              <Play size={16} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.simActionBtn, { backgroundColor: 'rgba(255,255,255,0.08)' }]} onPress={() => setIsSimulating(false)}>
              <RotateCcw size={16} color="rgba(255,255,255,0.5)" />
            </TouchableOpacity>
          </View>
        </View>

        {isSimulating && (
          <ScrollView style={styles.simScroll} showsVerticalScrollIndicator={false}>
            {[
              'Basin runoff projection: +15.4% expansion',
              'Saima Mall road coordinates saturated',
              'Evacuation route Sector A compromised'
            ].map((sim, i) => (
              <View key={i} style={styles.simRow}>
                <CheckCircle2 size={12} color={colors.emergencyGreen} />
                <Text style={styles.simRowText}>{sim}</Text>
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Loading state indicator overlay */}
      {loading && (
        <View style={[StyleSheet.absoluteFill, styles.loadingOverlay]}>
          <ActivityIndicator size="large" color={colors.emergencyBlue} />
          <Text style={styles.loadingText}>
            {LOCAL_TEXTS.gps_locking[l] || LOCAL_TEXTS.gps_locking['en']}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  searchHeader: { position: 'absolute', top: 16, left: 16, right: 16, gap: 10, zIndex: 10 },
  searchCard: { flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 14, paddingHorizontal: 12, backgroundColor: '#090f1d', borderWidth: 1.5, borderColor: 'rgba(0,163,255,0.2)' },
  searchInput: { flex: 1, color: '#fff', fontFamily: 'Inter_400Regular', fontSize: 13, marginRight: 8 },
  searchBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: colors.emergencyBlue, alignItems: 'center', justifyContent: 'center' },
  
  locationPillRow: { flexDirection: 'row', gap: 8 },
  locationPill: { flex: 1, height: 42, borderRadius: 12, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#090f1d', borderWidth: 1.5, borderColor: 'rgba(0,163,255,0.2)' },
  locationName: { fontFamily: 'Orbitron_700Bold', fontSize: 11, color: '#fff', flex: 0.7 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  telemetryText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 8, color: colors.emergencyGreen, textTransform: 'uppercase' },
  locateBtn: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#090f1d', borderWidth: 1.5, borderColor: 'rgba(0,163,255,0.2)' },

  rightControlsPanel: { position: 'absolute', right: 16, top: 130, gap: 8, zIndex: 10 },
  panelIconBtn: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#090f1d', borderWidth: 1.5, borderColor: 'rgba(0,163,255,0.2)' },
  activePanelBtn: { backgroundColor: `${colors.emergencyBlue}40`, borderColor: colors.emergencyBlue },

  weatherOverlay: { position: 'absolute', bottom: 125, left: 16, right: 16, padding: 12, borderRadius: 18, zIndex: 10, borderLeftWidth: 4, borderLeftColor: colors.emergencyBlue, backgroundColor: '#050a14', borderWidth: 1.5, borderColor: 'rgba(0,163,255,0.2)' },
  weatherTitle: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: '#60A5FA', letterSpacing: 1 },
  weatherText: { fontFamily: 'Inter_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.9)', marginTop: 4 },
  weatherDesc: { fontFamily: 'Inter_400Regular', fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 2 },

  simPanel: { position: 'absolute', bottom: 16, left: 16, right: 16, padding: 14, borderRadius: 24, zIndex: 10, maxHeight: 160, backgroundColor: '#050a14', borderWidth: 1.5, borderColor: 'rgba(0,163,255,0.2)' },
  simTitle: { fontFamily: 'Orbitron_700Bold', fontSize: 11, color: '#fff', letterSpacing: 1.5 },
  simSubText: { fontFamily: 'Inter_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  simActionBtn: { width: 34, height: 34, borderRadius: 8, backgroundColor: colors.emergencyBlue, alignItems: 'center', justifyContent: 'center' },
  simScroll: { marginTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 8 },
  simRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 5 },
  simRowText: { fontFamily: 'Inter_400Regular', fontSize: 10, color: 'rgba(255,255,255,0.85)' },

  blockedMarkerCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,140,0,0.2)', borderWidth: 1.5, borderColor: colors.emergencyOrange, alignItems: 'center', justifyContent: 'center' },
  rescueMarkerCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(0,128,255,0.2)', borderWidth: 1.5, borderColor: colors.emergencyBlue, alignItems: 'center', justifyContent: 'center' },

  loadingOverlay: { backgroundColor: 'rgba(10,10,15,0.75)', justifyContent: 'center', alignItems: 'center', gap: 12, zIndex: 50 },
  loadingText: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 11, color: '#fff', letterSpacing: 1.5 },
});
