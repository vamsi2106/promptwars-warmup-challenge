'use client';

/**
 * ProcessingScreen — Animated agentic step visualizer.
 * Shows each processing step firing in sequence.
 * @param {{ steps: Array<{icon: string, label: string}>, currentStep: number }} props
 */

export default function ProcessingScreen({ steps, currentStep }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 24px",
        minHeight: "400px",
        gap: "32px",
      }}
      className="animate-fadeIn"
    >
      {/* Central spinner */}
      <div style={{ position: "relative", width: "100px", height: "100px" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: "3px solid rgba(74, 222, 128, 0.15)",
            borderTopColor: "var(--green-400)",
            animation: "spin 1s linear infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: "12px",
            borderRadius: "50%",
            border: "2px solid rgba(250, 204, 21, 0.15)",
            borderBottomColor: "var(--yellow-400)",
            animation: "spin 1.5s linear infinite reverse",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "32px",
          }}
        >
          🌿
        </div>
        <style>{`
          @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        `}</style>
      </div>

      <div>
        <p
          style={{
            textAlign: "center",
            color: "var(--green-400)",
            fontWeight: 700,
            fontSize: "18px",
            marginBottom: "8px",
          }}
        >
          KisanSetu is working...
        </p>
        <p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "14px" }}>
          Analyzing your input with multiple AI agents
        </p>
      </div>

      {/* Step list */}
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}
      >
        {steps.map((step, idx) => (
          <div
            key={idx}
            className={`step-item ${idx === currentStep ? "active" : idx < currentStep ? "done" : ""}`}
          >
            <span style={{ fontSize: "20px", lineHeight: 1 }}>{step.icon}</span>
            <div className="step-dot" />
            <span
              style={{
                fontSize: "14px",
                fontWeight: idx === currentStep ? 700 : 500,
                color: idx === currentStep
                  ? "var(--text-primary)"
                  : idx < currentStep
                  ? "var(--text-muted)"
                  : "var(--text-muted)",
              }}
            >
              {step.label}
              {idx === currentStep && (
                <span style={{ color: "var(--green-400)", marginLeft: "6px" }}>...</span>
              )}
              {idx < currentStep && (
                <span style={{ color: "var(--green-500)", marginLeft: "6px" }}>✓</span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
