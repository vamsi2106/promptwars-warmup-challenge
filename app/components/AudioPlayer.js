'use client';

/**
 * AudioPlayer — Web Speech API TTS component.
 * Reads out the audioText automatically when mounted.
 * @param {{ text: string, autoPlay?: boolean, lang?: string }} props
 */

import { useEffect, useRef, useState } from "react";

export default function AudioPlayer({ text, autoPlay = true, lang = "hi-IN" }) {
  const [playing, setPlaying] = useState(false);
  const [supported, setSupported] = useState(true);
  const utterRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setSupported(false);
      return;
    }
  }, []);

  const speak = () => {
    if (!window.speechSynthesis || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.88;
    utter.pitch = 1.0;
    utter.volume = 1.0;

    // Try to pick a Hindi/local voice, fall back to default
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) => v.lang === lang || v.lang.startsWith("hi") || v.lang.startsWith("te")
    );
    if (preferred) utter.voice = preferred;

    utter.onstart  = () => setPlaying(true);
    utter.onend    = () => setPlaying(false);
    utter.onerror  = () => setPlaying(false);

    utterRef.current = utter;
    window.speechSynthesis.speak(utter);
  };

  const stop = () => {
    window.speechSynthesis?.cancel();
    setPlaying(false);
  };

  // Auto-play when text changes
  useEffect(() => {
    if (!autoPlay || !text || !supported) return;
    // Small delay to let voices load
    const id = setTimeout(speak, 600);
    return () => { clearTimeout(id); window.speechSynthesis?.cancel(); };
  }, [text, autoPlay]);

  if (!supported || !text) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "14px 18px",
        background: "rgba(74, 222, 128, 0.06)",
        border: "1px solid rgba(74, 222, 128, 0.15)",
        borderRadius: "14px",
        marginBottom: "12px",
      }}
    >
      <button
        id="audio-play-btn"
        onClick={playing ? stop : speak}
        style={{
          width: "44px",
          height: "44px",
          borderRadius: "50%",
          background: playing
            ? "linear-gradient(135deg, #dc2626, #b91c1c)"
            : "linear-gradient(135deg, #22c55e, #16a34a)",
          border: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          fontSize: "18px",
          flexShrink: 0,
          transition: "all 0.2s ease",
          boxShadow: playing ? "0 0 15px rgba(239,68,68,0.4)" : "0 0 15px rgba(74,222,128,0.3)",
        }}
      >
        {playing ? "⏹" : "🔊"}
      </button>

      <div style={{ flex: 1 }}>
        <p
          style={{
            fontSize: "12px",
            color: "var(--green-400)",
            fontWeight: 700,
            marginBottom: "2px",
            letterSpacing: "0.5px",
          }}
        >
          {playing ? "▶ PLAYING AUDIO GUIDE..." : "AUDIO GUIDE READY"}
        </p>
        <p
          style={{
            fontSize: "13px",
            color: "var(--text-muted)",
            lineHeight: "1.4",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {text}
        </p>
      </div>

      {playing && (
        <div style={{ display: "flex", gap: "3px", alignItems: "flex-end" }}>
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                width: "3px",
                background: "var(--green-400)",
                borderRadius: "2px",
                animation: `audioBar${i} 0.8s ease-in-out infinite`,
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
          <style>{`
            @keyframes audioBar1 { 0%,100%{height:6px} 50%{height:20px} }
            @keyframes audioBar2 { 0%,100%{height:12px} 50%{height:8px} }
            @keyframes audioBar3 { 0%,100%{height:8px} 50%{height:22px} }
            @keyframes audioBar4 { 0%,100%{height:16px} 50%{height:6px} }
          `}</style>
        </div>
      )}
    </div>
  );
}
