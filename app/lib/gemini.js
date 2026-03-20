/**
 * @fileoverview Gemini API client helpers for KisanSetu.
 * All functions are server-side only — do NOT import in client components.
 */

import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT,        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,       threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
];

/**
 * Returns a Gemini 2.0 Flash model instance (fast, good for structured output).
 */
export function getModel() {
  return genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    safetySettings,
    generationConfig: {
      temperature: 0.4,
      topP: 0.9,
      maxOutputTokens: 2048,
    },
  });
}

/**
 * Returns a Gemini 2.0 Flash model instance (for multimodal reasoning).
 * NOTE: gemini-1.5-pro is not available in v1beta — using gemini-2.0-flash instead.
 */
export function getProModel() {
  return genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    safetySettings,
    generationConfig: {
      temperature: 0.3,
      topP: 0.85,
      maxOutputTokens: 4096,
    },
  });
}

/**
 * Calls Gemini with a text-only prompt.
 * @param {string} prompt
 * @returns {Promise<string>}
 */
export async function generateText(prompt) {
  const model = getModel();
  const result = await model.generateContent(prompt);
  return result.response.text();
}

/**
 * Calls Gemini with multiple parts (text + images).
 * @param {Array<{text?: string, inlineData?: {mimeType: string, data: string}}>} parts
 * @returns {Promise<string>}
 */
export async function generateMultimodal(parts) {
  const model = getProModel();
  const result = await model.generateContent({ contents: [{ role: "user", parts }] });
  return result.response.text();
}

/**
 * Parses a JSON block from Gemini's response text (removes markdown fences).
 * @param {string} text
 * @returns {object}
 */
export function parseGeminiJSON(text) {
  const cleaned = text
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    // Try to extract the first JSON object if extra text is present
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error("Failed to parse Gemini JSON response");
  }
}
