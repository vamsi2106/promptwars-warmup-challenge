'use client';

/**
 * FeatureCard — Interactive feature card with hover animation.
 * Must be a client component because it uses event handlers.
 * @param {{ href: string, emoji: string, title: string, subtitle: string, description: string, color: string, tag: string }} props
 */

import Link from "next/link";

export default function FeatureCard({ href, emoji, title, subtitle, description, color, tag, id }) {
  return (
    <Link
      href={href}
      id={id}
      style={{
        display: "block",
        textDecoration: "none",
        background: "var(--bg-card)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "20px",
        padding: "24px",
        transition: "all 0.3s ease",
        position: "relative",
        overflow: "hidden",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "rgba(74,222,128,0.3)";
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 8px 30px rgba(74,222,128,0.12)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "rgba(74,222,128,0.12)";
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {/* Background radial glow */}
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: "120px",
          height: "120px",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${color}18 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      <div style={{ display: "flex", alignItems: "flex-start", gap: "16px", position: "relative" }}>
        <div
          style={{
            width: "60px",
            height: "60px",
            borderRadius: "16px",
            background: `${color}18`,
            border: `1px solid ${color}30`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "28px",
            flexShrink: 0,
          }}
        >
          {emoji}
        </div>

        <div style={{ flex: 1 }}>
          <p
            style={{
              fontSize: "11px",
              fontWeight: 700,
              color: color,
              letterSpacing: "0.7px",
              marginBottom: "4px",
            }}
          >
            {subtitle}
          </p>
          <h3
            style={{
              fontSize: "20px",
              fontWeight: 800,
              color: "var(--text-primary)",
              marginBottom: "8px",
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", lineHeight: 1.6 }}>
            {description}
          </p>
          <div style={{ marginTop: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              className="source-badge"
              style={{ borderColor: `${color}30`, color: color, background: `${color}10` }}
            >
              {tag}
            </span>
            <span style={{ color: color, marginLeft: "auto", fontSize: "18px" }}>→</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
