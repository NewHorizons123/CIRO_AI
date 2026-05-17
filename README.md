# 🌊 CIRO AI — Mobile Crisis Command Centre
### *Crisis Intelligence & Response Orchestrator*
#### **Google AI Seekho 2026 Hackathon | React Native Expo Mobile Platform**

---

## 🚀 Executive Summary & Architecture

**CIRO AI** is a cutting-edge, high-fidelity React Native Expo mobile application designed to act as a localized disaster management and emergency response gateway. Built to support the flood-prone regions and emergency networks of Pakistan, the application seamlessly translates complex multi-agent analysis, satellite coordinate routing, computer vision hazard scanning, and direct bilingual AI responder operations into a responsive mobile dashboard. 

The application has been engineered to provide total parity with the **Ciro AI Web** design system, utilizing advanced glassmorphism, responsive light/dark palettes, structural keyboard clearances, and global context injection.

```mermaid
graph TD
  App[App.tsx Entry] --> UserProv[UserProvider Context]
  App --> ThemeProv[ThemeLanguageProvider Context]
  UserProv --> Nav[RootNavigator Stack]
  ThemeProv --> Nav
  Nav --> AppShell[AppShell TopBar & Hamburger Menu]
  Nav --> MainScreens[Core Navigation Views]
  
  subgraph MainScreens
    Home[HomeDashboard]
    Assistant[AICrisisAssistant]
    SOS[RuralSOSReporting]
    YOLO[YOLODetection]
    Map[LiveCrisisMap]
    Profile[UserProfileScreen]
    Comms[EmergencyCommunication]
    Orchestration[MultiAgentOrchestration]
  end

  Assistant --> Gemini[services/gemini.ts - Gemini SDK]
  Profile --> UserProv
  Comms --> UserProv
  SOS --> UserProv
```

---

## 🚀 How to Run & Setup

Follow these simple steps to set up and boot the **CIRO AI** mobile command center on your development environment:

### 1. Prerequisites
Ensure you have the following installed on your system:
*   [Node.js](https://nodejs.org/) (LTS Version recommended)
*   [Git](https://git-scm.com/)
*   **For Physical Testing**: Download the **Expo Go** application on your iOS [App Store](https://apps.apple.com/app/expo-go/id984021570) or Android [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent).
*   **For Simulator Testing**: Set up an Android Emulator via [Android Studio](https://developer.android.com/studio) or iOS Simulator via [Xcode](https://developer.apple.com/xcode/) (macOS only).

### 2. Clone & Install Dependencies
Navigate to the project root directory and install npm packages:
```bash
# Navigate to workspace
cd "D:\Ciro Ai\ciro-ai-rn"

# Install Metro bundles & React Native dependencies
npm install
```

### 3. Configure Credentials
Duplicate [.env.example](file:///d:/Ciro%20Ai/ciro-ai-rn/.env.example) and name it `.env` in the root folder, inserting your Google Gemini API Key:
```env
# Create .env file and set:
EXPO_PUBLIC_GEMINI_API_KEY=AIzaSy...your_gemini_key_here
```
> [!NOTE]
> Obtain a free key instantly from [Google AI Studio](https://aistudio.google.com/).

### 4. Boot the Expo Dev Server
Launch Metro and the Expo Bundler server:
```bash
npx expo start
```

### 5. Open on Simulator or Device
Once the bundler boots, choose your preferred testing target:
*   **Android Emulator**: Press `a` in the terminal to automatically boot and install CIRO AI.
*   **iOS Simulator**: Press `i` in the terminal to run on Xcode's simulator.
*   **Physical Mobile Device**: Open the camera (iOS) or **Expo Go** app (Android) and scan the **QR code** displayed in your terminal. Ensure your computer and phone are connected to the same Wi-Fi network!

---

## 📋 Product Requirements & Implementation Blueprint

The mobile transition is strictly governed by structured requirements and architectural checklists, ensuring clean porting from the web framework into a fully compiled React Native system.

### 1. **Migration Blueprint ([docs/implementation_plan.md](file:///d:/Ciro%20Ai/ciro-ai-rn/docs/implementation_plan.md))**
An in-depth, itemized technical checklist that establishes exact functional parity for the following modules:
*   **Quick Actions Router**: Ensures that each emergency button maps to a dedicated, context-appropriate route without overlap.
*   **Pure SVG Map Layering**: Replaces browser-heavy map dependencies with custom-rendered vector assets using `react-native-svg`.
*   **Bilingual Localization Key Registry**: Details the 24 essential translation mappings for both English and Urdu.
*   **AI severity HUD parameters**: Captures custom prompt injection logic based on real-time user chat inputs.

### 2. **Product Requirements Document (PRD)**
Defines the core operational objectives for Pakistani field operations:
*   **Offline Dispatch Resilience**: Simulated satellite telemetry channels for local emergency notification when cell networks fail.
*   **Dynamic Localization**: Real-time context adaptation across Urdu and English, tailoring crisis response workflows for diverse community groups.
*   **Tactical Reliability**: Highly visible, color-coded HUD badges ensuring readable telemetry under extreme environmental conditions.

---

## 📁 Technical Directory & File Structure

```
ciro-ai-rn/
├── App.tsx                          # Root Entry: Initiates custom fonts, wraps global Context Providers, and mounts RootNavigator.
├── index.ts                         # Main App Registry entry point for Expo bundling.
├── types.ts                         # TypeScript schemas (Screen Enums, UserProfile, Message interface).
├── .env                             # Environment config housing GEMINI_API_KEY.
├── babel.config.js                  # Configure react-native-reanimated plugins.
├── tsconfig.json                    # Configuration rules for strict compiler checks.
│
├── constants/
│   ├── colors.ts                    # Global dynamic theme palette generator (getThemeColors).
│   └── styles.ts                    # Glassmorphism StyleSheet tokens (glassCard, glassCardDark).
│
├── contexts/
│   ├── ThemeLanguageContext.tsx     # Handles light/dark transitions & English/Urdu bilingual dictionary translations.
│   └── UserContext.tsx              # Persists and updates emergency profiles, chronic illnesses, location, and family contacts.
│
├── navigation/
│   ├── RootNavigator.tsx            # Main shell coordinating Stack routes, dynamic gradients, and Keyboard Tab-Bar dismissal.
│   └── AppShell.tsx                 # Core top bar housing MenuModal, globe translators, and profile navigators.
│
├── services/
│   └── gemini.ts                    # Interfaces with the @google/genai SDK, compiling dynamic system prompts with medical context.
│
└── screens/
    ├── HomeDashboard.tsx            # SOS trigger dashboard, bilingual monsoon warnings, and quick-action shortcuts.
    ├── AICrisisAssistant.tsx        # Gemini chat with real-time severity HUD & dynamic keyboard-clearance height spacers.
    ├── UserProfileScreen.tsx        # Structured profile editor, bottom clearance, and simulated satellite SOS dispatch.
    ├── EmergencyCommunication.tsx   # Evacuation alert broadcasts, HF Radio meshes, and active Family Rescue contacts.
    ├── LiveCrisisMap.tsx            # SVG vector coordinates mapping assets (boats/trucks) and flood channels.
    ├── YOLODetection.tsx            # Real-time expo-camera scanning displaying live SVG hazard bounding overlays.
    ├── CrisisDetectionAnalysis.tsx  # Chronological distributed agent log timeline with visual confidence HUDs.
    └── MultiAgentOrchestration.tsx  # Interactive multi-agent pipeline displaying active status rings and raw JSON output.
│
└── docs/
    └── implementation_plan.md       # Product requirements & structural migration checklist blueprint.
```

---

## ⚙️ Core Contexts & State Management

### 1. Global Emergency Profile Context (`contexts/UserContext.tsx`)
Manages the structured registry of the user's personal emergency and medical context. This data is securely stored and globally injected into AI prompts and rescue operations.

#### **Data Schema (`UserProfile`)**
*   `name`: Full name of the user (string).
*   `age`: Age of the user (string). Used to identify high-risk elderly or pediatric evacuation cases.
*   `bloodType`: Blood Group (e.g. O+, A-). Crucial for emergency responders during trauma cases.
*   `medicalConditions`: Multi-line record of pre-existing chronic conditions/diseases (e.g. Asthma, Diabetes, Hypertension).
*   `city`: Active Pakistani city/location. Dictates target regions for weather warnings, maps, and AI prompts.
*   `familyContacts`: Auto-compiled backup string of emergency contact details for backward compatibility.
*   `contactName` / `contactPhone` / `contactRelation`: Structured primary emergency contact.
*   `contactName2` / `contactPhone2` / `contactRelation2`: Structured secondary emergency contact.

#### **Key Expositions**
*   `useUserContext()`: Custom hook to pull active context.
*   `updateProfile(updates: Partial<UserProfile>)`: Function that merges new form entries into global profile state, dynamically formatting the combined contact details block.

---

### 2. Dual Bilingual & Theme Context (`contexts/ThemeLanguageContext.tsx`)
Orchestrates high-fidelity light/dark modes and English-to-Urdu screen localization.

#### **Theme Mechanism**
*   Supports `'dark'` and `'light'` parameters.
*   Triggers standard `I18nManager.forceRTL(true/false)` upon language selection to support Urdu's Right-to-Left formatting.
*   **Dynamic Localization**: Contains 24 core crisis translation keys (e.g., `ai_initial_message`, `chat_placeholder`, `active_weather_alert`, `sos_active`, `save_profile`) dynamically queryable via the helper:
    `t(key: string): string`

---

## 🎨 Design System & Parity with Web

To ensure absolute fidelity with the **Ciro AI Web** codebase, styles query the dynamic `getThemeColors(theme)` helper inside `constants/colors.ts`:

| Property | Dark Theme Token | Light Theme Token | Web Parity Target (`index.css`) |
|---|---|---|---|
| `text` | `#f8fafc` (Slate 50) | `#0f172a` (Slate 900) | `--text-primary` |
| `subText` | `rgba(248,250,252,0.65)` | `rgba(15,23,42,0.65)` | `--text-secondary` |
| `cardBg` | `rgba(20, 20, 25, 0.7)` | `rgba(255, 255, 255, 0.7)` | `--glass-bg` (Translucent Glassmorphism) |
| `cardBgDark` | `rgba(0, 0, 0, 0.6)` | `rgba(255, 255, 255, 0.4)` | `--glass-bg-dark` |
| `cardBorder` | `rgba(255, 255, 255, 0.1)` | `rgba(0, 0, 0, 0.1)` | `--glass-border` |

*   **Primary Fonts**: **Orbitron Bold** (futuristic emergency headers, SOS triggers), **Inter** (highly legible body texts), and **JetBrains Mono** (JSON strings, logs, statistics, and coordinates).
*   **Gradients**: Swaps from dark cosmic neon (`['#0a1628', '#0a0a0f', '#130a0f']`) to high-contrast clean light slate (`['#f8fafc', '#e2e8f0', '#cbd5e1']`).

---

## 🗺️ Screen-by-Screen Breakdown & Core Functions

### 1. Home Dashboard (`screens/HomeDashboard.tsx`)
The tactical command starting point.
*   **Bilingual Weather Alert**: Rain warning banner with dynamic Urdu/English translations. Evaluates `profile.city` to localize active weather warning areas dynamically.
*   **SOS Pulsing Trigger**: A centralized, custom animated button. Employs `useRef(new Animated.Value(1))` driving a looping scale pulse from `1.0` to `1.08` every `700ms` for enhanced critical urgency.
*   **Quick Shortcut Grid**: Navigates straight to active channels (Live maps, satellite coords, distributed pipelines).

---

### 2. AI Crisis Assistant (`screens/AICrisisAssistant.tsx`)
Secure real-time chatbot driven by Google's generative models.
*   **Real-Time Severity HUD**: Evaluates user chat input. If critical keywords are detected (e.g. *"critical"*, *"phans"*, *"help"*, *"severe"*), dynamically sets severity rating to `CRITICAL` or `HIGH`, changing borders to emergency orange/red.
*   **Dual-Spacer Clearance Height**: Solves the classic React Native bottom-gap overlap. By tracking Keyboard listeners:
    ```typescript
    height: keyboardVisible ? 8 : (82 + insets.bottom)
    ```
    Keeps the input bar perfectly resting `8px` above the open keyboard for typing comfort, returning to safe clearance above the absolute floating tab bar when dismissed.
*   **Typing Indicators**: Employs three sequential animated dots bouncing sequentially using staggered animated sequences.

---

### 3. Medical & Emergency Profile (`screens/UserProfileScreen.tsx`)
Secures medical states and lets users notify their family during disasters.
*   **Simulated Satellite Distress Dispatcher (`handleNotifyFamily`)**:
    If a user clicks "Notify Family Now (SOS)", validates primary contacts and triggers a gorgeous absolute-positioned transmission HUD. Animated via `Animated.timing` over `3.5s`, it displays active progress steps:
    1.  *📡 Connecting emergency satellite gateway...* (Simulates low-frequency mesh handshake)
    2.  *📍 Appending GPS: 27.3452, 68.9921...* (Locks current location)
    3.  *⚕️ Encrypting medical conditions...* (Appends profile records)
    4.  *✅ Distress Alert successfully sent to [Contact Name]!* (Confirms transmission)
*   **Bottom Clear Spacer**: Adds `paddingBottom: 120` inside the scroll container stylesheet, allowing inputs and save buttons to scroll completely clear of overlay layouts.

---

### 4. Emergency Communication (`screens/EmergencyCommunication.tsx`)
Tactical dispatch, HF Radio setups, and safety circles.
*   **Active Family Circle**: Extracts `profile.contactName` and `profile.contactName2` from `UserContext` and renders a dedicated **Family Contacts** catalog at the top of the collaborators list.
*   **Quick-Call Linkages**: Employs `Linking.openURL('tel:...')` attached to contact action badges to instantly launch the native mobile dialer.
*   **Dynamic Evacuation Warnings**: Formulates flood surge warnings tailored specifically to the user's registered city (e.g. `Karachi and surrounding sectors` or `Sukkur Sector D`).

---

### 5. Live Crisis Map (`screens/LiveCrisisMap.tsx`)
Pure-vector situational map bypassing heavy native dependencies.
*   **Vector Rendering**: Uses `react-native-svg` (`Path`, `Circle`, `G`) to draw custom river channels, land outlines, blocked routes, and evacuation sectors.
*   **Dynamic Asset Tracking**: Overlays custom dispatch indicators (boats, trucks) anchored to relative layout points, highlighting their dispatch status (`DISPATCHED` / `ON_SITE`).
*   **Interactive Toggles**: Allows users to filter active monitoring layers (e.g. hiding Flood Zones or Assets in real-time).

---

### 6. YOLO Hazard Detection (`screens/YOLODetection.tsx`)
Brings raw computer vision to the palm of the responder.
*   **expo-camera View**: Mounts full-screen camera portals.
*   **Scanner Overlay**: A red scan-line driven by Reanimated sliding up and down continuously.
*   **Detection Boxes**: Draws real-time mock SVG boxes capturing human threats, collapsed houses, or flood currents with confidence percentage overlays.

---

### 7. Crisis Detection Analysis (`screens/CrisisDetectionAnalysis.tsx`)
Log analysis terminal for rescue headquarters.
*   **Chronological Feed**: Lists time-stamped telemetry logs detailing emergency signals.
*   **Confidence graphs**: Employs dynamic width blocks to illustrate visual confidence bars for AI reasoning modules.

---

### 8. Multi-Agent Orchestration (`screens/MultiAgentOrchestration.tsx`)
Tracks the distributed 6-agent orchestration pipeline.
*   **Agent Pipeline**: Visualizes active states of the 6 core agents (Surveillance, Hydrology, Medical, Logistics, Communications, and Supervisor).
*   **Visual Status Rings**: Concentric glowing rings rotating continuously, representing processing threads, outputting verified rescue logs in clean JSON text boxes.

---

## 🤖 Gemini AI Integration & Prompt Engineering

Located in [services/gemini.ts](file:///d:/Ciro%20Ai/ciro-ai-rn/services/gemini.ts), the app implements the standard `@google/genai` interface.

### Dynamic Prompt Builder (`getSystemPrompt`)
Compiles the base system instructions for **CIRO (Crisis Intelligence & Response Orchestrator)**. 

If profile data exists, it dynamically injects critical medical contexts:
```typescript
if (profile && (profile.name || profile.medicalConditions || profile.age)) {
  base += `\n\n[CRITICAL CONTEXT] USER PROFILE:\n`;
  if (profile.name) base += `- Name: ${profile.name}\n`;
  if (profile.age) base += `- Age: ${profile.age}\n`;
  if (profile.bloodType) base += `- Blood Type: ${profile.bloodType}\n`;
  if (profile.medicalConditions) base += `- Medical Conditions: ${profile.medicalConditions}\n`;
  if (profile.familyContacts) base += `- Emergency Contacts: ${profile.familyContacts}\n`;
  base += `\nPlease proactively consider this medical and personal context in your emergency advice. Ensure treatments or instructions do not conflict with their medical conditions.`;
}
```

*   **Impact**: When a user inputs chronic conditions like *Asthma*, Gemini automatically updates safety advice (e.g., advising them to pack inhalers in ziploc bags, recommending breathing exercises if trapped in high-humidity sectors). If no profile exists, Gemini seamlessly falls back to standard rescue guidelines.

---

## 🛠️ Verification & Building

The application enforces strict type check policies and builds clean under TypeScript with **zero warnings**:

```bash
# Verify absolute compile compliance
npx tsc --noEmit
# Exit status: 0 (No Errors)
```

---

## 🌍 Developer Notes
1.  **RTL Configuration**: Toggling language triggers Expo I18n forces. Certain Android overlays require a warm reload to align borders correctly.
2.  **Mock Telemetry**: Maps and YOLO targets are driven by deterministic local models allowing absolute operational security even during real-world network grid blackouts in Pakistan.
