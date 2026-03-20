'use client';

/**
 * Navbar — Shared navigation bar for all KisanSetu pages.
 * @param {{ active?: string }} props
 */

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/",          label: "Home",     icon: "🏠" },
  { href: "/agronomy",  label: "Crop AI",  icon: "🌾" },
  { href: "/livestock", label: "Livestock",icon: "🐐" },
  { href: "/claim",     label: "Insurance",icon: "📋" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav
      style={{
        background: "rgba(10, 26, 15, 0.95)",
        borderTop: "1px solid rgba(74, 222, 128, 0.12)",
        padding: "12px 20px 16px",
        display: "flex",
        justifyContent: "space-around",
        gap: "4px",
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 200,
        backdropFilter: "blur(20px)",
      }}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
              padding: "8px 14px",
              borderRadius: "14px",
              textDecoration: "none",
              background: isActive ? "rgba(74, 222, 128, 0.12)" : "transparent",
              border: isActive ? "1px solid rgba(74, 222, 128, 0.2)" : "1px solid transparent",
              transition: "all 0.2s ease",
              minWidth: "60px",
            }}
          >
            <span style={{ fontSize: "22px", lineHeight: 1 }}>{item.icon}</span>
            <span
              style={{
                fontSize: "11px",
                fontWeight: 700,
                color: isActive ? "var(--green-400)" : "var(--text-muted)",
                letterSpacing: "0.3px",
              }}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
