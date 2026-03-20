/**
 * @fileoverview Livestock triage specialized API endpoint.
 * POST /api/triage
 * Body: { imageBase64?, mimeType?, symptoms: string, medicines?: string[] }
 */

import { NextResponse } from "next/server";
import { generateMultimodal, generateText, parseGeminiJSON } from "../../lib/gemini";

const TRIAGE_SYSTEM_PROMPT = `You are an expert Indian livestock veterinary AI. You analyze symptoms and available medicines to provide immediate triage guidance.

VETERINARY DATABASE CONTEXT:
- Bloat (Tympany): Use Turpentine oil 30ml orally. Trocarization in severe cases.
- Enterotoxemia: Anti-enterotoxin antiserum + Pen-Strep injection.
- FMD (Foot & Mouth): Supportive care, antiseptic wash. Notify authorities.
- PPR (Peste des Petits Ruminants): No treatment. Vaccination. Notify authorities.
- Parasitic load (worms): Albendazole, Ivermectin — dose by weight.
- Liver fluke: Triclabendazole or Albendazole.
- Respiratory infection: Oxytetracycline, Pen-Strep IM injection.
- Diarrhea/Scours: ORS, Kaolin-pectin, antibiotics.

Common medicines in rural India:
- Brotone: Liver tonic (Sorbitol, B vitamins). Safe, supportive.
- Ozasol: Albendazole anthelmintic. For worm/fluke infections.
- Clozoma: Closantel — for flukes and nasal bots. NOT for bloat/FMD.
- Ivermectin injection: Broad-spectrum parasiticide.
- Pen-Strep: Penicillin + Streptomycin. Bacterial infections.
- Dexamethasone: Steroid. Use ONLY for anaphylaxis/shock.

Return EXACTLY this JSON:
{
  "alertType": "stop" | "caution" | "go",
  "alertTitle": "Triage headline",
  "alertMessage": "Immediate action sentence",
  "primaryCondition": "Condition name",
  "severity": "critical" | "moderate" | "mild",
  "diagnosis": "Detailed explanation of what is happening and why",
  "immediateActions": ["Action 1", "Action 2"],
  "medicines": [
    {
      "name": "medicine name",
      "dose": "exact dose (e.g. 5ml orally for 10kg goat)",
      "timing": "when and how often",
      "safe": true,
      "reason": "why this medicine for this condition"
    }
  ],
  "doNotUse": [{ "name": "medicine", "reason": "why to avoid" }],
  "vetAlert": "Pre-drafted WhatsApp message to Block Veterinary Officer in 2-3 sentences",
  "audioText": "Calm 5-7 sentence audio script as if a vet is guiding the farmer step-by-step",
  "confidence": 0-100
}`;

export async function POST(request) {
  try {
    const body = await request.json();
    const { imageBase64, mimeType, symptoms, medicines = [] } = body;

    if (!symptoms && !imageBase64) {
      return NextResponse.json({ error: "Symptoms or image required" }, { status: 400 });
    }

    const userMessage = `
${TRIAGE_SYSTEM_PROMPT}

FARMER'S INPUT:
${symptoms ? `Observed symptoms: "${symptoms}"` : "No text description provided."}
${medicines.length > 0 ? `Available medicines: ${medicines.join(", ")}` : "No medicines listed — infer from common availability."}

Analyze and return ONLY the JSON object.`;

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

    return NextResponse.json({ success: true, result: parsed });
  } catch (error) {
    console.error("[/api/triage] Error:", error);
    return NextResponse.json({ error: "Triage failed", details: error.message }, { status: 500 });
  }
}
