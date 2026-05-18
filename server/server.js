const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

// Load environment variables from local folder or parent directory (.env)
dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Enable Cross-Origin Resource Sharing (CORS) for local React Native connections
app.use(cors());
app.use(express.json());

// Initialize Google Gen AI client
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
let ai = null;

if (API_KEY) {
  try {
    ai = new GoogleGenAI({ apiKey: API_KEY });
    console.log('✔ Gemini AI Client initialized successfully.');
  } catch (error) {
    console.error('❌ Failed to initialize Gemini AI client:', error.message);
  }
} else {
  console.warn('⚠ WARNING: No GEMINI_API_KEY or EXPO_PUBLIC_GEMINI_API_KEY found in environmental configurations. Backend will run on offline fallback-simulation mode.');
}

// 7-Agent Default Log Fallbacks
const getDefaultPipeline = (text, coords, visionTags) => {
  const lat = coords?.lat || 27.3452;
  const lng = coords?.lng || 68.9921;
  const tagsStr = Array.isArray(visionTags) ? visionTags.join(', ') : 'none';

  return {
    logs: [
      `[INGESTION] Context text verified: "${text}". Coordinates locked at [${lat}, ${lng}]. Pinging local cell towers.`,
      `[DETECTION] Scanning YOLO computer vision tags: [${tagsStr}]. Heavy flood water saturation detected in immediate sector.`,
      `[SEVERITY] Assessment completed. Hazard level evaluated: CRITICAL. Threat factors matched to active Indus river flow paths.`,
      `[RURAL RESCUE] Dispatch routing locked. Launching rescue boats from Sukkur Command Sector to coordinate [${lat}, ${lng}].`,
      `[PLANNING] Path optimization finalized. Satellite search grid maps transferred to active mobile rescue terminals.`,
      `[NOTIFICATION] Broadcast safety circle ping sent. Pushing urgent SMS advisory in English and Urdu to local residents.`,
      `[SIMULATION] Neural simulation completed. Regional hazard impact risk modeled and successfully mitigated from 84% to 15%.`
    ],
    metrics: { before: 84, after: 15 }
  };
};

// Neural Multi-Agent Orchestration API Endpoint
app.post('/api/orchestrate', async (req, res) => {
  const { text, coords, visionTags } = req.body;

  console.log(`\n⚡ Received Orchestration request:`);
  console.log(`   Text: "${text}"`);
  console.log(`   Coordinates: [${coords?.lat}, ${coords?.lng}]`);
  console.log(`   Vision Tags: ${JSON.stringify(visionTags)}`);

  if (!text) {
    return res.status(400).json({ error: 'Text context parameter is required.' });
  }

  // If Gemini client is active, call Gemini to synthesize customized multi-agent logs
  if (ai) {
    try {
      console.log('🤖 Querying Gemini-2.5-Flash to compile custom agent logistics...');
      
      const systemPrompt = `
        You are the Lead Orchestrator for the CIRO Multi-Agent Emergency System.
        Your task is to generate customized, highly specific execution logs for 7 emergency response agents based on this telemetry:
        - Incident SOS: "${text}"
        - Locked Coordinates: Lat ${coords?.lat || 27.3452}, Lng ${coords?.lng || 68.9921}
        - YOLO Vision Tags: ${JSON.stringify(visionTags || ['flood_water'])}

        Generate exactly 7 customized log strings, one for each agent, describing what they are doing specifically for this incident. Keep logs professional, actionable, and structured:
        1. Ingestion Agent: Validating SOS, parsing radio/cellular telemetry, and locking coordinates.
        2. Detection Agent: Evaluating YOLO visual tags, describing visual threats (e.g. stranded people, submerged cars, rising water).
        3. Severity Agent: Assessing immediate risk, hazard metrics, and determining severity levels.
        4. Rural Rescue Agent: Dispatched units, boat launches, or local asset assignments with specific coordinates.
        5. Planning Agent: Route path planning, search grid optimization, satellite pathways.
        6. Notification Agent: English/Urdu warnings, SMS broadcasts, safety circle pings.
        7. Simulation Agent: Calculating before-and-after flood impact risk percentage reductions (e.g., before: 90% risk, after: 20% risk).

        Return a RAW JSON object with EXACTLY this structure:
        {
          "logs": [
            "[INGESTION] ...",
            "[DETECTION] ...",
            "[SEVERITY] ...",
            "[RURAL RESCUE] ...",
            "[PLANNING] ...",
            "[NOTIFICATION] ...",
            "[SIMULATION] ..."
          ],
          "metrics": {
            "before": 84,
            "after": 15
          }
        }
        Do not return any markdown formatting, triple backticks, or non-JSON wrappers. Start directly with the opening curly brace.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: systemPrompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const rawText = response.text || '';
      console.log('✔ Gemini response received.');
      
      // Parse clean response
      const data = JSON.parse(rawText.trim());
      
      if (Array.isArray(data.logs) && data.logs.length === 7) {
        console.log('🚀 Successfully compiled custom multi-agent execution pipeline.');
        return res.json(data);
      } else {
        throw new Error('Logs array was not formed with 7 agent logs.');
      }

    } catch (err) {
      console.warn('⚠ Failed to generate live customized logs. Deploying high-fidelity system defaults:', err.message);
      const fallbackData = getDefaultPipeline(text, coords, visionTags);
      return res.json(fallbackData);
    }
  } else {
    // If Gemini client is offline, return beautiful system defaults
    console.log('🤖 Gemini client offline. Deploying high-fidelity system defaults.');
    const fallbackData = getDefaultPipeline(text, coords, visionTags);
    return res.json(fallbackData);
  }
});

// Server Diagnostic Status Route
app.get('/api/status', (req, res) => {
  res.json({
    status: 'OPERATIONAL',
    engine: 'CIRO Multi-Agent Orchestrator',
    geminiConnected: !!ai,
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🔥 CIRO Emergency AI Orchestrator running on port ${PORT}`);
  console.log(`   Status Diagnostic: http://localhost:${PORT}/api/status`);
  console.log(`   Pipeline Endpoint: http://localhost:${PORT}/api/orchestrate`);
  console.log(`======================================================\n`);
});
