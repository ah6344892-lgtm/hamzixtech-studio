"use client";

// ─────────────────────────────────────────────────────────────
// SHARED TOOL HELPERS (Batch 3 — tools quality + security/QA)
// One consistent layer every widget can use instead of each
// widgets-*.js file re-inventing drop zones, copy buttons,
// validation and history:
//   • File validation: type (mime + extension), size, empty and
//     corrupt files (magic-byte sniffing) — validateFile /
//     validateFileDeep / sniffFileType
//   • DropZone component + useDropZone hook, paste-from-
//     clipboard (usePasteFiles / PasteButton)
//   • Batch processing with progress + per-file errors
//     (processBatch)
//   • Consistent Copy / Download / Reset / Share / Print /
//     Try Sample actions (ActionBar), toast (existing ToastHost)
//   • Calculator history in localStorage (useLocalHistory +
//     HistoryPanel) and a print/PDF summary (printSummary)
//   • Before/after image comparison slider
//   • ToolErrorBoundary so one crashing widget never breaks
//     the whole page
//   • Analytics events that fire ONLY when gtag exists
//     (trackEvent) — no analytics is loaded by this file.
// Everything is client-side, zero-cost, no new dependencies.
// Styling reuses existing globals.css classes (btn, drop-zone,
// hint, error-box…) plus small inline styles, so no CSS change
// is required to adopt these helpers.
// ─────────────────────────────────────────────────────────────

import { Component, useCallback, useEffect, useRef, useState } from "react";

/* ───────────────────────── analytics ───────────────────────── */

// Fire a GA4-style event ONLY when analytics is configured via
// env (NEXT_PUBLIC_GA_ID, loaded in layout) AND gtag is present.
// Safe no-op otherwise — never loads anything, never throws,
// and sends no data when the owner has not enabled analytics.
export function trackEvent(name, params = {}) {
  try {
    if (!process.env.NEXT_PUBLIC_GA_ID) return false;
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", name, params);
      return true;
    }
  } catch { /* analytics must never break a tool */ }
  return false;
}

/* ───────────────────────── toast ───────────────────────── */

// Uses the existing ToastHost in ui-client.js (ht-toast event).
export function toast(message) {
  try {
    window.dispatchEvent(new CustomEvent("ht-toast", { detail: { message } }));
  } catch { /* no-op */ }
}

/* ───────────────────────── formatting / download ───────────────────────── */

export const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes)) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const downloadText = (text, filename, type = "text/plain;charset=utf-8") =>
  downloadBlob(new Blob([text], { type }), filename);

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text ?? "");
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text ?? "";
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch { return false; }
  }
}

// Web Share API with clipboard fallback. Returns "shared" |
// "copied" | "cancelled" | "failed".
export async function shareResult({ title, text, url } = {}) {
  const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({ title, text, url: shareUrl });
      trackEvent("share", { method: "web_share", item_id: title || "" });
      return "shared";
    } catch (e) {
      if (e && e.name === "AbortError") return "cancelled";
    }
  }
  const ok = await copyText([text, shareUrl].filter(Boolean).join("\n"));
  if (ok) trackEvent("share", { method: "copy_link", item_id: title || "" });
  return ok ? "copied" : "failed";
}

/* ───────────────────────── file validation (N) ───────────────────────── */

const extOf = (name = "") => {
  const m = String(name).toLowerCase().match(/\.([a-z0-9]+)$/);
  return m ? m[1] : "";
};

// Does a file match an HTML accept string ("image/*,.pdf")?
export function matchesAccept(file, accept) {
  if (!accept) return true;
  const type = (file.type || "").toLowerCase();
  const ext = extOf(file.name);
  return accept.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean).some((rule) => {
    if (rule.startsWith(".")) return ext === rule.slice(1);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

export const DEFAULT_MAX_BYTES = 200 * 1024 * 1024; // generous browser-safe ceiling

// Synchronous checks: presence, empty, size, type/extension.
// Returns { ok, code, error } — error is user-ready English.
export function validateFile(file, { accept, maxBytes = DEFAULT_MAX_BYTES, minBytes = 1, label = "file" } = {}) {
  if (!file) return { ok: false, code: "missing", error: `Please choose a ${label} first.` };
  if (file.size === 0 || file.size < minBytes)
    return { ok: false, code: "empty", error: `"${file.name}" is empty (0 bytes) — it may not have downloaded completely. Please choose the original ${label}.` };
  if (maxBytes && file.size > maxBytes)
    return { ok: false, code: "too-large", error: `"${file.name}" is ${formatBytes(file.size)} — larger than the ${formatBytes(maxBytes)} this tool can handle safely in a browser. Try a smaller ${label}.` };
  if (!matchesAccept(file, accept))
    return { ok: false, code: "wrong-type", error: `"${file.name}" does not look like the right kind of ${label}. Accepted: ${accept}.` };
  return { ok: true, code: "ok", error: "" };
}

const startsWithBytes = (bytes, sig, offset = 0) =>
  sig.every((b, i) => bytes[offset + i] === b);
const asciiAt = (bytes, offset, len) =>
  String.fromCharCode(...bytes.slice(offset, offset + len));

// Identify a file from its first bytes (magic numbers), ignoring
// the claimed name/type — catches renamed/corrupt files.
export function sniffFileType(bytes) {
  if (!bytes || bytes.length < 4) return null;
  if (asciiAt(bytes, 0, 4) === "%PDF") return "pdf";
  if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47])) return "png";
  if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (asciiAt(bytes, 0, 4) === "GIF8") return "gif";
  if (asciiAt(bytes, 0, 4) === "RIFF" && asciiAt(bytes, 8, 4) === "WEBP") return "webp";
  if (asciiAt(bytes, 0, 4) === "RIFF" && asciiAt(bytes, 8, 4) === "WAVE") return "wav";
  if (asciiAt(bytes, 0, 3) === "ID3" || startsWithBytes(bytes, [0xff, 0xfb])) return "mp3";
  if (asciiAt(bytes, 4, 4) === "ftyp") {
    // ISO-BMFF container: the major brand decides the kind.
    // iPhone HEIC/AVIF photos must not be mistaken for MP4 video.
    const brand = asciiAt(bytes, 8, 4).toLowerCase();
    if (["heic", "heix", "hevc", "mif1", "mif2", "msf1"].includes(brand)) return "heic";
    if (["avif", "avis"].includes(brand)) return "avif";
    if (brand.startsWith("m4a") || brand.startsWith("m4b")) return "m4a";
    return "mp4"; // isom/iso2/mp41/mp42/avc1/M4V /mov brands…
  }
  if (startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04])) return "zip"; // zip/docx/xlsx/pptx/epub
  if (asciiAt(bytes, 0, 4) === "OggS") return "ogg";
  if (startsWithBytes(bytes, [0x1a, 0x45, 0xdf, 0xa3])) return "webm"; // EBML: webm/mkv
  const head = asciiAt(bytes, 0, Math.min(256, bytes.length)).trimStart().toLowerCase();
  if (head.startsWith("<svg") || (head.startsWith("<?xml") && head.includes("<svg"))) return "svg";
  return null;
}

// Which sniffed kinds satisfy an accept rule family.
const SNIFF_FAMILIES = {
  "image/*": ["png", "jpg", "gif", "webp", "svg", "heic", "avif"],
  "application/pdf": ["pdf"],
  "audio/*": ["mp3", "wav", "ogg", "m4a"],
  "video/*": ["mp4", "webm"],
};

// Async deep check: validateFile + magic-byte verification for
// the families we can sniff. Unknown signatures (e.g. HEIC,
// plain text, CSV) pass — we only reject a *positive* mismatch,
// so valid-but-unusual files are never blocked.
export async function validateFileDeep(file, options = {}) {
  const basic = validateFile(file, options);
  if (!basic.ok) return basic;
  const { accept, label = "file" } = options;
  if (!accept || typeof file.slice !== "function") return { ...basic, sniffed: null };
  try {
    const head = new Uint8Array(await file.slice(0, 512).arrayBuffer());
    const sniffed = sniffFileType(head);
    if (!sniffed) return { ...basic, sniffed: null };
    const rules = accept.split(",").map((s) => s.trim().toLowerCase());
    const expected = new Set();
    for (const rule of rules) {
      if (SNIFF_FAMILIES[rule]) SNIFF_FAMILIES[rule].forEach((k) => expected.add(k));
      else if (rule.startsWith(".")) expected.add(rule.slice(1).replace("jpeg", "jpg"));
    }
    if (expected.size && !expected.has(sniffed)) {
      return {
        ok: false, code: "corrupt-or-renamed", sniffed,
        error: `"${file.name}" looks like a ${sniffed.toUpperCase()} file inside, not the ${label} this tool needs — it may be renamed or corrupted. Please choose the original ${label}.`,
      };
    }
    return { ...basic, sniffed };
  } catch {
    return { ...basic, sniffed: null }; // unreadable header: let the tool itself try
  }
}

/* ───────────────────────── batch processing ───────────────────────── */

// Run an async worker over files with limited concurrency.
// One bad file never kills the batch: results keep input order,
// failures land in `errors` with the file name. onProgress(done,
// total, currentFile). Returns { results, errors } where results
// entries are { file, value } for successes only.
export async function processBatch(files, worker, { concurrency = 2, onProgress } = {}) {
  const list = [...files];
  const slots = new Array(list.length);
  const errors = [];
  let next = 0;
  let done = 0;
  const lanes = Math.max(1, Math.min(concurrency, list.length || 1));
  async function lane() {
    while (next < list.length) {
      const i = next++;
      const file = list[i];
      try {
        slots[i] = { file, value: await worker(file, i) };
      } catch (e) {
        errors.push({ file, error: e instanceof Error ? e.message : String(e) });
      }
      done += 1;
      if (onProgress) onProgress(done, list.length, file);
    }
  }
  await Promise.all(Array.from({ length: lanes }, lane));
  return { results: slots.filter(Boolean), errors };
}

/* ───────────────────────── drop zone + paste ───────────────────────── */

// Hook form: spread `dropProps` on any element.
export function useDropZone({ onFiles, accept, multiple = false, maxBytes, label = "file", onError } = {}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const depth = useRef(0);

  const handle = useCallback(async (fileList) => {
    const files = [...(fileList || [])];
    if (!files.length) return;
    const picked = multiple ? files : [files[0]];
    const valid = [];
    for (const f of picked) {
      const check = await validateFileDeep(f, { accept, maxBytes, label });
      if (check.ok) valid.push(f);
      else if (onError) onError(check.error, f);
      else toast(check.error);
    }
    if (valid.length && onFiles) onFiles(multiple ? valid : valid[0], valid);
  }, [onFiles, accept, multiple, maxBytes, label, onError]);

  const dropProps = {
    role: "button",
    tabIndex: 0,
    onClick: () => inputRef.current?.click(),
    onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inputRef.current?.click(); } },
    onDragEnter: (e) => { e.preventDefault(); depth.current += 1; setDragging(true); },
    onDragOver: (e) => e.preventDefault(),
    onDragLeave: () => { depth.current -= 1; if (depth.current <= 0) { depth.current = 0; setDragging(false); } },
    onDrop: (e) => { e.preventDefault(); depth.current = 0; setDragging(false); handle(e.dataTransfer?.files); },
  };
  const inputProps = {
    ref: inputRef, type: "file", accept, multiple, hidden: true,
    onChange: (e) => { handle(e.target.files); e.target.value = ""; },
  };
  return { dragging, dropProps, inputProps, openPicker: () => inputRef.current?.click(), handleFiles: handle };
}

// Component form with the site's existing .drop-zone styling.
// `paste` also accepts Ctrl+V anywhere on the page (images/files).
export function DropZone({
  label = "Choose a file", hint, icon = "📁", accept, multiple = false,
  maxBytes, fileLabel = "file", onFiles, onError, paste = false, children,
}) {
  const { dragging, dropProps, inputProps, handleFiles } = useDropZone({
    onFiles, accept, multiple, maxBytes, label: fileLabel, onError,
  });
  usePasteFiles(paste ? handleFiles : null, { accept });
  return (
    <div className={`drop-zone${dragging ? " dragging" : ""}`} aria-label={label} {...dropProps}>
      {children || (
        <>
          <div style={{ fontSize: "2rem" }} aria-hidden="true">{icon}</div>
          <strong>{label}</strong>
          <div className="hint">
            {hint || `Click, drag & drop${paste ? ", or paste (Ctrl+V)" : ""}. Your ${fileLabel} never leaves your device.`}
          </div>
        </>
      )}
      <input {...inputProps} aria-label={label} />
    </div>
  );
}

// Listen for pasted files (Ctrl+V). Pass null to disable.
// Ignores pastes into text inputs/textareas so typing is safe.
export function usePasteFiles(onFiles, { accept } = {}) {
  useEffect(() => {
    if (!onFiles) return undefined;
    const onPaste = (e) => {
      const target = e.target;
      if (target && (target.tagName === "TEXTAREA" || target.tagName === "INPUT" || target.isContentEditable)) return;
      const files = [...(e.clipboardData?.files || [])];
      const usable = accept ? files.filter((f) => matchesAccept(f, accept)) : files;
      if (usable.length) { e.preventDefault(); onFiles(usable); }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [onFiles, accept]);
}

// Explicit "Paste from clipboard" button (Clipboard API; needs
// permission in some browsers — falls back to a hint toast).
export function PasteButton({ onFiles, onText, label = "📋 Paste from clipboard", className = "btn secondary small" }) {
  const paste = async () => {
    try {
      if (onFiles && navigator.clipboard?.read) {
        const items = await navigator.clipboard.read();
        const files = [];
        for (const item of items) {
          const type = item.types.find((t) => t.startsWith("image/"));
          if (type) files.push(new File([await item.getType(type)], `pasted.${type.split("/")[1] || "png"}`, { type }));
        }
        if (files.length) { onFiles(files); return; }
      }
      if (onText && navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) { onText(text); return; }
      }
      toast("Clipboard is empty — copy something first, or press Ctrl+V.");
    } catch {
      toast("Clipboard access was blocked — press Ctrl+V instead.");
    }
  };
  return <button type="button" className={className} onClick={paste}>{label}</button>;
}

/* ───────────────────────── consistent action buttons ───────────────────────── */

export function CopyBtn({ text, label = "Copy", className = "btn secondary small", onCopied }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className={className} disabled={!text}
      onClick={async () => {
        if (await copyText(text)) {
          setCopied(true); toast("Copied to clipboard");
          if (onCopied) onCopied();
          setTimeout(() => setCopied(false), 1600);
        } else toast("Copy failed — select the text and copy manually.");
      }}>
      {copied ? "✓ Copied!" : `⧉ ${label}`}
    </button>
  );
}

// One row for every tool: copy / download / share / print /
// reset / try-sample — only the actions you pass are shown.
export function ActionBar({
  copyTextValue, copyLabel = "Copy result",
  onDownload, downloadLabel = "⬇ Download",
  share, onPrint, onReset, onSample, sampleLabel = "✨ Try a sample",
  disabled = false, children,
}) {
  return (
    <div className="btn-row">
      {children}
      {copyTextValue !== undefined && <CopyBtn text={copyTextValue} label={copyLabel} />}
      {onDownload && (
        <button type="button" className="btn" disabled={disabled} onClick={onDownload}>{downloadLabel}</button>
      )}
      {share && (
        <button type="button" className="btn secondary small" disabled={disabled}
          onClick={async () => {
            const r = await shareResult(share);
            if (r === "copied") toast("Link copied — share it anywhere");
            else if (r === "failed") toast("Sharing failed — copy the address bar link instead.");
          }}>
          ↗ Share
        </button>
      )}
      {onPrint && (
        <button type="button" className="btn secondary small" disabled={disabled} onClick={onPrint}>🖨 Print / PDF</button>
      )}
      {onSample && (
        <button type="button" className="btn secondary small" onClick={onSample}>{sampleLabel}</button>
      )}
      {onReset && (
        <button type="button" className="btn secondary small" onClick={onReset}>↺ Reset</button>
      )}
    </div>
  );
}

/* ───────────────────────── samples ───────────────────────── */

export const SAMPLE_TEXT =
  "HamzixTech Studio is a free toolbox built in Taunsa, Pakistan. It brings together hundreds of everyday tools — word counters, calculators, image and PDF tools, QR generators and more — in six languages including Urdu and Roman Urdu. Every tool runs privately in your browser, so your files and text never leave your device. Students use it for GPA and percentage calculations, shopkeepers for invoices and profit margins, and creators for titles, thumbnails and captions. No sign-up, no watermark, no cost.";

// Generate a colourful sample image File on-device (no download,
// no asset) so image tools can offer "Try a sample".
export function makeSampleImageFile(name = "hamzixtech-sample.png", width = 1200, height = 800) {
  return new Promise((resolve, reject) => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext("2d");
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "#312e81"); grad.addColorStop(0.55, "#4f46e5"); grad.addColorStop(1, "#06b6d4");
      ctx.fillStyle = grad; ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc((i * 173) % width, (i * 211) % height, 60 + (i % 3) * 45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.font = "800 84px Arial, sans-serif";
      ctx.fillText("HamzixTech Studio", width / 2, height / 2 - 20);
      ctx.font = "600 40px Arial, sans-serif";
      ctx.fillText("Sample image — try this tool", width / 2, height / 2 + 52);
      canvas.toBlob((blob) => {
        if (blob) resolve(new File([blob], name, { type: "image/png" }));
        else reject(new Error("sample failed"));
      }, "image/png");
    } catch (e) { reject(e); }
  });
}

/* ───────────────────────── calculator history + print ───────────────────────── */

// Pure helper (unit-testable): newest first, de-duplicated by
// `key`, capped at max entries.
export function addHistoryEntry(list, entry, max = 10) {
  const key = entry.key ?? JSON.stringify(entry);
  const rest = (Array.isArray(list) ? list : []).filter((e) => (e.key ?? JSON.stringify(e)) !== key);
  return [{ ...entry, key, at: entry.at || Date.now() }, ...rest].slice(0, max);
}

// localStorage-backed history for calculators. `add(entry)` where
// entry = { label, value, inputs? } — inputs lets a widget offer
// one-tap restore.
export function useLocalHistory(storageKey, max = 10) {
  const [history, setHistory] = useState([]);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (Array.isArray(saved)) setHistory(saved.slice(0, max));
    } catch { /* private mode */ }
  }, [storageKey, max]);
  const persist = (next) => {
    setHistory(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* full/blocked */ }
  };
  const add = useCallback((entry) => {
    setHistory((prev) => {
      const next = addHistoryEntry(prev, entry, max);
      try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, [storageKey, max]);
  const clear = useCallback(() => persist([]), [storageKey]); // eslint-disable-line react-hooks/exhaustive-deps
  return { history, add, clear };
}

export function HistoryPanel({ history, onRestore, onClear, title = "Recent calculations" }) {
  if (!history?.length) return null;
  return (
    <div className="note-box" style={{ textAlign: "start" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <strong>🕘 {title}</strong>
        {onClear && <button type="button" className="chip" onClick={onClear}>Clear</button>}
      </div>
      <ul style={{ margin: "8px 0 0", paddingInlineStart: 18 }}>
        {history.map((entry) => (
          <li key={entry.key} style={{ margin: "4px 0" }}>
            {onRestore && entry.inputs ? (
              <button type="button" className="chip" onClick={() => onRestore(entry)} title="Restore these inputs">
                {entry.label} = <strong>{entry.value}</strong>
              </button>
            ) : (
              <span>{entry.label} = <strong>{entry.value}</strong></span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Print / save-as-PDF a clean result summary via a hidden iframe
// (no popup-blocker issues, no print CSS changes needed).
// rows: [[label, value], …]
export function printSummary({ title = "Result", rows = [], footer = "HamzixTech Studio — hamzixtech-studio.vercel.app" } = {}) {
  try {
    const iframe = document.createElement("iframe");
    iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<style>body{font-family:Arial,sans-serif;color:#111;padding:32px}h1{font-size:22px;margin:0 0 4px}
.date{color:#555;font-size:13px;margin-bottom:20px}table{border-collapse:collapse;width:100%}
td{border:1px solid #ddd;padding:10px 12px;font-size:15px}td:first-child{color:#444;width:45%}
td:last-child{font-weight:700}.footer{margin-top:24px;color:#777;font-size:12px}</style></head>
<body><h1>${escapeHtml(title)}</h1><div class="date">${escapeHtml(new Date().toLocaleString())}</div>
<table>${rows.map(([k, v]) => `<tr><td>${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`).join("")}</table>
<div class="footer">${escapeHtml(footer)}</div></body></html>`);
    doc.close();
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => iframe.remove(), 1500);
    trackEvent("print_result", { item_id: title });
    return true;
  } catch { return false; }
}

/* ───────────────────────── before / after slider ───────────────────────── */

// Drag (or arrow-key) comparison for image tools. before/after
// are image URLs of the same aspect ratio.
export function BeforeAfterSlider({ before, after, beforeLabel = "Before", afterLabel = "After", alt = "Image comparison" }) {
  const [pos, setPos] = useState(50);
  if (!before || !after) return null;
  const badge = {
    position: "absolute", top: 10, padding: "3px 10px", borderRadius: 999,
    background: "rgba(0,0,0,0.55)", color: "#fff", fontSize: 12, fontWeight: 700,
    pointerEvents: "none",
  };
  return (
    <div dir="ltr">
      <div style={{ position: "relative", overflow: "hidden", borderRadius: 14, lineHeight: 0, userSelect: "none" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={after} alt={alt} style={{ width: "100%", display: "block" }} draggable={false} />
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={before} alt="" aria-hidden="true" draggable={false}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
        <span style={{ ...badge, left: 10 }}>{beforeLabel}</span>
        <span style={{ ...badge, right: 10 }}>{afterLabel}</span>
        <div aria-hidden="true" style={{
          position: "absolute", top: 0, bottom: 0, left: `${pos}%`, width: 3,
          background: "#fff", boxShadow: "0 0 8px rgba(0,0,0,0.5)", transform: "translateX(-50%)",
        }} />
        <input
          type="range" min="0" max="100" value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`${beforeLabel} / ${afterLabel} comparison slider`}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, cursor: "ew-resize", margin: 0 }}
        />
      </div>
      <p className="hint" style={{ textAlign: "center" }}>↔ Drag to compare {beforeLabel.toLowerCase()} / {afterLabel.toLowerCase()}</p>
    </div>
  );
}

/* ───────────────────────── error boundary ───────────────────────── */

// One crashing widget shows a friendly retry box instead of
// taking down the whole tool page (guide, FAQ, related tools
// stay usable). `resetKey` change (e.g. slug) auto-retries.
export class ToolErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, attempt: 0 };
  }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) {
    trackEvent("tool_error", { item_id: this.props.slug || "unknown", message: String(error?.message || error).slice(0, 120) });
  }
  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null, attempt: this.state.attempt + 1 });
    }
  }
  render() {
    const { error, attempt } = this.state;
    if (!error) return <div key={attempt}>{this.props.children}</div>;
    const mail = `mailto:ah9596685@gmail.com?subject=${encodeURIComponent(`Tool error: ${this.props.slug || "unknown"}`)}&body=${encodeURIComponent(`Assalamualaikum, this tool showed an error.\nTool: ${this.props.slug || ""}\nError: ${String(error?.message || error).slice(0, 300)}`)}`;
    return (
      <div className="error-box" role="alert" style={{ textAlign: "center" }}>
        <p style={{ fontSize: "1.6rem", margin: "4px 0" }} aria-hidden="true">🛠️</p>
        <strong>This tool hit a snag.</strong>
        <p className="hint">The rest of the page still works. Try again — if it keeps happening, tell us and we will fix it.</p>
        <div className="btn-row" style={{ justifyContent: "center" }}>
          <button type="button" className="btn small"
            onClick={() => this.setState({ error: null, attempt: attempt + 1 })}>
            ↺ Try again
          </button>
          <a className="btn secondary small" href={mail}>✉ Report this error</a>
        </div>
      </div>
    );
  }
}
