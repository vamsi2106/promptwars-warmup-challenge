'use client';

/**
 * ActionScreen — Structured output display for all three agent features.
 * Shows alert banner, diagnosis, source badges, and executable action buttons.
 * @param {{ result: object, enrichment?: object, feature: string, onReset: function }} props
 */

import AudioPlayer from "./AudioPlayer";

const ALERT_STYLES = {
  stop: {
    class: "alert-stop",
    icon: "🚫",
    color: "#f87171",
    bg: "rgba(220,38,38,0.08)",
  },
  caution: {
    class: "alert-caution",
    icon: "⚠️",
    color: "#fb923c",
    bg: "rgba(217,119,6,0.08)",
  },
  go: {
    class: "alert-go",
    icon: "✅",
    color: "#4ade80",
    bg: "rgba(22,163,74,0.08)",
  },
};

/**
 * Opens WhatsApp with a pre-filled message.
 * @param {string} message
 */
function openWhatsApp(message) {
  const encoded = encodeURIComponent(message);
  window.open(`https://wa.me/?text=${encoded}`, "_blank");
}

export default function ActionScreen({ result, enrichment, feature, onReset }) {
  if (!result) return null;

  const alertStyle = ALERT_STYLES[result.alertType] ?? ALERT_STYLES.caution;

  return (
    <div className="animate-fadeInUp" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* ── Alert Banner ── */}
      <div className={alertStyle.class}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}>
          <span style={{ fontSize: "28px", lineHeight: 1 }}>{alertStyle.icon}</span>
          <div>
            <h2
              style={{
                fontSize: "20px",
                fontWeight: 900,
                color: alertStyle.color,
                letterSpacing: "-0.3px",
                lineHeight: 1.2,
                marginBottom: "6px",
              }}
            >
              {result.alertTitle}
            </h2>
            <p style={{ fontSize: "15px", color: "var(--text-primary)", fontWeight: 500, lineHeight: 1.5 }}>
              {result.alertMessage}
            </p>
          </div>
        </div>
      </div>

      {/* ── Audio Player ── */}
      {result.audioText && <AudioPlayer text={result.audioText} autoPlay={true} />}

      {/* ── Weather Enrichment Badge (Agronomy) ── */}
      {enrichment?.weather && (
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <span className="source-badge">🌤️ Weather API</span>
          <span className="source-badge">
            Rain {enrichment.rain?.rainProbabilityPercent ?? 0}%
          </span>
          {enrichment.rain?.hasHeavyRainExpected && (
            <span
              className="source-badge"
              style={{
                background: "rgba(239,68,68,0.1)",
                borderColor: "rgba(239,68,68,0.3)",
                color: "#fca5a5",
              }}
            >
              ⚠️ Heavy Rain Risk
            </span>
          )}
          <span className="source-badge">🤖 Gemini 1.5 Pro</span>
        </div>
      )}
      {!enrichment?.weather && (
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <span className="source-badge">🤖 Gemini 1.5 Pro</span>
          <span className="source-badge">🗄️ Vet Database RAG</span>
        </div>
      )}

      {/* ── Diagnosis Card ── */}
      <div className="card" style={{ padding: "20px" }}>
        <h3
          style={{
            fontSize: "12px",
            fontWeight: 700,
            color: "var(--text-muted)",
            letterSpacing: "1px",
            marginBottom: "10px",
          }}
        >
          DIAGNOSIS
        </h3>
        <p style={{ fontSize: "15px", color: "var(--text-primary)", lineHeight: 1.65 }}>
          {result.diagnosis}
        </p>

        {/* Agronomy specific */}
        {result.sprayAdvice && (
          <div
            style={{
              marginTop: "14px",
              padding: "12px 16px",
              background: "rgba(74, 222, 128, 0.06)",
              borderRadius: "12px",
              borderLeft: "3px solid var(--green-500)",
            }}
          >
            <p style={{ fontSize: "13px", color: "var(--green-300)", fontWeight: 700, marginBottom: "4px" }}>
              💊 RECOMMENDATION
            </p>
            <p style={{ fontSize: "14px", color: "var(--text-primary)" }}>{result.sprayAdvice}</p>
          </div>
        )}

        {/* Livestock dosage */}
        {result.medicines?.length > 0 && (
          <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <p style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "1px" }}>
              MEDICINE PROTOCOL
            </p>
            {result.medicines.map((med, i) => (
              <div
                key={i}
                style={{
                  padding: "12px 16px",
                  background: med.safe ? "rgba(74,222,128,0.06)" : "rgba(239,68,68,0.08)",
                  borderRadius: "12px",
                  borderLeft: `3px solid ${med.safe ? "var(--green-500)" : "var(--red-500)"}`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <span style={{ fontWeight: 700, fontSize: "15px", color: "var(--text-primary)" }}>
                    💊 {med.name}
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      padding: "2px 8px",
                      borderRadius: "6px",
                      background: med.safe ? "rgba(74,222,128,0.15)" : "rgba(239,68,68,0.15)",
                      color: med.safe ? "var(--green-400)" : "var(--red-400)",
                      fontWeight: 700,
                    }}
                  >
                    {med.safe ? "SAFE" : "CAUTION"}
                  </span>
                </div>
                <p style={{ fontSize: "14px", color: "var(--green-300)", fontWeight: 600 }}>
                  Dose: {med.dose}
                </p>
                <p style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "2px" }}>
                  {med.timing} · {med.reason}
                </p>
              </div>
            ))}

            {/* Do not use */}
            {result.doNotUse?.length > 0 && (
              <div
                style={{
                  padding: "12px 16px",
                  background: "rgba(239,68,68,0.08)",
                  borderRadius: "12px",
                  border: "1px solid rgba(239,68,68,0.2)",
                }}
              >
                <p style={{ fontSize: "12px", fontWeight: 700, color: "#f87171", marginBottom: "6px", letterSpacing: "0.5px" }}>
                  ❌ DO NOT USE
                </p>
                {result.doNotUse.map((d, i) => (
                  <p key={i} style={{ fontSize: "13px", color: "var(--text-primary)" }}>
                    <strong>{typeof d === "object" ? d.name : d}</strong>
                    {typeof d === "object" && d.reason ? ` — ${d.reason}` : ""}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Insurance claim data */}
        {result.claimData && (
          <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <p style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "1px" }}>
              PMFBY CLAIM DETAILS
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              {[
                ["Application #", result.claimData.applicationNumber],
                ["Incident Type", result.claimData.incidentType],
                ["Incident Date", result.claimData.incidentDate],
                ["Affected Crop", result.claimData.affectedCrop],
                ["Area", `${result.claimData.affectedAreaAcres} acres`],
                ["Damage", `${result.claimData.damagePercentage}%`],
                ["Est. Loss", `₹${(result.claimData.estimatedLossINR || 0).toLocaleString("en-IN")}`],
              ].map(([k, v]) => (
                <div
                  key={k}
                  style={{ padding: "10px 14px", background: "rgba(74,222,128,0.04)", borderRadius: "10px" }}
                >
                  <p style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>{k}</p>
                  <p style={{ fontSize: "14px", color: "var(--text-primary)", fontWeight: 600 }}>{v || "—"}</p>
                </div>
              ))}
            </div>
            <p style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.6, marginTop: "6px" }}>
              {result.claimData.description}
            </p>
          </div>
        )}

        {/* Confidence */}
        {result.confidence != null && (
          <div style={{ marginTop: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>AI Confidence</span>
            <div
              style={{
                flex: 1,
                height: "6px",
                background: "rgba(74,222,128,0.1)",
                borderRadius: "4px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${result.confidence}%`,
                  background: `linear-gradient(90deg, var(--green-500), var(--yellow-400))`,
                  borderRadius: "4px",
                  transition: "width 1s ease",
                }}
              />
            </div>
            <span style={{ fontSize: "13px", color: "var(--green-400)", fontWeight: 700 }}>
              {result.confidence}%
            </span>
          </div>
        )}
      </div>

      {/* ── Action Buttons ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {/* Vet alert WhatsApp */}
        {result.vetAlert && (
          <button
            id="vet-alert-btn"
            onClick={() => openWhatsApp(result.vetAlert)}
            className="btn-primary"
            style={{ background: "linear-gradient(135deg, #25D366, #128C7E)" }}
          >
            <span style={{ fontSize: "20px" }}>💬</span>
            Alert Local Vet (WhatsApp)
          </button>
        )}

        {/* Agronomy SMS vendor */}
        {result.actions?.map((action, i) => {
          if (action.whatsapp) {
            return (
              <button
                key={i}
                id={`action-btn-${i}`}
                className="btn-primary"
                onClick={() => openWhatsApp(action.whatsapp)}
                style={{ background: "linear-gradient(135deg, #25D366, #128C7E)" }}
              >
                <span style={{ fontSize: "20px" }}>💬</span>
                {action.label}
              </button>
            );
          }
          return null;
        })}

        {/* PMFBY steps */}
        {result.pmfbySteps && (
          <div className="card" style={{ padding: "18px" }}>
            <p style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 700, letterSpacing: "1px", marginBottom: "12px" }}>
              NEXT STEPS
            </p>
            {result.pmfbySteps.map((step, i) => (
              <div
                key={i}
                style={{ display: "flex", gap: "12px", marginBottom: "10px", alignItems: "flex-start" }}
              >
                <span
                  style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    background: "rgba(74,222,128,0.15)",
                    color: "var(--green-400)",
                    fontSize: "12px",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginTop: "2px",
                  }}
                >
                  {i + 1}
                </span>
                <p style={{ fontSize: "14px", color: "var(--text-primary)", lineHeight: 1.5 }}>{step}</p>
              </div>
            ))}
            {result.helplineNumber && (
              <a
                href={`tel:${result.helplineNumber}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginTop: "12px",
                  padding: "12px 16px",
                  background: "rgba(74,222,128,0.08)",
                  borderRadius: "12px",
                  color: "var(--green-400)",
                  textDecoration: "none",
                  fontWeight: 700,
                  fontSize: "15px",
                }}
              >
                📞 Helpline: {result.helplineNumber}
              </a>
            )}
          </div>
        )}

        {/* Reset button */}
        <button
          id="reset-btn"
          onClick={onReset}
          className="btn-secondary"
          style={{ marginTop: "4px" }}
        >
          ↩ Analyze Another Problem
        </button>
      </div>
    </div>
  );
}
