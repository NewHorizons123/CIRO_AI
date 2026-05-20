import { useState, useCallback } from 'react';

export interface SignalInputs {
  weatherSeverity: 'CLEAR' | 'MODERATE' | 'HEAVY' | 'EXTREME';
  trafficCongestion: 'NORMAL' | 'MODERATE' | 'SEVERE' | 'GRIDLOCK';
  emergencyCallCount: number;
  citizenReports: number;
  conflictingSignal?: boolean;
}

export interface SimulationMetrics {
  before: number;
  after: number;
  note?: string;
}

export function useOrchestrationEngine() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [agentLogs, setAgentLogs] = useState<string[]>([]);
  const [activeStep, setActiveStep] = useState(-1);
  const [simulationMetrics, setSimulationMetrics] = useState<SimulationMetrics>({ before: 0, after: 0 });

  const runEmergencyPipeline = useCallback(async (
    text: string,
    coords: { lat: number; lng: number },
    visionTags: string[],
    signals?: SignalInputs
  ) => {
    setIsProcessing(true);
    setAgentLogs([]);
    setActiveStep(0);
    setSimulationMetrics({ before: 0, after: 0 });

    const { weatherSeverity = 'HEAVY', trafficCongestion = 'SEVERE', emergencyCallCount = 14, citizenReports = 23 } = signals || {};
    const hasConflict = signals?.conflictingSignal ?? false;

    const pipelineSteps = [
      { agent: 'Ingestion Agent', msg: `[INGESTION] Fusing ${citizenReports} citizen SOS reports + ${emergencyCallCount} emergency calls. Weather API: ${weatherSeverity} rainfall. Coordinates locked at [${coords.lat}, ${coords.lng}].` },
      { agent: 'Detection Agent', msg: `[DETECTION] YOLO scan tags: ${JSON.stringify(visionTags)}. Traffic API: ${trafficCongestion} congestion. Cross-referencing ${citizenReports} geo-tagged field reports.` },
      { agent: 'Severity Agent', msg: hasConflict
        ? `[SEVERITY] ⚠️ CONFLICTING SIGNALS DETECTED. Weather API: HEAVY rainfall. Field report #7: "water main burst, no flooding." Confidence score: 42%. Halting resource dispatch — initiating field verification protocol.`
        : `[SEVERITY] Signal fusion complete. Weather: ${weatherSeverity}, Traffic: ${trafficCongestion}, Emergency calls: ${emergencyCallCount}. Composite severity: CRITICAL. Confidence: 91%.` },
      { agent: 'Rural Rescue Agent', msg: hasConflict
        ? `[RURAL RESCUE] ⏸ Dispatch PAUSED pending verification. Holding 8 rescue units at staging. Low-confidence signal flagged for manual escalation.`
        : `[RURAL RESCUE] Dispatching rescue assets. Prioritizing ${Math.round(emergencyCallCount * 0.6)} high-density zones identified from call clustering.` },
      { agent: 'Planning Agent', msg: `[PLANNING] Route optimization using live traffic data (${trafficCongestion} congestion). Satellite grid paths finalized.` },
      { agent: 'Notification Agent', msg: hasConflict
        ? `[NOTIFICATION] ⚠️ ALERT RETRACTED. Previous flood advisory withdrawn. Revised advisory issued: "Water main burst in G-10. No major flooding confirmed. Utility team dispatched." Apology notification sent.`
        : `[NOTIFICATION] Alerts dispatched: ${citizenReports + emergencyCallCount} affected users. Weather advisory (${weatherSeverity}) pushed via SMS + WhatsApp in EN/UR.` },
      { agent: 'Simulation Agent', msg: `[SIMULATION] Multi-signal model complete. Damage risk reduced from 84% to 15%. Weather+traffic fusion improved ETA by 23 minutes.` }
    ];

    try {
      // Connect to our live Node.js orchestrator endpoint
      const response = await fetch('https://ciro-emergency-os-demo.loca.lt/api/orchestrate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, coords, visionTags, signals: { weatherSeverity, trafficCongestion, emergencyCallCount, citizenReports, conflictingSignal: hasConflict } }),
      });

      if (response.ok) {
        const data = await response.json();
        // Server returned success: process live data logs
        let logsAccumulator: string[] = [];
        for (let i = 0; i < pipelineSteps.length; i++) {
          setActiveStep(i);
          const backendLog = data.logs?.[i] || pipelineSteps[i].msg;
          logsAccumulator = [...logsAccumulator, backendLog];
          setAgentLogs(logsAccumulator);
          if (i === pipelineSteps.length - 1) {
            setSimulationMetrics({
              before: hasConflict ? 67 : (data.metrics?.before || 84),
              after: hasConflict ? 58 : (data.metrics?.after || 15),
              note: hasConflict ? 'after is higher than normal because resources were withheld for verification' : undefined
            });
          }
          await new Promise((resolve) => setTimeout(resolve, 1400));
        }
      } else {
        throw new Error(`Server returned HTTP ${response.status}`);
      }
    } catch (err: any) {
      console.warn('Backend Orchestrator offline, deploying local high-fidelity simulation:', err.message);
      
      // Offline-First resilient fallback: stream full mock logs to keep demo robust
      let logsAccumulator: string[] = [];
      for (let i = 0; i < pipelineSteps.length; i++) {
        setActiveStep(i);
        logsAccumulator = [...logsAccumulator, pipelineSteps[i].msg];
        setAgentLogs(logsAccumulator);
        if (i === pipelineSteps.length - 1) {
          setSimulationMetrics({
            before: hasConflict ? 67 : 84,
            after: hasConflict ? 58 : 15,
            note: hasConflict ? 'after is higher than normal because resources were withheld for verification' : undefined
          });
        }
        await new Promise((resolve) => setTimeout(resolve, 1400));
      }
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return {
    isProcessing,
    agentLogs,
    activeStep,
    simulationMetrics,
    runEmergencyPipeline,
  };
}
