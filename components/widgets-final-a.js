"use client";

// ─────────────────────────────────────────────────────────────
// HamzixTech Studio — widgets final A (17 tools)
// Image enhancer / face blur / screenshot beautifier / image→SVG /
// photo editor, PDF compressor / PDF→JPG / JPG→PDF / protect PDF /
// PDF annotator / Word→PDF / PDF→Word, ringtone maker / audio
// joiner / voice changer, video speed changer / reverse video.
// EVERYTHING runs 100% in the visitor's browser: files are never
// uploaded. Heavy libraries (pdf-lib, pdfjs-dist, lamejs,
// ffmpeg.wasm) are dynamically imported only when a tool is used.
// Protect PDF uses a real, hand-written implementation of the PDF
// standard security handler (V2 / R3, 128-bit RC4) — see below.
// ─────────────────────────────────────────────────────────────

import { useCallback, useEffect, useRef, useState } from "react";

/* ───────────────────────── shared helpers ───────────────────────── */

function fmtBytes(bytes) {
  if (!Number.isFinite(bytes)) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
function fmtSecs(seconds) {
  if (!Number.isFinite(seconds)) return "—";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const baseName = (name) => (name || "output").replace(/\.[^.]+$/, "") || "output";
const extOf = (name) => ((name || "").split(".").pop() || "").toLowerCase();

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
function SelectField({ id, label, value, onChange, choices }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {choices.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </div>
  );
}
function Check({ id, label, checked, onChange }) {
  return (
    <label className="check-row" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}
function Slider({ id, label, value, min, max, step = 1, unit = "", onChange }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>
        {label}: <strong>{value}{unit}</strong>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} style={{ width: "100%" }} />
    </div>
  );
}
function Progress({ value, label }) {
  const pct = value == null ? null : Math.round(clamp(value, 0, 1) * 100);
  return (
    <div>
      <div className="progress-track" role="progressbar" aria-valuenow={pct ?? 0}
        aria-valuemin={0} aria-valuemax={100} aria-label={label || "Progress"}>
        <div className="progress-fill" style={{ width: `${pct == null ? 4 : Math.max(pct, 3)}%` }} />
      </div>
      <p className="hint">{label}{pct != null ? ` ${pct}%` : ""} — keep this tab open.</p>
    </div>
  );
}

/* Paste files from the clipboard anywhere on the tool page. */
function usePasteFiles(handler) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const onPaste = (e) => {
      const files = [...(e.clipboardData?.files || [])];
      if (files.length) ref.current(files);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);
}

function DropZone({ accept, multiple = false, label, hint, icon = "📁", onFiles }) {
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
      <div style={{ fontSize: "2rem" }} aria-hidden="true">{icon}</div>
      <strong>{label}</strong>
      <div className="hint">{hint || "Click to choose, drag & drop, or paste (Ctrl+V). Your file never leaves your device."}</div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(e) => {
          const files = [...e.target.files];
          if (files.length) onFiles(multiple ? files : [files[0]]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/* ───────────────────────── image helpers ───────────────────────── */

const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

/* Validate + decode an image file. Resolves {img,url,width,height,name,size}. */
function loadImageFile(file, maxBytes = MAX_IMAGE_BYTES) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("No file selected."));
    const okType = (file.type || "").startsWith("image/") ||
      ["png", "jpg", "jpeg", "webp", "gif", "bmp", "avif"].includes(extOf(file.name));
    if (!okType) return reject(new Error(`"${file.name}" is not an image file. Please choose a PNG, JPG, WebP, GIF or BMP image.`));
    if (file.size > maxBytes) return reject(new Error(`"${file.name}" is ${fmtBytes(file.size)} — the limit is ${fmtBytes(maxBytes)}. Please use a smaller image.`));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) {
        URL.revokeObjectURL(url);
        return reject(new Error(`"${file.name}" could not be read — the file may be corrupt.`));
      }
      resolve({ img, url, width: img.naturalWidth, height: img.naturalHeight, name: file.name, size: file.size, file });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`"${file.name}" could not be opened — it may be corrupt or in a format your browser cannot read (for example HEIC). Try a PNG or JPG.`));
    };
    img.src = url;
  });
}

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
const canvasBlob = (canvas, type = "image/png", quality) =>
  new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create the output image."))), type, quality));

/* Convolution sharpen; amount 0..1. Works in place on the canvas. */
function sharpenCanvas(canvas, amount) {
  if (amount <= 0) return canvas;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  if (w < 3 || h < 3) return canvas;
  const src = ctx.getImageData(0, 0, w, h);
  const out = ctx.createImageData(w, h);
  const s = src.data, o = out.data;
  const a = amount;
  const center = 1 + 4 * a;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        o[i] = s[i]; o[i + 1] = s[i + 1]; o[i + 2] = s[i + 2]; o[i + 3] = s[i + 3];
        continue;
      }
      for (let ch = 0; ch < 3; ch++) {
        const v = center * s[i + ch]
          - a * (s[i - 4 + ch] + s[i + 4 + ch] + s[i - w * 4 + ch] + s[i + w * 4 + ch]);
        o[i + ch] = clamp(v, 0, 255);
      }
      o[i + 3] = s[i + 3];
    }
  }
  ctx.putImageData(out, 0, 0);
  return canvas;
}

/* ───────────────────────── audio helpers ───────────────────────── */

async function decodeAudioFile(file, maxBytes = 100 * 1024 * 1024) {
  if (file.size > maxBytes) throw new Error(`"${file.name}" is ${fmtBytes(file.size)} — the limit is ${fmtBytes(maxBytes)}.`);
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) throw new Error("Your browser does not support WebAudio, so audio tools cannot run here.");
  const ctx = new AudioCtx();
  try {
    return await ctx.decodeAudioData(arrayBuffer);
  } catch {
    throw new Error(`"${file.name}" could not be decoded — it may be corrupt or in a format your browser cannot read. MP3, WAV, M4A and OGG usually work.`);
  } finally {
    ctx.close().catch(() => {});
  }
}
const channelsOf = (buffer) =>
  Array.from({ length: Math.min(buffer.numberOfChannels, 2) }, (_, i) => buffer.getChannelData(i));

function encodeWav(channels, sampleRate) {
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
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const s = clamp(channels[ch][i], -1, 1);
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: "audio/wav" });
}

const floatToInt16 = (float32) => {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = clamp(float32[i], -1, 1);
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return int16;
};

async function encodeMp3(channels, sampleRate, bitrate = 192) {
  const lamejs = await import("@breezystack/lamejs");
  const Mp3Encoder = lamejs.Mp3Encoder || lamejs.default?.Mp3Encoder;
  if (!Mp3Encoder) throw new Error("MP3 encoder failed to load.");
  const numChannels = Math.min(channels.length, 2);
  const encoder = new Mp3Encoder(numChannels, sampleRate, bitrate);
  const left = floatToInt16(channels[0]);
  const right = numChannels > 1 ? floatToInt16(channels[1]) : null;
  const blockSize = 1152 * 32;
  const parts = [];
  for (let i = 0; i < left.length; i += blockSize) {
    const data = right
      ? encoder.encodeBuffer(left.subarray(i, i + blockSize), right.subarray(i, i + blockSize))
      : encoder.encodeBuffer(left.subarray(i, i + blockSize));
    if (data.length) parts.push(new Uint8Array(data));
    if (i % (blockSize * 16) === 0) await new Promise((r) => setTimeout(r, 0));
  }
  const end = encoder.flush();
  if (end.length) parts.push(new Uint8Array(end));
  return new Blob(parts, { type: "audio/mpeg" });
}

/* Play processed channels; returns a stop function. */
function playChannels(channels, sampleRate, onEnded) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx();
  const buffer = ctx.createBuffer(channels.length, channels[0].length, sampleRate);
  channels.forEach((ch, i) => buffer.copyToChannel(ch, i));
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.onended = () => { ctx.close().catch(() => {}); if (onEnded) onEnded(); };
  source.start();
  return () => { try { source.stop(); } catch { /* already stopped */ } };
}

/* ───────────────────────── PDF helpers ───────────────────────── */

const MAX_PDF_BYTES = 60 * 1024 * 1024;

async function readPdfFile(file) {
  if (!file) throw new Error("No file selected.");
  if (file.size > MAX_PDF_BYTES) throw new Error(`"${file.name}" is ${fmtBytes(file.size)} — the limit is ${fmtBytes(MAX_PDF_BYTES)} for browser processing.`);
  const buf = new Uint8Array(await file.arrayBuffer());
  const head = String.fromCharCode(...buf.slice(0, 5));
  if (head !== "%PDF-") throw new Error(`"${file.name}" is not a PDF file (missing %PDF header). Please choose a real PDF.`);
  return buf;
}
async function loadPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfjs;
}
async function openPdfJs(bytes, password) {
  const pdfjs = await loadPdfJs();
  try {
    return await pdfjs.getDocument({ data: bytes.slice(), password: password || undefined }).promise;
  } catch (e) {
    if (e?.name === "PasswordException") throw new Error("This PDF is password-protected. Remove its password first, then try again.");
    throw new Error("This PDF could not be opened — it may be corrupt or use features the browser reader cannot handle.");
  }
}
/* Render one pdf.js page to a canvas at the given scale (1 = 72 dpi). */
async function renderPdfPage(pdf, pageNum, scale) {
  const page = await pdf.getPage(pageNum);
  const viewport = page.getViewport({ scale });
  const canvas = makeCanvas(viewport.width, viewport.height);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  const base = page.getViewport({ scale: 1 });
  return { canvas, widthPt: base.width, heightPt: base.height };
}

/* ═══════════════════════════════════════════════════════════════════
   PDF ENCRYPTION — standard security handler, V2 / R3, 128-bit RC4.
   pdf-lib cannot encrypt, so we rebuild the document with pdf-lib
   (plain objects, classic xref table), then post-process the bytes:
   every string and every stream is RC4-encrypted with its per-object
   key, an /Encrypt dictionary is added, and the xref table is
   rewritten with correct offsets. This is the real PDF password
   scheme (ISO 32000 §7.6) — Acrobat, Chrome, pdf.js etc. will ask
   for the password before opening the file.
   ═══════════════════════════════════════════════════════════════════ */
/* __PDF_ENCRYPT_START__ */
const PDF_PADDING = new Uint8Array([
  0x28, 0xbf, 0x4e, 0x5e, 0x4e, 0x75, 0x8a, 0x41, 0x64, 0x00, 0x4e, 0x56, 0xff, 0xfa, 0x01, 0x08,
  0x2e, 0x2e, 0x00, 0xb6, 0xd0, 0x68, 0x3e, 0x80, 0x2f, 0x0c, 0xa9, 0xfe, 0x64, 0x53, 0x69, 0x7a,
]);

/* Pure-JS MD5 (RFC 1321) over a Uint8Array → 16-byte Uint8Array. */
function md5(input) {
  const S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
  const K = new Int32Array(64);
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
  const origLen = input.length;
  const paddedLen = (((origLen + 9 + 63) >> 6) << 6);
  const msg = new Uint8Array(paddedLen);
  msg.set(input);
  msg[origLen] = 0x80;
  const dv = new DataView(msg.buffer);
  dv.setUint32(paddedLen - 8, (origLen << 3) >>> 0, true);
  dv.setUint32(paddedLen - 4, Math.floor(origLen / 536870912), true);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const M = new Int32Array(16);
  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i++) M[i] = dv.getInt32(off + i * 4, true);
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + K[i] + M[g]) | 0;
      A = D; D = C; C = B;
      const rot = (F << S[i]) | (F >>> (32 - S[i]));
      B = (B + rot) | 0;
    }
    a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
  }
  const out = new Uint8Array(16);
  const odv = new DataView(out.buffer);
  odv.setInt32(0, a0, true); odv.setInt32(4, b0, true);
  odv.setInt32(8, c0, true); odv.setInt32(12, d0, true);
  return out;
}

function rc4(key, data) {
  const S = new Uint8Array(256);
  for (let i = 0; i < 256; i++) S[i] = i;
  let j = 0;
  for (let i = 0; i < 256; i++) {
    j = (j + S[i] + key[i % key.length]) & 255;
    const t = S[i]; S[i] = S[j]; S[j] = t;
  }
  const out = new Uint8Array(data.length);
  let a = 0, b = 0;
  for (let n = 0; n < data.length; n++) {
    a = (a + 1) & 255;
    b = (b + S[a]) & 255;
    const t = S[a]; S[a] = S[b]; S[b] = t;
    out[n] = data[n] ^ S[(S[a] + S[b]) & 255];
  }
  return out;
}

const concatBytes = (...parts) => {
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
};
const padPassword = (bytes) => {
  const out = new Uint8Array(32);
  const n = Math.min(bytes.length, 32);
  out.set(bytes.slice(0, n));
  out.set(PDF_PADDING.slice(0, 32 - n), n);
  return out;
};
const latin1Bytes = (str) => {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff;
  return out;
};
const bytesToHex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0").toUpperCase()).join("");

/* Compute /O, /U and the file encryption key (algorithms 3.2–3.5, R=3). */
function pdfSecurityEntries(userPwd, ownerPwd, permissions, fileId) {
  const userPad = padPassword(userPwd);
  // /O entry (algorithm 3.3)
  let digest = md5(padPassword(ownerPwd.length ? ownerPwd : userPwd));
  for (let i = 0; i < 50; i++) digest = md5(digest.slice(0, 16));
  let ownerKey = digest.slice(0, 16);
  let oValue = rc4(ownerKey, userPad);
  for (let i = 1; i <= 19; i++) {
    oValue = rc4(ownerKey.map((b) => b ^ i), oValue);
  }
  // File encryption key (algorithm 3.2)
  const pBytes = new Uint8Array(4);
  new DataView(pBytes.buffer).setInt32(0, permissions, true);
  let keyDigest = md5(concatBytes(userPad, oValue, pBytes, fileId));
  for (let i = 0; i < 50; i++) keyDigest = md5(keyDigest.slice(0, 16));
  const fileKey = keyDigest.slice(0, 16);
  // /U entry (algorithm 3.5, R >= 3)
  let uValue = rc4(fileKey, md5(concatBytes(PDF_PADDING, fileId)));
  for (let i = 1; i <= 19; i++) {
    uValue = rc4(fileKey.map((b) => b ^ i), uValue);
  }
  uValue = concatBytes(uValue, PDF_PADDING.slice(0, 16));
  return { oValue, uValue, fileKey };
}

function objectKey(fileKey, objNum, genNum) {
  const extra = new Uint8Array([
    objNum & 0xff, (objNum >> 8) & 0xff, (objNum >> 16) & 0xff,
    genNum & 0xff, (genNum >> 8) & 0xff,
  ]);
  return md5(concatBytes(fileKey, extra)).slice(0, 16);
}

/* Encrypt every literal/hex string in an object body (outside streams),
   re-encoding each as a hex string. Returns the rewritten body text. */
function encryptStringsInBody(body, key) {
  let out = "";
  let i = 0;
  const n = body.length;
  while (i < n) {
    const ch = body[i];
    if (ch === "(") {
      // Literal string: handle escapes and nested parentheses.
      let depth = 1, j = i + 1;
      const bytes = [];
      while (j < n && depth > 0) {
        const c = body[j];
        if (c === "\\") {
          const e = body[j + 1];
          if (e === "n") { bytes.push(10); j += 2; }
          else if (e === "r") { bytes.push(13); j += 2; }
          else if (e === "t") { bytes.push(9); j += 2; }
          else if (e === "b") { bytes.push(8); j += 2; }
          else if (e === "f") { bytes.push(12); j += 2; }
          else if (e === "(" || e === ")" || e === "\\") { bytes.push(e.charCodeAt(0)); j += 2; }
          else if (e >= "0" && e <= "7") {
            let oct = e, k = j + 2;
            while (k < n && k < j + 4 && body[k] >= "0" && body[k] <= "7") { oct += body[k]; k++; }
            bytes.push(parseInt(oct, 8) & 0xff);
            j = k;
          } else if (e === "\r" || e === "\n") {
            j += 2;
            if (e === "\r" && body[j] === "\n") j++;
          } else { bytes.push(e.charCodeAt(0) & 0xff); j += 2; }
        } else if (c === "(") { depth++; bytes.push(40); j++; }
        else if (c === ")") {
          depth--;
          if (depth > 0) bytes.push(41);
          j++;
        } else { bytes.push(c.charCodeAt(0) & 0xff); j++; }
      }
      out += `<${bytesToHex(rc4(key, new Uint8Array(bytes)))}>`;
      i = j;
    } else if (ch === "<" && body[i + 1] === "<") {
      out += "<<";
      i += 2;
    } else if (ch === ">" && body[i + 1] === ">") {
      out += ">>";
      i += 2;
    } else if (ch === "<") {
      // Hex string (a lone "<" not starting a dictionary).
      const end = body.indexOf(">", i);
      if (end === -1) { out += ch; i++; continue; }
      const hex = body.slice(i + 1, end).replace(/\s+/g, "");
      if (/^[0-9a-fA-F]*$/.test(hex)) {
        const padded = hex.length % 2 ? hex + "0" : hex;
        const bytes = new Uint8Array(padded.length / 2);
        for (let k = 0; k < bytes.length; k++) bytes[k] = parseInt(padded.substr(k * 2, 2), 16);
        out += `<${bytesToHex(rc4(key, bytes))}>`;
      } else {
        out += body.slice(i, end + 1);
      }
      i = end + 1;
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

/*
 * Encrypt a plain-object PDF (as produced by pdf-lib with
 * useObjectStreams:false). userPassword/ownerPassword are strings
 * (Latin-1; characters above U+00FF are folded to their low byte).
 * permissions is the signed /P integer. Returns Uint8Array.
 */
function encryptPdfBytes(pdfBytes, userPassword, ownerPassword, permissions) {
  const text = new TextDecoder("latin1").decode(pdfBytes);
  if (!text.startsWith("%PDF-")) throw new Error("Not a PDF file.");
  // Locate indirect objects. Stream data is binary, so we scan for
  // "obj"/"stream"/"endstream"/"endobj" structurally: after a stream
  // keyword we use /Length to jump over the raw bytes exactly.
  const objects = []; // {num, gen, bodyText, streamBytes|null}
  const objRe = /(\d+)\s+(\d+)\s+obj\b/g;
  let m;
  let trailerRoot = null, trailerInfo = null;
  while ((m = objRe.exec(text)) !== null) {
    const num = parseInt(m[1], 10);
    const gen = parseInt(m[2], 10);
    const bodyStart = objRe.lastIndex;
    const streamIdx = text.indexOf("\nstream", bodyStart);
    const endObjIdx = text.indexOf("endobj", bodyStart);
    if (endObjIdx === -1) throw new Error("Malformed PDF: object without endobj.");
    if (streamIdx !== -1 && streamIdx < endObjIdx) {
      const dictText = text.slice(bodyStart, streamIdx);
      const lenMatch = /\/Length\s+(\d+)(?!\s+\d+\s+R)/.exec(dictText);
      let dataStart = streamIdx + "\nstream".length;
      if (text[dataStart] === "\r" && text[dataStart + 1] === "\n") dataStart += 2;
      else if (text[dataStart] === "\n" || text[dataStart] === "\r") dataStart += 1;
      let dataEnd;
      if (lenMatch) {
        dataEnd = dataStart + parseInt(lenMatch[1], 10);
      } else {
        dataEnd = text.indexOf("\nendstream", dataStart);
        if (dataEnd === -1) throw new Error("Malformed PDF: stream without endstream.");
      }
      objects.push({ num, gen, bodyText: dictText, streamBytes: pdfBytes.slice(dataStart, dataEnd) });
      objRe.lastIndex = text.indexOf("endobj", dataEnd) + 6;
    } else {
      objects.push({ num, gen, bodyText: text.slice(bodyStart, endObjIdx), streamBytes: null });
      objRe.lastIndex = endObjIdx + 6;
    }
  }
  if (!objects.length) throw new Error("Malformed PDF: no objects found.");
  const trailerIdx = text.lastIndexOf("trailer");
  if (trailerIdx !== -1) {
    const trailerText = text.slice(trailerIdx);
    const rootMatch = /\/Root\s+(\d+)\s+(\d+)\s+R/.exec(trailerText);
    const infoMatch = /\/Info\s+(\d+)\s+(\d+)\s+R/.exec(trailerText);
    if (rootMatch) trailerRoot = `${rootMatch[1]} ${rootMatch[2]} R`;
    if (infoMatch) trailerInfo = `${infoMatch[1]} ${infoMatch[2]} R`;
  }
  if (!trailerRoot) {
    const catalog = objects.find((o) => /\/Type\s*\/Catalog/.test(o.bodyText));
    if (!catalog) throw new Error("Malformed PDF: no catalog found.");
    trailerRoot = `${catalog.num} ${catalog.gen} R`;
  }

  const fileId = md5(concatBytes(pdfBytes.slice(0, 4096), latin1Bytes(String(Date.now()))));
  const { oValue, uValue, fileKey } = pdfSecurityEntries(
    latin1Bytes(userPassword), latin1Bytes(ownerPassword || ""), permissions, fileId);

  const maxNum = Math.max(...objects.map((o) => o.num));
  const encryptNum = maxNum + 1;
  const size = encryptNum + 1;

  const parts = [];
  let offset = 0;
  const push = (bytes) => { parts.push(bytes); offset += bytes.length; };
  const pushText = (str) => push(latin1Bytes(str));

  pushText("%PDF-1.7\n%\xE2\xE3\xCF\xD3\n");
  const offsets = new Map();
  const sorted = [...objects].sort((a, b) => a.num - b.num);
  for (const obj of sorted) {
    offsets.set(obj.num, offset);
    const key = objectKey(fileKey, obj.num, obj.gen);
    pushText(`${obj.num} ${obj.gen} obj`);
    pushText(encryptStringsInBody(obj.bodyText, key));
    if (obj.streamBytes) {
      pushText("stream\n");
      push(rc4(key, obj.streamBytes));
      pushText("\nendstream\n");
    }
    pushText("endobj\n");
  }
  offsets.set(encryptNum, offset);
  pushText(
    `${encryptNum} 0 obj\n<< /Filter /Standard /V 2 /R 3 /Length 128 ` +
    `/P ${permissions} /O <${bytesToHex(oValue)}> /U <${bytesToHex(uValue)}> >>\nendobj\n`);

  const xrefOffset = offset;
  let xref = `xref\n0 ${size}\n0000000000 65535 f \n`;
  for (let i = 1; i < size; i++) {
    const off = offsets.get(i);
    xref += off == null
      ? "0000000000 65535 f \n"
      : `${String(off).padStart(10, "0")} 00000 n \n`;
  }
  const idHex = bytesToHex(fileId);
  xref += `trailer\n<< /Size ${size} /Root ${trailerRoot}` +
    (trailerInfo ? ` /Info ${trailerInfo}` : "") +
    ` /Encrypt ${encryptNum} 0 R /ID [<${idHex}><${idHex}>] >>\n` +
    `startxref\n${xrefOffset}\n%%EOF\n`;
  pushText(xref);
  return concatBytes(...parts);
}
/* __PDF_ENCRYPT_END__ */

/* ───────────────────────── ffmpeg helpers ───────────────────────── */

const FFMPEG_CORE_BASE = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm";
let ffmpegPromise = null;

async function loadFfmpeg(onProgress) {
  if (!ffmpegPromise) {
    ffmpegPromise = (async () => {
      const { FFmpeg } = await import("@ffmpeg/ffmpeg");
      const { toBlobURL } = await import("@ffmpeg/util");
      const ffmpeg = new FFmpeg();
      if (onProgress) {
        ffmpeg.on("progress", ({ progress }) => {
          if (Number.isFinite(progress)) onProgress(clamp(progress, 0, 1));
        });
      }
      await ffmpeg.load({
        coreURL: await toBlobURL(`${FFMPEG_CORE_BASE}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${FFMPEG_CORE_BASE}/ffmpeg-core.wasm`, "application/wasm"),
      });
      return ffmpeg;
    })().catch((error) => {
      ffmpegPromise = null;
      throw error;
    });
  }
  return ffmpegPromise;
}

/* ═══════════════════════ image tools ═══════════════════════ */

/* ── 1. Image enhancer ── */
function enhanceCanvas(img, s, scale, maxDim) {
  let w = img.naturalWidth * scale;
  let h = img.naturalHeight * scale;
  const cap = Math.min(maxDim, 8000);
  if (Math.max(w, h) > cap) {
    const k = cap / Math.max(w, h);
    w *= k; h *= k;
  }
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.filter = `brightness(${s.brightness}%) contrast(${s.contrast}%) saturate(${s.saturation}%)`;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  if (s.denoise) {
    // Gentle blur-blend: a blurred copy at low alpha smooths grain
    // while the sharp original underneath keeps the detail.
    const blur = makeCanvas(canvas.width, canvas.height);
    const bctx = blur.getContext("2d");
    bctx.filter = "blur(1.5px)";
    bctx.drawImage(canvas, 0, 0);
    ctx.filter = "none";
    ctx.globalAlpha = 0.45;
    ctx.drawImage(blur, 0, 0);
    ctx.globalAlpha = 1;
  }
  ctx.filter = "none";
  if (s.sharpness > 0) sharpenCanvas(canvas, s.sharpness / 100);
  return canvas;
}

function ImageEnhancer() {
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [s, setS] = useState({ brightness: 100, contrast: 100, saturation: 100, sharpness: 0, denoise: false });
  const [upscale, setUpscale] = useState("1");
  const [compare, setCompare] = useState(50);
  const previewRef = useRef(null);
  const set = (patch) => setS((prev) => ({ ...prev, ...patch }));

  const pick = useCallback(async (files) => {
    setError("");
    try {
      const loaded = await loadImageFile(files[0]);
      setImage((prev) => { if (prev) URL.revokeObjectURL(prev.url); return loaded; });
    } catch (e) { setError(e.message); }
  }, []);
  usePasteFiles(pick);

  useEffect(() => {
    if (!image || !previewRef.current) return;
    const rendered = enhanceCanvas(image.img, s, 1, 1400);
    const target = previewRef.current;
    target.width = rendered.width;
    target.height = rendered.height;
    target.getContext("2d").drawImage(rendered, 0, 0);
  }, [image, s]);

  const autoEnhance = () => {
    if (!image) return;
    const sample = makeCanvas(160, Math.max(1, Math.round(160 * image.height / image.width)));
    const ctx = sample.getContext("2d");
    ctx.drawImage(image.img, 0, 0, sample.width, sample.height);
    const data = ctx.getImageData(0, 0, sample.width, sample.height).data;
    let sum = 0, sumSq = 0, satSum = 0, count = 0;
    for (let i = 0; i < data.length; i += 16) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      sum += lum; sumSq += lum * lum;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      satSum += mx === 0 ? 0 : (mx - mn) / mx;
      count++;
    }
    const mean = sum / count;
    const std = Math.sqrt(Math.max(0, sumSq / count - mean * mean));
    const avgSat = satSum / count;
    setS({
      brightness: Math.round(clamp(100 + (128 - mean) * 0.35, 80, 135)),
      contrast: Math.round(clamp(100 + (55 - std) * 0.7, 95, 145)),
      saturation: Math.round(clamp(100 + (0.32 - avgSat) * 90, 100, 150)),
      sharpness: 35,
      denoise: s.denoise,
    });
  };

  const download = async (format) => {
    if (!image) return;
    setBusy(true);
    setError("");
    try {
      // Let the busy state paint before the heavy full-res pass.
      await new Promise((r) => setTimeout(r, 30));
      const canvas = enhanceCanvas(image.img, s, Number(upscale), 8000);
      const blob = await canvasBlob(canvas, format === "jpg" ? "image/jpeg" : "image/png", 0.92);
      downloadBlob(blob, `${baseName(image.name)}-enhanced.${format}`);
    } catch (e) {
      setError(e.message || "Enhancement failed — the image may be too large for your device's memory. Try 1x upscale.");
    } finally { setBusy(false); }
  };

  const reset = () => {
    if (image) URL.revokeObjectURL(image.url);
    setImage(null);
    setError("");
    setS({ brightness: 100, contrast: 100, saturation: 100, sharpness: 0, denoise: false });
    setUpscale("1");
  };

  const outW = image ? Math.min(image.width * Number(upscale), 8000, Math.round(8000 * image.width / Math.max(image.width, image.height)) || 8000) : 0;
  const outH = image ? Math.round(outW * image.height / image.width) : 0;

  return (
    <div className="widget">
      <DropZone accept="image/*" icon="🖼️" label="Drop an image here or click to browse"
        hint="PNG, JPG, WebP… up to 25 MB. Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {image && (
        <>
          <p className="hint">📄 {image.name} · {image.width}×{image.height}px · {fmtBytes(image.size)}</p>
          <div style={{ position: "relative", lineHeight: 0, borderRadius: 12, overflow: "hidden" }}>
            <img src={image.url} alt="Original" style={{ width: "100%", display: "block" }} />
            <canvas ref={previewRef} aria-label="Enhanced preview"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", clipPath: `inset(0 ${100 - compare}% 0 0)` }} />
            <div aria-hidden="true" style={{ position: "absolute", top: 0, bottom: 0, left: `${compare}%`, width: 2, background: "#fff", boxShadow: "0 0 6px rgba(0,0,0,.6)" }} />
            <span style={{ position: "absolute", top: 8, left: 8, background: "rgba(0,0,0,.55)", color: "#fff", padding: "2px 8px", borderRadius: 999, fontSize: 12, lineHeight: 1.4 }}>Enhanced</span>
            <span style={{ position: "absolute", top: 8, right: 8, background: "rgba(0,0,0,.55)", color: "#fff", padding: "2px 8px", borderRadius: 999, fontSize: 12, lineHeight: 1.4 }}>Original</span>
          </div>
          <Slider id="ie-compare" label="Before / after comparison" value={compare} min={0} max={100} unit="%" onChange={setCompare} />
          <div className="row">
            <Slider id="ie-bright" label="Brightness" value={s.brightness} min={40} max={180} unit="%" onChange={(v) => set({ brightness: v })} />
            <Slider id="ie-contrast" label="Contrast" value={s.contrast} min={40} max={180} unit="%" onChange={(v) => set({ contrast: v })} />
          </div>
          <div className="row">
            <Slider id="ie-sat" label="Saturation" value={s.saturation} min={0} max={220} unit="%" onChange={(v) => set({ saturation: v })} />
            <Slider id="ie-sharp" label="Sharpness" value={s.sharpness} min={0} max={100} unit="%" onChange={(v) => set({ sharpness: v })} />
          </div>
          <div className="row">
            <SelectField id="ie-upscale" label="Upscale output" value={upscale} onChange={setUpscale}
              choices={[["1", "1x (original size)"], ["2", "2x upscale"], ["4", "4x upscale"]]} />
            <div className="grow">
              <span className="field-label">Noise reduction</span>
              <Check id="ie-denoise" label="Denoise (soften grain)" checked={s.denoise} onChange={(v) => set({ denoise: v })} />
            </div>
          </div>
          <p className="hint">Output size: about {outW}×{outH}px (capped at 8000px on the longest side). Upscaling uses high-quality smoothing plus sharpening — it cannot invent detail that was never in the photo.</p>
          <div className="btn-row">
            <button type="button" className="btn" onClick={autoEnhance}>✨ Auto Enhance</button>
            <button type="button" className="btn" disabled={busy} onClick={() => download("png")}>{busy ? "Working…" : "⬇️ Download PNG"}</button>
            <button type="button" className="btn secondary" disabled={busy} onClick={() => download("jpg")}>⬇️ Download JPG</button>
            <button type="button" className="btn secondary" onClick={reset}>Reset</button>
          </div>
        </>
      )}
    </div>
  );
}

/* ── 2. Face blur (manual boxes — no AI claim) ── */
function renderBlurred(img, boxes, mode, strength, maxDim) {
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, w, h);
  for (const box of boxes) {
    const x = Math.round(box.x * w), y = Math.round(box.y * h);
    const bw = Math.max(2, Math.round(box.w * w)), bh = Math.max(2, Math.round(box.h * h));
    if (mode === "pixelate") {
      const cells = Math.max(2, Math.round(26 - strength * 0.22));
      const tiny = makeCanvas(cells, Math.max(2, Math.round(cells * bh / bw)));
      tiny.getContext("2d").drawImage(canvas, x, y, bw, bh, 0, 0, tiny.width, tiny.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tiny, 0, 0, tiny.width, tiny.height, x, y, bw, bh);
      ctx.imageSmoothingEnabled = true;
    } else {
      const region = makeCanvas(bw, bh);
      const rctx = region.getContext("2d");
      rctx.filter = `blur(${Math.max(2, strength / 4)}px)`;
      // Draw slightly oversized so blur edges don't show a hard frame.
      rctx.drawImage(img, box.x * img.naturalWidth, box.y * img.naturalHeight,
        box.w * img.naturalWidth, box.h * img.naturalHeight, -4, -4, bw + 8, bh + 8);
      ctx.drawImage(region, x, y);
    }
  }
  return canvas;
}

function FaceBlurTool() {
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [boxes, setBoxes] = useState([]);
  const [draft, setDraft] = useState(null);
  const [mode, setMode] = useState("blur");
  const [strength, setStrength] = useState(60);
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef(null);
  const dragStart = useRef(null);

  const pick = useCallback(async (files) => {
    setError("");
    try {
      const loaded = await loadImageFile(files[0]);
      setImage((prev) => { if (prev) URL.revokeObjectURL(prev.url); return loaded; });
      setBoxes([]);
    } catch (e) { setError(e.message); }
  }, []);
  usePasteFiles(pick);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const rendered = renderBlurred(image.img, boxes, mode, strength, 1400);
    const target = canvasRef.current;
    target.width = rendered.width;
    target.height = rendered.height;
    target.getContext("2d").drawImage(rendered, 0, 0);
  }, [image, boxes, mode, strength]);

  const toNorm = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
    };
  };
  const onDown = (e) => {
    e.preventDefault();
    canvasRef.current.setPointerCapture?.(e.pointerId);
    dragStart.current = toNorm(e);
    setDraft(null);
  };
  const onMove = (e) => {
    if (!dragStart.current) return;
    const p = toNorm(e);
    const a = dragStart.current;
    setDraft({
      x: Math.min(a.x, p.x), y: Math.min(a.y, p.y),
      w: Math.abs(p.x - a.x), h: Math.abs(p.y - a.y),
    });
  };
  const onUp = () => {
    if (draft && draft.w > 0.01 && draft.h > 0.01) setBoxes((b) => [...b, draft]);
    dragStart.current = null;
    setDraft(null);
  };

  const download = async () => {
    if (!image) return;
    setBusy(true);
    try {
      await new Promise((r) => setTimeout(r, 30));
      const canvas = renderBlurred(image.img, boxes, mode, strength, 8000);
      downloadBlob(await canvasBlob(canvas, "image/png"), `${baseName(image.name)}-blurred.png`);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const reset = () => {
    if (image) URL.revokeObjectURL(image.url);
    setImage(null); setBoxes([]); setError("");
  };

  return (
    <div className="widget">
      <DropZone accept="image/*" icon="🫥" label="Drop a photo here or click to browse"
        hint="PNG, JPG, WebP… up to 25 MB. Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      <div className="note-box">
        ℹ️ This tool does <strong>not</strong> use AI face detection — you draw the boxes yourself,
        which also works for license plates, documents, screens and anything else you want to hide.
        Drag on the photo to cover an area; add as many boxes as you need.
      </div>
      {image && (
        <>
          <p className="hint">📄 {image.name} · {image.width}×{image.height}px · {boxes.length} area{boxes.length === 1 ? "" : "s"} covered — drag on the image to add one.</p>
          <div style={{ position: "relative", lineHeight: 0, borderRadius: 12, overflow: "hidden" }}>
            <canvas ref={canvasRef} aria-label="Photo — drag to mark areas to hide"
              style={{ width: "100%", display: "block", touchAction: "none", cursor: "crosshair" }}
              onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
            {[...boxes, ...(draft ? [draft] : [])].map((b, i) => (
              <div key={i} aria-hidden="true" style={{
                position: "absolute", left: `${b.x * 100}%`, top: `${b.y * 100}%`,
                width: `${b.w * 100}%`, height: `${b.h * 100}%`,
                border: "2px dashed #fff", boxShadow: "0 0 0 1px rgba(0,0,0,.5)", pointerEvents: "none",
              }} />
            ))}
          </div>
          <div className="row">
            <SelectField id="fb-mode" label="Hide style" value={mode} onChange={setMode}
              choices={[["blur", "Blur"], ["pixelate", "Pixelate (mosaic)"]]} />
            <Slider id="fb-strength" label="Strength" value={strength} min={10} max={100} unit="%" onChange={setStrength} />
          </div>
          <div className="btn-row">
            <button type="button" className="btn" disabled={busy || !boxes.length} onClick={download}>
              {busy ? "Working…" : "⬇️ Download PNG"}
            </button>
            <button type="button" className="btn secondary" disabled={!boxes.length}
              onClick={() => setBoxes((b) => b.slice(0, -1))}>↩ Undo last box</button>
            <button type="button" className="btn secondary" disabled={!boxes.length} onClick={() => setBoxes([])}>Clear all</button>
            <button type="button" className="btn secondary" onClick={reset}>Reset</button>
          </div>
          {!boxes.length && <p className="hint">Draw at least one box on the photo to enable download.</p>}
        </>
      )}
    </div>
  );
}

/* ── 3. Screenshot beautifier ── */
const GRADIENTS = [
  ["Sunset", ["#ff9966", "#ff5e62"]],
  ["Ocean", ["#2193b0", "#6dd5ed"]],
  ["Violet", ["#8e2de2", "#ff6a00"]],
  ["Mint", ["#11998e", "#38ef7d"]],
  ["Night", ["#232526", "#414345"]],
  ["Peach", ["#ffecd2", "#fcb69f"]],
  ["Royal", ["#141e30", "#35577d"]],
  ["Candy", ["#ee9ca7", "#ffdde1"]],
  ["Forest", ["#134e5e", "#71b280"]],
  ["Mono", ["#f5f7fa", "#c3cfe2"]],
];

function renderScreenshot(img, opts, maxDim) {
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const iw = Math.round(img.naturalWidth * scale);
  const ih = Math.round(img.naturalHeight * scale);
  // Padding/radius sliders are in px at a 1200px-wide reference image,
  // scaled proportionally so preview and download look identical.
  const unit = iw / 1200;
  const pad = Math.round(opts.padding * unit);
  const barH = opts.frame ? Math.max(28, Math.round(iw * 0.045)) : 0;
  const radius = Math.round(opts.radius * unit);
  const canvas = makeCanvas(iw + pad * 2, ih + barH + pad * 2);
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, opts.colors[0]);
  grad.addColorStop(1, opts.colors[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const x = pad, y = pad, w = iw, h = ih + barH;
  const roundRect = (cx, cy, cw, ch, r) => {
    ctx.beginPath();
    ctx.moveTo(cx + r, cy);
    ctx.arcTo(cx + cw, cy, cx + cw, cy + ch, r);
    ctx.arcTo(cx + cw, cy + ch, cx, cy + ch, r);
    ctx.arcTo(cx, cy + ch, cx, cy, r);
    ctx.arcTo(cx, cy, cx + cw, cy, r);
    ctx.closePath();
  };
  // Shadow
  ctx.save();
  ctx.shadowColor = `rgba(0,0,0,${opts.shadow / 100})`;
  ctx.shadowBlur = Math.round(60 * scale) + 10;
  ctx.shadowOffsetY = Math.round(24 * scale);
  ctx.fillStyle = "#ffffff";
  roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.restore();
  // Clip + content
  ctx.save();
  roundRect(x, y, w, h, radius);
  ctx.clip();
  if (opts.frame) {
    ctx.fillStyle = opts.darkFrame ? "#2b2b2f" : "#f1f1f4";
    ctx.fillRect(x, y, w, barH);
    const dotR = Math.max(4, barH * 0.16);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x + barH * 0.55 + i * dotR * 2.6, y + barH / 2, dotR, 0, Math.PI * 2);
      ctx.fill();
    });
    const pillX = x + barH * 2.4;
    const pillW = w - barH * 3;
    ctx.fillStyle = opts.darkFrame ? "#3a3a40" : "#ffffff";
    roundRect(pillX, y + barH * 0.2, pillW, barH * 0.6, barH * 0.3);
    ctx.fill();
    ctx.fillStyle = opts.darkFrame ? "#cfcfd6" : "#55565e";
    ctx.font = `${Math.max(11, Math.round(barH * 0.34))}px system-ui, sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillText(opts.urlText || "your-website.com", pillX + 14, y + barH / 2 + 1, pillW - 28);
  }
  ctx.drawImage(img, x, y + barH, iw, ih);
  ctx.restore();
  return canvas;
}

function ScreenshotBeautifier() {
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [preset, setPreset] = useState("Sunset");
  const [padding, setPadding] = useState(48);
  const [radius, setRadius] = useState(16);
  const [shadow, setShadow] = useState(35);
  const [frame, setFrame] = useState(true);
  const [darkFrame, setDarkFrame] = useState(false);
  const [urlText, setUrlText] = useState("your-website.com");
  const [busy, setBusy] = useState(false);
  const previewRef = useRef(null);

  const pick = useCallback(async (files) => {
    setError("");
    try {
      const loaded = await loadImageFile(files[0]);
      setImage((prev) => { if (prev) URL.revokeObjectURL(prev.url); return loaded; });
    } catch (e) { setError(e.message); }
  }, []);
  usePasteFiles(pick);

  const opts = {
    colors: (GRADIENTS.find(([name]) => name === preset) || GRADIENTS[0])[1],
    padding, radius, shadow, frame, darkFrame, urlText,
  };
  useEffect(() => {
    if (!image || !previewRef.current) return;
    const rendered = renderScreenshot(image.img, opts, 1200);
    const target = previewRef.current;
    target.width = rendered.width;
    target.height = rendered.height;
    target.getContext("2d").drawImage(rendered, 0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image, preset, padding, radius, shadow, frame, darkFrame, urlText]);

  const download = async () => {
    if (!image) return;
    setBusy(true);
    try {
      await new Promise((r) => setTimeout(r, 30));
      const canvas = renderScreenshot(image.img, opts, 4000);
      downloadBlob(await canvasBlob(canvas, "image/png"), `${baseName(image.name)}-beautiful.png`);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const reset = () => {
    if (image) URL.revokeObjectURL(image.url);
    setImage(null); setError("");
  };

  return (
    <div className="widget">
      <DropZone accept="image/*" icon="📸" label="Drop a screenshot here or click to browse"
        hint="PNG, JPG, WebP… up to 25 MB. Tip: take a screenshot, then just press Ctrl+V here."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {image && (
        <>
          <p className="hint">📄 {image.name} · {image.width}×{image.height}px</p>
          <canvas ref={previewRef} aria-label="Beautified screenshot preview"
            style={{ width: "100%", display: "block", borderRadius: 12 }} />
          <div className="field-label">Background gradient</div>
          <div className="chips" style={{ justifyContent: "flex-start", margin: "4px 0 10px" }}>
            {GRADIENTS.map(([name, colors]) => (
              <button key={name} type="button" className={`chip${preset === name ? " active" : ""}`}
                onClick={() => setPreset(name)}
                style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`, color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,.5)" }}>
                {name}
              </button>
            ))}
          </div>
          <div className="row">
            <Slider id="sb-pad" label="Padding" value={padding} min={0} max={160} unit="px" onChange={setPadding} />
            <Slider id="sb-radius" label="Corner radius" value={radius} min={0} max={48} unit="px" onChange={setRadius} />
            <Slider id="sb-shadow" label="Shadow" value={shadow} min={0} max={80} unit="%" onChange={setShadow} />
          </div>
          <div className="row">
            <div className="grow">
              <span className="field-label">Browser frame</span>
              <Check id="sb-frame" label="Show browser bar" checked={frame} onChange={setFrame} />
              <Check id="sb-dark" label="Dark browser bar" checked={darkFrame} onChange={setDarkFrame} />
            </div>
            <div className="grow">
              <label className="field-label" htmlFor="sb-url">Address bar text</label>
              <input id="sb-url" type="text" value={urlText} maxLength={60}
                onChange={(e) => setUrlText(e.target.value)} disabled={!frame} />
            </div>
          </div>
          <div className="btn-row">
            <button type="button" className="btn" disabled={busy} onClick={download}>
              {busy ? "Working…" : "⬇️ Download PNG"}
            </button>
            <button type="button" className="btn secondary" onClick={reset}>Reset</button>
          </div>
        </>
      )}
    </div>
  );
}

/* ── 4. Image to SVG converter ── */
function traceLiteSvg(img, cols, levels) {
  const rows = Math.max(1, Math.round(cols * img.naturalHeight / img.naturalWidth));
  const cappedRows = Math.min(rows, Math.floor(20000 / cols));
  const sample = makeCanvas(cols, cappedRows);
  const ctx = sample.getContext("2d");
  ctx.drawImage(img, 0, 0, cols, cappedRows);
  const data = ctx.getImageData(0, 0, cols, cappedRows).data;
  const step = 255 / (levels - 1);
  const quantize = (v) => Math.round(Math.round(v / step) * step);
  const colorAt = (x, y) => {
    const i = (y * cols + x) * 4;
    if (data[i + 3] < 16) return null;
    const r = quantize(data[i]), g = quantize(data[i + 1]), b = quantize(data[i + 2]);
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  };
  const rects = [];
  for (let y = 0; y < cappedRows; y++) {
    let x = 0;
    while (x < cols) {
      const color = colorAt(x, y);
      if (!color) { x++; continue; }
      let run = 1;
      while (x + run < cols && colorAt(x + run, y) === color) run++;
      rects.push(`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${color}"/>`);
      x += run;
    }
  }
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols} ${cappedRows}" width="${img.naturalWidth}" height="${img.naturalHeight}" shape-rendering="crispEdges">${rects.join("")}</svg>`,
    rectCount: rects.length,
    rows: cappedRows,
  };
}

function ImageToSvg() {
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("embed");
  const [cols, setCols] = useState(80);
  const [levels, setLevels] = useState(4);
  const [result, setResult] = useState(null); // {svg, note, previewUrl}

  const pick = useCallback(async (files) => {
    setError("");
    setResult(null);
    try {
      const loaded = await loadImageFile(files[0]);
      setImage((prev) => { if (prev) URL.revokeObjectURL(prev.url); return loaded; });
    } catch (e) { setError(e.message); }
  }, []);
  usePasteFiles(pick);

  const convert = async () => {
    if (!image) return;
    setError("");
    try {
      let svg, note;
      if (mode === "embed") {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Could not read the image file."));
          reader.readAsDataURL(image.file);
        });
        svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${image.width} ${image.height}" width="${image.width}" height="${image.height}"><image width="${image.width}" height="${image.height}" href="${dataUrl}"/></svg>`;
        note = "Embed mode wraps your original raster image inside an SVG file. It scales as a container, but the picture inside is still pixels — it will not become sharper when enlarged.";
      } else {
        const traced = traceLiteSvg(image.img, cols, levels);
        svg = traced.svg;
        note = `Trace-lite mode posterized the image to a ${cols}×${traced.rows} grid with ${levels} levels per colour channel (${traced.rectCount.toLocaleString()} rectangles, horizontal runs merged). Best for logos, icons and flat illustrations — photos will look pixel-art style.`;
      }
      setResult((prev) => {
        if (prev) URL.revokeObjectURL(prev.previewUrl);
        return { svg, note, previewUrl: URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })) };
      });
    } catch (e) { setError(e.message); }
  };

  const reset = () => {
    if (image) URL.revokeObjectURL(image.url);
    if (result) URL.revokeObjectURL(result.previewUrl);
    setImage(null); setResult(null); setError("");
  };

  return (
    <div className="widget">
      <DropZone accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp" icon="🧩"
        label="Drop a PNG or JPG here or click to browse"
        hint="Up to 25 MB. Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {image && (
        <>
          <p className="hint">📄 {image.name} · {image.width}×{image.height}px · {fmtBytes(image.size)}</p>
          <img src={image.url} alt="Source" className="preview-img" />
          <div className="row">
            <SelectField id="svg-mode" label="Conversion mode" value={mode} onChange={setMode}
              choices={[
                ["embed", "Embed image in SVG (exact copy)"],
                ["trace", "Trace-lite (posterize to vector rectangles)"],
              ]} />
          </div>
          {mode === "trace" && (
            <div className="row">
              <Slider id="svg-cols" label="Grid width (detail)" value={cols} min={24} max={160} unit=" cells" onChange={setCols} />
              <Slider id="svg-levels" label="Colour levels per channel" value={levels} min={2} max={8} onChange={setLevels} />
            </div>
          )}
          <div className="btn-row">
            <button type="button" className="btn" onClick={convert}>🧩 Convert to SVG</button>
            <button type="button" className="btn secondary" onClick={reset}>Reset</button>
          </div>
        </>
      )}
      {result && (
        <>
          <div className="success-box">✅ SVG ready — {fmtBytes(new Blob([result.svg]).size)}.</div>
          <p className="hint">{result.note}</p>
          <img src={result.previewUrl} alt="SVG result preview" className="preview-img" />
          <div className="field-label">SVG code{result.svg.length > 20000 ? " (first 20,000 characters shown — Copy copies the full code)" : ""}</div>
          <textarea className="output-box mono" readOnly rows={8}
            value={result.svg.slice(0, 20000)} aria-label="SVG code" />
          <div className="btn-row">
            <button type="button" className="btn"
              onClick={() => downloadText(result.svg, `${baseName(image?.name || "image")}.svg`, "image/svg+xml;charset=utf-8")}>
              ⬇️ Download SVG
            </button>
            <CopyButton text={result.svg} label="Copy SVG code" />
          </div>
        </>
      )}
    </div>
  );
}

/* ── 5. Photo editor ── */
const STICKERS = ["⭐", "❤️", "🔥", "😀", "🎉", "👍", "💡", "✅", "⚡", "🌙", "☀️", "🎈"];

function renderPhoto(img, st, maxDim) {
  const rotated = st.rotation % 180 !== 0;
  const srcW = rotated ? img.naturalHeight : img.naturalWidth;
  const srcH = rotated ? img.naturalWidth : img.naturalHeight;
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const w = Math.round(srcW * scale);
  const h = Math.round(srcH * scale);
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((st.rotation * Math.PI) / 180);
  ctx.scale(st.flipH ? -1 : 1, st.flipV ? -1 : 1);
  ctx.filter = `brightness(${st.brightness}%) contrast(${st.contrast}%) saturate(${st.saturation}%) hue-rotate(${st.hue}deg) sepia(${st.sepia}%) grayscale(${st.grayscale}%)`;
  const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
  ctx.filter = "none";
  // Freehand strokes (normalized coordinates)
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const stroke of st.strokes) {
    if (stroke.points.length < 2) continue;
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = Math.max(1, stroke.width * scale * 2);
    ctx.beginPath();
    stroke.points.forEach((p, i) => {
      const x = p.x * w, y = p.y * h;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
  // Text overlay
  if (st.text.trim()) {
    const size = Math.max(10, st.textSize * scale * 2);
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const x = (st.textX / 100) * w, y = (st.textY / 100) * h;
    ctx.lineWidth = Math.max(2, size / 8);
    ctx.strokeStyle = "rgba(0,0,0,0.65)";
    ctx.strokeText(st.text, x, y);
    ctx.fillStyle = st.textColor;
    ctx.fillText(st.text, x, y);
  }
  // Sticker
  if (st.sticker) {
    const size = Math.max(12, st.stickerSize * scale * 2);
    ctx.font = `${size}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(st.sticker, (st.stickerX / 100) * w, (st.stickerY / 100) * h);
  }
  return canvas;
}

function PhotoEditor() {
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tool, setTool] = useState("adjust"); // adjust | text | sticker | draw
  const [st, setSt] = useState({
    brightness: 100, contrast: 100, saturation: 100, hue: 0, sepia: 0, grayscale: 0,
    rotation: 0, flipH: false, flipV: false,
    text: "", textColor: "#ffffff", textSize: 48, textX: 50, textY: 85,
    sticker: "", stickerSize: 64, stickerX: 85, stickerY: 15,
    strokes: [],
  });
  const [brushColor, setBrushColor] = useState("#ff3b30");
  const [brushSize, setBrushSize] = useState(6);
  const canvasRef = useRef(null);
  const drawing = useRef(null);
  const set = (patch) => setSt((prev) => ({ ...prev, ...patch }));

  const pick = useCallback(async (files) => {
    setError("");
    try {
      const loaded = await loadImageFile(files[0]);
      setImage((prev) => { if (prev) URL.revokeObjectURL(prev.url); return loaded; });
      setSt((prev) => ({ ...prev, strokes: [], rotation: 0, flipH: false, flipV: false }));
    } catch (e) { setError(e.message); }
  }, []);
  usePasteFiles(pick);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const rendered = renderPhoto(image.img, st, 1200);
    const target = canvasRef.current;
    target.width = rendered.width;
    target.height = rendered.height;
    target.getContext("2d").drawImage(rendered, 0, 0);
  }, [image, st]);

  const toNorm = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
    };
  };
  const onDown = (e) => {
    if (tool !== "draw") return;
    e.preventDefault();
    canvasRef.current.setPointerCapture?.(e.pointerId);
    const stroke = { color: brushColor, width: brushSize, points: [toNorm(e)] };
    drawing.current = stroke;
    setSt((prev) => ({ ...prev, strokes: [...prev.strokes, stroke] }));
  };
  const onMove = (e) => {
    if (!drawing.current) return;
    drawing.current.points.push(toNorm(e));
    // New array identity so the preview re-renders with the live stroke.
    setSt((prev) => ({ ...prev, strokes: [...prev.strokes] }));
  };
  const onUp = () => {
    if (!drawing.current) return;
    const stroke = drawing.current;
    drawing.current = null;
    if (stroke.points.length < 2) {
      setSt((prev) => ({ ...prev, strokes: prev.strokes.filter((s) => s !== stroke) }));
    }
  };

  const download = async () => {
    if (!image) return;
    setBusy(true);
    try {
      await new Promise((r) => setTimeout(r, 30));
      const canvas = renderPhoto(image.img, st, 6000);
      downloadBlob(await canvasBlob(canvas, "image/png"), `${baseName(image.name)}-edited.png`);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const reset = () => {
    if (image) URL.revokeObjectURL(image.url);
    setImage(null); setError("");
  };

  return (
    <div className="widget">
      <DropZone accept="image/*" icon="🎨" label="Drop a photo here or click to browse"
        hint="PNG, JPG, WebP… up to 25 MB. Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {image && (
        <>
          <p className="hint">📄 {image.name} · {image.width}×{image.height}px</p>
          <canvas ref={canvasRef} aria-label="Edited photo preview"
            style={{ width: "100%", display: "block", borderRadius: 12, touchAction: tool === "draw" ? "none" : "auto", cursor: tool === "draw" ? "crosshair" : "default" }}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
          <div className="chips" style={{ justifyContent: "flex-start", margin: "10px 0" }}>
            {[["adjust", "🎚️ Adjust"], ["text", "🔤 Text"], ["sticker", "⭐ Stickers"], ["draw", "✏️ Draw"]].map(([v, l]) => (
              <button key={v} type="button" className={`chip${tool === v ? " active" : ""}`} onClick={() => setTool(v)}>{l}</button>
            ))}
          </div>

          {tool === "adjust" && (
            <>
              <div className="row">
                <Slider id="pe-bright" label="Brightness" value={st.brightness} min={40} max={180} unit="%" onChange={(v) => set({ brightness: v })} />
                <Slider id="pe-contrast" label="Contrast" value={st.contrast} min={40} max={180} unit="%" onChange={(v) => set({ contrast: v })} />
                <Slider id="pe-sat" label="Saturation" value={st.saturation} min={0} max={220} unit="%" onChange={(v) => set({ saturation: v })} />
              </div>
              <div className="row">
                <Slider id="pe-hue" label="Hue shift" value={st.hue} min={-180} max={180} unit="°" onChange={(v) => set({ hue: v })} />
                <Slider id="pe-sepia" label="Sepia" value={st.sepia} min={0} max={100} unit="%" onChange={(v) => set({ sepia: v })} />
                <Slider id="pe-gray" label="Grayscale" value={st.grayscale} min={0} max={100} unit="%" onChange={(v) => set({ grayscale: v })} />
              </div>
              <div className="btn-row">
                <button type="button" className="btn secondary small" onClick={() => set({ rotation: (st.rotation + 270) % 360 })}>⟲ Rotate left</button>
                <button type="button" className="btn secondary small" onClick={() => set({ rotation: (st.rotation + 90) % 360 })}>⟳ Rotate right</button>
                <button type="button" className="btn secondary small" onClick={() => set({ flipH: !st.flipH })}>⇋ Flip horizontal</button>
                <button type="button" className="btn secondary small" onClick={() => set({ flipV: !st.flipV })}>⇵ Flip vertical</button>
              </div>
            </>
          )}

          {tool === "text" && (
            <>
              <div className="row">
                <div className="grow">
                  <label className="field-label" htmlFor="pe-text">Text</label>
                  <input id="pe-text" type="text" value={st.text} maxLength={80} placeholder="Type your caption…"
                    onChange={(e) => set({ text: e.target.value })} />
                </div>
                <div className="grow">
                  <label className="field-label" htmlFor="pe-text-color">Colour</label>
                  <input id="pe-text-color" type="color" value={st.textColor} onChange={(e) => set({ textColor: e.target.value })} />
                </div>
              </div>
              <div className="row">
                <Slider id="pe-text-size" label="Size" value={st.textSize} min={16} max={140} onChange={(v) => set({ textSize: v })} />
                <Slider id="pe-text-x" label="Position X" value={st.textX} min={0} max={100} unit="%" onChange={(v) => set({ textX: v })} />
                <Slider id="pe-text-y" label="Position Y" value={st.textY} min={0} max={100} unit="%" onChange={(v) => set({ textY: v })} />
              </div>
            </>
          )}

          {tool === "sticker" && (
            <>
              <div className="chips" style={{ justifyContent: "flex-start", margin: "4px 0 10px" }}>
                {STICKERS.map((emoji) => (
                  <button key={emoji} type="button" className={`chip${st.sticker === emoji ? " active" : ""}`}
                    style={{ fontSize: 20 }} aria-label={`Sticker ${emoji}`}
                    onClick={() => set({ sticker: st.sticker === emoji ? "" : emoji })}>{emoji}</button>
                ))}
              </div>
              <div className="row">
                <Slider id="pe-sticker-size" label="Sticker size" value={st.stickerSize} min={24} max={200} onChange={(v) => set({ stickerSize: v })} />
                <Slider id="pe-sticker-x" label="Position X" value={st.stickerX} min={0} max={100} unit="%" onChange={(v) => set({ stickerX: v })} />
                <Slider id="pe-sticker-y" label="Position Y" value={st.stickerY} min={0} max={100} unit="%" onChange={(v) => set({ stickerY: v })} />
              </div>
            </>
          )}

          {tool === "draw" && (
            <>
              <p className="hint">Draw directly on the photo with your mouse or finger.</p>
              <div className="row">
                <div className="grow">
                  <label className="field-label" htmlFor="pe-brush-color">Brush colour</label>
                  <input id="pe-brush-color" type="color" value={brushColor} onChange={(e) => setBrushColor(e.target.value)} />
                </div>
                <Slider id="pe-brush-size" label="Brush size" value={brushSize} min={2} max={30} onChange={setBrushSize} />
              </div>
              <div className="btn-row">
                <button type="button" className="btn secondary small" disabled={!st.strokes.length}
                  onClick={() => set({ strokes: st.strokes.slice(0, -1) })}>↩ Undo stroke</button>
                <button type="button" className="btn secondary small" disabled={!st.strokes.length}
                  onClick={() => set({ strokes: [] })}>Clear drawing</button>
              </div>
            </>
          )}

          <div className="btn-row">
            <button type="button" className="btn" disabled={busy} onClick={download}>
              {busy ? "Working…" : "⬇️ Download PNG"}
            </button>
            <button type="button" className="btn secondary" onClick={reset}>Reset</button>
          </div>
        </>
      )}
    </div>
  );
}

/* ═══════════════════════ PDF tools ═══════════════════════ */

/* ── 6. PDF compressor ── */
const COMPRESS_PRESETS = {
  high: { label: "High quality (light compression)", scale: 1.6, quality: 0.85 },
  balanced: { label: "Balanced (recommended)", scale: 1.25, quality: 0.72 },
  small: { label: "Small file", scale: 1.0, quality: 0.55 },
  tiny: { label: "Tiny file (lowest quality)", scale: 0.75, quality: 0.4 },
};

function PdfCompressor() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [preset, setPreset] = useState("balanced");
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);

  const pick = useCallback(async (files) => {
    setError(""); setResult(null);
    try {
      await readPdfFile(files[0]);
      setFile(files[0]);
    } catch (e) { setError(e.message); setFile(null); }
  }, []);
  usePasteFiles(pick);

  const compress = async () => {
    if (!file) return;
    setError(""); setResult(null); setProgress(0);
    try {
      const bytes = await readPdfFile(file);
      const pdf = await openPdfJs(bytes);
      const { PDFDocument } = await import("pdf-lib");
      const out = await PDFDocument.create();
      const { scale, quality } = COMPRESS_PRESETS[preset];
      for (let p = 1; p <= pdf.numPages; p++) {
        const { canvas, widthPt, heightPt } = await renderPdfPage(pdf, p, scale);
        const jpg = await canvasBlob(canvas, "image/jpeg", quality);
        const embedded = await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
        const page = out.addPage([widthPt, heightPt]);
        page.drawImage(embedded, { x: 0, y: 0, width: widthPt, height: heightPt });
        setProgress(p / pdf.numPages);
      }
      const outBytes = await out.save();
      const blob = new Blob([outBytes], { type: "application/pdf" });
      const filename = `${baseName(file.name)}-compressed.pdf`;
      setResult({ blob, filename, pages: pdf.numPages });
      downloadBlob(blob, filename);
    } catch (e) {
      setError(e.message || "Compression failed — the PDF may be corrupt or too large for browser memory.");
    } finally { setProgress(null); }
  };

  const reset = () => { setFile(null); setResult(null); setError(""); };
  const savedPct = result && file ? Math.round((1 - result.blob.size / file.size) * 100) : 0;

  return (
    <div className="widget">
      <DropZone accept="application/pdf,.pdf" icon="🗜️" label="Drop a PDF here or click to browse"
        hint="Up to 60 MB. Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)}</p>}
      <div className="row">
        <SelectField id="pc-preset" label="Compression level" value={preset} onChange={setPreset}
          choices={Object.entries(COMPRESS_PRESETS).map(([v, p]) => [v, p.label])} />
      </div>
      <div className="note-box">
        ℹ️ How it works: each page is re-rendered as an optimized JPEG image inside a new PDF.
        That shrinks scanned/photo-heavy PDFs a lot, but <strong>text becomes part of the image</strong> —
        it will no longer be selectable or searchable, and links stop working. For text-only PDFs
        the result can occasionally be larger than the original; we show both sizes so you can decide.
      </div>
      {progress != null && <Progress value={progress} label="Compressing pages…" />}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!file || progress != null} onClick={compress}>
          {progress != null ? "Compressing…" : "🗜️ Compress PDF"}
        </button>
        {file && <button type="button" className="btn secondary" onClick={reset}>Reset</button>}
        {result && (
          <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>
            ⬇️ Download again
          </button>
        )}
      </div>
      {result && file && (
        <>
          <ResultGrid rows={[
            { value: fmtBytes(file.size), label: "Original size" },
            { value: fmtBytes(result.blob.size), label: "Compressed size" },
            { value: savedPct > 0 ? `${savedPct}% smaller` : savedPct === 0 ? "Same size" : `${Math.abs(savedPct)}% larger`, label: "Result" },
            { value: String(result.pages), label: "Pages" },
          ]} />
          {savedPct <= 0 && (
            <div className="note-box">⚠️ This PDF did not get smaller — it was probably already optimized or mostly text. Keeping the original is the better choice here.</div>
          )}
        </>
      )}
    </div>
  );
}

/* ── 7. PDF to JPG converter ── */
function parsePageRange(text, total) {
  const trimmed = (text || "").trim().toLowerCase();
  if (!trimmed || trimmed === "all") return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set();
  for (const part of trimmed.split(",")) {
    const piece = part.trim();
    if (!piece) continue;
    const range = /^(\d+)\s*-\s*(\d+)$/.exec(piece);
    if (range) {
      const a = parseInt(range[1], 10), b = parseInt(range[2], 10);
      for (let p = Math.min(a, b); p <= Math.max(a, b); p++) {
        if (p >= 1 && p <= total) pages.add(p);
      }
    } else if (/^\d+$/.test(piece)) {
      const p = parseInt(piece, 10);
      if (p >= 1 && p <= total) pages.add(p);
    } else {
      throw new Error(`"${piece}" is not a valid page or range. Use something like 1-3, 5, 8-10 — or leave it empty for all pages.`);
    }
  }
  if (!pages.size) throw new Error(`No valid pages in that range — this PDF has ${total} page${total === 1 ? "" : "s"}.`);
  return [...pages].sort((a, b) => a - b);
}

function PdfToJpg() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [range, setRange] = useState("");
  const [scale, setScale] = useState("2");
  const [quality, setQuality] = useState(90);
  const [progress, setProgress] = useState(null);
  const [results, setResults] = useState([]);

  const pick = useCallback(async (files) => {
    setError("");
    setResults((prev) => { prev.forEach((r) => URL.revokeObjectURL(r.url)); return []; });
    try {
      await readPdfFile(files[0]);
      setFile(files[0]);
    } catch (e) { setError(e.message); setFile(null); }
  }, []);
  usePasteFiles(pick);

  const convert = async () => {
    if (!file) return;
    setError(""); setProgress(0);
    setResults((prev) => { prev.forEach((r) => URL.revokeObjectURL(r.url)); return []; });
    try {
      const bytes = await readPdfFile(file);
      const pdf = await openPdfJs(bytes);
      const pages = parsePageRange(range, pdf.numPages);
      const out = [];
      for (let i = 0; i < pages.length; i++) {
        const { canvas } = await renderPdfPage(pdf, pages[i], Number(scale));
        const blob = await canvasBlob(canvas, "image/jpeg", quality / 100);
        out.push({
          page: pages[i],
          blob,
          url: URL.createObjectURL(blob),
          name: `${baseName(file.name)}-page-${pages[i]}.jpg`,
          width: canvas.width,
          height: canvas.height,
        });
        setProgress((i + 1) / pages.length);
      }
      setResults(out);
    } catch (e) {
      setError(e.message || "Conversion failed — the PDF may be corrupt.");
    } finally { setProgress(null); }
  };

  const downloadAll = async () => {
    for (const r of results) {
      downloadBlob(r.blob, r.name);
      // Small gap so the browser doesn't block multiple downloads.
      await new Promise((res) => setTimeout(res, 350));
    }
  };
  const reset = () => {
    results.forEach((r) => URL.revokeObjectURL(r.url));
    setResults([]); setFile(null); setError(""); setRange("");
  };

  return (
    <div className="widget">
      <DropZone accept="application/pdf,.pdf" icon="🖼️" label="Drop a PDF here or click to browse"
        hint="Up to 60 MB. Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)}</p>}
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="pj-range">Pages (empty = all)</label>
          <input id="pj-range" type="text" value={range} placeholder="e.g. 1-3, 5"
            onChange={(e) => setRange(e.target.value)} />
        </div>
        <SelectField id="pj-scale" label="Resolution" value={scale} onChange={setScale}
          choices={[["1", "1x (72 dpi, small)"], ["1.5", "1.5x (108 dpi)"], ["2", "2x (144 dpi, recommended)"], ["3", "3x (216 dpi, print)"]]} />
        <Slider id="pj-quality" label="JPG quality" value={quality} min={40} max={100} unit="%" onChange={setQuality} />
      </div>
      {progress != null && <Progress value={progress} label="Rendering pages…" />}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!file || progress != null} onClick={convert}>
          {progress != null ? "Converting…" : "🖼️ Convert to JPG"}
        </button>
        {results.length > 1 && (
          <button type="button" className="btn secondary" onClick={downloadAll}>
            ⬇️ Download all ({results.length})
          </button>
        )}
        {file && <button type="button" className="btn secondary" onClick={reset}>Reset</button>}
      </div>
      {results.length > 0 && (
        <div>
          <p className="hint">✅ {results.length} page{results.length === 1 ? "" : "s"} converted. If “Download all” only saves one file, allow multiple downloads for this site in your browser, or use the individual buttons.</p>
          {results.map((r) => (
            <div key={r.page} style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
              <img src={r.url} alt={`Page ${r.page}`} style={{ width: 72, borderRadius: 8, border: "1px solid var(--border, #ddd)" }} />
              <div className="grow">
                <strong>Page {r.page}</strong>
                <div className="hint">{r.name} · {r.width}×{r.height}px · {fmtBytes(r.blob.size)}</div>
              </div>
              <button type="button" className="btn secondary small" onClick={() => downloadBlob(r.blob, r.name)}>⬇️ JPG</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── 8. JPG to PDF converter ── */
function JpgToPdf() {
  const [items, setItems] = useState([]); // {id, image}
  const [error, setError] = useState("");
  const [pageSize, setPageSize] = useState("a4");
  const [margin, setMargin] = useState(10);
  const [busy, setBusy] = useState(false);
  const idRef = useRef(0);

  const pick = useCallback(async (files) => {
    setError("");
    const loaded = [];
    for (const f of files.slice(0, 60)) {
      try {
        const image = await loadImageFile(f);
        loaded.push({ id: ++idRef.current, image });
      } catch (e) { setError(e.message); }
    }
    if (loaded.length) setItems((prev) => [...prev, ...loaded].slice(0, 60));
  }, []);
  usePasteFiles(pick);

  const move = (index, dir) => {
    setItems((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };
  const remove = (index) => {
    setItems((prev) => {
      URL.revokeObjectURL(prev[index].image.url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const convert = async () => {
    if (!items.length) return;
    setBusy(true); setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      const SIZES = { a4: [595.28, 841.89], letter: [612, 792] };
      const marginPt = (margin / 25.4) * 72;
      for (const { image } of items) {
        let embedded;
        const ext = extOf(image.name);
        if (ext === "jpg" || ext === "jpeg") {
          embedded = await doc.embedJpg(new Uint8Array(await image.file.arrayBuffer()));
        } else if (ext === "png") {
          embedded = await doc.embedPng(new Uint8Array(await image.file.arrayBuffer()));
        } else {
          // WebP/GIF/BMP etc: re-encode through canvas as JPEG.
          const canvas = makeCanvas(image.width, image.height);
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(image.img, 0, 0);
          const jpg = await canvasBlob(canvas, "image/jpeg", 0.92);
          embedded = await doc.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
        }
        if (pageSize === "fit") {
          const page = doc.addPage([image.width, image.height]);
          page.drawImage(embedded, { x: 0, y: 0, width: image.width, height: image.height });
        } else {
          let [pw, ph] = SIZES[pageSize];
          if (image.width > image.height) [pw, ph] = [ph, pw]; // landscape for wide images
          const availW = pw - marginPt * 2;
          const availH = ph - marginPt * 2;
          const k = Math.min(availW / image.width, availH / image.height);
          const w = image.width * k, h = image.height * k;
          const page = doc.addPage([pw, ph]);
          page.drawImage(embedded, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
        }
      }
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes], { type: "application/pdf" }),
        items.length === 1 ? `${baseName(items[0].image.name)}.pdf` : "images.pdf");
    } catch (e) {
      setError(e.message || "Could not create the PDF — one of the images may be corrupt.");
    } finally { setBusy(false); }
  };

  const reset = () => {
    items.forEach(({ image }) => URL.revokeObjectURL(image.url));
    setItems([]); setError("");
  };

  return (
    <div className="widget">
      <DropZone accept="image/*" multiple icon="📄" label="Drop images here or click to browse"
        hint="JPG, PNG, WebP… up to 60 images, 25 MB each. Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {items.length > 0 && (
        <>
          <p className="hint">{items.length} image{items.length === 1 ? "" : "s"} — each becomes one PDF page, in this order. Use ↑ ↓ to reorder.</p>
          <div>
            {items.map(({ id, image }, i) => (
              <div key={id} style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 10 }}>
                <img src={image.url} alt="" style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 8 }} />
                <div className="grow">
                  <strong>{i + 1}. {image.name}</strong>
                  <div className="hint">{image.width}×{image.height}px · {fmtBytes(image.size)}</div>
                </div>
                <button type="button" className="btn secondary small" aria-label={`Move ${image.name} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                <button type="button" className="btn secondary small" aria-label={`Move ${image.name} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
                <button type="button" className="btn secondary small" aria-label={`Remove ${image.name}`} onClick={() => remove(i)}>✕</button>
              </div>
            ))}
          </div>
          <div className="row">
            <SelectField id="jp-size" label="Page size" value={pageSize} onChange={setPageSize}
              choices={[["a4", "A4"], ["letter", "US Letter"], ["fit", "Fit page to image (no margins)"]]} />
            {pageSize !== "fit" && (
              <Slider id="jp-margin" label="Margin" value={margin} min={0} max={40} unit=" mm" onChange={setMargin} />
            )}
          </div>
          <p className="hint">Wide images automatically get a landscape page. Images are centred and never stretched.</p>
        </>
      )}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!items.length || busy} onClick={convert}>
          {busy ? "Creating PDF…" : "📄 Create PDF"}
        </button>
        {items.length > 0 && <button type="button" className="btn secondary" onClick={reset}>Reset</button>}
      </div>
    </div>
  );
}

/* ── 9. Protect PDF (real RC4-128 standard security) ── */
function ProtectPdf() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [allowPrint, setAllowPrint] = useState(true);
  const [allowCopy, setAllowCopy] = useState(false);
  const [allowModify, setAllowModify] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const pick = useCallback(async (files) => {
    setError(""); setDone(null);
    try {
      await readPdfFile(files[0]);
      setFile(files[0]);
    } catch (e) { setError(e.message); setFile(null); }
  }, []);
  usePasteFiles(pick);

  const protect = async () => {
    setError(""); setDone(null);
    if (!file) return;
    if (password.length < 4) { setError("Please choose a password of at least 4 characters."); return; }
    if (password !== confirm) { setError("The two passwords do not match — please re-type them."); return; }
    if (/[^\x20-\x7e]/.test(password) || /[^\x20-\x7e]/.test(ownerPassword)) {
      setError("Please use only English letters, numbers and symbols in the password — some PDF readers handle other characters differently and could lock you out.");
      return;
    }
    setBusy(true);
    try {
      const bytes = await readPdfFile(file);
      const { PDFDocument } = await import("pdf-lib");
      let source;
      try {
        source = await PDFDocument.load(bytes, { ignoreEncryption: false });
      } catch {
        throw new Error("This PDF could not be opened — it may already be password-protected or corrupt. Remove any existing password first.");
      }
      // Rebuild with plain objects so the encryption pass can process
      // every string and stream exactly.
      const doc = await PDFDocument.create();
      const pages = await doc.copyPages(source, source.getPageIndices());
      pages.forEach((p) => doc.addPage(p));
      try {
        if (source.getTitle()) doc.setTitle(source.getTitle());
        if (source.getAuthor()) doc.setAuthor(source.getAuthor());
        if (source.getSubject()) doc.setSubject(source.getSubject());
      } catch { /* metadata is optional */ }
      const plain = await doc.save({ useObjectStreams: false });

      // /P permission bits on top of the reserved-bits base (-3904).
      let permissions = -3904;
      if (allowPrint) permissions += 4 + 2048;       // print + high-res print
      if (allowModify) permissions += 8 + 32 + 256 + 1024; // modify, annotate, fill, assemble
      if (allowCopy) permissions += 16 + 512;        // copy + accessibility extract
      const encrypted = encryptPdfBytes(plain, password, ownerPassword || password, permissions);
      const blob = new Blob([encrypted], { type: "application/pdf" });
      const filename = `${baseName(file.name)}-protected.pdf`;
      downloadBlob(blob, filename);
      setDone({ filename, size: blob.size, pages: pages.length });
    } catch (e) {
      setError(e.message || "Could not protect this PDF.");
    } finally { setBusy(false); }
  };

  const reset = () => {
    setFile(null); setError(""); setDone(null);
    setPassword(""); setConfirm(""); setOwnerPassword("");
  };

  return (
    <div className="widget">
      <DropZone accept="application/pdf,.pdf" icon="🔐" label="Drop a PDF here or click to browse"
        hint="Up to 60 MB. Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded — the password never leaves your device."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)}</p>}
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="pp-password">Password to open the PDF</label>
          <input id="pp-password" type="password" value={password} autoComplete="new-password"
            placeholder="At least 4 characters" onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="pp-confirm">Repeat password</label>
          <input id="pp-confirm" type="password" value={confirm} autoComplete="new-password"
            placeholder="Type it again" onChange={(e) => setConfirm(e.target.value)} />
        </div>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="pp-owner">Owner password (optional)</label>
          <input id="pp-owner" type="password" value={ownerPassword} autoComplete="new-password"
            placeholder="Leave empty to use the same password" onChange={(e) => setOwnerPassword(e.target.value)} />
        </div>
      </div>
      <div className="field-label">What readers may do after opening it</div>
      <Check id="pp-print" label="Allow printing" checked={allowPrint} onChange={setAllowPrint} />
      <Check id="pp-copy" label="Allow copying text" checked={allowCopy} onChange={setAllowCopy} />
      <Check id="pp-modify" label="Allow modifying / annotating" checked={allowModify} onChange={setAllowModify} />
      <div className="note-box">
        ℹ️ This applies the real PDF password scheme (128-bit RC4 standard security, the same
        family Acrobat uses): every reader — Acrobat, Chrome, Edge, phone apps — will ask for the
        password before showing the document. Keep the password safe: <strong>if you forget it,
        nobody can recover the file</strong>, including us. Permission checkboxes are honoured by
        well-behaved readers but are not a guarantee against determined copying.
      </div>
      <div className="btn-row">
        <button type="button" className="btn" disabled={!file || busy} onClick={protect}>
          {busy ? "Encrypting…" : "🔐 Protect PDF"}
        </button>
        {file && <button type="button" className="btn secondary" onClick={reset}>Reset</button>}
      </div>
      {done && (
        <div className="success-box">
          ✅ {done.filename} ({fmtBytes(done.size)}, {done.pages} page{done.pages === 1 ? "" : "s"}) downloaded.
          Open it once to confirm your password works before sharing.
        </div>
      )}
    </div>
  );
}

/* ── 10. PDF annotator ── */
function PdfAnnotator() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [pageCount, setPageCount] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [tool, setTool] = useState("pen"); // pen | highlight | text
  const [color, setColor] = useState("#ff3b30");
  const [brush, setBrush] = useState(4);
  const [textValue, setTextValue] = useState("");
  const [annotations, setAnnotations] = useState({}); // page -> [{kind,...}]
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const pdfRef = useRef(null);
  const pageImageRef = useRef(null); // {page, canvas, widthPt, heightPt}
  const canvasRef = useRef(null);
  const drawing = useRef(null);

  const drawCanvas = useCallback(() => {
    const target = canvasRef.current;
    const pageImage = pageImageRef.current;
    if (!target || !pageImage) return;
    target.width = pageImage.canvas.width;
    target.height = pageImage.canvas.height;
    const ctx = target.getContext("2d");
    ctx.drawImage(pageImage.canvas, 0, 0);
    const w = target.width, h = target.height;
    const unit = w / 900;
    for (const ann of annotations[pageNum] || []) {
      if (ann.kind === "stroke") {
        ctx.save();
        ctx.globalAlpha = ann.tool === "highlight" ? 0.35 : 1;
        ctx.strokeStyle = ann.color;
        ctx.lineWidth = Math.max(1, ann.width * unit * (ann.tool === "highlight" ? 4 : 1));
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ann.points.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x * w, p.y * h); else ctx.lineTo(p.x * w, p.y * h);
        });
        ctx.stroke();
        ctx.restore();
      } else if (ann.kind === "text") {
        ctx.save();
        ctx.font = `bold ${Math.max(12, 20 * unit)}px system-ui, sans-serif`;
        ctx.fillStyle = ann.color;
        ctx.textBaseline = "middle";
        ctx.fillText(ann.text, ann.x * w, ann.y * h);
        ctx.restore();
      }
    }
  }, [annotations, pageNum]);

  const loadPage = useCallback(async (pdf, num) => {
    const rendered = await renderPdfPage(pdf, num, 1.6);
    pageImageRef.current = { page: num, ...rendered };
    setPageNum(num);
  }, []);

  useEffect(() => { drawCanvas(); }, [drawCanvas, pageNum, file]);

  const pick = useCallback(async (files) => {
    setError("");
    try {
      const bytes = await readPdfFile(files[0]);
      const pdf = await openPdfJs(bytes);
      pdfRef.current = pdf;
      setFile(files[0]);
      setPageCount(pdf.numPages);
      setAnnotations({});
      await loadPage(pdf, 1);
    } catch (e) { setError(e.message); setFile(null); }
  }, [loadPage]);
  usePasteFiles(pick);

  const goto = async (num) => {
    const target = clamp(num, 1, pageCount);
    if (!pdfRef.current || target === pageNum) return;
    try { await loadPage(pdfRef.current, target); } catch { setError("That page could not be rendered."); }
  };

  const toNorm = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
    };
  };
  const onDown = (e) => {
    if (!file) return;
    e.preventDefault();
    const p = toNorm(e);
    if (tool === "text") {
      if (!textValue.trim()) { setError("Type the text first, then click on the page where it should go."); return; }
      setError("");
      setAnnotations((prev) => ({
        ...prev,
        [pageNum]: [...(prev[pageNum] || []), { kind: "text", text: textValue.trim(), color, x: p.x, y: p.y }],
      }));
      return;
    }
    canvasRef.current.setPointerCapture?.(e.pointerId);
    const stroke = { kind: "stroke", tool, color: tool === "highlight" ? "#ffd60a" : color, width: brush, points: [p] };
    drawing.current = stroke;
    setAnnotations((prev) => ({ ...prev, [pageNum]: [...(prev[pageNum] || []), stroke] }));
  };
  const onMove = (e) => {
    if (!drawing.current) return;
    drawing.current.points.push(toNorm(e));
    drawCanvas();
  };
  const onUp = () => { drawing.current = null; };

  const undo = () => setAnnotations((prev) => ({
    ...prev,
    [pageNum]: (prev[pageNum] || []).slice(0, -1),
  }));
  const clearPage = () => setAnnotations((prev) => ({ ...prev, [pageNum]: [] }));
  const totalAnnotations = Object.values(annotations).reduce((n, a) => n + a.length, 0);

  const exportPdf = async () => {
    if (!pdfRef.current || !file) return;
    setBusy(true); setError(""); setProgress(0);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const out = await PDFDocument.create();
      for (let p = 1; p <= pageCount; p++) {
        const rendered = await renderPdfPage(pdfRef.current, p, 2);
        const scratch = document.createElement("canvas");
        scratch.width = rendered.canvas.width;
        scratch.height = rendered.canvas.height;
        const ctx = scratch.getContext("2d");
        ctx.drawImage(rendered.canvas, 0, 0);
        const w = scratch.width, h = scratch.height;
        const unit = w / 900;
        for (const ann of annotations[p] || []) {
          if (ann.kind === "stroke") {
            ctx.save();
            ctx.globalAlpha = ann.tool === "highlight" ? 0.35 : 1;
            ctx.strokeStyle = ann.color;
            ctx.lineWidth = Math.max(1, ann.width * unit * (ann.tool === "highlight" ? 4 : 1));
            ctx.lineCap = "round"; ctx.lineJoin = "round";
            ctx.beginPath();
            ann.points.forEach((pt, i) => {
              if (i === 0) ctx.moveTo(pt.x * w, pt.y * h); else ctx.lineTo(pt.x * w, pt.y * h);
            });
            ctx.stroke();
            ctx.restore();
          } else if (ann.kind === "text") {
            ctx.save();
            ctx.font = `bold ${Math.max(12, 20 * unit)}px system-ui, sans-serif`;
            ctx.fillStyle = ann.color;
            ctx.textBaseline = "middle";
            ctx.fillText(ann.text, ann.x * w, ann.y * h);
            ctx.restore();
          }
        }
        const jpg = await canvasBlob(scratch, "image/jpeg", 0.9);
        const embedded = await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
        const page = out.addPage([rendered.widthPt, rendered.heightPt]);
        page.drawImage(embedded, { x: 0, y: 0, width: rendered.widthPt, height: rendered.heightPt });
        setProgress(p / pageCount);
      }
      const bytes = await out.save();
      downloadBlob(new Blob([bytes], { type: "application/pdf" }), `${baseName(file.name)}-annotated.pdf`);
    } catch (e) {
      setError(e.message || "Export failed — the PDF may be too large for browser memory.");
    } finally { setBusy(false); setProgress(null); }
  };

  const reset = () => {
    setFile(null); setError(""); setAnnotations({}); setPageCount(0); setPageNum(1);
    pdfRef.current = null; pageImageRef.current = null;
  };

  return (
    <div className="widget">
      <DropZone accept="application/pdf,.pdf" icon="✍️" label="Drop a PDF here or click to browse"
        hint="Up to 60 MB. Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {file && (
        <>
          <p className="hint">📄 {file.name} · {pageCount} page{pageCount === 1 ? "" : "s"} · {totalAnnotations} annotation{totalAnnotations === 1 ? "" : "s"}</p>
          <div className="chips" style={{ justifyContent: "flex-start", margin: "6px 0 10px" }}>
            {[["pen", "✏️ Pen"], ["highlight", "🖍️ Highlighter"], ["text", "🔤 Text"]].map(([v, l]) => (
              <button key={v} type="button" className={`chip${tool === v ? " active" : ""}`} onClick={() => setTool(v)}>{l}</button>
            ))}
          </div>
          <div className="row">
            <div className="grow">
              <label className="field-label" htmlFor="pa-color">Colour</label>
              <input id="pa-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} disabled={tool === "highlight"} />
            </div>
            <Slider id="pa-brush" label="Brush size" value={brush} min={2} max={14} onChange={setBrush} />
            {tool === "text" && (
              <div className="grow">
                <label className="field-label" htmlFor="pa-text">Text to place (then click the page)</label>
                <input id="pa-text" type="text" value={textValue} maxLength={100}
                  placeholder="e.g. Approved ✓" onChange={(e) => setTextValue(e.target.value)} />
              </div>
            )}
          </div>
          <canvas ref={canvasRef} aria-label={`PDF page ${pageNum} — draw to annotate`}
            style={{ width: "100%", display: "block", borderRadius: 8, border: "1px solid var(--border, #ddd)", touchAction: "none", cursor: "crosshair", background: "#fff" }}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
          <div className="btn-row">
            <button type="button" className="btn secondary small" disabled={pageNum <= 1} onClick={() => goto(pageNum - 1)}>← Prev</button>
            <span className="hint" style={{ alignSelf: "center" }}>Page {pageNum} of {pageCount}</span>
            <button type="button" className="btn secondary small" disabled={pageNum >= pageCount} onClick={() => goto(pageNum + 1)}>Next →</button>
            <button type="button" className="btn secondary small" disabled={!(annotations[pageNum] || []).length} onClick={undo}>↩ Undo</button>
            <button type="button" className="btn secondary small" disabled={!(annotations[pageNum] || []).length} onClick={clearPage}>Clear page</button>
          </div>
          <div className="note-box">
            ℹ️ Export creates a new PDF with your annotations drawn onto each page image, so the
            original text becomes part of the picture (not selectable). Your original file is untouched.
          </div>
          {progress != null && <Progress value={progress} label="Exporting pages…" />}
          <div className="btn-row">
            <button type="button" className="btn" disabled={busy} onClick={exportPdf}>
              {busy ? "Exporting…" : "⬇️ Download annotated PDF"}
            </button>
            <button type="button" className="btn secondary" onClick={reset}>Reset</button>
          </div>
        </>
      )}
    </div>
  );
}

/* ── 11. Word to PDF converter ── */
/* Minimal ZIP reader (stored + deflate via DecompressionStream). */
async function unzipEntry(bytes, wantedName) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // Find End Of Central Directory record (scan last 64KB).
  let eocd = -1;
  const scanStart = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= scanStart; i--) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd === -1) throw new Error("This file is not a valid .docx (ZIP structure not found). Old .doc files are not supported — save as .docx in Word first.");
  const count = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  const decoder = new TextDecoder();
  for (let n = 0; n < count; n++) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const nameLen = view.getUint16(offset + 28, true);
    const extraLen = view.getUint16(offset + 30, true);
    const commentLen = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const name = decoder.decode(bytes.slice(offset + 46, offset + 46 + nameLen));
    if (name === wantedName) {
      if (view.getUint32(localOffset, true) !== 0x04034b50) throw new Error("This .docx file appears corrupt.");
      const localNameLen = view.getUint16(localOffset + 26, true);
      const localExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + localNameLen + localExtraLen;
      const compressed = bytes.slice(dataStart, dataStart + compressedSize);
      if (method === 0) return compressed;
      if (method === 8) {
        if (typeof DecompressionStream === "undefined") {
          throw new Error("Your browser is too old to unzip .docx files. Please use a current Chrome, Edge, Firefox or Safari.");
        }
        const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
        return new Uint8Array(await new Response(stream).arrayBuffer());
      }
      throw new Error("This .docx uses a compression method the browser cannot read.");
    }
    offset += 46 + nameLen + extraLen + commentLen;
  }
  throw new Error("No document text found inside this file — is it really a .docx?");
}

/* .docx → [{style: 'h1'|'h2'|'h3'|'p'|'li', runs: [{text, bold, italic}]}] */
async function parseDocx(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const xmlBytes = await unzipEntry(bytes, "word/document.xml");
  const xml = new TextDecoder().decode(xmlBytes);
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("The document XML inside this .docx could not be parsed — the file may be corrupt.");
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const paragraphs = [];
  for (const p of doc.getElementsByTagNameNS(W, "p")) {
    let style = "p";
    const pPr = p.getElementsByTagNameNS(W, "pPr")[0];
    if (pPr) {
      const styleEl = pPr.getElementsByTagNameNS(W, "pStyle")[0];
      const styleVal = styleEl?.getAttributeNS(W, "val") || "";
      if (/^Heading1/i.test(styleVal) || /^Title/i.test(styleVal)) style = "h1";
      else if (/^Heading2/i.test(styleVal)) style = "h2";
      else if (/^Heading3/i.test(styleVal)) style = "h3";
      else if (pPr.getElementsByTagNameNS(W, "numPr").length) style = "li";
    }
    const runs = [];
    for (const r of p.getElementsByTagNameNS(W, "r")) {
      const rPr = r.getElementsByTagNameNS(W, "rPr")[0];
      const bold = !!(rPr && rPr.getElementsByTagNameNS(W, "b").length &&
        rPr.getElementsByTagNameNS(W, "b")[0].getAttributeNS(W, "val") !== "false");
      const italic = !!(rPr && rPr.getElementsByTagNameNS(W, "i").length);
      let text = "";
      for (const node of r.childNodes) {
        if (node.localName === "t") text += node.textContent;
        else if (node.localName === "tab") text += "    ";
        else if (node.localName === "br" || node.localName === "cr") text += "\n";
      }
      if (text) runs.push({ text, bold, italic });
    }
    const plain = runs.map((r) => r.text).join("");
    if (plain.trim() || style !== "p") paragraphs.push({ style, runs, plain });
  }
  if (!paragraphs.length) throw new Error("No text was found in this document.");
  return paragraphs;
}

function parsePlainText(text, kind) {
  const paragraphs = [];
  if (kind === "html") {
    const doc = new DOMParser().parseFromString(text, "text/html");
    const blocks = doc.body.querySelectorAll("h1,h2,h3,p,li,div");
    if (blocks.length) {
      blocks.forEach((el) => {
        const t = el.textContent.replace(/\s+/g, " ").trim();
        if (!t) return;
        const tag = el.tagName.toLowerCase();
        const style = tag === "h1" ? "h1" : tag === "h2" ? "h2" : tag === "h3" ? "h3" : tag === "li" ? "li" : "p";
        paragraphs.push({ style, runs: [{ text: t, bold: style.startsWith("h"), italic: false }], plain: t });
      });
      return paragraphs;
    }
  }
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line.trim()) continue;
    let style = "p";
    let content = line.trim();
    if (kind === "md") {
      const heading = /^(#{1,3})\s+(.*)$/.exec(content);
      if (heading) {
        style = `h${heading[1].length}`;
        content = heading[2];
      } else if (/^[-*]\s+/.test(content)) {
        style = "li";
        content = content.replace(/^[-*]\s+/, "");
      }
      content = content.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/`([^`]+)`/g, "$1");
    }
    paragraphs.push({ style, runs: [{ text: content, bold: style.startsWith("h"), italic: false }], plain: content });
  }
  return paragraphs;
}

/* Standard PDF fonts only cover WinAnsi — fold common punctuation,
   drop anything else and count it so we can warn honestly. */
function sanitizeForPdf(text, counter) {
  const map = {
    "\u2018": "'", "\u2019": "'", "\u201C": '"', "\u201D": '"',
    "\u2013": "-", "\u2014": "-", "\u2026": "...", "\u00A0": " ",
    "\u2022": "-", "\u2713": "v", "\u2192": "->",
  };
  let out = "";
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (map[ch]) out += map[ch];
    else if (code >= 32 && code <= 126) out += ch;
    else if (code >= 160 && code <= 255) out += ch;
    else if (ch === "\n" || ch === "\t") out += ch;
    else { counter.dropped++; }
  }
  return out;
}

async function paragraphsToPdf(paragraphs, title) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const italic = await doc.embedFont(StandardFonts.HelveticaOblique);
  const boldItalic = await doc.embedFont(StandardFonts.HelveticaBoldOblique);
  if (title) doc.setTitle(title);
  const PAGE_W = 595.28, PAGE_H = 841.89, MARGIN = 56;
  const counter = { dropped: 0 };
  let page = doc.addPage([PAGE_W, PAGE_H]);
  let y = PAGE_H - MARGIN;
  const SIZES = { h1: 20, h2: 16, h3: 13, p: 11, li: 11 };

  const newPageIfNeeded = (height) => {
    if (y - height < MARGIN) {
      page = doc.addPage([PAGE_W, PAGE_H]);
      y = PAGE_H - MARGIN;
    }
  };

  for (const para of paragraphs) {
    const size = SIZES[para.style] || 11;
    const lineHeight = size * 1.45;
    const indent = para.style === "li" ? 18 : 0;
    const maxWidth = PAGE_W - MARGIN * 2 - indent;
    // Flatten runs into words, keeping each word's font.
    const words = [];
    const prefix = para.style === "li" ? [{ text: "• ", bold: false, italic: false }] : [];
    for (const run of [...prefix, ...para.runs]) {
      const clean = sanitizeForPdf(run.text, counter);
      for (const piece of clean.split(/(\s+)/)) {
        if (!piece) continue;
        if (/^\s+$/.test(piece)) {
          if (words.length && !words[words.length - 1].space) words.push({ space: true });
        } else {
          for (const sub of piece.split("\n")) {
            if (sub) words.push({ text: sub, bold: run.bold, italic: run.italic });
            words.push({ newline: true });
          }
          words.pop();
        }
      }
    }
    const fontFor = (w) => (w.bold && w.italic ? boldItalic : w.bold ? bold : w.italic ? italic : regular);
    const spaceWidth = regular.widthOfTextAtSize(" ", size);
    // Greedy line wrap.
    const lines = [];
    let line = [], lineWidth = 0;
    const flush = () => { if (line.length) lines.push(line); line = []; lineWidth = 0; };
    for (const word of words) {
      if (word.newline) { flush(); continue; }
      if (word.space) {
        if (line.length) { line.push(word); lineWidth += spaceWidth; }
        continue;
      }
      const wWidth = fontFor(word).widthOfTextAtSize(word.text, size);
      if (lineWidth + wWidth > maxWidth && line.length) flush();
      line.push(word);
      lineWidth += wWidth;
    }
    flush();
    if (!lines.length) { y -= lineHeight * 0.6; continue; }
    y -= para.style.startsWith("h") ? size * 0.7 : 2;
    for (const ln of lines) {
      newPageIfNeeded(lineHeight);
      let x = MARGIN + indent;
      for (const word of ln) {
        if (word.space) { x += spaceWidth; continue; }
        const font = fontFor(word);
        page.drawText(word.text, { x, y: y - size, size, font, color: rgb(0.08, 0.08, 0.1) });
        x += font.widthOfTextAtSize(word.text, size);
      }
      y -= lineHeight;
    }
    y -= para.style.startsWith("h") ? size * 0.35 : 5;
  }
  const bytes = await doc.save();
  return { blob: new Blob([bytes], { type: "application/pdf" }), dropped: counter.dropped, pages: doc.getPageCount() };
}

function WordToPdf() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [result, setResult] = useState(null);
  const [preview, setPreview] = useState("");

  const pick = useCallback((files) => {
    setError(""); setResult(null); setPreview("");
    const f = files[0];
    const ext = extOf(f.name);
    if (!["docx", "txt", "md", "markdown", "html", "htm"].includes(ext)) {
      setError(`"${f.name}" is not supported. Please choose a .docx, .txt, .md or .html file. (Old .doc files: open in Word and Save As .docx first.)`);
      setFile(null);
      return;
    }
    if (f.size > 25 * 1024 * 1024) {
      setError(`"${f.name}" is ${fmtBytes(f.size)} — the limit is 25 MB.`);
      setFile(null);
      return;
    }
    setFile(f);
  }, []);
  usePasteFiles(pick);

  const convert = async () => {
    setError(""); setResult(null); setBusy(true);
    try {
      let paragraphs, name;
      if (file) {
        const ext = extOf(file.name);
        if (ext === "docx") paragraphs = await parseDocx(file);
        else paragraphs = parsePlainText(await file.text(), ext === "md" || ext === "markdown" ? "md" : ext.startsWith("htm") ? "html" : "txt");
        name = baseName(file.name);
      } else if (pasteText.trim()) {
        paragraphs = parsePlainText(pasteText, "md");
        name = "document";
      } else {
        throw new Error("Choose a file or paste some text first.");
      }
      if (!paragraphs.length) throw new Error("No text was found to convert.");
      setPreview(paragraphs.map((p) => p.plain).join("\n").slice(0, 3000));
      const { blob, dropped, pages } = await paragraphsToPdf(paragraphs, name);
      downloadBlob(blob, `${name}.pdf`);
      setResult({ size: blob.size, pages, dropped, paragraphs: paragraphs.length });
    } catch (e) {
      setError(e.message || "Conversion failed — the file may be corrupt.");
    } finally { setBusy(false); }
  };

  const reset = () => { setFile(null); setError(""); setResult(null); setPreview(""); setPasteText(""); };

  return (
    <div className="widget">
      <DropZone accept=".docx,.txt,.md,.markdown,.html,.htm" icon="📝"
        label="Drop a Word (.docx) file here or click to browse"
        hint=".docx, .txt, .md or .html up to 25 MB. Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)}</p>}
      <div className="field-label">…or paste text / Markdown instead</div>
      <textarea className="output-box" rows={5} value={pasteText}
        placeholder={"# My heading\n\nPaste your text here and it becomes a clean PDF."}
        aria-label="Paste text to convert"
        onChange={(e) => setPasteText(e.target.value)} />
      <div className="note-box">
        ℹ️ Headings, bold, italic and bullet lists are carried over. Complex Word layouts —
        tables, images, columns, exact fonts — are simplified into a clean single-column PDF,
        and characters outside the standard PDF font set (for example Urdu or emoji) are
        removed with a warning below.
      </div>
      <div className="btn-row">
        <button type="button" className="btn" disabled={busy || (!file && !pasteText.trim())} onClick={convert}>
          {busy ? "Converting…" : "📄 Convert to PDF"}
        </button>
        {(file || pasteText) && <button type="button" className="btn secondary" onClick={reset}>Reset</button>}
      </div>
      {result && (
        <div className="success-box">
          ✅ PDF downloaded — {result.pages} page{result.pages === 1 ? "" : "s"}, {result.paragraphs} paragraphs, {fmtBytes(result.size)}.
          {result.dropped > 0 && ` ⚠️ ${result.dropped} character${result.dropped === 1 ? "" : "s"} could not be shown in the standard PDF font and were removed.`}
        </div>
      )}
      {preview && (
        <>
          <div className="field-label">Extracted text preview</div>
          <textarea className="output-box" readOnly rows={8} value={preview} aria-label="Extracted text preview" />
        </>
      )}
    </div>
  );
}

/* ── 12. PDF to Word converter ── */
const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

function PdfToWord() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null); // {pages: [lines[]], words}

  const pick = useCallback(async (files) => {
    setError(""); setResult(null);
    try {
      await readPdfFile(files[0]);
      setFile(files[0]);
    } catch (e) { setError(e.message); setFile(null); }
  }, []);
  usePasteFiles(pick);

  const convert = async () => {
    if (!file) return;
    setError(""); setResult(null); setBusy(true); setProgress(0);
    try {
      const bytes = await readPdfFile(file);
      const pdf = await openPdfJs(bytes);
      const pages = [];
      let words = 0;
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        // Group text items into lines by their y position.
        const lineMap = new Map();
        for (const item of content.items) {
          if (!("str" in item)) continue;
          const y = Math.round(item.transform[5]);
          const fontSize = Math.abs(item.transform[3]) || 11;
          // Merge items whose y is within 2pt of an existing line.
          let key = null;
          for (const k of lineMap.keys()) {
            if (Math.abs(k - y) <= 2) { key = k; break; }
          }
          if (key === null) { key = y; lineMap.set(key, { y, items: [], maxSize: 0 }); }
          const line = lineMap.get(key);
          line.items.push({ x: item.transform[4], str: item.str, hasEOL: item.hasEOL });
          line.maxSize = Math.max(line.maxSize, fontSize);
        }
        const lines = [...lineMap.values()]
          .sort((a, b) => b.y - a.y)
          .map((line) => {
            const text = line.items.sort((a, b) => a.x - b.x).map((i) => i.str).join(" ")
              .replace(/\s+/g, " ").trim();
            return { text, size: line.maxSize };
          })
          .filter((l) => l.text);
        words += lines.reduce((n, l) => n + l.text.split(/\s+/).length, 0);
        pages.push(lines);
        setProgress(p / pdf.numPages);
      }
      if (words === 0) {
        throw new Error("No selectable text was found in this PDF — it is probably a scanned image. OCR would be needed to read it, which this tool does not do.");
      }
      setResult({ pages, words });
    } catch (e) {
      setError(e.message || "Conversion failed — the PDF may be corrupt.");
    } finally { setBusy(false); setProgress(null); }
  };

  const downloadDoc = () => {
    if (!result || !file) return;
    const body = result.pages.map((lines, pi) => {
      const html = lines.map((line) => {
        if (line.size >= 17) return `<h1>${escapeHtml(line.text)}</h1>`;
        if (line.size >= 14) return `<h2>${escapeHtml(line.text)}</h2>`;
        return `<p>${escapeHtml(line.text)}</p>`;
      }).join("\n");
      return (pi > 0 ? '<br clear="all" style="page-break-before:always"/>\n' : "") + html;
    }).join("\n");
    const doc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${escapeHtml(baseName(file.name))}</title>
<style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.5}h1{font-size:20pt}h2{font-size:16pt}</style></head>
<body>${body}</body></html>`;
    downloadText(doc, `${baseName(file.name)}.doc`, "application/msword;charset=utf-8");
  };
  const downloadTxt = () => {
    if (!result || !file) return;
    const text = result.pages
      .map((lines) => lines.map((l) => l.text).join("\n"))
      .join("\n\n----- page break -----\n\n");
    downloadText(text, `${baseName(file.name)}.txt`);
  };
  const reset = () => { setFile(null); setError(""); setResult(null); };

  return (
    <div className="widget">
      <DropZone accept="application/pdf,.pdf" icon="📘" label="Drop a PDF here or click to browse"
        hint="Up to 60 MB. Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)}</p>}
      <div className="note-box">
        ℹ️ The text is extracted page by page into an editable Word (.doc) file. Formatting is
        simplified: headings are guessed from font size, and tables, columns and images are not
        recreated. Scanned PDFs with no selectable text cannot be converted here.
      </div>
      {progress != null && <Progress value={progress} label="Extracting text…" />}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!file || busy} onClick={convert}>
          {busy ? "Extracting…" : "📘 Extract text"}
        </button>
        {file && <button type="button" className="btn secondary" onClick={reset}>Reset</button>}
      </div>
      {result && (
        <>
          <div className="success-box">
            ✅ Extracted about {result.words.toLocaleString()} words from {result.pages.length} page{result.pages.length === 1 ? "" : "s"}.
          </div>
          <div className="btn-row">
            <button type="button" className="btn" onClick={downloadDoc}>⬇️ Download Word (.doc)</button>
            <button type="button" className="btn secondary" onClick={downloadTxt}>⬇️ Download text (.txt)</button>
          </div>
          <div className="field-label">Preview (first page)</div>
          <textarea className="output-box" readOnly rows={10} aria-label="Extracted text preview"
            value={(result.pages[0] || []).map((l) => l.text).join("\n").slice(0, 4000)} />
        </>
      )}
    </div>
  );
}

/* ═══════════════════════ audio tools ═══════════════════════ */

function drawWaveform(canvas, buffer, startSec, endSec) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const data = buffer.getChannelData(0);
  const duration = buffer.duration;
  const samplesPerPixel = Math.max(1, Math.floor(data.length / w));
  for (let x = 0; x < w; x++) {
    let min = 1, max = -1;
    const start = x * samplesPerPixel;
    for (let i = 0; i < samplesPerPixel; i += Math.max(1, Math.floor(samplesPerPixel / 64))) {
      const v = data[start + i] || 0;
      if (v < min) min = v;
      if (v > max) max = v;
    }
    const t = (x / w) * duration;
    const inSelection = t >= startSec && t <= endSec;
    ctx.fillStyle = inSelection ? "#7c5cff" : "rgba(140,140,160,0.55)";
    const y1 = ((1 - max) / 2) * h;
    const y2 = ((1 - min) / 2) * h;
    ctx.fillRect(x, y1, 1, Math.max(1, y2 - y1));
  }
}

/* Slice + fade channels from an AudioBuffer. */
function sliceChannels(buffer, startSec, endSec, fadeInSec, fadeOutSec) {
  const rate = buffer.sampleRate;
  const start = Math.floor(startSec * rate);
  const end = Math.min(buffer.length, Math.floor(endSec * rate));
  const length = Math.max(1, end - start);
  const fadeIn = Math.floor(fadeInSec * rate);
  const fadeOut = Math.floor(fadeOutSec * rate);
  return channelsOf(buffer).map((channel) => {
    const out = new Float32Array(length);
    for (let i = 0; i < length; i++) {
      let gain = 1;
      if (fadeIn > 0 && i < fadeIn) gain = Math.min(gain, i / fadeIn);
      if (fadeOut > 0 && i > length - fadeOut) gain = Math.min(gain, (length - i) / fadeOut);
      out[i] = channel[start + i] * gain;
    }
    return out;
  });
}

/* ── 13. Ringtone maker ── */
function RingtoneMaker() {
  const [file, setFile] = useState(null);
  const [buffer, setBuffer] = useState(null);
  const [error, setError] = useState("");
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(30);
  const [fadeIn, setFadeIn] = useState(0.5);
  const [fadeOut, setFadeOut] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const waveRef = useRef(null);
  const stopRef = useRef(null);

  const pick = useCallback(async (files) => {
    setError("");
    try {
      const decoded = await decodeAudioFile(files[0]);
      setFile(files[0]);
      setBuffer(decoded);
      setStart(0);
      setEnd(Math.min(30, Math.floor(decoded.duration * 10) / 10));
    } catch (e) { setError(e.message); setFile(null); setBuffer(null); }
  }, []);
  usePasteFiles(pick);

  useEffect(() => {
    if (buffer && waveRef.current) drawWaveform(waveRef.current, buffer, start, end);
  }, [buffer, start, end]);
  useEffect(() => () => { if (stopRef.current) stopRef.current(); }, []);

  const duration = buffer ? buffer.duration : 0;
  const clipLength = Math.max(0, end - start);
  const tooLong = clipLength > 40;

  const changeStart = (v) => setStart(clamp(v, 0, Math.max(0, end - 0.5)));
  const changeEnd = (v) => setEnd(clamp(v, start + 0.5, duration));

  const preview = () => {
    if (playing) {
      if (stopRef.current) stopRef.current();
      setPlaying(false);
      return;
    }
    const channels = sliceChannels(buffer, start, end, fadeIn, fadeOut);
    setPlaying(true);
    stopRef.current = playChannels(channels, buffer.sampleRate, () => setPlaying(false));
  };

  const exportAudio = async (format) => {
    if (!buffer || tooLong) return;
    setBusy(true); setError("");
    try {
      const channels = sliceChannels(buffer, start, end, fadeIn, fadeOut);
      const blob = format === "mp3"
        ? await encodeMp3(channels, buffer.sampleRate, 192)
        : encodeWav(channels, buffer.sampleRate);
      downloadBlob(blob, `${baseName(file.name)}-ringtone.${format}`);
    } catch (e) { setError(e.message || "Export failed."); } finally { setBusy(false); }
  };
  const reset = () => {
    if (stopRef.current) stopRef.current();
    setFile(null); setBuffer(null); setError(""); setPlaying(false);
  };

  return (
    <div className="widget">
      <DropZone accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac" icon="🔔"
        label="Drop a song or audio file here or click to browse"
        hint="MP3, WAV, M4A, OGG… Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {buffer && file && (
        <>
          <p className="hint">🎵 {file.name} · {fmtBytes(file.size)} · total {fmtSecs(duration)}</p>
          <canvas ref={waveRef} width={900} height={140} aria-label="Audio waveform"
            style={{ width: "100%", display: "block", borderRadius: 12, background: "rgba(127,127,160,0.12)" }} />
          <div className="row">
            <Slider id="rt-start" label="Start" value={Number(start.toFixed(1))} min={0} max={Math.max(0.5, duration)} step={0.1} unit="s" onChange={changeStart} />
            <Slider id="rt-end" label="End" value={Number(end.toFixed(1))} min={0} max={Math.max(0.5, duration)} step={0.1} unit="s" onChange={changeEnd} />
          </div>
          <div className="row">
            <Slider id="rt-fadein" label="Fade in" value={fadeIn} min={0} max={5} step={0.1} unit="s" onChange={setFadeIn} />
            <Slider id="rt-fadeout" label="Fade out" value={fadeOut} min={0} max={5} step={0.1} unit="s" onChange={setFadeOut} />
          </div>
          <ResultGrid rows={[
            { value: `${clipLength.toFixed(1)}s`, label: "Ringtone length (max 40s)" },
            { value: `${start.toFixed(1)}s → ${end.toFixed(1)}s`, label: "Selected part" },
          ]} />
          {tooLong && <div className="error-box">Ringtones are limited to 40 seconds here — move the start/end sliders closer together.</div>}
          <div className="btn-row">
            <button type="button" className="btn" onClick={preview}>{playing ? "⏹ Stop preview" : "▶️ Preview"}</button>
            <button type="button" className="btn" disabled={busy || tooLong} onClick={() => exportAudio("mp3")}>
              {busy ? "Working…" : "⬇️ Download MP3"}
            </button>
            <button type="button" className="btn secondary" disabled={busy || tooLong} onClick={() => exportAudio("wav")}>⬇️ Download WAV</button>
            <button type="button" className="btn secondary" onClick={reset}>Reset</button>
          </div>
          <p className="hint">MP3 works on Android; for iPhone ringtones you may need to convert the file to .m4r in iTunes/Finder or the GarageBand app.</p>
        </>
      )}
    </div>
  );
}

/* ── 14. Audio joiner ── */
function AudioJoiner() {
  const [items, setItems] = useState([]); // {id, name, buffer, size}
  const [error, setError] = useState("");
  const [crossfade, setCrossfade] = useState(0);
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const idRef = useRef(0);
  const stopRef = useRef(null);

  const pick = useCallback(async (files) => {
    setError("");
    const loaded = [];
    for (const f of files.slice(0, 20)) {
      try {
        const buffer = await decodeAudioFile(f);
        loaded.push({ id: ++idRef.current, name: f.name, buffer, size: f.size });
      } catch (e) { setError(e.message); }
    }
    if (loaded.length) setItems((prev) => [...prev, ...loaded].slice(0, 20));
  }, []);
  usePasteFiles(pick);
  useEffect(() => () => { if (stopRef.current) stopRef.current(); }, []);

  const move = (index, dir) => setItems((prev) => {
    const next = [...prev];
    const target = index + dir;
    if (target < 0 || target >= next.length) return prev;
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  });
  const remove = (index) => setItems((prev) => prev.filter((_, i) => i !== index));

  const totalRaw = items.reduce((n, i) => n + i.buffer.duration, 0);
  const maxCrossfade = items.length > 1
    ? Math.min(10, Math.min(...items.map((i) => i.buffer.duration)) / 2)
    : 0;
  const effectiveCrossfade = Math.min(crossfade, maxCrossfade);
  const totalDuration = totalRaw - effectiveCrossfade * Math.max(0, items.length - 1);

  const joinChannels = () => {
    const rate = items[0].buffer.sampleRate;
    const numChannels = Math.max(...items.map((i) => Math.min(i.buffer.numberOfChannels, 2)));
    // Resample everything to the first file's rate with linear interpolation.
    const prepared = items.map(({ buffer }) => {
      const chans = channelsOf(buffer);
      const ratio = buffer.sampleRate / rate;
      const length = Math.floor(buffer.length / ratio);
      return Array.from({ length: numChannels }, (_, ch) => {
        const src = chans[Math.min(ch, chans.length - 1)];
        const out = new Float32Array(length);
        for (let i = 0; i < length; i++) {
          const pos = i * ratio;
          const i0 = Math.floor(pos);
          const frac = pos - i0;
          out[i] = (src[i0] || 0) * (1 - frac) + (src[Math.min(i0 + 1, src.length - 1)] || 0) * frac;
        }
        return out;
      });
    });
    const fadeSamples = Math.floor(effectiveCrossfade * rate);
    const totalLength = prepared.reduce((n, c) => n + c[0].length, 0) - fadeSamples * (prepared.length - 1);
    const out = Array.from({ length: numChannels }, () => new Float32Array(totalLength));
    let cursor = 0;
    prepared.forEach((chans, index) => {
      const length = chans[0].length;
      for (let ch = 0; ch < numChannels; ch++) {
        for (let i = 0; i < length; i++) {
          let gain = 1;
          if (fadeSamples > 0 && index > 0 && i < fadeSamples) gain = Math.min(gain, i / fadeSamples);
          if (fadeSamples > 0 && index < prepared.length - 1 && i > length - fadeSamples) {
            gain = Math.min(gain, (length - i) / fadeSamples);
          }
          out[ch][cursor + i] += chans[ch][i] * gain;
        }
      }
      cursor += length - fadeSamples;
    });
    // Soft-clip protection against overlap peaks.
    for (const ch of out) {
      for (let i = 0; i < ch.length; i++) ch[i] = clamp(ch[i], -1, 1);
    }
    return { channels: out, rate };
  };

  const preview = () => {
    if (playing) {
      if (stopRef.current) stopRef.current();
      setPlaying(false);
      return;
    }
    try {
      const { channels, rate } = joinChannels();
      setPlaying(true);
      stopRef.current = playChannels(channels, rate, () => setPlaying(false));
    } catch (e) { setError(e.message); }
  };

  const exportAudio = async (format) => {
    setBusy(true); setError("");
    try {
      await new Promise((r) => setTimeout(r, 30));
      const { channels, rate } = joinChannels();
      const blob = format === "mp3" ? await encodeMp3(channels, rate, 192) : encodeWav(channels, rate);
      downloadBlob(blob, `joined-audio.${format}`);
    } catch (e) { setError(e.message || "Joining failed — the files may be too long for browser memory."); }
    finally { setBusy(false); }
  };
  const reset = () => {
    if (stopRef.current) stopRef.current();
    setItems([]); setError(""); setPlaying(false);
  };

  return (
    <div className="widget">
      <DropZone accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac" multiple icon="🎧"
        label="Drop audio files here or click to browse"
        hint="Add up to 20 files (MP3, WAV, M4A, OGG…). Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {items.length > 0 && (
        <>
          <p className="hint">{items.length} file{items.length === 1 ? "" : "s"} — played top to bottom. Use ↑ ↓ to reorder.</p>
          <div>
            {items.map((item, i) => (
              <div key={item.id} style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
                <div className="grow">
                  <strong>{i + 1}. {item.name}</strong>
                  <div className="hint">{fmtSecs(item.buffer.duration)} · {fmtBytes(item.size)}</div>
                </div>
                <button type="button" className="btn secondary small" aria-label={`Move ${item.name} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                <button type="button" className="btn secondary small" aria-label={`Move ${item.name} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
                <button type="button" className="btn secondary small" aria-label={`Remove ${item.name}`} onClick={() => remove(i)}>✕</button>
              </div>
            ))}
          </div>
          <div className="row">
            <Slider id="aj-crossfade" label="Crossfade between files" value={crossfade} min={0} max={10} step={0.5} unit="s"
              onChange={setCrossfade} />
          </div>
          {crossfade > maxCrossfade && items.length > 1 && (
            <p className="hint">Crossfade is capped at {maxCrossfade.toFixed(1)}s so it fits inside your shortest file.</p>
          )}
          <ResultGrid rows={[
            { value: fmtSecs(totalDuration), label: "Joined length" },
            { value: String(items.length), label: "Files" },
          ]} />
          <div className="btn-row">
            <button type="button" className="btn" disabled={items.length < 2} onClick={preview}>
              {playing ? "⏹ Stop preview" : "▶️ Preview joined"}
            </button>
            <button type="button" className="btn" disabled={busy || items.length < 2} onClick={() => exportAudio("wav")}>
              {busy ? "Working…" : "⬇️ Download WAV"}
            </button>
            <button type="button" className="btn secondary" disabled={busy || items.length < 2} onClick={() => exportAudio("mp3")}>⬇️ Download MP3</button>
            <button type="button" className="btn secondary" onClick={reset}>Reset</button>
          </div>
          {items.length < 2 && <p className="hint">Add at least one more file to join.</p>}
        </>
      )}
    </div>
  );
}

/* ── 15. Voice changer ── */
const VOICE_PRESETS = {
  normal: { label: "Normal", pitch: 1, robot: 0, echo: 0 },
  deep: { label: "Deep voice", pitch: 0.68, robot: 0, echo: 0.08 },
  chipmunk: { label: "Chipmunk", pitch: 1.65, robot: 0, echo: 0 },
  robot: { label: "Robot", pitch: 0.9, robot: 32, echo: 0.12 },
  echo: { label: "Echo / cave", pitch: 1, robot: 0, echo: 0.55 },
  monster: { label: "Monster", pitch: 0.5, robot: 18, echo: 0.3 },
};

function processVoice(buffer, { pitch, robot, echo }) {
  const rate = buffer.sampleRate;
  const source = channelsOf(buffer);
  // Pitch shift by resampling (also changes speed/length, like a
  // tape machine — simple, reliable and artefact-free).
  const outLength = Math.floor(source[0].length / pitch);
  let channels = source.map((channel) => {
    const out = new Float32Array(outLength);
    for (let i = 0; i < outLength; i++) {
      const pos = i * pitch;
      const i0 = Math.floor(pos);
      const frac = pos - i0;
      out[i] = (channel[i0] || 0) * (1 - frac) + (channel[Math.min(i0 + 1, channel.length - 1)] || 0) * frac;
    }
    return out;
  });
  if (robot > 0) {
    // Ring modulation — the classic robot voice.
    channels = channels.map((channel) => {
      const out = new Float32Array(channel.length);
      for (let i = 0; i < channel.length; i++) {
        out[i] = channel[i] * Math.sin((2 * Math.PI * robot * i) / rate) * 1.4;
      }
      return out;
    });
  }
  if (echo > 0) {
    const delay = Math.floor(rate * 0.28);
    const feedback = echo * 0.75;
    channels = channels.map((channel) => {
      const out = new Float32Array(channel.length + delay * 3);
      for (let i = 0; i < out.length; i++) {
        const dry = i < channel.length ? channel[i] : 0;
        const wet = i >= delay ? out[i - delay] * feedback : 0;
        out[i] = dry + wet;
      }
      return out;
    });
  }
  for (const ch of channels) {
    for (let i = 0; i < ch.length; i++) ch[i] = clamp(ch[i], -1, 1);
  }
  return channels;
}

function VoiceChanger() {
  const [fileName, setFileName] = useState("");
  const [buffer, setBuffer] = useState(null);
  const [error, setError] = useState("");
  const [preset, setPreset] = useState("chipmunk");
  const [pitch, setPitch] = useState(VOICE_PRESETS.chipmunk.pitch);
  const [recording, setRecording] = useState(false);
  const [recordSecs, setRecordSecs] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const stopRef = useRef(null);

  const acceptBuffer = (decoded, name) => {
    if (decoded.duration > 300) {
      setError("That audio is longer than 5 minutes — please use a shorter clip for the voice changer.");
      return;
    }
    setBuffer(decoded);
    setFileName(name);
  };

  const pick = useCallback(async (files) => {
    setError("");
    try {
      acceptBuffer(await decodeAudioFile(files[0]), files[0].name);
    } catch (e) { setError(e.message); }
  }, []);
  usePasteFiles(pick);
  useEffect(() => () => {
    if (stopRef.current) stopRef.current();
    clearInterval(timerRef.current);
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
  }, []);

  const startRecording = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(timerRef.current);
        setRecording(false);
        try {
          const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
          const file = new File([blob], "my-voice.webm", { type: blob.type });
          acceptBuffer(await decodeAudioFile(file), "my-voice.webm");
        } catch (e) { setError(e.message); }
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setRecordSecs(0);
      timerRef.current = setInterval(() => setRecordSecs((s) => s + 1), 1000);
    } catch {
      setError("Microphone access was blocked. Allow microphone permission in your browser, or upload an audio file instead.");
    }
  };
  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
  };

  const choosePreset = (name) => {
    setPreset(name);
    setPitch(VOICE_PRESETS[name].pitch);
  };
  const currentSettings = () => ({ ...VOICE_PRESETS[preset], pitch });

  const preview = () => {
    if (playing) {
      if (stopRef.current) stopRef.current();
      setPlaying(false);
      return;
    }
    const channels = processVoice(buffer, currentSettings());
    setPlaying(true);
    stopRef.current = playChannels(channels, buffer.sampleRate, () => setPlaying(false));
  };
  const exportWav = async () => {
    setBusy(true); setError("");
    try {
      await new Promise((r) => setTimeout(r, 30));
      const channels = processVoice(buffer, currentSettings());
      downloadBlob(encodeWav(channels, buffer.sampleRate), `${baseName(fileName)}-${preset}.wav`);
    } catch (e) { setError(e.message || "Export failed."); } finally { setBusy(false); }
  };
  const reset = () => {
    if (stopRef.current) stopRef.current();
    setBuffer(null); setFileName(""); setError(""); setPlaying(false);
  };

  return (
    <div className="widget">
      <DropZone accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm" icon="🎭"
        label="Drop a voice recording here or click to browse"
        hint="MP3, WAV, M4A, OGG… up to 5 minutes. Click, drag & drop, or paste (Ctrl+V). Nothing is uploaded."
        onFiles={pick} />
      <div className="btn-row">
        {!recording ? (
          <button type="button" className="btn secondary" onClick={startRecording}>🎙️ Record my voice instead</button>
        ) : (
          <button type="button" className="btn" onClick={stopRecording}>⏹ Stop recording ({recordSecs}s)</button>
        )}
      </div>
      {error && <div className="error-box">{error}</div>}
      {buffer && (
        <>
          <p className="hint">🎵 {fileName} · {fmtSecs(buffer.duration)}</p>
          <div className="field-label">Voice effect</div>
          <div className="chips" style={{ justifyContent: "flex-start", margin: "4px 0 10px" }}>
            {Object.entries(VOICE_PRESETS).map(([name, p]) => (
              <button key={name} type="button" className={`chip${preset === name ? " active" : ""}`}
                onClick={() => choosePreset(name)}>{p.label}</button>
            ))}
          </div>
          <div className="row">
            <Slider id="vc-pitch" label="Pitch" value={Number(pitch.toFixed(2))} min={0.5} max={2} step={0.01} unit="x"
              onChange={setPitch} />
          </div>
          <p className="hint">Pitch shifting works like speeding up or slowing down a tape, so higher pitch also means a shorter, faster clip (and lower pitch a longer, slower one).</p>
          <div className="btn-row">
            <button type="button" className="btn" onClick={preview}>{playing ? "⏹ Stop" : "▶️ Preview effect"}</button>
            <button type="button" className="btn" disabled={busy} onClick={exportWav}>
              {busy ? "Working…" : "⬇️ Download WAV"}
            </button>
            <button type="button" className="btn secondary" onClick={reset}>Reset</button>
          </div>
        </>
      )}
    </div>
  );
}

/* ═══════════════════════ video tools ═══════════════════════ */

/* atempo only accepts 0.5–100 per filter, so chain it for slow speeds. */
function atempoChain(speed) {
  const parts = [];
  let remaining = speed;
  while (remaining < 0.5) { parts.push("atempo=0.5"); remaining /= 0.5; }
  while (remaining > 100) { parts.push("atempo=100"); remaining /= 100; }
  parts.push(`atempo=${remaining.toFixed(4)}`);
  return parts.join(",");
}

function FfmpegVideoTool({ mode }) {
  const isSpeed = mode === "speed";
  const [file, setFile] = useState(null);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(2);
  const [phase, setPhase] = useState(""); // loading | converting
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const ffmpegRef = useRef(null);
  const cancelledRef = useRef(false);

  const pick = useCallback((files) => {
    const picked = files[0];
    setError(""); setResult(null); setDuration(0);
    const okType = (picked.type || "").startsWith("video/") ||
      ["mp4", "webm", "mov", "mkv", "avi", "m4v"].includes(extOf(picked.name));
    if (!okType) {
      setError(`"${picked.name}" does not look like a video file. Please choose an MP4, WebM, MOV, MKV or AVI video.`);
      setFile(null);
      return;
    }
    if (picked.size > 300 * 1024 * 1024) {
      setError(`"${picked.name}" is ${fmtBytes(picked.size)} — browser processing is limited to 300 MB. Please use a shorter clip.`);
      setFile(null);
      return;
    }
    setFile(picked);
    const url = URL.createObjectURL(picked);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => { setDuration(video.duration || 0); URL.revokeObjectURL(url); };
    video.onerror = () => URL.revokeObjectURL(url); // some codecs can't preview but ffmpeg may still read them
    video.src = url;
  }, []);
  usePasteFiles(pick);

  const reverseTooLong = !isSpeed && duration > 120;

  const convert = async () => {
    if (!file) return;
    setError(""); setResult(null);
    cancelledRef.current = false;
    try {
      setPhase("loading");
      const ffmpeg = await loadFfmpeg((p) => setProgress(p));
      ffmpegRef.current = ffmpeg;
      if (cancelledRef.current) return;
      setPhase("converting");
      setProgress(0);
      const { fetchFile } = await import("@ffmpeg/util");
      const inputName = `input.${extOf(file.name) || "mp4"}`;
      const outputName = "output.mp4";
      await ffmpeg.writeFile(inputName, await fetchFile(file));

      const buildArgs = (withAudio) => {
        const args = ["-i", inputName];
        if (isSpeed) {
          args.push("-filter:v", `setpts=PTS/${speed}`);
          if (withAudio) args.push("-filter:a", atempoChain(speed));
        } else {
          args.push("-vf", "reverse");
          if (withAudio) args.push("-af", "areverse");
        }
        args.push("-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p");
        if (withAudio) args.push("-c:a", "aac", "-b:a", "160k");
        else args.push("-an");
        args.push("-movflags", "+faststart", outputName);
        return args;
      };

      let code = await ffmpeg.exec(buildArgs(true));
      if (cancelledRef.current) return;
      if (code !== 0) {
        // Most common cause: the video has no audio track. Retry silent.
        code = await ffmpeg.exec(buildArgs(false));
        if (cancelledRef.current) return;
      }
      if (code !== 0) throw new Error("ffmpeg failed");
      const data = await ffmpeg.readFile(outputName);
      const blob = new Blob([data.buffer], { type: "video/mp4" });
      const filename = isSpeed
        ? `${baseName(file.name)}-${speed}x.mp4`
        : `${baseName(file.name)}-reversed.mp4`;
      setResult({ blob, filename, url: URL.createObjectURL(blob) });
      downloadBlob(blob, filename);
      await ffmpeg.deleteFile(inputName).catch(() => {});
      await ffmpeg.deleteFile(outputName).catch(() => {});
    } catch {
      if (!cancelledRef.current) {
        setError("Processing failed. The file may use a codec the browser engine cannot read, or it may be too large/long for browser memory. Try a shorter clip or a different source file.");
      }
    } finally {
      setPhase("");
      setProgress(null);
    }
  };

  const cancel = () => {
    cancelledRef.current = true;
    try { ffmpegRef.current?.terminate(); } catch { /* already gone */ }
    ffmpegPromise = null;
    ffmpegRef.current = null;
    setPhase("");
    setProgress(null);
    setError("Cancelled. You can start again whenever you are ready.");
  };
  const reset = () => {
    if (result) URL.revokeObjectURL(result.url);
    setFile(null); setResult(null); setError(""); setDuration(0);
  };

  const busy = phase !== "";
  const outputDuration = duration ? (isSpeed ? duration / speed : duration) : 0;

  return (
    <div className="widget">
      <DropZone accept="video/*,.mp4,.webm,.mov,.mkv,.avi,.m4v" icon={isSpeed ? "⏩" : "⏪"}
        label={isSpeed ? "Drop a video here or click to browse" : "Drop a video to reverse here or click to browse"}
        hint="MP4, WebM, MOV, MKV, AVI… Click, drag & drop, or paste (Ctrl+V). Your video never leaves your device."
        onFiles={pick} />
      {error && <div className="error-box">{error}</div>}
      {file && (
        <p className="hint">🎬 {file.name} · {fmtBytes(file.size)}{duration ? ` · ⏱️ ${fmtSecs(duration)}` : ""}</p>
      )}
      <div className="note-box">
        ℹ️ First use downloads the free converter engine (~30 MB) once, so it may take a little
        time. Processing happens 100% in your browser — your video is never uploaded. Best for
        short clips: large or long videos can be slow or run out of browser memory, especially on phones.
        {!isSpeed && " Reversing holds the whole clip in memory, so it is limited to 2 minutes — trim longer videos first."}
      </div>
      {reverseTooLong && (
        <div className="error-box">This video is {fmtSecs(duration)} long — reversing is limited to 2 minutes in the browser. Please trim it first, then reverse the short clip.</div>
      )}
      {file && file.size > 100 * 1024 * 1024 && (
        <div className="note-box">⚠️ This file is over 100 MB. Browser processing may be very slow or fail — a shorter clip will work much better.</div>
      )}

      {isSpeed && (
        <>
          <div className="chips" style={{ justifyContent: "flex-start", margin: "6px 0 10px" }}>
            {[0.25, 0.5, 0.75, 1.25, 1.5, 2, 3, 4].map((v) => (
              <button key={v} type="button" className={`chip${speed === v ? " active" : ""}`}
                onClick={() => setSpeed(v)}>{v}x</button>
            ))}
          </div>
          <div className="row">
            <Slider id="vs-speed" label="Speed" value={speed} min={0.25} max={4} step={0.05} unit="x" onChange={setSpeed} />
          </div>
          {duration > 0 && (
            <p className="hint">Output length: about {fmtSecs(outputDuration)} (audio pitch is preserved).</p>
          )}
        </>
      )}

      {busy && (
        <Progress value={phase === "loading" ? null : progress}
          label={phase === "loading" ? "Loading converter engine (first time only)…" : isSpeed ? "Changing speed…" : "Reversing video…"} />
      )}

      <div className="btn-row">
        <button type="button" className="btn" disabled={!file || busy || reverseTooLong} onClick={convert}>
          {busy ? "Please wait…" : isSpeed ? `⏩ Make it ${speed}x` : "⏪ Reverse video"}
        </button>
        {busy && <button type="button" className="btn secondary" onClick={cancel}>✖ Cancel</button>}
        {file && !busy && <button type="button" className="btn secondary" onClick={reset}>Reset</button>}
        {result && (
          <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>
            ⬇️ Download again ({fmtBytes(result.blob.size)})
          </button>
        )}
      </div>

      {result && (
        <>
          <div className="success-box">✅ {result.filename} ({fmtBytes(result.blob.size)}) downloaded — processed 100% in your browser.</div>
          <video src={result.url} controls playsInline
            style={{ width: "100%", maxHeight: 320, borderRadius: 12, background: "#000" }} />
        </>
      )}
    </div>
  );
}

function VideoSpeedChanger() {
  return <FfmpegVideoTool mode="speed" />;
}
function ReverseVideo() {
  return <FfmpegVideoTool mode="reverse" />;
}

export const widgetsFinalA = {
  "image-enhancer": ImageEnhancer,
  "face-blur-tool": FaceBlurTool,
  "screenshot-beautifier": ScreenshotBeautifier,
  "image-to-svg-converter": ImageToSvg,
  "photo-editor": PhotoEditor,
  "pdf-compressor": PdfCompressor,
  "pdf-to-jpg-converter": PdfToJpg,
  "jpg-to-pdf-converter": JpgToPdf,
  "protect-pdf": ProtectPdf,
  "pdf-annotator": PdfAnnotator,
  "word-to-pdf-converter": WordToPdf,
  "pdf-to-word-converter": PdfToWord,
  "ringtone-maker": RingtoneMaker,
  "audio-joiner": AudioJoiner,
  "voice-changer": VoiceChanger,
  "video-speed-changer": VideoSpeedChanger,
  "reverse-video": ReverseVideo,
};
