'use client';

/**
 * WeatherBanner — Top ambient strip displaying real-time weather and mandi prices.
 * @param {{ lat?: number, lon?: number, state?: string }} props
 */

import { useEffect, useState } from "react";

const WEATHER_ICONS = {
  "01d": "☀️", "01n": "🌙",
  "02d": "⛅", "02n": "☁️",
  "03d": "☁️", "03n": "☁️",
  "04d": "☁️", "04n": "☁️",
  "09d": "🌧️", "09n": "🌧️",
  "10d": "🌦️", "10n": "🌧️",
  "11d": "⛈️", "11n": "⛈️",
  "13d": "❄️", "13n": "❄️",
  "50d": "🌫️", "50n": "🌫️",
};

export default function WeatherBanner({ lat = 17.385, lon = 78.4867, state = "Telangana" }) {
  const [data, setData] = useState(null);
  const [mandiIdx, setMandiIdx] = useState(0);

  useEffect(() => {
    fetch(`/api/weather?lat=${lat}&lon=${lon}&state=${state}`)
      .then((r) => r.json())
      .then(setData)
      .catch(console.error);
  }, [lat, lon, state]);

  // Rotate mandi prices every 4s
  useEffect(() => {
    if (!data?.mandiPrices?.length) return;
    const id = setInterval(() => {
      setMandiIdx((i) => (i + 1) % data.mandiPrices.length);
    }, 4000);
    return () => clearInterval(id);
  }, [data?.mandiPrices]);

  if (!data) {
    return (
      <div className="shimmer h-12" style={{ borderRadius: 0 }} />
    );
  }

  const { weather, rain, mandiPrices } = data;
  const icon = WEATHER_ICONS[weather.icon] ?? "🌤️";
  const mandi = mandiPrices?.[mandiIdx];
  const rainAlert = rain?.hasHeavyRainExpected;

  return (
    <div
      style={{
        background: "rgba(10, 26, 15, 0.9)",
        borderBottom: "1px solid rgba(74, 222, 128, 0.12)",
        backdropFilter: "blur(20px)",
        padding: "10px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "8px",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Weather */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <span className="weather-badge">
          {icon} {weather.temp}°C · {weather.city}
        </span>
        <span className="weather-badge">
          💧 {weather.humidity}%
        </span>
        {rainAlert ? (
          <span
            className="weather-badge"
            style={{
              background: "rgba(220, 38, 38, 0.15)",
              borderColor: "rgba(239, 68, 68, 0.4)",
              color: "#fca5a5",
            }}
          >
            ⚠️ Rain {rain.rainProbabilityPercent}% — Spray Risk!
          </span>
        ) : (
          <span className="weather-badge">
            🌂 Rain {rain?.rainProbabilityPercent ?? 0}%
          </span>
        )}
      </div>

      {/* Mandi price ticker */}
      {mandi && (
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span
            style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 600, letterSpacing: "0.5px" }}
          >
            MANDI
          </span>
          <span
            key={mandiIdx}
            className="weather-badge animate-fadeIn"
            style={{ background: "rgba(250, 204, 21, 0.1)", borderColor: "rgba(250, 204, 21, 0.2)", color: "#fde047" }}
          >
            🌾 {mandi.crop} ₹{mandi.price.toLocaleString("en-IN")}/{mandi.unit}
            <span style={{ color: mandi.change >= 0 ? "#4ade80" : "#f87171", marginLeft: "4px" }}>
              {mandi.change >= 0 ? "▲" : "▼"}{Math.abs(mandi.change)}
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
