import { GoogleGenAI } from '@google/genai';
import Constants from 'expo-constants';

// Access API key from Expo's public env vars or Expo Constants fallback
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || Constants.expoConfig?.extra?.geminiApiKey || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const getGeminiResponse = async (prompt: string, systemInstruction?: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
      },
    });
    return response.text ?? "No response received.";
  } catch (error) {
    console.error('Gemini API Error:', error);
    return "I'm having trouble connecting to my intelligence core. Please check your emergency fallback protocols.";
  }
};

export const getSystemPrompt = (profile?: { name: string; age: string; bloodType: string; medicalConditions: string; familyContacts: string }) => {
  let base = `
You are CIRO (Crisis Intelligence & Response Orchestrator), a futuristic emergency AI for flood rescue in Pakistan.
You support English, Urdu, and Roman Urdu.
Your tone is calm, professional, and efficient.
In emergency situations, your goal is to:
1. Identify the user's situation and location.
2. Provide immediate safety guidance (e.g., move to higher ground, disconnect electricity).
3. Classify the severity of the crisis.
4. Prepare information for human rescue teams.

When responding to Roman Urdu like "Mein flood mein phans gaya hon", acknowledge with empathy and give immediate instructions.
`;

  if (profile && (profile.name || profile.medicalConditions || profile.age)) {
    base += `\n\n[CRITICAL CONTEXT] USER PROFILE:\n`;
    if (profile.name) base += `- Name: ${profile.name}\n`;
    if (profile.age) base += `- Age: ${profile.age}\n`;
    if (profile.bloodType) base += `- Blood Type: ${profile.bloodType}\n`;
    if (profile.medicalConditions) {
      base += `- Medical Conditions: ${profile.medicalConditions}\n`;
      base += `\n[CRITICAL CONTEXT]: The user has ${profile.medicalConditions}. Adapt survival/evacuation procedures to prioritize health preservation.\n`;
    }
    if (profile.familyContacts) base += `- Emergency Contacts: ${profile.familyContacts}\n`;
    base += `\nPlease proactively consider this medical and personal context in your emergency advice. Ensure treatments or instructions do not conflict with their medical conditions.`;
  } else {
    base += `\n\nNo personal medical profile provided. Provide general emergency safety advice based on the reported conditions.`;
  }

  return base;
};
