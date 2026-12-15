"use client";

// ─────────────────────────────────────────────────────────────
// MEDIA TOOLS — MP4→MP3, WAV→MP3, MP3→WAV, audio trimmer,
// voice recorder, MP4→GIF, image→PDF, merge PDF, split PDF.
// EVERYTHING runs 100% in the visitor's browser: files are
// never uploaded to a server. Heavy libraries (lamejs MP3
// encoder, pdf-lib, gif.js) are dynamically imported only when
// the tool is used, so other pages stay fast.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from "react";

const fmtBytes = (bytes) => {
  if (!Number.isFinite(bytes)) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const fmtDuration = (seconds) => {
  if (!Number.isFinite(seconds)) return "—";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const baseName = (name) => (name || "output").replace(/\.[^.]+$/, "") || "output";

async function decodeAudioFile(file) {
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    return await ctx.decodeAudioData(arrayBuffer);
  } finally {
    ctx.close().catch(() => {});
  }
}

const floatToInt16 = (float32) => {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return int16;
};

// channels: array of Float32Array (1 or 2). Returns MP3 Blob.
async function encodeMp3(channels, sampleRate, bitrate, onProgress) {
  const lamejs = await import("@breezystack/lamejs");
  const Mp3Encoder = lamejs.Mp3Encoder || lamejs.default?.Mp3Encoder;
  const numChannels = Math.min(channels.length, 2);
  const encoder = new Mp3Encoder(numChannels, sampleRate, bitrate);
  const left = floatToInt16(channels[0]);
  const right = numChannels > 1 ? floatToInt16(channels[1]) : null;
  const blockSize = 1152 * 32;
  const parts = [];
  for (let i = 0; i < left.length; i += blockSize) {
    const leftChunk = left.subarray(i, i + blockSize);
    const data = right
      ? encoder.encodeBuffer(leftChunk, right.subarray(i, i + blockSize))
      : encoder.encodeBuffer(leftChunk);
    if (data.length) parts.push(new Uint8Array(data));
    if (onProgress) onProgress(Math.min(1, (i + blockSize) / left.length));
    // Yield so the progress bar can repaint on long files.
    if (i % (blockSize * 16) === 0) await new Promise((r) => setTimeout(r, 0));
  }
  const end = encoder.flush();
  if (end.length) parts.push(new Uint8Array(end));
  return new Blob(parts, { type: "audio/mpeg" });
}

// channels: array of Float32Array. Returns WAV Blob (16-bit PCM).
function encodeWav(channels, sampleRate) {
  const numChannels = Math.min(channels.length, 2);
  const length = channels[0].length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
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
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const s = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: "audio/wav" });
}

const channelsOf = (audioBuffer) =>
  Array.from({ length: Math.min(audioBuffer.numberOfChannels, 2) }, (_, i) =>
    audioBuffer.getChannelData(i)
  );

function FilePicker({ accept, multiple = false, label, onFiles }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  return (
    <div
      className={`drop-zone${dragging ? " dragging" : ""}`}
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const files = [...e.dataTransfer.files];
        if (files.length) onFiles(multiple ? files : [files[0]]);
      }}
    >
      <div style={{ fontSize: "2rem" }} aria-hidden="true">📁</div>
      <strong>{label}</strong>
      <div className="hint">Click to choose, or drag &amp; drop here. Your file never leaves your device.</div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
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

function Progress({ value, label }) {
  if (value === null || value === undefined) return null;
  const pct = Math.round(value * 100);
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

/* ── Generic audio/video → MP3 or WAV converter ── */
function AudioConverter({ accept, pickLabel, outputFormat, convertLabel }) {
  const [file, setFile] = useState(null);
  const [info, setInfo] = useState(null);
  const [bitrate, setBitrate] = useState(192);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onFiles = async ([picked]) => {
    setFile(picked);
    setResult(null);
    setError("");
    setInfo(null);
    try {
      const buffer = await decodeAudioFile(picked);
      setInfo({ duration: buffer.duration, channels: buffer.numberOfChannels, sampleRate: buffer.sampleRate, buffer });
    } catch {
      setError("Could not read audio from this file. Your browser may not support its codec — try an MP4 (H.264/AAC), WebM, MP3, WAV or M4A file.");
    }
  };

  const convert = async () => {
    if (!info) return;
    setBusy(true);
    setError("");
    setProgress(0);
    try {
      const channels = channelsOf(info.buffer);
      const blob = outputFormat === "mp3"
        ? await encodeMp3(channels, info.sampleRate, bitrate, setProgress)
        : encodeWav(channels, info.sampleRate);
      const filename = `${baseName(file.name)}.${outputFormat}`;
      setResult({ blob, filename, url: URL.createObjectURL(blob) });
      downloadBlob(blob, filename);
    } catch {
      setError("Conversion failed — the file may be too large for your device's memory. Try a shorter clip.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div className="widget">
      <FilePicker accept={accept} label={pickLabel} onFiles={onFiles} />
      {file && (
        <p className="hint">
          📄 {file.name} · {fmtBytes(file.size)}
          {info && <> · ⏱️ {fmtDuration(info.duration)} · {info.channels === 1 ? "Mono" : "Stereo"} · {info.sampleRate} Hz</>}
        </p>
      )}
      {file && file.size > 100 * 1024 * 1024 && <div className="note-box">{LARGE_FILE_WARNING}</div>}
      {outputFormat === "mp3" && (
        <div>
          <label className="field-label" htmlFor="bitrate">MP3 quality (bitrate)</label>
          <select id="bitrate" value={bitrate} onChange={(e) => setBitrate(Number(e.target.value))}>
            <option value={128}>128 kbps — smaller file</option>
            <option value={192}>192 kbps — balanced (recommended)</option>
            <option value={320}>320 kbps — best quality</option>
          </select>
        </div>
      )}
      {error && <div className="error-box">{error}</div>}
      <Progress value={progress} label="Converting…" />
      <div className="btn-row">
        <button type="button" className="btn" disabled={!info || busy} onClick={convert}>
          {busy ? "Converting…" : convertLabel}
        </button>
        {result && (
          <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>
            ⬇️ Download again ({fmtBytes(result.blob.size)})
          </button>
        )}
      </div>
      {result && (
        <div className="success-box">
          ✅ Done — {result.filename} ({fmtBytes(result.blob.size)}) downloaded. Converted 100% in your browser; nothing was uploaded.
        </div>
      )}
      {result && outputFormat === "mp3" && <audio controls src={result.url} style={{ width: "100%" }} />}
    </div>
  );
}

function Mp4ToMp3() {
  return <AudioConverter accept="video/*,.mp4,.webm,.mov,.mkv" pickLabel="Choose a video file (MP4, WebM, MOV…)" outputFormat="mp3" convertLabel="🎵 Convert to MP3" />;
}
function WavToMp3() {
  return <AudioConverter accept="audio/*,.wav" pickLabel="Choose a WAV audio file" outputFormat="mp3" convertLabel="🎵 Convert to MP3" />;
}
function Mp3ToWav() {
  return <AudioConverter accept="audio/*,.mp3" pickLabel="Choose an MP3 audio file" outputFormat="wav" convertLabel="🔊 Convert to WAV" />;
}

/* ── Audio trimmer ── */
function AudioTrimmer() {
  const [file, setFile] = useState(null);
  const [info, setInfo] = useState(null);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [format, setFormat] = useState("mp3");
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const sourceRef = useRef(null);

  const onFiles = async ([picked]) => {
    setFile(picked);
    setResult(null);
    setError("");
    try {
      const buffer = await decodeAudioFile(picked);
      setInfo({ duration: buffer.duration, sampleRate: buffer.sampleRate, buffer });
      setStart(0);
      setEnd(Math.round(buffer.duration * 10) / 10);
    } catch {
      setError("Could not read this audio file. Try MP3, WAV, M4A or OGG.");
      setInfo(null);
    }
  };

  const preview = () => {
    if (!info) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const source = ctx.createBufferSource();
    source.buffer = info.buffer;
    source.connect(ctx.destination);
    const from = Math.max(0, Math.min(start, info.duration));
    const length = Math.max(0.1, Math.min(end, info.duration) - from);
    source.start(0, from, length);
    sourceRef.current = { source, ctx };
    source.onended = () => ctx.close().catch(() => {});
  };

  const stopPreview = () => {
    try { sourceRef.current?.source.stop(); } catch {}
  };

  const trim = async () => {
    if (!info) return;
    const from = Math.max(0, Math.min(start, info.duration));
    const to = Math.max(from + 0.1, Math.min(end, info.duration));
    setBusy(true);
    setProgress(0);
    setError("");
    try {
      const startSample = Math.floor(from * info.sampleRate);
      const endSample = Math.floor(to * info.sampleRate);
      const channels = channelsOf(info.buffer).map((ch) => ch.slice(startSample, endSample));
      const blob = format === "mp3"
        ? await encodeMp3(channels, info.sampleRate, 192, setProgress)
        : encodeWav(channels, info.sampleRate);
      const filename = `${baseName(file.name)}-trimmed.${format}`;
      setResult({ blob, filename, url: URL.createObjectURL(blob) });
      downloadBlob(blob, filename);
    } catch {
      setError("Trimming failed — try a shorter selection.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div className="widget">
      <FilePicker accept="audio/*,video/*" label="Choose an audio file to trim" onFiles={onFiles} />
      {file && info && (
        <p className="hint">📄 {file.name} · {fmtBytes(file.size)} · ⏱️ {fmtDuration(info.duration)} total</p>
      )}
      {info && (
        <>
          <div className="row">
            <div className="grow">
              <label className="field-label" htmlFor="trim-start">Start (seconds)</label>
              <input id="trim-start" type="number" min="0" step="0.1" value={start} onChange={(e) => setStart(Number(e.target.value))} />
              <input type="range" min="0" max={info.duration} step="0.1" value={start} onChange={(e) => setStart(Number(e.target.value))} aria-label="Start time slider" />
            </div>
            <div className="grow">
              <label className="field-label" htmlFor="trim-end">End (seconds)</label>
              <input id="trim-end" type="number" min="0" step="0.1" value={end} onChange={(e) => setEnd(Number(e.target.value))} />
              <input type="range" min="0" max={info.duration} step="0.1" value={end} onChange={(e) => setEnd(Number(e.target.value))} aria-label="End time slider" />
            </div>
            <div className="grow">
              <label className="field-label" htmlFor="trim-format">Output format</label>
              <select id="trim-format" value={format} onChange={(e) => setFormat(e.target.value)}>
                <option value="mp3">MP3 (192 kbps)</option>
                <option value="wav">WAV (lossless)</option>
              </select>
            </div>
          </div>
          <p className="hint">Selected: {fmtDuration(Math.max(0, end - start))} (from {start}s to {end}s)</p>
        </>
      )}
      {error && <div className="error-box">{error}</div>}
      <Progress value={progress} label="Trimming…" />
      <div className="btn-row">
        <button type="button" className="btn secondary" disabled={!info} onClick={preview}>▶️ Preview selection</button>
        <button type="button" className="btn secondary" disabled={!info} onClick={stopPreview}>⏹️ Stop</button>
        <button type="button" className="btn" disabled={!info || busy} onClick={trim}>
          {busy ? "Trimming…" : "✂️ Trim & download"}
        </button>
      </div>
      {result && (
        <div className="success-box">✅ {result.filename} ({fmtBytes(result.blob.size)}) downloaded — trimmed 100% in your browser.</div>
      )}
      {result && <audio controls src={result.url} style={{ width: "100%" }} />}
    </div>
  );
}

/* ── Voice recorder ── */
function VoiceRecorder() {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [converting, setConverting] = useState(false);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => () => clearInterval(timerRef.current), []);

  const start = async () => {
    setError("");
    setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"]
        .find((type) => window.MediaRecorder && MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setResult({ blob, url: URL.createObjectURL(blob) });
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError("Microphone permission was denied or no microphone was found. Allow microphone access in your browser settings and try again.");
    }
  };

  const stop = () => {
    recorderRef.current?.stop();
    setRecording(false);
    clearInterval(timerRef.current);
  };

  const downloadMp3 = async () => {
    if (!result) return;
    setConverting(true);
    setError("");
    try {
      const buffer = await decodeAudioFile(result.blob);
      const blob = await encodeMp3(channelsOf(buffer), buffer.sampleRate, 192, null);
      downloadBlob(blob, "voice-recording.mp3");
    } catch {
      setError("MP3 conversion failed in this browser — download the original recording instead.");
    } finally {
      setConverting(false);
    }
  };

  const ext = result?.blob.type.includes("mp4") ? "m4a" : result?.blob.type.includes("ogg") ? "ogg" : "webm";

  return (
    <div className="widget">
      <div style={{ textAlign: "center", padding: "10px 0" }}>
        <div style={{ fontSize: "3rem" }} aria-hidden="true">{recording ? "🔴" : "🎙️"}</div>
        <p className="hint" aria-live="polite">
          {recording ? `Recording… ${fmtDuration(seconds)}` : "Press record and speak. Recording stays on your device — nothing is uploaded."}
        </p>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="btn-row" style={{ justifyContent: "center" }}>
        {!recording ? (
          <button type="button" className="btn" onClick={start}>⏺️ Start recording</button>
        ) : (
          <button type="button" className="btn" onClick={stop}>⏹️ Stop ({fmtDuration(seconds)})</button>
        )}
      </div>
      {result && (
        <>
          <audio controls src={result.url} style={{ width: "100%" }} />
          <p className="hint">Recording size: {fmtBytes(result.blob.size)}</p>
          <div className="btn-row">
            <button type="button" className="btn" disabled={converting} onClick={downloadMp3}>
              {converting ? "Converting…" : "⬇️ Download MP3"}
            </button>
            <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, `voice-recording.${ext}`)}>
              ⬇️ Download original (.{ext})
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ── MP4 → GIF ── */
function Mp4ToGif() {
  const [file, setFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [clipLength, setClipLength] = useState(5);
  const [fps, setFps] = useState(10);
  const [width, setWidth] = useState(480);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const videoRef = useRef(null);

  const onFiles = ([picked]) => {
    setFile(picked);
    setResult(null);
    setError("");
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(URL.createObjectURL(picked));
  };

  const convert = async () => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const length = Math.min(clipLength, 15, Math.max(0.5, duration - start));
    const frameCount = Math.max(2, Math.floor(length * fps));
    setBusy(true);
    setError("");
    setProgress(0);
    try {
      const GIF = (await import("gif.js")).default;
      const scale = width / video.videoWidth;
      const height = Math.max(2, Math.round(video.videoHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      const gif = new GIF({
        workers: 2,
        quality: 10,
        width,
        height,
        workerScript: "/gif.worker.js",
      });
      const seekTo = (time) =>
        new Promise((resolve) => {
          const onSeeked = () => { video.removeEventListener("seeked", onSeeked); resolve(); };
          video.addEventListener("seeked", onSeeked);
          video.currentTime = time;
        });
      video.pause();
      for (let i = 0; i < frameCount; i++) {
        await seekTo(start + i / fps);
        ctx.drawImage(video, 0, 0, width, height);
        gif.addFrame(ctx, { copy: true, delay: Math.round(1000 / fps) });
        setProgress((i + 1) / frameCount / 2);
      }
      const blob = await new Promise((resolve, reject) => {
        gif.on("progress", (p) => setProgress(0.5 + p / 2));
        gif.on("finished", resolve);
        try { gif.render(); } catch (e) { reject(e); }
      });
      const filename = `${baseName(file.name)}.gif`;
      setResult({ blob, filename, url: URL.createObjectURL(blob) });
      downloadBlob(blob, filename);
    } catch {
      setError("GIF creation failed — try a shorter clip, lower FPS or smaller width. Very large videos may exceed browser memory.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div className="widget">
      <FilePicker accept="video/*,.mp4,.webm,.mov" label="Choose a video file (MP4, WebM, MOV…)" onFiles={onFiles} />
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)}{duration ? ` · ⏱️ ${fmtDuration(duration)}` : ""}</p>}
      {file && file.size > 100 * 1024 * 1024 && <div className="note-box">{LARGE_FILE_WARNING}</div>}
      {videoUrl && (
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          muted
          playsInline
          preload="metadata"
          style={{ width: "100%", maxHeight: 320, borderRadius: 12, background: "#000" }}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration || 0);
            setClipLength(Math.min(5, Math.floor(e.currentTarget.duration || 5)));
          }}
        />
      )}
      {duration > 0 && (
        <>
          <div className="row">
            <div className="grow">
              <label className="field-label" htmlFor="gif-start">Start time (seconds)</label>
              <input id="gif-start" type="number" min="0" step="0.5" max={Math.max(0, duration - 0.5)} value={start} onChange={(e) => setStart(Number(e.target.value))} />
            </div>
            <div className="grow">
              <label className="field-label" htmlFor="gif-length">Clip length (max 15s)</label>
              <input id="gif-length" type="number" min="0.5" step="0.5" max="15" value={clipLength} onChange={(e) => setClipLength(Math.min(15, Number(e.target.value)))} />
            </div>
            <div className="grow">
              <label className="field-label" htmlFor="gif-fps">Frames per second</label>
              <select id="gif-fps" value={fps} onChange={(e) => setFps(Number(e.target.value))}>
                <option value={5}>5 FPS — smallest file</option>
                <option value={10}>10 FPS — balanced</option>
                <option value={15}>15 FPS — smoothest</option>
              </select>
            </div>
            <div className="grow">
              <label className="field-label" htmlFor="gif-width">GIF width</label>
              <select id="gif-width" value={width} onChange={(e) => setWidth(Number(e.target.value))}>
                <option value={320}>320 px</option>
                <option value={480}>480 px</option>
                <option value={640}>640 px</option>
              </select>
            </div>
          </div>
          <p className="hint">Longer clips, higher FPS and bigger width make much larger GIF files. 5 seconds at 10 FPS / 480px is a good start.</p>
        </>
      )}
      {error && <div className="error-box">{error}</div>}
      <Progress value={progress} label="Creating GIF…" />
      <div className="btn-row">
        <button type="button" className="btn" disabled={!duration || busy} onClick={convert}>
          {busy ? "Creating GIF…" : "🎞️ Convert to GIF"}
        </button>
        {result && (
          <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>
            ⬇️ Download again ({fmtBytes(result.blob.size)})
          </button>
        )}
      </div>
      {result && (
        <>
          <div className="success-box">✅ {result.filename} ({fmtBytes(result.blob.size)}) downloaded — created 100% in your browser.</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={result.url} alt="Generated GIF preview" className="preview-img" />
        </>
      )}
    </div>
  );
}

/* ── PDF tools (pdf-lib, dynamic import) ── */
async function loadPdfLib() {
  return import("pdf-lib");
}

function ImageToPdf() {
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const convert = async () => {
    setBusy(true);
    setError("");
    setProgress(0);
    try {
      const { PDFDocument } = await loadPdfLib();
      const doc = await PDFDocument.create();
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        let embedded;
        if (file.type === "image/jpeg") {
          embedded = await doc.embedJpg(await file.arrayBuffer());
        } else if (file.type === "image/png") {
          embedded = await doc.embedPng(await file.arrayBuffer());
        } else {
          // WebP/GIF/etc: redraw through canvas to PNG first.
          const bitmap = await createImageBitmap(file);
          const canvas = document.createElement("canvas");
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          canvas.getContext("2d").drawImage(bitmap, 0, 0);
          const pngBlob = await new Promise((r) => canvas.toBlob(r, "image/png"));
          embedded = await doc.embedPng(await pngBlob.arrayBuffer());
        }
        const maxWidth = 595; // A4 width in points
        const scale = Math.min(1, maxWidth / embedded.width);
        const page = doc.addPage([embedded.width * scale, embedded.height * scale]);
        page.drawImage(embedded, { x: 0, y: 0, width: embedded.width * scale, height: embedded.height * scale });
        setProgress((i + 1) / files.length);
      }
      const bytes = await doc.save();
      const blob = new Blob([bytes], { type: "application/pdf" });
      setResult({ blob, filename: "images.pdf" });
      downloadBlob(blob, "images.pdf");
    } catch {
      setError("Could not create the PDF — one of the images may be corrupted or in an unsupported format.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div className="widget">
      <FilePicker accept="image/*" multiple label="Choose images (JPG, PNG, WebP…)" onFiles={(picked) => { setFiles(picked); setResult(null); }} />
      {files.length > 0 && (
        <p className="hint">🖼️ {files.length} image{files.length > 1 ? "s" : ""} selected — each becomes one PDF page, in order.</p>
      )}
      {error && <div className="error-box">{error}</div>}
      <Progress value={progress} label="Building PDF…" />
      <div className="btn-row">
        <button type="button" className="btn" disabled={!files.length || busy} onClick={convert}>
          {busy ? "Building…" : "📄 Convert to PDF"}
        </button>
        {result && (
          <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>
            ⬇️ Download again ({fmtBytes(result.blob.size)})
          </button>
        )}
      </div>
      {result && <div className="success-box">✅ images.pdf ({fmtBytes(result.blob.size)}) downloaded — created 100% in your browser.</div>}
    </div>
  );
}

function MergePdf() {
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const merge = async () => {
    setBusy(true);
    setError("");
    setProgress(0);
    try {
      const { PDFDocument } = await loadPdfLib();
      const merged = await PDFDocument.create();
      for (let i = 0; i < files.length; i++) {
        const source = await PDFDocument.load(await files[i].arrayBuffer(), { ignoreEncryption: true });
        const pages = await merged.copyPages(source, source.getPageIndices());
        pages.forEach((page) => merged.addPage(page));
        setProgress((i + 1) / files.length);
      }
      const bytes = await merged.save();
      const blob = new Blob([bytes], { type: "application/pdf" });
      setResult({ blob, filename: "merged.pdf", pages: merged.getPageCount() });
      downloadBlob(blob, "merged.pdf");
    } catch {
      setError("Could not merge — one PDF may be corrupted or password-protected.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div className="widget">
      <FilePicker accept="application/pdf,.pdf" multiple label="Choose PDF files to merge" onFiles={(picked) => { setFiles(picked); setResult(null); }} />
      {files.length > 0 && (
        <ul className="hint" style={{ margin: 0, paddingInlineStart: 18 }}>
          {files.map((f, i) => <li key={i}>{f.name} · {fmtBytes(f.size)}</li>)}
        </ul>
      )}
      {error && <div className="error-box">{error}</div>}
      <Progress value={progress} label="Merging…" />
      <div className="btn-row">
        <button type="button" className="btn" disabled={files.length < 2 || busy} onClick={merge}>
          {busy ? "Merging…" : "📚 Merge PDFs"}
        </button>
        {result && (
          <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>
            ⬇️ Download again ({fmtBytes(result.blob.size)})
          </button>
        )}
      </div>
      {result && <div className="success-box">✅ merged.pdf — {result.pages} pages, {fmtBytes(result.blob.size)} — merged 100% in your browser.</div>}
    </div>
  );
}

function SplitPdf() {
  const [file, setFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [range, setRange] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onFiles = async ([picked]) => {
    setFile(picked);
    setResult(null);
    setError("");
    try {
      const { PDFDocument } = await loadPdfLib();
      const doc = await PDFDocument.load(await picked.arrayBuffer(), { ignoreEncryption: true });
      setPageCount(doc.getPageCount());
      setRange(`1-${doc.getPageCount()}`);
    } catch {
      setError("Could not read this PDF — it may be corrupted or password-protected.");
      setPageCount(0);
    }
  };

  const parseRange = (input, total) => {
    const pages = new Set();
    for (const part of input.split(",")) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const match = trimmed.match(/^(\d+)\s*-\s*(\d+)$/);
      if (match) {
        const from = Math.max(1, Number(match[1]));
        const to = Math.min(total, Number(match[2]));
        for (let p = from; p <= to; p++) pages.add(p - 1);
      } else if (/^\d+$/.test(trimmed)) {
        const p = Number(trimmed);
        if (p >= 1 && p <= total) pages.add(p - 1);
      } else {
        return null;
      }
    }
    return [...pages].sort((a, b) => a - b);
  };

  const split = async () => {
    const indices = parseRange(range, pageCount);
    if (!indices || !indices.length) {
      setError(`Enter pages like 1-3 or 2,5,7 — this PDF has ${pageCount} pages.`);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { PDFDocument } = await loadPdfLib();
      const source = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const output = await PDFDocument.create();
      const pages = await output.copyPages(source, indices);
      pages.forEach((page) => output.addPage(page));
      const bytes = await output.save();
      const blob = new Blob([bytes], { type: "application/pdf" });
      const filename = `${baseName(file.name)}-pages-${range.replace(/\s+/g, "")}.pdf`;
      setResult({ blob, filename, pages: indices.length });
      downloadBlob(blob, filename);
    } catch {
      setError("Splitting failed — the PDF may be corrupted or protected.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="widget">
      <FilePicker accept="application/pdf,.pdf" label="Choose a PDF file to split" onFiles={onFiles} />
      {file && pageCount > 0 && (
        <p className="hint">📄 {file.name} · {fmtBytes(file.size)} · {pageCount} pages</p>
      )}
      {pageCount > 0 && (
        <div>
          <label className="field-label" htmlFor="split-range">Pages to extract (e.g. 1-3 or 2,5,7)</label>
          <input id="split-range" type="text" value={range} onChange={(e) => setRange(e.target.value)} placeholder="1-3" />
        </div>
      )}
      {error && <div className="error-box">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!pageCount || busy} onClick={split}>
          {busy ? "Splitting…" : "✂️ Extract pages"}
        </button>
        {result && (
          <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>
            ⬇️ Download again ({fmtBytes(result.blob.size)})
          </button>
        )}
      </div>
      {result && <div className="success-box">✅ {result.filename} — {result.pages} page{result.pages > 1 ? "s" : ""}, {fmtBytes(result.blob.size)} — split 100% in your browser.</div>}
    </div>
  );
}

export const widgetsMedia = {
  "mp4-to-mp3-converter": Mp4ToMp3,
  "wav-to-mp3-converter": WavToMp3,
  "mp3-to-wav-converter": Mp3ToWav,
  "audio-trimmer": AudioTrimmer,
  "voice-recorder": VoiceRecorder,
  "mp4-to-gif-converter": Mp4ToGif,
  "image-to-pdf-converter": ImageToPdf,
  "merge-pdf": MergePdf,
  "split-pdf": SplitPdf,
};
