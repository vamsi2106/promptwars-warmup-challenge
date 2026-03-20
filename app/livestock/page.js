'use client';

/**
 * Livestock Triage Agent page.
 * Input → Processing → ActionScreen flow using /api/triage
 */

import { useState, useCallback } from "react";
import WeatherBanner from "../components/WeatherBanner";
import HomeScreen from "../components/HomeScreen";
import ProcessingScreen from "../components/ProcessingScreen";
import ActionScreen from "../components/ActionScreen";
import Navbar from "../components/Navbar";

const PROCESSING_STEPS = [
  { icon: "🎙️", label: "Processing voice / text input" },
  { icon: "🐐", label: "Analyzing animal symptoms from image" },
  { icon: "💊", label: "Reading medicine labels" },
  { icon: "📚", label: "Cross-referencing veterinary protocols" },
  { icon: "⚖️", label: "Calculating safe dosages" },
  { icon: "📲", label: "Preparing vet alert message" },
];

export default function LivestockPage() {
  const [view,    setView]    = useState("input");
  const [stepIdx, setStepIdx] = useState(0);
  const [result,  setResult]  = useState(null);

  // Medicine input state
  const [medicines, setMedicines] = useState("");

  const handleSubmit = useCallback(async ({ audioText, imageBase64, mimeType }) => {
    setView("processing");
    setStepIdx(0);

    const stepTimer = setInterval(() => {
      setStepIdx((prev) => Math.min(prev + 1, PROCESSING_STEPS.length - 1));
    }, 950);

    try {
      const medicineList = medicines
        .split(/[,\n]/)
        .map((m) => m.trim())
        .filter(Boolean);

      const resp = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audioText, imageBase64, mimeType, medicines: medicineList }),
      });

      clearInterval(stepTimer);
      const data = await resp.json();

      if (data.success) {
        setResult(data.result);
        setView("result");
      } else {
        throw new Error(data.error ?? "Unknown error");
      }
    } catch (err) {
      clearInterval(stepTimer);
      setResult({
        alertType: "caution",
        alertTitle: "Analysis Incomplete",
        alertMessage: `Could not complete triage: ${err.message}. Please try again.`,
        diagnosis: "Please retry with a clearer image or more detailed symptom description.",
        audioText: "Sorry, I had trouble analyzing this case. Please try again.",
        confidence: 0,
      });
      setView("result");
    }
  }, [medicines]);

  const reset = () => { setView("input"); setResult(null); setStepIdx(0); };

  return (
    <div style={{ minHeight: "100vh", paddingBottom: "90px" }}>
      <WeatherBanner />

      <div style={{ maxWidth: "480px", margin: "0 auto", padding: "24px 20px" }}>

        {/* Header */}
        <div style={{ marginBottom: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
            <div
              style={{
                width: "48px", height: "48px", borderRadius: "14px",
                background: "rgba(234,179,8,0.12)",
                border: "1px solid rgba(234,179,8,0.25)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "24px",
              }}
            >
              🐐
            </div>
            <div>
              <p style={{ fontSize: "11px", color: "var(--yellow-400)", fontWeight: 700, letterSpacing: "0.8px" }}>
                LIVESTOCK TRIAGE AGENT
              </p>
              <h1 style={{ fontSize: "22px", fontWeight: 900, color: "var(--text-primary)", lineHeight: 1.2 }}>
                Vet Triage & Dosage Advisor
              </h1>
            </div>
          </div>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", lineHeight: 1.6 }}>
            Upload a photo of your sick animal or medicine shelf. Describe
            the symptoms. Get instant triage and exact dosage instructions.
          </p>
        </div>

        {view === "input" && (
          <>
            <HomeScreen feature="livestock" onSubmit={handleSubmit} isLoading={false} />

            {/* Medicine input */}
            <div style={{ marginTop: "16px" }}>
              <label
                htmlFor="medicine-input"
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "var(--text-muted)",
                  marginBottom: "8px",
                  letterSpacing: "0.5px",
                }}
              >
                💊 Medicines available (optional — separate by comma)
              </label>
              <textarea
                id="medicine-input"
                value={medicines}
                onChange={(e) => setMedicines(e.target.value)}
                placeholder="e.g. Brotone, Ozasol, Clozoma, Ivermectin..."
                rows={2}
                style={{
                  width: "100%",
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: "14px",
                  padding: "12px 16px",
                  color: "var(--text-primary)",
                  fontSize: "14px",
                  lineHeight: "1.5",
                  resize: "none",
                  outline: "none",
                  fontFamily: "inherit",
                }}
                onFocus={(e) => (e.target.style.borderColor = "rgba(234,179,8,0.4)")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(74,222,128,0.12)")}
              />
            </div>
          </>
        )}

        {view === "processing" && <ProcessingScreen steps={PROCESSING_STEPS} currentStep={stepIdx} />}
        {view === "result" && (
          <ActionScreen result={result} feature="livestock" onReset={reset} />
        )}
      </div>

      <Navbar />
    </div>
  );
}
