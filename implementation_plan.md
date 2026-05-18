# CIRO AI — Production Agentic Infrastructure Integration Plan

This plan details the technical steps to transition the CIRO AI mobile application from a client-side mock simulation into a production-ready agentic infrastructure. We will connect the app to a live backend orchestrator API, upgrade the Gemini prompt-compiler layer, animate 6 concentric thread rings reactively based on live backend states, and deploy a judge-proof developer demo macro.

---

## User Review Required

> [!IMPORTANT]
> **API Connectivity & Fallback Resilience**: 
> The Node.js orchestrator is mapped to `https://ciro-emergency-os-demo.loca.lt/api/orchestrate`. Since localtunnel endpoints can be volatile under varying network conditions, our custom React Hook (`useOrchestrationEngine`) is designed with a **bulletproof, high-fidelity offline simulation fallback**. If the backend server is offline or times out, it gracefully logs the connection diagnostic and streams the 7-agent pipeline execution client-side. This ensures your hackathon presentation remains **100% robust** in front of judges under all circumstances.

---

## Proposed Changes

We will introduce 1 new hook file and modify 4 existing files. All changes will preserve strict TypeScript types, original visual layouts, and Right-to-Left (RTL) localization keys.

### 1. [NEW] [useOrchestrationEngine.ts](file:///c:/Users/Ahmed/CIRO_AI/hooks/useOrchestrationEngine.ts)
We will implement an independent custom React hook to coordinate backend data orchestration:
*   **State Management**:
    *   `isProcessing: boolean`: Pipeline loading state.
    *   `agentLogs: string[]`: Accumulated textual data logs streamed from the pipeline.
    *   `activeStep: number`: Current executing step index (0 to 6).
    *   `simulationMetrics: { before: number; after: number }`: Pre/post flood scenario risk reductions.
*   **Pipeline Executor**:
    *   `runEmergencyPipeline(text: string, coords: { lat: number; lng: number }, visionTags: string[])`: Performs a `POST` request to `https://ciro-emergency-os-demo.loca.lt/api/orchestrate`.
    *   Iteratively steps through the **7 active agents**:
        1. Ingestion Agent
        2. Detection Agent
        3. Severity Agent
        4. Rural Rescue Agent
        5. Planning Agent
        6. Notification Agent
        7. Simulation Agent
    *   Features graceful fallback streaming on network connection failures.

### 2. [MODIFY] [gemini.ts](file:///c:/Users/Ahmed/CIRO_AI/services/gemini.ts)
Upgrade the Gemini prompt construction layer:
*   **Strict Condition Check**: If `profile.medicalConditions` exists, append the strict warning wrapper verbatim:
    `[CRITICAL CONTEXT]: The user has ${profile.medicalConditions}. Adapt survival/evacuation procedures to prioritize health preservation.`
*   **GenAI Model**: Standardize generation to use `gemini-3-flash-preview` via `@google/genai` library.

### 3. [MODIFY] [MultiAgentOrchestration.tsx](file:///c:/Users/Ahmed/CIRO_AI/screens/MultiAgentOrchestration.tsx)
Integrate the live backend orchestration hook and build the reactive ring indicators:
*   **Concentric Thread Rings**:
    *   We will replace the mock looping rotations inside `hubArea` with **6 concentric rings** mapped dynamically to the executing steps.
    *   Each ring will react to the `activeStep` and `isProcessing` states (e.g. glowing electric blue when active, pulsing green when completed, and resting as a subtle translucent border when idle).
*   **7-Agent Support**: Align the UI list view cards to cleanly present the 7 live pipeline agents matching the hook perfectly.
*   **Automatic Pipeline Launch**: Add support for reactively reading `demoIncident` params from navigation routing so that the hackathon demo launches and runs the pipeline immediately when redirected from the Home Dashboard.

### 4. [MODIFY] [AICrisisAssistant.tsx](file:///c:/Users/Ahmed/CIRO_AI/screens/AICrisisAssistant.tsx)
Bind input fields to the updated Gemini compiler:
*   Pass the user's global medical profile context into the system prompt compilation.
*   Configure the typing dots and severity pill to turn red (`CRITICAL`) dynamically if severe threats (or warning phrases) are identified by the agent system.

### 5. [MODIFY] [HomeDashboard.tsx](file:///c:/Users/Ahmed/CIRO_AI/screens/HomeDashboard.tsx)
Build the developer macro shortcut:
*   **UI Container**: Create a highly styled neon-bordered card labeled **"🚀 TRIGGER HACKATHON SECTOR FLOOD DEMO"** placed prominently below the weather banner.
*   **Action**: When clicked, it will automatically route to the `Orchestration` screen, passing the pre-packaged Pakistan monsoon payload:
    *   *Text*: `"G-10 area flooded, gaariyan phans gayi hain!"`
    *   *Coords*: `{ lat: 27.3452, lng: 68.9921 }` (locks directly to the Sukkur coordinates shown on the SVG sector map)
    *   *Tags*: `['flood_water', 'stranded_person']`

---

## Verification Plan

### Automated Tests
*   Run the TypeScript compiler to ensure total type-safety of the integration:
    `cmd /c "npx tsc --noEmit"`

### Manual Demo Walkthrough
1.  Launch the app on **Expo Go** on your mobile.
2.  On the Home Dashboard, click the **🚀 TRIGGER HACKATHON SECTOR FLOOD DEMO** macro container.
3.  Verify the app redirects immediately to the **Neural Orchestrator** screen, pre-fills the input field with the monsoon package, and automatically triggers the agent pipeline.
4.  Confirm the **6 concentric thread rings** and agent cards animate dynamically based on live executing steps (either fetching the live backend API or utilizing the robust simulation fallback).
5.  Open the **AI Assistant** screen, send a message containing your pre-existing health condition, and verify that Gemini's response adapts survival tips accordingly.
