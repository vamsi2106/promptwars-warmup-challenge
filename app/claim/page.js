'use client';

/**
 * Bureaucracy & Financial Bridge page — PMFBY Insurance Claim Agent.
 * Input → Processing → ActionScreen with filled PMFBY claim data.
 */

import { useState, useCallback, useEffect } from "react";
import WeatherBanner from "../components/WeatherBanner";
import HomeScreen from "../components/HomeScreen";
import ProcessingScreen from "../components/ProcessingScreen";
import ActionScreen from "../components/ActionScreen";
import Navbar from "../components/Navbar";

const PROCESSING_STEPS = [
  { icon: "🎙️", label: "Processing damage description" },
  { icon: "📸", label: "Analyzing damage photo / video" },
  { icon: "📍", label: "Validating geo-coordinates" },
  { icon: "🌧️", label: "Cross-referencing historical weather data" },
  { icon: "📋", label: "Mapping to PMFBY claim structure" },
  { icon: "✅", label: "Generating claim form" },
];

// Demo farmer profile — in production this comes from auth/profile
const DEFAULT_FARMER = {
  name: "Demo Farmer",
  village: "Medak",
  district: "Medak",
  land: "1.5",
  crop: "Cotton",
};

export default function ClaimPage() {
  const [view,        setView]        = useState("input");
  const [stepIdx,     setStepIdx]     = useState(0);
  const [result,      setResult]      = useState(null);
  const [location,    setLocation]    = useState({ lat: 17.385, lon: 78.4867 });
  const [profile,     setProfile]     = useState(DEFAULT_FARMER);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => {}
    );
  }, []);

  const handleSubmit = useCallback(async ({ audioText, imageBase64, mimeType }) => {
    setView("processing");
    setStepIdx(0);

    const stepTimer = setInterval(() => {
      setStepIdx((prev) => Math.min(prev + 1, PROCESSING_STEPS.length - 1));
    }, 900);

    try {
      const resp = await fetch("/api/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: audioText,
          imageBase64,
          mimeType,
          farmerProfile: profile,
          location,
        }),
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
        alertTitle: "Claim Generation Error",
        alertMessage: `Unable to process: ${err.message}. Please try again.`,
        diagnosis: "Retry with a clear description of the damage.",
        audioText: "I had trouble generating the claim. Please try again.",
        confidence: 0,
      });
      setView("result");
    }
  }, [location, profile]);

  const reset = () => { setView("input"); setResult(null); setStepIdx(0); };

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
                background: "rgba(59,130,246,0.12)",
                border: "1px solid rgba(59,130,246,0.25)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "24px",
              }}
            >
              📋
            </div>
            <div>
              <p style={{ fontSize: "11px", color: "#60a5fa", fontWeight: 700, letterSpacing: "0.8px" }}>
                INSURANCE BRIDGE AGENT
              </p>
              <h1 style={{ fontSize: "22px", fontWeight: 900, color: "var(--text-primary)", lineHeight: 1.2 }}>
                PMFBY Claim Auto-Filer
              </h1>
            </div>
          </div>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", lineHeight: 1.6 }}>
            Describe your crop or flood damage by voice or photo. The agent
            will auto-fill your Pradhan Mantri Fasal Bima Yojana claim form.
          </p>
        </div>

        {view === "input" && (
          <>
            {/* Farmer Profile */}
            <div
              className="card"
              style={{ padding: "16px", marginBottom: "16px", cursor: "pointer" }}
              onClick={() => setShowProfile(!showProfile)}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ fontSize: "20px" }}>👨‍🌾</span>
                  <div>
                    <p style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)" }}>
                      {profile.name}
                    </p>
                    <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                      {profile.village}, {profile.district} · {profile.land} acres · {profile.crop}
                    </p>
                  </div>
                </div>
                <span style={{ color: "var(--text-muted)", fontSize: "14px" }}>
                  {showProfile ? "▲" : "✏️"}
                </span>
              </div>

              {showProfile && (
                <div
                  style={{ marginTop: "14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {[
                    ["Name",    "name",    "Farmer name"],
                    ["Village", "village", "Village"],
                    ["District","district","District"],
                    ["Land (acres)","land","e.g. 1.5"],
                    ["Main Crop","crop","e.g. Cotton"],
                  ].map(([label, key, placeholder]) => (
                    <div key={key} style={{ gridColumn: key === "name" ? "1 / -1" : "auto" }}>
                      <label style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                        {label}
                      </label>
                      <input
                        value={profile[key]}
                        onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))}
                        placeholder={placeholder}
                        style={{
                          width: "100%",
                          background: "rgba(74,222,128,0.05)",
                          border: "1px solid var(--border-subtle)",
                          borderRadius: "10px",
                          padding: "8px 12px",
                          color: "var(--text-primary)",
                          fontSize: "13px",
                          outline: "none",
                          fontFamily: "inherit",
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Warning about 72-hour rule */}
            <div
              className="alert-caution"
              style={{ marginBottom: "16px", padding: "12px 16px" }}
            >
              <p style={{ fontSize: "13px", color: "#fb923c", fontWeight: 700 }}>
                ⏱ 72-Hour Rule: Notify your insurer within 72 hours of damage
              </p>
              <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
                Helpline: <strong style={{ color: "var(--text-primary)" }}>14447</strong>
              </p>
            </div>

            <HomeScreen feature="claim" onSubmit={handleSubmit} isLoading={false} />
          </>
        )}

        {view === "processing" && <ProcessingScreen steps={PROCESSING_STEPS} currentStep={stepIdx} />}
        {view === "result" && (
          <ActionScreen result={result} feature="claim" onReset={reset} />
        )}
      </div>

      <Navbar />
    </div>
  );
}
