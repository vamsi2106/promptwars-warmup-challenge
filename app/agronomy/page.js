'use client';

/**
 * Precision Agronomy Agent page.
 * Input → Processing → ActionScreen flow using /api/analyze (feature: agronomy)
 */

import { useState, useCallback, useEffect } from "react";
import WeatherBanner from "../components/WeatherBanner";
import HomeScreen from "../components/HomeScreen";
import ProcessingScreen from "../components/ProcessingScreen";
import ActionScreen from "../components/ActionScreen";
import Navbar from "../components/Navbar";

const PROCESSING_STEPS = [
  { icon: "🎙️", label: "Transcribing voice input" },
  { icon: "🔬", label: "Analyzing leaf / crop image" },
  { icon: "🌦️", label: "Fetching hyper-local rain forecast" },
  { icon: "🦠", label: "Cross-referencing pest outbreak data" },
  { icon: "💊", label: "Generating spray recommendation" },
  { icon: "📱", label: "Preparing vendor SMS draft" },
];

export default function AgronomyPage() {
  const [view,        setView]        = useState("input"); // input | processing | result
  const [stepIdx,     setStepIdx]     = useState(0);
  const [result,      setResult]      = useState(null);
  const [enrichment,  setEnrichment]  = useState(null);
  const [location,    setLocation]    = useState({ lat: 17.385, lon: 78.4867 });

  // Get user location
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => {} // silently fall back to default
    );
  }, []);

  const handleSubmit = useCallback(async ({ audioText, imageBase64, mimeType }) => {
    setView("processing");
    setStepIdx(0);
    setResult(null);

    // Animate through steps
    const stepTimer = setInterval(() => {
      setStepIdx((prev) => Math.min(prev + 1, PROCESSING_STEPS.length - 1));
    }, 900);

    try {
      const resp = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feature: "agronomy",
          audioText,
          imageBase64,
          mimeType,
          location,
        }),
      });

      clearInterval(stepTimer);
      const data = await resp.json();

      if (data.success) {
        setResult(data.result);
        setEnrichment(data.enrichment);
        setView("result");
      } else {
        throw new Error(data.error ?? "Unknown error");
      }
    } catch (err) {
      clearInterval(stepTimer);
      // Show a graceful fallback result on error
      setResult({
        alertType: "caution",
        alertTitle: "Analysis Incomplete",
        alertMessage: `Could not complete analysis: ${err.message}. Please try again.`,
        diagnosis: "Please ensure you have a stable internet connection and try uploading the image again.",
        audioText: "Sorry, I had trouble analyzing this. Please try again with a clearer image.",
        confidence: 0,
      });
      setView("result");
    }
  }, [location]);

  const reset = () => {
    setView("input");
    setResult(null);
    setStepIdx(0);
  };

  return (
    <div style={{ minHeight: "100vh", paddingBottom: "90px" }}>
      <WeatherBanner lat={location.lat} lon={location.lon} />

      <div style={{ maxWidth: "480px", margin: "0 auto", padding: "24px 20px" }}>

        {/* Header */}
        <div style={{ marginBottom: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
            <div
              style={{
                width: "48px", height: "48px", borderRadius: "14px",
                background: "rgba(34,197,94,0.12)",
                border: "1px solid rgba(34,197,94,0.25)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "24px",
              }}
            >
              🌾
            </div>
            <div>
              <p style={{ fontSize: "11px", color: "var(--green-500)", fontWeight: 700, letterSpacing: "0.8px" }}>
                PRECISION AGRONOMY AGENT
              </p>
              <h1 style={{ fontSize: "22px", fontWeight: 900, color: "var(--text-primary)", lineHeight: 1.2 }}>
                Crop Disease & Spray Advisor
              </h1>
            </div>
          </div>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", lineHeight: 1.6 }}>
            Show a photo of your sick crop and describe the problem. The agent will check the rain
            forecast before recommending any spraying.
          </p>
        </div>

        {view === "input"      && <HomeScreen feature="agronomy" onSubmit={handleSubmit} isLoading={false} />}
        {view === "processing" && <ProcessingScreen steps={PROCESSING_STEPS} currentStep={stepIdx} />}
        {view === "result"     && (
          <ActionScreen
            result={result}
            enrichment={enrichment}
            feature="agronomy"
            onReset={reset}
          />
        )}
      </div>

      <Navbar />
    </div>
  );
}
