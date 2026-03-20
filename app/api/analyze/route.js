/**
 * @fileoverview Main multimodal Gemini analysis API for KisanSetu.
 * POST /api/analyze
 * Body: { feature: "agronomy"|"livestock"|"claim", imageBase64?, mimeType?, audioText?, location? }
 */

import { NextResponse } from "next/server";
import { generateMultimodal, generateText, parseGeminiJSON } from "../../lib/gemini";
import { getCurrentWeather, getRainForecast } from "../../lib/weather";

// ─── System prompts ────────────────────────────────────────────────────────────

const AGRONOMY_PROMPT = `You are an expert Indian agronomy AI agent. A farmer has sent you a photo of a plant disease and/or a voice/text message describing their problem. You have also been given hyper-local weather data.

Your task is to return a JSON object with EXACTLY this structure:
{
  "alertType": "stop" | "caution" | "go",
  "alertTitle": "Short bold headline (e.g. DO NOT SPRAY TODAY)",
  "alertMessage": "1-2 sentence urgent action statement",
  "diagnosis": "Clear explanation of what disease/pest is identified and why",
  "pestType": "fungal" | "bacterial" | "viral" | "insecticidal" | "unknown",
  "sprayAdvice": "Specific chemical recommendation (fungicide/insecticide/etc)",
  "weatherReason": "Why weather affects the recommendation",
  "actions": [
    { "label": "Primary action label", "type": "primary", "whatsapp"?: "pre-filled message", "sms"?: "pre-filled SMS" }
  ],
  "audioText": "Full audio script in simple language for TTS, 3-5 sentences, as if a friendly agronomy expert is talking",
  "confidence": 0-100
}`;

const LIVESTOCK_PROMPT = `You are an expert Indian veterinary triage AI agent. A farmer has sent you a photo/video description of a sick animal and/or a photo of medicines they have available. Your task is to provide immediate triage and dosage instructions.

Return EXACTLY this JSON:
{
  "alertType": "stop" | "caution" | "go",
  "alertTitle": "Triage headline (e.g. ACUTE BLOAT DETECTED)",
  "alertMessage": "Immediate first action to take",
  "diagnosis": "Primary condition identified and why",
  "severity": "critical" | "moderate" | "mild",
  "medicines": [
    { "name": "medicine name", "dose": "exact dose", "timing": "when to give", "safe": true|false, "reason": "why" }
  ],
  "doNotUse": ["medicine names to avoid for this condition"],
  "vetAlert": "Pre-filled WhatsApp message to Block Veterinary Officer",
  "actions": [
    { "label": "Action label", "type": "primary"|"secondary"|"danger" }
  ],
  "audioText": "Clear 4-6 sentence audio script as if a vet is talking calmly to the farmer",
  "confidence": 0-100
}`;

const CLAIM_PROMPT = `You are an expert Indian agricultural insurance AI agent. A farmer describes crop/flood damage. Extract structured data to fill a PMFBY (Pradhan Mantri Fasal Bima Yojana) insurance claim form.

Return EXACTLY this JSON:
{
  "alertType": "go",
  "alertTitle": "CLAIM ELIGIBLE — Filing Now",
  "alertMessage": "Your damage report qualifies for PMFBY coverage. Generating your claim.",
  "claimData": {
    "incidentType": "flood" | "drought" | "hailstorm" | "pest" | "disease" | "other",
    "incidentDate": "inferred date",
    "affectedArea": "inferred area in acres or hectares",
    "affectedCrop": "crop name",
    "damagePercent": estimated 0-100,
    "estimatedLoss": "estimated loss in INR",
    "description": "formal claim description paragraph"
  },
  "validationStatus": "verified" | "needs_proof" | "insufficient_info",
  "validationReason": "Why claim was validated or what's needed",
  "nextSteps": ["Step 1", "Step 2", "Step 3"],
  "audioText": "4-5 sentence audio script explaining what's happening and what to do next",
  "confidence": 0-100
}`;

// ─── Handler ───────────────────────────────────────────────────────────────────

export async function POST(request) {
  try {
    const body = await request.json();
    const { feature, imageBase64, mimeType, audioText, location } = body;

    if (!["agronomy", "livestock", "claim"].includes(feature)) {
      return NextResponse.json({ error: "Invalid feature" }, { status: 400 });
    }

    let weatherContext = "";
    let weatherData = null;
    let rainData = null;

    // Enrich with weather data for agronomy and claim features
    if ((feature === "agronomy" || feature === "claim") && location) {
      try {
        const [weather, rain] = await Promise.all([
          getCurrentWeather(location.lat, location.lon),
          getRainForecast(location.lat, location.lon),
        ]);
        weatherData = weather;
        rainData = rain;
        weatherContext = `
REAL-TIME WEATHER DATA:
- Location: ${weather.city}
- Temperature: ${weather.temp}°C, Humidity: ${weather.humidity}%
- Current condition: ${weather.description}
- Rain probability in next 6 hours: ${rain.rainProbabilityPercent}%
- Heavy rain expected: ${rain.hasHeavyRainExpected ? "YES — HIGH RISK" : "No"}
- Wind: ${weather.windSpeed} km/h
`;
      } catch (e) {
        weatherContext = "\nWeather data unavailable.\n";
      }
    }

    // Build prompt parts
    const systemPrompt =
      feature === "agronomy"
        ? AGRONOMY_PROMPT
        : feature === "livestock"
        ? LIVESTOCK_PROMPT
        : CLAIM_PROMPT;

    const userMessage = `
${systemPrompt}

USER INPUT:
${audioText ? `Farmer's voice/text: "${audioText}"` : "No voice input."}
${weatherContext}

Analyze everything provided and return ONLY the JSON object with no extra commentary.`;

    let responseText;

    if (imageBase64 && mimeType) {
      // Multimodal: image + text
      const parts = [
        { text: userMessage },
        { inlineData: { mimeType, data: imageBase64 } },
      ];
      responseText = await generateMultimodal(parts);
    } else {
      // Text only
      responseText = await generateText(userMessage);
    }

    const parsed = parseGeminiJSON(responseText);

    return NextResponse.json({
      success: true,
      feature,
      result: parsed,
      enrichment: {
        weather: weatherData,
        rain: rainData,
      },
    });
  } catch (error) {
    console.error("[/api/analyze] Error:", error);
    return NextResponse.json(
      { error: "Analysis failed", details: error.message },
      { status: 500 }
    );
  }
}
