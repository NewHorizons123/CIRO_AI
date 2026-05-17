# CIRO AI — Implementation Plan (Applied)
## React Native Expo Conversion

### All 7 Corrections Applied

---

## Correction 1 — Quick Actions Navigation (HomeDashboard.tsx)

**Problem**: Each quick action must navigate to a unique screen.

**Applied mapping**:
| Button | Icon | Color | Route |
|--------|------|-------|-------|
| SOS | AlertTriangle | emergencyRed | `RuralSOS` |
| Report Flood | Camera | emergencyOrange | `YOLODetection` |
| Share Location | MapPin | emergencyBlue | `Communication` |
| Request Boat | Waves | `#4F46E5` (indigo) | `MapCoordination` |
| Notify Family | Users | `#059669` (emerald) | `Communication` |
| Emergency Guide | Navigation | `#475569` (slate) | `AIAssistant` |

**File**: `screens/HomeDashboard.tsx` — `quickActions` array

---

## Correction 2 — SVG Map (LiveCrisisMap.tsx)

**Problem**: Do NOT use react-native-maps. Use react-native-svg art only.

**Applied**: Background is `#0f2027`. `react-native-svg` renders:
- Indus River: `<Path d="M 55 0 C 50 20, 60 40, 45 60 C 35 75, 40 90, 30 100" />`
- Flood zones: `<Circle>` elements with `rgba(255,59,48,0.3)` fill
- Rescue routes: dashed `<Path>` with `stroke="#34C759"`
- Blocked roads: `AlertTriangle` absolute-positioned Views
- Assets: `Anchor`/`Truck` icons in styled View badges

`activeLayers` state controls which SVG `<G>` groups are rendered.

**File**: `screens/LiveCrisisMap.tsx`

---

## Correction 3 — Agents Array Inside Component (MultiAgentOrchestration.tsx)

**Problem**: `agents` array must be defined inside the component function so `agentStatuses` state initializes from it correctly.

**Applied**: `agents` const is the first line inside `export default function MultiAgentOrchestration()`.
`setInterval` pipeline logic preserved exactly: last agent sets `COMPLETED`, not skipped.

**File**: `screens/MultiAgentOrchestration.tsx`

---

## Correction 4 — Bilingual Weather Alert (HomeDashboard.tsx)

**Problem**: Weather alert subtitle must switch between Urdu and English based on `lang`.

**Applied**:
```tsx
{lang === 'ur'
  ? 'سکھر اور گردونواح میں شدید مون سون کی توقع ہے۔...'
  : 'Severe monsoon expected in Sukkur & surrounding areas. Elevation recommended.'}
```

**File**: `screens/HomeDashboard.tsx` — weather banner subtitle

---

## Correction 5 — CI_SYSTEM_PROMPT Verbatim (services/gemini.ts)

**Problem**: System prompt must be copied exactly, and model must be `gemini-3-flash-preview`.

**Applied**: Both preserved verbatim. No paraphrasing, no model name change.

**File**: `services/gemini.ts`

---

## Correction 6 — All 24 Translation Keys (contexts/ThemeLanguageContext.tsx)

**Problem**: All translation keys must be included, including the 2 most commonly forgotten:
- `ai_initial_message`
- `chat_placeholder`

**Applied**: All 24 keys present in both `en` and `ur` objects:
`dashboard, sos, ai_assistant, crisis_analysis, rural_sos, live_detection, rescue_map, ai_agents, communication, system_menu, one_tap_rescue, active_weather_alert, regional_risk, rescue_status, report_flood, share_location, request_boat, notify_family, emergency_guide, critical, active, operational, live_updates, ai_initial_message, chat_placeholder`

**File**: `contexts/ThemeLanguageContext.tsx`

---

## Correction 7 — Severity HUD Keyword Logic (AICrisisAssistant.tsx)

**Problem**: Exact keyword detection must be applied in `handleSend`.

**Applied**:
```ts
const lower = inputText.toLowerCase();
if (lower.includes('critical') || lower.includes('phans') || lower.includes('help')) {
  setSeverity('CRITICAL'); // pill turns red
} else if (lower.includes('safe')) {
  setSeverity('LOW'); // pill turns green
}
// Default stays 'HIGH' (orange)
```
Confidence is static at `94.2%`.

**File**: `screens/AICrisisAssistant.tsx` — `handleSend` function

---

## Navigation Architecture

```
NavigationContainer
└── Stack.Navigator (headerShown: false)
    ├── Home (HomeScreen + ScreenWrapper)
    ├── AIAssistant
    ├── CrisisDetection
    ├── RuralSOS
    ├── YOLODetection
    ├── MapCoordination
    ├── Orchestration
    └── Communication

Each screen wrapped in ScreenWrapper:
  - BlurView TopBar (absolute, top: 0)
  - MenuModal (full-screen, animationType: 'fade')
  - Content View (marginTop: topBarHeight)

FloatingTabBar (rendered independently):
  - position: 'absolute', bottom: 24, left/right: 20
  - BlurView glass pill
  - 5 tabs: Shield | Map | [SOS center] | Cpu | Bot
  - SOS button: -28 marginTop offset, Reanimated pulse
```

---

## Design System Applied

### Fonts
- `Orbitron_700Bold` → all `fontFamily: 'Orbitron_700Bold'` usages
- `Inter_400Regular` → all body text
- `JetBrainsMono_400Regular` → timestamps, mono values, JSON

### Glass Cards
```ts
glassCard = {
  backgroundColor: 'rgba(255,255,255,0.05)',
  borderRadius: 24,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.1)',
  overflow: 'hidden',
}
```

### Animations Used
| Effect | Method |
|--------|--------|
| SOS pulse | `Animated.loop(sequence([timing(1.08), timing(1.0)]))` |
| Screen fade-in | `Animated.timing(opacity, { toValue: 1 })` |
| Staggered log entries | `delay: i * 300` in `Animated.timing` |
| Waveform bars | `Animated.loop(sequence([scaleY 1 → 0.3]))` |
| Scan line | `Animated.loop(sequence([translateY 0 → 600 → 0]))` |
| HUD slide-in | `Animated.parallel([translateX, opacity])` |
| Typing dots | 3× `Animated.loop(sequence([translateY -6 → 0]))` |
| Agent rotating rings | `Animated.loop(timing(rotate 0→360))` |
| Safety bg color | `Animated.timing` + `.interpolate()` rgba→rgba |
| Contact card entry | `opacity + translateY` staggered |
