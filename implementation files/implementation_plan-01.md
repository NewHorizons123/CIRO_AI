# CIRO AI — React Native Expo Conversion Plan

Converting the CIRO AI React + Vite web app into a full React Native Expo mobile app, screen by screen.

---

## Summary

All 8 screens + navigation shell + Gemini AI + bilingual context will be ported. Every web concept has a direct RN equivalent. The project will live at `D:\Ciro Ai\ciro-ai-rn\`.

---

## Proposed Changes

### Phase 0 — Project Scaffolding

**Initialize Expo project**
```
npx create-expo-app ciro-ai-rn --template blank-typescript
```

**Install all dependencies**
```
npx expo install nativewind react-native-reanimated lucide-react-native \
  react-native-svg expo-camera expo-av expo-blur expo-font \
  react-native-markdown-display \
  @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack \
  react-native-screens react-native-safe-area-context \
  @google/genai
```

Plus: `expo-image-picker`, `expo-constants`, `@expo-google-fonts/orbitron`, `@expo-google-fonts/inter`, `@expo-google-fonts/jetbrains-mono`

---

### Phase 1 — Config & Design System

#### [NEW] `app.json`
Expo app config: name "CIRO AI", slug "ciro-ai", icon placeholder, splash.

#### [NEW] `babel.config.js`
NativeWind + Reanimated plugins.

#### [NEW] `tailwind.config.js`
Emergency color tokens matching the web CSS variables.

#### [NEW] `constants/colors.ts`
```ts
export const colors = {
  emergencyRed: '#FF3B30',
  emergencyOrange: '#FF9500',
  emergencyBlue: '#007AFF',
  emergencyGreen: '#34C759',
  bgDark: '#0a0a0f',
  bgCard: 'rgba(255,255,255,0.05)',
  bgCardDark: 'rgba(0,0,0,0.4)',
  border: 'rgba(255,255,255,0.1)',
}
```

#### [NEW] `constants/styles.ts`
Shared StyleSheet objects: `glassCard`, `glassCardDark`, `sosGlow`, `fontDisplay`, `fontMono`.

---

### Phase 2 — Core Infrastructure

#### [NEW] `types.ts`
Same Screen enum + FloodReport, RescueAsset, AgentStep interfaces — identical to web.

#### [NEW] `services/gemini.ts`
Identical to web: `getGeminiResponse()` + `CI_SYSTEM_PROMPT`. Uses `process.env.GEMINI_API_KEY` via `expo-constants`.

#### [NEW] `contexts/ThemeLanguageContext.tsx`
Same translations object. Replace `window.document.documentElement` with `I18nManager.forceRTL()` from React Native for Urdu RTL.

#### [NEW] `hooks/useFonts.ts`
Loads Orbitron, Inter, JetBrains Mono via `@expo-google-fonts/*`.

---

### Phase 3 — Navigation Shell

#### [NEW] `navigation/RootNavigator.tsx`
- Bottom Tab Navigator styled as floating glass pill (position absolute, bottom 24)
- 5 tabs: Shield (Home), Map (LiveCrisisMap), SOS center button (Radio icon, red circle), Cpu (Orchestration), Bot (AI Assistant)
- Center tab: custom oversized button with `shadowColor: '#FF3B30'` glow + Reanimated pulse

#### [NEW] `navigation/AppShell.tsx`
Top bar present on every screen:
- Left: ChevronLeft back button (when not on home tab)
- Center-left: "CIRO AI" in Orbitron, blue gradient text (LinearGradient)
- Right: Globe toggle, Sun/Moon theme toggle, hamburger Menu

#### [NEW] `navigation/MenuModal.tsx`
Full-screen Modal with `animationType="fade"`, `transparent=true`. 2-column grid of 8 navigation buttons. Glass-dark background. Closes on selection.

---

### Phase 4 — Screens (8 total)

#### [MODIFY] `screens/HomeDashboard.tsx`
| Web | React Native |
|-----|-------------|
| `motion.div` | `Animated.View` + `useSharedValue` |
| `animate-bounce` | `withRepeat(withSequence(...))` |
| `div` grid | `View` with `flexDirection: 'row'` |
| `motion.button` | `Pressable` + `useAnimatedStyle` |
| SOS circle | 160×160 `View`, red gradient, Reanimated pulse scale |
| Quick actions | `FlatList` numColumns=3 or fixed grid |
| Live intel | Static `ScrollView` list |

#### [MODIFY] `screens/AICrisisAssistant.tsx`
| Web | React Native |
|-----|-------------|
| `div` scroll | `FlatList` with `inverted` |
| `input` | `TextInput` with `onSubmitEditing` |
| Typing dots | 3 dots with `Animated.loop` bounce |
| Quick reply chips | `ScrollView horizontal` |
| Gemini call | Same `getGeminiResponse()` |

#### [MODIFY] `screens/CrisisDetectionAnalysis.tsx`
| Web | React Native |
|-----|-------------|
| `img` flood photo | `Image` with uri (unsplash) |
| SVG bounding boxes | `react-native-svg` `Rect` overlaid on Image |
| Reasoning log | Staggered `Animated.timing` with `withDelay` |
| Agent workflow strip | `View` row with ArrowRight icons |

#### [MODIFY] `screens/RuralSOSReporting.tsx`
| Web | React Native |
|-----|-------------|
| Camera button | `expo-image-picker` `launchCameraAsync` |
| Voice record | `expo-av` `Audio.Recording` |
| Waveform bars | 6 bars with `Animated.loop` bounce |
| Success state | Staggered `Animated.timing` fade-in rows |

#### [MODIFY] `screens/YOLODetection.tsx`
| Web | React Native |
|-----|-------------|
| `img` background | `expo-camera` `CameraView` |
| CSS bounding box divs | `react-native-svg` `Rect` overlay on camera |
| Scan line | `Animated.loop` translateY 0→height→0 |
| Floating HUD cards | Absolute `View` with glass style |

#### [MODIFY] `screens/LiveCrisisMap.tsx`
| Web | React Native |
|-----|-------------|
| SVG map | `react-native-svg` `Svg` + `Path`, `Circle`, `G` |
| Flood circles | `Circle` with `opacity` + `fill="#FF3B30"` |
| Asset markers | Absolute `View` icons with status badges |
| Layer toggles | Horizontal `ScrollView` with pills |
| Simulation panel | Bottom `View` (not a map library—stays SVG art) |

> **Note**: Using SVG-based map art (same as web) rather than `react-native-maps` to keep full design fidelity without requiring Google Maps API key setup. The SVG Indus river + flood zones + asset markers will be rendered with `react-native-svg`.

#### [MODIFY] `screens/MultiAgentOrchestration.tsx`
| Web | React Native |
|-----|-------------|
| `textarea` | `TextInput multiline` |
| Rotating rings | `Animated.loop(Animated.timing(rotate))` |
| Agent cards | `View` list with border color transitions |
| `setInterval` pipeline | Same `setInterval` → `clearInterval` |
| `pre` JSON | `ScrollView` + `Text` with monospace font |

#### [MODIFY] `screens/EmergencyCommunication.tsx`
| Web | React Native |
|-----|-------------|
| Tab bar | `View` row with active underline `Animated` |
| Safety toggle | `Pressable` with animated bg color |
| Contact list | `FlatList` |
| Call button | `Linking.openURL('tel:...')` |
| Broadcast button | `Pressable` → staggered success rows |

---

### Phase 5 — Polish

#### [NEW] `.env`
```
GEMINI_API_KEY=your_key_here
```

#### [NEW] `README.md`
Setup + run instructions with `npx expo start`.

---

## Conversion Strategy Notes

| Web Concept | React Native Equivalent |
|-------------|------------------------|
| `motion/react` (framer) | `react-native-reanimated` (`useSharedValue`, `withTiming`, `withRepeat`, `withDelay`) |
| CSS `animate-pulse` | `Animated.loop(Animated.sequence([scale 1→1.08→1]))` |
| CSS `backdrop-blur` / `.glass` | `expo-blur` `BlurView` or semi-transparent `backgroundColor` |
| CSS `shimmer` | Reanimated `LinearGradient` translateX loop |
| CSS grid | `View flexDirection='row' flexWrap='wrap'` |
| CSS `position: fixed` | `position: 'absolute'` in RN |
| `window.document` | `I18nManager` for RTL |
| `lucide-react` icons | `lucide-react-native` (same names) |
| `motion.div` entry animations | `useEffect` + `withTiming` on mount |

---

## Verification Plan

1. Run `npx expo start` → scan QR with Expo Go
2. Verify all 8 screens navigate correctly via bottom tabs + hamburger menu
3. Test Gemini AI chat (requires API key in `.env`)
4. Test EN ↔ UR language toggle
5. Test dark/light theme toggle
6. Test SOS button pulse animation
7. Test agent pipeline progression in MultiAgent screen
8. Test broadcast success state in EmergencyCommunication

---

## Open Questions

> [!IMPORTANT]
> **Do you have a Gemini API key ready?** Add it to `.env` as `GEMINI_API_KEY=...` before testing the AI chat screen. The app will work with a placeholder key but the chat will return the fallback error message.

> [!NOTE]
> **Camera permissions**: The YOLO screen uses `expo-camera` which requires accepting camera permissions on first launch. This is handled automatically by Expo.

> [!NOTE]
> **Map approach**: I'm using `react-native-svg` SVG art (same as the web version) for the crisis map instead of `react-native-maps` to avoid needing a Google Maps API key and to preserve the exact visual design of the Sindh/Indus river map.
