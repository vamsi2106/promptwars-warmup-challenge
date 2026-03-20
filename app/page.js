import Link from "next/link";
import WeatherBanner from "./components/WeatherBanner";
import Navbar from "./components/Navbar";
import FeatureCard from "./components/FeatureCard";

export const metadata = {
  title: "KisanSetu | AI Agent for Indian Farmers",
  description:
    "Multimodal agentic AI that translates messy farm problems — voice, photos, videos — into life-saving actions.",
};

const FEATURES = [
  {
    href: "/agronomy",
    emoji: "🌾",
    title: "Precision Agronomy",
    subtitle: "Crop Disease & Spray Agent",
    description:
      "Upload a photo of your sick crop. Get instant disease diagnosis, spray/no-spray recommendation based on real-time rain forecast, and a direct vendor SMS.",
    color: "#22c55e",
    tag: "Weather API • Gemini Vision",
  },
  {
    href: "/livestock",
    emoji: "🐐",
    title: "Livestock Triage",
    subtitle: "Vet & Dosage Agent",
    description:
      "Show a photo of your sick animal and your medicine shelf. Get immediate triage, exact dosage instructions, and a one-tap WhatsApp alert to your Block Vet Officer.",
    color: "#eab308",
    tag: "Vet Database • Gemini Pro",
  },
  {
    href: "/claim",
    emoji: "📋",
    title: "Insurance Bridge",
    subtitle: "PMFBY Claim Agent",
    description:
      "Describe or photograph your flood or crop damage. The AI automatically fills your PMFBY insurance claim form and prepares it for one-click submission.",
    color: "#3b82f6",
    tag: "PMFBY • PDF Generation",
  },
];

/**
 * KisanSetu home page.
 */
export default function Home() {
  return (
    <div style={{ minHeight: "100vh", paddingBottom: "90px" }}>
      <WeatherBanner />

      {/* Hero */}
      <section
        style={{
          padding: "48px 24px 32px",
          maxWidth: "480px",
          margin: "0 auto",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            padding: "8px 18px",
            background: "rgba(74,222,128,0.1)",
            border: "1px solid rgba(74,222,128,0.2)",
            borderRadius: "100px",
            marginBottom: "24px",
          }}
        >
          <span
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "var(--green-400)",
              boxShadow: "0 0 8px var(--green-400)",
              display: "inline-block",
            }}
          />
          <span style={{ fontSize: "13px", color: "var(--green-400)", fontWeight: 700 }}>
            Powered by Gemini 1.5 Pro
          </span>
        </div>

        <h1
          style={{
            fontSize: "clamp(36px, 8vw, 52px)",
            fontWeight: 900,
            lineHeight: 1.1,
            letterSpacing: "-1px",
            marginBottom: "16px",
          }}
        >
          <span className="text-gradient">KisanSetu</span>
          <br />
          <span style={{ color: "var(--text-primary)", fontSize: "0.65em" }}>
            From messy inputs
            <br />
            to life-saving actions.
          </span>
        </h1>

        <p
          style={{
            fontSize: "16px",
            color: "var(--text-muted)",
            lineHeight: 1.7,
            marginBottom: "32px",
            maxWidth: "360px",
            margin: "0 auto 32px",
          }}
        >
          Speak in Telugu or Hindi. Show a blurry photo. Get a structured,
          verified action plan — in under 5 seconds.
        </p>

        <Link
          href="/agronomy"
          id="get-started-btn"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            padding: "18px 36px",
            background: "linear-gradient(135deg, var(--green-500), var(--green-600))",
            borderRadius: "16px",
            color: "white",
            textDecoration: "none",
            fontWeight: 800,
            fontSize: "18px",
            boxShadow: "0 8px 30px rgba(34, 197, 94, 0.4)",
            transition: "all 0.2s ease",
          }}
        >
          🎙️ Start — Talk to KisanSetu
        </Link>
      </section>

      {/* How it works */}
      <section style={{ padding: "0 24px 20px", maxWidth: "480px", margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginTop: "24px" }}>
          {[
            { icon: "📸", step: "1", label: "Show the problem" },
            { icon: "🤖", step: "2", label: "AI analyzes it" },
            { icon: "⚡", step: "3", label: "Take action" },
          ].map(({ icon, step, label }) => (
            <div
              key={step}
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "16px",
                padding: "16px 12px",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span style={{ fontSize: "28px" }}>{icon}</span>
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 800,
                  color: "var(--text-muted)",
                  letterSpacing: "1px",
                }}
              >
                STEP {step}
              </span>
              <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-primary)" }}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Cards */}
      <section
        style={{
          padding: "8px 24px 0",
          maxWidth: "480px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <h2
          style={{
            fontSize: "14px",
            fontWeight: 700,
            color: "var(--text-muted)",
            letterSpacing: "1px",
            textTransform: "uppercase",
          }}
        >
          Choose Your Agent
        </h2>

        {FEATURES.map((f) => (
          <FeatureCard key={f.href} {...f} id={`feature-${f.href.slice(1)}`} />
        ))}
      </section>

      {/* Stats */}
      <section
        style={{
          padding: "32px 24px 40px",
          maxWidth: "480px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "12px",
        }}
      >
        {[
          { value: "<5s", label: "Time to Action" },
          { value: "3", label: "AI Agents" },
          { value: "100%", label: "Free to Use" },
        ].map(({ value, label }) => (
          <div
            key={label}
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "16px",
              padding: "18px 10px",
              textAlign: "center",
            }}
          >
            <p className="text-gradient" style={{ fontSize: "28px", fontWeight: 900 }}>
              {value}
            </p>
            <p style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600, marginTop: "4px" }}>
              {label}
            </p>
          </div>
        ))}
      </section>

      <Navbar />
    </div>
  );
}
