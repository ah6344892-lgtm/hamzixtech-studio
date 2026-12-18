"use client";

// ─────────────────────────────────────────────────────────────
// HamzixTech Studio — master upgrade batch B widgets (30 tools)
// Audio/video analysis, developer utilities, text/list analysis.
// EVERYTHING runs 100% in the visitor's browser: Web Audio
// (decodeAudioData), canvas, the video element and Web Crypto.
// No uploads, no paid APIs, no keys, no new dependencies.
// Honest limits are stated in the UI where they apply (frame-rate
// estimation, PEM structural inspection, passive-voice heuristic).
// ─────────────────────────────────────────────────────────────

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* ───────────────────────── shared helpers ───────────────────────── */

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};
function fmt(n, digits = 2) {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", { maximumFractionDigits: digits });
}
const fmtBytes = (bytes) => {
  if (!Number.isFinite(bytes)) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};
// Precise clock: 1:23.4 / 0:07.25 — analysis tools need fractions.
function fmtClock(seconds, digits = 1) {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return `${m}:${s.toFixed(digits).padStart(digits + 3, "0")}`;
}
function fmtDuration(seconds) {
  if (!Number.isFinite(seconds)) return "—";
  if (seconds < 60) return `${seconds.toFixed(seconds < 10 ? 1 : 0)}s`;
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m < 60) return `${m}m ${s}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}
const toDb = (linear) => (linear > 0 ? 20 * Math.log10(linear) : -Infinity);
const fmtDb = (db) => (Number.isFinite(db) ? `${db.toFixed(1)} dB` : "-∞ dB");
const baseName = (name) => (name || "file").replace(/\.[^.]+$/, "") || "file";
const extOf = (name) => {
  const m = /\.([a-z0-9]+)$/i.exec(name || "");
  return m ? m[1].toLowerCase() : "";
};

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const downloadText = (text, filename, type = "text/plain;charset=utf-8") =>
  downloadBlob(new Blob([text], { type }), filename);

// Theme-aware canvas colours, read from the CSS variables globals.css
// defines for both light and dark themes (no hardcoded palette).
function themeColors() {
  const cs = getComputedStyle(document.documentElement);
  const get = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
  return {
    accent: get("--accent-solid", "#4f46e5"),
    accent2: get("--accent-solid-2", "#7c3aed"),
    text: get("--text", "#0f172a"),
    muted: get("--muted", "#4b5a75"),
    border: get("--border-strong", "#cbd5e1"),
    surface: get("--surface", "#ffffff"),
    error: get("--error", "#b91c1c"),
  };
}

function CopyButton({ text, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(String(text));
    } catch {
      const ta = document.createElement("textarea");
      ta.value = String(text);
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch { /* clipboard unavailable */ }
      ta.remove();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };
  return (
    <button type="button" className="btn secondary small" onClick={copy} disabled={!text}>
      {copied ? "✓ Copied!" : `⧉ ${label}`}
    </button>
  );
}

function Stat({ value, label }) {
  return (
    <div className="result-stat">
      <div className="value">{value}</div>
      <div className="label">{label}</div>
    </div>
  );
}
function ResultGrid({ rows }) {
  return (
    <div className="result-grid" aria-live="polite">
      {rows.map((r, i) => (
        <Stat key={`${r.label}-${i}`} value={r.value} label={r.label} />
      ))}
    </div>
  );
}

function Progress({ value, label }) {
  if (value === null || value === undefined) return null;
  const pct = Math.round(clamp(value, 0, 1) * 100);
  return (
    <div>
      <div className="progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label || "Progress"}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="hint">{label || "Working…"} {pct}%</p>
    </div>
  );
}

const LARGE_FILE_WARNING =
  "⚠️ Large files (over ~100 MB) or very long recordings use a lot of browser memory and may be slow or fail on phones. For best results, use a shorter clip or a computer.";

function FilePicker({ accept, label, onFiles, icon = "📁" }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  return (
    <div
      className={`drop-zone${dragging ? " dragging" : ""}`}
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inputRef.current?.click(); } }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const files = [...e.dataTransfer.files];
        if (files.length) onFiles(files);
      }}
    >
      <div style={{ fontSize: "2rem" }} aria-hidden="true">{icon}</div>
      <strong>{label}</strong>
      <div className="hint">Click to choose, or drag &amp; drop here. Your file never leaves your device.</div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const files = [...e.target.files];
          if (files.length) onFiles(files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/* ───────────────────────── audio plumbing ───────────────────────── */

const AUDIO_ACCEPT = "audio/*,video/mp4,video/webm,.mp3,.wav,.m4a,.ogg,.flac,.aac,.opus,.aiff";
const VIDEO_ACCEPT = "video/*,.mp4,.webm,.mov,.mkv,.avi,.m4v";

async function decodeAudioFile(file) {
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) throw new Error("Web Audio is not supported in this browser.");
  const ctx = new AudioCtx();
  try {
    // decodeAudioData detaches the buffer; hand it a copy.
    return await ctx.decodeAudioData(arrayBuffer.slice(0));
  } finally {
    ctx.close().catch(() => {});
  }
}

// Loads + decodes an audio file; keeps an object URL for playback.
function useAudioFile() {
  const [file, setFile] = useState(null);
  const [buffer, setBuffer] = useState(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const urlRef = useRef("");
  const setObjectUrl = (next) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = next;
    setUrl(next);
  };
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);
  const load = useCallback(async ([picked]) => {
    if (!picked) return;
    setFile(picked);
    setBuffer(null);
    setError("");
    setBusy(true);
    setObjectUrl(URL.createObjectURL(picked));
    try {
      setBuffer(await decodeAudioFile(picked));
    } catch {
      setError("Could not decode audio from this file. It may be corrupt, empty, or use a codec your browser does not support — try MP3, WAV, M4A, OGG or FLAC.");
    } finally {
      setBusy(false);
    }
  }, []);
  const reset = useCallback(() => {
    setFile(null);
    setBuffer(null);
    setError("");
    setBusy(false);
    setObjectUrl("");
  }, []);
  return { file, buffer, url, error, busy, load, reset, setError };
}

function AudioFileShell({ audio, pickLabel, children }) {
  const { file, buffer, error, busy } = audio;
  return (
    <>
      <FilePicker accept={AUDIO_ACCEPT} label={pickLabel} onFiles={audio.load} icon="🎵" />
      {file && (
        <p className="hint">
          📄 {file.name} · {fmtBytes(file.size)}
          {buffer && <> · ⏱️ {fmtDuration(buffer.duration)} · {buffer.numberOfChannels === 1 ? "Mono" : `${buffer.numberOfChannels} channels`} · {buffer.sampleRate.toLocaleString()} Hz</>}
          {busy && " · decoding…"}
        </p>
      )}
      {file && file.size > 100 * 1024 * 1024 && <div className="note-box">{LARGE_FILE_WARNING}</div>}
      {error && <div className="error-box" role="alert">{error}</div>}
      {children}
    </>
  );
}

// Per-channel + overall level statistics from a decoded AudioBuffer.
function audioStats(buffer) {
  const channels = [];
  let overallPeak = 0;
  let sumSqAll = 0;
  let countAll = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    let peak = 0;
    let sumSq = 0;
    let sum = 0;
    let clipped = 0;
    for (let i = 0; i < data.length; i++) {
      const v = data[i];
      const a = Math.abs(v);
      if (a > peak) peak = a;
      if (a >= 0.999) clipped++;
      sumSq += v * v;
      sum += v;
    }
    const rms = data.length ? Math.sqrt(sumSq / data.length) : 0;
    channels.push({
      peak, peakDb: toDb(peak), rms, rmsDb: toDb(rms),
      dc: data.length ? sum / data.length : 0,
      crestDb: rms > 0 ? toDb(peak / rms) : NaN,
      clipped, clippedPct: data.length ? (clipped / data.length) * 100 : 0,
    });
    if (peak > overallPeak) overallPeak = peak;
    sumSqAll += sumSq;
    countAll += data.length;
  }
  const overallRms = countAll ? Math.sqrt(sumSqAll / countAll) : 0;
  return {
    channels,
    peak: overallPeak, peakDb: toDb(overallPeak),
    rms: overallRms, rmsDb: toDb(overallRms),
  };
}

// 16-bit PCM WAV encoder (async, chunked, with progress).
async function encodeWav(channels, sampleRate, onProgress) {
  const numChannels = Math.min(channels.length, 2);
  const length = channels[0].length;
  const blockAlign = numChannels * 2;
  const buffer = new ArrayBuffer(44 + length * blockAlign);
  const view = new DataView(buffer);
  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeString(0, "RIFF");
  view.setUint32(4, 36 + length * blockAlign, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, length * blockAlign, true);
  let offset = 44;
  const chunk = 44100 * 2;
  for (let i = 0; i < length; i += chunk) {
    const end = Math.min(length, i + chunk);
    for (let j = i; j < end; j++) {
      for (let ch = 0; ch < numChannels; ch++) {
        const s = clamp(channels[ch][j], -1, 1);
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }
    }
    if (onProgress) onProgress(end / length);
    await new Promise((r) => setTimeout(r, 0));
  }
  return new Blob([buffer], { type: "audio/wav" });
}

/* ───────────────────────── video plumbing ───────────────────────── */

// Loads a video file and reads its metadata via a throwaway element.
function useVideoFile() {
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState("");
  const [meta, setMeta] = useState(null); // {width,height,duration}
  const [error, setError] = useState("");
  const urlRef = useRef("");
  const setObjectUrl = (next) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = next;
    setUrl(next);
  };
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);
  const load = useCallback(([picked]) => {
    if (!picked) return;
    setFile(picked);
    setMeta(null);
    setError("");
    const objectUrl = URL.createObjectURL(picked);
    setObjectUrl(objectUrl);
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.muted = true;
    probe.onloadedmetadata = () => {
      setMeta({
        width: probe.videoWidth || 0,
        height: probe.videoHeight || 0,
        duration: Number.isFinite(probe.duration) ? probe.duration : 0,
      });
    };
    probe.onerror = () => {
      setError("Your browser could not read this video. It may be corrupt or use a codec the browser does not support (for example HEVC in some browsers) — try an MP4 (H.264) or WebM file.");
    };
    probe.src = objectUrl;
  }, []);
  const reset = useCallback(() => {
    setFile(null);
    setMeta(null);
    setError("");
    setObjectUrl("");
  }, []);
  return { file, url, meta, error, load, reset, setError };
}

function VideoFileShell({ video, pickLabel, children }) {
  const { file, meta, error } = video;
  return (
    <>
      <FilePicker accept={VIDEO_ACCEPT} label={pickLabel} onFiles={video.load} icon="🎬" />
      {file && (
        <p className="hint">
          📄 {file.name} · {fmtBytes(file.size)}
          {meta && meta.width > 0 && <> · {meta.width}×{meta.height} · ⏱️ {fmtDuration(meta.duration)}</>}
          {file && !meta && !error && " · reading metadata…"}
        </p>
      )}
      {file && file.size > 100 * 1024 * 1024 && <div className="note-box">{LARGE_FILE_WARNING}</div>}
      {error && <div className="error-box" role="alert">{error}</div>}
      {children}
    </>
  );
}

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
function aspectInfo(width, height) {
  if (!width || !height) return null;
  const g = gcd(width, height) || 1;
  const decimal = width / height;
  const standards = [
    ["21:9 ultrawide", 21 / 9], ["2.39:1 cinema", 2.39], ["16:9 widescreen", 16 / 9],
    ["3:2 photo", 3 / 2], ["4:3 classic", 4 / 3], ["1:1 square", 1],
    ["3:4 portrait", 3 / 4], ["2:3 portrait", 2 / 3], ["9:16 vertical", 9 / 16],
  ];
  let closest = standards[0];
  for (const s of standards) {
    if (Math.abs(s[1] - decimal) < Math.abs(closest[1] - decimal)) closest = s;
  }
  return {
    reduced: `${width / g}:${height / g}`,
    decimal,
    closest: closest[0],
    closestDiffPct: (Math.abs(closest[1] - decimal) / decimal) * 100,
    orientation: width > height ? "Landscape" : width < height ? "Portrait / vertical" : "Square",
  };
}

// Seek a video element and resolve once the frame is presented.
function seekVideo(video, time) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { cleanup(); reject(new Error("seek timeout")); }, 8000);
    const cleanup = () => {
      clearTimeout(timeout);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onError);
    };
    const onSeeked = () => { cleanup(); resolve(); };
    const onError = () => { cleanup(); reject(new Error("seek failed")); };
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("error", onError);
    video.currentTime = time;
  });
}

function captureFrame(video, type = "image/png", quality = 0.92) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    if (!canvas.width || !canvas.height) { reject(new Error("no frame")); return; }
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("capture failed"))), type, quality);
  });
}

/* ───────────────────────── text plumbing ───────────────────────── */

const STOP_WORDS = new Set((
  "the a an and or but if then else of at by for with about into through after over between out against during without before under around among " +
  "is are was were be been being have has had do does did will would shall should can could may might must " +
  "i you he she it we they me him her us them my your his its our their mine yours ours theirs this that these those " +
  "in on to from as so than too very just not no yes"
).split(" "));

// Unicode-aware word tokens (letters/numbers, internal apostrophes kept).
function wordsOf(text) {
  return (text || "").toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || [];
}
function sentencesOf(text) {
  const cleaned = (text || "").replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const parts = cleaned.match(/[^.!?…。！？]+[.!?…。！？]+["'”’)]*|[^.!?…。！？]+$/g) || [];
  return parts.map((s) => s.trim()).filter(Boolean);
}
const linesOf = (text) => (text || "").split(/\r?\n/);
const nonEmptyLines = (text) => linesOf(text).map((l) => l.trim()).filter(Boolean);

function wordFreq(text, { ignoreStop = false, minLen = 1 } = {}) {
  const counts = new Map();
  for (const w of wordsOf(text)) {
    if (w.length < minLen) continue;
    if (ignoreStop && STOP_WORDS.has(w)) continue;
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
}

function TextArea({ id, label, value, onChange, placeholder, rows }) {
  return (
    <div>
      <label className="field-label" htmlFor={id}>{label}</label>
      <textarea
        id={id}
        value={value}
        placeholder={placeholder}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="char-count">{value.length.toLocaleString()} characters</div>
    </div>
  );
}

function ResetButton({ onClick, label = "Reset" }) {
  return (
    <button type="button" className="btn secondary" onClick={onClick}>↺ {label}</button>
  );
}

const bytesToHex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
const bytesToBase64 = (bytes) => {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
};
async function digestHex(algorithm, data) {
  const hash = await crypto.subtle.digest(algorithm, data);
  return bytesToHex(new Uint8Array(hash));
}

/* ───────────────── 1. Audio Waveform Viewer ───────────────── */

function computePeaks(buffer, buckets) {
  const lanes = [];
  for (let ch = 0; ch < Math.min(buffer.numberOfChannels, 2); ch++) {
    const data = buffer.getChannelData(ch);
    const per = Math.max(1, Math.floor(data.length / buckets));
    const peaks = new Float32Array(buckets * 2);
    for (let i = 0; i < buckets; i++) {
      let min = 1;
      let max = -1;
      const start = i * per;
      const end = Math.min(data.length, start + per);
      for (let j = start; j < end; j++) {
        const v = data[j];
        if (v < min) min = v;
        if (v > max) max = v;
      }
      peaks[i * 2] = end > start ? min : 0;
      peaks[i * 2 + 1] = end > start ? max : 0;
    }
    lanes.push(peaks);
  }
  return lanes;
}

function drawWaveform(canvas, lanes, style, playheadFrac) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const c = themeColors();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = c.surface;
  ctx.fillRect(0, 0, W, H);
  const laneH = H / lanes.length;
  lanes.forEach((peaks, lane) => {
    const midY = lane * laneH + laneH / 2;
    const amp = laneH / 2 - 14;
    // centre line
    ctx.strokeStyle = c.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(W, midY);
    ctx.stroke();
    const buckets = peaks.length / 2;
    const step = W / buckets;
    const grad = ctx.createLinearGradient(0, lane * laneH, 0, (lane + 1) * laneH);
    grad.addColorStop(0, c.accent2);
    grad.addColorStop(0.5, c.accent);
    grad.addColorStop(1, c.accent2);
    ctx.fillStyle = grad;
    ctx.strokeStyle = c.accent;
    if (style === "line") {
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < buckets; i++) {
        const x = i * step;
        const yTop = midY - peaks[i * 2 + 1] * amp;
        if (i === 0) ctx.moveTo(x, yTop); else ctx.lineTo(x, yTop);
      }
      for (let i = buckets - 1; i >= 0; i--) {
        ctx.lineTo(i * step, midY - peaks[i * 2] * amp);
      }
      ctx.closePath();
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      const barW = Math.max(1, step * 0.72);
      for (let i = 0; i < buckets; i++) {
        const x = i * step;
        let top;
        let bottom;
        if (style === "mirror") {
          const m = Math.max(Math.abs(peaks[i * 2]), Math.abs(peaks[i * 2 + 1]));
          top = midY - m * amp;
          bottom = midY + m * amp;
        } else {
          top = midY - peaks[i * 2 + 1] * amp;
          bottom = midY - peaks[i * 2] * amp;
        }
        ctx.fillRect(x, top, barW, Math.max(1.5, bottom - top));
      }
    }
    if (lanes.length > 1) {
      ctx.fillStyle = c.muted;
      ctx.font = "600 22px system-ui, sans-serif";
      ctx.fillText(lane === 0 ? "L" : "R", 12, lane * laneH + 30);
    }
  });
  if (playheadFrac !== null && playheadFrac >= 0 && playheadFrac <= 1) {
    ctx.strokeStyle = c.error;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(playheadFrac * W, 0);
    ctx.lineTo(playheadFrac * W, H);
    ctx.stroke();
  }
}

function AudioWaveformViewer() {
  const audio = useAudioFile();
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const [style, setStyle] = useState("bars");
  const [playhead, setPlayhead] = useState(null);
  const peaks = useMemo(
    () => (audio.buffer ? computePeaks(audio.buffer, 900) : null),
    [audio.buffer]
  );
  const stats = useMemo(() => (audio.buffer ? audioStats(audio.buffer) : null), [audio.buffer]);

  useEffect(() => {
    if (canvasRef.current && peaks) drawWaveform(canvasRef.current, peaks, style, playhead);
  }, [peaks, style, playhead]);

  const downloadPng = () => {
    if (!peaks) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = peaks.length > 1 ? 720 : 480;
    drawWaveform(canvas, peaks, style, null);
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `${baseName(audio.file?.name)}-waveform.png`);
    }, "image/png");
  };

  const report = stats
    ? `File: ${audio.file?.name}\nDuration: ${fmtDuration(audio.buffer.duration)}\nChannels: ${audio.buffer.numberOfChannels}\nSample rate: ${audio.buffer.sampleRate} Hz\nPeak: ${fmtDb(stats.peakDb)}FS\nRMS: ${fmtDb(stats.rmsDb)}FS`
    : "";

  return (
    <div className="widget">
      <AudioFileShell audio={audio} pickLabel="Choose an audio file to view its waveform">
        {audio.buffer && (
          <>
            <canvas
              ref={canvasRef}
              width={1800}
              height={peaks && peaks.length > 1 ? 720 : 480}
              role="img"
              aria-label="Audio waveform graph"
              style={{ width: "100%", height: "auto", borderRadius: 14, border: "1px solid var(--border)", display: "block" }}
            />
            <audio
              ref={audioRef}
              controls
              src={audio.url}
              style={{ width: "100%" }}
              onTimeUpdate={(e) => {
                const el = e.currentTarget;
                setPlayhead(el.duration ? el.currentTime / el.duration : null);
              }}
              onEnded={() => setPlayhead(null)}
            />
            <div className="row">
              <div className="grow">
                <label className="field-label" htmlFor="mb-wave-style">Waveform style</label>
                <select id="mb-wave-style" value={style} onChange={(e) => setStyle(e.target.value)}>
                  <option value="bars">Bars (min/max per slice)</option>
                  <option value="mirror">Mirrored bars</option>
                  <option value="line">Filled line</option>
                </select>
              </div>
            </div>
            {stats && (
              <ResultGrid rows={[
                { value: fmtDuration(audio.buffer.duration), label: "Duration" },
                { value: fmtDb(stats.peakDb), label: "Peak level" },
                { value: fmtDb(stats.rmsDb), label: "RMS loudness" },
                { value: audio.buffer.numberOfChannels === 1 ? "Mono" : "Stereo", label: "Channels" },
              ]} />
            )}
            <div className="btn-row">
              <button type="button" className="btn" onClick={downloadPng}>⬇️ Download waveform PNG</button>
              <CopyButton text={report} label="Copy stats" />
              <ResetButton onClick={() => { audio.reset(); setPlayhead(null); }} />
            </div>
          </>
        )}
      </AudioFileShell>
    </div>
  );
}

/* ───────────────── 2. Audio Volume Normalizer ───────────────── */

function AudioVolumeNormalizer() {
  const audio = useAudioFile();
  const [mode, setMode] = useState("peak");
  const [target, setTarget] = useState(-1);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const resultUrlRef = useRef("");
  useEffect(() => () => { if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current); }, []);
  useEffect(() => { setResult(null); }, [audio.buffer, mode, target]);

  const stats = useMemo(() => (audio.buffer ? audioStats(audio.buffer) : null), [audio.buffer]);

  // Gain in dB, capped so the peak can never exceed -0.3 dBFS.
  const plan = useMemo(() => {
    if (!stats) return null;
    let gainDb;
    if (mode === "peak") {
      gainDb = target - stats.peakDb;
    } else {
      gainDb = target - stats.rmsDb;
      const maxGain = -0.3 - stats.peakDb;
      if (gainDb > maxGain) gainDb = maxGain;
    }
    if (!Number.isFinite(gainDb)) gainDb = 0;
    return {
      gainDb,
      gainLinear: Math.pow(10, gainDb / 20),
      afterPeakDb: stats.peakDb + gainDb,
      afterRmsDb: stats.rmsDb + gainDb,
      capped: mode === "rms" && target - stats.rmsDb > -0.3 - stats.peakDb,
    };
  }, [stats, mode, target]);

  const generate = async () => {
    if (!audio.buffer || !plan) return;
    setBusy(true);
    setProgress(0);
    try {
      const channels = [];
      for (let ch = 0; ch < Math.min(audio.buffer.numberOfChannels, 2); ch++) {
        const src = audio.buffer.getChannelData(ch);
        const out = new Float32Array(src.length);
        for (let i = 0; i < src.length; i++) out[i] = clamp(src[i] * plan.gainLinear, -1, 1);
        channels.push(out);
      }
      const blob = await encodeWav(channels, audio.buffer.sampleRate, setProgress);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      setResult({ blob, url, filename: `${baseName(audio.file?.name)}-normalized.wav` });
    } catch {
      audio.setError("Normalization failed — the file may be too large for your device's memory. Try a shorter clip.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div className="widget">
      <AudioFileShell audio={audio} pickLabel="Choose an audio file to normalize">
        {audio.buffer && stats && plan && (
          <>
            <div className="row">
              <div className="grow">
                <label className="field-label" htmlFor="mb-norm-mode">Normalization mode</label>
                <select id="mb-norm-mode" value={mode} onChange={(e) => { setMode(e.target.value); setTarget(e.target.value === "peak" ? -1 : -16); }}>
                  <option value="peak">Peak normalization (safest)</option>
                  <option value="rms">RMS loudness matching</option>
                </select>
              </div>
              <div className="grow">
                <label className="field-label" htmlFor="mb-norm-target">Target level</label>
                <select id="mb-norm-target" value={target} onChange={(e) => setTarget(Number(e.target.value))}>
                  {mode === "peak" ? (
                    <>
                      <option value={-1}>-1 dBFS peak (recommended)</option>
                      <option value={-3}>-3 dBFS peak</option>
                      <option value={-6}>-6 dBFS peak (extra headroom)</option>
                      <option value={-0.3}>-0.3 dBFS peak (maximum)</option>
                    </>
                  ) : (
                    <>
                      <option value={-14}>-14 dB RMS (loud, streaming-style)</option>
                      <option value={-16}>-16 dB RMS (podcast speech)</option>
                      <option value={-20}>-20 dB RMS (gentle)</option>
                      <option value={-23}>-23 dB RMS (broadcast-style)</option>
                    </>
                  )}
                </select>
              </div>
            </div>
            <ResultGrid rows={[
              { value: fmtDb(stats.peakDb), label: "Peak before" },
              { value: fmtDb(plan.afterPeakDb), label: "Peak after" },
              { value: fmtDb(stats.rmsDb), label: "RMS before" },
              { value: fmtDb(plan.afterRmsDb), label: "RMS after" },
              { value: `${plan.gainDb >= 0 ? "+" : ""}${plan.gainDb.toFixed(1)} dB`, label: "Gain applied" },
            ]} />
            {plan.capped && (
              <div className="note-box">
                ℹ️ Gain was capped so peaks stay below -0.3 dBFS and cannot clip — the RMS target could not be fully reached because this recording has very loud peaks relative to its average level.
              </div>
            )}
            {stats.peak === 0 && <div className="error-box" role="alert">This file appears to be completely silent, so there is nothing to normalize.</div>}
            <Progress value={progress} label="Writing WAV…" />
            <div className="btn-row">
              <button type="button" className="btn" disabled={busy || stats.peak === 0} onClick={generate}>
                {busy ? "Normalizing…" : "🔊 Normalize audio"}
              </button>
              {result && (
                <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>
                  ⬇️ Download {result.filename} ({fmtBytes(result.blob.size)})
                </button>
              )}
              <ResetButton onClick={() => { audio.reset(); setResult(null); }} />
            </div>
            {result && (
              <>
                <div className="success-box">✅ Normalized WAV ready — preview it below, then download. Created 100% in your browser; nothing was uploaded.</div>
                <audio controls src={result.url} style={{ width: "100%" }} />
              </>
            )}
          </>
        )}
      </AudioFileShell>
    </div>
  );
}

/* ───────────────── 3. Audio Silence Detector ───────────────── */

function detectSilence(buffer, thresholdDb, minSeconds) {
  const threshold = Math.pow(10, thresholdDb / 20);
  const windowSize = Math.max(1, Math.round(buffer.sampleRate * 0.01)); // 10 ms
  const channels = [];
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) channels.push(buffer.getChannelData(ch));
  const totalWindows = Math.ceil(buffer.length / windowSize);
  const silent = new Uint8Array(totalWindows);
  for (let w = 0; w < totalWindows; w++) {
    const start = w * windowSize;
    const end = Math.min(buffer.length, start + windowSize);
    let peak = 0;
    for (const data of channels) {
      for (let i = start; i < end; i++) {
        const a = Math.abs(data[i]);
        if (a > peak) peak = a;
        if (peak >= threshold) break;
      }
      if (peak >= threshold) break;
    }
    silent[w] = peak < threshold ? 1 : 0;
  }
  const segments = [];
  let runStart = -1;
  for (let w = 0; w <= totalWindows; w++) {
    if (w < totalWindows && silent[w] && runStart === -1) runStart = w;
    if ((w === totalWindows || !silent[w]) && runStart !== -1) {
      const startSec = (runStart * windowSize) / buffer.sampleRate;
      const endSec = Math.min(buffer.duration, (w * windowSize) / buffer.sampleRate);
      if (endSec - startSec >= minSeconds) {
        segments.push({ start: startSec, end: endSec, duration: endSec - startSec });
      }
      runStart = -1;
    }
  }
  return segments;
}

function AudioSilenceDetector() {
  const audio = useAudioFile();
  const audioRef = useRef(null);
  const [threshold, setThreshold] = useState(-45);
  const [minGap, setMinGap] = useState("0.5");
  const minSeconds = clamp(num(minGap) || 0.5, 0.05, 30);
  const segments = useMemo(
    () => (audio.buffer ? detectSilence(audio.buffer, threshold, minSeconds) : null),
    [audio.buffer, threshold, minSeconds]
  );
  const totalSilence = segments ? segments.reduce((a, s) => a + s.duration, 0) : 0;
  const report = segments
    ? [
        `Silence report for ${audio.file?.name} (threshold ${threshold} dB, min gap ${minSeconds}s)`,
        ...segments.map((s, i) => `${i + 1}. ${fmtClock(s.start, 2)} → ${fmtClock(s.end, 2)} (${s.duration.toFixed(2)}s)`),
        `Total silence: ${totalSilence.toFixed(2)}s of ${audio.buffer.duration.toFixed(2)}s (${((totalSilence / audio.buffer.duration) * 100).toFixed(1)}%)`,
      ].join("\n")
    : "";

  return (
    <div className="widget">
      <AudioFileShell audio={audio} pickLabel="Choose an audio file to scan for silence">
        {audio.buffer && segments && (
          <>
            <div className="row">
              <div className="grow">
                <label className="field-label" htmlFor="mb-sil-threshold">Silence threshold: {threshold} dB</label>
                <input id="mb-sil-threshold" type="range" min={-60} max={-20} step={1} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
                <p className="hint">Quieter than this counts as silence. Raise it if room noise hides gaps; lower it if soft speech is flagged.</p>
              </div>
              <div className="grow">
                <label className="field-label" htmlFor="mb-sil-min">Minimum gap (seconds)</label>
                <input id="mb-sil-min" type="number" inputMode="decimal" min="0.05" max="30" step="0.1" value={minGap} onChange={(e) => setMinGap(e.target.value)} />
              </div>
            </div>
            <ResultGrid rows={[
              { value: String(segments.length), label: "Silent segments" },
              { value: fmtDuration(totalSilence), label: "Total silence" },
              { value: `${((totalSilence / audio.buffer.duration) * 100).toFixed(1)}%`, label: "Of the file" },
              { value: segments.length ? fmtDuration(Math.max(...segments.map((s) => s.duration))) : "—", label: "Longest gap" },
            ]} />
            <audio ref={audioRef} controls src={audio.url} style={{ width: "100%" }} />
            {segments.length === 0 ? (
              <div className="success-box">✅ No silence of {minSeconds}s or longer below {threshold} dB — this recording is consistently loud.</div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>#</th><th>Start</th><th>End</th><th>Duration</th><th>Where</th><th>Listen</th></tr></thead>
                  <tbody>
                    {segments.slice(0, 200).map((s, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td>
                        <td>{fmtClock(s.start, 2)}</td>
                        <td>{fmtClock(s.end, 2)}</td>
                        <td>{s.duration.toFixed(2)}s</td>
                        <td>{s.start < 0.05 ? "Leading" : s.end > audio.buffer.duration - 0.05 ? "Trailing" : "Middle"}</td>
                        <td>
                          <button type="button" className="btn secondary small" onClick={() => {
                            const el = audioRef.current;
                            if (el) { el.currentTime = Math.max(0, s.start - 0.5); el.play().catch(() => {}); }
                          }}>▶ Play</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {segments.length > 200 && <p className="hint">Showing the first 200 segments — the copy/download report includes all {segments.length}.</p>}
            <div className="btn-row">
              <CopyButton text={report} label="Copy report" />
              <button type="button" className="btn secondary" disabled={!segments.length} onClick={() => {
                const csv = "start_seconds,end_seconds,duration_seconds\n" + segments.map((s) => `${s.start.toFixed(3)},${s.end.toFixed(3)},${s.duration.toFixed(3)}`).join("\n");
                downloadText(csv, `${baseName(audio.file?.name)}-silence.csv`, "text/csv;charset=utf-8");
              }}>⬇️ Download CSV</button>
              <ResetButton onClick={audio.reset} />
            </div>
          </>
        )}
      </AudioFileShell>
    </div>
  );
}

/* ───────────────── 4. Audio Channel Analyzer ───────────────── */

function AudioChannelAnalyzer() {
  const audio = useAudioFile();
  const analysis = useMemo(() => {
    if (!audio.buffer) return null;
    const stats = audioStats(audio.buffer);
    let correlation = null;
    let balanceDb = null;
    if (audio.buffer.numberOfChannels >= 2) {
      const left = audio.buffer.getChannelData(0);
      const right = audio.buffer.getChannelData(1);
      let sumLR = 0;
      let sumLL = 0;
      let sumRR = 0;
      const step = Math.max(1, Math.floor(left.length / 2000000));
      for (let i = 0; i < left.length; i += step) {
        sumLR += left[i] * right[i];
        sumLL += left[i] * left[i];
        sumRR += right[i] * right[i];
      }
      correlation = sumLL > 0 && sumRR > 0 ? sumLR / Math.sqrt(sumLL * sumRR) : null;
      balanceDb = stats.channels[0].rmsDb - stats.channels[1].rmsDb;
    }
    return { stats, correlation, balanceDb };
  }, [audio.buffer]);

  const channelNames = ["Left", "Right", "Centre", "LFE", "Surround L", "Surround R"];
  const verdict = (() => {
    if (!analysis) return "";
    if (audio.buffer.numberOfChannels === 1) return "Mono file — no balance or phase issues possible. It will play identically on every speaker.";
    const { correlation, balanceDb } = analysis;
    const parts = [];
    if (correlation !== null) {
      if (correlation < 0) parts.push("⚠️ Negative correlation: channels are partly out of phase and may cancel on mono speakers. Check for inverted polarity or extreme stereo widening.");
      else if (correlation < 0.3) parts.push("Very wide stereo image (low correlation). Check mono playback on a phone speaker before publishing.");
      else if (correlation > 0.95) parts.push("Nearly mono content in a stereo file — fully mono-safe.");
      else parts.push("Healthy stereo correlation — mono playback should hold up well.");
    }
    if (balanceDb !== null && Number.isFinite(balanceDb)) {
      if (Math.abs(balanceDb) >= 3) parts.push(`⚠️ One side is ${Math.abs(balanceDb).toFixed(1)} dB louder — clearly audible imbalance.`);
      else if (Math.abs(balanceDb) >= 1) parts.push(`Slight imbalance of ${Math.abs(balanceDb).toFixed(1)} dB toward the ${balanceDb > 0 ? "left" : "right"}.`);
      else parts.push("Left/right balance is even.");
    }
    return parts.join(" ");
  })();

  const report = analysis
    ? [
        `Channel analysis: ${audio.file?.name}`,
        ...analysis.stats.channels.map((c, i) =>
          `${channelNames[i] || `Channel ${i + 1}`}: peak ${fmtDb(c.peakDb)}FS, RMS ${fmtDb(c.rmsDb)}FS, crest ${fmt(c.crestDb, 1)} dB, DC offset ${c.dc.toFixed(5)}, clipped samples ${c.clipped}`
        ),
        analysis.correlation !== null ? `Correlation: ${analysis.correlation.toFixed(3)}` : "",
        analysis.balanceDb !== null ? `Balance (L−R): ${analysis.balanceDb.toFixed(2)} dB` : "",
        verdict,
      ].filter(Boolean).join("\n")
    : "";

  return (
    <div className="widget">
      <AudioFileShell audio={audio} pickLabel="Choose an audio file to analyze its channels">
        {audio.buffer && analysis && (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Channel</th><th>Peak</th><th>RMS</th><th>Crest</th><th>DC offset</th><th>Clipped</th></tr></thead>
                <tbody>
                  {analysis.stats.channels.map((c, i) => (
                    <tr key={i}>
                      <td>{channelNames[i] || `Channel ${i + 1}`}</td>
                      <td>{fmtDb(c.peakDb)}FS</td>
                      <td>{fmtDb(c.rmsDb)}FS</td>
                      <td>{fmt(c.crestDb, 1)} dB</td>
                      <td>{c.dc.toFixed(5)}</td>
                      <td>{c.clipped.toLocaleString()} ({c.clippedPct.toFixed(3)}%)</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ResultGrid rows={[
              { value: analysis.correlation !== null ? analysis.correlation.toFixed(2) : "—", label: "Correlation" },
              { value: analysis.balanceDb !== null && Number.isFinite(analysis.balanceDb) ? `${analysis.balanceDb >= 0 ? "+" : ""}${analysis.balanceDb.toFixed(1)} dB` : "—", label: "Balance L−R" },
              { value: fmtDb(analysis.stats.peakDb), label: "Overall peak" },
              { value: String(audio.buffer.numberOfChannels), label: "Channels" },
            ]} />
            <div className="note-box">{verdict}</div>
            <audio controls src={audio.url} style={{ width: "100%" }} />
            <div className="btn-row">
              <CopyButton text={report} label="Copy report" />
              <ResetButton onClick={audio.reset} />
            </div>
          </>
        )}
      </AudioFileShell>
    </div>
  );
}

/* ───────────────── 5. Audio Frequency Analyzer ───────────────── */

// Iterative radix-2 FFT (in place on Float64Arrays).
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cwr = 1;
      let cwi = 0;
      for (let j = 0; j < len / 2; j++) {
        const ur = re[i + j];
        const ui = im[i + j];
        const vr = re[i + j + len / 2] * cwr - im[i + j + len / 2] * cwi;
        const vi = re[i + j + len / 2] * cwi + im[i + j + len / 2] * cwr;
        re[i + j] = ur + vr;
        im[i + j] = ui + vi;
        re[i + j + len / 2] = ur - vr;
        im[i + j + len / 2] = ui - vi;
        const nextWr = cwr * wr - cwi * wi;
        cwi = cwr * wi + cwi * wr;
        cwr = nextWr;
      }
    }
  }
}

const FREQ_BANDS = [
  ["Sub-bass", 20, 60], ["Bass", 60, 250], ["Low-mid", 250, 500],
  ["Midrange", 500, 2000], ["Upper-mid", 2000, 4000],
  ["Presence", 4000, 6000], ["Brilliance", 6000, 20000],
];

function analyzeSpectrum(buffer) {
  const size = 16384;
  const framesWanted = 40;
  const mono = new Float32Array(buffer.length);
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) mono[i] += data[i] / buffer.numberOfChannels;
  }
  const magnitude = new Float64Array(size / 2);
  let framesUsed = 0;
  const maxStart = Math.max(0, mono.length - size);
  for (let f = 0; f < framesWanted; f++) {
    const start = framesWanted === 1 || maxStart === 0 ? 0 : Math.floor((maxStart * f) / (framesWanted - 1));
    const re = new Float64Array(size);
    const im = new Float64Array(size);
    for (let i = 0; i < size; i++) {
      const sample = start + i < mono.length ? mono[start + i] : 0;
      const hann = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (size - 1)));
      re[i] = sample * hann;
    }
    fft(re, im);
    for (let i = 0; i < size / 2; i++) {
      magnitude[i] += Math.sqrt(re[i] * re[i] + im[i] * im[i]);
    }
    framesUsed++;
    if (maxStart === 0) break;
  }
  for (let i = 0; i < magnitude.length; i++) magnitude[i] /= framesUsed;
  const binHz = buffer.sampleRate / size;
  let totalPower = 0;
  let weightedFreq = 0;
  let peakBin = 1;
  for (let i = 1; i < magnitude.length; i++) {
    const power = magnitude[i] * magnitude[i];
    totalPower += power;
    weightedFreq += power * i * binHz;
    if (magnitude[i] > magnitude[peakBin]) peakBin = i;
  }
  const bands = FREQ_BANDS.map(([name, lo, hi]) => {
    let power = 0;
    const from = Math.max(1, Math.floor(lo / binHz));
    const to = Math.min(magnitude.length - 1, Math.ceil(hi / binHz));
    for (let i = from; i <= to; i++) power += magnitude[i] * magnitude[i];
    return { name, lo, hi, pct: totalPower > 0 ? (power / totalPower) * 100 : 0 };
  });
  return {
    magnitude, binHz, bands,
    dominantHz: peakBin * binHz,
    centroidHz: totalPower > 0 ? weightedFreq / totalPower : 0,
    sampleRate: buffer.sampleRate,
  };
}

function drawSpectrum(canvas, spectrum) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const c = themeColors();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = c.surface;
  ctx.fillRect(0, 0, W, H);
  const padL = 70;
  const padR = 24;
  const padT = 30;
  const padB = 64;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const fMin = 20;
  const fMax = Math.min(20000, spectrum.sampleRate / 2);
  const xFor = (f) => padL + (Math.log10(f / fMin) / Math.log10(fMax / fMin)) * plotW;
  // dB scale relative to the strongest bin
  let maxMag = 0;
  for (let i = 1; i < spectrum.magnitude.length; i++) {
    if (spectrum.magnitude[i] > maxMag) maxMag = spectrum.magnitude[i];
  }
  const yFor = (mag) => {
    const db = mag > 0 && maxMag > 0 ? 20 * Math.log10(mag / maxMag) : -90;
    return padT + (clamp(-db, 0, 90) / 90) * plotH;
  };
  ctx.font = "600 21px system-ui, sans-serif";
  ctx.fillStyle = c.muted;
  ctx.strokeStyle = c.border;
  ctx.lineWidth = 1;
  for (const dbMark of [0, -20, -40, -60, -80]) {
    const y = padT + (-dbMark / 90) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();
    ctx.fillText(`${dbMark}`, 12, y + 7);
  }
  for (const f of [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]) {
    if (f > fMax) continue;
    const x = xFor(f);
    ctx.beginPath();
    ctx.moveTo(x, padT);
    ctx.lineTo(x, padT + plotH);
    ctx.stroke();
    ctx.fillText(f >= 1000 ? `${f / 1000}k` : `${f}`, x - 14, padT + plotH + 34);
  }
  ctx.fillText("Hz", padL + plotW - 34, padT + plotH + 34);
  ctx.fillText("dB", 12, padT - 8);
  // spectrum path (max magnitude per pixel column)
  const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
  grad.addColorStop(0, c.accent2);
  grad.addColorStop(1, c.accent);
  ctx.beginPath();
  ctx.moveTo(padL, padT + plotH);
  for (let px = 0; px <= plotW; px++) {
    const f = fMin * Math.pow(fMax / fMin, px / plotW);
    const bin = clamp(Math.round(f / spectrum.binHz), 1, spectrum.magnitude.length - 1);
    let mag = 0;
    for (let b = Math.max(1, bin - 2); b <= Math.min(spectrum.magnitude.length - 1, bin + 2); b++) {
      if (spectrum.magnitude[b] > mag) mag = spectrum.magnitude[b];
    }
    ctx.lineTo(padL + px, yFor(mag));
  }
  ctx.lineTo(padL + plotW, padT + plotH);
  ctx.closePath();
  ctx.globalAlpha = 0.82;
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function AudioFrequencyAnalyzer() {
  const audio = useAudioFile();
  const canvasRef = useRef(null);
  const [spectrum, setSpectrum] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSpectrum(null);
    if (!audio.buffer) return;
    setBusy(true);
    const timer = setTimeout(() => {
      try {
        setSpectrum(analyzeSpectrum(audio.buffer));
      } catch {
        audio.setError("Frequency analysis failed — the file may be too large for your device's memory.");
      } finally {
        setBusy(false);
      }
    }, 30);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audio.buffer]);

  useEffect(() => {
    if (canvasRef.current && spectrum) drawSpectrum(canvasRef.current, spectrum);
  }, [spectrum]);

  const downloadPng = () => {
    if (!spectrum) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = 900;
    drawSpectrum(canvas, spectrum);
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `${baseName(audio.file?.name)}-spectrum.png`);
    }, "image/png");
  };

  const report = spectrum
    ? [
        `Frequency analysis: ${audio.file?.name}`,
        `Dominant frequency: ${fmt(spectrum.dominantHz, 0)} Hz`,
        `Spectral centroid: ${fmt(spectrum.centroidHz, 0)} Hz`,
        ...spectrum.bands.map((b) => `${b.name} (${b.lo}–${b.hi} Hz): ${b.pct.toFixed(1)}%`),
      ].join("\n")
    : "";

  return (
    <div className="widget">
      <AudioFileShell audio={audio} pickLabel="Choose an audio file to analyze its frequencies">
        {busy && <p className="hint" aria-live="polite">Running FFT across the file…</p>}
        {spectrum && (
          <>
            <canvas
              ref={canvasRef}
              width={1800}
              height={900}
              role="img"
              aria-label="Frequency spectrum graph, logarithmic frequency axis"
              style={{ width: "100%", height: "auto", borderRadius: 14, border: "1px solid var(--border)", display: "block" }}
            />
            <ResultGrid rows={[
              { value: `${fmt(spectrum.dominantHz, 0)} Hz`, label: "Dominant frequency" },
              { value: `${fmt(spectrum.centroidHz, 0)} Hz`, label: "Spectral centroid" },
              { value: `${fmt(audio.buffer.sampleRate / 2 / 1000, 1)} kHz`, label: "Nyquist limit" },
            ]} />
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Band</th><th>Range</th><th>Energy</th><th aria-label="Energy bar" /></tr></thead>
                <tbody>
                  {spectrum.bands.map((b) => (
                    <tr key={b.name}>
                      <td>{b.name}</td>
                      <td>{b.lo}–{b.hi.toLocaleString()} Hz</td>
                      <td>{b.pct.toFixed(1)}%</td>
                      <td style={{ minWidth: 120 }}>
                        <div className="strength-track" aria-hidden="true">
                          <div className="strength-fill" style={{ width: `${clamp(b.pct, 0, 100)}%`, background: "var(--accent-solid)" }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <audio controls src={audio.url} style={{ width: "100%" }} />
            <div className="btn-row">
              <button type="button" className="btn" onClick={downloadPng}>⬇️ Download spectrum PNG</button>
              <CopyButton text={report} label="Copy report" />
              <ResetButton onClick={audio.reset} />
            </div>
          </>
        )}
      </AudioFileShell>
    </div>
  );
}

/* ───────────────── 6. Audio Format Information Viewer ───────────────── */

function sniffAudioHeader(bytes) {
  const ascii = (from, len) => String.fromCharCode(...bytes.subarray(from, from + len));
  const info = { container: "Unknown", details: [] };
  if (bytes.length < 12) {
    info.details.push("File is too small to contain a recognisable audio header.");
    return info;
  }
  if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WAVE") {
    info.container = "WAV (RIFF/WAVE)";
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let offset = 12;
    const chunks = [];
    while (offset + 8 <= bytes.length) {
      const id = ascii(offset, 4);
      const size = view.getUint32(offset + 4, true);
      chunks.push(`${id.trim()} (${fmtBytes(size)})`);
      if (id === "fmt " && offset + 8 + 16 <= bytes.length) {
        const formatTag = view.getUint16(offset + 8, true);
        const channels = view.getUint16(offset + 10, true);
        const sampleRate = view.getUint32(offset + 12, true);
        const byteRate = view.getUint32(offset + 16, true);
        const bits = view.getUint16(offset + 22, true);
        const formats = { 1: "PCM", 3: "IEEE float", 6: "A-law", 7: "µ-law", 65534: "WAVE_FORMAT_EXTENSIBLE" };
        info.details.push(
          `Encoding: ${formats[formatTag] || `format tag ${formatTag}`}`,
          `Header sample rate: ${sampleRate.toLocaleString()} Hz`,
          `Header channels: ${channels}`,
          `Bit depth: ${bits} bits`,
          `Header byte rate: ${fmtBytes(byteRate)}/s`
        );
      }
      if (size > bytes.length) break;
      offset += 8 + size + (size % 2);
    }
    if (chunks.length) info.details.push(`Chunks: ${chunks.join(", ")}`);
    return info;
  }
  if (ascii(0, 4) === "fLaC") {
    info.container = "FLAC";
    // STREAMINFO is the first metadata block: 4-byte header + 34 bytes.
    if (bytes.length >= 42) {
      const b = bytes.subarray(8, 42);
      const sampleRate = (b[10] << 12) | (b[11] << 4) | (b[12] >> 4);
      const channels = ((b[12] >> 1) & 0x7) + 1;
      const bps = (((b[12] & 1) << 4) | (b[13] >> 4)) + 1;
      const totalSamples =
        ((b[13] & 0x0f) * 2 ** 32) + (b[14] * 2 ** 24) + (b[15] << 16) + (b[16] << 8) + b[17];
      info.details.push(
        `Header sample rate: ${sampleRate.toLocaleString()} Hz`,
        `Header channels: ${channels}`,
        `Bit depth: ${bps} bits`,
        totalSamples > 0 ? `Total samples: ${totalSamples.toLocaleString()}` : "Total samples: not stored in header"
      );
    }
    return info;
  }
  if (ascii(0, 4) === "OggS") {
    const head = ascii(0, Math.min(bytes.length, 128));
    info.container = head.includes("OpusHead") ? "OGG Opus" : head.includes("vorbis") ? "OGG Vorbis" : "OGG (unknown codec)";
    return info;
  }
  if (ascii(4, 4) === "ftyp") {
    const brand = ascii(8, 4);
    const brands = { "M4A ": "M4A (AAC in MP4 container)", "M4B ": "M4B audiobook", mp42: "MP4", isom: "MP4", iso2: "MP4", dash: "MP4 (DASH)" };
    info.container = brands[brand] || `MP4-family container (brand "${brand.trim()}")`;
    info.details.push(`Major brand: ${brand.trim()}`);
    return info;
  }
  if (ascii(0, 3) === "ID3") {
    info.container = "MP3 (with ID3 tag)";
    info.details.push(`ID3v2.${bytes[3]}.${bytes[4]} tag present (contents not dumped)`);
    return info;
  }
  if (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) {
    const layerBits = (bytes[1] >> 1) & 0x3;
    if (layerBits === 0) {
      info.container = "AAC (ADTS stream)";
    } else {
      const versions = ["MPEG-2.5", "reserved", "MPEG-2", "MPEG-1"];
      const layers = ["reserved", "Layer III", "Layer II", "Layer I"];
      info.container = `MP3 (${versions[(bytes[1] >> 3) & 0x3]} ${layers[layerBits]})`;
    }
    return info;
  }
  if (ascii(0, 4) === "FORM" && (ascii(8, 4) === "AIFF" || ascii(8, 4) === "AIFC")) {
    info.container = ascii(8, 4) === "AIFC" ? "AIFF-C" : "AIFF";
    return info;
  }
  if (ascii(0, 4) === "MAC ") { info.container = "Monkey's Audio (APE)"; return info; }
  if (ascii(0, 4) === "wvpk") { info.container = "WavPack"; return info; }
  info.details.push("No known audio signature in the first bytes — the extension may not match the content.");
  return info;
}

function AudioFormatInfoViewer() {
  const audio = useAudioFile();
  const [header, setHeader] = useState(null);

  useEffect(() => {
    setHeader(null);
    if (!audio.file) return;
    let cancelled = false;
    audio.file.slice(0, 1024 * 1024).arrayBuffer().then((buf) => {
      if (!cancelled) setHeader(sniffAudioHeader(new Uint8Array(buf)));
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [audio.file]);

  const rows = [];
  if (audio.file) {
    rows.push(["File name", audio.file.name]);
    rows.push(["Extension", extOf(audio.file.name) ? `.${extOf(audio.file.name)}` : "(none)"]);
    rows.push(["Reported MIME type", audio.file.type || "(none reported)"]);
    rows.push(["File size", fmtBytes(audio.file.size)]);
    rows.push(["Last modified", new Date(audio.file.lastModified).toLocaleString()]);
  }
  if (header) {
    rows.push(["Detected container (header)", header.container]);
    for (const d of header.details) {
      const idx = d.indexOf(": ");
      rows.push(idx > 0 ? [d.slice(0, idx), d.slice(idx + 2)] : ["Detail", d]);
    }
  }
  if (audio.buffer) {
    const b = audio.buffer;
    rows.push(["Decoded duration", `${fmtDuration(b.duration)} (${b.duration.toFixed(2)}s)`]);
    rows.push(["Decoded channels", b.numberOfChannels === 1 ? "1 (mono)" : b.numberOfChannels === 2 ? "2 (stereo)" : String(b.numberOfChannels)]);
    rows.push(["Decoded sample rate", `${b.sampleRate.toLocaleString()} Hz`]);
    rows.push(["Total samples per channel", b.length.toLocaleString()]);
    if (b.duration > 0) {
      rows.push(["Estimated average bitrate", `${fmt((audio.file.size * 8) / b.duration / 1000, 0)} kbps`]);
    }
  }
  const json = rows.length ? JSON.stringify(Object.fromEntries(rows), null, 2) : "";

  return (
    <div className="widget">
      <AudioFileShell audio={audio} pickLabel="Choose an audio file to inspect its format">
        {audio.file && rows.length > 0 && (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <tbody>
                  {rows.map(([k, v], i) => (
                    <tr key={i}><th style={{ width: "38%" }}>{k}</th><td>{v}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="hint">
              ℹ️ “Decoded” values come from your browser, which may resample to your output device's rate (often 44.1 or 48 kHz). Header values, where shown, are the file's own stored settings. Bitrate is estimated from size ÷ duration.
            </p>
            {audio.buffer && <audio controls src={audio.url} style={{ width: "100%" }} />}
            <div className="btn-row">
              <CopyButton text={json} label="Copy as JSON" />
              <ResetButton onClick={() => { audio.reset(); setHeader(null); }} />
            </div>
          </>
        )}
      </AudioFileShell>
    </div>
  );
}

/* ───────────────── 7. Video Resolution Analyzer ───────────────── */

function resolutionLabel(width, height) {
  const long = Math.max(width, height);
  const short = Math.min(width, height);
  const vertical = height > width;
  const tiers = [
    [4320, "8K UHD"], [2160, "4K UHD"], [1440, "1440p QHD"], [1080, "1080p Full HD"],
    [720, "720p HD"], [576, "576p SD"], [480, "480p SD"], [360, "360p"], [240, "240p"],
  ];
  for (const [tierShort, name] of tiers) {
    if (short >= tierShort * 0.94) {
      return vertical && tierShort >= 720 ? `${name} (vertical ${width}×${height})` : name;
    }
  }
  return long >= 640 ? "Low resolution (below 240p tier)" : "Very low resolution";
}

function VideoResolutionAnalyzer() {
  const video = useVideoFile();
  const meta = video.meta;
  const ready = meta && meta.width > 0;
  const aspect = ready ? aspectInfo(meta.width, meta.height) : null;
  const bitrate = ready && meta.duration > 0 ? (video.file.size * 8) / meta.duration / 1e6 : NaN;
  const report = ready
    ? [
        `File: ${video.file.name}`,
        `Resolution: ${meta.width}×${meta.height} (${resolutionLabel(meta.width, meta.height)})`,
        `Aspect ratio: ${aspect.reduced} (${aspect.decimal.toFixed(3)}:1)`,
        `Orientation: ${aspect.orientation}`,
        `Duration: ${fmtDuration(meta.duration)}`,
        `File size: ${fmtBytes(video.file.size)}`,
        `Estimated bitrate: ${fmt(bitrate, 2)} Mbps`,
      ].join("\n")
    : "";

  return (
    <div className="widget">
      <VideoFileShell video={video} pickLabel="Choose a video file to check its resolution">
        {ready && (
          <>
            <video src={video.url} controls playsInline preload="metadata" style={{ width: "100%", maxHeight: 340, borderRadius: 14, background: "#000" }} />
            <ResultGrid rows={[
              { value: `${meta.width}×${meta.height}`, label: "Resolution (px)" },
              { value: resolutionLabel(meta.width, meta.height), label: "Quality tier" },
              { value: aspect.orientation, label: "Orientation" },
              { value: `${fmt((meta.width * meta.height) / 1e6, 2)} MP`, label: "Megapixels / frame" },
              { value: fmtDuration(meta.duration), label: "Duration" },
              { value: Number.isFinite(bitrate) ? `${fmt(bitrate, 2)} Mbps` : "—", label: "Est. bitrate" },
            ]} />
            <p className="hint">
              ℹ️ Dimensions are what your browser decodes and displays (rotation metadata already applied). Bitrate is estimated from file size ÷ duration and includes audio.
            </p>
            <div className="btn-row">
              <CopyButton text={report} label="Copy report" />
              <ResetButton onClick={video.reset} />
            </div>
          </>
        )}
      </VideoFileShell>
    </div>
  );
}

/* ───────────────── 8. Video Frame Rate Analyzer ───────────────── */

function VideoFrameRateAnalyzer() {
  const video = useVideoFile();
  const videoRef = useRef(null);
  const [measuring, setMeasuring] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState(null);
  const [note, setNote] = useState("");
  const stateRef = useRef(null);

  const stop = useCallback(() => {
    const st = stateRef.current;
    if (!st) return;
    stateRef.current = null;
    setMeasuring(false);
    const el = videoRef.current;
    if (el) el.pause();
    const intervals = st.intervals;
    if (intervals.length < 10) {
      setNote("Not enough frames were measured — play at least a couple of seconds of video and try again.");
      return;
    }
    const sorted = [...intervals].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((a, b) => a + (b - mean) ** 2, 0) / intervals.length;
    const jitterMs = Math.sqrt(variance) * 1000;
    const medianFps = 1 / median;
    const meanFps = intervals.length / (st.lastMediaTime - st.firstMediaTime || mean * intervals.length);
    // Snap to a standard rate when very close (29.97, 23.976, 59.94…)
    const standards = [12, 15, 23.976, 24, 25, 29.97, 30, 48, 50, 59.94, 60, 90, 120, 240];
    const snapped = standards.find((s) => Math.abs(s - medianFps) / s < 0.01);
    setResult({
      medianFps, meanFps, jitterMs,
      frames: intervals.length + 1,
      seconds: st.lastMediaTime - st.firstMediaTime,
      snapped: snapped || null,
      variable: jitterMs > (1000 / medianFps) * 0.25,
      method: st.method,
    });
  }, []);

  const start = async () => {
    const el = videoRef.current;
    if (!el || !video.meta) return;
    setResult(null);
    setNote("");
    setElapsed(0);
    el.muted = true;
    el.currentTime = 0;
    const st = {
      intervals: [], firstMediaTime: null, lastMediaTime: null,
      lastPresented: null, method: "requestVideoFrameCallback", startedAt: performance.now(),
    };
    stateRef.current = st;
    setMeasuring(true);
    try {
      await el.play();
    } catch {
      setMeasuring(false);
      stateRef.current = null;
      setNote("Playback was blocked. Press play on the video manually, then start the measurement again.");
      return;
    }
    const tickElapsed = () => {
      if (stateRef.current !== st) return;
      setElapsed((performance.now() - st.startedAt) / 1000);
      if (el.ended) { stop(); return; }
      setTimeout(tickElapsed, 250);
    };
    tickElapsed();
    if (typeof el.requestVideoFrameCallback === "function") {
      const onFrame = (now, metadata) => {
        if (stateRef.current !== st) return;
        const mediaTime = metadata.mediaTime;
        if (st.firstMediaTime === null) st.firstMediaTime = mediaTime;
        if (st.lastMediaTime !== null) {
          const diff = mediaTime - st.lastMediaTime;
          // Ignore duplicates and big jumps (seeks/stalls).
          if (diff > 0.001 && diff < 0.5) st.intervals.push(diff);
        }
        st.lastMediaTime = mediaTime;
        el.requestVideoFrameCallback(onFrame);
      };
      el.requestVideoFrameCallback(onFrame);
    } else {
      st.method = "getVideoPlaybackQuality (fallback)";
      const quality = typeof el.getVideoPlaybackQuality === "function" ? el.getVideoPlaybackQuality() : null;
      if (!quality) {
        setMeasuring(false);
        stateRef.current = null;
        el.pause();
        setNote("This browser exposes neither requestVideoFrameCallback nor playback-quality counters, so frame rate cannot be estimated here. Try Chrome, Edge or Safari 15.4+.");
        return;
      }
      st.firstMediaTime = el.currentTime;
      st.lastPresented = quality.totalVideoFrames;
      const poll = () => {
        if (stateRef.current !== st) return;
        const q = el.getVideoPlaybackQuality();
        const frames = q.totalVideoFrames - st.lastPresented;
        const mediaDelta = el.currentTime - (st.lastMediaTime ?? st.firstMediaTime);
        if (frames > 0 && mediaDelta > 0) {
          for (let i = 0; i < frames; i++) st.intervals.push(mediaDelta / frames);
        }
        st.lastPresented = q.totalVideoFrames;
        st.lastMediaTime = el.currentTime;
        setTimeout(poll, 500);
      };
      st.lastMediaTime = el.currentTime;
      poll();
    }
  };

  useEffect(() => () => { stateRef.current = null; }, []);
  useEffect(() => { setResult(null); setNote(""); setMeasuring(false); stateRef.current = null; }, [video.file]);

  const report = result
    ? [
        `Frame-rate estimate for ${video.file?.name}`,
        `Median: ${result.medianFps.toFixed(2)} fps${result.snapped ? ` (≈ standard ${result.snapped} fps)` : ""}`,
        `Mean: ${result.meanFps.toFixed(2)} fps`,
        `Frame-interval jitter: ±${result.jitterMs.toFixed(1)} ms`,
        `Verdict: ${result.variable ? "variable frame rate (or dropped frames during measurement)" : "constant frame rate"}`,
        `Measured ${result.frames} frames over ${result.seconds.toFixed(1)}s via ${result.method}. Estimate from playback, not a header read.`,
      ].join("\n")
    : "";

  return (
    <div className="widget">
      <VideoFileShell video={video} pickLabel="Choose a video file to estimate its frame rate">
        {video.meta && video.meta.width > 0 && (
          <>
            <video ref={videoRef} src={video.url} controls playsInline muted preload="auto" style={{ width: "100%", maxHeight: 340, borderRadius: 14, background: "#000" }} />
            <div className="note-box">
              ℹ️ Browsers do not expose a video's frame rate directly, so this tool plays the video muted and times every presented frame. The result is a careful estimate — a busy device can drop frames and skew it, which is why the median is the headline number.
            </div>
            {measuring && <Progress value={clamp(elapsed / 10, 0, 1)} label={`Measuring… ${elapsed.toFixed(0)}s (10s is plenty)`} />}
            {note && <div className="error-box" role="alert">{note}</div>}
            {result && (
              <>
                <ResultGrid rows={[
                  { value: `${result.medianFps.toFixed(2)} fps`, label: "Median frame rate" },
                  { value: result.snapped ? `${result.snapped} fps` : "Non-standard", label: "Closest standard" },
                  { value: `${result.meanFps.toFixed(2)} fps`, label: "Mean frame rate" },
                  { value: `±${result.jitterMs.toFixed(1)} ms`, label: "Interval jitter" },
                  { value: result.variable ? "Variable" : "Constant", label: "Rate type" },
                  { value: String(result.frames), label: "Frames measured" },
                ]} />
                <p className="hint">Method: {result.method} · measured over {result.seconds.toFixed(1)}s of video.</p>
              </>
            )}
            <div className="btn-row">
              {!measuring ? (
                <button type="button" className="btn" onClick={start}>🎞️ Start measurement</button>
              ) : (
                <button type="button" className="btn" onClick={stop}>⏹️ Stop &amp; show result</button>
              )}
              <CopyButton text={report} label="Copy report" />
              <ResetButton onClick={() => { stateRef.current = null; setMeasuring(false); video.reset(); }} />
            </div>
          </>
        )}
      </VideoFileShell>
    </div>
  );
}

/* ───────────────── 9. Video Aspect Ratio Analyzer ───────────────── */

function VideoAspectRatioAnalyzer() {
  const video = useVideoFile();
  const meta = video.meta;
  const ready = meta && meta.width > 0;
  const aspect = ready ? aspectInfo(meta.width, meta.height) : null;
  const targets = [
    ["16:9 — YouTube / TV", 16 / 9], ["9:16 — Reels / Shorts / TikTok", 9 / 16],
    ["1:1 — Square post", 1], ["4:5 — Portrait post", 4 / 5],
    ["4:3 — Classic", 4 / 3], ["21:9 — Ultrawide", 21 / 9],
  ];
  const cropFor = (targetRatio) => {
    if (aspect.decimal > targetRatio) {
      return { w: Math.round(meta.height * targetRatio), h: meta.height };
    }
    return { w: meta.width, h: Math.round(meta.width / targetRatio) };
  };
  const report = ready
    ? [
        `File: ${video.file.name} (${meta.width}×${meta.height})`,
        `Aspect ratio: ${aspect.reduced} = ${aspect.decimal.toFixed(3)}:1`,
        `Closest standard: ${aspect.closest} (${aspect.closestDiffPct.toFixed(2)}% difference)`,
        `Orientation: ${aspect.orientation}`,
        ...targets.map(([name, r]) => {
          const c = cropFor(r);
          return `Crop for ${name}: ${c.w}×${c.h}`;
        }),
      ].join("\n")
    : "";

  return (
    <div className="widget">
      <VideoFileShell video={video} pickLabel="Choose a video file to analyze its aspect ratio">
        {ready && (
          <>
            <video src={video.url} controls playsInline preload="metadata" style={{ width: "100%", maxHeight: 340, borderRadius: 14, background: "#000" }} />
            <ResultGrid rows={[
              { value: aspect.reduced, label: "Aspect ratio" },
              { value: `${aspect.decimal.toFixed(3)}:1`, label: "Decimal ratio" },
              { value: aspect.closest, label: "Closest standard" },
              { value: aspect.orientation, label: "Orientation" },
            ]} />
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Target format</th><th>Crop size (px)</th><th>Frame kept</th></tr></thead>
                <tbody>
                  {targets.map(([name, r]) => {
                    const c = cropFor(r);
                    const kept = ((c.w * c.h) / (meta.width * meta.height)) * 100;
                    return (
                      <tr key={name}>
                        <td>{name}</td>
                        <td>{c.w}×{c.h}</td>
                        <td>{kept.toFixed(0)}%{kept > 99.5 ? " (no crop needed)" : ""}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="hint">Crop sizes keep the full frame in one dimension and trim the other — centre the crop on your subject in your editor.</p>
            <div className="btn-row">
              <CopyButton text={report} label="Copy report" />
              <ResetButton onClick={video.reset} />
            </div>
          </>
        )}
      </VideoFileShell>
    </div>
  );
}

/* ───────────────── 10. Video Screenshot Generator ───────────────── */

function VideoScreenshotGenerator() {
  const video = useVideoFile();
  const videoRef = useRef(null);
  const [shots, setShots] = useState([]);
  const [format, setFormat] = useState("png");
  const [timeInput, setTimeInput] = useState("0");
  const [currentTime, setCurrentTime] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const shotsRef = useRef([]);
  shotsRef.current = shots;
  useEffect(() => () => shotsRef.current.forEach((s) => URL.revokeObjectURL(s.url)), []);
  useEffect(() => {
    shotsRef.current.forEach((s) => URL.revokeObjectURL(s.url));
    setShots([]);
    setError("");
    setCurrentTime(0);
    setTimeInput("0");
  }, [video.file]);

  const meta = video.meta;
  const ready = meta && meta.width > 0;

  const goToTime = async () => {
    const el = videoRef.current;
    const t = num(timeInput);
    if (!el || !Number.isFinite(t)) { setError("Enter a timestamp in seconds, for example 12.5."); return; }
    setError("");
    el.pause();
    try {
      await seekVideo(el, clamp(t, 0, Math.max(0, meta.duration - 0.01)));
      setCurrentTime(el.currentTime);
    } catch {
      setError("Could not seek to that time — the file may still be loading. Try again in a moment.");
    }
  };

  const capture = async () => {
    const el = videoRef.current;
    if (!el) return;
    setBusy(true);
    setError("");
    try {
      el.pause();
      const type = format === "png" ? "image/png" : "image/jpeg";
      const blob = await captureFrame(el, type, 0.92);
      const shot = {
        blob,
        url: URL.createObjectURL(blob),
        time: el.currentTime,
        filename: `${baseName(video.file?.name)}-${el.currentTime.toFixed(2)}s.${format === "png" ? "png" : "jpg"}`,
      };
      setShots((prev) => [shot, ...prev].slice(0, 24));
    } catch {
      setError("Capture failed. Make sure the video has loaded and is showing a frame, then try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="widget">
      <VideoFileShell video={video} pickLabel="Choose a video file to capture screenshots from">
        {ready && (
          <>
            <video
              ref={videoRef}
              src={video.url}
              controls
              playsInline
              preload="auto"
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              style={{ width: "100%", maxHeight: 360, borderRadius: 14, background: "#000" }}
            />
            <div>
              <label className="field-label" htmlFor="mb-shot-seek">
                Seek — {fmtClock(currentTime, 2)} of {fmtClock(meta.duration, 2)}
              </label>
              <input
                id="mb-shot-seek"
                type="range"
                min={0}
                max={Math.max(0, meta.duration)}
                step={0.01}
                value={currentTime}
                onChange={(e) => {
                  const t = Number(e.target.value);
                  setCurrentTime(t);
                  const el = videoRef.current;
                  if (el) { el.pause(); el.currentTime = t; }
                }}
              />
            </div>
            <div className="row">
              <div className="grow">
                <label className="field-label" htmlFor="mb-shot-time">Exact time (seconds)</label>
                <input id="mb-shot-time" type="number" inputMode="decimal" min="0" step="0.1" value={timeInput} onChange={(e) => setTimeInput(e.target.value)} />
              </div>
              <div className="grow">
                <label className="field-label" htmlFor="mb-shot-format">Image format</label>
                <select id="mb-shot-format" value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="png">PNG — lossless, larger</option>
                  <option value="jpg">JPG — smaller file</option>
                </select>
              </div>
            </div>
            {error && <div className="error-box" role="alert">{error}</div>}
            <div className="btn-row">
              <button type="button" className="btn secondary" onClick={goToTime}>⏩ Go to time</button>
              <button type="button" className="btn" disabled={busy} onClick={capture}>
                {busy ? "Capturing…" : `📸 Capture frame (${meta.width}×${meta.height})`}
              </button>
              <ResetButton onClick={video.reset} />
            </div>
            {shots.length > 0 && (
              <>
                <p className="hint">{shots.length} capture{shots.length > 1 ? "s" : ""} — newest first. Captures are at the video's native resolution.</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
                  {shots.map((shot, i) => (
                    <figure key={shot.url} style={{ margin: 0 }}>
                      <img src={shot.url} alt={`Video frame at ${fmtClock(shot.time, 2)}`} className="preview-img" />
                      <figcaption className="hint" style={{ marginTop: 6 }}>
                        {fmtClock(shot.time, 2)} · {fmtBytes(shot.blob.size)}
                      </figcaption>
                      <div className="btn-row" style={{ marginTop: 6 }}>
                        <button type="button" className="btn secondary small" onClick={() => downloadBlob(shot.blob, shot.filename)}>⬇️ Download</button>
                        <button type="button" className="btn secondary small" aria-label={`Remove capture ${i + 1}`} onClick={() => {
                          URL.revokeObjectURL(shot.url);
                          setShots((prev) => prev.filter((s) => s.url !== shot.url));
                        }}>✕</button>
                      </div>
                    </figure>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </VideoFileShell>
    </div>
  );
}

/* ───────────────── 11. Video Frame Sequence Exporter ───────────────── */

function VideoFrameSequenceExporter() {
  const video = useVideoFile();
  const videoRef = useRef(null);
  const [start, setStart] = useState("0");
  const [end, setEnd] = useState("");
  const [interval, setIntervalSec] = useState("1");
  const [frames, setFrames] = useState([]);
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const cancelRef = useRef(false);
  const framesRef = useRef([]);
  framesRef.current = frames;
  useEffect(() => () => framesRef.current.forEach((f) => URL.revokeObjectURL(f.url)), []);
  useEffect(() => {
    framesRef.current.forEach((f) => URL.revokeObjectURL(f.url));
    setFrames([]);
    setError("");
    setStart("0");
    setEnd(video.meta ? String(Math.floor(video.meta.duration)) : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video.file]);
  useEffect(() => {
    if (video.meta && end === "") setEnd(String(Math.floor(video.meta.duration)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video.meta]);

  const meta = video.meta;
  const ready = meta && meta.width > 0;
  const startSec = clamp(num(start) || 0, 0, meta?.duration || 0);
  const endSec = clamp(num(end) || meta?.duration || 0, 0, meta?.duration || 0);
  const stepSec = Math.max(0.05, num(interval) || 1);
  const planned = ready && endSec > startSec ? Math.floor((endSec - startSec) / stepSec) + 1 : 0;

  const exportFrames = async () => {
    const el = videoRef.current;
    if (!el || !ready) return;
    if (planned === 0) { setError("End time must be after start time."); return; }
    if (planned > 60) {
      setError(`That range and interval would produce ${planned} frames — the limit is 60 per run to protect browser memory. Increase the interval or shorten the range.`);
      return;
    }
    setError("");
    setBusy(true);
    setProgress(0);
    cancelRef.current = false;
    framesRef.current.forEach((f) => URL.revokeObjectURL(f.url));
    setFrames([]);
    el.pause();
    const collected = [];
    try {
      for (let i = 0; i < planned; i++) {
        if (cancelRef.current) break;
        const t = Math.min(startSec + i * stepSec, Math.max(0, meta.duration - 0.01));
        await seekVideo(el, t);
        const blob = await captureFrame(el, "image/png");
        collected.push({
          blob,
          url: URL.createObjectURL(blob),
          time: t,
          filename: `${baseName(video.file?.name)}-frame-${String(i + 1).padStart(3, "0")}-${t.toFixed(2)}s.png`,
        });
        setFrames([...collected]);
        setProgress((i + 1) / planned);
      }
      if (cancelRef.current) setError("Export cancelled — frames captured so far are kept below.");
    } catch {
      setError("Frame export stopped early — a seek or capture failed. Frames captured so far are kept below.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const downloadAll = async () => {
    for (const frame of frames) {
      downloadBlob(frame.blob, frame.filename);
      await new Promise((r) => setTimeout(r, 350));
    }
  };

  return (
    <div className="widget">
      <VideoFileShell video={video} pickLabel="Choose a video file to export frames from">
        {ready && (
          <>
            <video ref={videoRef} src={video.url} controls playsInline preload="auto" style={{ width: "100%", maxHeight: 320, borderRadius: 14, background: "#000" }} />
            <div className="row">
              <div className="grow">
                <label className="field-label" htmlFor="mb-seq-start">Start (seconds)</label>
                <input id="mb-seq-start" type="number" inputMode="decimal" min="0" step="0.5" value={start} onChange={(e) => setStart(e.target.value)} />
              </div>
              <div className="grow">
                <label className="field-label" htmlFor="mb-seq-end">End (seconds)</label>
                <input id="mb-seq-end" type="number" inputMode="decimal" min="0" step="0.5" value={end} onChange={(e) => setEnd(e.target.value)} />
              </div>
              <div className="grow">
                <label className="field-label" htmlFor="mb-seq-interval">Seconds between frames</label>
                <input id="mb-seq-interval" type="number" inputMode="decimal" min="0.05" step="0.25" value={interval} onChange={(e) => setIntervalSec(e.target.value)} />
              </div>
            </div>
            <p className="hint" aria-live="polite">
              {planned > 0
                ? `This will export ${planned} frame${planned > 1 ? "s" : ""} at ${meta.width}×${meta.height}${planned > 60 ? " — over the 60-frame limit, increase the interval" : ""}.`
                : "Set an end time after the start time."}
            </p>
            {error && <div className="error-box" role="alert">{error}</div>}
            <Progress value={progress} label="Exporting frames…" />
            <div className="btn-row">
              {!busy ? (
                <button type="button" className="btn" disabled={planned === 0 || planned > 60} onClick={exportFrames}>🎬 Export frames</button>
              ) : (
                <button type="button" className="btn" onClick={() => { cancelRef.current = true; }}>⏹️ Cancel export</button>
              )}
              {frames.length > 1 && !busy && (
                <button type="button" className="btn secondary" onClick={downloadAll}>⬇️ Download all ({frames.length} PNGs)</button>
              )}
              <ResetButton onClick={video.reset} />
            </div>
            {frames.length > 0 && (
              <>
                <p className="hint">“Download all” saves files one after another — your browser may ask permission for multiple downloads once.</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12 }}>
                  {frames.map((frame, i) => (
                    <figure key={frame.url} style={{ margin: 0 }}>
                      <img src={frame.url} alt={`Frame ${i + 1} at ${fmtClock(frame.time, 2)}`} className="preview-img" />
                      <figcaption className="hint" style={{ marginTop: 6 }}>#{i + 1} · {fmtClock(frame.time, 2)} · {fmtBytes(frame.blob.size)}</figcaption>
                      <button type="button" className="btn secondary small" style={{ marginTop: 6 }} onClick={() => downloadBlob(frame.blob, frame.filename)}>⬇️ PNG</button>
                    </figure>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </VideoFileShell>
    </div>
  );
}

/* ───────────────── 12. Video Metadata Inspector ───────────────── */

function parseMp4Boxes(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const ascii = (from, len) => String.fromCharCode(...bytes.subarray(from, from + len));
  const boxes = [];
  const tracks = [];
  let offset = 0;
  const readBoxes = (start, end, depth, track) => {
    let pos = start;
    while (pos + 8 <= end && pos + 8 <= bytes.length) {
      let size = view.getUint32(pos);
      const type = ascii(pos + 4, 4);
      let header = 8;
      if (size === 1 && pos + 16 <= bytes.length) {
        size = Number(view.getBigUint64(pos + 8));
        header = 16;
      } else if (size === 0) {
        size = end - pos;
      }
      if (size < header || pos + size > bytes.length + 8) break;
      const boxEnd = Math.min(pos + size, bytes.length);
      if (depth === 0) boxes.push({ type, size, offset: pos });
      if (type === "trak") {
        const t = { handler: null, codec: null, width: null, height: null };
        tracks.push(t);
        readBoxes(pos + header, boxEnd, depth + 1, t);
      } else if (["moov", "mdia", "minf", "stbl"].includes(type)) {
        readBoxes(pos + header, boxEnd, depth + 1, track);
      } else if (type === "hdlr" && track && pos + header + 12 <= bytes.length) {
        track.handler = ascii(pos + header + 8, 4);
      } else if (type === "stsd" && track && pos + header + 16 <= bytes.length) {
        track.codec = ascii(pos + header + 12, 4);
      } else if (type === "tkhd" && track && boxEnd - pos >= 8) {
        // width/height are the last two 16.16 fixed-point values in tkhd
        track.width = view.getUint32(boxEnd - 8) / 65536;
        track.height = view.getUint32(boxEnd - 4) / 65536;
      } else if (type === "mvhd" && pos + header + 20 <= bytes.length) {
        const version = bytes[pos + header];
        const timescaleAt = pos + header + (version === 1 ? 20 : 12);
        if (timescaleAt + 8 <= bytes.length) {
          const timescale = view.getUint32(timescaleAt);
          const duration = version === 1
            ? Number(view.getBigUint64(timescaleAt + 4))
            : view.getUint32(timescaleAt + 4);
          boxes.push({ type: "mvhd-duration", size: timescale ? duration / timescale : 0, offset: pos });
        }
      }
      pos += size;
    }
  };
  readBoxes(0, bytes.length, 0, null);
  return { boxes, tracks };
}

function sniffVideoContainer(bytes) {
  const ascii = (from, len) => String.fromCharCode(...bytes.subarray(from, from + len));
  if (bytes.length < 12) return { container: "Unknown (file too small)", brands: [] };
  if (ascii(4, 4) === "ftyp") {
    const major = ascii(8, 4).trim();
    const size = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
    const brands = [];
    for (let i = 16; i + 4 <= Math.min(size, bytes.length); i += 4) brands.push(ascii(i, 4).trim());
    const names = { isom: "MP4", iso2: "MP4", mp41: "MP4", mp42: "MP4", avc1: "MP4 (AVC)", "M4V ": "M4V", qt: "QuickTime MOV", dash: "MP4 (DASH)" };
    return { container: names[ascii(8, 4)] || `MP4-family (brand ${major})`, brands: [major, ...brands].filter(Boolean) };
  }
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    const head = ascii(0, Math.min(bytes.length, 4096));
    return { container: head.includes("webm") ? "WebM (EBML)" : head.includes("matroska") ? "Matroska MKV (EBML)" : "EBML (WebM/MKV family)", brands: [] };
  }
  if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "AVI ") return { container: "AVI (RIFF)", brands: [] };
  if (ascii(0, 3) === "FLV") return { container: "Flash Video (FLV)", brands: [] };
  if (bytes[0] === 0x47) return { container: "MPEG-TS (possible)", brands: [] };
  return { container: "Unknown signature", brands: [] };
}

const CODEC_NAMES = {
  avc1: "H.264 / AVC video", hev1: "H.265 / HEVC video", hvc1: "H.265 / HEVC video",
  av01: "AV1 video", vp09: "VP9 video", mp4a: "AAC audio", "ac-3": "Dolby AC-3 audio",
  "ec-3": "Dolby E-AC-3 audio", alac: "Apple Lossless audio", tx3g: "Timed text subtitles",
  sbtl: "Subtitle track", text: "Text track",
};

function VideoMetadataInspector() {
  const video = useVideoFile();
  const [inspect, setInspect] = useState(null);

  useEffect(() => {
    setInspect(null);
    if (!video.file) return;
    let cancelled = false;
    // Read up to 8 MB from the head and 8 MB from the tail: moov often
    // sits at the end of MP4 files that were not "fast-start" optimised.
    (async () => {
      try {
        const head = new Uint8Array(await video.file.slice(0, 8 * 1024 * 1024).arrayBuffer());
        const sniff = sniffVideoContainer(head);
        let parsed = { boxes: [], tracks: [] };
        const isMp4 = head.length > 8 && String.fromCharCode(...head.subarray(4, 8)) === "ftyp";
        if (isMp4) {
          parsed = parseMp4Boxes(head);
          if (!parsed.tracks.length && video.file.size > head.length) {
            const tailStart = Math.max(0, video.file.size - 8 * 1024 * 1024);
            const tail = new Uint8Array(await video.file.slice(tailStart).arrayBuffer());
            const moovAt = (() => {
              for (let i = 0; i + 8 < tail.length; i++) {
                if (tail[i + 4] === 0x6d && tail[i + 5] === 0x6f && tail[i + 6] === 0x6f && tail[i + 7] === 0x76) return i;
              }
              return -1;
            })();
            if (moovAt >= 0) {
              const tailParsed = parseMp4Boxes(tail.subarray(moovAt));
              parsed = { boxes: [...parsed.boxes, ...tailParsed.boxes], tracks: tailParsed.tracks };
            }
          }
        }
        if (!cancelled) setInspect({ sniff, ...parsed, isMp4 });
      } catch {
        if (!cancelled) setInspect({ sniff: { container: "Unreadable", brands: [] }, boxes: [], tracks: [], isMp4: false });
      }
    })();
    return () => { cancelled = true; };
  }, [video.file]);

  const meta = video.meta;
  const rows = [];
  if (video.file) {
    rows.push(["File name", video.file.name]);
    rows.push(["File size", fmtBytes(video.file.size)]);
    rows.push(["Reported MIME type", video.file.type || "(none reported)"]);
    rows.push(["Last modified", new Date(video.file.lastModified).toLocaleString()]);
  }
  if (inspect) {
    rows.push(["Container (header)", inspect.sniff.container]);
    if (inspect.sniff.brands.length) rows.push(["Brands", inspect.sniff.brands.join(", ")]);
  }
  if (meta && meta.width > 0) {
    const aspect = aspectInfo(meta.width, meta.height);
    rows.push(["Display dimensions", `${meta.width}×${meta.height} (${aspect.reduced})`]);
    rows.push(["Duration", `${fmtDuration(meta.duration)} (${meta.duration.toFixed(2)}s)`]);
    if (meta.duration > 0) rows.push(["Estimated bitrate", `${fmt((video.file.size * 8) / meta.duration / 1e6, 2)} Mbps (incl. audio)`]);
  }
  const mvhd = inspect?.boxes.find((b) => b.type === "mvhd-duration");
  if (mvhd && mvhd.size > 0) rows.push(["Container duration (mvhd)", `${mvhd.size.toFixed(2)}s`]);

  const json = rows.length
    ? JSON.stringify({
        ...Object.fromEntries(rows),
        tracks: (inspect?.tracks || []).map((t) => ({
          handler: t.handler, codec: t.codec,
          codecName: CODEC_NAMES[t.codec] || null,
          width: t.width || null, height: t.height || null,
        })),
        topLevelBoxes: (inspect?.boxes || []).filter((b) => b.type !== "mvhd-duration").map((b) => b.type),
      }, null, 2)
    : "";

  return (
    <div className="widget">
      <VideoFileShell video={video} pickLabel="Choose a video file to inspect its metadata">
        {video.file && rows.length > 0 && (
          <>
            {meta && meta.width > 0 && (
              <video src={video.url} controls playsInline preload="metadata" style={{ width: "100%", maxHeight: 300, borderRadius: 14, background: "#000" }} />
            )}
            <div className="table-wrap">
              <table className="data-table">
                <tbody>
                  {rows.map(([k, v], i) => (
                    <tr key={i}><th style={{ width: "38%" }}>{k}</th><td>{v}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            {inspect?.tracks.length > 0 && (
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Track</th><th>Type</th><th>Codec</th><th>Stored size</th></tr></thead>
                  <tbody>
                    {inspect.tracks.map((t, i) => (
                      <tr key={i}>
                        <td>#{i + 1}</td>
                        <td>{{ vide: "Video", soun: "Audio", hint: "Hint", text: "Text", sbtl: "Subtitles" }[t.handler] || t.handler || "—"}</td>
                        <td>{t.codec ? `${t.codec}${CODEC_NAMES[t.codec] ? ` — ${CODEC_NAMES[t.codec]}` : ""}` : "—"}</td>
                        <td>{t.width && t.height ? `${Math.round(t.width)}×${Math.round(t.height)}` : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {inspect?.isMp4 && inspect.boxes.length > 0 && (
              <p className="hint">
                Top-level MP4 boxes: {inspect.boxes.filter((b) => b.type !== "mvhd-duration").map((b) => b.type).join(" · ")}
                {!inspect.boxes.some((b) => b.type === "moov") && " — moov not in the scanned head/tail, so track details may be missing."}
              </p>
            )}
            {inspect && !inspect.isMp4 && (
              <p className="hint">ℹ️ Box/track parsing applies to MP4/MOV containers. For this container the inspector reports the header type plus what your browser exposes for playback.</p>
            )}
            <p className="hint">ℹ️ Browsers do not expose camera, GPS or creation-location metadata for video files, so none is shown or guessed here.</p>
            <div className="btn-row">
              <CopyButton text={json} label="Copy as JSON" />
              <ResetButton onClick={() => { video.reset(); setInspect(null); }} />
            </div>
          </>
        )}
      </VideoFileShell>
    </div>
  );
}

/* ───────────────── 13. HMAC Generator ───────────────── */

function HmacGenerator() {
  const [message, setMessage] = useState("");
  const [secret, setSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [algorithm, setAlgorithm] = useState("SHA-256");
  const [encoding, setEncoding] = useState("hex");
  const [signature, setSignature] = useState("");
  const [expected, setExpected] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    setError("");
    setSignature("");
    if (!message) { setError("Enter the message or payload to sign."); return; }
    if (!secret) { setError("Enter the secret key."); return; }
    if (!crypto?.subtle) { setError("Web Crypto is unavailable here — HMAC needs a secure context (HTTPS or localhost)."); return; }
    setBusy(true);
    try {
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw", enc.encode(secret), { name: "HMAC", hash: algorithm }, false, ["sign"]
      );
      const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
      const bytes = new Uint8Array(sig);
      setSignature(encoding === "hex" ? bytesToHex(bytes) : bytesToBase64(bytes));
    } catch {
      setError("HMAC computation failed in this browser. Try SHA-256, which every modern browser supports.");
    } finally {
      setBusy(false);
    }
  };

  const verdict = (() => {
    if (!signature || !expected.trim()) return null;
    const clean = (s) => s.trim().toLowerCase().replace(/^sha256=/, "");
    return clean(signature) === clean(expected);
  })();

  return (
    <div className="widget">
      <TextArea id="mb-hmac-message" label="Message / payload to sign" value={message} onChange={setMessage} placeholder='{"event":"order.created","id":12345}' />
      <div>
        <label className="field-label" htmlFor="mb-hmac-secret">Secret key (stays in this tab — never transmitted)</label>
        <div className="row">
          <div className="grow">
            <input id="mb-hmac-secret" type={showSecret ? "text" : "password"} value={secret} autoComplete="off" placeholder="whsec_…" onChange={(e) => setSecret(e.target.value)} />
          </div>
          <button type="button" className="btn secondary" onClick={() => setShowSecret((v) => !v)}>{showSecret ? "Hide" : "Show"}</button>
        </div>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="mb-hmac-algo">Algorithm</label>
          <select id="mb-hmac-algo" value={algorithm} onChange={(e) => setAlgorithm(e.target.value)}>
            <option value="SHA-256">HMAC-SHA-256 (standard)</option>
            <option value="SHA-384">HMAC-SHA-384</option>
            <option value="SHA-512">HMAC-SHA-512</option>
            <option value="SHA-1">HMAC-SHA-1 (legacy only)</option>
          </select>
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="mb-hmac-enc">Output encoding</label>
          <select id="mb-hmac-enc" value={encoding} onChange={(e) => setEncoding(e.target.value)}>
            <option value="hex">Hexadecimal</option>
            <option value="base64">Base64</option>
          </select>
        </div>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" disabled={busy} onClick={generate}>{busy ? "Signing…" : "🔐 Generate HMAC"}</button>
        <button type="button" className="btn secondary" onClick={() => {
          setMessage('{"event":"order.created","id":12345,"amount":4999}');
          setSecret("whsec_test_secret_key");
          setAlgorithm("SHA-256");
          setEncoding("hex");
        }}>Load sample</button>
        <ResetButton onClick={() => { setMessage(""); setSecret(""); setSignature(""); setExpected(""); setError(""); }} />
      </div>
      {signature && (
        <>
          <div>
            <label className="field-label" htmlFor="mb-hmac-out">Signature ({algorithm}, {encoding})</label>
            <div id="mb-hmac-out" className="output-box mono">{signature}</div>
          </div>
          <div>
            <label className="field-label" htmlFor="mb-hmac-expected">Verify against an expected signature (optional)</label>
            <input id="mb-hmac-expected" type="text" value={expected} placeholder="Paste the signature you received…" onChange={(e) => setExpected(e.target.value)} />
          </div>
          {verdict !== null && (
            <div className={verdict ? "success-box" : "error-box"} role="status">
              {verdict ? "✅ Match — the expected signature is valid for this message and secret." : "❌ No match — check the exact payload bytes, secret, algorithm and encoding."}
            </div>
          )}
          <div className="btn-row"><CopyButton text={signature} label="Copy signature" /></div>
        </>
      )}
    </div>
  );
}

/* ───────────────── 14. UUID Validator ───────────────── */

function validateUuid(raw) {
  let value = raw.trim();
  if (!value) return null;
  const notes = [];
  if (/^urn:uuid:/i.test(value)) { notes.push("URN prefix"); value = value.replace(/^urn:uuid:/i, ""); }
  if (/^\{.*\}$/.test(value)) { notes.push("braced GUID form"); value = value.slice(1, -1); }
  if (/^[0-9a-f]{32}$/i.test(value)) {
    notes.push("no hyphens");
    value = `${value.slice(0, 8)}-${value.slice(8, 12)}-${value.slice(12, 16)}-${value.slice(16, 20)}-${value.slice(20)}`;
  }
  if (value !== value.toLowerCase() && /[A-F]/.test(value)) notes.push("uppercase");
  const match = /^([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})$/i.exec(value);
  if (!match) {
    let reason = "Not in 8-4-4-4-12 hexadecimal form";
    if (/[^0-9a-f-]/i.test(value)) reason = "Contains non-hexadecimal characters";
    else if (value.replace(/-/g, "").length !== 32) reason = `Has ${value.replace(/-/g, "").length} hex digits, needs 32`;
    else reason = "Hyphens are in the wrong positions";
    return { input: raw.trim(), valid: false, reason };
  }
  const normalized = value.toLowerCase();
  if (normalized === "00000000-0000-0000-0000-000000000000") {
    return { input: raw.trim(), valid: true, normalized, version: "Nil UUID", variant: "—", notes };
  }
  if (normalized === "ffffffff-ffff-ffff-ffff-ffffffffffff") {
    return { input: raw.trim(), valid: true, normalized, version: "Max UUID", variant: "—", notes };
  }
  const versionDigit = normalized[14];
  const versionNames = {
    1: "v1 (time + MAC)", 2: "v2 (DCE security)", 3: "v3 (MD5 name-based)",
    4: "v4 (random)", 5: "v5 (SHA-1 name-based)", 6: "v6 (reordered time)",
    7: "v7 (time-ordered)", 8: "v8 (custom)",
  };
  if (!versionNames[versionDigit]) {
    return { input: raw.trim(), valid: false, reason: `Unknown version digit “${versionDigit}” (expected 1–8)`, normalized };
  }
  const variantNibble = parseInt(normalized[19], 16);
  let variant;
  if (variantNibble >= 8 && variantNibble <= 11) variant = "RFC 4122 / 9562";
  else if (variantNibble >= 12 && variantNibble <= 13) variant = "Microsoft (legacy)";
  else if (variantNibble === 14) variant = "Reserved (future)";
  else variant = "NCS (legacy)";
  return { input: raw.trim(), valid: true, normalized, version: versionNames[versionDigit], variant, notes };
}

function UuidValidator() {
  const [text, setText] = useState("");
  const results = useMemo(
    () => nonEmptyLines(text).map(validateUuid).filter(Boolean),
    [text]
  );
  const validOnes = results.filter((r) => r.valid);
  const generateSample = () => {
    const make = () => {
      if (crypto?.randomUUID) return crypto.randomUUID();
      const b = crypto.getRandomValues(new Uint8Array(16));
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const h = bytesToHex(b);
      return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
    };
    setText([
      make(),
      make().toUpperCase(),
      `{${make()}}`,
      "550e8400-e29b-41d4-a716-446655440000",
      "00000000-0000-0000-0000-000000000000",
      "not-a-real-uuid",
      "550e8400e29b41d4a71644665544000", // 31 hex digits — invalid on purpose
    ].join("\n"));
  };

  return (
    <div className="widget">
      <TextArea id="mb-uuid-input" label="UUIDs to validate (one per line)" value={text} onChange={setText} placeholder={"550e8400-e29b-41d4-a716-446655440000\n{6ba7b810-9dad-11d1-80b4-00c04fd430c8}"} />
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={generateSample}>Load sample set</button>
        <CopyButton text={validOnes.map((r) => r.normalized).join("\n")} label="Copy valid (normalized)" />
        <ResetButton onClick={() => setText("")} />
      </div>
      {results.length > 0 && (
        <>
          <ResultGrid rows={[
            { value: String(results.length), label: "Checked" },
            { value: String(validOnes.length), label: "Valid" },
            { value: String(results.length - validOnes.length), label: "Invalid" },
          ]} />
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Input</th><th>Verdict</th><th>Version</th><th>Variant / notes</th></tr></thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontFamily: "var(--font-code)", fontSize: "0.85rem" }}>{r.input}</td>
                    <td>{r.valid ? "✅ Valid" : `❌ ${r.reason}`}</td>
                    <td>{r.valid ? r.version : "—"}</td>
                    <td>{r.valid ? [r.variant, ...(r.notes || [])].filter(Boolean).join(" · ") : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint">Validation checks structure only — a well-formed UUID is not proof it was generated uniquely.</p>
        </>
      )}
    </div>
  );
}

/* ───────────────── 15. Secure Random String Generator ───────────────── */

function secureRandomString(charset, length) {
  // Rejection sampling: discard bytes that would bias the distribution.
  const limit = Math.floor(256 / charset.length) * charset.length;
  let out = "";
  const buf = new Uint8Array(64);
  while (out.length < length) {
    crypto.getRandomValues(buf);
    for (const byte of buf) {
      if (byte >= limit) continue;
      out += charset[byte % charset.length];
      if (out.length >= length) break;
    }
  }
  return out;
}

function SecureRandomStringGenerator() {
  const [length, setLength] = useState("32");
  const [count, setCount] = useState("5");
  const [sets, setSets] = useState({ lower: true, upper: true, digits: true, symbols: false });
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");

  const charset = useMemo(() => {
    let cs = "";
    if (sets.lower) cs += "abcdefghijklmnopqrstuvwxyz";
    if (sets.upper) cs += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (sets.digits) cs += "0123456789";
    if (sets.symbols) cs += "!@#$%^&*()-_=+[]{};:,.<>?";
    if (excludeAmbiguous) cs = cs.replace(/[0O1lI]/g, "");
    return cs;
  }, [sets, excludeAmbiguous]);

  const len = clamp(Math.round(num(length) || 0), 1, 512);
  const entropy = charset.length > 1 ? len * Math.log2(charset.length) : 0;

  const generate = () => {
    setError("");
    if (!crypto?.getRandomValues) { setError("Cryptographic randomness is unavailable in this browser context."); return; }
    if (charset.length < 2) { setError("Select at least one character set."); return; }
    const n = clamp(Math.round(num(count) || 1), 1, 100);
    setResults(Array.from({ length: n }, () => secureRandomString(charset, len)));
  };

  useEffect(() => { generate(); /* initial batch */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = (key) => setSets((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="mb-rand-len">Length (1–512)</label>
          <input id="mb-rand-len" type="number" inputMode="numeric" min="1" max="512" value={length} onChange={(e) => setLength(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="mb-rand-count">How many (1–100)</label>
          <input id="mb-rand-count" type="number" inputMode="numeric" min="1" max="100" value={count} onChange={(e) => setCount(e.target.value)} />
        </div>
      </div>
      <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
        <legend className="field-label" style={{ fontWeight: 700, marginBottom: 7 }}>Character sets</legend>
        <div className="check-row">
          <label><input type="checkbox" checked={sets.lower} onChange={() => toggle("lower")} /> lowercase a–z</label>
          <label><input type="checkbox" checked={sets.upper} onChange={() => toggle("upper")} /> UPPERCASE A–Z</label>
          <label><input type="checkbox" checked={sets.digits} onChange={() => toggle("digits")} /> digits 0–9</label>
          <label><input type="checkbox" checked={sets.symbols} onChange={() => toggle("symbols")} /> symbols !@#$…</label>
          <label><input type="checkbox" checked={excludeAmbiguous} onChange={(e) => setExcludeAmbiguous(e.target.checked)} /> exclude look-alikes (0 O 1 l I)</label>
        </div>
      </fieldset>
      <ResultGrid rows={[
        { value: String(charset.length), label: "Characters in pool" },
        { value: `${entropy.toFixed(0)} bits`, label: "Entropy per string" },
        { value: entropy >= 128 ? "Excellent" : entropy >= 80 ? "Strong" : entropy >= 50 ? "Moderate" : "Weak", label: "Strength" },
      ]} />
      {error && <div className="error-box" role="alert">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={generate}>🎲 Generate</button>
        <CopyButton text={results.join("\n")} label="Copy all" />
        <button type="button" className="btn secondary" disabled={!results.length} onClick={() => downloadText(results.join("\n"), "random-strings.txt")}>⬇️ Download .txt</button>
        <ResetButton onClick={() => setResults([])} label="Clear" />
      </div>
      {results.length > 0 && (
        <div className="output-box mono" aria-live="polite">
          {results.map((r, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ wordBreak: "break-all" }}>{r}</span>
              <CopyButton text={r} label="Copy" />
            </div>
          ))}
        </div>
      )}
      <p className="hint">Generated with crypto.getRandomValues and rejection sampling (no modulo bias). Strings exist only in this tab — copy them before closing.</p>
    </div>
  );
}

/* ───────────────── 16. Text Fingerprint Generator ───────────────── */

function fnv1a(text, bits) {
  const bytes = new TextEncoder().encode(text);
  if (bits === 32) {
    let hash = 0x811c9dc5;
    for (const b of bytes) {
      hash ^= b;
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, "0");
  }
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  const mask = (1n << 64n) - 1n;
  for (const b of bytes) {
    hash ^= BigInt(b);
    hash = (hash * prime) & mask;
  }
  return hash.toString(16).padStart(16, "0");
}

function TextFingerprintGenerator() {
  const [text, setText] = useState("");
  const [hashes, setHashes] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setError("");
    if (!text) { setHashes(null); return; }
    const timer = setTimeout(async () => {
      try {
        const data = new TextEncoder().encode(text);
        const [sha256, sha512, sha1] = await Promise.all([
          digestHex("SHA-256", data),
          digestHex("SHA-512", data),
          digestHex("SHA-1", data),
        ]);
        if (!cancelled) {
          setHashes({ sha256, sha512, sha1, fnv32: fnv1a(text, 32), fnv64: fnv1a(text, 64), bytes: data.length });
        }
      } catch {
        if (!cancelled) setError("Hashing failed — Web Crypto needs a secure context (HTTPS or localhost).");
      }
    }, 200);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [text]);

  const fingerprint = hashes
    ? hashes.sha256.slice(0, 16).toUpperCase().match(/.{4}/g).join("-")
    : "";
  const report = hashes
    ? `Fingerprint: ${fingerprint}\nSHA-256: ${hashes.sha256}\nSHA-512: ${hashes.sha512}\nSHA-1: ${hashes.sha1}\nFNV-1a 64: ${hashes.fnv64}\nFNV-1a 32: ${hashes.fnv32}`
    : "";

  return (
    <div className="widget">
      <TextArea id="mb-fp-input" label="Text to fingerprint" value={text} onChange={setText} placeholder="Paste a document, message, config or any text…" />
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setText("HamzixTech Studio — free tools, made in Taunsa, Pakistan.")}>Load sample</button>
        <ResetButton onClick={() => setText("")} />
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {hashes && (
        <>
          <ResultGrid rows={[
            { value: fingerprint, label: "Short fingerprint" },
            { value: hashes.bytes.toLocaleString(), label: "UTF-8 bytes" },
            { value: text.length.toLocaleString(), label: "Characters" },
            { value: wordsOf(text).length.toLocaleString(), label: "Words" },
          ]} />
          <div className="table-wrap">
            <table className="data-table">
              <tbody>
                {[
                  ["SHA-256", hashes.sha256],
                  ["SHA-512", hashes.sha512],
                  ["SHA-1 (legacy)", hashes.sha1],
                  ["FNV-1a 64-bit", hashes.fnv64],
                  ["FNV-1a 32-bit", hashes.fnv32],
                ].map(([name, value]) => (
                  <tr key={name}>
                    <th style={{ width: "26%" }}>{name}</th>
                    <td style={{ fontFamily: "var(--font-code)", fontSize: "0.85rem", wordBreak: "break-all" }}>{value}</td>
                    <td style={{ width: 90 }}><CopyButton text={value} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint">One changed character produces a completely different fingerprint — that is the point. Never publish a fingerprint of a short password or PIN; it can be guessed and checked.</p>
          <div className="btn-row"><CopyButton text={report} label="Copy full report" /></div>
        </>
      )}
    </div>
  );
}

/* ───────────────── 17. File Checksum Calculator ───────────────── */

function FileChecksumCalculator() {
  const [file, setFile] = useState(null);
  const [algos, setAlgos] = useState({ "SHA-256": true, "SHA-512": false, "SHA-384": false, "SHA-1": false });
  const [results, setResults] = useState(null);
  const [expected, setExpected] = useState("");
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");

  const calculate = async (picked, chosenAlgos) => {
    const target = picked || file;
    const list = Object.keys(chosenAlgos || algos).filter((a) => (chosenAlgos || algos)[a]);
    if (!target) return;
    if (!list.length) { setError("Select at least one algorithm."); return; }
    if (!crypto?.subtle) { setError("Web Crypto is unavailable here — checksums need a secure context (HTTPS or localhost)."); return; }
    setBusy(true);
    setError("");
    setResults(null);
    try {
      setStage(`Reading ${target.name} (${fmtBytes(target.size)})…`);
      const data = await target.arrayBuffer();
      const out = {};
      for (const algo of list) {
        setStage(`Hashing with ${algo}…`);
        await new Promise((r) => setTimeout(r, 10));
        out[algo] = await digestHex(algo, data);
      }
      setResults(out);
    } catch {
      setError("Hashing failed — the file may be too large for your device's memory. Try a smaller file or a desktop browser.");
    } finally {
      setBusy(false);
      setStage("");
    }
  };

  const onFiles = ([picked]) => {
    if (!picked) return;
    setFile(picked);
    setExpected("");
    calculate(picked);
  };

  const verdict = (() => {
    if (!results || !expected.trim()) return null;
    const clean = expected.trim().toLowerCase().replace(/[^0-9a-f]/g, "");
    const matchAlgo = Object.entries(results).find(([, v]) => v === clean);
    return matchAlgo ? { ok: true, algo: matchAlgo[0] } : { ok: false };
  })();

  return (
    <div className="widget">
      <FilePicker accept="*/*" label="Choose any file to checksum" onFiles={onFiles} icon="#️⃣" />
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)} · modified {new Date(file.lastModified).toLocaleString()}</p>}
      {file && file.size > 500 * 1024 * 1024 && (
        <div className="note-box">⚠️ Files over ~500 MB are read fully into browser memory for hashing and may fail on phones or low-memory laptops.</div>
      )}
      <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
        <legend className="field-label" style={{ fontWeight: 700, marginBottom: 7 }}>Algorithms</legend>
        <div className="check-row">
          {Object.keys(algos).map((algo) => (
            <label key={algo}>
              <input
                type="checkbox"
                checked={algos[algo]}
                onChange={(e) => {
                  const next = { ...algos, [algo]: e.target.checked };
                  setAlgos(next);
                  if (file) calculate(file, next);
                }}
              /> {algo}{algo === "SHA-1" ? " (legacy)" : ""}
            </label>
          ))}
        </div>
      </fieldset>
      {busy && <p className="hint" aria-live="polite">{stage}</p>}
      {error && <div className="error-box" role="alert">{error}</div>}
      {results && (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <tbody>
                {Object.entries(results).map(([algo, value]) => (
                  <tr key={algo}>
                    <th style={{ width: "22%" }}>{algo}</th>
                    <td style={{ fontFamily: "var(--font-code)", fontSize: "0.85rem", wordBreak: "break-all" }}>{value}</td>
                    <td style={{ width: 90 }}><CopyButton text={value} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <label className="field-label" htmlFor="mb-check-expected">Expected checksum from the publisher (optional)</label>
            <input id="mb-check-expected" type="text" value={expected} placeholder="Paste the official SHA-256 to verify this file…" onChange={(e) => setExpected(e.target.value)} />
          </div>
          {verdict && (
            <div className={verdict.ok ? "success-box" : "error-box"} role="status">
              {verdict.ok
                ? `✅ Match (${verdict.algo}) — this file is identical to the publisher's copy.`
                : "❌ No match — do not run or trust this file. Re-download it from the official source and check again."}
            </div>
          )}
          <div className="btn-row">
            <CopyButton
              text={Object.entries(results).map(([a, v]) => `${v}  ${file.name} (${a})`).join("\n")}
              label="Copy checksums"
            />
            <ResetButton onClick={() => { setFile(null); setResults(null); setExpected(""); setError(""); }} />
          </div>
        </>
      )}
      <p className="hint">MD5 is intentionally not offered: it is broken for security use and browsers do not provide it. SHA-256 is the modern standard.</p>
    </div>
  );
}

/* ───────────────── 18. PEM Certificate Viewer ───────────────── */

function parsePemBlocks(text) {
  const blocks = [];
  const regex = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const type = match[1].trim();
    const body = match[2];
    const headerLines = [];
    const base64Lines = [];
    for (const line of body.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (/^[A-Za-z-]+:\s/.test(trimmed) && base64Lines.length === 0) headerLines.push(trimmed);
      else base64Lines.push(trimmed);
    }
    const base64 = base64Lines.join("");
    let bytes = null;
    let base64Valid = /^[A-Za-z0-9+/]+={0,2}$/.test(base64) && base64.length % 4 === 0;
    if (base64Valid) {
      try {
        const bin = atob(base64);
        bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      } catch {
        base64Valid = false;
      }
    }
    let derNote = "—";
    if (bytes && bytes.length > 2) {
      if (bytes[0] === 0x30) {
        let len = bytes[1];
        let headerBytes = 2;
        if (len & 0x80) {
          const lenBytes = len & 0x7f;
          len = 0;
          for (let i = 0; i < lenBytes && 2 + i < bytes.length; i++) len = len * 256 + bytes[2 + i];
          headerBytes = 2 + lenBytes;
        }
        derNote = len + headerBytes === bytes.length
          ? "DER SEQUENCE, declared length matches exactly"
          : `DER SEQUENCE, declared length ${len} vs actual ${bytes.length - headerBytes} (mismatch — possible truncation)`;
      } else {
        derNote = `First byte 0x${bytes[0].toString(16).padStart(2, "0")} — not a DER SEQUENCE (0x30), unusual for PEM content`;
      }
    }
    blocks.push({
      type, headerLines, base64Valid,
      lineCount: base64Lines.length,
      maxLineLength: base64Lines.reduce((a, l) => Math.max(a, l.length), 0),
      decodedBytes: bytes ? bytes.length : null,
      hexPreview: bytes ? [...bytes.subarray(0, 48)].map((b) => b.toString(16).padStart(2, "0")).join(" ") : "",
      derNote,
    });
  }
  return blocks;
}

// Dummy structure only (a DER SEQUENCE wrapping readable text) —
// deliberately not a real certificate, so the sample can never be
// mistaken for valid key material.
const PEM_SAMPLE = `-----BEGIN CERTIFICATE-----
MCgCAQJEdW1teSBzYW1wbGUgLSBub3QgYSByZWFsIGNlcnRpZmljYXRl
-----END CERTIFICATE-----`;

function PemCertificateViewer() {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const blocks = useMemo(() => (text.trim() ? parsePemBlocks(text) : []), [text]);
  const hasBegin = /-----BEGIN /.test(text);

  const onFiles = async ([picked]) => {
    if (!picked) return;
    setError("");
    if (picked.size > 2 * 1024 * 1024) {
      setError("That file is over 2 MB — PEM files are normally a few KB. Check you picked the right file.");
      return;
    }
    try {
      setText(await picked.text());
    } catch {
      setError("Could not read that file as text.");
    }
  };

  const summary = blocks.length
    ? blocks.map((b, i) =>
        `Block ${i + 1}: ${b.type}\n  Base64 valid: ${b.base64Valid ? "yes" : "NO"}\n  Decoded size: ${b.decodedBytes ?? "—"} bytes\n  Structure: ${b.derNote}`
      ).join("\n")
    : "";

  return (
    <div className="widget">
      <div className="note-box">
        ℹ️ Structural inspection only: this viewer checks PEM block types, Base64 validity and DER framing. It does <strong>not</strong> verify signatures, certificate chains, expiry or trust. Nothing you paste is uploaded.
      </div>
      <FilePicker accept=".pem,.crt,.cer,.key,.txt" label="Open a .pem / .crt / .key file" onFiles={onFiles} icon="📜" />
      <TextArea id="mb-pem-input" label="…or paste PEM text" value={text} onChange={setText} placeholder={"-----BEGIN CERTIFICATE-----\nMIIB…\n-----END CERTIFICATE-----"} />
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setText(PEM_SAMPLE)}>Load dummy sample (not a real certificate)</button>
        <CopyButton text={summary} label="Copy summary" />
        <ResetButton onClick={() => { setText(""); setError(""); }} />
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {text.trim() && blocks.length === 0 && (
        <div className="error-box" role="alert">
          {hasBegin
            ? "Found a BEGIN line but no complete matching END line — the PEM block looks truncated or the type names do not match."
            : "No PEM blocks found. Expected text between -----BEGIN …----- and -----END …----- markers."}
        </div>
      )}
      {blocks.map((b, i) => (
        <div key={i}>
          <p className="widget-h3" style={{ margin: "0 0 8px" }}>Block {i + 1}: {b.type}</p>
          <div className="table-wrap">
            <table className="data-table">
              <tbody>
                <tr><th style={{ width: "34%" }}>Base64 valid</th><td>{b.base64Valid ? "✅ Yes" : "❌ No — invalid characters or padding"}</td></tr>
                <tr><th>Decoded DER size</th><td>{b.decodedBytes !== null ? `${b.decodedBytes.toLocaleString()} bytes` : "—"}</td></tr>
                <tr><th>Base64 lines</th><td>{b.lineCount} (longest {b.maxLineLength} chars{b.maxLineLength > 64 ? " — over the usual 64" : ""})</td></tr>
                {b.headerLines.length > 0 && <tr><th>PEM headers</th><td>{b.headerLines.join("; ")}</td></tr>}
                <tr><th>DER structure</th><td>{b.derNote}</td></tr>
                {b.hexPreview && (
                  <tr>
                    <th>Hex preview (first 48 bytes)</th>
                    <td style={{ fontFamily: "var(--font-code)", fontSize: "0.82rem", wordBreak: "break-all" }}>{b.hexPreview}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      {blocks.length > 1 && (
        <p className="hint">This file contains {blocks.length} blocks — typical of a certificate bundle (your certificate plus intermediates).</p>
      )}
    </div>
  );
}

/* ───────────────── 19. Speaking Time Calculator ───────────────── */

const SPEAKING_PACES = [
  ["Slow narration / ESL", 110],
  ["Presentation", 140],
  ["Conversation", 155],
  ["Audiobook", 160],
  ["Fast delivery", 180],
];

function SpeakingTimeCalculator() {
  const [text, setText] = useState("");
  const [wpm, setWpm] = useState(140);
  const [targetMinutes, setTargetMinutes] = useState("5");

  const stats = useMemo(() => {
    const words = wordsOf(text).length;
    const sentences = sentencesOf(text).length;
    const commas = (text.match(/[,;:]/g) || []).length;
    // Natural pauses: ~0.45s per sentence end, ~0.2s per comma/clause.
    const pauseSeconds = sentences * 0.45 + commas * 0.2;
    return { words, sentences, commas, pauseSeconds, chars: text.length };
  }, [text]);

  const timeAt = (pace) => (stats.words / pace) * 60 + stats.pauseSeconds;
  const target = num(targetMinutes);
  const wordsForTarget = Number.isFinite(target) && target > 0 ? Math.round(target * wpm) : null;
  const requiredWpm = Number.isFinite(target) && target > 0 && stats.words > 0
    ? Math.round(stats.words / target)
    : null;

  return (
    <div className="widget">
      <TextArea id="mb-speak-input" label="Speech, script or presentation text" value={text} onChange={setText} placeholder="Paste the words you plan to say…" />
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="mb-speak-pace">Speaking pace: {wpm} words/minute</label>
          <input id="mb-speak-pace" type="range" min={80} max={220} step={5} value={wpm} onChange={(e) => setWpm(Number(e.target.value))} />
          <div className="btn-row" style={{ marginTop: 4 }}>
            {SPEAKING_PACES.map(([name, pace]) => (
              <button key={name} type="button" className={`chip${wpm === pace ? " active" : ""}`} onClick={() => setWpm(pace)}>
                {name} · {pace}
              </button>
            ))}
          </div>
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="mb-speak-target">Target duration (minutes)</label>
          <input id="mb-speak-target" type="number" inputMode="decimal" min="0.1" step="0.5" value={targetMinutes} onChange={(e) => setTargetMinutes(e.target.value)} />
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setText(
          "Assalam-o-Alaikum everyone, and thank you for being here today. In the next few minutes I want to share three simple ideas that changed how our small team works. First, we stopped chasing every new tool and mastered the ones we already had. Second, we wrote everything down, so knowledge never lived in only one person's head. And third, we shipped small improvements every single week instead of waiting for one perfect launch. None of this cost money. It only cost consistency, and that is something every one of us can afford."
        )}>Load sample speech</button>
        <ResetButton onClick={() => setText("")} />
      </div>
      {stats.words > 0 && (
        <>
          <ResultGrid rows={[
            { value: fmtClock(timeAt(wpm), 0), label: `Speaking time @ ${wpm} wpm` },
            { value: stats.words.toLocaleString(), label: "Words" },
            { value: String(stats.sentences), label: "Sentences" },
            { value: `${stats.pauseSeconds.toFixed(0)}s`, label: "Pause allowance" },
          ]} />
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Pace</th><th>Words/min</th><th>Time for this text</th></tr></thead>
              <tbody>
                {SPEAKING_PACES.map(([name, pace]) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>{pace}</td>
                    <td>{fmtClock(timeAt(pace), 0)} ({fmtDuration(timeAt(pace))})</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {wordsForTarget !== null && (
            <div className="note-box">
              🎯 For a {target}-minute slot at {wpm} wpm, aim for about <strong>{wordsForTarget.toLocaleString()} words</strong>.
              {stats.words > 0 && requiredWpm !== null && (
                <> Your current text would need <strong>{requiredWpm} wpm</strong> to fit — {requiredWpm > 180 ? "too fast to sound natural; cut words instead." : requiredWpm < 100 ? "very slow; you have room to add material." : "a comfortable pace."}</>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ───────────────── 20. Text Similarity Checker ───────────────── */

function levenshteinRatio(a, b) {
  if (!a.length && !b.length) return 1;
  if (!a.length || !b.length) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    prev = curr;
  }
  return 1 - prev[b.length] / Math.max(a.length, b.length);
}

function TextSimilarityChecker() {
  const [textA, setTextA] = useState("");
  const [textB, setTextB] = useState("");

  const result = useMemo(() => {
    const wordsA = wordsOf(textA);
    const wordsB = wordsOf(textB);
    if (!wordsA.length || !wordsB.length) return null;
    const setA = new Set(wordsA);
    const setB = new Set(wordsB);
    const shared = [...setA].filter((w) => setB.has(w));
    const union = new Set([...setA, ...setB]).size;
    const jaccard = shared.length / union;
    // Cosine over word frequencies
    const freq = (words) => {
      const m = new Map();
      for (const w of words) m.set(w, (m.get(w) || 0) + 1);
      return m;
    };
    const fa = freq(wordsA);
    const fb = freq(wordsB);
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (const [w, c] of fa) { normA += c * c; if (fb.has(w)) dot += c * fb.get(w); }
    for (const c of fb.values()) normB += c * c;
    const cosine = dot / (Math.sqrt(normA) * Math.sqrt(normB));
    // Dice over character bigrams
    const bigrams = (s) => {
      const clean = s.toLowerCase().replace(/\s+/g, " ").trim();
      const set = new Map();
      for (let i = 0; i < clean.length - 1; i++) {
        const bg = clean.slice(i, i + 2);
        set.set(bg, (set.get(bg) || 0) + 1);
      }
      return set;
    };
    const ba = bigrams(textA);
    const bb = bigrams(textB);
    let overlap = 0;
    let totalA = 0;
    let totalB = 0;
    for (const [bg, c] of ba) { totalA += c; if (bb.has(bg)) overlap += Math.min(c, bb.get(bg)); }
    for (const c of bb.values()) totalB += c;
    const dice = totalA + totalB > 0 ? (2 * overlap) / (totalA + totalB) : 0;
    // Edit distance only when affordable
    const edit = textA.length <= 2000 && textB.length <= 2000
      ? levenshteinRatio(textA.toLowerCase(), textB.toLowerCase())
      : null;
    const scores = [jaccard, cosine, dice, ...(edit !== null ? [edit] : [])];
    const average = scores.reduce((a, b) => a + b, 0) / scores.length;
    const sharedWithCounts = shared
      .map((w) => ({ word: w, a: fa.get(w), b: fb.get(w) }))
      .sort((x, y) => Math.min(y.a, y.b) - Math.min(x.a, x.b));
    return { jaccard, cosine, dice, edit, average, sharedWithCounts, wordsA: wordsA.length, wordsB: wordsB.length };
  }, [textA, textB]);

  const verdict = result
    ? result.average >= 0.9 ? "Nearly identical"
      : result.average >= 0.7 ? "Very similar"
        : result.average >= 0.45 ? "Moderately similar"
          : result.average >= 0.2 ? "Slightly similar"
            : "Mostly unrelated"
    : "";
  const pct = (v) => `${(v * 100).toFixed(1)}%`;

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <TextArea id="mb-sim-a" label="Text A" value={textA} onChange={setTextA} placeholder="Paste the first text…" />
        </div>
        <div className="grow">
          <TextArea id="mb-sim-b" label="Text B" value={textB} onChange={setTextB} placeholder="Paste the second text…" />
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => {
          setTextA("The quick brown fox jumps over the lazy dog near the river bank every morning.");
          setTextB("Every morning, a quick brown fox leaps over the lazy dog by the river bank.");
        }}>Load sample pair</button>
        <ResetButton onClick={() => { setTextA(""); setTextB(""); }} />
      </div>
      {result && (
        <>
          <ResultGrid rows={[
            { value: pct(result.average), label: `Overall — ${verdict}` },
            { value: pct(result.jaccard), label: "Jaccard (word sets)" },
            { value: pct(result.cosine), label: "Cosine (word frequency)" },
            { value: pct(result.dice), label: "Dice (character pairs)" },
            { value: result.edit !== null ? pct(result.edit) : "skipped", label: "Edit-distance ratio" },
          ]} />
          {result.edit === null && <p className="hint">Edit distance is skipped above 2,000 characters per text to keep the page responsive; the other scores cover long documents well.</p>}
          <p className="hint">
            Text A: {result.wordsA.toLocaleString()} words · Text B: {result.wordsB.toLocaleString()} words · {result.sharedWithCounts.length} distinct words in common.
          </p>
          {result.sharedWithCounts.length > 0 && (
            <div className="output-box">
              <strong>Shared words (count in A / B):</strong>{" "}
              {result.sharedWithCounts.slice(0, 60).map((s) => `${s.word} (${s.a}/${s.b})`).join(", ")}
              {result.sharedWithCounts.length > 60 ? ` …and ${result.sharedWithCounts.length - 60} more` : ""}
            </div>
          )}
          <div className="btn-row">
            <CopyButton
              text={`Similarity: ${pct(result.average)} (${verdict})\nJaccard: ${pct(result.jaccard)}\nCosine: ${pct(result.cosine)}\nDice: ${pct(result.dice)}${result.edit !== null ? `\nEdit-distance ratio: ${pct(result.edit)}` : ""}`}
              label="Copy scores"
            />
          </div>
        </>
      )}
    </div>
  );
}

/* ───────────────── 21. Text Repetition Analyzer ───────────────── */

function TextRepetitionAnalyzer() {
  const [text, setText] = useState("");
  const [ignoreStop, setIgnoreStop] = useState(true);

  const result = useMemo(() => {
    const words = wordsOf(text);
    if (words.length < 5) return null;
    const freq = wordFreq(text, { ignoreStop });
    const counted = freq.reduce((a, f) => a + f.count, 0);
    const repeatedWords = freq.filter((f) => f.count > 1);
    const repetitionPct = counted > 0
      ? (repeatedWords.reduce((a, f) => a + (f.count - 1), 0) / counted) * 100
      : 0;
    // Repeated phrases (2–4 grams), ignoring all-stop-word phrases
    const phrases = [];
    for (let n = 2; n <= 4; n++) {
      const counts = new Map();
      for (let i = 0; i + n <= words.length; i++) {
        const gram = words.slice(i, i + n);
        if (ignoreStop && gram.every((w) => STOP_WORDS.has(w))) continue;
        const key = gram.join(" ");
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      for (const [phrase, count] of counts) {
        if (count > 1) phrases.push({ phrase, count, n });
      }
    }
    phrases.sort((a, b) => b.n - a.n || b.count - a.count);
    // Duplicate sentences
    const sentenceCounts = new Map();
    for (const s of sentencesOf(text)) {
      const key = s.toLowerCase().replace(/\s+/g, " ").trim();
      if (key.length < 10) continue;
      sentenceCounts.set(key, (sentenceCounts.get(key) || 0) + 1);
    }
    const duplicateSentences = [...sentenceCounts.entries()]
      .filter(([, c]) => c > 1)
      .map(([sentence, count]) => ({ sentence, count }));
    return { words: words.length, freq, counted, repetitionPct, phrases: phrases.slice(0, 15), duplicateSentences };
  }, [text, ignoreStop]);

  const report = result
    ? [
        `Repetition report: ${result.words} words, repetition score ${result.repetitionPct.toFixed(1)}%`,
        "Top repeated words: " + result.freq.filter((f) => f.count > 1).slice(0, 15).map((f) => `${f.word} ×${f.count}`).join(", "),
        ...(result.phrases.length ? ["Repeated phrases: " + result.phrases.map((p) => `“${p.phrase}” ×${p.count}`).join(", ")] : []),
        ...(result.duplicateSentences.length ? [`Duplicate sentences: ${result.duplicateSentences.length}`] : []),
      ].join("\n")
    : "";

  return (
    <div className="widget">
      <TextArea id="mb-rep-input" label="Text to analyze for repetition" value={text} onChange={setText} placeholder="Paste your draft…" />
      <div className="check-row">
        <label>
          <input type="checkbox" checked={ignoreStop} onChange={(e) => setIgnoreStop(e.target.checked)} />
          Ignore common stop words (the, and, of…)
        </label>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setText(
          "Good design is simple design. When design is simple, users understand the design quickly. Simple design removes confusion, and simple design builds trust. Trust grows when every screen feels simple, every button feels simple, and every message stays simple. Good design is simple design, and simple design wins."
        )}>Load sample</button>
        <ResetButton onClick={() => setText("")} />
      </div>
      {result && (
        <>
          <ResultGrid rows={[
            { value: result.words.toLocaleString(), label: "Total words" },
            { value: `${result.repetitionPct.toFixed(1)}%`, label: "Repetition score" },
            { value: result.freq.length.toLocaleString(), label: ignoreStop ? "Distinct words (filtered)" : "Distinct words" },
            { value: String(result.duplicateSentences.length), label: "Duplicate sentences" },
          ]} />
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Word</th><th>Count</th><th>Share</th><th aria-label="Share bar" /></tr></thead>
              <tbody>
                {result.freq.slice(0, 15).map((f) => (
                  <tr key={f.word}>
                    <td>{f.word}</td>
                    <td>{f.count}</td>
                    <td>{((f.count / result.counted) * 100).toFixed(1)}%</td>
                    <td style={{ minWidth: 110 }}>
                      <div className="strength-track" aria-hidden="true">
                        <div className="strength-fill" style={{ width: `${clamp((f.count / result.freq[0].count) * 100, 0, 100)}%`, background: "var(--accent-solid)" }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {result.phrases.length > 0 && (
            <div className="output-box">
              <strong>Repeated phrases:</strong>{" "}
              {result.phrases.map((p) => `“${p.phrase}” ×${p.count}`).join(" · ")}
            </div>
          )}
          {result.duplicateSentences.length > 0 && (
            <div className="note-box">
              ⚠️ Duplicate sentences: {result.duplicateSentences.map((d) => `“${d.sentence}” ×${d.count}`).join(" · ")}
            </div>
          )}
          <div className="btn-row"><CopyButton text={report} label="Copy report" /></div>
        </>
      )}
    </div>
  );
}

/* ───────────────── 22. Paragraph Statistics Analyzer ───────────────── */

function ParagraphStatisticsAnalyzer() {
  const [text, setText] = useState("");
  const result = useMemo(() => {
    const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    if (!paragraphs.length) return null;
    const rows = paragraphs.map((p, i) => {
      const words = wordsOf(p).length;
      const sentences = Math.max(1, sentencesOf(p).length);
      return {
        index: i + 1, words, chars: p.length, sentences,
        avgSentence: words / sentences,
        readingSec: (words / 220) * 60,
        preview: p.replace(/\s+/g, " ").slice(0, 70),
      };
    });
    const totalWords = rows.reduce((a, r) => a + r.words, 0);
    const longest = rows.reduce((a, r) => (r.words > a.words ? r : a), rows[0]);
    const shortest = rows.reduce((a, r) => (r.words < a.words ? r : a), rows[0]);
    return {
      rows, totalWords,
      avgWords: totalWords / rows.length,
      longest, shortest,
      readingSec: (totalWords / 220) * 60,
      speakingSec: (totalWords / 145) * 60,
    };
  }, [text]);

  const csv = result
    ? "paragraph,words,characters,sentences,avg_sentence_words\n" +
      result.rows.map((r) => `${r.index},${r.words},${r.chars},${r.sentences},${r.avgSentence.toFixed(1)}`).join("\n")
    : "";

  return (
    <div className="widget">
      <TextArea id="mb-para-input" label="Document (blank line between paragraphs)" value={text} onChange={setText} placeholder={"First paragraph…\n\nSecond paragraph…"} />
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setText(
          "Small businesses in Pakistan are moving online faster than ever. A simple website with clear prices and a WhatsApp button often beats a fancy brochure that nobody reads.\n\nThe biggest mistake is waiting for perfection. Owners delay for months over a logo colour while competitors collect orders with a basic page. Launching early and improving weekly almost always wins.\n\nStart today.\n\nOnce the basics work, add online payments, then delivery tracking, then loyalty offers. Each step should solve a real customer problem before the next one begins, otherwise the project becomes an expensive hobby instead of a sales channel."
        )}>Load sample document</button>
        <ResetButton onClick={() => setText("")} />
      </div>
      {result && (
        <>
          <ResultGrid rows={[
            { value: String(result.rows.length), label: "Paragraphs" },
            { value: result.totalWords.toLocaleString(), label: "Total words" },
            { value: fmt(result.avgWords, 0), label: "Avg words / paragraph" },
            { value: `#${result.longest.index} (${result.longest.words}w)`, label: "Longest paragraph" },
            { value: `#${result.shortest.index} (${result.shortest.words}w)`, label: "Shortest paragraph" },
            { value: fmtDuration(result.readingSec), label: "Reading time" },
          ]} />
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>#</th><th>Starts with</th><th>Words</th><th>Sentences</th><th>Avg sentence</th><th>Read</th></tr></thead>
              <tbody>
                {result.rows.map((r) => (
                  <tr key={r.index}>
                    <td>{r.index}{r.words > 200 ? " ⚠️" : ""}</td>
                    <td>{r.preview}…</td>
                    <td>{r.words}</td>
                    <td>{r.sentences}</td>
                    <td>{r.avgSentence.toFixed(1)} words</td>
                    <td>{fmtDuration(r.readingSec)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint">⚠️ marks paragraphs over 200 words — on the web, consider splitting them. Speaking time for the whole document: about {fmtDuration(result.speakingSec)}.</p>
          <div className="btn-row">
            <button type="button" className="btn secondary" onClick={() => downloadText(csv, "paragraph-statistics.csv", "text/csv;charset=utf-8")}>⬇️ Download CSV</button>
          </div>
        </>
      )}
    </div>
  );
}

/* ───────────────── 23. Sentence Structure Analyzer ───────────────── */

function SentenceStructureAnalyzer() {
  const [text, setText] = useState("");
  const [sortLongest, setSortLongest] = useState(false);
  const result = useMemo(() => {
    const sentences = sentencesOf(text);
    if (!sentences.length) return null;
    const passivePattern = /\b(am|is|are|was|were|be|been|being|get|gets|got)\b\s+(\w+ly\s+)?(\w+(ed|en))\b/i;
    const rows = sentences.map((s, i) => {
      const words = wordsOf(s).length;
      const type = /\?\s*["'”’)]*$/.test(s) ? "Question"
        : /!\s*["'”’)]*$/.test(s) ? "Exclamation" : "Statement";
      return {
        index: i + 1, text: s, words, type,
        fragment: words > 0 && words < 4,
        runOn: words > 30,
        passiveGuess: passivePattern.test(s),
      };
    });
    const counts = rows.map((r) => r.words);
    const total = counts.reduce((a, b) => a + b, 0);
    return {
      rows,
      avg: total / rows.length,
      min: Math.min(...counts),
      max: Math.max(...counts),
      questions: rows.filter((r) => r.type === "Question").length,
      exclamations: rows.filter((r) => r.type === "Exclamation").length,
      fragments: rows.filter((r) => r.fragment).length,
      runOns: rows.filter((r) => r.runOn).length,
      passive: rows.filter((r) => r.passiveGuess).length,
      commas: (text.match(/,/g) || []).length,
      semicolons: (text.match(/;/g) || []).length,
      dashes: (text.match(/[—–-]{1,2}/g) || []).length,
    };
  }, [text]);

  const displayRows = result
    ? (sortLongest ? [...result.rows].sort((a, b) => b.words - a.words) : result.rows)
    : [];

  return (
    <div className="widget">
      <TextArea id="mb-sent-input" label="Text to analyze sentence by sentence" value={text} onChange={setText} placeholder="Paste a paragraph, essay or article…" />
      <div className="check-row">
        <label>
          <input type="checkbox" checked={sortLongest} onChange={(e) => setSortLongest(e.target.checked)} />
          Sort longest first
        </label>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setText(
          "Why do so many small shops delay going online? The answer is usually fear, not cost. A basic website was built by our team in two days, and orders started arriving within a week! Because the owner kept waiting for a perfect logo, perfect photos and a perfect price list that would somehow satisfy every possible customer in every possible city, the launch slipped by four months. Start small. Improve weekly. That rhythm beats perfection every single time."
        )}>Load sample</button>
        <ResetButton onClick={() => setText("")} />
      </div>
      {result && (
        <>
          <ResultGrid rows={[
            { value: String(result.rows.length), label: "Sentences" },
            { value: `${result.avg.toFixed(1)} words`, label: "Average length" },
            { value: `${result.min}–${result.max}`, label: "Shortest–longest" },
            { value: String(result.questions), label: "Questions" },
            { value: String(result.runOns), label: "Over 30 words" },
            { value: String(result.fragments), label: "Fragments (<4 words)" },
          ]} />
          <p className="hint">
            Punctuation: {result.commas} commas · {result.semicolons} semicolons · {result.exclamations} exclamations.
            Possible passive voice in {result.passive} sentence{result.passive === 1 ? "" : "s"} — a pattern heuristic (“be” + past participle), so treat it as a prompt to re-read, not a verdict.
          </p>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>#</th><th>Sentence</th><th>Words</th><th>Type</th><th>Flags</th></tr></thead>
              <tbody>
                {displayRows.map((r) => (
                  <tr key={r.index}>
                    <td>{r.index}</td>
                    <td>{r.text}</td>
                    <td>{r.words}</td>
                    <td>{r.type}</td>
                    <td>
                      {[r.runOn ? "⚠️ long" : "", r.fragment ? "fragment" : "", r.passiveGuess ? "passive?" : ""].filter(Boolean).join(", ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

/* ───────────────── 24. Filename Sanitizer ───────────────── */

const WINDOWS_RESERVED = new Set([
  "con", "prn", "aux", "nul",
  ...Array.from({ length: 9 }, (_, i) => `com${i + 1}`),
  ...Array.from({ length: 9 }, (_, i) => `lpt${i + 1}`),
]);

function sanitizeFilename(name, options) {
  const { spaceStyle, lowercase, stripAccents, keepUnicode, maxLength } = options;
  const trimmed = name.trim();
  const dot = trimmed.lastIndexOf(".");
  let base = dot > 0 ? trimmed.slice(0, dot) : trimmed;
  let ext = dot > 0 ? trimmed.slice(dot + 1) : "";
  const clean = (s, isExt) => {
    let out = s;
    if (stripAccents) out = out.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    // Dots inside the base name confuse extensions (and trailing dots
    // are illegal on Windows), so they become separators.
    if (!isExt) out = out.replace(/\./g, " ");
    // Characters illegal on Windows/macOS/Linux or unsafe in URLs/shells
    out = out.replace(/[/\\?%*:|"<>#&{}$!'@+=`~^()[\];,]/g, " ");
    if (!keepUnicode) out = out.replace(/[^\x20-\x7E]/g, " ");
    out = out.replace(/\s+/g, " ").trim();
    if (!isExt) {
      if (spaceStyle === "dash") out = out.replace(/ /g, "-");
      else if (spaceStyle === "underscore") out = out.replace(/ /g, "_");
      else if (spaceStyle === "remove") out = out.replace(/ /g, "");
    } else {
      out = out.replace(/ /g, "");
    }
    out = out.replace(/[-_]{2,}/g, (m) => m[0]).replace(/^[-_.]+|[-_.]+$/g, "");
    return out;
  };
  base = clean(base, false);
  ext = clean(ext, true);
  if (lowercase) { base = base.toLowerCase(); ext = ext.toLowerCase(); }
  if (!base) base = "file";
  if (WINDOWS_RESERVED.has(base.toLowerCase())) base = `${base}-file`;
  const suffix = ext ? `.${ext}` : "";
  if (base.length + suffix.length > maxLength) {
    base = base.slice(0, Math.max(1, maxLength - suffix.length)).replace(/[-_. ]+$/, "");
  }
  return base + suffix;
}

function FilenameSanitizer() {
  const [text, setText] = useState("");
  const [spaceStyle, setSpaceStyle] = useState("dash");
  const [lowercase, setLowercase] = useState(true);
  const [stripAccents, setStripAccents] = useState(true);
  const [keepUnicode, setKeepUnicode] = useState(false);
  const [maxLength, setMaxLength] = useState("100");

  const options = {
    spaceStyle, lowercase, stripAccents, keepUnicode,
    maxLength: clamp(Math.round(num(maxLength) || 100), 10, 255),
  };
  const rows = nonEmptyLines(text).map((original) => ({
    original,
    cleaned: sanitizeFilename(original, options),
  }));
  const changed = rows.filter((r) => r.original !== r.cleaned).length;

  return (
    <div className="widget">
      <TextArea id="mb-fname-input" label="Filenames (one per line)" value={text} onChange={setText} placeholder={"My Résumé (Final) v2!!.PDF\nCON.txt\nWhatsApp Image 2026-12-16 at 10.30.45 AM.jpeg"} />
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="mb-fname-space">Spaces become</label>
          <select id="mb-fname-space" value={spaceStyle} onChange={(e) => setSpaceStyle(e.target.value)}>
            <option value="dash">Hyphens (web-friendly)</option>
            <option value="underscore">Underscores</option>
            <option value="keep">Keep spaces</option>
            <option value="remove">Remove spaces</option>
          </select>
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="mb-fname-max">Max length (characters)</label>
          <input id="mb-fname-max" type="number" inputMode="numeric" min="10" max="255" value={maxLength} onChange={(e) => setMaxLength(e.target.value)} />
        </div>
      </div>
      <div className="check-row">
        <label><input type="checkbox" checked={lowercase} onChange={(e) => setLowercase(e.target.checked)} /> lowercase</label>
        <label><input type="checkbox" checked={stripAccents} onChange={(e) => setStripAccents(e.target.checked)} /> strip accents (é → e)</label>
        <label><input type="checkbox" checked={keepUnicode} onChange={(e) => setKeepUnicode(e.target.checked)} /> keep Urdu/Arabic &amp; other Unicode letters</label>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setText([
          "My Résumé (Final) v2!!.PDF",
          "CON.txt",
          "WhatsApp Image 2026-12-16 at 10.30.45 AM.jpeg",
          "Q3 Report: Sales & Marketing?.xlsx",
          "میری رپورٹ 2026.docx",
          "  trailing dots and spaces...  .png",
        ].join("\n"))}>Load sample list</button>
        <CopyButton text={rows.map((r) => r.cleaned).join("\n")} label="Copy cleaned names" />
        <button type="button" className="btn secondary" disabled={!rows.length} onClick={() => downloadText(rows.map((r) => r.cleaned).join("\n"), "sanitized-filenames.txt")}>⬇️ Download .txt</button>
        <ResetButton onClick={() => setText("")} />
      </div>
      {rows.length > 0 && (
        <>
          <p className="hint" aria-live="polite">{rows.length} name{rows.length > 1 ? "s" : ""} processed · {changed} changed · {rows.length - changed} already clean.</p>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Original</th><th>Sanitized</th></tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td style={{ wordBreak: "break-all" }}>{r.original}</td>
                    <td style={{ wordBreak: "break-all", fontFamily: "var(--font-code)", fontSize: "0.9rem" }}>{r.cleaned}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

/* ───────────────── shared list comparison ───────────────── */

function parseList(text, { caseInsensitive, trim }) {
  return linesOf(text)
    .map((l) => (trim ? l.trim() : l))
    .filter((l) => l.length > 0)
    .map((display) => ({ display, key: caseInsensitive ? display.toLowerCase() : display }));
}

function compareLists(textA, textB, options) {
  const a = parseList(textA, options);
  const b = parseList(textB, options);
  const countBy = (list) => {
    const m = new Map();
    for (const item of list) {
      if (!m.has(item.key)) m.set(item.key, { display: item.display, count: 0 });
      m.get(item.key).count++;
    }
    return m;
  };
  const mapA = countBy(a);
  const mapB = countBy(b);
  const onlyA = [];
  const onlyB = [];
  const common = [];
  for (const [key, entry] of mapA) {
    const inB = mapB.get(key);
    if (!inB) {
      onlyA.push({ display: entry.display, count: options.countDuplicates ? entry.count : 1 });
    } else {
      common.push({
        display: entry.display,
        count: options.countDuplicates ? Math.min(entry.count, inB.count) : 1,
        countA: entry.count, countB: inB.count,
      });
      if (options.countDuplicates && entry.count > inB.count) {
        onlyA.push({ display: entry.display, count: entry.count - inB.count });
      }
    }
  }
  for (const [key, entry] of mapB) {
    const inA = mapA.get(key);
    if (!inA) {
      onlyB.push({ display: entry.display, count: options.countDuplicates ? entry.count : 1 });
    } else if (options.countDuplicates && entry.count > inA.count) {
      onlyB.push({ display: entry.display, count: entry.count - inA.count });
    }
  }
  return { a, b, onlyA, onlyB, common };
}

const expandItems = (items) =>
  items.flatMap((item) => Array.from({ length: item.count }, () => item.display));

function ListInputs({ idPrefix, textA, setTextA, textB, setTextB, labelA = "List A (one item per line)", labelB = "List B (one item per line)" }) {
  return (
    <div className="row">
      <div className="grow">
        <TextArea id={`${idPrefix}-a`} label={labelA} value={textA} onChange={setTextA} placeholder={"apple\nbanana\nmango"} />
      </div>
      <div className="grow">
        <TextArea id={`${idPrefix}-b`} label={labelB} value={textB} onChange={setTextB} placeholder={"banana\norange\nmango"} />
      </div>
    </div>
  );
}

function ListOptions({ caseInsensitive, setCaseInsensitive, countDuplicates, setCountDuplicates }) {
  return (
    <div className="check-row">
      <label>
        <input type="checkbox" checked={caseInsensitive} onChange={(e) => setCaseInsensitive(e.target.checked)} />
        Case-insensitive matching
      </label>
      <label>
        <input type="checkbox" checked={countDuplicates} onChange={(e) => setCountDuplicates(e.target.checked)} />
        Count duplicates (quantities matter)
      </label>
    </div>
  );
}

/* ───────────────── 25. List Difference Checker ───────────────── */

function ListDifferenceChecker() {
  const [textA, setTextA] = useState("");
  const [textB, setTextB] = useState("");
  const [caseInsensitive, setCaseInsensitive] = useState(true);
  const [countDuplicates, setCountDuplicates] = useState(false);
  const result = useMemo(
    () => (textA.trim() || textB.trim()
      ? compareLists(textA, textB, { caseInsensitive, countDuplicates, trim: true })
      : null),
    [textA, textB, caseInsensitive, countDuplicates]
  );

  const section = (title, items) => (
    <div className="grow">
      <label className="field-label">{title} ({expandItems(items).length})</label>
      <div className="output-box" style={{ maxHeight: 260, overflowY: "auto" }}>
        {items.length
          ? items.map((item) => (item.count > 1 ? `${item.display} ×${item.count}` : item.display)).join("\n")
          : "— none —"}
      </div>
      <div className="btn-row" style={{ marginTop: 8 }}>
        <CopyButton text={expandItems(items).join("\n")} label="Copy" />
      </div>
    </div>
  );

  return (
    <div className="widget">
      <ListInputs idPrefix="mb-diff" textA={textA} setTextA={setTextA} textB={textB} setTextB={setTextB} />
      <ListOptions caseInsensitive={caseInsensitive} setCaseInsensitive={setCaseInsensitive} countDuplicates={countDuplicates} setCountDuplicates={setCountDuplicates} />
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => {
          setTextA(["Ali", "Fatima", "Usman", "Ayesha", "Bilal", "Zainab"].join("\n"));
          setTextB(["fatima", "Usman", "Hassan", "Ayesha", "Maryam"].join("\n"));
        }}>Load sample lists</button>
        <ResetButton onClick={() => { setTextA(""); setTextB(""); }} />
      </div>
      {result && (
        <>
          <ResultGrid rows={[
            { value: String(result.a.length), label: "Items in A" },
            { value: String(result.b.length), label: "Items in B" },
            { value: String(expandItems(result.onlyA).length), label: "Only in A" },
            { value: String(expandItems(result.onlyB).length), label: "Only in B" },
            { value: String(expandItems(result.common).length), label: "In both" },
          ]} />
          <div className="row">
            {section("Only in A", result.onlyA)}
            {section("Only in B", result.onlyB)}
            {section("In both", result.common)}
          </div>
        </>
      )}
    </div>
  );
}

/* ───────────────── 26. List Intersection Tool ───────────────── */

function ListIntersectionTool() {
  const [textA, setTextA] = useState("");
  const [textB, setTextB] = useState("");
  const [caseInsensitive, setCaseInsensitive] = useState(true);
  const [countDuplicates, setCountDuplicates] = useState(false);
  const result = useMemo(
    () => (textA.trim() && textB.trim()
      ? compareLists(textA, textB, { caseInsensitive, countDuplicates, trim: true })
      : null),
    [textA, textB, caseInsensitive, countDuplicates]
  );
  const commonExpanded = result ? expandItems(result.common) : [];
  const overlapPct = result && Math.min(result.a.length, result.b.length) > 0
    ? (commonExpanded.length / Math.min(result.a.length, result.b.length)) * 100
    : 0;

  return (
    <div className="widget">
      <ListInputs idPrefix="mb-inter" textA={textA} setTextA={setTextA} textB={textB} setTextB={setTextB} />
      <ListOptions caseInsensitive={caseInsensitive} setCaseInsensitive={setCaseInsensitive} countDuplicates={countDuplicates} setCountDuplicates={setCountDuplicates} />
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => {
          setTextA(["React", "Laravel", "MySQL", "Tailwind", "Docker", "Git"].join("\n"));
          setTextB(["Vue", "Laravel", "PostgreSQL", "Tailwind", "Git", "Figma"].join("\n"));
        }}>Load sample (skills)</button>
        <ResetButton onClick={() => { setTextA(""); setTextB(""); }} />
      </div>
      {result && (
        <>
          <ResultGrid rows={[
            { value: String(commonExpanded.length), label: "Common items" },
            { value: `${overlapPct.toFixed(0)}%`, label: "Overlap of smaller list" },
            { value: String(result.a.length), label: "Items in A" },
            { value: String(result.b.length), label: "Items in B" },
          ]} />
          {result.common.length ? (
            <>
              <div className="output-box" aria-live="polite">
                {result.common.map((item) => (item.count > 1 ? `${item.display} ×${item.count}` : item.display)).join("\n")}
              </div>
              <div className="btn-row">
                <CopyButton text={commonExpanded.join("\n")} label="Copy common items" />
                <button type="button" className="btn secondary" onClick={() => downloadText(commonExpanded.join("\n"), "common-items.txt")}>⬇️ Download .txt</button>
              </div>
            </>
          ) : (
            <div className="note-box">No items in common{caseInsensitive ? "" : " — try case-insensitive matching if capitalisation may differ"}.</div>
          )}
        </>
      )}
    </div>
  );
}

/* ───────────────── 27. Random List Shuffler ───────────────── */

function RandomListShuffler() {
  const [text, setText] = useState("");
  const [pick, setPick] = useState("");
  const [dedupe, setDedupe] = useState(false);
  const [numbered, setNumbered] = useState(true);
  const [shuffled, setShuffled] = useState([]);
  const [error, setError] = useState("");
  const [shuffleCount, setShuffleCount] = useState(0);

  const items = useMemo(() => {
    const list = nonEmptyLines(text);
    return dedupe ? [...new Set(list)] : list;
  }, [text, dedupe]);

  const shuffle = () => {
    setError("");
    if (!items.length) { setError("Paste at least one item to shuffle."); return; }
    if (!crypto?.getRandomValues) { setError("Cryptographic randomness is unavailable in this browser context."); return; }
    const arr = [...items];
    // Fisher–Yates with crypto randomness (rejection-sampled indices)
    const randomBelow = (n) => {
      const limit = Math.floor(4294967296 / n) * n;
      const buf = new Uint32Array(1);
      let value;
      do {
        crypto.getRandomValues(buf);
        value = buf[0];
      } while (value >= limit);
      return value % n;
    };
    for (let i = arr.length - 1; i > 0; i--) {
      const j = randomBelow(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const pickN = Math.round(num(pick) || 0);
    setShuffled(pickN > 0 ? arr.slice(0, Math.min(pickN, arr.length)) : arr);
    setShuffleCount((c) => c + 1);
  };

  const outputText = shuffled
    .map((item, i) => (numbered ? `${i + 1}. ${item}` : item))
    .join("\n");

  return (
    <div className="widget">
      <TextArea id="mb-shuffle-input" label="List to shuffle (one item per line)" value={text} onChange={setText} placeholder={"Ali\nFatima\nUsman\nAyesha"} />
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="mb-shuffle-pick">Pick only top N (blank = all)</label>
          <input id="mb-shuffle-pick" type="number" inputMode="numeric" min="1" placeholder="e.g. 3 winners" value={pick} onChange={(e) => setPick(e.target.value)} />
        </div>
      </div>
      <div className="check-row">
        <label><input type="checkbox" checked={dedupe} onChange={(e) => setDedupe(e.target.checked)} /> Remove duplicates first</label>
        <label><input type="checkbox" checked={numbered} onChange={(e) => setNumbered(e.target.checked)} /> Number the results</label>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={shuffle}>🔀 {shuffled.length ? "Shuffle again" : "Shuffle list"}</button>
        <button type="button" className="btn secondary" onClick={() => setText(["Ali", "Fatima", "Usman", "Ayesha", "Bilal", "Zainab", "Hassan", "Maryam"].join("\n"))}>Load sample names</button>
        <CopyButton text={outputText} label="Copy result" />
        <button type="button" className="btn secondary" disabled={!shuffled.length} onClick={() => downloadText(outputText, "shuffled-list.txt")}>⬇️ Download .txt</button>
        <ResetButton onClick={() => { setText(""); setShuffled([]); setShuffleCount(0); }} />
      </div>
      {shuffled.length > 0 && (
        <>
          <p className="hint" aria-live="polite">
            {items.length} item{items.length > 1 ? "s" : ""} shuffled{shuffleCount > 1 ? ` (${shuffleCount} times)` : ""} with cryptographic randomness — every order is equally likely.
          </p>
          <div className="output-box">{outputText}</div>
        </>
      )}
    </div>
  );
}

/* ───────────────── 28. Text Frequency Analyzer ───────────────── */

function TextFrequencyAnalyzer() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState("words");
  const [ignoreStop, setIgnoreStop] = useState(true);
  const [showCount, setShowCount] = useState("25");

  const result = useMemo(() => {
    if (!text.trim()) return null;
    if (mode === "words") {
      const freq = wordFreq(text, { ignoreStop });
      const total = freq.reduce((a, f) => a + f.count, 0);
      return { rows: freq.map((f) => ({ item: f.word, count: f.count })), total, distinct: freq.length };
    }
    const counts = new Map();
    let total = 0;
    for (const ch of text.toLowerCase()) {
      if (!/[\p{L}\p{N}]/u.test(ch)) continue;
      counts.set(ch, (counts.get(ch) || 0) + 1);
      total++;
    }
    const rows = [...counts.entries()]
      .map(([item, count]) => ({ item, count }))
      .sort((a, b) => b.count - a.count);
    return { rows, total, distinct: rows.length };
  }, [text, mode, ignoreStop]);

  const limit = clamp(Math.round(num(showCount) || 25), 5, 500);
  const csv = result
    ? `${mode === "words" ? "word" : "character"},count,percent\n` +
      result.rows.map((r) => `${JSON.stringify(r.item)},${r.count},${((r.count / result.total) * 100).toFixed(2)}`).join("\n")
    : "";

  return (
    <div className="widget">
      <TextArea id="mb-freq-input" label="Text to analyze" value={text} onChange={setText} placeholder="Paste an article, essay, lyrics or any text…" />
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="mb-freq-mode">Count</label>
          <select id="mb-freq-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="words">Word frequency</option>
            <option value="letters">Letter / character frequency</option>
          </select>
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="mb-freq-show">Rows to show</label>
          <input id="mb-freq-show" type="number" inputMode="numeric" min="5" max="500" value={showCount} onChange={(e) => setShowCount(e.target.value)} />
        </div>
      </div>
      {mode === "words" && (
        <div className="check-row">
          <label>
            <input type="checkbox" checked={ignoreStop} onChange={(e) => setIgnoreStop(e.target.checked)} />
            Ignore stop words (the, and, of…)
          </label>
        </div>
      )}
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setText(
          "Pakistan's small businesses are discovering that a simple website beats an expensive brochure. A website works while you sleep, answers questions while you serve customers, and builds trust before the first phone call. The businesses that win online are not the biggest — they are the clearest. Clear prices, clear photos, clear contact buttons. That clarity turns visitors into customers."
        )}>Load sample text</button>
        <button type="button" className="btn secondary" disabled={!result} onClick={() => downloadText(csv, "frequency.csv", "text/csv;charset=utf-8")}>⬇️ Download CSV</button>
        <ResetButton onClick={() => setText("")} />
      </div>
      {result && result.total > 0 && (
        <>
          <ResultGrid rows={[
            { value: result.total.toLocaleString(), label: mode === "words" ? "Words counted" : "Characters counted" },
            { value: result.distinct.toLocaleString(), label: mode === "words" ? "Distinct words" : "Distinct characters" },
            { value: result.rows[0]?.item || "—", label: "Most frequent" },
          ]} />
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>#</th><th>{mode === "words" ? "Word" : "Character"}</th><th>Count</th><th>Share</th><th aria-label="Share bar" /></tr></thead>
              <tbody>
                {result.rows.slice(0, limit).map((r, i) => (
                  <tr key={r.item}>
                    <td>{i + 1}</td>
                    <td>{r.item}</td>
                    <td>{r.count}</td>
                    <td>{((r.count / result.total) * 100).toFixed(2)}%</td>
                    <td style={{ minWidth: 110 }}>
                      <div className="strength-track" aria-hidden="true">
                        <div className="strength-fill" style={{ width: `${clamp((r.count / result.rows[0].count) * 100, 0, 100)}%`, background: "var(--accent-solid)" }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {result.rows.length > limit && <p className="hint">Showing top {limit} of {result.rows.length} — the CSV contains everything.</p>}
        </>
      )}
    </div>
  );
}

/* ───────────────── 29. Word Frequency Visualizer ───────────────── */

function WordFrequencyVisualizer() {
  const [text, setText] = useState("");
  const [ignoreStop, setIgnoreStop] = useState(true);
  const [minLen, setMinLen] = useState("3");
  const [maxWords, setMaxWords] = useState("60");

  const words = useMemo(() => {
    const min = clamp(Math.round(num(minLen) || 1), 1, 20);
    const max = clamp(Math.round(num(maxWords) || 60), 5, 200);
    return wordFreq(text, { ignoreStop, minLen: min }).slice(0, max);
  }, [text, ignoreStop, minLen, maxWords]);

  const maxCount = words.length ? words[0].count : 1;
  const sizeFor = (count) => 0.85 + (Math.sqrt(count / maxCount)) * 2.6; // rem

  const downloadPng = () => {
    if (!words.length) return;
    const c = themeColors();
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1000;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = c.surface;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textBaseline = "middle";
    let x = 50;
    let y = 90;
    let lineHeight = 0;
    for (const { word, count } of words) {
      const px = Math.round(sizeFor(count) * 34);
      ctx.font = `700 ${px}px system-ui, sans-serif`;
      const w = ctx.measureText(word).width;
      if (x + w > canvas.width - 50) {
        x = 50;
        y += lineHeight + 26;
        lineHeight = 0;
        if (y > canvas.height - 60) break;
      }
      ctx.globalAlpha = 0.45 + 0.55 * (count / maxCount);
      ctx.fillStyle = count / maxCount > 0.5 ? c.accent2 : c.accent;
      ctx.fillText(word, x, y);
      x += w + 26;
      lineHeight = Math.max(lineHeight, px);
    }
    ctx.globalAlpha = 1;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, "word-cloud.png");
    }, "image/png");
  };

  return (
    <div className="widget">
      <TextArea id="mb-cloud-input" label="Text to visualize" value={text} onChange={setText} placeholder="Paste an article, speech, reviews or lyrics…" />
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="mb-cloud-min">Minimum word length</label>
          <input id="mb-cloud-min" type="number" inputMode="numeric" min="1" max="20" value={minLen} onChange={(e) => setMinLen(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="mb-cloud-max">Maximum words shown</label>
          <input id="mb-cloud-max" type="number" inputMode="numeric" min="5" max="200" value={maxWords} onChange={(e) => setMaxWords(e.target.value)} />
        </div>
      </div>
      <div className="check-row">
        <label>
          <input type="checkbox" checked={ignoreStop} onChange={(e) => setIgnoreStop(e.target.checked)} />
          Ignore stop words (the, and, of…)
        </label>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setText(
          "HamzixTech builds websites, web apps and custom software for Pakistani businesses. Good software saves time, software reduces mistakes, and software helps small teams compete with big companies. Our clients in Taunsa and across Pakistan trust HamzixTech for fast websites, honest prices and support that actually answers. Business growth needs technology, technology needs trust, and trust is built one project at a time."
        )}>Load sample text</button>
        <button type="button" className="btn" disabled={!words.length} onClick={downloadPng}>⬇️ Download PNG</button>
        <CopyButton text={words.map((w) => `${w.word}: ${w.count}`).join("\n")} label="Copy ranked list" />
        <ResetButton onClick={() => setText("")} />
      </div>
      {words.length > 0 && (
        <>
          <div
            role="img"
            aria-label={`Word cloud. Most frequent word: ${words[0].word}, ${words[0].count} times.`}
            style={{
              border: "1px solid var(--border)", borderRadius: 14, padding: "22px 18px",
              background: "var(--surface)", lineHeight: 1.25, textAlign: "center",
            }}
          >
            {words.map(({ word, count }) => (
              <span
                key={word}
                title={`${word}: ${count}`}
                style={{
                  fontSize: `${sizeFor(count).toFixed(2)}rem`,
                  fontWeight: 750,
                  color: count / maxCount > 0.5 ? "var(--accent-2)" : "var(--accent)",
                  opacity: 0.45 + 0.55 * (count / maxCount),
                  margin: "0 0.18em",
                  display: "inline-block",
                }}
              >
                {word}
              </span>
            ))}
          </div>
          <p className="hint">
            Size scales with the square root of frequency, so big words are genuinely the most used — “{words[0].word}” appears {words[0].count} times. PNG export matches your current light/dark theme.
          </p>
        </>
      )}
    </div>
  );
}

/* ───────────────── 30. CSV Column Extractor ───────────────── */

function detectDelimiter(text) {
  const firstLines = text.split(/\r?\n/).slice(0, 5).join("\n");
  const candidates = [",", ";", "\t", "|"];
  let best = ",";
  let bestCount = -1;
  for (const d of candidates) {
    // Count outside quotes, roughly
    let count = 0;
    let inQuotes = false;
    for (const ch of firstLines) {
      if (ch === '"') inQuotes = !inQuotes;
      else if (ch === d && !inQuotes) count++;
    }
    if (count > bestCount) { bestCount = count; best = d; }
  }
  return best;
}

function parseCsv(text, delimiter) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += ch;
    } else if (ch === '"' && field === "") {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.length > 1 || row[0] !== "") rows.push(row);
  return rows;
}

const csvEscape = (value) =>
  /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

function CsvColumnExtractor() {
  const [text, setText] = useState("");
  const [delimiterChoice, setDelimiterChoice] = useState("auto");
  const [hasHeader, setHasHeader] = useState(true);
  const [selected, setSelected] = useState(null); // null = first column
  const [error, setError] = useState("");

  const delimiter = delimiterChoice === "auto"
    ? (text.trim() ? detectDelimiter(text) : ",")
    : delimiterChoice;
  const rows = useMemo(
    () => (text.trim() ? parseCsv(text, delimiter) : []),
    [text, delimiter]
  );
  const columnCount = rows.reduce((a, r) => Math.max(a, r.length), 0);
  const headers = hasHeader && rows.length
    ? Array.from({ length: columnCount }, (_, i) => rows[0][i] || `Column ${i + 1}`)
    : Array.from({ length: columnCount }, (_, i) => `Column ${i + 1}`);
  const dataRows = hasHeader ? rows.slice(1) : rows;
  const ragged = dataRows.filter((r) => r.length !== columnCount).length;
  const activeSelected = selected === null
    ? (columnCount ? [0] : [])
    : selected.filter((i) => i < columnCount);

  const toggleColumn = (index) => {
    const base = selected === null ? [0] : selected;
    setSelected(base.includes(index) ? base.filter((i) => i !== index) : [...base, index].sort((a, b) => a - b));
  };

  const extractedCsv = () => {
    const lines = [];
    if (hasHeader) lines.push(activeSelected.map((i) => csvEscape(headers[i])).join(","));
    for (const r of dataRows) lines.push(activeSelected.map((i) => csvEscape(r[i] ?? "")).join(","));
    return lines.join("\n");
  };

  const onFiles = async ([picked]) => {
    if (!picked) return;
    setError("");
    if (picked.size > 20 * 1024 * 1024) {
      setError("That file is over 20 MB — very large CSVs may be slow in the browser. Split it first if possible.");
      return;
    }
    try {
      setText(await picked.text());
      setSelected(null);
    } catch {
      setError("Could not read that file as text.");
    }
  };

  const delimiterName = { ",": "comma", ";": "semicolon", "\t": "tab", "|": "pipe" }[delimiter];

  return (
    <div className="widget">
      <FilePicker accept=".csv,.tsv,.txt" label="Open a .csv file" onFiles={onFiles} icon="📑" />
      <TextArea id="mb-csv-input" label="…or paste CSV data" value={text} onChange={(v) => { setText(v); setSelected(null); }} placeholder={"name,email,city\nAli,ali@example.com,Taunsa\nFatima,fatima@example.com,Multan"} />
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="mb-csv-delim">Delimiter</label>
          <select id="mb-csv-delim" value={delimiterChoice} onChange={(e) => setDelimiterChoice(e.target.value)}>
            <option value="auto">Auto-detect{rows.length ? ` (found: ${delimiterName})` : ""}</option>
            <option value=",">Comma ,</option>
            <option value=";">Semicolon ;</option>
            <option value={"\t"}>Tab</option>
            <option value="|">Pipe |</option>
          </select>
        </div>
      </div>
      <div className="check-row">
        <label>
          <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} />
          First row is a header
        </label>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => {
          setText('name,email,city,orders\nAli Khan,ali@example.com,Taunsa,12\nFatima Noor,fatima@example.com,Multan,7\n"Usman, Jr.",usman@example.com,"Dera Ghazi Khan",3\nAyesha Bibi,ayesha@example.com,Lahore,19');
          setSelected(null);
        }}>Load sample CSV</button>
        <ResetButton onClick={() => { setText(""); setSelected(null); setError(""); }} />
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {rows.length > 0 && columnCount > 0 && (
        <>
          <ResultGrid rows={[
            { value: dataRows.length.toLocaleString(), label: "Data rows" },
            { value: String(columnCount), label: "Columns" },
            { value: delimiterName, label: "Delimiter" },
            { value: String(activeSelected.length), label: "Columns selected" },
          ]} />
          {ragged > 0 && (
            <div className="note-box">⚠️ {ragged} row{ragged > 1 ? "s have" : " has"} a different number of fields than the widest row ({columnCount}) — missing cells are exported as empty.</div>
          )}
          <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
            <legend className="field-label" style={{ fontWeight: 700, marginBottom: 7 }}>Columns to extract</legend>
            <div className="check-row">
              {headers.map((h, i) => (
                <label key={i}>
                  <input type="checkbox" checked={activeSelected.includes(i)} onChange={() => toggleColumn(i)} />
                  {h}
                </label>
              ))}
            </div>
          </fieldset>
          {activeSelected.length > 0 ? (
            <>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>{activeSelected.map((i) => <th key={i}>{headers[i]}</th>)}</tr>
                  </thead>
                  <tbody>
                    {dataRows.slice(0, 20).map((r, ri) => (
                      <tr key={ri}>
                        {activeSelected.map((i) => <td key={i}>{r[i] ?? ""}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {dataRows.length > 20 && <p className="hint">Previewing the first 20 of {dataRows.length.toLocaleString()} rows — the download includes all of them.</p>}
              <div className="btn-row">
                <button type="button" className="btn" onClick={() => downloadText(extractedCsv(), "extracted-columns.csv", "text/csv;charset=utf-8")}>
                  ⬇️ Download extracted CSV
                </button>
                <CopyButton
                  text={activeSelected.length === 1
                    ? dataRows.map((r) => r[activeSelected[0]] ?? "").join("\n")
                    : extractedCsv()}
                  label={activeSelected.length === 1 ? "Copy values as list" : "Copy CSV"}
                />
              </div>
            </>
          ) : (
            <div className="error-box" role="alert">Select at least one column to extract.</div>
          )}
        </>
      )}
      {text.trim() && rows.length === 0 && (
        <div className="error-box" role="alert">No rows could be parsed — check the delimiter setting.</div>
      )}
    </div>
  );
}

/* ───────────────── export map ───────────────── */

export const widgetsMasterB = {
  "audio-waveform-viewer": AudioWaveformViewer,
  "audio-volume-normalizer": AudioVolumeNormalizer,
  "audio-silence-detector": AudioSilenceDetector,
  "audio-channel-analyzer": AudioChannelAnalyzer,
  "audio-frequency-analyzer": AudioFrequencyAnalyzer,
  "audio-format-information-viewer": AudioFormatInfoViewer,
  "video-resolution-analyzer": VideoResolutionAnalyzer,
  "video-frame-rate-analyzer": VideoFrameRateAnalyzer,
  "video-aspect-ratio-analyzer": VideoAspectRatioAnalyzer,
  "video-screenshot-generator": VideoScreenshotGenerator,
  "video-frame-sequence-exporter": VideoFrameSequenceExporter,
  "video-metadata-inspector": VideoMetadataInspector,
  "hmac-generator": HmacGenerator,
  "uuid-validator": UuidValidator,
  "secure-random-string-generator": SecureRandomStringGenerator,
  "text-fingerprint-generator": TextFingerprintGenerator,
  "file-checksum-calculator": FileChecksumCalculator,
  "pem-certificate-viewer": PemCertificateViewer,
  "speaking-time-calculator": SpeakingTimeCalculator,
  "text-similarity-checker": TextSimilarityChecker,
  "text-repetition-analyzer": TextRepetitionAnalyzer,
  "paragraph-statistics-analyzer": ParagraphStatisticsAnalyzer,
  "sentence-structure-analyzer": SentenceStructureAnalyzer,
  "filename-sanitizer": FilenameSanitizer,
  "list-difference-checker": ListDifferenceChecker,
  "list-intersection-tool": ListIntersectionTool,
  "random-list-shuffler": RandomListShuffler,
  "text-frequency-analyzer": TextFrequencyAnalyzer,
  "word-frequency-visualizer": WordFrequencyVisualizer,
  "csv-column-extractor": CsvColumnExtractor,
};
