'use client';

/**
 * HomeScreen — Unified multimodal input capture component.
 * Handles mic recording (MediaRecorder API) + image/video file upload + text input.
 * @param {{ feature: string, onSubmit: function }} props
 */

import { useState, useRef, useCallback } from "react";

const MAX_FILE_MB = 10;

export default function HomeScreen({ feature, onSubmit, isLoading }) {
  // const [recording, setRecording] = useState(false);  // VOICE INPUT — commented out
  // const [audioText, setAudioText]   = useState("");    // VOICE INPUT — commented out
  const [imageFile, setImageFile]   = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [dragging, setDragging]     = useState(false);
  const [textInput, setTextInput]   = useState("");
  const [error, setError]           = useState("");

  // const mediaRecorderRef = useRef(null);  // VOICE INPUT — commented out
  // const chunksRef        = useRef([]);     // VOICE INPUT — commented out
  const fileInputRef     = useRef(null);

  const featureConfig = {
    agronomy: {
      uploadLabel: "Upload Plant Photo",
      uploadHint: "Photo of diseased leaf or crop",
      uploadIcon: "🌿",
      placeholder: "Describe the problem (e.g. 'Yellow spots on my cotton, should I spray?')",
      micLabel: "Speak Your Problem",
    },
    livestock: {
      uploadLabel: "Upload Animal / Medicine Photo",
      uploadHint: "Photo of sick animal or medicine shelf",
      uploadIcon: "🐐",
      placeholder: "Describe symptoms (e.g. 'Goat is bloated and not eating since morning')",
      micLabel: "Describe Animal Problem",
    },
    claim: {
      uploadLabel: "Upload Damage Photo / Video",
      uploadHint: "Photo or video of flooded/damaged field",
      uploadIcon: "📸",
      placeholder: "Describe the damage (e.g. 'My cotton field was completely flooded yesterday')",
      micLabel: "Speak About Your Damage",
    },
  };
  const cfg = featureConfig[feature] ?? featureConfig.agronomy;

  // ── Audio Recording (COMMENTED OUT) ────────────────────────────
  // const startRecording = useCallback(async () => {
  //   setError("");
  //   try {
  //     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  //     const mr = new MediaRecorder(stream, { mimeType: "audio/webm" });
  //     chunksRef.current = [];
  //     mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
  //     mr.onstop = () => {
  //       stream.getTracks().forEach((t) => t.stop());
  //       // We can't do actual STT in browser without a Cloud API — simulate it
  //       // For demo: just note the recording was captured
  //       setAudioText("🎤 Voice input captured. Tap Analyze or describe in text below.");
  //     };
  //     mr.start();
  //     mediaRecorderRef.current = mr;
  //     setRecording(true);
  //   } catch (e) {
  //     setError("Microphone access denied. Please type your problem below.");
  //   }
  // }, []);

  // const stopRecording = useCallback(() => {
  //   mediaRecorderRef.current?.stop();
  //   setRecording(false);
  // }, []);

  // ── File Upload ────────────────────────────────────────────────
  const handleFile = useCallback((file) => {
    if (!file) return;
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`File too large. Max ${MAX_FILE_MB}MB.`);
      return;
    }
    setError("");
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  // ── Submit ─────────────────────────────────────────────────────
  const handleSubmit = useCallback(async () => {
    // const combinedText = [audioText, textInput].filter(Boolean).join(" ");  // VOICE INPUT — commented out
    const combinedText = textInput;  // text-only now (audioText removed)
    if (!combinedText && !imageFile) {
      setError("Please add a photo or describe the problem.");
      return;
    }
    setError("");

    let imageBase64 = null;
    let mimeType = null;

    if (imageFile) {
      const buffer = await imageFile.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = "";
      bytes.forEach((b) => (binary += String.fromCharCode(b)));
      imageBase64 = btoa(binary);
      mimeType = imageFile.type;
    }

    onSubmit({ audioText: combinedText, imageBase64, mimeType });
  }, [textInput, imageFile, onSubmit]);  // audioText removed from deps (VOICE INPUT commented out)

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      {/* ── Mic Button (COMMENTED OUT — VOICE INPUT) ── */}
      {/*
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", padding: "8px 0" }}>
        <div style={{ position: "relative", display: "inline-block" }}>
          <button
            id="mic-btn"
            className={`mic-button ${recording ? "recording" : ""}`}
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            onTouchStart={(e) => { e.preventDefault(); startRecording(); }}
            onTouchEnd={(e) => { e.preventDefault(); stopRecording(); }}
            aria-label="Hold to record voice input"
            disabled={isLoading}
          >
            <div className="mic-pulse" />
            <div className="mic-pulse mic-pulse-2" />
            <div className="mic-pulse mic-pulse-3" />
            <span style={{ fontSize: "44px", position: "relative", zIndex: 2 }}>
              {recording ? "STOP" : "MIC"}
            </span>
          </button>
        </div>
        <p style={{ fontSize: "15px", fontWeight: 600 }}>
          Hold to speak your problem
        </p>
        {audioText && (
          <div style={{ padding: "10px 16px", borderRadius: "12px" }}>
            <p style={{ fontSize: "13px" }}>{audioText}</p>
          </div>
        )}
      </div>
      */}

      {/* ── Camera / Upload ── */}
      <label
        htmlFor="file-upload"
        className={`upload-zone ${dragging ? "dragging" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        style={{ cursor: "pointer" }}
      >
        <input
          id="file-upload"
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          capture="environment"
          style={{ display: "none" }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
        {imagePreview ? (
          <div style={{ position: "relative", width: "100%" }}>
            {imageFile?.type?.startsWith("video") ? (
              <video
                src={imagePreview}
                style={{ width: "100%", maxHeight: "200px", objectFit: "cover", borderRadius: "12px" }}
                controls
              />
            ) : (
              <img
                src={imagePreview}
                alt="Uploaded"
                style={{ width: "100%", maxHeight: "200px", objectFit: "cover", borderRadius: "12px" }}
              />
            )}
            <div
              style={{
                position: "absolute",
                top: "8px",
                right: "8px",
                background: "rgba(0,0,0,0.6)",
                borderRadius: "8px",
                padding: "4px 10px",
                fontSize: "12px",
                color: "white",
                fontWeight: 600,
                cursor: "pointer",
              }}
              onClick={(e) => { e.preventDefault(); setImageFile(null); setImagePreview(null); }}
            >
              ✕ Remove
            </div>
          </div>
        ) : (
          <>
            <span style={{ fontSize: "40px" }}>{cfg.uploadIcon}</span>
            <p style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: "16px" }}>
              {cfg.uploadLabel}
            </p>
            <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>{cfg.uploadHint}</p>
            <div
              style={{
                padding: "8px 20px",
                background: "rgba(74,222,128,0.1)",
                border: "1px solid rgba(74,222,128,0.2)",
                borderRadius: "10px",
                color: "var(--green-400)",
                fontSize: "13px",
                fontWeight: 600,
              }}
            >
              📷 Camera · 📁 Gallery · Drag & Drop
            </div>
          </>
        )}
      </label>

      {/* ── Text Input (fallback) ── */}
      <div>
        <textarea
          id="text-input"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder={cfg.placeholder}
          rows={3}
          style={{
            width: "100%",
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "14px",
            padding: "14px 18px",
            color: "var(--text-primary)",
            fontSize: "15px",
            lineHeight: "1.5",
            resize: "none",
            outline: "none",
            fontFamily: "inherit",
            transition: "border-color 0.2s ease",
          }}
          onFocus={(e) => (e.target.style.borderColor = "rgba(74,222,128,0.4)")}
          onBlur={(e) => (e.target.style.borderColor = "rgba(74,222,128,0.12)")}
        />
      </div>

      {/* Error */}
      {error && (
        <p style={{ color: "#f87171", fontSize: "14px", textAlign: "center" }}>⚠️ {error}</p>
      )}

      {/* ── Submit ── */}
      <button
        id="analyze-btn"
        className="btn-primary"
        onClick={handleSubmit}
        disabled={isLoading /* || recording — VOICE INPUT commented out */}
        style={{
          opacity: isLoading ? 0.7 : 1,
          fontSize: "20px",
          padding: "22px",
          minHeight: "70px",
        }}
      >
        {isLoading ? (
          <>
            <span style={{ fontSize: "22px" }}>⏳</span> Analyzing...
          </>
        ) : (
          <>
            <span style={{ fontSize: "22px" }}>🔍</span> Analyze My Problem
          </>
        )}
      </button>
    </div>
  );
}
