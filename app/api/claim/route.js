/**
 * @fileoverview PMFBY Insurance Claim generation endpoint.
 * POST /api/claim
 * Body: { description: string, imageBase64?, mimeType?, farmerProfile?: object, location?: object }
 */

import { NextResponse } from "next/server";
import { generateMultimodal, generateText, parseGeminiJSON } from "../../lib/gemini";

const CLAIM_SYSTEM_PROMPT = `You are an expert agricultural insurance claim agent for India. You help farmers file PMFBY (Pradhan Mantri Fasal Bima Yojana) insurance claims by extracting structured data from their descriptions and media.

PMFBY Coverage includes: Natural calamities (flood, cyclone, drought, hailstorm, landslide), pests & diseases, post-harvest losses.

Return EXACTLY this JSON:
{
  "alertType": "go" | "caution" | "stop",
  "alertTitle": "Headline about claim eligibility",
  "alertMessage": "1-2 sentence summary of what you found and claim status",
  "eligible": true | false,
  "eligibilityReason": "Why eligible or not under PMFBY",
  "claimData": {
    "applicationNumber": "AUTO-GENERATED",
    "incidentType": "flood" | "drought" | "hailstorm" | "cyclone" | "pest" | "disease" | "fire" | "other",
    "incidentDate": "inferred or today's date in DD/MM/YYYY",
    "reportingDate": "today's date in DD/MM/YYYY",  
    "affectedCrop": "crop name (infer if not stated)",
    "sowingDate": "not provided",
    "affectedAreaAcres": estimated number,
    "damagePercentage": estimated 0-100,
    "estimatedLossINR": estimated amount in rupees,
    "causeOfLoss": "detailed cause description",
    "farmLocation": "district/village if mentioned",
    "witnessRequired": true | false,
    "immediateNotificationRequired": true | false,
    "description": "2-3 paragraph formal claim description",
    "supportingDocuments": ["Document 1 required", "Document 2 required"]
  },
  "pmfbySteps": [
    "Step 1: ...",
    "Step 2: ...",
    "Step 3: ..."
  ],
  "helplineNumber": "14447",
  "timelineWarning": "Notify insurer within 72 hours of damage",
  "audioText": "5-7 sentence calm audio explaining: claim is being filed, what was found, what farmer needs to do next",
  "confidence": 0-100
}`;

export async function POST(request) {
  try {
    const body = await request.json();
    const { description, imageBase64, mimeType, farmerProfile = {}, location = {} } = body;

    if (!description && !imageBase64) {
      return NextResponse.json({ error: "Description or image required" }, { status: 400 });
    }

    const today = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    const userMessage = `
${CLAIM_SYSTEM_PROMPT}

TODAY'S DATE: ${today}

FARMER'S INPUT:
${description ? `Description: "${description}"` : "No text description."}

FARMER PROFILE:
- Name: ${farmerProfile.name ?? "Not provided"}
- Village: ${farmerProfile.village ?? "Not provided"}
- District: ${farmerProfile.district ?? "Not provided"}
- Land holding: ${farmerProfile.land ?? "Not provided"} acres
- Primary crop: ${farmerProfile.crop ?? "Not specified"}

LOCATION: ${location.lat ? `${location.lat}, ${location.lon}` : "Not provided"}

Return ONLY the JSON object.`;

    let responseText;

    if (imageBase64 && mimeType) {
      const parts = [
        { text: userMessage },
        { inlineData: { mimeType, data: imageBase64 } },
      ];
      responseText = await generateMultimodal(parts);
    } else {
      responseText = await generateText(userMessage);
    }

    const parsed = parseGeminiJSON(responseText);

    // Auto-generate application number
    if (parsed.claimData) {
      parsed.claimData.applicationNumber = `PMFBY-${Date.now().toString(36).toUpperCase()}`;
    }

    return NextResponse.json({ success: true, result: parsed });
  } catch (error) {
    console.error("[/api/claim] Error:", error);
    return NextResponse.json({ error: "Claim generation failed", details: error.message }, { status: 500 });
  }
}
