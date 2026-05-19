/**
 * CIRO AI — TypeScript Types
 * Preserved exactly from the web version
 */

export enum Screen {
  HOME = 'home',
  AI_ASSISTANT = 'ai-assistant',
  CRISIS_DETECTION = 'crisis-detection',
  RURAL_SOS = 'rural-sos',
  YOLO_DETECTION = 'yolo-detection',
  MAP_COORDINATION = 'map-coordination',
  ORCHESTRATION = 'orchestration',
  COMMUNICATION = 'communication',
}

export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface FloodReport {
  id: string;
  timestamp: string;
  location: {
    lat: number;
    lng: number;
    name: string;
  };
  severity: Severity;
  imageUrl?: string;
  voiceUrl?: string;
  description: string;
  detectedObjects?: string[];
  confidence: number;
}

export interface RescueAsset {
  id: string;
  type: 'BOAT' | 'AMBULANCE' | 'HELICOPTER' | 'VOLUNTEER';
  status: 'IDLE' | 'DISPATCHED' | 'ON_SITE';
  location: {
    lat: number;
    lng: number;
  };
  eta?: string;
}

export interface AgentStep {
  agentName: string;
  action: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED';
  log: string;
}

// Navigation route params
export type RootStackParamList = {
  HomeDashboard: undefined;
  AIAssistant: undefined;
  YOLODetection: undefined;
  RuralSOSReporting: { prefillText?: string } | undefined;
  MapCoordination: { prefillLat?: number; prefillLng?: number } | undefined;
  MultiAgentOrchestration: { prefilledCrisisPayload?: any } | undefined;
  Communication: undefined;
  UserProfile: undefined;
  FireSOS: undefined;

  // Legacy aliases for backward compatibility
  Home: undefined;
  CrisisDetection: undefined;
  RuralSOS: { prefillText?: string } | undefined;
  Orchestration: undefined;
};
