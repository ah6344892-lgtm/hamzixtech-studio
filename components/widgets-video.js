"use client";

// ─────────────────────────────────────────────────────────────
// VIDEO CONVERTERS — WebM→MP4, MP4→WebM and a generic video
// converter, powered by ffmpeg.wasm loaded on demand.
// The converter engine (~30 MB) downloads once from a free CDN
// the first time a visitor uses the tool; the video file itself
// is processed 100% in the browser and is NEVER uploaded.
// ─────────────────────────────────────────────────────────────

import { useRef, useState } from "react";

const CORE_BASE = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm";

let ffmpegPromise = null;

async function loadFfmpeg(onProgress) {
  if (!ffmpegPromise) {
    ffmpegPromise = (async () => {
      const { FFmpeg } = await import("@ffmpeg/ffmpeg");
      const { toBlobURL } = await import("@ffmpeg/util");
      const ffmpeg = new FFmpeg();
      if (onProgress) {
        ffmpeg.on("progress", ({ progress }) => {
          if (Number.isFinite(progress)) onProgress(Math.max(0, Math.min(1, progress)));
        });
      }
      await ffmpeg.load({
        coreURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.wasm`, "application/wasm"),
      });
      return ffmpeg;
    })().catch((error) => {
      ffmpegPromise = null;
      throw error;
    });
  }
  return ffmpegPromise;
}

const fmtBytes = (bytes) => {
  if (!Number.isFinite(bytes)) return "—";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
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

const baseName = (name) => (name || "video").replace(/\.[^.]+$/, "") || "video";
const extOf = (name) => (name.split(".").pop() || "mp4").toLowerCase();

function buildArgs(inputName, outputName, outputFormat, quality, resolution, options = {}) {
  const args = [];
  if (options.trimStart > 0) args.push("-ss", String(options.trimStart));
  args.push("-i", inputName);
  if (options.trimEnd > options.trimStart) args.push("-t", String(options.trimEnd - options.trimStart));
  if (resolution !== "original") args.push("-vf", `scale=-2:${resolution}`);
  if (outputFormat === "mp4") {
    const crf = quality === "high" ? "18" : quality === "small" ? "28" : "23";
    args.push("-c:v", "libx264", "-preset", "veryfast", "-crf", crf, "-pix_fmt", "yuv420p");
    if (options.mute) args.push("-an"); else args.push("-c:a", "aac", "-b:a", "160k");
    args.push("-movflags", "+faststart");
  } else {
    const bitrate = quality === "high" ? "2M" : quality === "small" ? "500k" : "1M";
    args.push("-c:v", "libvpx", "-b:v", bitrate);
    if (options.mute) args.push("-an"); else args.push("-c:a", "libvorbis", "-b:a", "128k");
  }
  args.push(outputName);
  return args;
}

function VideoConverter({ defaultOutput, lockOutput = false, pickLabel, convertLabel, mode = "convert", accept = "video/*,.mp4,.webm,.mov,.mkv,.avi,.m4v" }) {
  const [file, setFile] = useState(null);
  const [duration, setDuration] = useState(0);
  const [outputFormat, setOutputFormat] = useState(defaultOutput);
  const [quality, setQuality] = useState("balanced");
  const [resolution, setResolution] = useState(mode === "compress" ? "720" : "original");
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(10);
  const [phase, setPhase] = useState(""); // loading | converting
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const ffmpegRef = useRef(null);
  const cancelledRef = useRef(false);

  const onPick = (picked) => {
    setFile(picked);
    setResult(null);
    setError("");
    setDuration(0);
    const url = URL.createObjectURL(picked);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      setDuration(video.duration || 0);
      URL.revokeObjectURL(url);
    };
    video.onerror = () => URL.revokeObjectURL(url);
    video.src = url;
  };

  const convert = async () => {
    if (!file) return;
    setError("");
    setResult(null);
    cancelledRef.current = false;
    try {
      setPhase("loading");
      const ffmpeg = await loadFfmpeg((p) => setProgress(p));
      ffmpegRef.current = ffmpeg;
      if (cancelledRef.current) return;
      setPhase("converting");
      setProgress(0);
      const { fetchFile } = await import("@ffmpeg/util");
      const inputName = `input.${extOf(file.name)}`;
      const outputName = `output.${outputFormat}`;
      await ffmpeg.writeFile(inputName, await fetchFile(file));
      const code = await ffmpeg.exec(buildArgs(inputName, outputName, outputFormat, quality, resolution, { mute: mode === "mute", trimStart: mode === "trim" ? trimStart : 0, trimEnd: mode === "trim" ? trimEnd : 0 }));
      if (cancelledRef.current) return;
      if (code !== 0) throw new Error("ffmpeg failed");
      const data = await ffmpeg.readFile(outputName);
      const blob = new Blob([data.buffer], { type: outputFormat === "mp4" ? "video/mp4" : "video/webm" });
      const filename = `${baseName(file.name)}.${outputFormat}`;
      setResult({ blob, filename, url: URL.createObjectURL(blob) });
      downloadBlob(blob, filename);
      await ffmpeg.deleteFile(inputName).catch(() => {});
      await ffmpeg.deleteFile(outputName).catch(() => {});
    } catch {
      if (!cancelledRef.current) {
        setError(
          "Conversion failed. The file may use a codec the browser engine cannot read, or it may be too large/long for browser memory. Try a shorter clip, lower resolution, or a different source file."
        );
      }
    } finally {
      setPhase("");
      setProgress(null);
    }
  };

  const cancel = () => {
    cancelledRef.current = true;
    try { ffmpegRef.current?.terminate(); } catch {}
    ffmpegPromise = null;
    ffmpegRef.current = null;
    setPhase("");
    setProgress(null);
    setError("Conversion cancelled. You can start again whenever you are ready.");
  };

  const reset = () => {
    setFile(null);
    setResult(null);
    setError("");
    setDuration(0);
  };

  const busy = phase !== "";

  return (
    <div className="widget">
      <div
        className="drop-zone"
        role="button"
        tabIndex={0}
        aria-label={pickLabel}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const picked = e.dataTransfer.files[0];
          if (picked) onPick(picked);
        }}
      >
        <div style={{ fontSize: "2rem" }} aria-hidden="true">🎬</div>
        <strong>{pickLabel}</strong>
        <div className="hint">Click to choose, or drag &amp; drop here. Your video never leaves your device.</div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          hidden
          onChange={(e) => {
            if (e.target.files[0]) onPick(e.target.files[0]);
            e.target.value = "";
          }}
        />
      </div>

      {file && (
        <p className="hint">
          📄 {file.name} · {fmtBytes(file.size)}{duration ? ` · ⏱️ ${fmtDuration(duration)}` : ""}
        </p>
      )}

      <div className="note-box">
        ℹ️ First use downloads the free converter engine (~30 MB) once, so it may take a
        little time. Conversion happens 100% in your browser — your video is never uploaded.
        Best for short clips: large or long videos can be slow or run out of browser memory,
        especially on phones.
      </div>
      {file && file.size > 100 * 1024 * 1024 && (
        <div className="note-box">
          ⚠️ This file is over 100 MB. Browser conversion may be very slow or fail — a shorter
          clip or lower output resolution will work much better.
        </div>
      )}

      {mode === "trim" && (
        <div className="row">
          <div className="grow">
            <label className="field-label" htmlFor="vc-trim-start">Start (seconds)</label>
            <input id="vc-trim-start" type="number" min="0" step="0.5" value={trimStart} onChange={(e) => setTrimStart(Number(e.target.value))} />
          </div>
          <div className="grow">
            <label className="field-label" htmlFor="vc-trim-end">End (seconds)</label>
            <input id="vc-trim-end" type="number" min="0" step="0.5" value={trimEnd} onChange={(e) => setTrimEnd(Number(e.target.value))} />
          </div>
        </div>
      )}
      <div className="row">
        {!lockOutput && (
          <div className="grow">
            <label className="field-label" htmlFor="vc-format">Output format</label>
            <select id="vc-format" value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)}>
              <option value="mp4">MP4 (best compatibility)</option>
              <option value="webm">WebM (smaller for web)</option>
            </select>
          </div>
        )}
        <div className="grow">
          <label className="field-label" htmlFor="vc-quality">Quality</label>
          <select id="vc-quality" value={quality} onChange={(e) => setQuality(e.target.value)}>
            <option value="high">High quality (larger file)</option>
            <option value="balanced">Balanced (recommended)</option>
            <option value="small">Smaller file</option>
          </select>
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="vc-resolution">Resolution</label>
          <select id="vc-resolution" value={resolution} onChange={(e) => setResolution(e.target.value)}>
            <option value="original">Original</option>
            <option value="720">720p HD</option>
            <option value="480">480p</option>
            <option value="360">360p (smallest)</option>
          </select>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {busy && (
        <div>
          <div className="progress-track" role="progressbar" aria-valuenow={progress ? Math.round(progress * 100) : 0} aria-valuemin={0} aria-valuemax={100} aria-label="Conversion progress">
            <div className="progress-fill" style={{ width: `${progress ? Math.round(progress * 100) : 3}%` }} />
          </div>
          <p className="hint">
            {phase === "loading"
              ? "Loading converter engine (first time only)…"
              : `Converting… ${progress ? Math.round(progress * 100) : 0}% — keep this tab open.`}
          </p>
        </div>
      )}

      <div className="btn-row">
        <button type="button" className="btn" disabled={!file || busy} onClick={convert}>
          {busy ? "Please wait…" : convertLabel}
        </button>
        {busy && (
          <button type="button" className="btn secondary" onClick={cancel}>✖ Cancel</button>
        )}
        {file && !busy && (
          <button type="button" className="btn secondary" onClick={reset}>Reset</button>
        )}
        {result && (
          <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>
            ⬇️ Download again ({fmtBytes(result.blob.size)})
          </button>
        )}
      </div>

      {result && (
        <>
          <div className="success-box">
            ✅ {result.filename} ({fmtBytes(result.blob.size)}) downloaded — converted 100% in your browser.
          </div>
          <video src={result.url} controls playsInline style={{ width: "100%", maxHeight: 320, borderRadius: 12, background: "#000" }} />
        </>
      )}
    </div>
  );
}

function WebmToMp4() {
  return <VideoConverter defaultOutput="mp4" lockOutput pickLabel="Choose a WebM video file" convertLabel="🎬 Convert to MP4" />;
}
function Mp4ToWebm() {
  return <VideoConverter defaultOutput="webm" lockOutput pickLabel="Choose an MP4 video file" convertLabel="🎬 Convert to WebM" />;
}
function VideoConverterTool() {
  return <VideoConverter defaultOutput="mp4" pickLabel="Choose a video file (MP4, WebM, MOV, MKV, AVI…)" convertLabel="🎬 Convert video" />;
}

function GifToMp4() {
  return <VideoConverter defaultOutput="mp4" lockOutput accept="image/gif,.gif" pickLabel="Choose an animated GIF file" convertLabel="📽️ Convert to MP4" />;
}
function VideoTrimmer() {
  return <VideoConverter defaultOutput="mp4" mode="trim" pickLabel="Choose a video to trim" convertLabel="✂️ Trim video" />;
}
function MuteVideo() {
  return <VideoConverter defaultOutput="mp4" mode="mute" pickLabel="Choose a video to mute" convertLabel="🔇 Remove audio" />;
}
function CompressVideo() {
  return <VideoConverter defaultOutput="mp4" mode="compress" pickLabel="Choose a video to compress" convertLabel="🗜️ Compress video" />;
}

export const widgetsVideo = {
  "webm-to-mp4-converter": WebmToMp4,
  "mp4-to-webm-converter": Mp4ToWebm,
  "video-converter": VideoConverterTool,
  "gif-to-mp4-converter": GifToMp4,
  "video-trimmer": VideoTrimmer,
  "mute-video": MuteVideo,
  "compress-video": CompressVideo,
};
