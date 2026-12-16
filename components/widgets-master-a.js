"use client";

// ─────────────────────────────────────────────────────────────
// HamzixTech Studio — widgets master A (49 tools)
// Developer (28), image (13) and PDF (8) tools. Everything is
// client-side and free: ajv, js-yaml, pdf-lib and pdfjs-dist are
// dynamic-imported only when a tool needs them. GraphQL and TOML
// use small hand-written parsers (limitations stated in copy).
// ─────────────────────────────────────────────────────────────

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* ───────────────────────── shared helpers ───────────────────────── */

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const fileSize = (bytes) => {
  if (!Number.isFinite(bytes)) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};
const baseName = (name) => (name || "file").replace(/\.[^.]+$/, "") || "file";

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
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

function NumField({ id, label, value, onChange, min, max, step = "any" }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input id={id} type="number" inputMode="decimal" value={value} min={min} max={max} step={step}
        onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
function TextField({ id, label, value, onChange, placeholder }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input id={id} type="text" value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} />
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
function SliderField({ id, label, value, onChange, min, max, step = 1, unit = "" }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}: {value}{unit}</label>
      <input id={id} type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))} />
    </div>
  );
}
function ColorField({ id, label, value, onChange }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value)} />
        <input type="text" aria-label={`${label} hex`} value={value}
          onChange={(e) => { if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) onChange(e.target.value); }}
          style={{ maxWidth: 110 }} />
      </div>
    </div>
  );
}
function CodeArea({ id, label, value, onChange, placeholder, rows }) {
  return (
    <div>
      <label className="field-label" htmlFor={id}>{label}</label>
      <textarea id={id} value={value} placeholder={placeholder} spellCheck={false}
        style={rows ? { minHeight: rows * 24 } : undefined}
        onChange={(e) => onChange(e.target.value)} />
      <div className="char-count">{value.length.toLocaleString()} characters</div>
    </div>
  );
}
function OutputBlock({ text, filename, copyLabel = "Copy output" }) {
  if (!text) return null;
  return (
    <div>
      <div className="output-box mono" aria-live="polite">{text}</div>
      <div className="btn-row" style={{ marginTop: 10 }}>
        <CopyButton text={text} label={copyLabel} />
        {filename && (
          <button type="button" className="btn secondary small"
            onClick={() => downloadText(text, filename)}>⬇ Download {filename}</button>
        )}
      </div>
    </div>
  );
}
const Err = ({ children }) => (children ? <div className="error-box" role="alert">{children}</div> : null);
const Note = ({ children }) => <div className="note-box">{children}</div>;

/* Drag/drop + click file picker (single or multiple) with preview. */
function FileDrop({ id, accept, multiple = false, files, onFiles, label, hint }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const pick = useCallback((list) => {
    const arr = Array.from(list || []);
    if (arr.length) onFiles(multiple ? arr : [arr[0]]);
  }, [multiple, onFiles]);
  return (
    <div>
      <div
        className={`drop-zone${drag ? " dragging" : ""}`} role="button" tabIndex={0} aria-label={label}
        onClick={() => inputRef.current && inputRef.current.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inputRef.current && inputRef.current.click(); }
        }}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files); }}
      >
        <div>{label}</div>
        {hint && <div className="hint">{hint}</div>}
        {files && files.length > 0 && (
          <div className="hint" aria-live="polite">
            {files.slice(0, 6).map((f) => `📄 ${f.name} · ${fileSize(f.size)}`).join("   ")}
            {files.length > 6 ? `   …and ${files.length - 6} more` : ""}
          </div>
        )}
      </div>
      <input ref={inputRef} id={id} type="file" accept={accept} multiple={multiple} hidden aria-label={label}
        onChange={(e) => { pick(e.target.files); e.target.value = ""; }} />
    </div>
  );
}
const bigFileWarn = (files, mb = 25) => {
  const big = (files || []).find((f) => f.size > mb * 1024 * 1024);
  return big ? `⚠️ “${big.name}” is ${fileSize(big.size)} — processing happens in your browser and may be slow or run out of memory.` : "";
};

function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That image could not be opened. Try a JPG, PNG, WebP or GIF file.")); };
    img.src = url;
  });
}
const canvasBlob = (canvas, type = "image/png", quality) =>
  new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create the output image."))), type, quality));

/* Hook: single image upload state shared by image tools. */
function useImageUpload() {
  const [file, setFile] = useState(null);
  const [img, setImg] = useState(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const onFiles = useCallback(async (files) => {
    const f = files && files[0];
    if (!f) return;
    setError("");
    if (!/^image\//.test(f.type) && !/\.(png|jpe?g|webp|gif|bmp|avif|svg)$/i.test(f.name)) {
      setError(`“${f.name}” does not look like an image file. Choose a JPG, PNG, WebP or GIF.`);
      return;
    }
    try {
      const loaded = await loadImageFile(f);
      setUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return loaded.url; });
      setImg(loaded.img);
      setFile(f);
    } catch (e) { setError(e.message); }
  }, []);
  const reset = useCallback(() => {
    setUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return ""; });
    setImg(null); setFile(null); setError("");
  }, []);
  return { file, img, url, error, setError, onFiles, reset };
}

/* ───────────────────────── colour utilities ───────────────────────── */

function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) return { r: 0, g: 0, b: 0 };
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
const rgbToHex = (r, g, b) =>
  "#" + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("");
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return { h, s: s * 100, l: l * 100 };
}
function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rgb;
  if (h < 60) rgb = [c, x, 0]; else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x]; else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c]; else rgb = [c, 0, x];
  return { r: (rgb[0] + m) * 255, g: (rgb[1] + m) * 255, b: (rgb[2] + m) * 255 };
}
const hslHex = (h, s, l) => { const { r, g, b } = hslToRgb(h, s, l); return rgbToHex(r, g, b); };
function luminance({ r, g, b }) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrastRatio(hexA, hexB) {
  const la = luminance(hexToRgb(hexA)), lb = luminance(hexToRgb(hexB));
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}
const mixHex = (hex, target, amt) => {
  const a = hexToRgb(hex), b = hexToRgb(target);
  return rgbToHex(a.r + (b.r - a.r) * amt, a.g + (b.g - a.g) * amt, a.b + (b.b - a.b) * amt);
};
function Swatch({ hex, sub, onCopy }) {
  const [done, setDone] = useState(false);
  const dark = contrastRatio(hex, "#000000") > contrastRatio(hex, "#ffffff");
  return (
    <button type="button" title={`Copy ${hex}`}
      onClick={async () => {
        try { await navigator.clipboard.writeText(hex); } catch { /* ignore */ }
        setDone(true); setTimeout(() => setDone(false), 1200);
        if (onCopy) onCopy(hex);
      }}
      style={{
        background: hex, color: dark ? "#111" : "#fff", border: "1px solid rgba(127,127,127,.4)",
        borderRadius: 12, padding: "14px 10px", cursor: "pointer", textAlign: "left",
        font: "inherit", minHeight: 74, width: "100%",
      }}>
      <div style={{ fontWeight: 800 }}>{done ? "✓ Copied" : hex.toUpperCase()}</div>
      {sub && <div style={{ fontSize: "0.8rem", opacity: 0.85 }}>{sub}</div>}
    </button>
  );
}

/* Sample pixels from an image (downscaled) → array of [r,g,b]. */
function samplePixels(img, maxSide = 160) {
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const pixels = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue; // skip mostly-transparent
    pixels.push([data[i], data[i + 1], data[i + 2]]);
  }
  return pixels;
}
/* Median-cut quantisation → [{hex, r,g,b, share}] sorted by share. */
function medianCut(pixels, count) {
  if (!pixels.length) return [];
  let boxes = [pixels];
  while (boxes.length < count) {
    let bi = -1, bestRange = -1, bestCh = 0;
    boxes.forEach((box, i) => {
      if (box.length < 2) return;
      for (let ch = 0; ch < 3; ch++) {
        let mn = 255, mx = 0;
        for (const p of box) { if (p[ch] < mn) mn = p[ch]; if (p[ch] > mx) mx = p[ch]; }
        if (mx - mn > bestRange) { bestRange = mx - mn; bi = i; bestCh = ch; }
      }
    });
    if (bi < 0 || bestRange === 0) break;
    const box = boxes.splice(bi, 1)[0].slice().sort((a, b) => a[bestCh] - b[bestCh]);
    // Split at the largest colour gap near the middle (cleaner clusters
    // than a strict median when proportions are uneven).
    const lo = Math.max(1, Math.floor(box.length * 0.1));
    const hi = Math.min(box.length - 1, Math.ceil(box.length * 0.9));
    let mid = Math.floor(box.length / 2), bestGap = -1;
    for (let k = lo; k <= hi; k++) {
      const gap = box[k][bestCh] - box[k - 1][bestCh];
      if (gap > bestGap) { bestGap = gap; mid = k; }
    }
    boxes.push(box.slice(0, mid), box.slice(mid));
  }
  const total = pixels.length;
  return boxes
    .map((box) => {
      const avg = [0, 1, 2].map((ch) => box.reduce((s, p) => s + p[ch], 0) / box.length);
      return { r: avg[0], g: avg[1], b: avg[2], hex: rgbToHex(avg[0], avg[1], avg[2]), share: box.length / total };
    })
    .sort((a, b) => b.share - a.share);
}

/* ───────────────────────── JSON / PDF shared ───────────────────────── */

function parseJsonInput(text, what = "JSON") {
  if (!text.trim()) throw new Error(`Paste some ${what} first — the input is empty.`);
  try { return JSON.parse(text); }
  catch (e) { throw new Error(`Invalid ${what}: ${e.message}`); }
}

async function loadPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfjs;
}
async function checkPdfFile(file) {
  if (!file) throw new Error("Choose a PDF file first.");
  if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
    throw new Error(`“${file.name}” is not a PDF file. Choose a file ending in .pdf.`);
  }
  const buf = await file.arrayBuffer();
  const head = new TextDecoder("latin1").decode(new Uint8Array(buf.slice(0, 1024)));
  if (!head.includes("%PDF-")) {
    throw new Error(`“${file.name}” does not start with a PDF header — it may be corrupt or renamed from another format.`);
  }
  return buf;
}
const pdfErrorText = (e, name) => {
  const msg = String((e && e.message) || e || "");
  if (/password|encrypt/i.test(msg)) return `“${name}” is password-protected, so it cannot be opened here. Remove the password in your PDF reader first.`;
  return `Could not read “${name}”. It may be corrupt or use features this tool cannot parse. (${msg.slice(0, 140)})`;
};

/* ───────────────────────── developer: JSON Schema ───────────────────────── */

const SCHEMA_SAMPLE = JSON.stringify({
  $schema: "https://json-schema.org/draft/2020-12/schema",
  type: "object",
  properties: {
    name: { type: "string", minLength: 1 },
    age: { type: "integer", minimum: 0 },
    email: { type: "string", format: "email" },
    role: { enum: ["admin", "editor", "viewer"] },
  },
  required: ["name", "email"],
  additionalProperties: false,
}, null, 2);
const SCHEMA_DATA_SAMPLE = JSON.stringify({ name: "Ayesha Khan", age: -3, email: "not-an-email", role: "owner", extra: true }, null, 2);

function JsonSchemaValidator() {
  const [schema, setSchema] = useState("");
  const [data, setData] = useState("");
  const [draft, setDraft] = useState("2020");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setError(""); setResult(null); setBusy(true);
    try {
      const schemaObj = parseJsonInput(schema, "JSON Schema");
      const dataObj = parseJsonInput(data, "JSON data");
      let AjvClass;
      if (draft === "2019") { const m = await import("ajv/dist/2019"); AjvClass = m.default || m.Ajv2019; }
      else if (draft === "2020") { const m = await import("ajv/dist/2020"); AjvClass = m.default || m.Ajv2020; }
      else { const m = await import("ajv"); AjvClass = m.default || m.Ajv; }
      const ajv = new AjvClass({ allErrors: true, strict: false });
      // Register common format checkers lightly (ajv core ships without formats).
      const formats = {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, uri: /^[a-z][a-z0-9+.-]*:\S+$/i,
        date: /^\d{4}-\d{2}-\d{2}$/, time: /^\d{2}:\d{2}(:\d{2})?/,
        "date-time": /^\d{4}-\d{2}-\d{2}[Tt ]\d{2}:\d{2}/, uuid: /^[0-9a-f-]{36}$/i,
        ipv4: /^(\d{1,3}\.){3}\d{1,3}$/, hostname: /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i,
      };
      Object.entries(formats).forEach(([name, re]) => {
        try { ajv.addFormat(name, re); } catch { /* already registered */ }
      });
      let validate;
      try { validate = ajv.compile(schemaObj); }
      catch (e) { throw new Error(`The schema itself is invalid: ${e.message}`); }
      const valid = validate(dataObj);
      setResult({ valid, errors: valid ? [] : (validate.errors || []) });
    } catch (e) { setError(e.message); }
    setBusy(false);
  };

  return (
    <div className="widget">
      <div className="row">
        <SelectField id="jsv-draft" label="Schema draft" value={draft} onChange={setDraft}
          choices={[["7", "Draft-07"], ["2019", "2019-09"], ["2020", "2020-12"]]} />
      </div>
      <CodeArea id="jsv-schema" label="JSON Schema" value={schema} onChange={setSchema}
        placeholder={'{ "type": "object", "properties": { … } }'} />
      <CodeArea id="jsv-data" label="JSON data to validate" value={data} onChange={setData}
        placeholder={'{ "name": "…" }'} />
      <div className="btn-row">
        <button type="button" className="btn" onClick={run} disabled={busy}>{busy ? "Validating…" : "✓ Validate"}</button>
        <button type="button" className="btn secondary" onClick={() => { setSchema(SCHEMA_SAMPLE); setData(SCHEMA_DATA_SAMPLE); setDraft("2020"); setResult(null); setError(""); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setSchema(""); setData(""); setResult(null); setError(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      {result && result.valid && <div className="success-box" role="status">✅ Valid — the data satisfies the schema.</div>}
      {result && !result.valid && (
        <div>
          <div className="error-box" role="alert">❌ Invalid — {result.errors.length} error{result.errors.length === 1 ? "" : "s"} found:</div>
          <div className="table-wrap" style={{ marginTop: 10 }}>
            <table className="data-table">
              <thead><tr><th>Path</th><th>Keyword</th><th>Problem</th></tr></thead>
              <tbody>
                {result.errors.map((e, i) => (
                  <tr key={i}>
                    <td><code>{e.instancePath || "(root)"}</code></td>
                    <td><code>{e.keyword}</code></td>
                    <td>{e.message}{e.params && e.params.allowedValues ? ` (${e.params.allowedValues.join(", ")})` : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Note>Validation uses the ajv library in your browser. Remote $ref URLs are not fetched — inline definitions with $defs instead. Common formats (email, uri, date, uuid…) are checked with lightweight patterns.</Note>
    </div>
  );
}

/* ───────────────────────── developer: JSON → TypeScript ───────────────────────── */

function jsonToTs(rootValue, rootName, exported) {
  const interfaces = [];
  const usedNames = new Map();
  const pascal = (s) => {
    const cleaned = String(s).replace(/[^a-zA-Z0-9]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ""))
      .replace(/^[0-9]+/, "");
    return cleaned ? cleaned[0].toUpperCase() + cleaned.slice(1) : "Item";
  };
  const uniqueName = (base) => {
    let name = pascal(base);
    if (!usedNames.has(name)) { usedNames.set(name, 1); return name; }
    const n = usedNames.get(name) + 1;
    usedNames.set(name, n);
    return `${name}${n}`;
  };
  const isIdent = (k) => /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k);

  const finalRoot = (() => {
    const tOf = (value, hint) => {
      if (Array.isArray(value)) {
        if (!value.length) return "unknown[]";
        if (value.every((v) => v && typeof v === "object" && !Array.isArray(v))) {
          return `${objectTypeMerged(value, hint)}[]`;
        }
        const itemTypes = [...new Set(value.map((v) => tOf(v, hint)))];
        return `${itemTypes.length === 1 ? itemTypes[0] : `(${itemTypes.join(" | ")})`}[]`;
      }
      if (value && typeof value === "object") return objectTypeMerged([value], hint);
      return typeOfPrimitive(value);
    };
    const typeOfPrimitive = (v) =>
      v === null ? "null" : typeof v === "string" ? "string"
        : typeof v === "number" ? "number" : typeof v === "boolean" ? "boolean" : "unknown";
    function objectTypeMerged(objects, hint) {
      const keys = []; const seen = new Map();
      objects.forEach((o) => Object.keys(o).forEach((k) => {
        if (!seen.has(k)) { seen.set(k, []); keys.push(k); }
        seen.get(k).push(o[k]);
      }));
      if (!keys.length) return "Record<string, unknown>";
      const name = uniqueName(hint);
      const placeholder = { name, body: "" };
      interfaces.push(placeholder);
      placeholder.body = keys.map((k) => {
        const values = seen.get(k);
        const optional = values.length < objects.length;
        const types = [...new Set(values.map((v) => tOf(v, k)))];
        return `  ${isIdent(k) ? k : JSON.stringify(k)}${optional ? "?" : ""}: ${types.join(" | ")};`;
      }).join("\n");
      return name;
    }
    return tOf(rootValue, rootName);
  })();

  const prefix = exported ? "export " : "";
  const decls = interfaces.map((i) => `${prefix}interface ${i.name} {\n${i.body}\n}`);
  const rootIsInterface = interfaces.some((i) => i.name === finalRoot);
  if (!rootIsInterface) {
    decls.push(`${prefix}type ${pascal(rootName)} = ${finalRoot};`);
  }
  return decls.join("\n\n") + "\n";
}

function JsonToTypescript() {
  const [input, setInput] = useState("");
  const [rootName, setRootName] = useState("Root");
  const [exported, setExported] = useState(true);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const sample = JSON.stringify({
    id: 42, name: "Hamza", email: "hamza@example.com", isAdmin: false,
    address: { city: "Taunsa", zip: "32100" },
    tags: ["dev", "founder"], orders: [{ total: 1200, paid: true }, { total: 300 }],
    nickname: null,
  }, null, 2);
  const run = () => {
    setError(""); setOutput("");
    try {
      const value = parseJsonInput(input);
      const name = rootName.trim() || "Root";
      if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)) throw new Error("Root name must be a valid TypeScript identifier (letters, digits, _ or $).");
      setOutput(jsonToTs(value, name, exported));
    } catch (e) { setError(e.message); }
  };
  return (
    <div className="widget">
      <CodeArea id="jts-in" label="JSON sample" value={input} onChange={setInput} placeholder={'{ "id": 1, "name": "…" }'} />
      <div className="row">
        <TextField id="jts-root" label="Root interface name" value={rootName} onChange={setRootName} placeholder="Root" />
        <div className="grow check-row" style={{ alignSelf: "center" }}>
          <label><input type="checkbox" checked={exported} onChange={(e) => setExported(e.target.checked)} /> Export interfaces</label>
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={run}>Generate TypeScript</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(sample); setRootName("User"); setError(""); setOutput(""); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setError(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      <OutputBlock text={output} filename="types.ts" copyLabel="Copy TypeScript" />
    </div>
  );
}

/* ───────────────────────── developer: TypeScript → JSON ───────────────────────── */

function parseTsInterfaces(source) {
  const clean = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const decls = new Map();
  const re = /(?:export\s+)?(?:interface\s+([A-Za-z_$][\w$]*)(?:\s+extends\s+[^{]+)?|type\s+([A-Za-z_$][\w$]*)\s*=)\s*\{/g;
  let m;
  while ((m = re.exec(clean)) !== null) {
    const name = m[1] || m[2];
    let depth = 1, i = re.lastIndex;
    while (i < clean.length && depth > 0) {
      if (clean[i] === "{") depth++;
      else if (clean[i] === "}") depth--;
      i++;
    }
    if (depth !== 0) throw new Error(`Unbalanced braces in declaration “${name}”.`);
    decls.set(name, clean.slice(re.lastIndex, i - 1));
    re.lastIndex = i;
  }
  if (!decls.size) throw new Error("No interface or object type alias found. Paste something like: interface User { id: number; name: string }");
  return decls;
}
function splitTopLevel(text, separators) {
  const parts = []; let depth = 0, cur = "", inStr = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inStr) { cur += c; if (c === inStr && text[i - 1] !== "\\") inStr = null; continue; }
    if (c === '"' || c === "'" || c === "`") { inStr = c; cur += c; continue; }
    if ("{(<[".includes(c)) depth++;
    if ("})>]".includes(c)) depth--;
    if (depth === 0 && separators.includes(c)) { parts.push(cur); cur = ""; continue; }
    cur += c;
  }
  if (cur.trim()) parts.push(cur);
  return parts;
}
function tsFields(body) {
  return splitTopLevel(body, [";", "\n"]).map((s) => s.trim()).filter(Boolean).map((line) => {
    const m = /^(?:readonly\s+)?(?:"([^"]+)"|'([^']+)'|([A-Za-z_$][\w$]*))(\?)?\s*:\s*(.+)$/s.exec(line);
    if (!m) return null;
    return { name: m[1] || m[2] || m[3], optional: !!m[4], type: m[5].trim() };
  }).filter(Boolean);
}
function tsExampleValue(type, fieldName, decls, depth, seen) {
  type = type.trim().replace(/\s+/g, " ");
  if (depth > 6) return null;
  if (type.endsWith("[]")) return [tsExampleValue(type.slice(0, -2), fieldName, decls, depth + 1, seen)];
  const arr = /^Array<(.+)>$/.exec(type);
  if (arr) return [tsExampleValue(arr[1], fieldName, decls, depth + 1, seen)];
  const union = splitTopLevel(type, ["|"]).map((s) => s.trim()).filter((s) => s !== "null" && s !== "undefined");
  if (union.length > 1) return tsExampleValue(union[0], fieldName, decls, depth, seen);
  const lit = /^"([^"]*)"$|^'([^']*)'$/.exec(type);
  if (lit) return lit[1] ?? lit[2];
  if (/^-?\d+(\.\d+)?$/.test(type)) return parseFloat(type);
  if (type === "true" || type === "false") return type === "true";
  if (type.startsWith("{")) {
    const inner = type.slice(1, type.lastIndexOf("}"));
    const obj = {};
    tsFields(inner).forEach((f) => { obj[f.name] = tsExampleValue(f.type, f.name, decls, depth + 1, seen); });
    return obj;
  }
  switch (type) {
    case "string": {
      const n = fieldName.toLowerCase();
      if (n.includes("email")) return "user@example.com";
      if (n.includes("url") || n.includes("link")) return "https://example.com";
      if (n.includes("phone") || n.includes("mobile")) return "+92 300 1234567";
      if (n === "id" || n.endsWith("id")) return "id_123";
      if (n.includes("name")) return "Sample Name";
      if (n.includes("date") || n.includes("time") || n.endsWith("at")) return "2026-01-15T10:30:00.000Z";
      if (n.includes("city")) return "Lahore";
      if (n.includes("country")) return "Pakistan";
      return "sample text";
    }
    case "number": return fieldName.toLowerCase().includes("price") || fieldName.toLowerCase().includes("amount") ? 199.99 : 42;
    case "boolean": return true;
    case "Date": return "2026-01-15T10:30:00.000Z";
    case "any": case "unknown": return null;
    default:
      if (decls.has(type)) {
        if (seen.has(type)) return null;
        const next = new Set(seen); next.add(type);
        const obj = {};
        tsFields(decls.get(type)).forEach((f) => { obj[f.name] = tsExampleValue(f.type, f.name, decls, depth + 1, next); });
        return obj;
      }
      throw new Error(`Unsupported type “${type}” for field “${fieldName}”. Generics, mapped/utility types and intersections are not evaluated.`);
  }
}
function tsSchemaFor(type, decls, depth, seen) {
  type = type.trim().replace(/\s+/g, " ");
  if (type.endsWith("[]")) return { type: "array", items: tsSchemaFor(type.slice(0, -2), decls, depth + 1, seen) };
  const arr = /^Array<(.+)>$/.exec(type);
  if (arr) return { type: "array", items: tsSchemaFor(arr[1], decls, depth + 1, seen) };
  const union = splitTopLevel(type, ["|"]).map((s) => s.trim());
  if (union.length > 1) {
    const lits = union.map((u) => /^"([^"]*)"$|^'([^']*)'$/.exec(u));
    if (lits.every(Boolean)) return { type: "string", enum: lits.map((l) => l[1] ?? l[2]) };
    return { anyOf: union.map((u) => (u === "null" ? { type: "null" } : tsSchemaFor(u, decls, depth, seen))) };
  }
  if (type.startsWith("{")) {
    const fields = tsFields(type.slice(1, type.lastIndexOf("}")));
    return {
      type: "object",
      properties: Object.fromEntries(fields.map((f) => [f.name, tsSchemaFor(f.type, decls, depth + 1, seen)])),
      required: fields.filter((f) => !f.optional).map((f) => f.name),
    };
  }
  switch (type) {
    case "string": return { type: "string" };
    case "number": return { type: "number" };
    case "boolean": return { type: "boolean" };
    case "Date": return { type: "string", format: "date-time" };
    case "any": case "unknown": return {};
    default:
      if (decls.has(type) && !seen.has(type) && depth < 6) {
        const next = new Set(seen); next.add(type);
        const fields = tsFields(decls.get(type));
        return {
          type: "object", title: type,
          properties: Object.fromEntries(fields.map((f) => [f.name, tsSchemaFor(f.type, decls, depth + 1, next)])),
          required: fields.filter((f) => !f.optional).map((f) => f.name),
        };
      }
      throw new Error(`Unsupported type “${type}”. Generics, mapped/utility types and intersections are not evaluated.`);
  }
}

function TypescriptToJson() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("example");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const sample = `interface Address {\n  city: string;\n  zip?: string;\n}\n\ninterface User {\n  id: number;\n  name: string;\n  email: string;\n  role: "admin" | "editor" | "viewer";\n  isActive: boolean;\n  address: Address;\n  tags: string[];\n  createdAt: Date;\n}`;
  const run = () => {
    setError(""); setOutput("");
    try {
      if (!input.trim()) throw new Error("Paste a TypeScript interface first — the input is empty.");
      const decls = parseTsInterfaces(input);
      const rootName = [...decls.keys()][decls.size - 1];
      const fields = tsFields(decls.get(rootName));
      if (!fields.length) throw new Error(`Declaration “${rootName}” has no readable fields.`);
      if (mode === "example") {
        const obj = {};
        fields.forEach((f) => { obj[f.name] = tsExampleValue(f.type, f.name, decls, 0, new Set([rootName])); });
        setOutput(JSON.stringify(obj, null, 2));
      } else {
        const schema = {
          $schema: "https://json-schema.org/draft/2020-12/schema",
          title: rootName, type: "object",
          properties: Object.fromEntries(fields.map((f) => [f.name, tsSchemaFor(f.type, decls, 0, new Set([rootName]))])),
          required: fields.filter((f) => !f.optional).map((f) => f.name),
        };
        setOutput(JSON.stringify(schema, null, 2));
      }
    } catch (e) { setError(e.message); }
  };
  return (
    <div className="widget">
      <CodeArea id="tsj-in" label="TypeScript interface(s)" value={input} onChange={setInput}
        placeholder={"interface User {\n  id: number;\n  name: string;\n}"} />
      <div className="row">
        <SelectField id="tsj-mode" label="Output" value={mode} onChange={setMode}
          choices={[["example", "Example JSON object"], ["schema", "JSON Schema"]]} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={run}>Generate JSON</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(sample); setError(""); setOutput(""); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setError(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      <OutputBlock text={output} filename={mode === "schema" ? "schema.json" : "example.json"} copyLabel="Copy JSON" />
      <Note>The last declaration is treated as the root. Supported: primitives, Date, arrays, unions, literal types, optionals, inline objects and references between pasted interfaces. Generics and utility types (Pick, Omit…) are reported as unsupported.</Note>
    </div>
  );
}

/* ───────────────────────── developer: GraphQL ───────────────────────── */

function gqlTokenize(src) {
  const tokens = [];
  let i = 0, line = 1, col = 1;
  const adv = (n) => { for (let k = 0; k < n; k++) { if (src[i] === "\n") { line++; col = 1; } else col++; i++; } };
  while (i < src.length) {
    const c = src[i];
    if (c === " " || c === "\t" || c === "\n" || c === "\r" || c === ",") { adv(1); continue; }
    if (c === "#") {
      const start = i, sl = line, sc = col;
      while (i < src.length && src[i] !== "\n") adv(1);
      tokens.push({ kind: "comment", value: src.slice(start, i).trim(), line: sl, col: sc });
      continue;
    }
    if (src.startsWith("...", i)) { tokens.push({ kind: "spread", value: "...", line, col }); adv(3); continue; }
    if (src.startsWith('"""', i)) {
      const start = i, sl = line, sc = col;
      adv(3);
      while (i < src.length && !src.startsWith('"""', i)) adv(1);
      if (i >= src.length) throw new Error(`Unterminated block string starting at line ${sl}, column ${sc}.`);
      adv(3);
      tokens.push({ kind: "string", value: src.slice(start, i), line: sl, col: sc });
      continue;
    }
    if (c === '"') {
      const start = i, sl = line, sc = col;
      adv(1);
      while (i < src.length && src[i] !== '"' && src[i] !== "\n") { if (src[i] === "\\") adv(1); adv(1); }
      if (src[i] !== '"') throw new Error(`Unterminated string at line ${sl}, column ${sc}.`);
      adv(1);
      tokens.push({ kind: "string", value: src.slice(start, i), line: sl, col: sc });
      continue;
    }
    if (/[_A-Za-z]/.test(c)) {
      const start = i, sl = line, sc = col;
      while (i < src.length && /[_0-9A-Za-z]/.test(src[i])) adv(1);
      tokens.push({ kind: "name", value: src.slice(start, i), line: sl, col: sc });
      continue;
    }
    if (/[-0-9]/.test(c)) {
      const m = /^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?/.exec(src.slice(i));
      if (!m) throw new Error(`Invalid number at line ${line}, column ${col}.`);
      tokens.push({ kind: "number", value: m[0], line, col });
      adv(m[0].length);
      continue;
    }
    if ("!$():=@[]{}|&".includes(c)) { tokens.push({ kind: "punct", value: c, line, col }); adv(1); continue; }
    throw new Error(`Unexpected character “${c}” at line ${line}, column ${col}.`);
  }
  tokens.push({ kind: "eof", value: "", line, col });
  return tokens;
}

function gqlFormat(src) {
  const tokens = gqlTokenize(src).filter((t) => t.kind !== "eof");
  if (!tokens.length) throw new Error("Paste a GraphQL document first — the input is empty.");
  let out = "", indent = 0, lineStart = true;
  let parenDepth = 0, bracketDepth = 0, inlineDepth = 0;
  const braceStack = []; // true = inline input object
  const pad = () => "  ".repeat(indent);
  const newline = () => { out = out.replace(/[ ]+$/, "") + "\n"; lineStart = true; };
  const write = (str) => { if (lineStart) { out += pad(); lineStart = false; } out += str; };
  const space = () => { if (!lineStart && !out.endsWith(" ") && !out.endsWith("(") && !out.endsWith("[")) out += " "; };
  let prev = null;
  tokens.forEach((t) => {
    if (t.kind === "comment") { if (!lineStart) newline(); write(t.value); newline(); prev = t; return; }
    const v = t.value;
    if (v === "{") {
      const inline = prev && ["(", ":", "=", "[", "{"].includes(prev.value);
      braceStack.push(inline);
      if (inline) { space(); write("{ "); inlineDepth++; }
      else { space(); write("{"); indent++; newline(); }
    } else if (v === "}") {
      const inline = braceStack.pop();
      if (inline) { inlineDepth = Math.max(0, inlineDepth - 1); out = out.replace(/[ ]+$/, ""); write(" }"); }
      else { indent = Math.max(0, indent - 1); if (!lineStart) newline(); write("}"); newline(); }
    } else if (v === "(") { write("("); parenDepth++; }
    else if (v === ")") { parenDepth = Math.max(0, parenDepth - 1); out = out.replace(/[ ]+$/, ""); write(")"); }
    else if (v === "[") { write("["); bracketDepth++; }
    else if (v === "]") { bracketDepth = Math.max(0, bracketDepth - 1); out = out.replace(/[ ]+$/, ""); write("]"); }
    else if (v === ":") { write(": "); }
    else if (v === "=") { write(" = "); }
    else if (v === "|") { write(" | "); }
    else if (v === "&") { write(" & "); }
    else if (v === "$") { space(); write("$"); }
    else if (v === "@") { space(); write("@"); }
    else if (v === "!") { write("!"); }
    else if (t.kind === "spread") {
      if (!lineStart && parenDepth === 0 && inlineDepth === 0) newline();
      else space();
      write("...");
    } else {
      // name / string / number
      const prevVal = prev && prev.value;
      const inInlineContext = parenDepth > 0 || bracketDepth > 0 || inlineDepth > 0;
      const afterValue = prev && (prev.kind === "name" || prev.kind === "string" || prev.kind === "number"
        || prevVal === ")" || prevVal === "]" || prevVal === "}" || prevVal === "!");
      if (!inInlineContext && indent > 0 && afterValue && prev.kind !== "spread") newline();
      else if (prev && !["(", "[", "$", "@", "..."].includes(prevVal) && prev.kind !== "spread") space();
      write(v);
    }
    prev = t;
  });
  return out.replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

function GraphqlFormatter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const sample = 'query GetUser($id:ID!){user(id:$id){id name email posts(first:5){title createdAt}}} # fetch one user';
  const run = () => {
    setError(""); setOutput("");
    try { setOutput(gqlFormat(input)); } catch (e) { setError(e.message); }
  };
  return (
    <div className="widget">
      <CodeArea id="gqf-in" label="GraphQL document" value={input} onChange={setInput}
        placeholder={"query { viewer { id name } }"} />
      <div className="btn-row">
        <button type="button" className="btn" onClick={run}>✨ Format GraphQL</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(sample); setError(""); setOutput(""); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setError(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      <OutputBlock text={output} filename="query.graphql" copyLabel="Copy formatted GraphQL" />
      <Note>Formatting only — field order and comments are preserved. Use the GraphQL Syntax Validator to check grammar.</Note>
    </div>
  );
}

function gqlValidate(src) {
  const tokens = gqlTokenize(src).filter((t) => t.kind !== "comment");
  let pos = 0;
  const stats = { operations: 0, fragments: 0, fields: 0, variables: 0 };
  const peek = () => tokens[pos];
  const fail = (msg, tok) => { const t = tok || peek(); throw new Error(`${msg} at line ${t.line}, column ${t.col}${t.value ? ` (near “${t.value}”)` : ""}.`); };
  const expect = (value) => { if (peek().value !== value) fail(`Expected “${value}” but found “${peek().value || "end of input"}”`); pos++; };
  const expectName = (what) => { if (peek().kind !== "name") fail(`Expected ${what}`); return tokens[pos++].value; };

  function parseValue() {
    const t = peek();
    if (t.value === "$") { pos++; expectName("a variable name after $"); return; }
    if (t.kind === "string" || t.kind === "number") { pos++; return; }
    if (t.kind === "name") { pos++; return; } // enum / true / false / null
    if (t.value === "[") { pos++; while (peek().value !== "]") { if (peek().kind === "eof") fail("Unclosed list value"); parseValue(); } pos++; return; }
    if (t.value === "{") {
      pos++;
      while (peek().value !== "}") {
        if (peek().kind === "eof") fail("Unclosed input object");
        expectName("an input field name"); expect(":"); parseValue();
      }
      pos++; return;
    }
    fail("Expected a value");
  }
  function parseType() {
    if (peek().value === "[") { pos++; parseType(); expect("]"); }
    else expectName("a type name");
    if (peek().value === "!") pos++;
  }
  function parseArguments() {
    if (peek().value !== "(") return;
    pos++;
    if (peek().value === ")") fail("Argument list cannot be empty");
    while (peek().value !== ")") {
      if (peek().kind === "eof") fail("Unclosed argument list");
      expectName("an argument name"); expect(":"); parseValue();
    }
    pos++;
  }
  function parseDirectives() {
    while (peek().value === "@") { pos++; expectName("a directive name after @"); parseArguments(); }
  }
  function parseSelectionSet() {
    expect("{");
    if (peek().value === "}") fail("Selection set cannot be empty");
    while (peek().value !== "}") {
      if (peek().kind === "eof") fail("Unclosed selection set — missing }");
      parseSelection();
    }
    pos++;
  }
  function parseSelection() {
    if (peek().kind === "spread") {
      pos++;
      if (peek().kind === "name" && peek().value === "on") {
        pos++; expectName("a type condition after “on”"); parseDirectives(); parseSelectionSet();
      } else if (peek().kind === "name") { pos++; parseDirectives(); }
      else { parseDirectives(); parseSelectionSet(); }
      return;
    }
    expectName("a field name");
    stats.fields++;
    if (peek().value === ":") { pos++; expectName("a field name after the alias colon"); }
    parseArguments();
    parseDirectives();
    if (peek().value === "{") parseSelectionSet();
  }
  function parseVariableDefinitions() {
    if (peek().value !== "(") return;
    pos++;
    if (peek().value === ")") fail("Variable definitions cannot be empty");
    while (peek().value !== ")") {
      if (peek().kind === "eof") fail("Unclosed variable definitions");
      expect("$"); expectName("a variable name"); expect(":"); parseType();
      if (peek().value === "=") { pos++; parseValue(); }
      parseDirectives();
      stats.variables++;
    }
    pos++;
  }

  if (peek().kind === "eof") throw new Error("Paste a GraphQL document first — the input is empty.");
  while (peek().kind !== "eof") {
    const t = peek();
    if (t.value === "{") { stats.operations++; parseSelectionSet(); }
    else if (t.kind === "name" && ["query", "mutation", "subscription"].includes(t.value)) {
      pos++; stats.operations++;
      if (peek().kind === "name") pos++; // operation name
      parseVariableDefinitions();
      parseDirectives();
      parseSelectionSet();
    } else if (t.kind === "name" && t.value === "fragment") {
      pos++; stats.fragments++;
      const fragName = expectName("a fragment name");
      if (fragName === "on") fail("Fragment name cannot be “on”");
      if (!(peek().kind === "name" && peek().value === "on")) fail("Expected “on” after fragment name");
      pos++; expectName("a type condition"); parseDirectives(); parseSelectionSet();
    } else if (t.kind === "string") {
      pos++; // description before a definition
    } else {
      fail(`Unexpected “${t.value}” — expected an operation or fragment`);
    }
  }
  return stats;
}

function GraphqlValidator() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const sample = "query GetPosts($first: Int = 10) {\n  posts(first: $first) {\n    id\n    title\n    author { name }\n  }\n}";
  const run = () => {
    setError(""); setResult(null);
    try { setResult(gqlValidate(input)); } catch (e) { setError(e.message); }
  };
  return (
    <div className="widget">
      <CodeArea id="gqv-in" label="GraphQL document" value={input} onChange={setInput}
        placeholder={"query { viewer { id name } }"} />
      <div className="btn-row">
        <button type="button" className="btn" onClick={run}>🔍 Validate syntax</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(sample); setError(""); setResult(null); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setError(""); setResult(null); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      {result && (
        <div>
          <div className="success-box" role="status">✅ Syntax is valid.</div>
          <div style={{ marginTop: 12 }}>
            <ResultGrid rows={[
              { value: result.operations, label: "Operations" },
              { value: result.fragments, label: "Fragments" },
              { value: result.fields, label: "Fields" },
              { value: result.variables, label: "Variables" },
            ]} />
          </div>
        </div>
      )}
      <Note>Syntax (grammar) only — this tool does not know your schema, so unknown fields or wrong argument types are not detected here.</Note>
    </div>
  );
}

/* ───────────────────────── developer: XML ⇄ YAML, TOML ───────────────────────── */

function xmlElementToJs(el) {
  const obj = {};
  for (const attr of Array.from(el.attributes || [])) obj[`@_${attr.name}`] = scalarValue(attr.value);
  const children = Array.from(el.children || []);
  const text = Array.from(el.childNodes || [])
    .filter((n) => n.nodeType === 3 || n.nodeType === 4)
    .map((n) => n.textContent).join("").trim();
  if (!children.length && !Object.keys(obj).length) return scalarValue(text);
  children.forEach((child) => {
    const v = xmlElementToJs(child);
    if (obj[child.tagName] === undefined) obj[child.tagName] = v;
    else if (Array.isArray(obj[child.tagName])) obj[child.tagName].push(v);
    else obj[child.tagName] = [obj[child.tagName], v];
  });
  if (text) obj["#text"] = scalarValue(text);
  return obj;
}
function scalarValue(s) {
  if (s === "") return "";
  if (/^-?(0|[1-9][0-9]*)$/.test(s)) return parseInt(s, 10);
  if (/^-?[0-9]*\.[0-9]+([eE][+-]?[0-9]+)?$/.test(s)) return parseFloat(s);
  if (s === "true") return true;
  if (s === "false") return false;
  if (s === "null") return null;
  return s;
}

function XmlToYaml() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const sample = `<?xml version="1.0" encoding="UTF-8"?>\n<store name="HamzixTech" city="Taunsa">\n  <product id="1" inStock="true">\n    <name>Website Package</name>\n    <price>49999</price>\n  </product>\n  <product id="2" inStock="false">\n    <name>SEO Audit</name>\n    <price>14999</price>\n  </product>\n</store>`;
  const run = async () => {
    setError(""); setOutput(""); setBusy(true);
    try {
      if (!input.trim()) throw new Error("Paste some XML first — the input is empty.");
      const doc = new DOMParser().parseFromString(input, "text/xml");
      const parseErr = doc.querySelector("parsererror");
      if (parseErr) throw new Error(`Malformed XML: ${parseErr.textContent.replace(/\s+/g, " ").slice(0, 220)}`);
      const root = doc.documentElement;
      const js = { [root.tagName]: xmlElementToJs(root) };
      const yaml = await import("js-yaml");
      setOutput(yaml.dump(js, { indent: 2, lineWidth: 100, noRefs: true }));
    } catch (e) { setError(e.message); }
    setBusy(false);
  };
  return (
    <div className="widget">
      <CodeArea id="xty-in" label="XML input" value={input} onChange={setInput} placeholder="<root><item>…</item></root>" />
      <div className="btn-row">
        <button type="button" className="btn" onClick={run} disabled={busy}>{busy ? "Converting…" : "Convert to YAML"}</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(sample); setError(""); setOutput(""); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setError(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      <OutputBlock text={output} filename="converted.yaml" copyLabel="Copy YAML" />
      <Note>Attributes become @_name keys and repeated elements become lists, so the result can be converted back with the YAML to XML tool.</Note>
    </div>
  );
}

const xmlEscape = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const xmlAttrEscape = (s) => xmlEscape(s).replace(/"/g, "&quot;");
function yamlToXmlNodes(value, tag, indent, notes) {
  const pad = "  ".repeat(indent);
  let safeTag = tag;
  if (!/^[A-Za-z_][A-Za-z0-9_.-]*$/.test(tag)) {
    safeTag = tag.replace(/[^A-Za-z0-9_.-]/g, "_").replace(/^([0-9.-])/, "_$1") || "item";
    notes.add(`Key “${tag}” is not a valid XML name — written as <${safeTag}>.`);
  }
  if (Array.isArray(value)) {
    return value.map((item) => yamlToXmlNodes(item, safeTag, indent, notes)).join("\n");
  }
  if (value === null || value === undefined) return `${pad}<${safeTag}/>`;
  if (typeof value !== "object") return `${pad}<${safeTag}>${xmlEscape(value)}</${safeTag}>`;
  if (value instanceof Date) return `${pad}<${safeTag}>${value.toISOString()}</${safeTag}>`;
  const attrs = [];
  const childLines = [];
  let text = "";
  Object.entries(value).forEach(([k, v]) => {
    if (k.startsWith("@_")) attrs.push(`${k.slice(2)}="${xmlAttrEscape(v)}"`);
    else if (k === "#text") text = String(v);
    else childLines.push(yamlToXmlNodes(v, k, indent + 1, notes));
  });
  const attrStr = attrs.length ? " " + attrs.join(" ") : "";
  if (!childLines.length && !text) return `${pad}<${safeTag}${attrStr}/>`;
  if (!childLines.length) return `${pad}<${safeTag}${attrStr}>${xmlEscape(text)}</${safeTag}>`;
  const inner = [...childLines, ...(text ? [`${"  ".repeat(indent + 1)}${xmlEscape(text)}`] : [])].join("\n");
  return `${pad}<${safeTag}${attrStr}>\n${inner}\n${pad}</${safeTag}>`;
}

function YamlToXml() {
  const [input, setInput] = useState("");
  const [root, setRoot] = useState("root");
  const [output, setOutput] = useState("");
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const sample = "store:\n  @_name: HamzixTech\n  product:\n    - @_id: 1\n      name: Website Package\n      price: 49999\n    - @_id: 2\n      name: SEO Audit\n      price: 14999\n";
  const run = async () => {
    setError(""); setOutput(""); setNotes([]); setBusy(true);
    try {
      if (!input.trim()) throw new Error("Paste some YAML first — the input is empty.");
      const yaml = await import("js-yaml");
      let data;
      try { data = yaml.load(input); }
      catch (e) { throw new Error(`Invalid YAML: ${e.message.split("\n")[0]}`); }
      if (data === undefined) throw new Error("The YAML document is empty.");
      const rootName = root.trim() || "root";
      const noteSet = new Set();
      let body;
      if (Array.isArray(data)) body = yamlToXmlNodes(data, "item", 1, noteSet);
      else if (data && typeof data === "object") {
        body = Object.entries(data).map(([k, v]) => yamlToXmlNodes(v, k, 1, noteSet)).join("\n");
      } else body = `  ${xmlEscape(data)}`;
      setOutput(`<?xml version="1.0" encoding="UTF-8"?>\n<${rootName}>\n${body}\n</${rootName}>\n`);
      setNotes([...noteSet]);
    } catch (e) { setError(e.message); }
    setBusy(false);
  };
  return (
    <div className="widget">
      <CodeArea id="ytx-in" label="YAML input" value={input} onChange={setInput} placeholder={"name: example\nitems:\n  - one\n  - two"} />
      <div className="row">
        <TextField id="ytx-root" label="Root element name" value={root} onChange={setRoot} placeholder="root" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={run} disabled={busy}>{busy ? "Converting…" : "Convert to XML"}</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(sample); setError(""); setOutput(""); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setError(""); setNotes([]); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      {notes.map((n, i) => <Note key={i}>{n}</Note>)}
      <OutputBlock text={output} filename="converted.xml" copyLabel="Copy XML" />
      <Note>Keys starting with @_ become attributes and #text sets text content, matching the XML to YAML tool for round-trips.</Note>
    </div>
  );
}

/* Lightweight TOML parser: tables, array tables, dotted keys,
   strings (basic/literal/multiline), numbers, booleans,
   datetimes (as strings), arrays and inline tables. */
function parseToml(src) {
  const root = {};
  let current = root;
  const lines = src.split(/\r?\n/);
  const fail = (msg, ln) => { throw new Error(`TOML error on line ${ln + 1}: ${msg}`); };

  function stripComment(line) {
    let inStr = null;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (inStr) { if (c === inStr && line[i - 1] !== "\\") inStr = null; }
      else if (c === '"' || c === "'") inStr = c;
      else if (c === "#") return line.slice(0, i);
    }
    return line;
  }
  function parseKeyPath(text, ln) {
    const parts = [];
    let rest = text.trim();
    while (rest) {
      let m = /^"([^"]*)"|^'([^']*)'|^([A-Za-z0-9_-]+)/.exec(rest);
      if (!m) fail(`invalid key near “${rest.slice(0, 20)}”`, ln);
      parts.push(m[1] ?? m[2] ?? m[3]);
      rest = rest.slice(m[0].length).trim();
      if (rest.startsWith(".")) { rest = rest.slice(1).trim(); if (!rest) fail("key ends with a dot", ln); }
      else if (rest) fail(`unexpected “${rest.slice(0, 20)}” in key`, ln);
    }
    return parts;
  }
  function ensurePath(obj, path, ln) {
    let cur = obj;
    path.forEach((p) => {
      if (Array.isArray(cur[p])) cur = cur[p][cur[p].length - 1];
      else {
        if (cur[p] === undefined) cur[p] = {};
        if (typeof cur[p] !== "object" || cur[p] === null) fail(`key “${p}” is already a value, not a table`, ln);
        cur = cur[p];
      }
    });
    return cur;
  }
  function parseValue(text, ln) {
    text = text.trim();
    if (!text) fail("missing value", ln);
    if (text.startsWith('"""') || text.startsWith("'''")) {
      const q = text.slice(0, 3);
      const end = text.indexOf(q, 3);
      if (end < 0) fail("unterminated multiline string", ln);
      let body = text.slice(3, end);
      if (body.startsWith("\n")) body = body.slice(1);
      return q === '"""' ? unescapeBasic(body) : body;
    }
    if (text.startsWith('"')) {
      const m = /^"((?:\\.|[^"\\])*)"\s*$/.exec(text);
      if (!m) fail("unterminated or invalid basic string", ln);
      return unescapeBasic(m[1]);
    }
    if (text.startsWith("'")) {
      const m = /^'([^']*)'\s*$/.exec(text);
      if (!m) fail("unterminated literal string", ln);
      return m[1];
    }
    if (text.startsWith("[")) {
      if (!text.endsWith("]")) fail("unterminated array", ln);
      const inner = text.slice(1, -1).trim();
      if (!inner) return [];
      return splitTopLevel(inner, [","]).map((s) => s.trim()).filter(Boolean).map((s) => parseValue(s, ln));
    }
    if (text.startsWith("{")) {
      if (!text.endsWith("}")) fail("unterminated inline table", ln);
      const inner = text.slice(1, -1).trim();
      const obj = {};
      if (inner) {
        splitTopLevel(inner, [","]).forEach((pair) => {
          const eq = findTopLevelEq(pair);
          if (eq < 0) fail(`invalid inline table entry “${pair.trim()}”`, ln);
          const path = parseKeyPath(pair.slice(0, eq), ln);
          const target = ensurePath(obj, path.slice(0, -1), ln);
          target[path[path.length - 1]] = parseValue(pair.slice(eq + 1), ln);
        });
      }
      return obj;
    }
    if (text === "true") return true;
    if (text === "false") return false;
    if (/^[+-]?(inf|nan)$/.test(text)) return text; // JSON has no inf/nan — keep as string
    const cleaned = text.replace(/_/g, "");
    if (/^[+-]?0x[0-9a-fA-F]+$/.test(cleaned)) return parseInt(cleaned, 16);
    if (/^[+-]?0o[0-7]+$/.test(cleaned)) return parseInt(cleaned.replace(/^[+-]?0o/, ""), 8) * (cleaned.startsWith("-") ? -1 : 1);
    if (/^[+-]?0b[01]+$/.test(cleaned)) return parseInt(cleaned.replace(/^[+-]?0b/, ""), 2) * (cleaned.startsWith("-") ? -1 : 1);
    if (/^[+-]?[0-9]+$/.test(cleaned)) return parseInt(cleaned, 10);
    if (/^[+-]?([0-9]+\.[0-9]*|\.[0-9]+|[0-9]+)([eE][+-]?[0-9]+)?$/.test(cleaned) && /[.eE]/.test(cleaned)) return parseFloat(cleaned);
    if (/^\d{4}-\d{2}-\d{2}([Tt ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/.test(text)) return text.replace(" ", "T");
    if (/^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(text)) return text;
    fail(`unrecognised value “${text.slice(0, 40)}”`, ln);
  }
  function unescapeBasic(s) {
    return s.replace(/\\(u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|.)/g, (_, esc) => {
      if (esc[0] === "u" || esc[0] === "U") return String.fromCodePoint(parseInt(esc.slice(1), 16));
      return { n: "\n", t: "\t", r: "\r", '"': '"', "\\": "\\", b: "\b", f: "\f", e: "\x1b" }[esc] ?? esc;
    });
  }
  function findTopLevelEq(text) {
    let depth = 0, inStr = null;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inStr) { if (c === inStr && text[i - 1] !== "\\") inStr = null; continue; }
      if (c === '"' || c === "'") inStr = c;
      else if ("[{".includes(c)) depth++;
      else if ("]}".includes(c)) depth--;
      else if (c === "=" && depth === 0) return i;
    }
    return -1;
  }

  let i = 0;
  while (i < lines.length) {
    let line = stripComment(lines[i]).trim();
    const ln = i;
    i++;
    if (!line) continue;
    // Join multiline arrays / strings / inline tables.
    const openCount = (s) => {
      let d = 0, inStr = null;
      for (let k = 0; k < s.length; k++) {
        const c = s[k];
        if (inStr) { if (c === inStr && s[k - 1] !== "\\") inStr = null; continue; }
        if (c === '"' || c === "'") inStr = c;
        else if ("[{".includes(c)) d++;
        else if ("]}".includes(c)) d--;
      }
      return d;
    };
    while ((openCount(line) > 0 || ((line.match(/"""/g) || []).length % 2 === 1) || ((line.match(/'''/g) || []).length % 2 === 1)) && i < lines.length) {
      line += "\n" + lines[i];
      i++;
    }
    if (line.startsWith("[[")) {
      if (!line.endsWith("]]")) fail("array-of-tables header must end with ]]", ln);
      const path = parseKeyPath(line.slice(2, -2), ln);
      const parent = ensurePath(root, path.slice(0, -1), ln);
      const key = path[path.length - 1];
      if (parent[key] === undefined) parent[key] = [];
      if (!Array.isArray(parent[key])) fail(`“${key}” is not an array of tables`, ln);
      const entry = {};
      parent[key].push(entry);
      current = entry;
    } else if (line.startsWith("[")) {
      if (!line.endsWith("]")) fail("table header must end with ]", ln);
      current = ensurePath(root, parseKeyPath(line.slice(1, -1), ln), ln);
    } else {
      const eq = findTopLevelEq(line);
      if (eq < 0) fail(`expected key = value, got “${line.slice(0, 40)}”`, ln);
      const path = parseKeyPath(line.slice(0, eq), ln);
      const target = ensurePath(current, path.slice(0, -1), ln);
      const key = path[path.length - 1];
      if (target[key] !== undefined) fail(`duplicate key “${key}”`, ln);
      target[key] = parseValue(line.slice(eq + 1), ln);
    }
  }
  return root;
}

function TomlToJson() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const sample = `title = "HamzixTech Studio"\nversion = "1.0.0"\ndebug = false\n\n[owner]\nname = "Hamza"\ncity = "Taunsa"\n\n[database]\nports = [8000, 8001, 8002]\nsettings = { retries = 3, timeout = 30.5 }\n\n[[products]]\nname = "Website Package"\nprice = 49999\n\n[[products]]\nname = "SEO Audit"\nprice = 14999\n`;
  const run = () => {
    setError(""); setOutput("");
    try {
      if (!input.trim()) throw new Error("Paste some TOML first — the input is empty.");
      setOutput(JSON.stringify(parseToml(input), null, 2));
    } catch (e) { setError(e.message); }
  };
  return (
    <div className="widget">
      <CodeArea id="ttj-in" label="TOML input" value={input} onChange={setInput}
        placeholder={'title = "My App"\n\n[server]\nport = 8080'} />
      <div className="btn-row">
        <button type="button" className="btn" onClick={run}>Convert to JSON</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(sample); setError(""); setOutput(""); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setError(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      <OutputBlock text={output} filename="converted.json" copyLabel="Copy JSON" />
      <Note>Lightweight built-in parser: tables, array tables, dotted keys, inline tables, multiline strings and datetimes (kept as ISO strings) are supported. inf/nan become strings since JSON cannot represent them.</Note>
    </div>
  );
}

/* ───────────────────────── developer: JSONPath + explorer ───────────────────────── */

function jsonPathQuery(root, expr) {
  expr = expr.trim();
  if (!expr.startsWith("$")) throw new Error("JSONPath must start with $ (the root), e.g. $.store.book[0].title");
  const steps = [];
  let i = 1;
  while (i < expr.length) {
    if (expr.startsWith("..", i)) {
      i += 2;
      if (expr[i] === "*") { steps.push({ type: "recursiveWildcard" }); i++; }
      else if (expr[i] === "[") { steps.push({ type: "recursive" }); /* bracket parsed next */ }
      else {
        const m = /^[A-Za-z_$][\w$]*/.exec(expr.slice(i));
        if (!m) throw new Error(`Expected a name after .. at position ${i + 1}.`);
        steps.push({ type: "recursiveChild", name: m[0] });
        i += m[0].length;
      }
    } else if (expr[i] === ".") {
      i++;
      if (expr[i] === "*") { steps.push({ type: "wildcard" }); i++; }
      else {
        const m = /^[A-Za-z_$][\w$]*/.exec(expr.slice(i));
        if (!m) throw new Error(`Expected a property name after . at position ${i + 1}.`);
        steps.push({ type: "child", name: m[0] });
        i += m[0].length;
      }
    } else if (expr[i] === "[") {
      const close = expr.indexOf("]", i);
      if (close < 0) throw new Error("Unclosed [ in expression.");
      const inner = expr.slice(i + 1, close).trim();
      i = close + 1;
      if (inner === "*") steps.push({ type: "wildcard" });
      else if (/^-?\d+$/.test(inner)) steps.push({ type: "index", index: parseInt(inner, 10) });
      else if (/^(-?\d*)?:(-?\d*)?(:(-?\d*))?$/.test(inner) && inner.includes(":")) {
        const [a, b, c] = inner.split(":");
        steps.push({ type: "slice", start: a === "" ? null : parseInt(a, 10), end: b === "" || b === undefined ? null : parseInt(b, 10), step: c ? parseInt(c, 10) : 1 });
      } else if (/^'(.*)'$/.test(inner) || /^"(.*)"$/.test(inner)) {
        steps.push({ type: "child", name: inner.slice(1, -1) });
      } else if (inner.startsWith("?(") && inner.endsWith(")")) {
        const cond = inner.slice(2, -1).trim();
        const m = /^@((?:\.[A-Za-z_$][\w$]*|\['[^']*'\])*)\s*(==|!=|<=|>=|<|>)?\s*(.*)$/.exec(cond);
        if (!m) throw new Error(`Unsupported filter “[${inner}]”. Use the form [?(@.price < 10)].`);
        let literal = null, hasLiteral = false;
        if (m[2]) {
          const raw = m[3].trim();
          hasLiteral = true;
          if (/^'.*'$/.test(raw) || /^".*"$/.test(raw)) literal = raw.slice(1, -1);
          else if (/^-?\d+(\.\d+)?$/.test(raw)) literal = parseFloat(raw);
          else if (raw === "true") literal = true;
          else if (raw === "false") literal = false;
          else if (raw === "null") literal = null;
          else throw new Error(`Unsupported filter value “${raw}”. Use a quoted string, number, boolean or null.`);
        }
        const pathParts = [];
        const pathRe = /\.([A-Za-z_$][\w$]*)|\['([^']*)'\]/g;
        let pm;
        while ((pm = pathRe.exec(m[1] || "")) !== null) pathParts.push(pm[1] ?? pm[2]);
        steps.push({ type: "filter", path: pathParts, op: m[2] || null, literal, hasLiteral });
      } else {
        throw new Error(`Unsupported bracket segment “[${inner}]”. Supported: [0], [-1], [*], ['key'], [start:end], [?(@.field < value)].`);
      }
    } else {
      throw new Error(`Unexpected character “${expr[i]}” at position ${i + 1}.`);
    }
  }

  const pathStr = (parts) => "$" + parts.map((p) =>
    typeof p === "number" ? `[${p}]` : /^[A-Za-z_$][\w$]*$/.test(p) ? `.${p}` : `['${p}']`).join("");
  let current = [{ value: root, path: [] }];
  const childrenOf = (node) => {
    if (Array.isArray(node.value)) return node.value.map((v, idx) => ({ value: v, path: [...node.path, idx] }));
    if (node.value && typeof node.value === "object")
      return Object.entries(node.value).map(([k, v]) => ({ value: v, path: [...node.path, k] }));
    return [];
  };
  const descendants = (node, includeSelf) => {
    const out = includeSelf ? [node] : [];
    childrenOf(node).forEach((c) => out.push(...descendants(c, true)));
    return out;
  };

  steps.forEach((step) => {
    const next = [];
    current.forEach((node) => {
      if (step.type === "child") {
        if (node.value && typeof node.value === "object" && !Array.isArray(node.value) && step.name in node.value)
          next.push({ value: node.value[step.name], path: [...node.path, step.name] });
      } else if (step.type === "index") {
        if (Array.isArray(node.value)) {
          const idx = step.index < 0 ? node.value.length + step.index : step.index;
          if (idx >= 0 && idx < node.value.length) next.push({ value: node.value[idx], path: [...node.path, idx] });
        }
      } else if (step.type === "wildcard") {
        next.push(...childrenOf(node));
      } else if (step.type === "recursiveChild") {
        descendants(node, true).forEach((d) => {
          if (d.value && typeof d.value === "object" && !Array.isArray(d.value) && step.name in d.value)
            next.push({ value: d.value[step.name], path: [...d.path, step.name] });
        });
      } else if (step.type === "recursiveWildcard" || step.type === "recursive") {
        next.push(...descendants(node, step.type === "recursive"));
      } else if (step.type === "slice") {
        if (Array.isArray(node.value)) {
          const len = node.value.length;
          let start = step.start === null ? 0 : step.start < 0 ? len + step.start : step.start;
          let end = step.end === null ? len : step.end < 0 ? len + step.end : step.end;
          start = clamp(start, 0, len); end = clamp(end, 0, len);
          const stride = step.step === 0 ? 1 : step.step;
          if (stride > 0) for (let k = start; k < end; k += stride) next.push({ value: node.value[k], path: [...node.path, k] });
          else for (let k = Math.min(start, len - 1); k > end; k += stride) next.push({ value: node.value[k], path: [...node.path, k] });
        }
      } else if (step.type === "filter") {
        childrenOf(node).forEach((child) => {
          let v = child.value;
          for (const p of step.path) {
            if (v && typeof v === "object" && p in v) v = v[p];
            else { v = undefined; break; }
          }
          if (v === undefined) return;
          if (!step.op) { next.push(child); return; }
          const L = step.literal;
          const ok =
            step.op === "==" ? v === L : step.op === "!=" ? v !== L
            : step.op === "<" ? v < L : step.op === "<=" ? v <= L
            : step.op === ">" ? v > L : v >= L;
          if (ok) next.push(child);
        });
      }
    });
    current = next;
  });
  return current.map((n) => ({ path: pathStr(n.path), value: n.value }));
}

function JsonPathTester() {
  const [json, setJson] = useState("");
  const [expr, setExpr] = useState("$.store.book[*].title");
  const [matches, setMatches] = useState(null);
  const [error, setError] = useState("");
  const sample = JSON.stringify({
    store: {
      book: [
        { category: "reference", author: "Nigel Rees", title: "Sayings of the Century", price: 8.95 },
        { category: "fiction", author: "Evelyn Waugh", title: "Sword of Honour", price: 12.99 },
        { category: "fiction", author: "Herman Melville", title: "Moby Dick", price: 8.99 },
      ],
      bicycle: { color: "red", price: 399 },
    },
  }, null, 2);
  const run = () => {
    setError(""); setMatches(null);
    try {
      const data = parseJsonInput(json);
      if (!expr.trim()) throw new Error("Type a JSONPath expression, e.g. $.store.book[*].title");
      setMatches(jsonPathQuery(data, expr));
    } catch (e) { setError(e.message); }
  };
  const examples = ["$.store.book[*].title", "$..author", "$.store.book[?(@.price < 10)]", "$.store.book[0:2].title", "$..price"];
  return (
    <div className="widget">
      <CodeArea id="jpt-json" label="JSON document" value={json} onChange={setJson} placeholder={'{ "store": { … } }'} />
      <TextField id="jpt-expr" label="JSONPath expression" value={expr} onChange={setExpr} placeholder="$.store.book[*].title" />
      <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }}>
        {examples.map((ex) => (
          <button key={ex} type="button" className="chip" onClick={() => setExpr(ex)}>{ex}</button>
        ))}
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={run}>Run query</button>
        <button type="button" className="btn secondary" onClick={() => { setJson(sample); setError(""); setMatches(null); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setJson(""); setMatches(null); setError(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      {matches && (
        <div>
          <div className={matches.length ? "success-box" : "note-box"} role="status">
            {matches.length ? `${matches.length} match${matches.length === 1 ? "" : "es"} found.` : "No matches — the expression is valid but selects nothing in this document."}
          </div>
          {matches.length > 0 && (
            <>
              <div className="table-wrap" style={{ marginTop: 10 }}>
                <table className="data-table">
                  <thead><tr><th>Path</th><th>Value</th></tr></thead>
                  <tbody>
                    {matches.slice(0, 200).map((m, i) => (
                      <tr key={i}><td><code>{m.path}</code></td>
                        <td><code>{typeof m.value === "object" ? JSON.stringify(m.value) : String(m.value)}</code></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {matches.length > 200 && <p className="hint">Showing first 200 of {matches.length} matches.</p>}
              <div className="btn-row" style={{ marginTop: 10 }}>
                <CopyButton text={JSON.stringify(matches.map((m) => m.value), null, 2)} label="Copy values as JSON" />
              </div>
            </>
          )}
        </div>
      )}
      <Note>Supported: .child, ['key'], [index], [-1], [*], ..recursive, [start:end] slices and filters like [?(@.price &lt; 10)]. Script expressions and unions are not supported.</Note>
    </div>
  );
}

function jsonStats(value) {
  const stats = { keys: 0, objects: 0, arrays: 0, strings: 0, numbers: 0, booleans: 0, nulls: 0, maxDepth: 0, maxArray: 0 };
  const walk = (v, depth) => {
    stats.maxDepth = Math.max(stats.maxDepth, depth);
    if (v === null) stats.nulls++;
    else if (Array.isArray(v)) { stats.arrays++; stats.maxArray = Math.max(stats.maxArray, v.length); v.forEach((x) => walk(x, depth + 1)); }
    else if (typeof v === "object") { stats.objects++; stats.keys += Object.keys(v).length; Object.values(v).forEach((x) => walk(x, depth + 1)); }
    else if (typeof v === "string") stats.strings++;
    else if (typeof v === "number") stats.numbers++;
    else if (typeof v === "boolean") stats.booleans++;
  };
  walk(value, 1);
  return stats;
}
function JsonTreeNode({ label, value, path, depth, expandSignal, search }) {
  const isBranch = value !== null && typeof value === "object";
  const [open, setOpen] = useState(depth < 2);
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (expandSignal) setOpen(expandSignal === "all"); }, [expandSignal]);
  const type = value === null ? "null" : Array.isArray(value) ? `array[${value.length}]` : typeof value;
  const matchesSearch = search && (String(label).toLowerCase().includes(search)
    || (!isBranch && String(value).toLowerCase().includes(search)));
  const childEntries = isBranch
    ? (Array.isArray(value) ? value.map((v, i) => [i, v]) : Object.entries(value))
    : [];
  const subtreeMatches = useMemo(() => {
    if (!search) return true;
    const check = (v, k) => String(k).toLowerCase().includes(search)
      || (v === null || typeof v !== "object" ? String(v).toLowerCase().includes(search)
        : (Array.isArray(v) ? v.map((x, i) => [i, x]) : Object.entries(v)).some(([ck, cv]) => check(cv, ck)));
    return check(value, label);
  }, [search, value, label]);
  if (search && !subtreeMatches) return null;
  const showChildren = isBranch && (open || !!search);
  const copyPath = async (e) => {
    e.stopPropagation();
    try { await navigator.clipboard.writeText(path); } catch { /* ignore */ }
    setCopied(true); setTimeout(() => setCopied(false), 1200);
  };
  return (
    <div style={{ marginLeft: depth ? 18 : 0 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "baseline", padding: "3px 0", flexWrap: "wrap" }}>
        {isBranch ? (
          <button type="button" aria-label={open ? "Collapse" : "Expand"} onClick={() => setOpen(!open)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", font: "inherit", padding: 2, minWidth: 24 }}>
            {showChildren ? "▾" : "▸"}
          </button>
        ) : <span style={{ minWidth: 24 }} />}
        <button type="button" onClick={copyPath} title={`Copy path ${path}`}
          style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", font: "inherit", padding: 0, fontWeight: 700, textAlign: "left" }}>
          {String(label)}{copied ? " ✓" : ""}
        </button>
        <span className="hint">({type})</span>
        {!isBranch && (
          <code style={matchesSearch ? { outline: "2px solid currentColor", borderRadius: 4, padding: "0 4px" } : undefined}>
            {typeof value === "string" ? JSON.stringify(value.length > 80 ? value.slice(0, 80) + "…" : value) : String(value)}
          </code>
        )}
        {isBranch && !showChildren && <span className="hint">{Array.isArray(value) ? `[ ${value.length} items ]` : `{ ${Object.keys(value).length} keys }`}</span>}
      </div>
      {showChildren && childEntries.slice(0, 500).map(([k, v]) => (
        <JsonTreeNode key={String(k)} label={k} value={v} depth={depth + 1}
          path={typeof k === "number" ? `${path}[${k}]` : /^[A-Za-z_$][\w$]*$/.test(k) ? `${path}.${k}` : `${path}['${k}']`}
          expandSignal={expandSignal} search={search} />
      ))}
      {showChildren && childEntries.length > 500 && <div className="hint" style={{ marginLeft: 42 }}>…and {childEntries.length - 500} more entries (use search to narrow down)</div>}
    </div>
  );
}

function JsonStructureExplorer() {
  const [input, setInput] = useState("");
  const [data, setData] = useState(undefined);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [expandSignal, setExpandSignal] = useState("");
  const [search, setSearch] = useState("");
  const sample = JSON.stringify({ user: { id: 7, name: "Ayesha", roles: ["admin", "editor"], address: { city: "Multan", zip: "60000" }, active: true, nickname: null }, orders: [{ id: "A1", total: 2500 }, { id: "A2", total: 900 }] }, null, 2);
  const run = () => {
    setError(""); setData(undefined); setStats(null);
    try {
      const value = parseJsonInput(input);
      setData(value);
      setStats(jsonStats(value));
      setExpandSignal("");
    } catch (e) { setError(e.message); }
  };
  return (
    <div className="widget">
      <CodeArea id="jse-in" label="JSON document" value={input} onChange={setInput} placeholder={'{ "user": { … } }'} />
      <div className="btn-row">
        <button type="button" className="btn" onClick={run}>🌳 Explore</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(sample); setError(""); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setData(undefined); setStats(null); setError(""); setSearch(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      {stats && (
        <ResultGrid rows={[
          { value: stats.maxDepth, label: "Max depth" },
          { value: stats.keys, label: "Total keys" },
          { value: stats.objects, label: "Objects" },
          { value: stats.arrays, label: "Arrays" },
          { value: stats.strings, label: "Strings" },
          { value: stats.numbers, label: "Numbers" },
          { value: stats.booleans, label: "Booleans" },
          { value: stats.nulls, label: "Nulls" },
        ]} />
      )}
      {data !== undefined && (
        <div>
          <div className="row">
            <TextField id="jse-search" label="Search keys / values" value={search} onChange={(v) => setSearch(v.toLowerCase())} placeholder="e.g. city" />
            <div className="btn-row" style={{ alignSelf: "flex-end" }}>
              <button type="button" className="btn secondary small" onClick={() => setExpandSignal("all")}>Expand all</button>
              <button type="button" className="btn secondary small" onClick={() => setExpandSignal("none")}>Collapse all</button>
            </div>
          </div>
          <p className="hint">Click any key to copy its JSONPath.</p>
          <div className="output-box" style={{ maxHeight: 520, overflow: "auto" }}>
            <JsonTreeNode label="$ (root)" value={data} path="$" depth={0} expandSignal={expandSignal} search={search.trim()} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── developer: regex library ───────────────────────── */

const REGEX_LIBRARY = [
  { cat: "Contact & identity", name: "Email address", pattern: "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$", flags: "i", desc: "Practical email check: local part, @, domain and a TLD of 2+ letters. Not the full RFC — always confirm by sending mail.", test: "hamza@hamzixtech.com" },
  { cat: "Contact & identity", name: "Pakistani mobile number", pattern: "^(\\+92|0)?3[0-9]{2}[- ]?[0-9]{7}$", flags: "", desc: "Pakistani mobile in +92 or 0 format, e.g. 0300-1234567 or +923001234567. Group 1 captures the prefix.", test: "0300-1234567" },
  { cat: "Contact & identity", name: "CNIC (Pakistan)", pattern: "^[0-9]{5}-[0-9]{7}-[0-9]$", flags: "", desc: "CNIC in dashed format 35202-1234567-1. Checks shape only, not whether the number was issued.", test: "35202-1234567-1" },
  { cat: "Contact & identity", name: "IBAN (generic)", pattern: "^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$", flags: "", desc: "IBAN without spaces: 2-letter country, 2 check digits, then BBAN. Strip spaces and verify the mod-97 checksum separately.", test: "PK36SCBL0000001123456702" },
  { cat: "Contact & identity", name: "International phone (E.164)", pattern: "^\\+[1-9][0-9]{7,14}$", flags: "", desc: "E.164 format: + then country code and number, 8–15 digits total, no spaces.", test: "+923001234567" },
  { cat: "Web", name: "URL (http/https)", pattern: "^https?:\\/\\/(www\\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b([-a-zA-Z0-9()@:%_+.~#?&\\/=]*)$", flags: "i", desc: "Common URL matcher for http/https links with optional path, query and fragment.", test: "https://hamzixtech-studio.vercel.app/tools" },
  { cat: "Web", name: "Domain name", pattern: "^(?!-)[A-Za-z0-9-]{1,63}(?<!-)\\.[A-Za-z]{2,}$", flags: "", desc: "Single-level domain like example.com. Uses lookahead/lookbehind (not supported by RE2 engines).", test: "hamzixtech.com" },
  { cat: "Web", name: "IPv4 address", pattern: "^((25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$", flags: "", desc: "Strict IPv4 with each octet 0–255.", test: "192.168.1.1" },
  { cat: "Web", name: "Hex colour", pattern: "^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$", flags: "", desc: "CSS hex colour: #RGB, #RRGGBB or #RRGGBBAA.", test: "#4f46e5" },
  { cat: "Web", name: "URL slug", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$", flags: "", desc: "Lowercase hyphenated slug for URLs and permalinks.", test: "my-first-blog-post" },
  { cat: "Web", name: "Hashtag", pattern: "#[A-Za-z0-9_]+", flags: "g", desc: "Finds hashtags inside text. Use with the global flag to extract all.", test: "Loving #HamzixTech and #webdev today" },
  { cat: "Web", name: "YouTube video ID", pattern: "(?:youtube\\.com\\/(?:watch\\?v=|shorts\\/|embed\\/)|youtu\\.be\\/)([A-Za-z0-9_-]{11})", flags: "", desc: "Extracts the 11-character video ID (group 1) from watch, Shorts, embed and youtu.be links.", test: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
  { cat: "Numbers & money", name: "Integer (signed)", pattern: "^-?[0-9]+$", flags: "", desc: "Whole number, optionally negative. No decimals, no commas.", test: "-42000" },
  { cat: "Numbers & money", name: "Decimal number", pattern: "^-?[0-9]+(\\.[0-9]+)?$", flags: "", desc: "Integer or decimal like 3.14. For money, prefer parsing and range checks over regex.", test: "199.99" },
  { cat: "Numbers & money", name: "Price with commas", pattern: "^[0-9]{1,3}(,[0-9]{3})*(\\.[0-9]{2})?$", flags: "", desc: "Grouped thousands format like 1,250,000 or 49,999.00 (Western grouping).", test: "1,250,000" },
  { cat: "Numbers & money", name: "Percentage", pattern: "^[0-9]+(\\.[0-9]+)?%$", flags: "", desc: "Number followed by %, e.g. 12.5%.", test: "12.5%" },
  { cat: "Dates & time", name: "Date YYYY-MM-DD", pattern: "^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$", flags: "", desc: "ISO date shape with sane month/day ranges. Does not catch Feb 30 — parse the date to verify.", test: "2026-12-16" },
  { cat: "Dates & time", name: "Date DD/MM/YYYY", pattern: "^(0[1-9]|[12][0-9]|3[01])\\/(0[1-9]|1[0-2])\\/[0-9]{4}$", flags: "", desc: "Day-first date common in Pakistan/UK forms.", test: "16/12/2026" },
  { cat: "Dates & time", name: "Time HH:MM (24h)", pattern: "^([01][0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$", flags: "", desc: "24-hour time with optional seconds.", test: "23:45" },
  { cat: "Text", name: "Strong password", pattern: "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$", flags: "", desc: "8+ chars with lower, upper, digit and symbol (lookaheads — not RE2-safe). Length matters more than symbols; consider a passphrase policy.", test: "Str0ng!Pass" },
  { cat: "Text", name: "Username", pattern: "^[A-Za-z0-9_]{3,20}$", flags: "", desc: "3–20 letters, digits or underscores.", test: "hamza_dev" },
  { cat: "Text", name: "Only letters and spaces", pattern: "^[A-Za-z ]+$", flags: "", desc: "English letters and spaces only — careful: rejects Urdu/Arabic names. Use Unicode classes for names.", test: "Ayesha Khan" },
  { cat: "Text", name: "UUID", pattern: "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", flags: "i", desc: "Canonical UUID shape (any version).", test: "550e8400-e29b-41d4-a716-446655440000" },
  { cat: "Text", name: "Credit card (shape)", pattern: "^[0-9]{4}[ -]?[0-9]{4}[ -]?[0-9]{4}[ -]?[0-9]{4}$", flags: "", desc: "16 digits in groups of 4. Shape only — real validation needs the Luhn checksum and a payment provider. Never store raw card numbers.", test: "4242 4242 4242 4242" },
  { cat: "Text", name: "Whitespace trim check", pattern: "^\\s+|\\s+$", flags: "g", desc: "Finds leading/trailing whitespace to strip with replace.", test: "  hello world  " },
  { cat: "Text", name: "HTML tag", pattern: "<\\/?[A-Za-z][^>]*>", flags: "g", desc: "Rough tag finder for simple cleanup. Do not parse real HTML with regex — use a DOM parser.", test: "<p>Hello <b>world</b></p>" },
];

function RegexLibrary() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(REGEX_LIBRARY[0]);
  const [testText, setTestText] = useState(REGEX_LIBRARY[0].test);
  const cats = [...new Set(REGEX_LIBRARY.map((r) => r.cat))];
  const filtered = REGEX_LIBRARY.filter((r) =>
    (r.name + " " + r.cat + " " + r.desc).toLowerCase().includes(query.toLowerCase()));
  const result = useMemo(() => {
    try {
      const flags = selected.flags.includes("g") ? selected.flags : selected.flags + "g";
      const re = new RegExp(selected.pattern, flags);
      const matches = [];
      let m;
      while ((m = re.exec(testText)) !== null && matches.length < 50) {
        matches.push({ text: m[0], index: m.index, groups: m.slice(1) });
        if (m[0] === "") re.lastIndex++;
      }
      return { matches, error: "" };
    } catch (e) { return { matches: [], error: e.message }; }
  }, [selected, testText]);
  const choose = (r) => { setSelected(r); setTestText(r.test); };
  return (
    <div className="widget">
      <TextField id="rxl-search" label="Search patterns" value={query} onChange={setQuery} placeholder="e.g. email, phone, date…" />
      <div>
        {cats.map((cat) => {
          const items = filtered.filter((r) => r.cat === cat);
          if (!items.length) return null;
          return (
            <div key={cat} style={{ marginBottom: 8 }}>
              <div className="hint" style={{ fontWeight: 700 }}>{cat}</div>
              <div className="chips" style={{ justifyContent: "flex-start", margin: "6px 0" }}>
                {items.map((r) => (
                  <button key={r.name} type="button" className={`chip${selected.name === r.name ? " active" : ""}`}
                    onClick={() => choose(r)}>{r.name}</button>
                ))}
              </div>
            </div>
          );
        })}
        {!filtered.length && <p className="hint">No patterns match “{query}”.</p>}
      </div>
      <div className="output-box mono" aria-live="polite">/{selected.pattern}/{selected.flags}</div>
      <p className="hint">{selected.desc}</p>
      <TextField id="rxl-test" label="Test text" value={testText} onChange={setTestText} placeholder="Type text to test the pattern" />
      <Err>{result.error}</Err>
      {!result.error && (
        <div className={result.matches.length ? "success-box" : "note-box"} role="status">
          {result.matches.length
            ? `✅ ${result.matches.length} match${result.matches.length === 1 ? "" : "es"}: ${result.matches.map((m) => `“${m.text}” @${m.index}${m.groups.filter(Boolean).length ? ` (groups: ${m.groups.filter(Boolean).join(", ")})` : ""}`).join(" · ")}`
            : "No match in the test text."}
        </div>
      )}
      <div className="btn-row">
        <CopyButton text={selected.pattern} label="Copy pattern" />
        <CopyButton text={`/${selected.pattern}/${selected.flags}`} label="Copy /pattern/flags" />
      </div>
    </div>
  );
}

/* ───────────────────────── developer: URL tools ───────────────────────── */

function UrlParser() {
  const [input, setInput] = useState("");
  const [parsed, setParsed] = useState(null);
  const [error, setError] = useState("");
  const sample = "https://shop.example.com:8080/products/shoes?color=red&size=42&utm_source=facebook#reviews";
  const run = () => {
    setError(""); setParsed(null);
    const raw = input.trim();
    if (!raw) { setError("Paste a URL first — the input is empty."); return; }
    try {
      const u = new URL(raw);
      setParsed({
        url: u,
        params: [...u.searchParams.entries()],
        segments: u.pathname.split("/").filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } }),
        decoded: (() => { try { return decodeURIComponent(u.href); } catch { return u.href; } })(),
      });
    } catch {
      setError("That is not a valid absolute URL. Include the scheme, e.g. https://example.com/path?x=1");
    }
  };
  const rows = parsed ? [
    ["Protocol", parsed.url.protocol], ["Username", parsed.url.username || "—"],
    ["Password", parsed.url.password ? "•••••• (present)" : "—"],
    ["Hostname", parsed.url.hostname], ["Port", parsed.url.port || "(default)"],
    ["Path", parsed.url.pathname], ["Query string", parsed.url.search || "—"],
    ["Fragment", parsed.url.hash || "—"], ["Origin", parsed.url.origin],
  ] : [];
  return (
    <div className="widget">
      <TextField id="ulp-in" label="URL to parse" value={input} onChange={setInput} placeholder="https://example.com/path?a=1&b=2#section" />
      <div className="btn-row">
        <button type="button" className="btn" onClick={run}>🔗 Parse URL</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(sample); setError(""); setParsed(null); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setParsed(null); setError(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      {parsed && (
        <div>
          <div className="table-wrap">
            <table className="data-table">
              <tbody>{rows.map(([k, v]) => <tr key={k}><th style={{ width: "32%" }}>{k}</th><td><code>{v}</code></td></tr>)}</tbody>
            </table>
          </div>
          {parsed.segments.length > 0 && <p className="hint">Path segments: {parsed.segments.map((s, i) => `${i + 1}. ${s}`).join("  ·  ")}</p>}
          {parsed.params.length > 0 ? (
            <div className="table-wrap" style={{ marginTop: 10 }}>
              <table className="data-table">
                <thead><tr><th>Query parameter</th><th>Value (decoded)</th></tr></thead>
                <tbody>{parsed.params.map(([k, v], i) => <tr key={i}><td><code>{k}</code></td><td>{v}</td></tr>)}</tbody>
              </table>
            </div>
          ) : <p className="hint">No query parameters.</p>}
          <div className="output-box mono" style={{ marginTop: 10 }}>{parsed.decoded}</div>
          <div className="btn-row" style={{ marginTop: 10 }}>
            <CopyButton text={parsed.decoded} label="Copy decoded URL" />
            <CopyButton text={parsed.url.hostname} label="Copy hostname" />
          </div>
        </div>
      )}
    </div>
  );
}

function UrlQueryEditor() {
  const [base, setBase] = useState("https://example.com/search");
  const [params, setParams] = useState([{ k: "q", v: "web design" }, { k: "utm_source", v: "facebook" }]);
  const [fragment, setFragment] = useState("");
  const [error, setError] = useState("");
  const [pasteUrl, setPasteUrl] = useState("");

  const loadFromUrl = () => {
    setError("");
    try {
      const u = new URL(pasteUrl.trim());
      setBase(u.origin + u.pathname);
      setParams([...u.searchParams.entries()].map(([k, v]) => ({ k, v })));
      setFragment(u.hash.replace(/^#/, ""));
    } catch { setError("That is not a valid absolute URL. Include the scheme, e.g. https://example.com/?a=1"); }
  };
  const output = useMemo(() => {
    const qs = new URLSearchParams();
    params.forEach(({ k, v }) => { if (k.trim()) qs.append(k.trim(), v); });
    const q = qs.toString();
    return `${base.trim()}${q ? `?${q}` : ""}${fragment.trim() ? `#${fragment.trim()}` : ""}`;
  }, [base, params, fragment]);
  const update = (i, field, value) => setParams(params.map((p, j) => (j === i ? { ...p, [field]: value } : p)));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= params.length) return;
    const next = params.slice();
    [next[i], next[j]] = [next[j], next[i]];
    setParams(next);
  };
  return (
    <div className="widget">
      <div className="row">
        <TextField id="uqe-paste" label="Paste a URL to edit" value={pasteUrl} onChange={setPasteUrl} placeholder="https://example.com/?a=1&utm_source=x" />
        <button type="button" className="btn secondary" onClick={loadFromUrl}>Load URL</button>
      </div>
      <Err>{error}</Err>
      <div className="row">
        <TextField id="uqe-base" label="Base URL (no query)" value={base} onChange={setBase} placeholder="https://example.com/search" />
        <TextField id="uqe-frag" label="Fragment (#…)" value={fragment} onChange={setFragment} placeholder="section" />
      </div>
      <div>
        <span className="field-label">Query parameters</span>
        {params.map((p, i) => (
          <div className="row" key={i} style={{ marginBottom: 8, alignItems: "flex-end" }}>
            <TextField id={`uqe-k-${i}`} label={`Key ${i + 1}`} value={p.k} onChange={(v) => update(i, "k", v)} placeholder="key" />
            <TextField id={`uqe-v-${i}`} label={`Value ${i + 1}`} value={p.v} onChange={(v) => update(i, "v", v)} placeholder="value" />
            <div className="btn-row">
              <button type="button" className="btn secondary small" aria-label="Move up" onClick={() => move(i, -1)}>↑</button>
              <button type="button" className="btn secondary small" aria-label="Move down" onClick={() => move(i, 1)}>↓</button>
              <button type="button" className="btn secondary small" aria-label="Remove parameter"
                onClick={() => setParams(params.filter((_, j) => j !== i))}>✕</button>
            </div>
          </div>
        ))}
        {!params.length && <p className="hint">No parameters — add one below.</p>}
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => setParams([...params, { k: "", v: "" }])}>＋ Add parameter</button>
        <button type="button" className="btn secondary small"
          onClick={() => setParams(params.filter((p) => !p.k.toLowerCase().startsWith("utm_")))}>🧹 Remove utm_* tracking</button>
        <button type="button" className="btn secondary small" onClick={() => { setParams([]); setFragment(""); }}>Clear parameters</button>
      </div>
      <div>
        <span className="field-label">Rebuilt URL</span>
        <div className="output-box mono" aria-live="polite">{output}</div>
        <div className="btn-row" style={{ marginTop: 10 }}>
          <CopyButton text={output} label="Copy URL" />
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── developer: reference tables ───────────────────────── */

const HTTP_CODES = [
  [100, "Continue", "Server received the request headers; client should send the body.", "Used with Expect: 100-continue for large uploads."],
  [101, "Switching Protocols", "Server agrees to switch protocols, e.g. to WebSocket.", "Normal start of a WebSocket handshake."],
  [102, "Processing", "Server is still working on the request (WebDAV).", "Rarely seen outside WebDAV."],
  [103, "Early Hints", "Preliminary headers (e.g. preload links) before the final response.", "Performance optimisation; final status follows."],
  [200, "OK", "Request succeeded.", "Default success for GET/PUT/PATCH responses with a body."],
  [201, "Created", "A new resource was created.", "Return after POST creates something; include a Location header."],
  [202, "Accepted", "Request accepted for later processing.", "For queued/async jobs; poll a status URL for the result."],
  [203, "Non-Authoritative Information", "Response modified by a proxy from the origin's 200.", "Rare; proxies may add this."],
  [204, "No Content", "Success with intentionally empty body.", "Ideal for DELETE and updates returning nothing."],
  [205, "Reset Content", "Success; client should reset the form/view.", "Rarely used in modern APIs."],
  [206, "Partial Content", "Server returned part of the resource (Range request).", "Video streaming and resumable downloads."],
  [207, "Multi-Status", "Multiple status codes for sub-requests (WebDAV).", "Batch operations reporting per-item results."],
  [208, "Already Reported", "Members already listed earlier (WebDAV).", "WebDAV only."],
  [226, "IM Used", "Response is a delta encoding of the resource.", "Very rare."],
  [300, "Multiple Choices", "Several representations available; client chooses.", "Rarely used; prefer a concrete redirect."],
  [301, "Moved Permanently", "Resource permanently moved; update bookmarks/links.", "SEO-friendly permanent redirect; search engines transfer ranking."],
  [302, "Found", "Temporary redirect to another URL.", "Historically ambiguous with POST; prefer 303/307 for clarity."],
  [303, "See Other", "Fetch the result with GET at another URL.", "Classic post/redirect/get after a form submission."],
  [304, "Not Modified", "Cached copy is still valid (ETag/If-Modified-Since).", "Saves bandwidth; no body is sent."],
  [305, "Use Proxy", "Deprecated: resource must be fetched via a proxy.", "Do not use; security risk, removed from spec."],
  [307, "Temporary Redirect", "Temporary redirect; method and body must be resent unchanged.", "Use when a POST must stay a POST."],
  [308, "Permanent Redirect", "Permanent redirect; method and body must be resent unchanged.", "Like 301 but preserves the request method."],
  [400, "Bad Request", "Server cannot parse the request (malformed syntax).", "Invalid JSON, bad headers. For validation failures consider 422."],
  [401, "Unauthorized", "Authentication required or credentials invalid.", "Client should log in / send a valid token, then retry."],
  [402, "Payment Required", "Reserved for payment; some APIs use it for billing limits.", "Non-standard usage varies by provider."],
  [403, "Forbidden", "Server understood the request but refuses it.", "Authenticated but not allowed; retrying with same credentials won't help."],
  [404, "Not Found", "Resource does not exist (or is hidden).", "Also used to hide existence of private resources."],
  [405, "Method Not Allowed", "HTTP method not supported for this resource.", "Include an Allow header listing valid methods."],
  [406, "Not Acceptable", "No representation matches the Accept headers.", "Content negotiation failure."],
  [407, "Proxy Authentication Required", "Client must authenticate with the proxy first.", "Corporate proxy environments."],
  [408, "Request Timeout", "Server timed out waiting for the request.", "Client may retry; often a slow upload."],
  [409, "Conflict", "Request conflicts with current resource state.", "Duplicate creation, version conflicts, edit collisions."],
  [410, "Gone", "Resource permanently deleted.", "Stronger than 404; tells search engines to drop the URL."],
  [411, "Length Required", "Content-Length header is required.", "Some upload endpoints demand it."],
  [412, "Precondition Failed", "If-Match / If-Unmodified-Since condition failed.", "Optimistic concurrency control."],
  [413, "Content Too Large", "Request body exceeds server limits.", "File upload too big; state the limit in the response."],
  [414, "URI Too Long", "URL exceeds server length limits.", "Move data into the request body instead."],
  [415, "Unsupported Media Type", "Body format not supported (wrong Content-Type).", "e.g. sending XML to a JSON-only endpoint."],
  [416, "Range Not Satisfiable", "Requested byte range is outside the resource.", "Broken resumable download/stream."],
  [417, "Expectation Failed", "Expect header cannot be met.", "Rare."],
  [418, "I'm a teapot", "April Fools' joke code (RFC 2324); non-standard.", "Fun in demos; some APIs use it for bot rejection."],
  [421, "Misdirected Request", "Request sent to a server that cannot answer for that host.", "HTTP/2 connection reuse edge case."],
  [422, "Unprocessable Content", "Well-formed request failing semantic validation.", "The right code for form/API validation errors with details."],
  [423, "Locked", "Resource is locked (WebDAV).", "WebDAV; occasionally used for locked accounts."],
  [424, "Failed Dependency", "A previous request in the chain failed (WebDAV).", "WebDAV batch operations."],
  [425, "Too Early", "Server unwilling to process a replayable early request.", "TLS 1.3 0-RTT protection."],
  [426, "Upgrade Required", "Client must upgrade protocol (e.g. to TLS).", "Forcing HTTPS upgrades."],
  [428, "Precondition Required", "Server requires conditional request headers.", "Preventing lost-update problems."],
  [429, "Too Many Requests", "Rate limit exceeded.", "Include Retry-After so clients back off politely."],
  [431, "Request Header Fields Too Large", "Headers (often cookies) exceed limits.", "Bloated cookies are the usual cause."],
  [451, "Unavailable For Legal Reasons", "Blocked for legal demands (censorship, DMCA).", "Named after Fahrenheit 451."],
  [499, "Client Closed Request", "Non-standard (nginx): client disconnected early.", "Appears in nginx logs, not sent to clients."],
  [500, "Internal Server Error", "Generic server failure.", "Bug or crash; log details server-side, show a safe message."],
  [501, "Not Implemented", "Server does not support the requested functionality.", "Unknown method or feature."],
  [502, "Bad Gateway", "Upstream server returned an invalid response.", "Proxy/load balancer cannot reach a healthy backend."],
  [503, "Service Unavailable", "Server temporarily unable to handle requests.", "Maintenance or overload; add Retry-After."],
  [504, "Gateway Timeout", "Upstream server did not respond in time.", "Backend too slow; check timeouts and health."],
  [505, "HTTP Version Not Supported", "Server refuses the HTTP version used.", "Very rare."],
  [507, "Insufficient Storage", "Server cannot store the representation (WebDAV).", "Disk quota exceeded."],
  [508, "Loop Detected", "Infinite loop detected (WebDAV).", "WebDAV bindings."],
  [511, "Network Authentication Required", "Client must authenticate to the network (captive portal).", "Hotel/airport Wi-Fi login pages."],
  [599, "Network Connect Timeout", "Non-standard: proxy connection timed out.", "Used by some CDNs/proxies in logs."],
];

function HttpStatusReference() {
  const [query, setQuery] = useState("");
  const [cls, setCls] = useState("all");
  const [selected, setSelected] = useState(null);
  const filtered = HTTP_CODES.filter(([code, name, meaning]) =>
    (cls === "all" || String(code)[0] === cls)
    && (`${code} ${name} ${meaning}`).toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="widget">
      <TextField id="http-search" label="Search by code or keyword" value={query} onChange={setQuery} placeholder="e.g. 404, redirect, rate limit…" />
      <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }}>
        {[["all", "All"], ["1", "1xx Info"], ["2", "2xx Success"], ["3", "3xx Redirect"], ["4", "4xx Client"], ["5", "5xx Server"]].map(([v, l]) => (
          <button key={v} type="button" className={`chip${cls === v ? " active" : ""}`} onClick={() => setCls(v)}>{l}</button>
        ))}
      </div>
      {selected && (
        <div className="note-box" aria-live="polite">
          <strong>{selected[0]} {selected[1]}</strong> — {selected[2]}<br />
          <span className="hint">Usage: {selected[3]}</span>
          <div className="btn-row" style={{ marginTop: 8 }}>
            <CopyButton text={`${selected[0]} ${selected[1]}`} label="Copy code + name" />
          </div>
        </div>
      )}
      <div className="table-wrap" style={{ maxHeight: 480, overflow: "auto" }}>
        <table className="data-table">
          <thead><tr><th>Code</th><th>Name</th><th>Meaning</th></tr></thead>
          <tbody>
            {filtered.map(([code, name, meaning, usage]) => (
              <tr key={code} onClick={() => setSelected([code, name, meaning, usage])} style={{ cursor: "pointer" }}>
                <td><strong>{code}</strong></td><td>{name}</td><td>{meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length && <p className="hint">No status codes match “{query}”.</p>}
      <p className="hint">Click a row for usage guidance. {filtered.length} of {HTTP_CODES.length} codes shown.</p>
    </div>
  );
}

const MIME_TYPES = [
  ["html", "text/html", "Web"], ["htm", "text/html", "Web"], ["css", "text/css", "Web"],
  ["js", "text/javascript", "Web"], ["mjs", "text/javascript", "Web"], ["json", "application/json", "Data"],
  ["xml", "application/xml", "Data"], ["csv", "text/csv", "Data"], ["txt", "text/plain", "Text"],
  ["md", "text/markdown", "Text"], ["pdf", "application/pdf", "Document"],
  ["doc", "application/msword", "Document"], ["docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "Document"],
  ["xls", "application/vnd.ms-excel", "Document"], ["xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Document"],
  ["ppt", "application/vnd.ms-powerpoint", "Document"], ["pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation", "Document"],
  ["odt", "application/vnd.oasis.opendocument.text", "Document"], ["rtf", "application/rtf", "Document"],
  ["png", "image/png", "Image"], ["jpg", "image/jpeg", "Image"], ["jpeg", "image/jpeg", "Image"],
  ["gif", "image/gif", "Image"], ["webp", "image/webp", "Image"], ["avif", "image/avif", "Image"],
  ["svg", "image/svg+xml", "Image"], ["ico", "image/x-icon", "Image"], ["bmp", "image/bmp", "Image"],
  ["tiff", "image/tiff", "Image"], ["heic", "image/heic", "Image"],
  ["mp3", "audio/mpeg", "Audio"], ["wav", "audio/wav", "Audio"], ["ogg", "audio/ogg", "Audio"],
  ["m4a", "audio/mp4", "Audio"], ["flac", "audio/flac", "Audio"], ["aac", "audio/aac", "Audio"],
  ["mp4", "video/mp4", "Video"], ["webm", "video/webm", "Video"], ["mov", "video/quicktime", "Video"],
  ["avi", "video/x-msvideo", "Video"], ["mkv", "video/x-matroska", "Video"], ["m4v", "video/x-m4v", "Video"],
  ["zip", "application/zip", "Archive"], ["rar", "application/vnd.rar", "Archive"],
  ["7z", "application/x-7z-compressed", "Archive"], ["tar", "application/x-tar", "Archive"],
  ["gz", "application/gzip", "Archive"], ["bz2", "application/x-bzip2", "Archive"],
  ["woff", "font/woff", "Font"], ["woff2", "font/woff2", "Font"], ["ttf", "font/ttf", "Font"],
  ["otf", "font/otf", "Font"], ["eot", "application/vnd.ms-fontobject", "Font"],
  ["wasm", "application/wasm", "Web"], ["php", "application/x-httpd-php", "Code"],
  ["py", "text/x-python", "Code"], ["java", "text/x-java-source", "Code"],
  ["c", "text/x-c", "Code"], ["cpp", "text/x-c++src", "Code"], ["ts", "video/mp2t (also TypeScript source)", "Code"],
  ["sh", "application/x-sh", "Code"], ["sql", "application/sql", "Data"],
  ["yaml", "application/yaml", "Data"], ["yml", "application/yaml", "Data"], ["toml", "application/toml", "Data"],
  ["apk", "application/vnd.android.package-archive", "App"], ["exe", "application/vnd.microsoft.portable-executable", "App"],
  ["dmg", "application/x-apple-diskimage", "App"], ["iso", "application/x-iso9660-image", "App"],
  ["epub", "application/epub+zip", "Document"], ["ics", "text/calendar", "Data"],
  ["vcf", "text/vcard", "Data"], ["eml", "message/rfc822", "Mail"],
  ["bin", "application/octet-stream", "Binary"], ["dat", "application/octet-stream", "Binary"],
];

function MimeLookup() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase().replace(/^\./, "");
  const filtered = MIME_TYPES.filter(([ext, mime, cat]) =>
    !q || ext.includes(q) || mime.toLowerCase().includes(q) || cat.toLowerCase().includes(q));
  return (
    <div className="widget">
      <TextField id="mime-search" label="Search extension or MIME type" value={query} onChange={setQuery}
        placeholder="e.g. webp, image/, pdf, font…" />
      <div className="table-wrap" style={{ maxHeight: 480, overflow: "auto" }}>
        <table className="data-table">
          <thead><tr><th>Extension</th><th>MIME type (Content-Type)</th><th>Category</th><th></th></tr></thead>
          <tbody>
            {filtered.map(([ext, mime, cat]) => (
              <tr key={ext}>
                <td><code>.{ext}</code></td><td><code>{mime}</code></td><td>{cat}</td>
                <td><CopyButton text={mime.split(" ")[0]} label="Copy" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length && <p className="hint">No entries match “{query}”. For unknown types, servers fall back to application/octet-stream.</p>}
      <Note>Extensions can be spoofed — for upload security, verify file contents (magic bytes) on the server, not just the extension or reported MIME type.</Note>
    </div>
  );
}

/* ───────────────────────── developer: unicode + escape ───────────────────────── */

const UNICODE_CATEGORIES = [
  ["Lu", "Uppercase letter"], ["Ll", "Lowercase letter"], ["Lt", "Titlecase letter"],
  ["Lm", "Modifier letter"], ["Lo", "Other letter"], ["Mn", "Nonspacing mark"],
  ["Mc", "Spacing mark"], ["Me", "Enclosing mark"], ["Nd", "Decimal number"],
  ["Nl", "Letter number"], ["No", "Other number"], ["Pc", "Connector punctuation"],
  ["Pd", "Dash punctuation"], ["Ps", "Open punctuation"], ["Pe", "Close punctuation"],
  ["Pi", "Initial quote"], ["Pf", "Final quote"], ["Po", "Other punctuation"],
  ["Sm", "Math symbol"], ["Sc", "Currency symbol"], ["Sk", "Modifier symbol"], ["So", "Other symbol"],
  ["Zs", "Space separator"], ["Zl", "Line separator"], ["Zp", "Paragraph separator"],
  ["Cc", "Control"], ["Cf", "Format (invisible)"], ["Cs", "Surrogate"], ["Co", "Private use"],
];
const UNICODE_SCRIPTS = ["Latin", "Arabic", "Devanagari", "Han", "Hiragana", "Katakana", "Hangul", "Cyrillic", "Greek", "Hebrew", "Thai", "Bengali", "Tamil", "Telugu", "Gujarati", "Gurmukhi", "Kannada", "Malayalam", "Armenian", "Georgian", "Ethiopic", "Mongolian", "Tibetan", "Sinhala", "Myanmar", "Khmer", "Lao", "Common", "Inherited"];
function unicodeInfo(ch) {
  let category = "Unassigned / other";
  for (const [code, label] of UNICODE_CATEGORIES) {
    try { if (new RegExp(`\\p{gc=${code}}`, "u").test(ch)) { category = `${label} (${code})`; break; } } catch { /* unsupported */ }
  }
  let script = "—";
  for (const s of UNICODE_SCRIPTS) {
    try { if (new RegExp(`\\p{sc=${s}}`, "u").test(ch)) { script = s; break; } } catch { /* unsupported */ }
  }
  return { category, script };
}

function UnicodeInspector() {
  const [input, setInput] = useState("");
  const sample = "سلام 👋🏽 café é — Urdu/English mix";
  const chars = useMemo(() => [...input], [input]);
  const graphemes = useMemo(() => {
    if (!input) return 0;
    try { return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(input)].length; }
    catch { return chars.length; }
  }, [input, chars.length]);
  const utf8Total = useMemo(() => new TextEncoder().encode(input).length, [input]);
  const rows = chars.slice(0, 300).map((ch) => {
    const cp = ch.codePointAt(0);
    const utf8 = [...new TextEncoder().encode(ch)].map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
    const utf16 = [];
    for (let i = 0; i < ch.length; i++) utf16.push(ch.charCodeAt(i).toString(16).toUpperCase().padStart(4, "0"));
    const { category, script } = unicodeInfo(ch);
    const display = /\p{Cc}|\p{Cf}|\p{Zs}/u.test(ch) ? "␣" : ch;
    return { ch: display, cp: `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`, dec: cp, utf8, utf16: utf16.join(" "), category, script };
  });
  return (
    <div className="widget">
      <CodeArea id="uni-in" label="Text to inspect" value={input} onChange={setInput}
        placeholder="Paste text, emoji, Urdu/Arabic, or invisible characters…" rows={3} />
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setInput(sample)}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => setInput("")}>Clear</button>
        {input && <CopyButton text={rows.map((r) => r.cp).join(" ")} label="Copy code points" />}
      </div>
      {input && (
        <>
          <ResultGrid rows={[
            { value: graphemes, label: "Graphemes (visible)" },
            { value: chars.length, label: "Code points" },
            { value: input.length, label: "UTF-16 units" },
            { value: utf8Total, label: "UTF-8 bytes" },
          ]} />
          <div className="table-wrap" style={{ maxHeight: 460, overflow: "auto" }}>
            <table className="data-table">
              <thead><tr><th>Char</th><th>Code point</th><th>Decimal</th><th>UTF-8</th><th>UTF-16</th><th>Category</th><th>Script</th></tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}><td style={{ fontSize: "1.15rem" }}>{r.ch}</td><td><code>{r.cp}</code></td><td>{r.dec}</td>
                    <td><code>{r.utf8}</code></td><td><code>{r.utf16}</code></td><td>{r.category}</td><td>{r.script}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          {chars.length > 300 && <p className="hint">Showing first 300 of {chars.length} code points.</p>}
        </>
      )}
      <Note>␣ marks spaces, controls and invisible format characters (like zero-width joiners inside emoji). Category and script come from your browser's Unicode data.</Note>
    </div>
  );
}

const HTML_ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "©": "&copy;", "®": "&reg;", "™": "&trade;", "€": "&euro;", "£": "&pound;", "¥": "&yen;", "—": "&mdash;", "–": "&ndash;", "…": "&hellip;", "«": "&laquo;", "»": "&raquo;", "×": "&times;", "÷": "&divide;", "≤": "&le;", "≥": "&ge;", "≠": "&ne;", "→": "&rarr;", "←": "&larr;", "✓": "&check;", "★": "&starf;", "♥": "&hearts;" };
function escapeString(text, format) {
  switch (format) {
    case "json": return JSON.stringify(text).slice(1, -1);
    case "js": return text.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, '\\"')
      .replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
    case "html": return [...text].map((c) => HTML_ENTITIES[c] || (c.codePointAt(0) > 127 ? `&#${c.codePointAt(0)};` : c)).join("");
    case "url": return encodeURIComponent(text);
    case "unicode": return [...text].map((c) => {
      const cp = c.codePointAt(0);
      if (cp < 128 && !["\\", '"'].includes(c)) return c;
      if (cp <= 0xffff) return `\\u${cp.toString(16).toUpperCase().padStart(4, "0")}`;
      const hi = 0xd800 + ((cp - 0x10000) >> 10), lo = 0xdc00 + ((cp - 0x10000) & 0x3ff);
      return `\\u${hi.toString(16).toUpperCase()}\\u${lo.toString(16).toUpperCase()}`;
    }).join("");
    case "sql": return text.replace(/'/g, "''").replace(/\\/g, "\\\\");
    case "csv": return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    default: return text;
  }
}
function unescapeString(text, format) {
  switch (format) {
    case "json": case "js": case "unicode": {
      const trimmed = text.trim();
      const wrapped = trimmed.startsWith('"') && trimmed.endsWith('"') ? trimmed : `"${trimmed}"`;
      try { return JSON.parse(wrapped); }
      catch (e) { throw new Error(`Invalid escape sequence: ${e.message}. Check for a trailing backslash or incomplete \\uXXXX.`); }
    }
    case "html": {
      const ta = document.createElement("textarea");
      ta.innerHTML = text;
      return ta.value;
    }
    case "url": {
      try { return decodeURIComponent(text.replace(/\+/g, " ")); }
      catch { throw new Error("Invalid percent-encoding — a % is not followed by two hex digits."); }
    }
    case "sql": return text.replace(/''/g, "'").replace(/\\\\/g, "\\");
    case "csv": {
      const t = text.trim();
      if (t.startsWith('"') && t.endsWith('"') && t.length >= 2) return t.slice(1, -1).replace(/""/g, '"');
      return text;
    }
    default: return text;
  }
}

function StringEscape() {
  const [input, setInput] = useState("");
  const [format, setFormat] = useState("json");
  const [direction, setDirection] = useState("escape");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const run = () => {
    setError(""); setOutput("");
    if (!input) { setError("Type or paste some text first — the input is empty."); return; }
    try { setOutput(direction === "escape" ? escapeString(input, format) : unescapeString(input, format)); }
    catch (e) { setError(e.message); }
  };
  return (
    <div className="widget">
      <CodeArea id="esc-in" label="Input text" value={input} onChange={setInput}
        placeholder={'He said "سلام" — 100% & more…'} rows={4} />
      <div className="row">
        <SelectField id="esc-format" label="Format" value={format} onChange={setFormat} choices={[
          ["json", "JSON string"], ["js", "JavaScript string"], ["html", "HTML entities"],
          ["url", "URL percent-encoding"], ["unicode", "Unicode \\uXXXX"], ["sql", "SQL single-quoted"], ["csv", "CSV field"],
        ]} />
        <SelectField id="esc-dir" label="Direction" value={direction} onChange={setDirection}
          choices={[["escape", "Escape →"], ["unescape", "← Unescape"]]} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={run}>{direction === "escape" ? "Escape" : "Unescape"}</button>
        <button type="button" className="btn secondary" onClick={() => { setInput('He said "سلام 👋" — 100% & more…\nSecond line'); setError(""); setOutput(""); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setError(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      <OutputBlock text={output} copyLabel="Copy result" />
      <Note>SQL escaping is shown for completeness only — always use parameterised queries in real code, never string-built SQL.</Note>
    </div>
  );
}

/* ───────────────────────── developer: CSS specificity ───────────────────────── */

function specificityOf(selector) {
  const parts = [];
  let a = 0, b = 0, c = 0;
  const s = selector.trim();
  let i = 0;
  const readName = () => {
    let name = "";
    while (i < s.length && /[A-Za-z0-9_-]/.test(s[i])) name += s[i++];
    if (s[i] === "\\") { i += 2; }
    return name;
  };
  const readParens = () => {
    // assumes s[i] === '('
    let depth = 0, start = i;
    while (i < s.length) {
      if (s[i] === "(") depth++;
      else if (s[i] === ")") { depth--; if (depth === 0) { i++; break; } }
      i++;
    }
    return s.slice(start + 1, i - 1);
  };
  const PSEUDO_ELEMENTS = ["before", "after", "first-line", "first-letter", "selection", "placeholder", "marker", "backdrop", "file-selector-button"];
  while (i < s.length) {
    const ch = s[i];
    if (ch === "#") { i++; const n = readName(); a++; parts.push([`#${n}`, "ID → a"]); }
    else if (ch === ".") { i++; const n = readName(); b++; parts.push([`.${n}`, "class → b"]); }
    else if (ch === "[") {
      const end = s.indexOf("]", i);
      const attr = end < 0 ? s.slice(i) : s.slice(i, end + 1);
      i = end < 0 ? s.length : end + 1;
      b++; parts.push([attr, "attribute → b"]);
    } else if (ch === ":") {
      if (s[i + 1] === ":") {
        i += 2; const n = readName();
        if (s[i] === "(") readParens();
        c++; parts.push([`::${n}`, "pseudo-element → c"]);
      } else {
        i++; const n = readName().toLowerCase();
        if (s[i] === "(") {
          const inner = readParens();
          if (n === "where") parts.push([`:where(${inner})`, "zero specificity"]);
          else if (["is", "not", "has", "matches"].includes(n)) {
            const subs = splitTopLevel(inner, [","]).map((x) => specificityOf(x.trim()));
            const max = subs.reduce((m, x) => (compareSpec(x.score, m) > 0 ? x.score : m), [0, 0, 0]);
            a += max[0]; b += max[1]; c += max[2];
            parts.push([`:${n}(…)`, `most specific argument (${max.join(",")})`]);
          } else if (n.startsWith("nth-")) {
            b++; parts.push([`:${n}(…)`, "pseudo-class → b"]);
            const ofMatch = /\bof\s+(.+)$/.exec(inner);
            if (ofMatch) {
              const sub = specificityOf(ofMatch[1].trim());
              a += sub.score[0]; b += sub.score[1]; c += sub.score[2];
              parts.push([`of ${ofMatch[1].trim()}`, `selector argument (${sub.score.join(",")})`]);
            }
          } else { b++; parts.push([`:${n}(…)`, "pseudo-class → b"]); }
        } else if (PSEUDO_ELEMENTS.includes(n)) { c++; parts.push([`:${n}`, "pseudo-element (legacy) → c"]); }
        else { b++; parts.push([`:${n}`, "pseudo-class → b"]); }
      }
    } else if (ch === "*") { i++; parts.push(["*", "universal → 0"]); }
    else if (/[A-Za-z]/.test(ch)) {
      const n = readName();
      // namespace prefix like svg|a — element part after | counts
      if (s[i] === "|") { i++; const el = readName(); if (el) { c++; parts.push([`${n}|${el}`, "element → c"]); } }
      else { c++; parts.push([n, "element → c"]); }
    } else i++; // combinators, whitespace
  }
  return { score: [a, b, c], parts };
}
function compareSpec(x, y) {
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

function CssSpecificity() {
  const [selA, setSelA] = useState("#nav .item:hover");
  const [selB, setSelB] = useState("header nav ul li a.active");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const run = () => {
    setError(""); setResult(null);
    if (!selA.trim()) { setError("Type at least one selector."); return; }
    const listA = splitTopLevel(selA, [","]).map((x) => x.trim()).filter(Boolean)
      .map((x) => ({ selector: x, ...specificityOf(x) }));
    const listB = selB.trim() ? splitTopLevel(selB, [","]).map((x) => x.trim()).filter(Boolean)
      .map((x) => ({ selector: x, ...specificityOf(x) })) : [];
    setResult({ listA, listB });
  };
  const renderList = (list, title) => list.length > 0 && (
    <div>
      <span className="field-label">{title}</span>
      {list.map((r, i) => (
        <div key={i} style={{ marginBottom: 10 }}>
          <div className="output-box mono">{r.selector}  →  ({r.score.join(", ")})</div>
          <p className="hint">{r.parts.map(([p, why]) => `${p} = ${why}`).join(" · ") || "No contributing parts."}</p>
        </div>
      ))}
    </div>
  );
  let verdict = "";
  if (result && result.listA.length && result.listB.length) {
    const cmp = compareSpec(result.listA[0].score, result.listB[0].score);
    verdict = cmp > 0 ? `🏆 Selector A wins (${result.listA[0].score.join(",")}) vs (${result.listB[0].score.join(",")}).`
      : cmp < 0 ? `🏆 Selector B wins (${result.listB[0].score.join(",")}) vs (${result.listA[0].score.join(",")}).`
      : "🤝 Equal specificity — the rule that appears later in the stylesheet wins.";
  }
  return (
    <div className="widget">
      <TextField id="spec-a" label="Selector A" value={selA} onChange={setSelA} placeholder="#nav .item:hover" />
      <TextField id="spec-b" label="Selector B (optional, to compare)" value={selB} onChange={setSelB} placeholder="header nav a.active" />
      <div className="btn-row">
        <button type="button" className="btn" onClick={run}>⚖️ Calculate specificity</button>
        <button type="button" className="btn secondary" onClick={() => { setSelA(":where(#hero) .title"); setSelB(".card .title"); setResult(null); setError(""); }}>Try :where() example</button>
        <button type="button" className="btn secondary" onClick={() => { setSelA(""); setSelB(""); setResult(null); setError(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      {verdict && <div className="success-box" role="status">{verdict}</div>}
      {result && renderList(result.listA, "Selector A breakdown")}
      {result && renderList(result.listB, "Selector B breakdown")}
      <Note>Score is (IDs, classes/attributes/pseudo-classes, elements/pseudo-elements). :where() counts as zero; :is()/:not()/:has() take their most specific argument. Inline styles and !important sit outside this system.</Note>
    </div>
  );
}

/* ───────────────────────── CSS generators ───────────────────────── */

const previewStage = {
  display: "grid", placeItems: "center", minHeight: 190, borderRadius: 14,
  border: "1px solid var(--border)", overflow: "hidden", padding: 20,
  background: "linear-gradient(135deg, var(--accent-soft), var(--surface-2))",
};
const previewBox = {
  width: 110, height: 110, borderRadius: 18, display: "grid", placeItems: "center",
  background: "linear-gradient(135deg, #6366f1, #a855f7)", color: "#fff",
  fontWeight: 800, fontSize: "1.05rem", textAlign: "center", padding: 8,
};

const ANIMATION_PRESETS = {
  fadeIn: { label: "Fade in", frames: "from { opacity: 0; }\n  to { opacity: 1; }" },
  slideUp: { label: "Slide up", frames: "from { opacity: 0; transform: translateY(40px); }\n  to { opacity: 1; transform: translateY(0); }" },
  slideLeft: { label: "Slide from left", frames: "from { opacity: 0; transform: translateX(-60px); }\n  to { opacity: 1; transform: translateX(0); }" },
  zoomIn: { label: "Zoom in", frames: "from { opacity: 0; transform: scale(0.6); }\n  to { opacity: 1; transform: scale(1); }" },
  bounce: { label: "Bounce", frames: "0%, 100% { transform: translateY(0); }\n  30% { transform: translateY(-36px); }\n  55% { transform: translateY(0); }\n  70% { transform: translateY(-16px); }\n  85% { transform: translateY(0); }" },
  pulse: { label: "Pulse", frames: "0%, 100% { transform: scale(1); }\n  50% { transform: scale(1.12); }" },
  shake: { label: "Shake", frames: "0%, 100% { transform: translateX(0); }\n  20% { transform: translateX(-10px); }\n  40% { transform: translateX(10px); }\n  60% { transform: translateX(-7px); }\n  80% { transform: translateX(7px); }" },
  spin: { label: "Spin", frames: "from { transform: rotate(0deg); }\n  to { transform: rotate(360deg); }" },
  flip: { label: "Flip in", frames: "from { opacity: 0; transform: perspective(600px) rotateY(80deg); }\n  to { opacity: 1; transform: perspective(600px) rotateY(0deg); }" },
};

function CssAnimationGenerator() {
  const [preset, setPreset] = useState("bounce");
  const [duration, setDuration] = useState(1);
  const [delay, setDelay] = useState(0);
  const [easing, setEasing] = useState("ease");
  const [iteration, setIteration] = useState("1");
  const [direction, setDirection] = useState("normal");
  const [fill, setFill] = useState("both");
  const [replay, setReplay] = useState(0);
  const name = `anim-${preset.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
  const css = `@keyframes ${name} {\n  ${ANIMATION_PRESETS[preset].frames}\n}\n\n.${name} {\n  animation: ${name} ${duration}s ${easing} ${delay}s ${iteration} ${direction} ${fill};\n}`;
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="cag-preset" label="Animation preset" value={preset} onChange={setPreset}
          choices={Object.entries(ANIMATION_PRESETS).map(([v, p]) => [v, p.label])} />
        <SelectField id="cag-easing" label="Easing" value={easing} onChange={setEasing}
          choices={[["ease", "ease"], ["linear", "linear"], ["ease-in", "ease-in"], ["ease-out", "ease-out"], ["ease-in-out", "ease-in-out"], ["cubic-bezier(.34,1.56,.64,1)", "spring (overshoot)"]]} />
      </div>
      <div className="row">
        <SliderField id="cag-dur" label="Duration" value={duration} onChange={setDuration} min={0.1} max={5} step={0.1} unit="s" />
        <SliderField id="cag-delay" label="Delay" value={delay} onChange={setDelay} min={0} max={3} step={0.1} unit="s" />
      </div>
      <div className="row">
        <SelectField id="cag-iter" label="Repetitions" value={iteration} onChange={setIteration}
          choices={[["1", "Once"], ["2", "2 times"], ["3", "3 times"], ["infinite", "Infinite"]]} />
        <SelectField id="cag-dir" label="Direction" value={direction} onChange={setDirection}
          choices={[["normal", "Normal"], ["reverse", "Reverse"], ["alternate", "Alternate"]]} />
        <SelectField id="cag-fill" label="Fill mode" value={fill} onChange={setFill}
          choices={[["both", "both (keep end state)"], ["forwards", "forwards"], ["backwards", "backwards"], ["none", "none"]]} />
      </div>
      <div style={previewStage}>
        <style>{`@keyframes ${name}-preview { ${ANIMATION_PRESETS[preset].frames} }`}</style>
        <div key={replay} style={{ ...previewBox, animation: `${name}-preview ${duration}s ${easing} ${delay}s ${iteration} ${direction} ${fill}` }}>
          {ANIMATION_PRESETS[preset].label}
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setReplay(replay + 1)}>▶ Replay preview</button>
        <button type="button" className="btn secondary" onClick={() => { setDuration(1); setDelay(0); setEasing("ease"); setIteration("1"); setDirection("normal"); setFill("both"); }}>Reset</button>
      </div>
      <OutputBlock text={css} filename="animation.css" copyLabel="Copy CSS" />
      <Note>Tip: wrap decorative animations in @media (prefers-reduced-motion: no-preference) for accessibility.</Note>
    </div>
  );
}

function CssTransformGenerator() {
  const [tx, setTx] = useState(0); const [ty, setTy] = useState(0);
  const [rot, setRot] = useState(15); const [scale, setScale] = useState(1);
  const [skewX, setSkewX] = useState(0); const [skewY, setSkewY] = useState(0);
  const [rotX, setRotX] = useState(0); const [rotY, setRotY] = useState(0);
  const [persp, setPersp] = useState(600);
  const [origin, setOrigin] = useState("center");
  const parts = [];
  if (rotX || rotY) parts.push(`perspective(${persp}px)`);
  if (tx || ty) parts.push(`translate(${tx}px, ${ty}px)`);
  if (rot) parts.push(`rotate(${rot}deg)`);
  if (rotX) parts.push(`rotateX(${rotX}deg)`);
  if (rotY) parts.push(`rotateY(${rotY}deg)`);
  if (scale !== 1) parts.push(`scale(${scale})`);
  if (skewX) parts.push(`skewX(${skewX}deg)`);
  if (skewY) parts.push(`skewY(${skewY}deg)`);
  const transform = parts.length ? parts.join(" ") : "none";
  const css = `.element {\n  transform: ${transform};\n  transform-origin: ${origin};\n}`;
  const reset = () => { setTx(0); setTy(0); setRot(0); setScale(1); setSkewX(0); setSkewY(0); setRotX(0); setRotY(0); setOrigin("center"); };
  return (
    <div className="widget">
      <div className="row">
        <SliderField id="ctg-tx" label="Translate X" value={tx} onChange={setTx} min={-120} max={120} unit="px" />
        <SliderField id="ctg-ty" label="Translate Y" value={ty} onChange={setTy} min={-120} max={120} unit="px" />
        <SliderField id="ctg-rot" label="Rotate" value={rot} onChange={setRot} min={-180} max={180} unit="°" />
      </div>
      <div className="row">
        <SliderField id="ctg-scale" label="Scale" value={scale} onChange={setScale} min={0.2} max={2.5} step={0.05} unit="×" />
        <SliderField id="ctg-skx" label="Skew X" value={skewX} onChange={setSkewX} min={-60} max={60} unit="°" />
        <SliderField id="ctg-sky" label="Skew Y" value={skewY} onChange={setSkewY} min={-60} max={60} unit="°" />
      </div>
      <div className="row">
        <SliderField id="ctg-rx" label="Rotate X (3D)" value={rotX} onChange={setRotX} min={-90} max={90} unit="°" />
        <SliderField id="ctg-ry" label="Rotate Y (3D)" value={rotY} onChange={setRotY} min={-90} max={90} unit="°" />
        <SliderField id="ctg-persp" label="Perspective" value={persp} onChange={setPersp} min={200} max={1500} step={50} unit="px" />
      </div>
      <div className="row">
        <SelectField id="ctg-origin" label="Transform origin" value={origin} onChange={setOrigin}
          choices={[["center", "Center"], ["top left", "Top left"], ["top right", "Top right"], ["bottom left", "Bottom left"], ["bottom right", "Bottom right"], ["top center", "Top center"], ["bottom center", "Bottom center"]]} />
      </div>
      <div style={previewStage}>
        <div style={{ ...previewBox, transform, transformOrigin: origin }}>Transform</div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={reset}>Reset to none</button>
      </div>
      <OutputBlock text={css} filename="transform.css" copyLabel="Copy CSS" />
    </div>
  );
}

const FILTER_PRESETS = {
  none: { label: "None", v: {} },
  vintage: { label: "Vintage", v: { sepia: 45, contrast: 90, brightness: 105, saturate: 80 } },
  mono: { label: "Black & white", v: { grayscale: 100, contrast: 110 } },
  vivid: { label: "Vivid", v: { saturate: 160, contrast: 115, brightness: 102 } },
  faded: { label: "Faded", v: { contrast: 75, brightness: 112, saturate: 65 } },
  cool: { label: "Cool tint", v: { hue: 15, saturate: 90, brightness: 103 } },
};
const FILTER_DEFAULTS = { blur: 0, brightness: 100, contrast: 100, grayscale: 0, sepia: 0, hue: 0, saturate: 100, invert: 0, opacity: 100 };

function CssFilterGenerator() {
  const [f, setF] = useState({ ...FILTER_DEFAULTS, saturate: 140, contrast: 110 });
  const [imgUrl, setImgUrl] = useState("");
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const parts = [];
  if (f.blur) parts.push(`blur(${f.blur}px)`);
  if (f.brightness !== 100) parts.push(`brightness(${f.brightness}%)`);
  if (f.contrast !== 100) parts.push(`contrast(${f.contrast}%)`);
  if (f.grayscale) parts.push(`grayscale(${f.grayscale}%)`);
  if (f.sepia) parts.push(`sepia(${f.sepia}%)`);
  if (f.hue) parts.push(`hue-rotate(${f.hue}deg)`);
  if (f.saturate !== 100) parts.push(`saturate(${f.saturate}%)`);
  if (f.invert) parts.push(`invert(${f.invert}%)`);
  if (f.opacity !== 100) parts.push(`opacity(${f.opacity}%)`);
  const filter = parts.length ? parts.join(" ") : "none";
  const onFile = (files) => {
    const file = files && files[0];
    if (!file) return;
    setImgUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return URL.createObjectURL(file); });
  };
  return (
    <div className="widget">
      <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }}>
        {Object.entries(FILTER_PRESETS).map(([key, p]) => (
          <button key={key} type="button" className="chip"
            onClick={() => setF({ ...FILTER_DEFAULTS, ...p.v })}>{p.label}</button>
        ))}
      </div>
      <div className="row">
        <SliderField id="cfg-blur" label="Blur" value={f.blur} onChange={set("blur")} min={0} max={20} step={0.5} unit="px" />
        <SliderField id="cfg-bright" label="Brightness" value={f.brightness} onChange={set("brightness")} min={0} max={200} unit="%" />
        <SliderField id="cfg-contrast" label="Contrast" value={f.contrast} onChange={set("contrast")} min={0} max={200} unit="%" />
      </div>
      <div className="row">
        <SliderField id="cfg-gray" label="Grayscale" value={f.grayscale} onChange={set("grayscale")} min={0} max={100} unit="%" />
        <SliderField id="cfg-sepia" label="Sepia" value={f.sepia} onChange={set("sepia")} min={0} max={100} unit="%" />
        <SliderField id="cfg-hue" label="Hue rotate" value={f.hue} onChange={set("hue")} min={-180} max={180} unit="°" />
      </div>
      <div className="row">
        <SliderField id="cfg-sat" label="Saturate" value={f.saturate} onChange={set("saturate")} min={0} max={300} unit="%" />
        <SliderField id="cfg-invert" label="Invert" value={f.invert} onChange={set("invert")} min={0} max={100} unit="%" />
        <SliderField id="cfg-opacity" label="Opacity" value={f.opacity} onChange={set("opacity")} min={0} max={100} unit="%" />
      </div>
      <div style={{ ...previewStage, padding: 0 }}>
        {imgUrl
          ? <img src={imgUrl} alt="Your uploaded preview" style={{ maxWidth: "100%", maxHeight: 300, filter, display: "block" }} />
          : (
            <div aria-hidden="true" style={{
              width: "100%", minHeight: 210, filter,
              background: "linear-gradient(120deg,#f59e0b 0%,#ef4444 28%,#8b5cf6 55%,#06b6d4 80%,#22c55e 100%)",
              display: "grid", placeItems: "center", color: "#fff", fontWeight: 800, fontSize: "1.3rem",
              textShadow: "0 2px 10px rgba(0,0,0,.45)",
            }}>Filter preview 🌈</div>
          )}
      </div>
      <FileDrop id="cfg-file" accept="image/*" files={[]} onFiles={onFile}
        label="Preview on your own image (optional)" hint="Stays on your device — only used for preview." />
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setF({ ...FILTER_DEFAULTS })}>Reset filters</button>
        {imgUrl && <button type="button" className="btn secondary" onClick={() => { URL.revokeObjectURL(imgUrl); setImgUrl(""); }}>Remove image</button>}
      </div>
      <OutputBlock text={`.element {\n  filter: ${filter};\n}`} filename="filter.css" copyLabel="Copy CSS" />
    </div>
  );
}

const CLIP_PRESETS = {
  hexagon: [[25, 0], [75, 0], [100, 50], [75, 100], [25, 100], [0, 50]],
  triangle: [[50, 0], [100, 100], [0, 100]],
  diamond: [[50, 0], [100, 50], [50, 100], [0, 50]],
  star: [[50, 0], [61, 35], [98, 35], [68, 57], [79, 91], [50, 70], [21, 91], [32, 57], [2, 35], [39, 35]],
  arrow: [[0, 20], [60, 20], [60, 0], [100, 50], [60, 100], [60, 80], [0, 80]],
  diagonal: [[0, 0], [100, 0], [100, 75], [0, 100]],
  message: [[0, 0], [100, 0], [100, 75], [75, 75], [75, 100], [50, 75], [0, 75]],
};

function CssClipPathGenerator() {
  const [shape, setShape] = useState("polygon");
  const [points, setPoints] = useState(CLIP_PRESETS.hexagon.map((p) => [...p]));
  const [radius, setRadius] = useState(50);
  const [cx, setCx] = useState(50); const [cy, setCy] = useState(50);
  const [rx, setRx] = useState(50); const [ry, setRy] = useState(40);
  const [inset, setInset] = useState(10); const [insetRadius, setInsetRadius] = useState(24);
  const clip = shape === "polygon"
    ? `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(", ")})`
    : shape === "circle" ? `circle(${radius}% at ${cx}% ${cy}%)`
    : shape === "ellipse" ? `ellipse(${rx}% ${ry}% at ${cx}% ${cy}%)`
    : `inset(${inset}% round ${insetRadius}px)`;
  const setPoint = (i, axis, v) => setPoints(points.map((p, j) => (j === i ? (axis === 0 ? [v, p[1]] : [p[0], v]) : p)));
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="ccp-shape" label="Shape type" value={shape} onChange={setShape}
          choices={[["polygon", "Polygon"], ["circle", "Circle"], ["ellipse", "Ellipse"], ["inset", "Inset (rounded)"]]} />
      </div>
      {shape === "polygon" && (
        <div>
          <div className="chips" style={{ justifyContent: "flex-start", margin: "0 0 8px" }}>
            {Object.keys(CLIP_PRESETS).map((key) => (
              <button key={key} type="button" className="chip"
                onClick={() => setPoints(CLIP_PRESETS[key].map((p) => [...p]))}>
                {key[0].toUpperCase() + key.slice(1)}
              </button>
            ))}
          </div>
          {points.map(([x, y], i) => (
            <div className="row" key={i}>
              <SliderField id={`ccp-x-${i}`} label={`Point ${i + 1} X`} value={x} onChange={(v) => setPoint(i, 0, v)} min={0} max={100} unit="%" />
              <SliderField id={`ccp-y-${i}`} label={`Point ${i + 1} Y`} value={y} onChange={(v) => setPoint(i, 1, v)} min={0} max={100} unit="%" />
              <button type="button" className="btn secondary small" aria-label={`Remove point ${i + 1}`}
                disabled={points.length <= 3}
                onClick={() => setPoints(points.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <button type="button" className="btn secondary small"
            onClick={() => setPoints([...points, [50, 50]])}>＋ Add point</button>
        </div>
      )}
      {(shape === "circle" || shape === "ellipse") && (
        <div className="row">
          {shape === "circle"
            ? <SliderField id="ccp-r" label="Radius" value={radius} onChange={setRadius} min={5} max={75} unit="%" />
            : <>
                <SliderField id="ccp-rx" label="Radius X" value={rx} onChange={setRx} min={5} max={75} unit="%" />
                <SliderField id="ccp-ry" label="Radius Y" value={ry} onChange={setRy} min={5} max={75} unit="%" />
              </>}
          <SliderField id="ccp-cx" label="Center X" value={cx} onChange={setCx} min={0} max={100} unit="%" />
          <SliderField id="ccp-cy" label="Center Y" value={cy} onChange={setCy} min={0} max={100} unit="%" />
        </div>
      )}
      {shape === "inset" && (
        <div className="row">
          <SliderField id="ccp-inset" label="Inset" value={inset} onChange={setInset} min={0} max={45} unit="%" />
          <SliderField id="ccp-ir" label="Corner radius" value={insetRadius} onChange={setInsetRadius} min={0} max={120} unit="px" />
        </div>
      )}
      <div style={previewStage}>
        <div aria-hidden="true" style={{
          width: 240, height: 190, clipPath: clip,
          background: "linear-gradient(135deg,#06b6d4,#6366f1 55%,#ec4899)",
          display: "grid", placeItems: "center", color: "#fff", fontWeight: 800,
        }}>Clip me</div>
      </div>
      <OutputBlock text={`.element {\n  clip-path: ${clip};\n}`} filename="clip-path.css" copyLabel="Copy CSS" />
    </div>
  );
}

function CssTriangleGenerator() {
  const [dir, setDir] = useState("up");
  const [w, setW] = useState(60);
  const [h, setH] = useState(50);
  const [color, setColor] = useState("#6366f1");
  const half = Math.round(w / 2);
  const borderCss = {
    up: `border-left: ${half}px solid transparent;\n  border-right: ${half}px solid transparent;\n  border-bottom: ${h}px solid ${color};`,
    down: `border-left: ${half}px solid transparent;\n  border-right: ${half}px solid transparent;\n  border-top: ${h}px solid ${color};`,
    left: `border-top: ${half}px solid transparent;\n  border-bottom: ${half}px solid transparent;\n  border-right: ${h}px solid ${color};`,
    right: `border-top: ${half}px solid transparent;\n  border-bottom: ${half}px solid transparent;\n  border-left: ${h}px solid ${color};`,
    "top-left": `border-top: ${h}px solid ${color};\n  border-right: ${w}px solid transparent;`,
    "top-right": `border-top: ${h}px solid ${color};\n  border-left: ${w}px solid transparent;`,
    "bottom-left": `border-bottom: ${h}px solid ${color};\n  border-right: ${w}px solid transparent;`,
    "bottom-right": `border-bottom: ${h}px solid ${color};\n  border-left: ${w}px solid transparent;`,
  }[dir];
  const clipPoly = {
    up: "polygon(50% 0%, 100% 100%, 0% 100%)", down: "polygon(50% 100%, 0% 0%, 100% 0%)",
    left: "polygon(0% 50%, 100% 0%, 100% 100%)", right: "polygon(100% 50%, 0% 0%, 0% 100%)",
    "top-left": "polygon(0% 0%, 100% 0%, 0% 100%)", "top-right": "polygon(0% 0%, 100% 0%, 100% 100%)",
    "bottom-left": "polygon(0% 0%, 100% 100%, 0% 100%)", "bottom-right": "polygon(100% 0%, 100% 100%, 0% 100%)",
  }[dir];
  const css = `.triangle {\n  width: 0;\n  height: 0;\n  ${borderCss}\n}\n\n/* Modern alternative (works with gradients/images): */\n.triangle-clip {\n  width: ${w}px;\n  height: ${h}px;\n  background: ${color};\n  clip-path: ${clipPoly};\n}`;
  const previewStyle = { width: 0, height: 0 };
  if (dir === "up") Object.assign(previewStyle, { borderLeft: `${half}px solid transparent`, borderRight: `${half}px solid transparent`, borderBottom: `${h}px solid ${color}` });
  else if (dir === "down") Object.assign(previewStyle, { borderLeft: `${half}px solid transparent`, borderRight: `${half}px solid transparent`, borderTop: `${h}px solid ${color}` });
  else if (dir === "left") Object.assign(previewStyle, { borderTop: `${half}px solid transparent`, borderBottom: `${half}px solid transparent`, borderRight: `${h}px solid ${color}` });
  else if (dir === "right") Object.assign(previewStyle, { borderTop: `${half}px solid transparent`, borderBottom: `${half}px solid transparent`, borderLeft: `${h}px solid ${color}` });
  else if (dir === "top-left") Object.assign(previewStyle, { borderTop: `${h}px solid ${color}`, borderRight: `${w}px solid transparent` });
  else if (dir === "top-right") Object.assign(previewStyle, { borderTop: `${h}px solid ${color}`, borderLeft: `${w}px solid transparent` });
  else if (dir === "bottom-left") Object.assign(previewStyle, { borderBottom: `${h}px solid ${color}`, borderRight: `${w}px solid transparent` });
  else Object.assign(previewStyle, { borderBottom: `${h}px solid ${color}`, borderLeft: `${w}px solid transparent` });
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="ct-dir" label="Direction" value={dir} onChange={setDir}
          choices={[["up", "▲ Up"], ["down", "▼ Down"], ["left", "◀ Left"], ["right", "▶ Right"], ["top-left", "◤ Top-left corner"], ["top-right", "◥ Top-right corner"], ["bottom-left", "◣ Bottom-left corner"], ["bottom-right", "◢ Bottom-right corner"]]} />
        <ColorField id="ct-color" label="Colour" value={color} onChange={setColor} />
      </div>
      <div className="row">
        <SliderField id="ct-w" label="Width" value={w} onChange={setW} min={10} max={300} unit="px" />
        <SliderField id="ct-h" label="Height" value={h} onChange={setH} min={10} max={300} unit="px" />
      </div>
      <div style={previewStage}><div aria-hidden="true" style={previewStyle} /></div>
      <OutputBlock text={css} filename="triangle.css" copyLabel="Copy CSS" />
    </div>
  );
}

function loadingSnippet(style, size, color, speed) {
  const s = size, c = color, d = speed;
  switch (style) {
    case "spinner": return {
      html: `<div class="loader-spinner" role="status" aria-label="Loading"></div>`,
      css: `.loader-spinner {\n  width: ${s}px;\n  height: ${s}px;\n  border-radius: 50%;\n  border: ${Math.max(3, Math.round(s / 9))}px solid ${c}33;\n  border-top-color: ${c};\n  animation: loader-spin ${d}s linear infinite;\n}\n@keyframes loader-spin {\n  to { transform: rotate(360deg); }\n}`,
    };
    case "dual": return {
      html: `<div class="loader-dual" role="status" aria-label="Loading"></div>`,
      css: `.loader-dual {\n  width: ${s}px;\n  height: ${s}px;\n  border-radius: 50%;\n  border: ${Math.max(3, Math.round(s / 9))}px solid ${c};\n  border-color: ${c} transparent ${c} transparent;\n  animation: loader-spin ${d}s linear infinite;\n}\n@keyframes loader-spin {\n  to { transform: rotate(360deg); }\n}`,
    };
    case "dots": return {
      html: `<div class="loader-dots" role="status" aria-label="Loading"><span></span><span></span><span></span></div>`,
      css: `.loader-dots {\n  display: inline-flex;\n  gap: ${Math.round(s / 5)}px;\n}\n.loader-dots span {\n  width: ${Math.round(s / 3)}px;\n  height: ${Math.round(s / 3)}px;\n  border-radius: 50%;\n  background: ${c};\n  animation: loader-bounce ${d}s ease-in-out infinite;\n}\n.loader-dots span:nth-child(2) { animation-delay: ${d / 6}s; }\n.loader-dots span:nth-child(3) { animation-delay: ${d / 3}s; }\n@keyframes loader-bounce {\n  0%, 100% { transform: translateY(0); opacity: .5; }\n  50% { transform: translateY(-${Math.round(s / 3)}px); opacity: 1; }\n}`,
    };
    case "bars": return {
      html: `<div class="loader-bars" role="status" aria-label="Loading"><span></span><span></span><span></span><span></span><span></span></div>`,
      css: `.loader-bars {\n  display: inline-flex;\n  align-items: flex-end;\n  gap: ${Math.max(3, Math.round(s / 12))}px;\n  height: ${s}px;\n}\n.loader-bars span {\n  width: ${Math.max(4, Math.round(s / 8))}px;\n  height: 100%;\n  background: ${c};\n  border-radius: 3px;\n  transform-origin: bottom;\n  animation: loader-bars ${d}s ease-in-out infinite;\n}\n.loader-bars span:nth-child(2) { animation-delay: ${d / 10}s; }\n.loader-bars span:nth-child(3) { animation-delay: ${d / 5}s; }\n.loader-bars span:nth-child(4) { animation-delay: ${d * 0.3}s; }\n.loader-bars span:nth-child(5) { animation-delay: ${d * 0.4}s; }\n@keyframes loader-bars {\n  0%, 100% { transform: scaleY(0.3); }\n  50% { transform: scaleY(1); }\n}`,
    };
    case "pulse": return {
      html: `<div class="loader-pulse" role="status" aria-label="Loading"></div>`,
      css: `.loader-pulse {\n  width: ${s}px;\n  height: ${s}px;\n  border-radius: 50%;\n  background: ${c};\n  animation: loader-pulse ${d}s ease-out infinite;\n}\n@keyframes loader-pulse {\n  0% { transform: scale(0.55); opacity: 1; box-shadow: 0 0 0 0 ${c}66; }\n  70% { transform: scale(1); opacity: .75; box-shadow: 0 0 0 ${Math.round(s / 2)}px ${c}00; }\n  100% { transform: scale(0.55); opacity: 1; box-shadow: 0 0 0 0 ${c}00; }\n}`,
    };
    default: return { html: "", css: "" };
  }
}

function CssLoadingGenerator() {
  const [style, setStyle] = useState("spinner");
  const [size, setSize] = useState(56);
  const [color, setColor] = useState("#6366f1");
  const [speed, setSpeed] = useState(0.9);
  const { html, css } = loadingSnippet(style, size, color, speed);
  const scopedCss = css.replace(/loader-/g, "ht-loader-");
  const scopedHtml = html.replace(/loader-/g, "ht-loader-");
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="clg-style" label="Loader style" value={style} onChange={setStyle}
          choices={[["spinner", "Spinner ring"], ["dual", "Dual ring"], ["dots", "Bouncing dots"], ["bars", "Equaliser bars"], ["pulse", "Pulse ring"]]} />
        <ColorField id="clg-color" label="Colour" value={color} onChange={setColor} />
      </div>
      <div className="row">
        <SliderField id="clg-size" label="Size" value={size} onChange={setSize} min={24} max={120} unit="px" />
        <SliderField id="clg-speed" label="Cycle duration" value={speed} onChange={setSpeed} min={0.4} max={2.5} step={0.1} unit="s" />
      </div>
      <div style={previewStage}>
        <style>{scopedCss}</style>
        <div dangerouslySetInnerHTML={{ __html: scopedHtml }} />
      </div>
      <OutputBlock text={`<!-- HTML -->\n${html}\n\n/* CSS */\n${css}`} filename="loader.html" copyLabel="Copy HTML + CSS" />
      <Note>The markup includes role="status" so screen readers announce loading. Add visually-hidden “Loading…” text nearby for extra clarity.</Note>
    </div>
  );
}

function CssGlassmorphism() {
  const [blur, setBlur] = useState(14);
  const [opacity, setOpacity] = useState(22);
  const [saturate, setSaturate] = useState(160);
  const [tint, setTint] = useState("#ffffff");
  const [borderOpacity, setBorderOpacity] = useState(35);
  const [radius, setRadius] = useState(18);
  const [shadow, setShadow] = useState(24);
  const { r, g, b } = hexToRgb(tint);
  const bg = `rgba(${r}, ${g}, ${b}, ${(opacity / 100).toFixed(2)})`;
  const border = `rgba(${r}, ${g}, ${b}, ${(borderOpacity / 100).toFixed(2)})`;
  const css = `.glass {\n  background: ${bg};\n  backdrop-filter: blur(${blur}px) saturate(${saturate}%);\n  -webkit-backdrop-filter: blur(${blur}px) saturate(${saturate}%);\n  border: 1px solid ${border};\n  border-radius: ${radius}px;\n  box-shadow: 0 8px ${shadow}px rgba(0, 0, 0, 0.18);\n}`;
  return (
    <div className="widget">
      <div className="row">
        <SliderField id="glass-blur" label="Backdrop blur" value={blur} onChange={setBlur} min={0} max={40} unit="px" />
        <SliderField id="glass-opacity" label="Background opacity" value={opacity} onChange={setOpacity} min={2} max={80} unit="%" />
        <SliderField id="glass-sat" label="Saturation" value={saturate} onChange={setSaturate} min={50} max={250} unit="%" />
      </div>
      <div className="row">
        <ColorField id="glass-tint" label="Glass tint" value={tint} onChange={setTint} />
        <SliderField id="glass-border" label="Border opacity" value={borderOpacity} onChange={setBorderOpacity} min={0} max={90} unit="%" />
      </div>
      <div className="row">
        <SliderField id="glass-radius" label="Corner radius" value={radius} onChange={setRadius} min={0} max={48} unit="px" />
        <SliderField id="glass-shadow" label="Shadow blur" value={shadow} onChange={setShadow} min={0} max={60} unit="px" />
      </div>
      <div style={{
        ...previewStage, minHeight: 230,
        background: "radial-gradient(circle at 18% 25%, #f59e0b 0 90px, transparent 91px), radial-gradient(circle at 82% 70%, #ec4899 0 110px, transparent 111px), linear-gradient(135deg,#06b6d4,#6366f1 60%,#8b5cf6)",
      }}>
        <div style={{
          background: bg, backdropFilter: `blur(${blur}px) saturate(${saturate}%)`,
          WebkitBackdropFilter: `blur(${blur}px) saturate(${saturate}%)`,
          border: `1px solid ${border}`, borderRadius: radius,
          boxShadow: `0 8px ${shadow}px rgba(0,0,0,.18)`,
          padding: "22px 28px", color: "#fff", textAlign: "center", maxWidth: 320,
          textShadow: "0 1px 6px rgba(0,0,0,.35)",
        }}>
          <div style={{ fontWeight: 800, fontSize: "1.15rem" }}>Glass card</div>
          <div style={{ fontSize: "0.92rem" }}>Frosted backdrop blur over colour</div>
        </div>
      </div>
      <OutputBlock text={css} filename="glass.css" copyLabel="Copy CSS" />
      <Note>Glass needs something colourful behind it — over a flat background there is nothing to blur and the effect disappears.</Note>
    </div>
  );
}

function CssNeumorphism() {
  const [bg, setBg] = useState("#e0e5ec");
  const [shape, setShape] = useState("flat");
  const [distance, setDistance] = useState(10);
  const [blur, setBlur] = useState(20);
  const [intensity, setIntensity] = useState(14);
  const [radius, setRadius] = useState(24);
  const dark = mixHex(bg, "#000000", intensity / 100);
  const light = mixHex(bg, "#ffffff", Math.min(1, intensity / 70));
  const grad = shape === "convex" ? `linear-gradient(145deg, ${light}, ${dark})`
    : shape === "concave" ? `linear-gradient(145deg, ${dark}, ${light})` : bg;
  const shadow = shape === "pressed"
    ? `inset ${distance}px ${distance}px ${blur}px ${dark}, inset -${distance}px -${distance}px ${blur}px ${light}`
    : `${distance}px ${distance}px ${blur}px ${dark}, -${distance}px -${distance}px ${blur}px ${light}`;
  const css = `.neumorphic {\n  background: ${grad};\n  border-radius: ${radius}px;\n  box-shadow: ${shadow};\n}\n/* Page background must match: ${bg} */`;
  const textColor = contrastRatio(bg, "#111111") > contrastRatio(bg, "#ffffff") ? "#2b3440" : "#f2f5f9";
  return (
    <div className="widget">
      <div className="row">
        <ColorField id="neu-bg" label="Background colour" value={bg} onChange={setBg} />
        <SelectField id="neu-shape" label="Shape" value={shape} onChange={setShape}
          choices={[["flat", "Flat (raised)"], ["pressed", "Pressed (inset)"], ["convex", "Convex"], ["concave", "Concave"]]} />
      </div>
      <div className="row">
        <SliderField id="neu-dist" label="Shadow distance" value={distance} onChange={setDistance} min={2} max={40} unit="px" />
        <SliderField id="neu-blur" label="Shadow blur" value={blur} onChange={setBlur} min={4} max={80} unit="px" />
      </div>
      <div className="row">
        <SliderField id="neu-int" label="Intensity" value={intensity} onChange={setIntensity} min={4} max={35} unit="%" />
        <SliderField id="neu-radius" label="Corner radius" value={radius} onChange={setRadius} min={0} max={80} unit="px" />
      </div>
      <div style={{ ...previewStage, background: bg, border: "1px solid rgba(127,127,127,.35)" }}>
        <div style={{
          width: 190, height: 150, background: grad, borderRadius: radius, boxShadow: shadow,
          display: "grid", placeItems: "center", color: textColor, fontWeight: 800,
        }}>Soft UI</div>
      </div>
      <OutputBlock text={css} filename="neumorphism.css" copyLabel="Copy CSS" />
      <Note>Element and page must share the same background colour, or the effect breaks. Keep interactive elements clearly labelled — neumorphic edges alone are low-contrast.</Note>
    </div>
  );
}

/* ───────────────────────── table generators ───────────────────────── */

function useTableGrid(initial) {
  const [grid, setGrid] = useState(initial);
  const resize = (rows, cols) => {
    setGrid((prev) => {
      const next = [];
      for (let r = 0; r < rows; r++) {
        const row = [];
        for (let c = 0; c < cols; c++) row.push((prev[r] && prev[r][c]) || "");
        next.push(row);
      }
      return next;
    });
  };
  const setCell = (r, c, v) => setGrid(grid.map((row, i) => (i === r ? row.map((cell, j) => (j === c ? v : cell)) : row)));
  const loadTsv = (text) => {
    const rows = text.replace(/\r\n?/g, "\n").split("\n").filter((l) => l.length);
    if (!rows.length) return false;
    const parsed = rows.map((l) => l.split("\t"));
    const cols = Math.max(...parsed.map((r) => r.length));
    setGrid(parsed.map((r) => [...r, ...Array(cols - r.length).fill("")]));
    return true;
  };
  return { grid, setGrid, resize, setCell, loadTsv };
}
function TableGridEditor({ idPrefix, grid, setCell }) {
  return (
    <div className="table-wrap" style={{ overflowX: "auto" }}>
      <table className="data-table">
        <tbody>
          {grid.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c} style={{ padding: 6, minWidth: 110 }}>
                  <input type="text" aria-label={`Row ${r + 1} column ${c + 1}`} value={cell}
                    placeholder={r === 0 ? `Header ${c + 1}` : ""}
                    onChange={(e) => setCell(r, c, e.target.value)}
                    style={{ width: "100%", minHeight: 40, padding: "8px 10px" }} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
const htmlEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function HtmlTableGenerator() {
  const { grid, resize, setCell, loadTsv } = useTableGrid([
    ["Name", "Role", "City"], ["Hamza", "Founder", "Taunsa"], ["Ayesha", "Designer", "Multan"],
  ]);
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [header, setHeader] = useState(true);
  const [caption, setCaption] = useState("");
  const [className, setClassName] = useState("data-table");
  const [striped, setStriped] = useState(true);
  const [bordered, setBordered] = useState(true);
  const [paste, setPaste] = useState("");
  const [error, setError] = useState("");

  const applySize = () => {
    const r = clamp(Math.round(num(rows)) || 1, 1, 30);
    const c = clamp(Math.round(num(cols)) || 1, 1, 12);
    setRows(r); setCols(c); resize(r, c);
  };
  const html = useMemo(() => {
    const cls = className.trim();
    const lines = [`<table${cls ? ` class="${htmlEsc(cls)}"` : ""}>`];
    if (caption.trim()) lines.push(`  <caption>${htmlEsc(caption.trim())}</caption>`);
    const bodyRows = header ? grid.slice(1) : grid;
    if (header && grid.length) {
      lines.push("  <thead>", "    <tr>");
      grid[0].forEach((cell) => lines.push(`      <th scope="col">${htmlEsc(cell)}</th>`));
      lines.push("    </tr>", "  </thead>");
    }
    lines.push("  <tbody>");
    bodyRows.forEach((row) => {
      lines.push("    <tr>");
      row.forEach((cell) => lines.push(`      <td>${htmlEsc(cell)}</td>`));
      lines.push("    </tr>");
    });
    lines.push("  </tbody>", "</table>");
    if (striped || bordered) {
      const sel = cls ? `.${cls}` : "table";
      lines.push("", "<style>",
        `  ${sel} { border-collapse: collapse; width: 100%; }`,
        bordered ? `  ${sel} th, ${sel} td { border: 1px solid #d1d5db; padding: 10px 14px; text-align: left; }`
          : `  ${sel} th, ${sel} td { padding: 10px 14px; text-align: left; }`,
        striped ? `  ${sel} tbody tr:nth-child(even) { background: #f3f4f6; }` : "",
        "</style>");
    }
    return lines.filter((l) => l !== "").join("\n");
  }, [grid, header, caption, className, striped, bordered]);

  return (
    <div className="widget">
      <div className="row">
        <NumField id="htg-rows" label="Rows (incl. header)" value={rows} onChange={setRows} min={1} max={30} step={1} />
        <NumField id="htg-cols" label="Columns" value={cols} onChange={setCols} min={1} max={12} step={1} />
        <button type="button" className="btn secondary" onClick={applySize}>Resize grid</button>
      </div>
      <CodeArea id="htg-paste" label="…or paste from Excel / Google Sheets" value={paste} onChange={setPaste}
        placeholder={"Name\tRole\tCity\nHamza\tFounder\tTaunsa"} rows={3} />
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => {
          if (loadTsv(paste)) { setError(""); setPaste(""); }
          else setError("Paste some tab-separated cells first (copy a range in your spreadsheet).");
        }}>Load pasted data</button>
      </div>
      <Err>{error}</Err>
      <TableGridEditor idPrefix="htg" grid={grid} setCell={setCell} />
      <div className="row">
        <TextField id="htg-caption" label="Caption (optional)" value={caption} onChange={setCaption} placeholder="Team members" />
        <TextField id="htg-class" label="CSS class" value={className} onChange={setClassName} placeholder="data-table" />
      </div>
      <div className="check-row">
        <label><input type="checkbox" checked={header} onChange={(e) => setHeader(e.target.checked)} /> First row is header</label>
        <label><input type="checkbox" checked={striped} onChange={(e) => setStriped(e.target.checked)} /> Striped rows</label>
        <label><input type="checkbox" checked={bordered} onChange={(e) => setBordered(e.target.checked)} /> Borders</label>
      </div>
      <div>
        <span className="field-label">Preview</span>
        <div className="table-wrap">
          <table className="data-table">
            {caption.trim() && <caption style={{ padding: 10, fontWeight: 700 }}>{caption}</caption>}
            {header && grid.length > 0 && (
              <thead><tr>{grid[0].map((cell, i) => <th key={i} scope="col">{cell}</th>)}</tr></thead>
            )}
            <tbody>
              {(header ? grid.slice(1) : grid).map((row, r) => (
                <tr key={r} style={striped && r % 2 === 1 ? { background: "var(--accent-soft)" } : undefined}>
                  {row.map((cell, c) => <td key={c}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <OutputBlock text={html} filename="table.html" copyLabel="Copy HTML" />
    </div>
  );
}

function MarkdownTableGenerator() {
  const { grid, resize, setCell, loadTsv } = useTableGrid([
    ["Tool", "Price", "Rating"], ["Website Package", "Rs 49,999", "5"], ["SEO Audit", "Rs 14,999", "4.8"],
  ]);
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [aligns, setAligns] = useState(["left", "right", "center"]);
  const [paste, setPaste] = useState("");
  const [error, setError] = useState("");
  const colCount = grid[0] ? grid[0].length : 0;
  const applySize = () => {
    const r = clamp(Math.round(num(rows)) || 1, 1, 40);
    const c = clamp(Math.round(num(cols)) || 1, 1, 10);
    setRows(r); setCols(c); resize(r, c);
    setAligns((prev) => Array.from({ length: c }, (_, i) => prev[i] || "left"));
  };
  const md = useMemo(() => {
    if (!grid.length || !colCount) return "";
    const esc = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
    const widths = Array.from({ length: colCount }, (_, c) =>
      Math.max(3, ...grid.map((row) => esc(row[c] || "").length)));
    const fmtRow = (row) => `| ${row.map((cell, c) => esc(cell || "").padEnd(widths[c])).join(" | ")} |`;
    const sep = `| ${widths.map((w, c) => {
      const a = aligns[c] || "left";
      if (a === "center") return `:${"-".repeat(Math.max(1, w - 2))}:`;
      if (a === "right") return `${"-".repeat(Math.max(1, w - 1))}:`;
      return "-".repeat(w);
    }).join(" | ")} |`;
    return [fmtRow(grid[0]), sep, ...grid.slice(1).map(fmtRow)].join("\n");
  }, [grid, aligns, colCount]);
  return (
    <div className="widget">
      <div className="row">
        <NumField id="mtg-rows" label="Rows (incl. header)" value={rows} onChange={setRows} min={1} max={40} step={1} />
        <NumField id="mtg-cols" label="Columns" value={cols} onChange={setCols} min={1} max={10} step={1} />
        <button type="button" className="btn secondary" onClick={applySize}>Resize grid</button>
      </div>
      <CodeArea id="mtg-paste" label="…or paste from Excel / Google Sheets" value={paste} onChange={setPaste}
        placeholder={"Name\tPrice\nWidget\t100"} rows={3} />
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => {
          if (loadTsv(paste)) { setError(""); setPaste(""); }
          else setError("Paste some tab-separated cells first (copy a range in your spreadsheet).");
        }}>Load pasted data</button>
      </div>
      <Err>{error}</Err>
      <TableGridEditor idPrefix="mtg" grid={grid} setCell={setCell} />
      <div className="row">
        {Array.from({ length: colCount }, (_, c) => (
          <SelectField key={c} id={`mtg-align-${c}`} label={`Column ${c + 1} alignment`}
            value={aligns[c] || "left"}
            onChange={(v) => setAligns(aligns.map((a, i) => (i === c ? v : a)))}
            choices={[["left", "Left"], ["center", "Center"], ["right", "Right"]]} />
        ))}
      </div>
      <div>
        <span className="field-label">Preview</span>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr>{(grid[0] || []).map((cell, i) => (
              <th key={i} style={{ textAlign: aligns[i] || "left" }}>{cell}</th>))}</tr></thead>
            <tbody>
              {grid.slice(1).map((row, r) => (
                <tr key={r}>{row.map((cell, c) => (
                  <td key={c} style={{ textAlign: aligns[c] || "left" }}>{cell}</td>))}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <OutputBlock text={md} filename="table.md" copyLabel="Copy Markdown" />
      <Note>Pipe characters inside cells are escaped as \| automatically so the table renders correctly on GitHub.</Note>
    </div>
  );
}

/* ───────────────────────── image tools ───────────────────────── */

function ImagePaletteExtractor() {
  const up = useImageUpload();
  const [count, setCount] = useState(6);
  const palette = useMemo(() => {
    if (!up.img) return [];
    try { return medianCut(samplePixels(up.img), count); } catch { return []; }
  }, [up.img, count]);
  const cssVars = palette.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join("\n");
  return (
    <div className="widget">
      <FileDrop id="ipe-file" accept="image/*" files={up.file ? [up.file] : []} onFiles={up.onFiles}
        label="Drop an image here or click to browse" hint="JPG, PNG, WebP… processed locally, never uploaded." />
      {up.file && <div className="note-box">{bigFileWarn([up.file]) || `📄 ${up.file.name} · ${fileSize(up.file.size)} · ${up.img ? `${up.img.naturalWidth}×${up.img.naturalHeight}px` : ""}`}</div>}
      <Err>{up.error}</Err>
      {up.url && <img src={up.url} alt="Uploaded preview" className="preview-img" />}
      {up.img && (
        <>
          <div className="row">
            <SliderField id="ipe-count" label="Number of colours" value={count} onChange={setCount} min={3} max={12} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 10 }}>
            {palette.map((c, i) => (
              <Swatch key={i} hex={c.hex}
                sub={`rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}) · ${Math.round(c.share * 100)}%`} />
            ))}
          </div>
          <p className="hint">Click a swatch to copy its hex value. Percentages show roughly how much of the image each colour family covers.</p>
          <OutputBlock text={`:root {\n${cssVars}\n}`} filename="palette.css" copyLabel="Copy CSS variables" />
          <div className="btn-row">
            <CopyButton text={palette.map((c) => c.hex.toUpperCase()).join(", ")} label="Copy hex list" />
            <button type="button" className="btn secondary" onClick={up.reset}>Clear image</button>
          </div>
        </>
      )}
    </div>
  );
}

function DominantColorDetector() {
  const up = useImageUpload();
  const result = useMemo(() => {
    if (!up.img) return null;
    try {
      const pixels = samplePixels(up.img);
      if (!pixels.length) return null;
      const avg = [0, 1, 2].map((ch) => pixels.reduce((s, p) => s + p[ch], 0) / pixels.length);
      const clusters = medianCut(pixels, 8);
      return { dominant: clusters[0], averageHex: rgbToHex(avg[0], avg[1], avg[2]) };
    } catch { return null; }
  }, [up.img]);
  const dom = result && result.dominant.hex;
  const hsl = dom ? rgbToHsl(...Object.values(hexToRgb(dom))) : null;
  return (
    <div className="widget">
      <FileDrop id="dcd-file" accept="image/*" files={up.file ? [up.file] : []} onFiles={up.onFiles}
        label="Drop an image here or click to browse" hint="Processed locally — the image never leaves your device." />
      {up.file && <div className="note-box">{bigFileWarn([up.file]) || `📄 ${up.file.name} · ${fileSize(up.file.size)}`}</div>}
      <Err>{up.error}</Err>
      {up.url && <img src={up.url} alt="Uploaded preview" className="preview-img" />}
      {result && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10 }}>
            <Swatch hex={dom} sub={`Dominant · ${Math.round(result.dominant.share * 100)}% of image`} />
            <Swatch hex={result.averageHex} sub="Average colour" />
            <Swatch hex={hslHex(hsl.h + 180, hsl.s, hsl.l)} sub="Complementary" />
          </div>
          <ResultGrid rows={[
            { value: dom.toUpperCase(), label: "Dominant hex" },
            { value: `rgb(${Math.round(result.dominant.r)}, ${Math.round(result.dominant.g)}, ${Math.round(result.dominant.b)})`, label: "Dominant RGB" },
            { value: `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`, label: "Dominant HSL" },
          ]} />
          <div>
            <span className="field-label">Shades (darker)</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(90px,1fr))", gap: 8 }}>
              {[0.15, 0.3, 0.45, 0.6, 0.75].map((amt) => (
                <Swatch key={amt} hex={mixHex(dom, "#000000", amt)} sub={`${Math.round(amt * 100)}%`} />
              ))}
            </div>
          </div>
          <div>
            <span className="field-label">Tints (lighter)</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(90px,1fr))", gap: 8 }}>
              {[0.2, 0.4, 0.6, 0.8, 0.92].map((amt) => (
                <Swatch key={amt} hex={mixHex(dom, "#ffffff", amt)} sub={`${Math.round(amt * 100)}%`} />
              ))}
            </div>
          </div>
          <div className="btn-row">
            <CopyButton text={dom.toUpperCase()} label="Copy dominant hex" />
            <button type="button" className="btn secondary" onClick={up.reset}>Clear image</button>
          </div>
          <Note>Dominant = the most common colour family (usually the background). For a subject colour, crop tightly first or use the palette extractor.</Note>
        </>
      )}
    </div>
  );
}

function useCanvasPreview(img, draw, deps) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    draw(canvas, img);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [img, ...deps]);
  return canvasRef;
}

function ImagePixelate() {
  const up = useImageUpload();
  const [block, setBlock] = useState(24);
  const [error, setError] = useState("");
  const render = useCallback((canvas, img, blockSize) => {
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    const smallW = Math.max(1, Math.round(img.naturalWidth / blockSize));
    const smallH = Math.max(1, Math.round(img.naturalHeight / blockSize));
    const tmp = document.createElement("canvas");
    tmp.width = smallW; tmp.height = smallH;
    tmp.getContext("2d").drawImage(img, 0, 0, smallW, smallH);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, smallW, smallH, 0, 0, canvas.width, canvas.height);
  }, []);
  const canvasRef = useCanvasPreview(up.img, (c, img) => render(c, img, block), [block]);
  const download = async () => {
    setError("");
    try {
      const canvas = document.createElement("canvas");
      render(canvas, up.img, block);
      downloadBlob(await canvasBlob(canvas), `${baseName(up.file.name)}-pixelated.png`);
    } catch (e) { setError(e.message); }
  };
  return (
    <div className="widget">
      <FileDrop id="ipx-file" accept="image/*" files={up.file ? [up.file] : []} onFiles={up.onFiles}
        label="Drop an image here or click to browse" hint="Private: pixelation happens on your device." />
      {up.file && <div className="note-box">{bigFileWarn([up.file]) || `📄 ${up.file.name} · ${fileSize(up.file.size)} · ${up.img ? `${up.img.naturalWidth}×${up.img.naturalHeight}px` : ""}`}</div>}
      <Err>{up.error || error}</Err>
      {up.img && (
        <>
          <div className="row">
            <SliderField id="ipx-block" label="Block size" value={block} onChange={setBlock} min={2} max={120} unit="px" />
          </div>
          <canvas ref={canvasRef} className="preview-img" aria-label="Pixelated preview" />
          <div className="btn-row">
            <button type="button" className="btn" onClick={download}>⬇ Download pixelated PNG</button>
            <button type="button" className="btn secondary" onClick={up.reset}>Clear image</button>
          </div>
          <Note>For hiding faces or plates, use large blocks until the detail is completely unrecognisable — small blocks can sometimes be partially reversed by AI upscalers.</Note>
        </>
      )}
    </div>
  );
}

function ImageBorder() {
  const up = useImageUpload();
  const [width, setWidth] = useState(24);
  const [padding, setPadding] = useState(0);
  const [color, setColor] = useState("#ffffff");
  const [format, setFormat] = useState("png");
  const [error, setError] = useState("");
  const render = useCallback((canvas, img) => {
    const extra = (width + padding) * 2;
    canvas.width = img.naturalWidth + extra;
    canvas.height = img.naturalHeight + extra;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, width + padding, width + padding);
  }, [width, padding, color]);
  const canvasRef = useCanvasPreview(up.img, render, [render]);
  const download = async () => {
    setError("");
    try {
      const canvas = document.createElement("canvas");
      render(canvas, up.img);
      const type = format === "jpg" ? "image/jpeg" : "image/png";
      downloadBlob(await canvasBlob(canvas, type, 0.92), `${baseName(up.file.name)}-bordered.${format}`);
    } catch (e) { setError(e.message); }
  };
  return (
    <div className="widget">
      <FileDrop id="ibg-file" accept="image/*" files={up.file ? [up.file] : []} onFiles={up.onFiles}
        label="Drop an image here or click to browse" hint="The canvas grows — your image is never cropped." />
      {up.file && <div className="note-box">{bigFileWarn([up.file]) || `📄 ${up.file.name} · ${fileSize(up.file.size)}`}</div>}
      <Err>{up.error || error}</Err>
      {up.img && (
        <>
          <div className="row">
            <SliderField id="ibg-width" label="Border width" value={width} onChange={setWidth} min={0} max={200} unit="px" />
            <SliderField id="ibg-pad" label="Extra padding" value={padding} onChange={setPadding} min={0} max={200} unit="px" />
            <ColorField id="ibg-color" label="Border colour" value={color} onChange={setColor} />
          </div>
          <div className="row">
            <SelectField id="ibg-format" label="Download format" value={format} onChange={setFormat}
              choices={[["png", "PNG (sharp edges)"], ["jpg", "JPG (smaller file)"]]} />
          </div>
          <canvas ref={canvasRef} className="preview-img" aria-label="Bordered preview" />
          <p className="hint">Output size: {up.img.naturalWidth + (width + padding) * 2}×{up.img.naturalHeight + (width + padding) * 2}px</p>
          <div className="btn-row">
            <button type="button" className="btn" onClick={download}>⬇ Download {format.toUpperCase()}</button>
            <button type="button" className="btn secondary" onClick={up.reset}>Clear image</button>
          </div>
        </>
      )}
    </div>
  );
}

function ImageRoundedCorners() {
  const up = useImageUpload();
  const [radius, setRadius] = useState(60);
  const [unit, setUnit] = useState("px");
  const [fill, setFill] = useState("transparent");
  const [fillColor, setFillColor] = useState("#ffffff");
  const [error, setError] = useState("");
  const render = useCallback((canvas, img) => {
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    const r = unit === "pct"
      ? (Math.min(img.naturalWidth, img.naturalHeight) * radius) / 100
      : Math.min(radius, Math.min(img.naturalWidth, img.naturalHeight) / 2);
    if (fill === "color") { ctx.fillStyle = fillColor; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") ctx.roundRect(0, 0, canvas.width, canvas.height, r);
    else ctx.rect(0, 0, canvas.width, canvas.height);
    ctx.clip();
    ctx.drawImage(img, 0, 0);
  }, [radius, unit, fill, fillColor]);
  const canvasRef = useCanvasPreview(up.img, render, [render]);
  const download = async () => {
    setError("");
    try {
      const canvas = document.createElement("canvas");
      render(canvas, up.img);
      downloadBlob(await canvasBlob(canvas), `${baseName(up.file.name)}-rounded.png`);
    } catch (e) { setError(e.message); }
  };
  return (
    <div className="widget">
      <FileDrop id="irc-file" accept="image/*" files={up.file ? [up.file] : []} onFiles={up.onFiles}
        label="Drop an image here or click to browse" hint="Downloads as PNG so transparent corners survive." />
      {up.file && <div className="note-box">{bigFileWarn([up.file]) || `📄 ${up.file.name} · ${fileSize(up.file.size)}`}</div>}
      <Err>{up.error || error}</Err>
      {up.img && (
        <>
          <div className="row">
            <SliderField id="irc-radius" label="Corner radius" value={radius} onChange={setRadius}
              min={0} max={unit === "pct" ? 50 : 400} unit={unit === "pct" ? "%" : "px"} />
            <SelectField id="irc-unit" label="Radius unit" value={unit} onChange={(v) => { setUnit(v); setRadius(v === "pct" ? 12 : 60); }}
              choices={[["px", "Pixels"], ["pct", "Percent of short side"]]} />
          </div>
          <div className="row">
            <SelectField id="irc-fill" label="Corner fill" value={fill} onChange={setFill}
              choices={[["transparent", "Transparent"], ["color", "Solid colour"]]} />
            {fill === "color" && <ColorField id="irc-fillcolor" label="Fill colour" value={fillColor} onChange={setFillColor} />}
          </div>
          <div style={{
            borderRadius: 14, padding: 16, display: "grid", placeItems: "center",
            background: "repeating-conic-gradient(rgba(127,127,127,.28) 0% 25%, transparent 0% 50%) 0 0/22px 22px",
          }}>
            <canvas ref={canvasRef} className="preview-img" aria-label="Rounded corners preview" style={{ boxShadow: "none" }} />
          </div>
          <div className="btn-row">
            <button type="button" className="btn" onClick={download}>⬇ Download rounded PNG</button>
            <button type="button" className="btn secondary" onClick={up.reset}>Clear image</button>
          </div>
        </>
      )}
    </div>
  );
}

const STANDARD_RATIOS = [
  [1, 1, "Square (Instagram post)"], [4, 5, "Instagram portrait"], [5, 4, "Landscape 5:4"],
  [4, 3, "Classic photo / old TV"], [3, 2, "DSLR photo"], [16, 10, "Laptop screen"],
  [16, 9, "YouTube / widescreen"], [21, 9, "Ultrawide"], [9, 16, "Reels / Shorts / Stories"],
  [3, 4, "Portrait 3:4"], [2, 3, "Portrait photo"], [1.91, 1, "Link preview (OG image)"],
];
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

function ImageAspectRatio() {
  const up = useImageUpload();
  const [w, setW] = useState("1920");
  const [h, setH] = useState("1080");
  const [targetW, setTargetW] = useState("1280");
  const [targetH, setTargetH] = useState("");
  useEffect(() => {
    if (up.img) { setW(String(up.img.naturalWidth)); setH(String(up.img.naturalHeight)); }
  }, [up.img]);
  const W = num(w), H = num(h);
  const valid = W > 0 && H > 0;
  const ratio = valid ? W / H : NaN;
  const simplified = valid && Number.isInteger(W) && Number.isInteger(H)
    ? `${W / gcd(W, H)}:${H / gcd(W, H)}` : valid ? `${ratio.toFixed(3)}:1` : "—";
  const nearest = valid ? STANDARD_RATIOS
    .map(([a, b, label]) => ({ label, r: a / b, diff: Math.abs(ratio - a / b) / (a / b) * 100, text: `${a}:${b}` }))
    .sort((x, y) => x.diff - y.diff)[0] : null;
  const orientation = !valid ? "—" : W > H ? "Landscape" : W < H ? "Portrait" : "Square";
  const calcH = valid && num(targetW) > 0 ? Math.round(num(targetW) / ratio) : null;
  const calcW = valid && num(targetH) > 0 ? Math.round(num(targetH) * ratio) : null;
  return (
    <div className="widget">
      <FileDrop id="iar-file" accept="image/*" files={up.file ? [up.file] : []} onFiles={up.onFiles}
        label="Drop an image to read its dimensions (or type them below)" hint="Only dimensions are read, locally." />
      <Err>{up.error}</Err>
      {up.url && <img src={up.url} alt="Uploaded preview" className="preview-img" />}
      <div className="row">
        <NumField id="iar-w" label="Width (px)" value={w} onChange={setW} min={1} step={1} />
        <NumField id="iar-h" label="Height (px)" value={h} onChange={setH} min={1} step={1} />
      </div>
      {!valid && <Err>Enter a positive width and height.</Err>}
      {valid && (
        <>
          <ResultGrid rows={[
            { value: simplified, label: "Aspect ratio" },
            { value: `${ratio.toFixed(3)} : 1`, label: "Decimal ratio" },
            { value: orientation, label: "Orientation" },
            { value: `${((W * H) / 1e6).toFixed(2)} MP`, label: "Megapixels" },
            { value: `${nearest.text}`, label: `Nearest standard` },
            { value: `${nearest.diff.toFixed(1)}%`, label: "Difference" },
          ]} />
          <p className="hint">Nearest standard: <strong>{nearest.text}</strong> — {nearest.label}
            {nearest.diff < 0.5 ? " (essentially exact)" : ` (${nearest.diff.toFixed(1)}% off — cropping to it would trim the image)`}.</p>
          <div className="row">
            <NumField id="iar-tw" label="Resize to width (px)" value={targetW} onChange={setTargetW} min={1} step={1} />
            <div className="grow">
              <span className="field-label">Matching height</span>
              <div className="output-box" aria-live="polite">{calcH ? `${calcH} px` : "—"}</div>
            </div>
          </div>
          <div className="row">
            <NumField id="iar-th" label="…or resize to height (px)" value={targetH} onChange={setTargetH} min={1} step={1} />
            <div className="grow">
              <span className="field-label">Matching width</span>
              <div className="output-box" aria-live="polite">{calcW ? `${calcW} px` : "—"}</div>
            </div>
          </div>
          <div className="btn-row">
            <CopyButton text={`${simplified} (${W}×${H})`} label="Copy ratio" />
            {up.file && <button type="button" className="btn secondary" onClick={up.reset}>Clear image</button>}
          </div>
        </>
      )}
    </div>
  );
}

function ImageContactSheet() {
  const [files, setFiles] = useState([]);
  const [cols, setCols] = useState(4);
  const [thumb, setThumb] = useState(300);
  const [gap, setGap] = useState(12);
  const [bg, setBg] = useState("#ffffff");
  const [labels, setLabels] = useState(true);
  const [format, setFormat] = useState("jpg");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const sheetRef = useRef(null);

  const generate = async () => {
    setError("");
    const images = files.filter((f) => /^image\//.test(f.type) || /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(f.name));
    if (!images.length) { setError("Select at least one image file first."); return; }
    if (images.length !== files.length) setError(`${files.length - images.length} non-image file(s) were skipped.`);
    const rows = Math.ceil(images.length / cols);
    const labelH = labels ? 26 : 0;
    const cellH = Math.round(thumb * 0.75);
    const W = cols * thumb + (cols + 1) * gap;
    const H = rows * (cellH + labelH) + (rows + 1) * gap;
    if (W * H > 60_000_000) { setError(`That sheet would be ${W}×${H}px — too large for browser memory. Reduce thumbnail size or columns.`); return; }
    setBusy(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      const dark = contrastRatio(bg, "#000000") > contrastRatio(bg, "#ffffff");
      ctx.fillStyle = dark ? "#222" : "#eee";
      ctx.font = "15px system-ui, sans-serif";
      ctx.textAlign = "center";
      for (let i = 0; i < images.length; i++) {
        const { img, url } = await loadImageFile(images[i]);
        const col = i % cols, row = Math.floor(i / cols);
        const x = gap + col * (thumb + gap);
        const y = gap + row * (cellH + labelH + gap);
        const scale = Math.max(thumb / img.naturalWidth, cellH / img.naturalHeight);
        const sw = thumb / scale, sh = cellH / scale;
        const sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2;
        ctx.drawImage(img, sx, sy, sw, sh, x, y, thumb, cellH);
        URL.revokeObjectURL(url);
        if (labels) {
          const name = images[i].name.length > 34 ? images[i].name.slice(0, 31) + "…" : images[i].name;
          ctx.fillText(name, x + thumb / 2, y + cellH + 19, thumb);
        }
      }
      sheetRef.current = canvas;
      const blob = await canvasBlob(canvas, "image/png");
      setPreviewUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return URL.createObjectURL(blob); });
    } catch (e) { setError(e.message || "Could not build the contact sheet."); }
    setBusy(false);
  };
  const download = async () => {
    if (!sheetRef.current) return;
    const type = format === "jpg" ? "image/jpeg" : "image/png";
    downloadBlob(await canvasBlob(sheetRef.current, type, 0.9), `contact-sheet.${format}`);
  };
  return (
    <div className="widget">
      <FileDrop id="ics-files" accept="image/*" multiple files={files} onFiles={setFiles}
        label="Drop multiple images here or click to browse" hint="Order = selection order. Processed locally." />
      {files.length > 0 && <div className="note-box">{bigFileWarn(files, 15) || `${files.length} file(s) selected · total ${fileSize(files.reduce((s, f) => s + f.size, 0))}`}</div>}
      <div className="row">
        <SliderField id="ics-cols" label="Columns" value={cols} onChange={setCols} min={1} max={10} />
        <SliderField id="ics-thumb" label="Thumbnail width" value={thumb} onChange={setThumb} min={100} max={600} step={10} unit="px" />
        <SliderField id="ics-gap" label="Gap" value={gap} onChange={setGap} min={0} max={48} unit="px" />
      </div>
      <div className="row">
        <ColorField id="ics-bg" label="Background" value={bg} onChange={setBg} />
        <SelectField id="ics-format" label="Download format" value={format} onChange={setFormat}
          choices={[["jpg", "JPG (smaller)"], ["png", "PNG (lossless)"]]} />
        <div className="grow check-row" style={{ alignSelf: "center" }}>
          <label><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> Filename labels</label>
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={generate} disabled={busy || !files.length}>
          {busy ? "Building…" : "🧩 Generate contact sheet"}
        </button>
        {previewUrl && <button type="button" className="btn secondary" onClick={download}>⬇ Download {format.toUpperCase()}</button>}
        <button type="button" className="btn secondary" onClick={() => { setFiles([]); setPreviewUrl(""); sheetRef.current = null; setError(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      {previewUrl && <img src={previewUrl} alt="Contact sheet preview" className="preview-img" style={{ maxHeight: 520 }} />}
      <Note>Images are centre-cropped to 4:3 cells so the grid stays uniform (like CSS object-fit: cover).</Note>
    </div>
  );
}

/* ───────────────────────── SVG tools ───────────────────────── */

function SvgPathViewer() {
  const [input, setInput] = useState("");
  const [fill, setFill] = useState("#6366f1");
  const [stroke, setStroke] = useState("#111827");
  const [strokeWidth, setStrokeWidth] = useState(1.5);
  const [useFill, setUseFill] = useState(true);
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const pathRef = useRef(null);
  const sample = "M12 2l2.9 6.26L21.5 9.3l-4.75 4.4 1.2 6.55L12 17l-5.95 3.25 1.2-6.55L2.5 9.3l6.6-1.04L12 2z";
  const d = useMemo(() => {
    const text = input.trim();
    if (!text) return "";
    if (text.includes("<")) {
      const m = /<path[^>]*\sd\s*=\s*"([^"]+)"/i.exec(text) || /<path[^>]*\sd\s*=\s*'([^']+)'/i.exec(text);
      return m ? m[1] : "";
    }
    return text;
  }, [input]);
  useEffect(() => {
    setInfo(null); setError("");
    if (!input.trim()) return;
    if (!d) { setError("No path data found. Paste the d attribute value, or a full SVG containing a <path>."); return; }
    if (!/^[Mm]/.test(d.trim())) { setError("Path data should start with a moveto command (M or m). Check that you pasted the complete d value."); return; }
    const el = pathRef.current;
    if (!el) return;
    try {
      const bbox = el.getBBox();
      const length = el.getTotalLength();
      if (!Number.isFinite(length) || (bbox.width === 0 && bbox.height === 0)) {
        setError("The path renders as empty — the data may be incomplete or invalid.");
        return;
      }
      const commands = {};
      (d.match(/[MmLlHhVvCcSsQqTtAaZz]/g) || []).forEach((cmd) => {
        const key = cmd.toUpperCase();
        commands[key] = (commands[key] || 0) + 1;
      });
      setInfo({ bbox, length, commands });
    } catch {
      setError("That path data could not be rendered. Check for truncated or invalid commands.");
    }
  }, [d, input]);
  const bbox = info && info.bbox;
  const pad = bbox ? Math.max(bbox.width, bbox.height) * 0.08 + 1 : 2;
  const viewBox = bbox ? `${bbox.x - pad} ${bbox.y - pad} ${bbox.width + pad * 2} ${bbox.height + pad * 2}` : "0 0 24 24";
  const download = () => {
    if (!d || !bbox) return;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">\n  <path d="${d}" fill="${useFill ? fill : "none"}" stroke="${stroke}" stroke-width="${strokeWidth}"/>\n</svg>\n`;
    downloadText(svg, "path.svg", "image/svg+xml;charset=utf-8");
  };
  return (
    <div className="widget">
      <CodeArea id="spv-in" label="SVG path data (d attribute) or full SVG" value={input} onChange={setInput}
        placeholder="M12 2 L22 20 H2 Z" rows={4} />
      <div className="row">
        <ColorField id="spv-fill" label="Fill colour" value={fill} onChange={setFill} />
        <ColorField id="spv-stroke" label="Stroke colour" value={stroke} onChange={setStroke} />
        <SliderField id="spv-sw" label="Stroke width" value={strokeWidth} onChange={setStrokeWidth} min={0} max={6} step={0.25} />
      </div>
      <div className="check-row">
        <label><input type="checkbox" checked={useFill} onChange={(e) => setUseFill(e.target.checked)} /> Fill shape</label>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setInput(sample)}>Load star sample</button>
        <button type="button" className="btn secondary" onClick={() => setInput("")}>Clear</button>
        {info && <button type="button" className="btn" onClick={download}>⬇ Download SVG</button>}
      </div>
      <Err>{error}</Err>
      {d && (
        <div style={previewStage}>
          <svg viewBox={viewBox} style={{ width: "min(320px, 90%)", height: 240 }} role="img" aria-label="Path preview">
            <path ref={pathRef} d={d} fill={useFill ? fill : "none"} stroke={stroke}
              strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      )}
      {info && (
        <>
          <ResultGrid rows={[
            { value: `${bbox.width.toFixed(1)} × ${bbox.height.toFixed(1)}`, label: "Bounding box" },
            { value: info.length.toFixed(1), label: "Path length" },
            { value: `(${bbox.x.toFixed(1)}, ${bbox.y.toFixed(1)})`, label: "Top-left" },
            { value: Object.values(info.commands).reduce((s, n) => s + n, 0), label: "Commands" },
          ]} />
          <p className="hint">Commands: {Object.entries(info.commands).map(([k, v]) => `${k} ×${v}`).join(" · ")}
            {" "}(M move, L line, H/V horizontal/vertical, C/S cubic curve, Q/T quadratic, A arc, Z close).
            Path length is what stroke-dasharray draw-on animations need.</p>
        </>
      )}
    </div>
  );
}

function prettyXml(xml) {
  const doc = new DOMParser().parseFromString(xml, "text/xml");
  const err = doc.querySelector("parsererror");
  if (err) throw new Error(`Malformed XML: ${err.textContent.replace(/\s+/g, " ").slice(0, 200)}`);
  const formatNode = (node, depth) => {
    const pad = "  ".repeat(depth);
    if (node.nodeType === 3) {
      const text = node.textContent.trim();
      return text ? pad + text : "";
    }
    if (node.nodeType !== 1) return "";
    const attrs = Array.from(node.attributes).map((a) => ` ${a.name}="${a.value}"`).join("");
    const children = Array.from(node.childNodes).map((c) => formatNode(c, depth + 1)).filter(Boolean);
    if (!children.length) return `${pad}<${node.tagName}${attrs}/>`;
    if (children.length === 1 && !children[0].includes("<")) {
      return `${pad}<${node.tagName}${attrs}>${children[0].trim()}</${node.tagName}>`;
    }
    return `${pad}<${node.tagName}${attrs}>\n${children.join("\n")}\n${pad}</${node.tagName}>`;
  };
  return formatNode(doc.documentElement, 0) + "\n";
}

function SvgCodeEditor() {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const sample = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">\n  <circle cx="50" cy="50" r="42" fill="#6366f1"/>\n  <path d="M32 52 l12 12 l24 -28" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>\n</svg>`;
  const analysis = useMemo(() => {
    if (!input.trim()) return null;
    const doc = new DOMParser().parseFromString(input, "text/xml");
    const err = doc.querySelector("parsererror");
    if (err) return { error: `Malformed XML: ${err.textContent.replace(/\s+/g, " ").slice(0, 220)}` };
    const root = doc.documentElement;
    if (root.tagName.toLowerCase() !== "svg") return { error: `Root element is <${root.tagName}>, not <svg>. Paste complete SVG markup.` };
    const counts = {};
    root.querySelectorAll("*").forEach((el) => { counts[el.tagName] = (counts[el.tagName] || 0) + 1; });
    return {
      counts,
      bytes: new Blob([input]).size,
      viewBox: root.getAttribute("viewBox") || "(none)",
      hasScript: !!root.querySelector("script"),
    };
  }, [input]);
  const previewUrl = useMemo(() => {
    if (!analysis || analysis.error) return "";
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(input)}`;
  }, [input, analysis]);
  const format = () => {
    setError("");
    try { setInput(prettyXml(input)); } catch (e) { setError(e.message); }
  };
  return (
    <div className="widget">
      <CodeArea id="sce-in" label="SVG markup" value={input} onChange={(v) => { setInput(v); setError(""); }}
        placeholder={'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">…</svg>'} />
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setInput(sample)}>Load sample</button>
        <button type="button" className="btn secondary" onClick={format} disabled={!input.trim()}>Format / indent</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setError(""); }}>Clear</button>
        {analysis && !analysis.error && (
          <>
            <CopyButton text={input} label="Copy SVG code" />
            <button type="button" className="btn" onClick={() => downloadText(input, "image.svg", "image/svg+xml;charset=utf-8")}>⬇ Download .svg</button>
          </>
        )}
      </div>
      <Err>{error || (analysis && analysis.error)}</Err>
      {analysis && analysis.hasScript && (
        <div className="error-box" role="alert">⚠️ This SVG contains a &lt;script&gt; element. The preview below cannot run it (image context), but do not inline this file into a web page without reviewing it.</div>
      )}
      {previewUrl && (
        <>
          <div style={{
            ...previewStage,
            background: "repeating-conic-gradient(rgba(127,127,127,.25) 0% 25%, var(--surface) 0% 50%) 0 0/22px 22px",
          }}>
            <img src={previewUrl} alt="SVG preview" style={{ maxWidth: "min(340px, 90%)", maxHeight: 300 }} />
          </div>
          <ResultGrid rows={[
            { value: `${analysis.bytes} B`, label: "File size" },
            { value: analysis.viewBox, label: "viewBox" },
            { value: Object.values(analysis.counts).reduce((s, n) => s + n, 0), label: "Elements" },
            { value: analysis.counts.path || 0, label: "Paths" },
          ]} />
          <p className="hint">Elements: {Object.entries(analysis.counts).map(([k, v]) => `${k} ×${v}`).join(" · ") || "none"}</p>
        </>
      )}
      <Note>Preview renders through an image element, so scripts and external references inside the SVG cannot run or load.</Note>
    </div>
  );
}

function SvgToDataUri() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("encoded");
  const [error, setError] = useState("");
  const sample = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>`;
  const onFile = async (files) => {
    const f = files && files[0];
    if (!f) return;
    setError("");
    if (!/\.svg$/i.test(f.name) && f.type !== "image/svg+xml") {
      setError(`“${f.name}” is not an SVG file. Upload a .svg or paste markup below.`);
      return;
    }
    setInput(await f.text());
  };
  const result = useMemo(() => {
    const svg = input.trim();
    if (!svg) return null;
    if (!svg.startsWith("<")) return { error: "Paste SVG markup starting with <svg …>." };
    const doc = new DOMParser().parseFromString(svg, "text/xml");
    if (doc.querySelector("parsererror")) return { error: "That SVG is malformed XML — check for unclosed tags or unescaped & characters." };
    const compact = svg.replace(/\s+/g, " ").replace(/> </g, "><");
    let uri;
    if (mode === "base64") {
      const bytes = new TextEncoder().encode(compact);
      let bin = "";
      bytes.forEach((b) => { bin += String.fromCharCode(b); });
      uri = `data:image/svg+xml;base64,${btoa(bin)}`;
    } else {
      uri = `data:image/svg+xml,${encodeURIComponent(compact).replace(/'/g, "%27").replace(/"/g, "'")}`;
    }
    return {
      uri,
      rawBytes: new Blob([svg]).size,
      uriBytes: uri.length,
      css: `.icon {\n  background-image: url("${uri}");\n  background-repeat: no-repeat;\n  background-size: contain;\n}`,
      img: `<img src="${uri}" alt="">`,
    };
  }, [input, mode]);
  return (
    <div className="widget">
      <FileDrop id="std-file" accept=".svg,image/svg+xml" files={[]} onFiles={onFile}
        label="Drop an .svg file here or click to browse" hint="…or paste the markup below." />
      <CodeArea id="std-in" label="SVG markup" value={input} onChange={(v) => { setInput(v); setError(""); }}
        placeholder={'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">…</svg>'} rows={5} />
      <div className="row">
        <SelectField id="std-mode" label="Encoding" value={mode} onChange={setMode}
          choices={[["encoded", "Percent-encoded (smaller, recommended)"], ["base64", "Base64"]]} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => { setInput(sample); setError(""); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setError(""); }}>Clear</button>
      </div>
      <Err>{error || (result && result.error)}</Err>
      {result && !result.error && (
        <>
          <div style={previewStage}>
            <img src={result.uri} alt="Encoded SVG preview" style={{ maxWidth: 220, maxHeight: 180 }} />
          </div>
          <ResultGrid rows={[
            { value: `${result.rawBytes} B`, label: "Raw SVG" },
            { value: `${result.uriBytes} B`, label: "Data URI" },
            { value: `${Math.round((result.uriBytes / result.rawBytes - 1) * 100)}%`, label: "Size change" },
          ]} />
          <OutputBlock text={result.uri} copyLabel="Copy data URI" />
          <OutputBlock text={result.css} filename="icon.css" copyLabel="Copy CSS snippet" />
          <OutputBlock text={result.img} copyLabel="Copy img tag" />
          {result.uriBytes > 4096 && <Note>This data URI is over 4 KB. For artwork this large, a separate cached .svg file is usually faster than inlining.</Note>}
        </>
      )}
    </div>
  );
}

/* ───────────────────────── pattern + palettes ───────────────────────── */

function patternCss(style, fg, bg, size) {
  const s = size;
  switch (style) {
    case "dots": return `background-color: ${bg};\nbackground-image: radial-gradient(${fg} ${Math.max(2, s / 6)}px, transparent ${Math.max(2, s / 6) + 0.5}px);\nbackground-size: ${s}px ${s}px;`;
    case "grid": return `background-color: ${bg};\nbackground-image: linear-gradient(${fg} 1px, transparent 1px), linear-gradient(90deg, ${fg} 1px, transparent 1px);\nbackground-size: ${s}px ${s}px;`;
    case "stripes": return `background: repeating-linear-gradient(45deg, ${fg} 0 ${s / 2}px, ${bg} ${s / 2}px ${s}px);`;
    case "hstripes": return `background: repeating-linear-gradient(0deg, ${fg} 0 ${s / 2}px, ${bg} ${s / 2}px ${s}px);`;
    case "checker": return `background-color: ${bg};\nbackground-image: conic-gradient(${fg} 25%, transparent 0 50%, ${fg} 0 75%, transparent 0);\nbackground-size: ${s}px ${s}px;`;
    case "zigzag": return `background-color: ${bg};\nbackground-image: linear-gradient(135deg, ${fg} 25%, transparent 25%), linear-gradient(225deg, ${fg} 25%, transparent 25%), linear-gradient(45deg, ${fg} 25%, transparent 25%), linear-gradient(315deg, ${fg} 25%, ${bg} 25%);\nbackground-position: ${s / 2}px 0, ${s / 2}px 0, 0 0, 0 0;\nbackground-size: ${s}px ${s}px;`;
    case "cross": return `background-color: ${bg};\nbackground-image: radial-gradient(circle, transparent 60%, ${bg} 61%), linear-gradient(${fg} 2px, transparent 2px), linear-gradient(90deg, ${fg} 2px, transparent 2px);\nbackground-size: ${s}px ${s}px;`;
    case "confetti": return `background-color: ${bg};\nbackground-image: radial-gradient(${fg} ${Math.max(2, s / 8)}px, transparent ${Math.max(2, s / 8) + 0.5}px), radial-gradient(${fg} ${Math.max(2, s / 10)}px, transparent ${Math.max(2, s / 10) + 0.5}px);\nbackground-position: 0 0, ${s / 2}px ${s / 2}px;\nbackground-size: ${s}px ${s}px;`;
    default: return "";
  }
}

function CssPatternGenerator() {
  const [style, setStyle] = useState("dots");
  const [fg, setFg] = useState("#6366f1");
  const [bg, setBg] = useState("#eef2ff");
  const [size, setSize] = useState(28);
  const css = patternCss(style, fg, bg, size);
  const styleObj = useMemo(() => {
    const obj = {};
    css.split(";\n").forEach((decl) => {
      const idx = decl.indexOf(":");
      if (idx < 0) return;
      const prop = decl.slice(0, idx).trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      obj[prop] = decl.slice(idx + 1).trim().replace(/;$/, "");
    });
    return obj;
  }, [css]);
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="cpg-style" label="Pattern" value={style} onChange={setStyle}
          choices={[["dots", "Polka dots"], ["grid", "Grid lines"], ["stripes", "Diagonal stripes"], ["hstripes", "Horizontal stripes"], ["checker", "Checkerboard"], ["zigzag", "Zigzag"], ["cross", "Cross grid"], ["confetti", "Confetti dots"]]} />
        <SliderField id="cpg-size" label="Tile size" value={size} onChange={setSize} min={10} max={90} unit="px" />
      </div>
      <div className="row">
        <ColorField id="cpg-fg" label="Pattern colour" value={fg} onChange={setFg} />
        <ColorField id="cpg-bg" label="Background colour" value={bg} onChange={setBg} />
      </div>
      <div aria-hidden="true" style={{ ...styleObj, minHeight: 220, borderRadius: 14, border: "1px solid var(--border)" }} />
      <OutputBlock text={`.pattern {\n  ${css.split("\n").join("\n  ")}\n}`} filename="pattern.css" copyLabel="Copy CSS" />
      <Note>Pure CSS gradients — no image files, seamless at any size. Layer it over a gradient by adding your gradient as the last background layer.</Note>
    </div>
  );
}

function AccessiblePalette() {
  const [base, setBase] = useState("#6366f1");
  const { h, s } = rgbToHsl(...Object.values(hexToRgb(base)));
  const lightnesses = [92, 84, 76, 68, 60, 52, 45, 38, 31, 24, 17, 10];
  const shades = lightnesses.map((l) => {
    const hex = hslHex(h, Math.max(s, 25), l);
    return { hex, l, onWhite: contrastRatio(hex, "#ffffff"), onBlack: contrastRatio(hex, "#000000") };
  });
  const badge = (ratio, large) => {
    const aa = large ? 3 : 4.5, aaa = large ? 4.5 : 7;
    return ratio >= aaa ? "AAA ✓" : ratio >= aa ? "AA ✓" : "✗";
  };
  const cssVars = shades.map((sh, i) => `  --brand-${(i + 1) * 100}: ${sh.hex};`).join("\n");
  return (
    <div className="widget">
      <div className="row">
        <ColorField id="acp-base" label="Base / brand colour" value={base} onChange={setBase} />
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Shade</th><th>Hex</th><th>On white</th><th>Text AA/AAA</th><th>On black</th><th>Text AA/AAA</th></tr></thead>
          <tbody>
            {shades.map((sh) => (
              <tr key={sh.l}>
                <td><span aria-hidden="true" style={{ display: "inline-block", width: 34, height: 22, borderRadius: 6, background: sh.hex, border: "1px solid rgba(127,127,127,.4)", verticalAlign: "middle" }} /></td>
                <td><code>{sh.hex.toUpperCase()}</code></td>
                <td>{sh.onWhite.toFixed(2)}:1</td>
                <td>{badge(sh.onWhite, false)} <span className="hint">(large {badge(sh.onWhite, true)})</span></td>
                <td>{sh.onBlack.toFixed(2)}:1</td>
                <td>{badge(sh.onBlack, false)} <span className="hint">(large {badge(sh.onBlack, true)})</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">WCAG AA needs 4.5:1 for normal text, 3:1 for large text. AAA needs 7:1 / 4.5:1. Pick the lightest shade that still passes for body text on your background.</p>
      <OutputBlock text={`:root {\n${cssVars}\n}`} filename="accessible-palette.css" copyLabel="Copy CSS variables" />
    </div>
  );
}

function BrandPalette() {
  const [base, setBase] = useState("#6366f1");
  const [harmony, setHarmony] = useState("complementary");
  const { h, s, l } = rgbToHsl(...Object.values(hexToRgb(base)));
  const sat = clamp(s, 35, 85);
  const offsets = {
    complementary: [180, 150], analogous: [30, -30], triadic: [120, 240],
    split: [150, 210], monochrome: [0, 0],
  }[harmony];
  const roles = [
    { role: "Primary", hex: base, use: "Brand moments, main actions" },
    { role: "Secondary", hex: hslHex(h + offsets[0], harmony === "monochrome" ? sat : sat * 0.85, harmony === "monochrome" ? clamp(l - 18, 12, 60) : clamp(l, 35, 60)), use: "Supporting elements" },
    { role: "Accent", hex: hslHex(h + offsets[1], sat, harmony === "monochrome" ? clamp(l + 22, 45, 80) : clamp(l + 8, 45, 65)), use: "Highlights, badges, CTAs" },
    { role: "Neutral dark", hex: hslHex(h, Math.min(sat, 22), 16), use: "Body text, headings" },
    { role: "Neutral light", hex: hslHex(h, Math.min(sat, 30), 95), use: "Page / card backgrounds" },
  ];
  const cssVars = roles.map((r) => `  --${r.role.toLowerCase().replace(" ", "-")}: ${r.hex};`).join("\n");
  const tokens = JSON.stringify(Object.fromEntries(roles.map((r) => [
    r.role.toLowerCase().replace(" ", "-"), { value: r.hex, type: "color" },
  ])), null, 2);
  return (
    <div className="widget">
      <div className="row">
        <ColorField id="bcp-base" label="Primary brand colour" value={base} onChange={setBase} />
        <SelectField id="bcp-harmony" label="Harmony rule" value={harmony} onChange={setHarmony}
          choices={[["complementary", "Complementary (energetic)"], ["analogous", "Analogous (calm)"], ["triadic", "Triadic (playful)"], ["split", "Split-complementary (balanced)"], ["monochrome", "Monochrome (minimal)"]]} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10 }}>
        {roles.map((r) => (
          <Swatch key={r.role} hex={r.hex} sub={`${r.role} — ${r.use}`} />
        ))}
      </div>
      <div>
        <span className="field-label">Primary tints & shades</span>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(90px,1fr))", gap: 8 }}>
          {[0.75, 0.5, 0.25, 0, -0.25, -0.5].map((amt) => (
            <Swatch key={amt} hex={amt >= 0 ? mixHex(base, "#ffffff", amt) : mixHex(base, "#000000", -amt)}
              sub={amt === 0 ? "Base" : amt > 0 ? `+${amt * 100}% light` : `${amt * 100}% dark`} />
          ))}
        </div>
      </div>
      <p className="hint">Click any swatch to copy. Rough balance: 60% neutrals, 30% primary/secondary, 10% accent. Check text contrast with the Accessible Color Palette tool.</p>
      <OutputBlock text={`:root {\n${cssVars}\n}`} filename="brand-palette.css" copyLabel="Copy CSS variables" />
      <OutputBlock text={tokens} filename="design-tokens.json" copyLabel="Copy design tokens JSON" />
    </div>
  );
}

/* ───────────────────────── PDF tools ───────────────────────── */

function PdfPageCounter() {
  const [files, setFiles] = useState([]);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (list) => {
    setError(""); setRows(null);
    if (!list.length) return;
    setBusy(true);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const out = [];
      for (const file of list) {
        try {
          const buf = await checkPdfFile(file);
          const doc = await PDFDocument.load(buf, { ignoreEncryption: false });
          out.push({ name: file.name, size: file.size, pages: doc.getPageCount(), title: doc.getTitle() || "—", error: "" });
        } catch (e) {
          out.push({ name: file.name, size: file.size, pages: null, title: "—", error: pdfErrorText(e, file.name) });
        }
      }
      setRows(out);
    } catch (e) { setError(e.message); }
    setBusy(false);
  };
  const onFiles = (list) => { setFiles(list); run(list); };
  const total = rows ? rows.reduce((s, r) => s + (r.pages || 0), 0) : 0;
  const summary = rows ? rows.map((r) => `${r.name}\t${r.pages ?? "error"}\t${fileSize(r.size)}`).join("\n") + `\nTotal\t${total}` : "";
  return (
    <div className="widget">
      <FileDrop id="ppc-files" accept=".pdf,application/pdf" multiple files={files} onFiles={onFiles}
        label="Drop PDF files here or click to browse" hint="One or many — counted locally, never uploaded." />
      {files.length > 0 && bigFileWarn(files, 40) && <div className="note-box">{bigFileWarn(files, 40)}</div>}
      {busy && <p className="hint" aria-live="polite">Reading PDFs…</p>}
      <Err>{error}</Err>
      {rows && (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>File</th><th>Pages</th><th>Size</th><th>Title metadata</th></tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td>{r.name}{r.error && <div className="hint" role="alert">⚠️ {r.error}</div>}</td>
                    <td><strong>{r.pages ?? "—"}</strong></td>
                    <td>{fileSize(r.size)}</td>
                    <td>{r.title}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ResultGrid rows={[
            { value: total, label: "Total pages" },
            { value: rows.filter((r) => r.pages !== null).length, label: "Files counted" },
            { value: fileSize(rows.reduce((s, r) => s + r.size, 0)), label: "Combined size" },
          ]} />
          <div className="btn-row">
            <CopyButton text={summary} label="Copy summary" />
            <button type="button" className="btn secondary" onClick={() => { setFiles([]); setRows(null); }}>Clear</button>
          </div>
        </>
      )}
    </div>
  );
}

function PdfPageReordering() {
  const [file, setFile] = useState(null);
  const [order, setOrder] = useState([]); // original 0-based indexes, current order
  const [removed, setRemoved] = useState(new Set());
  const [thumbs, setThumbs] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const onFiles = async (list) => {
    const f = list && list[0];
    if (!f) return;
    setError(""); setStatus(""); setThumbs({}); setRemoved(new Set());
    setBusy(true);
    try {
      const buf = await checkPdfFile(f);
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(buf);
      const count = doc.getPageCount();
      setFile(f);
      setOrder(Array.from({ length: count }, (_, i) => i));
      // Thumbnails for first 60 pages (best-effort).
      try {
        const pdfjs = await loadPdfJs();
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
        const map = {};
        const limit = Math.min(count, 60);
        for (let p = 1; p <= limit; p++) {
          const page = await pdf.getPage(p);
          const viewport = page.getViewport({ scale: 0.28 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
          map[p - 1] = canvas.toDataURL("image/jpeg", 0.7);
        }
        setThumbs(map);
        if (count > 60) setStatus(`Thumbnails shown for the first 60 of ${count} pages; the rest still reorder normally.`);
      } catch { setStatus("Thumbnails could not be rendered; you can still reorder by page number."); }
    } catch (e) { setError(pdfErrorText(e, f.name)); setFile(null); setOrder([]); }
    setBusy(false);
  };
  const move = (pos, dir) => {
    const j = pos + dir;
    if (j < 0 || j >= order.length) return;
    const next = order.slice();
    [next[pos], next[j]] = [next[j], next[pos]];
    setOrder(next);
  };
  const toggleRemove = (origIdx) => {
    const next = new Set(removed);
    if (next.has(origIdx)) next.delete(origIdx); else next.add(origIdx);
    setRemoved(next);
  };
  const download = async () => {
    setError("");
    const keep = order.filter((i) => !removed.has(i));
    if (!keep.length) { setError("All pages are removed — restore at least one page before downloading."); return; }
    setBusy(true);
    try {
      const buf = await checkPdfFile(file);
      const { PDFDocument } = await import("pdf-lib");
      const src = await PDFDocument.load(buf);
      const out = await PDFDocument.create();
      const pages = await out.copyPages(src, keep);
      pages.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      downloadBlob(new Blob([bytes], { type: "application/pdf" }), `${baseName(file.name)}-reordered.pdf`);
      setStatus(`Downloaded ${keep.length}-page PDF in the new order.`);
    } catch (e) { setError(pdfErrorText(e, file.name)); }
    setBusy(false);
  };
  return (
    <div className="widget">
      <FileDrop id="ppr-file" accept=".pdf,application/pdf" files={file ? [file] : []} onFiles={onFiles}
        label="Drop a PDF here or click to browse" hint="Reordering happens locally — the file is never uploaded." />
      {file && bigFileWarn([file]) && <div className="note-box">{bigFileWarn([file])}</div>}
      {busy && <p className="hint" aria-live="polite">Working…</p>}
      <Err>{error}</Err>
      {status && <div className="note-box" role="status">{status}</div>}
      {order.length > 0 && (
        <>
          <div className="btn-row">
            <button type="button" className="btn secondary small" onClick={() => setOrder([...order].reverse())}>⇅ Reverse all pages</button>
            <button type="button" className="btn secondary small"
              onClick={() => { setOrder(Array.from({ length: order.length }, (_, i) => i)); setRemoved(new Set()); }}>Reset order</button>
          </div>
          <p className="hint">{order.length} pages · {removed.size} marked for removal · final document will have {order.length - removed.size} pages.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(132px,1fr))", gap: 12 }}>
            {order.map((origIdx, pos) => (
              <div key={origIdx} style={{
                border: "1px solid var(--border)", borderRadius: 12, padding: 8, textAlign: "center",
                opacity: removed.has(origIdx) ? 0.45 : 1, background: "var(--surface)",
              }}>
                {thumbs[origIdx]
                  ? <img src={thumbs[origIdx]} alt={`Original page ${origIdx + 1}`} style={{ width: "100%", borderRadius: 6, border: "1px solid var(--border)" }} />
                  : <div style={{ minHeight: 90, display: "grid", placeItems: "center", fontSize: "1.4rem" }}>📄</div>}
                <div className="hint" style={{ margin: "6px 0" }}>
                  Position {pos + 1} · was page {origIdx + 1}{removed.has(origIdx) ? " · removed" : ""}
                </div>
                <div className="btn-row" style={{ justifyContent: "center" }}>
                  <button type="button" className="btn secondary small" aria-label="Move earlier" onClick={() => move(pos, -1)}>←</button>
                  <button type="button" className="btn secondary small" aria-label="Move later" onClick={() => move(pos, 1)}>→</button>
                  <button type="button" className="btn secondary small" onClick={() => toggleRemove(origIdx)}>
                    {removed.has(origIdx) ? "Restore" : "Remove"}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="btn-row">
            <button type="button" className="btn" onClick={download} disabled={busy}>⬇ Download reordered PDF</button>
            <button type="button" className="btn secondary" onClick={() => { setFile(null); setOrder([]); setThumbs({}); setRemoved(new Set()); setStatus(""); }}>Clear</button>
          </div>
          <Note>Pages are copied unchanged (text stays selectable). Internal bookmarks/links may not survive reordering.</Note>
        </>
      )}
    </div>
  );
}

function PdfPageLabels() {
  const [file, setFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [ranges, setRanges] = useState([{ start: 1, style: "r", prefix: "", from: 1 }]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const onFiles = async (list) => {
    const f = list && list[0];
    if (!f) return;
    setError(""); setStatus("");
    try {
      const buf = await checkPdfFile(f);
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(buf);
      setFile(f);
      setPageCount(doc.getPageCount());
    } catch (e) { setError(pdfErrorText(e, f.name)); setFile(null); setPageCount(0); }
  };
  const update = (i, field, value) => setRanges(ranges.map((r, j) => (j === i ? { ...r, [field]: value } : r)));
  const download = async () => {
    setError(""); setStatus("");
    if (!file) { setError("Choose a PDF first."); return; }
    const sorted = ranges
      .map((r) => ({ start: Math.round(num(r.start)), style: r.style, prefix: r.prefix, from: Math.round(num(r.from)) || 1 }))
      .sort((a, b) => a.start - b.start);
    for (const r of sorted) {
      if (!Number.isFinite(r.start) || r.start < 1 || r.start > pageCount) {
        setError(`Range start page must be between 1 and ${pageCount}.`); return;
      }
      if (r.from < 1) { setError("Starting label number must be 1 or more."); return; }
    }
    if (new Set(sorted.map((r) => r.start)).size !== sorted.length) {
      setError("Two ranges start on the same page — merge them into one."); return;
    }
    setBusy(true);
    try {
      const buf = await checkPdfFile(file);
      const { PDFDocument, PDFName, PDFNumber, PDFString, PDFDict, PDFArray } = await import("pdf-lib");
      const doc = await PDFDocument.load(buf);
      const ctx = doc.context;
      const nums = PDFArray.withContext(ctx);
      sorted.forEach((r) => {
        nums.push(PDFNumber.of(r.start - 1));
        const dict = PDFDict.withContext(ctx);
        if (r.style !== "none") dict.set(PDFName.of("S"), PDFName.of(r.style));
        if (r.prefix) dict.set(PDFName.of("P"), PDFString.of(r.prefix));
        if (r.from !== 1) dict.set(PDFName.of("St"), PDFNumber.of(r.from));
        nums.push(ctx.register(dict));
      });
      const labels = PDFDict.withContext(ctx);
      labels.set(PDFName.of("Nums"), nums);
      doc.catalog.set(PDFName.of("PageLabels"), ctx.register(labels));
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes], { type: "application/pdf" }), `${baseName(file.name)}-labelled.pdf`);
      setStatus("Downloaded PDF with page labels. Open it in a reader — the page box should now show your labels (e.g. i, ii, 1, 2…).");
    } catch (e) { setError(pdfErrorText(e, file.name)); }
    setBusy(false);
  };
  return (
    <div className="widget">
      <FileDrop id="ppl-file" accept=".pdf,application/pdf" files={file ? [file] : []} onFiles={onFiles}
        label="Drop a PDF here or click to browse" hint="Labels are metadata — page content is untouched." />
      {file && <div className="note-box">{bigFileWarn([file]) || `📄 ${file.name} · ${fileSize(file.size)} · ${pageCount} pages`}</div>}
      <Err>{error}</Err>
      {status && <div className="success-box" role="status">{status}</div>}
      <div>
        <span className="field-label">Label ranges</span>
        <p className="hint">Example: range 1 starts at page 1 with lowercase roman (i, ii, iii…), range 2 starts at page 5 with decimal from 1 — classic front matter + body.</p>
        {ranges.map((r, i) => (
          <div className="row" key={i} style={{ marginBottom: 8 }}>
            <NumField id={`ppl-start-${i}`} label="Starts at page" value={r.start} onChange={(v) => update(i, "start", v)} min={1} step={1} />
            <SelectField id={`ppl-style-${i}`} label="Style" value={r.style} onChange={(v) => update(i, "style", v)}
              choices={[["D", "Decimal 1, 2, 3"], ["r", "Roman lower i, ii, iii"], ["R", "Roman upper I, II, III"], ["a", "Letters a, b, c"], ["A", "Letters A, B, C"], ["none", "Prefix only"]]} />
            <TextField id={`ppl-prefix-${i}`} label="Prefix (optional)" value={r.prefix} onChange={(v) => update(i, "prefix", v)} placeholder="A-" />
            <NumField id={`ppl-from-${i}`} label="First number" value={r.from} onChange={(v) => update(i, "from", v)} min={1} step={1} />
            <button type="button" className="btn secondary small" aria-label="Remove range"
              disabled={ranges.length <= 1}
              onClick={() => setRanges(ranges.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="btn secondary small"
          onClick={() => setRanges([...ranges, { start: "", style: "D", prefix: "", from: 1 }])}>＋ Add range</button>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={download} disabled={busy || !file}>
          {busy ? "Writing…" : "⬇ Download labelled PDF"}
        </button>
        <button type="button" className="btn secondary" onClick={() => setRanges([{ start: 1, style: "r", prefix: "", from: 1 }, { start: 5, style: "D", prefix: "", from: 1 }])}>
          Use front-matter example
        </button>
      </div>
      <Note>Some readers need “Use logical page numbers” enabled (Acrobat) to display labels instead of physical page counts.</Note>
    </div>
  );
}

function PdfBookmarkViewer() {
  const [file, setFile] = useState(null);
  const [outline, setOutline] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onFiles = async (list) => {
    const f = list && list[0];
    if (!f) return;
    setError(""); setOutline(null); setBusy(true);
    try {
      const buf = await checkPdfFile(f);
      const pdfjs = await loadPdfJs();
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
      const raw = await pdf.getOutline();
      setFile(f);
      if (!raw || !raw.length) { setOutline([]); setBusy(false); return; }
      const resolve = async (items) => {
        const out = [];
        for (const item of items) {
          let page = null;
          try {
            let dest = item.dest;
            if (typeof dest === "string") dest = await pdf.getDestination(dest);
            if (Array.isArray(dest) && dest[0]) {
              page = (await pdf.getPageIndex(dest[0])) + 1;
            }
          } catch { page = null; }
          out.push({ title: item.title || "(untitled)", page, items: item.items && item.items.length ? await resolve(item.items) : [] });
        }
        return out;
      };
      setOutline(await resolve(raw));
    } catch (e) { setError(pdfErrorText(e, f.name)); setFile(null); }
    setBusy(false);
  };
  const toText = (items, depth = 0) => items
    .map((it) => `${"  ".repeat(depth)}${it.title}${it.page ? ` — p. ${it.page}` : ""}`
      + (it.items.length ? `\n${toText(it.items, depth + 1)}` : ""))
    .join("\n");
  const countAll = (items) => items.reduce((s, it) => s + 1 + countAll(it.items), 0);
  const renderTree = (items, depth = 0) => (
    <ul style={{ margin: 0, paddingLeft: depth ? 22 : 18 }}>
      {items.map((it, i) => (
        <li key={i} style={{ margin: "4px 0" }}>
          {it.title} {it.page ? <span className="hint">— page {it.page}</span> : <span className="hint">(no destination)</span>}
          {it.items.length > 0 && renderTree(it.items, depth + 1)}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="widget">
      <FileDrop id="pbv-file" accept=".pdf,application/pdf" files={file ? [file] : []} onFiles={onFiles}
        label="Drop a PDF here or click to browse" hint="Outline is read locally with pdf.js." />
      {file && bigFileWarn([file]) && <div className="note-box">{bigFileWarn([file])}</div>}
      {busy && <p className="hint" aria-live="polite">Reading outline…</p>}
      <Err>{error}</Err>
      {outline && outline.length === 0 && (
        <div className="note-box" role="status">This PDF has no bookmark outline. Scanned documents and exports without heading styles usually have none — a printed table of contents page is content, not bookmark metadata.</div>
      )}
      {outline && outline.length > 0 && (
        <>
          <ResultGrid rows={[
            { value: countAll(outline), label: "Bookmarks" },
            { value: outline.length, label: "Top-level entries" },
          ]} />
          <div className="output-box" style={{ maxHeight: 460, overflow: "auto" }}>{renderTree(outline)}</div>
          <div className="btn-row">
            <button type="button" className="btn secondary" onClick={() => downloadText(toText(outline), `${baseName(file.name)}-outline.txt`)}>⬇ Download outline .txt</button>
            <button type="button" className="btn secondary" onClick={() => downloadText(JSON.stringify(outline, null, 2), `${baseName(file.name)}-outline.json`, "application/json")}>⬇ Download .json</button>
            <CopyButton text={toText(outline)} label="Copy outline" />
          </div>
        </>
      )}
    </div>
  );
}

function PdfRotationInspector() {
  const [file, setFile] = useState(null);
  const [pages, setPages] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const onFiles = async (list) => {
    const f = list && list[0];
    if (!f) return;
    setError(""); setStatus(""); setPages(null);
    try {
      const buf = await checkPdfFile(f);
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(buf);
      setFile(f);
      setPages(doc.getPages().map((p, i) => {
        const { width, height } = p.getSize();
        return { n: i + 1, rotation: p.getRotation().angle, width, height };
      }));
    } catch (e) { setError(pdfErrorText(e, f.name)); setFile(null); }
  };
  const applyFix = async (mode) => {
    setError(""); setStatus(""); setBusy(true);
    try {
      const buf = await checkPdfFile(file);
      const { PDFDocument, degrees } = await import("pdf-lib");
      const doc = await PDFDocument.load(buf);
      doc.getPages().forEach((p) => {
        if (mode === "reset") p.setRotation(degrees(0));
        else p.setRotation(degrees((p.getRotation().angle + 90) % 360));
      });
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes], { type: "application/pdf" }),
        `${baseName(file.name)}-${mode === "reset" ? "rotation-reset" : "rotated"}.pdf`);
      setStatus(mode === "reset"
        ? "Downloaded copy with all page rotations reset to 0°."
        : "Downloaded copy with every page rotated +90°.");
    } catch (e) { setError(pdfErrorText(e, file.name)); }
    setBusy(false);
  };
  const summary = pages ? [0, 90, 180, 270].map((r) => ({
    value: pages.filter((p) => p.rotation === r).length, label: `Pages at ${r}°`,
  })) : [];
  const mm = (pt) => (pt * 25.4 / 72).toFixed(0);
  return (
    <div className="widget">
      <FileDrop id="pri-file" accept=".pdf,application/pdf" files={file ? [file] : []} onFiles={onFiles}
        label="Drop a PDF here or click to browse" hint="Rotation flags are read locally with pdf-lib." />
      {file && bigFileWarn([file]) && <div className="note-box">{bigFileWarn([file])}</div>}
      <Err>{error}</Err>
      {status && <div className="success-box" role="status">{status}</div>}
      {pages && (
        <>
          <ResultGrid rows={[{ value: pages.length, label: "Total pages" }, ...summary]} />
          <div className="table-wrap" style={{ maxHeight: 420, overflow: "auto" }}>
            <table className="data-table">
              <thead><tr><th>Page</th><th>Rotation</th><th>Size (pt)</th><th>Size (mm)</th><th>Orientation</th></tr></thead>
              <tbody>
                {pages.map((p) => (
                  <tr key={p.n}>
                    <td>{p.n}</td>
                    <td><strong>{p.rotation}°</strong>{p.rotation !== 0 ? " ⚠️" : ""}</td>
                    <td>{Math.round(p.width)} × {Math.round(p.height)}</td>
                    <td>{mm(p.width)} × {mm(p.height)}</td>
                    <td>{p.width > p.height ? "Landscape" : p.width < p.height ? "Portrait" : "Square"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="btn-row">
            <button type="button" className="btn secondary" onClick={() => applyFix("reset")} disabled={busy}>⬇ Download with rotations reset to 0°</button>
            <button type="button" className="btn secondary" onClick={() => applyFix("rotate")} disabled={busy}>⬇ Download rotated +90°</button>
            <button type="button" className="btn secondary" onClick={() => { setFile(null); setPages(null); setStatus(""); }}>Clear</button>
          </div>
          <Note>Resetting changes only the rotation flag, not the drawn content. If a scan was captured sideways, rotate +90° (or reset then check) rather than assuming 0° is correct.</Note>
        </>
      )}
    </div>
  );
}

function PdfFormFieldViewer() {
  const [file, setFile] = useState(null);
  const [fields, setFields] = useState(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onFiles = async (list) => {
    const f = list && list[0];
    if (!f) return;
    setError(""); setFields(null); setBusy(true);
    try {
      const buf = await checkPdfFile(f);
      const lib = await import("pdf-lib");
      const doc = await lib.PDFDocument.load(buf);
      setFile(f);
      const form = doc.getForm();
      const out = form.getFields().map((field) => {
        let type = "Unknown", value = "", options = "";
        try {
          if (field instanceof lib.PDFTextField) { type = "Text"; value = field.getText() || ""; }
          else if (field instanceof lib.PDFCheckBox) { type = "Checkbox"; value = field.isChecked() ? "Checked" : "Unchecked"; }
          else if (field instanceof lib.PDFRadioGroup) { type = "Radio group"; value = field.getSelected() || ""; options = field.getOptions().join(", "); }
          else if (field instanceof lib.PDFDropdown) { type = "Dropdown"; value = field.getSelected().join(", "); options = field.getOptions().join(", "); }
          else if (field instanceof lib.PDFOptionList) { type = "Option list"; value = field.getSelected().join(", "); options = field.getOptions().join(", "); }
          else if (field instanceof lib.PDFSignature) { type = "Signature"; }
          else if (field instanceof lib.PDFButton) { type = "Button"; }
        } catch { /* keep defaults */ }
        let readOnly = false;
        try { readOnly = field.isReadOnly(); } catch { /* ignore */ }
        return { name: field.getName(), type, value, options, readOnly };
      });
      setFields(out);
    } catch (e) { setError(pdfErrorText(e, f.name)); setFile(null); }
    setBusy(false);
  };
  const visible = fields ? fields.filter((f) => f.name.toLowerCase().includes(filter.toLowerCase())) : [];
  const csv = fields ? ["name,type,value,options,readOnly",
    ...fields.map((f) => [f.name, f.type, f.value, f.options, f.readOnly]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n") : "";
  return (
    <div className="widget">
      <FileDrop id="pfv-file" accept=".pdf,application/pdf" files={file ? [file] : []} onFiles={onFiles}
        label="Drop a PDF form here or click to browse" hint="Fields are read locally with pdf-lib." />
      {file && bigFileWarn([file]) && <div className="note-box">{bigFileWarn([file])}</div>}
      {busy && <p className="hint" aria-live="polite">Reading form fields…</p>}
      <Err>{error}</Err>
      {fields && fields.length === 0 && (
        <div className="note-box" role="status">No fillable AcroForm fields found. This is likely a flat/print form (or an XFA form, which cannot be read here). Flat forms need fields created in a PDF editor before they can be filled programmatically.</div>
      )}
      {fields && fields.length > 0 && (
        <>
          <ResultGrid rows={[
            { value: fields.length, label: "Total fields" },
            { value: fields.filter((f) => f.value).length, label: "With values" },
            { value: fields.filter((f) => f.readOnly).length, label: "Read-only" },
          ]} />
          <TextField id="pfv-filter" label="Filter by field name" value={filter} onChange={setFilter} placeholder="e.g. email" />
          <div className="table-wrap" style={{ maxHeight: 440, overflow: "auto" }}>
            <table className="data-table">
              <thead><tr><th>Field name</th><th>Type</th><th>Current value</th><th>Options</th><th>Read-only</th></tr></thead>
              <tbody>
                {visible.map((f, i) => (
                  <tr key={i}><td><code>{f.name}</code></td><td>{f.type}</td><td>{f.value || "—"}</td>
                    <td>{f.options || "—"}</td><td>{f.readOnly ? "Yes" : "No"}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          {!visible.length && <p className="hint">No fields match “{filter}”.</p>}
          <div className="btn-row">
            <button type="button" className="btn secondary" onClick={() => downloadText(csv, `${baseName(file.name)}-fields.csv`, "text/csv;charset=utf-8")}>⬇ Download CSV</button>
            <button type="button" className="btn secondary" onClick={() => downloadText(JSON.stringify(fields, null, 2), `${baseName(file.name)}-fields.json`, "application/json")}>⬇ Download JSON</button>
            <button type="button" className="btn secondary" onClick={() => { setFile(null); setFields(null); setFilter(""); }}>Clear</button>
          </div>
        </>
      )}
    </div>
  );
}

function PdfBlankPageDetector() {
  const [file, setFile] = useState(null);
  const [coverage, setCoverage] = useState(null); // per-page ink %
  const [threshold, setThreshold] = useState(0.5);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [status, setStatus] = useState("");

  const onFiles = async (list) => {
    const f = list && list[0];
    if (!f) return;
    setError(""); setStatus(""); setCoverage(null); setBusy(true);
    try {
      const buf = await checkPdfFile(f);
      const pdfjs = await loadPdfJs();
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
      setFile(f);
      const out = [];
      for (let p = 1; p <= pdf.numPages; p++) {
        setProgress(`Scanning page ${p} of ${pdf.numPages}…`);
        const page = await pdf.getPage(p);
        const viewport = page.getViewport({ scale: 0.35 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.ceil(viewport.width));
        canvas.height = Math.max(1, Math.ceil(viewport.height));
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let ink = 0, total = 0;
        for (let i = 0; i < data.length; i += 16) { // sample every 4th pixel
          total++;
          if (data[i] < 235 || data[i + 1] < 235 || data[i + 2] < 235) ink++;
        }
        out.push(total ? (ink / total) * 100 : 0);
      }
      setCoverage(out);
      setProgress("");
    } catch (e) { setError(pdfErrorText(e, f.name)); setFile(null); setProgress(""); }
    setBusy(false);
  };
  const blankPages = coverage ? coverage.map((c, i) => (c < threshold ? i + 1 : null)).filter(Boolean) : [];
  const downloadClean = async () => {
    setError(""); setStatus("");
    if (!coverage) return;
    const keep = coverage.map((c, i) => (c >= threshold ? i : null)).filter((v) => v !== null);
    if (!keep.length) { setError("Every page is below the threshold — lower the sensitivity before downloading."); return; }
    setBusy(true);
    try {
      const buf = await checkPdfFile(file);
      const { PDFDocument } = await import("pdf-lib");
      const src = await PDFDocument.load(buf);
      const out = await PDFDocument.create();
      const pages = await out.copyPages(src, keep);
      pages.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      downloadBlob(new Blob([bytes], { type: "application/pdf" }), `${baseName(file.name)}-no-blanks.pdf`);
      setStatus(`Downloaded cleaned PDF: ${keep.length} pages kept, ${blankPages.length} blank page(s) removed.`);
    } catch (e) { setError(pdfErrorText(e, file.name)); }
    setBusy(false);
  };
  return (
    <div className="widget">
      <FileDrop id="pbd-file" accept=".pdf,application/pdf" files={file ? [file] : []} onFiles={onFiles}
        label="Drop a PDF here or click to browse" hint="Pages are rendered and measured locally." />
      {file && bigFileWarn([file]) && <div className="note-box">{bigFileWarn([file])}</div>}
      {progress && <p className="hint" aria-live="polite">{progress}</p>}
      <Err>{error}</Err>
      {status && <div className="success-box" role="status">{status}</div>}
      {coverage && (
        <>
          <div className="row">
            <SliderField id="pbd-threshold" label="Blank if ink coverage below" value={threshold}
              onChange={setThreshold} min={0.05} max={5} step={0.05} unit="%" />
          </div>
          <ResultGrid rows={[
            { value: coverage.length, label: "Total pages" },
            { value: blankPages.length, label: "Blank pages" },
            { value: coverage.length - blankPages.length, label: "Pages kept" },
          ]} />
          {blankPages.length > 0
            ? <div className="note-box" role="status">Blank pages detected: {blankPages.join(", ")}. Review the coverage table before removing — faint stamps or footer-only pages can score low.</div>
            : <div className="success-box" role="status">✅ No blank pages at this sensitivity.</div>}
          <div className="table-wrap" style={{ maxHeight: 380, overflow: "auto" }}>
            <table className="data-table">
              <thead><tr><th>Page</th><th>Ink coverage</th><th>Verdict</th></tr></thead>
              <tbody>
                {coverage.map((c, i) => (
                  <tr key={i}><td>{i + 1}</td><td>{c.toFixed(2)}%</td>
                    <td>{c < threshold ? "⬜ Blank" : "Content"}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="btn-row">
            <button type="button" className="btn" onClick={downloadClean} disabled={busy || !blankPages.length}>
              ⬇ Download without blank pages
            </button>
            <button type="button" className="btn secondary" onClick={() => { setFile(null); setCoverage(null); setStatus(""); }}>Clear</button>
          </div>
        </>
      )}
    </div>
  );
}

/* Word-level diff via LCS with a size cap. */
function wordDiff(aWords, bWords) {
  const n = aWords.length, m = bWords.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = aWords[i] === bWords[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const ops = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (aWords[i] === bWords[j]) { ops.push({ type: "same", text: aWords[i] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ type: "del", text: aWords[i] }); i++; }
    else { ops.push({ type: "add", text: bWords[j] }); j++; }
  }
  while (i < n) ops.push({ type: "del", text: aWords[i++] });
  while (j < m) ops.push({ type: "add", text: bWords[j++] });
  return { ops, common: dp[0][0] };
}

function DocumentComparison() {
  const [textA, setTextA] = useState("");
  const [textB, setTextB] = useState("");
  const [nameA, setNameA] = useState("");
  const [nameB, setNameB] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadDoc = async (file, setText, setName) => {
    if (!file) return;
    setError("");
    try {
      if (/\.pdf$/i.test(file.name) || file.type === "application/pdf") {
        const buf = await checkPdfFile(file);
        const pdfjs = await loadPdfJs();
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
        const parts = [];
        for (let p = 1; p <= pdf.numPages; p++) {
          const page = await pdf.getPage(p);
          const content = await page.getTextContent();
          parts.push(content.items.map((it) => it.str).join(" "));
        }
        const text = parts.join("\n").replace(/[ \t]+/g, " ").trim();
        if (!text) throw new Error(`No extractable text in “${file.name}” — it may be a scanned image PDF. OCR it first, then compare the text.`);
        setText(text);
      } else if (/\.(txt|md|csv|log)$/i.test(file.name) || file.type.startsWith("text/")) {
        setText(await file.text());
      } else {
        throw new Error(`“${file.name}” is not supported. Use a PDF, .txt or .md file, or paste the text.`);
      }
      setName(file.name);
      setResult(null);
    } catch (e) { setError(e.message); }
  };
  const compare = () => {
    setError(""); setResult(null);
    const aWords = textA.trim().split(/\s+/).filter(Boolean);
    const bWords = textB.trim().split(/\s+/).filter(Boolean);
    if (!aWords.length || !bWords.length) { setError("Both documents need text — paste or upload the original and the revised version."); return; }
    if (aWords.length > 20000 || bWords.length > 20000) {
      setError(`Documents are capped at 20,000 words each for browser performance (yours: ${aWords.length.toLocaleString()} and ${bWords.length.toLocaleString()}). Split into sections and compare those.`);
      return;
    }
    setBusy(true);
    // Let the busy state paint before the synchronous diff.
    setTimeout(() => {
      const { ops, common } = wordDiff(aWords, bWords);
      const added = ops.filter((o) => o.type === "add").length;
      const removed = ops.filter((o) => o.type === "del").length;
      const similarity = (2 * common) / (aWords.length + bWords.length) * 100;
      setResult({ ops, added, removed, similarity, aCount: aWords.length, bCount: bWords.length });
      setBusy(false);
    }, 30);
  };
  const sampleA = "The website package includes a five page design, mobile responsive layout and basic SEO setup. Delivery takes seven working days after content is received.";
  const sampleB = "The website package includes a seven page design, mobile responsive layout, basic SEO setup and one month of free support. Delivery takes ten working days after content is received.";
  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <FileDrop id="dc-file-a" accept=".pdf,.txt,.md,text/plain,application/pdf" files={[]}
            onFiles={(list) => loadDoc(list[0], setTextA, setNameA)}
            label="Original document (PDF/TXT)" hint={nameA || "…or paste below"} />
        </div>
        <div className="grow">
          <FileDrop id="dc-file-b" accept=".pdf,.txt,.md,text/plain,application/pdf" files={[]}
            onFiles={(list) => loadDoc(list[0], setTextB, setNameB)}
            label="Revised document (PDF/TXT)" hint={nameB || "…or paste below"} />
        </div>
      </div>
      <CodeArea id="dc-a" label={`Original text${nameA ? ` (${nameA})` : ""}`} value={textA} onChange={setTextA}
        placeholder="Paste the original document text…" rows={5} />
      <CodeArea id="dc-b" label={`Revised text${nameB ? ` (${nameB})` : ""}`} value={textB} onChange={setTextB}
        placeholder="Paste the revised document text…" rows={5} />
      <div className="btn-row">
        <button type="button" className="btn" onClick={compare} disabled={busy}>{busy ? "Comparing…" : "⚖️ Compare documents"}</button>
        <button type="button" className="btn secondary" onClick={() => { setTextA(sampleA); setTextB(sampleB); setNameA(""); setNameB(""); setError(""); setResult(null); }}>Load sample</button>
        <button type="button" className="btn secondary" onClick={() => { setTextA(""); setTextB(""); setNameA(""); setNameB(""); setResult(null); setError(""); }}>Clear</button>
      </div>
      <Err>{error}</Err>
      {result && (
        <>
          <ResultGrid rows={[
            { value: `${result.similarity.toFixed(1)}%`, label: "Similarity" },
            { value: result.aCount, label: "Original words" },
            { value: result.bCount, label: "Revised words" },
            { value: `+${result.added}`, label: "Words added" },
            { value: `−${result.removed}`, label: "Words removed" },
          ]} />
          <div className="output-box" style={{ lineHeight: 1.9, maxHeight: 460, overflow: "auto" }} aria-live="polite">
            {result.ops.slice(0, 4000).map((op, i) => (
              <span key={i} style={
                op.type === "add" ? { background: "rgba(34,197,94,.28)", borderRadius: 4, padding: "0 2px" }
                : op.type === "del" ? { background: "rgba(239,68,68,.25)", textDecoration: "line-through", borderRadius: 4, padding: "0 2px" }
                : undefined
              }>{op.text} </span>
            ))}
            {result.ops.length > 4000 && <span className="hint">…diff truncated for display ({result.ops.length} word operations total).</span>}
          </div>
          <p className="hint"><span style={{ background: "rgba(34,197,94,.28)", padding: "0 6px", borderRadius: 4 }}>Added</span>{" "}
            <span style={{ background: "rgba(239,68,68,.25)", textDecoration: "line-through", padding: "0 6px", borderRadius: 4 }}>Removed</span>{" "}
            Text only — formatting, layout and images are not compared.</p>
        </>
      )}
    </div>
  );
}

/* ───────────────────────── export map ───────────────────────── */

export const widgetsMasterA = {
  "json-schema-validator": JsonSchemaValidator,
  "json-to-typescript-generator": JsonToTypescript,
  "typescript-to-json-type-generator": TypescriptToJson,
  "graphql-query-formatter": GraphqlFormatter,
  "graphql-syntax-validator": GraphqlValidator,
  "xml-to-yaml-converter": XmlToYaml,
  "yaml-to-xml-converter": YamlToXml,
  "toml-to-json-converter": TomlToJson,
  "json-path-tester": JsonPathTester,
  "json-structure-explorer": JsonStructureExplorer,
  "regex-library": RegexLibrary,
  "url-parser": UrlParser,
  "url-query-parameter-editor": UrlQueryEditor,
  "http-status-code-reference": HttpStatusReference,
  "mime-type-lookup": MimeLookup,
  "unicode-inspector": UnicodeInspector,
  "string-escape-unescape": StringEscape,
  "css-specificity-calculator": CssSpecificity,
  "css-animation-generator": CssAnimationGenerator,
  "css-transform-generator": CssTransformGenerator,
  "css-filter-generator": CssFilterGenerator,
  "css-clip-path-generator": CssClipPathGenerator,
  "css-triangle-generator": CssTriangleGenerator,
  "css-loading-animation-generator": CssLoadingGenerator,
  "css-glassmorphism-generator": CssGlassmorphism,
  "css-neumorphism-generator": CssNeumorphism,
  "html-table-generator": HtmlTableGenerator,
  "markdown-table-generator": MarkdownTableGenerator,
  "image-palette-extractor": ImagePaletteExtractor,
  "dominant-color-detector": DominantColorDetector,
  "image-pixelate-tool": ImagePixelate,
  "image-border-generator": ImageBorder,
  "image-rounded-corners-tool": ImageRoundedCorners,
  "image-aspect-ratio-analyzer": ImageAspectRatio,
  "image-contact-sheet-generator": ImageContactSheet,
  "svg-path-viewer": SvgPathViewer,
  "svg-code-editor": SvgCodeEditor,
  "svg-to-data-uri-converter": SvgToDataUri,
  "css-pattern-generator": CssPatternGenerator,
  "accessible-color-palette-generator": AccessiblePalette,
  "brand-color-palette-generator": BrandPalette,
  "pdf-page-counter": PdfPageCounter,
  "pdf-page-reordering": PdfPageReordering,
  "pdf-page-label-generator": PdfPageLabels,
  "pdf-bookmark-viewer": PdfBookmarkViewer,
  "pdf-rotation-inspector": PdfRotationInspector,
  "pdf-form-field-viewer": PdfFormFieldViewer,
  "pdf-blank-page-detector": PdfBlankPageDetector,
  "document-comparison-tool": DocumentComparison,
};
