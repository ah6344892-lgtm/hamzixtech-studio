"use client";

// ─────────────────────────────────────────────────────────────
// HamzixTech Studio — widgets gap (44 tools)
// OCR/media, PDF, SEO/web, language, calculators, dev/design,
// device tests, generators. Client-side/free only: heavy libs are
// dynamic-imported (pdf-lib, heic2any, qrcode); Tesseract loads from
// CDN; a few tools call free public APIs and say so in their copy.
// ─────────────────────────────────────────────────────────────

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* ───────────────────────── shared helpers ───────────────────────── */

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};
function fmt(n, digits = 2) {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", { maximumFractionDigits: digits });
}
const money = (n) =>
  Number.isFinite(n)
    ? n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "—";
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

function NumField({ id, label, value, onChange, min, max, step = "any", suffix }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}{suffix ? ` (${suffix})` : ""}</label>
      <input
        id={id} type="number" inputMode="decimal" value={value}
        min={min} max={max} step={step}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
function TextField({ id, label, value, onChange, placeholder, type = "text" }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input
        id={id} type={type} value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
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

/* Drag/drop + click + paste file picker with name/size preview. */
function FilePicker({ id, accept, file, onFile, label = "Drop a file here or click to browse", hint }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const acceptFile = useCallback(
    (f) => { if (f) onFile(f); },
    [onFile]
  );
  useEffect(() => {
    const onPaste = (e) => {
      const f = e.clipboardData && e.clipboardData.files && e.clipboardData.files[0];
      if (f) acceptFile(f);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [acceptFile]);
  return (
    <div>
      <div
        className="drop-zone" role="button" tabIndex={0}
        aria-label={label}
        style={drag ? { outline: "2px dashed currentColor", outlineOffset: -6 } : undefined}
        onClick={() => inputRef.current && inputRef.current.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current && inputRef.current.click();
          }
        }}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          acceptFile(e.dataTransfer.files && e.dataTransfer.files[0]);
        }}
      >
        <div>{label}</div>
        {hint && <div className="hint">{hint}</div>}
        {file && (
          <div className="hint" aria-live="polite">
            📄 {file.name} · {fileSize(file.size)}
          </div>
        )}
      </div>
      <input
        ref={inputRef} id={id} type="file" accept={accept} hidden
        aria-label={label}
        onChange={(e) => {
          acceptFile(e.target.files && e.target.files[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/* Load an image file into an <img> + object URL (caller revokes). */
function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That image could not be opened. Try a JPG, PNG or WebP file."));
    };
    img.src = url;
  });
}
const canvasBlob = (canvas, type = "image/png", quality) =>
  new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not create the output image."))),
      type, quality
    )
  );

function ProgressBar({ value, label }) {
  const pctDone = Math.max(0, Math.min(100, Math.round(value || 0)));
  return (
    <div aria-live="polite">
      <div
        role="progressbar" aria-valuenow={pctDone} aria-valuemin={0} aria-valuemax={100}
        aria-label={label || "Progress"}
        style={{ height: 10, borderRadius: 6, background: "rgba(127,127,127,.25)", overflow: "hidden" }}
      >
        <div style={{ height: "100%", width: `${pctDone}%`, background: "currentColor", opacity: 0.55, transition: "width .25s" }} />
      </div>
      <div className="hint">{label ? `${label} ` : ""}{pctDone}%</div>
    </div>
  );
}

const apiError = (service) =>
  `Could not reach ${service}. Check your internet connection and try again — the free service may also be busy or rate-limiting requests.`;

/* ───────────────────────── OCR / media ───────────────────────── */

function loadTesseract() {
  if (typeof window !== "undefined" && window.Tesseract) return Promise.resolve(window.Tesseract);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
    s.integrity = "sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F";
    s.crossOrigin = "anonymous";
    s.onload = () =>
      window.Tesseract
        ? resolve(window.Tesseract)
        : reject(new Error("OCR engine loaded but did not initialise. Please retry."));
    s.onerror = () =>
      reject(new Error("Could not download the OCR engine from the CDN. Check your connection and try again."));
    document.head.appendChild(s);
  });
}

function ImageToTextOcr() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [lang, setLang] = useState("eng");
  const [text, setText] = useState("");
  const [progress, setProgress] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const workerRef = useRef(null);
  const cancelledRef = useRef(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => () => { if (workerRef.current) workerRef.current.terminate().catch(() => {}); }, []);

  const pick = (f) => {
    setFile(f); setText(""); setError(""); setStatus("");
    setPreview(URL.createObjectURL(f));
  };
  const run = async () => {
    if (!file) return;
    setError(""); setText(""); setProgress(0); setStatus("Loading OCR engine…");
    cancelledRef.current = false;
    try {
      const Tesseract = await loadTesseract();
      const worker = await Tesseract.createWorker(lang, 1, {
        logger: (m) => {
          if (m.status) setStatus(m.status.replace(/_/g, " "));
          if (typeof m.progress === "number") setProgress(m.progress * 100);
        },
      });
      workerRef.current = worker;
      if (cancelledRef.current) { await worker.terminate(); return; }
      const { data } = await worker.recognize(file);
      await worker.terminate();
      workerRef.current = null;
      if (cancelledRef.current) return;
      const out = (data.text || "").trim();
      setText(out);
      setStatus(out ? `Done — confidence about ${Math.round(data.confidence || 0)}%. Proofread before use.` : "");
      if (!out) setError("No text was recognised. Try a sharper, higher-contrast image with printed text.");
    } catch (e) {
      if (!cancelledRef.current) setError(e.message || "OCR failed. Please try another image.");
    } finally {
      setProgress(null);
      workerRef.current = null;
    }
  };
  const cancel = async () => {
    cancelledRef.current = true;
    setStatus("Cancelling…");
    if (workerRef.current) {
      try { await workerRef.current.terminate(); } catch { /* already gone */ }
      workerRef.current = null;
    }
    setProgress(null);
    setStatus("Cancelled.");
  };
  const busy = progress !== null;
  return (
    <div className="widget">
      <FilePicker id="ocr-file" accept="image/*" file={file} onFile={pick}
        label="Drop an image here, paste it, or click to browse"
        hint="Printed text works best. Your image never leaves this device." />
      {preview && <img className="preview-img" src={preview} alt="Image selected for OCR" />}
      <div className="row">
        <SelectField id="ocr-lang" label="Text language" value={lang} onChange={setLang}
          choices={[["eng", "English"], ["urd", "Urdu"], ["ara", "Arabic"], ["hin", "Hindi"], ["spa", "Spanish"], ["fra", "French"]]} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={run} disabled={!file || busy}>
          {busy ? "Recognising…" : "Extract text"}
        </button>
        {busy && <button type="button" className="btn secondary" onClick={cancel}>Cancel</button>}
        <button type="button" className="btn secondary small" disabled={busy}
          onClick={() => { setFile(null); setPreview(""); setText(""); setError(""); setStatus(""); }}>
          Clear
        </button>
      </div>
      {busy && <ProgressBar value={progress} label={status} />}
      {!busy && status && <div className="success-box" role="status">{status}</div>}
      {error && <div className="error-box" role="alert">{error}</div>}
      <div>
        <label className="field-label" htmlFor="ocr-out">Recognised text</label>
        <textarea id="ocr-out" value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Extracted text will appear here — you can edit it before copying." rows={8} />
      </div>
      <div className="btn-row">
        <CopyButton text={text} label="Copy text" />
        <button type="button" className="btn secondary small" disabled={!text}
          onClick={() => downloadText(text, `${baseName(file && file.name)}-text.txt`)}>
          ⬇ Download .txt
        </button>
        {text && <span className="hint">{text.length.toLocaleString()} characters</span>}
      </div>
      <p className="hint">Accuracy note: clean printed text works well; handwriting, blur and decorative fonts will produce errors. The OCR engine downloads from a CDN on first use.</p>
    </div>
  );
}

function TextToSpeech() {
  const [text, setText] = useState("Welcome to HamzixTech Studio. Type or paste any text here and press Speak to hear it read aloud.");
  const [voices, setVoices] = useState([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [state, setState] = useState("idle"); // idle | speaking | paused
  const [error, setError] = useState("");
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!supported) return undefined;
    const load = () => {
      const vs = window.speechSynthesis.getVoices();
      setVoices(vs);
      setVoiceURI((cur) => cur || (vs.find((v) => v.default) || vs[0] || {}).voiceURI || "");
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const speak = () => {
    if (!supported || !text.trim()) return;
    setError("");
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = voices.find((x) => x.voiceURI === voiceURI);
    if (v) u.voice = v;
    u.rate = rate; u.pitch = pitch; u.volume = volume;
    u.onend = () => setState("idle");
    u.onerror = (e) => {
      setState("idle");
      if (e.error !== "canceled" && e.error !== "interrupted")
        setError("Speech playback failed in this browser. Try a shorter text or another voice.");
    };
    window.speechSynthesis.speak(u);
    setState("speaking");
  };
  if (!supported)
    return <div className="widget"><div className="error-box" role="alert">Your browser does not support speech synthesis. Try Chrome, Edge or Safari.</div></div>;
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="tts-text">Text to read aloud</label>
        <textarea id="tts-text" value={text} rows={6} onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste text here…" />
        <div className="hint">{text.length.toLocaleString()} characters</div>
      </div>
      <div className="row">
        <SelectField id="tts-voice" label="Voice" value={voiceURI} onChange={setVoiceURI}
          choices={voices.length ? voices.map((v) => [v.voiceURI, `${v.name} (${v.lang})`]) : [["", "Default voice"]]} />
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="tts-rate">Rate: {rate.toFixed(2)}×</label>
          <input id="tts-rate" type="range" min="0.5" max="2" step="0.05" value={rate}
            onChange={(e) => setRate(parseFloat(e.target.value))} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="tts-pitch">Pitch: {pitch.toFixed(2)}</label>
          <input id="tts-pitch" type="range" min="0.5" max="2" step="0.05" value={pitch}
            onChange={(e) => setPitch(parseFloat(e.target.value))} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="tts-vol">Volume: {Math.round(volume * 100)}%</label>
          <input id="tts-vol" type="range" min="0" max="1" step="0.05" value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))} />
        </div>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={speak} disabled={!text.trim()}>▶ Speak</button>
        <button type="button" className="btn secondary" disabled={state !== "speaking"}
          onClick={() => { window.speechSynthesis.pause(); setState("paused"); }}>⏸ Pause</button>
        <button type="button" className="btn secondary" disabled={state !== "paused"}
          onClick={() => { window.speechSynthesis.resume(); setState("speaking"); }}>⏵ Resume</button>
        <button type="button" className="btn secondary"
          onClick={() => { window.speechSynthesis.cancel(); setState("idle"); }}>⏹ Stop</button>
        <button type="button" className="btn secondary small" onClick={() => setText("")} disabled={!text}>Clear</button>
      </div>
      <p className="hint">Voices come from your device/browser. Very long texts may be cut off by some browsers — read a few paragraphs at a time.</p>
    </div>
  );
}

function SpeechToText() {
  const [lang, setLang] = useState("en-US");
  const [continuous, setContinuous] = useState(true);
  const [finalText, setFinalText] = useState("");
  const [interim, setInterim] = useState("");
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const recRef = useRef(null);
  const wantRef = useRef(false);
  const SR = typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

  const stop = useCallback(() => {
    wantRef.current = false;
    if (recRef.current) {
      try { recRef.current.stop(); } catch { /* not running */ }
    }
    setListening(false);
    setInterim("");
  }, []);
  useEffect(() => () => {
    wantRef.current = false;
    if (recRef.current) { try { recRef.current.abort(); } catch { /* noop */ } }
  }, []);

  const start = () => {
    if (!SR) return;
    setError("");
    const rec = new SR();
    rec.lang = lang;
    rec.continuous = continuous;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let interimNow = "";
      let finalNow = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalNow += r[0].transcript;
        else interimNow += r[0].transcript;
      }
      if (finalNow)
        setFinalText((t) => (t ? `${t.replace(/\s+$/, "")} ` : "") + finalNow.trim());
      setInterim(interimNow);
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed")
        setError("Microphone access was blocked. Allow microphone permission for this site in your browser settings, then try again.");
      else if (e.error === "no-speech")
        setError("No speech was heard. Move closer to the microphone and try again.");
      else if (e.error !== "aborted")
        setError(`Speech recognition error: ${e.error}. Check your connection — Chrome recognition needs internet.`);
      if (e.error === "not-allowed") { wantRef.current = false; setListening(false); }
    };
    rec.onend = () => {
      if (wantRef.current && continuous) {
        try { rec.start(); return; } catch { /* fall through */ }
      }
      setListening(false);
      setInterim("");
    };
    recRef.current = rec;
    wantRef.current = true;
    try {
      rec.start();
      setListening(true);
    } catch {
      setError("Could not start speech recognition. Please try again.");
    }
  };

  if (!SR)
    return (
      <div className="widget">
        <div className="error-box" role="alert">
          Your browser does not support the Web Speech recognition API. Please use Chrome or Edge on desktop/Android for voice typing.
        </div>
      </div>
    );
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="stt-lang" label="Speaking language" value={lang} onChange={setLang}
          choices={[["en-US", "English (US)"], ["en-GB", "English (UK)"], ["ur-PK", "Urdu (Pakistan)"], ["hi-IN", "Hindi"], ["ar-SA", "Arabic"], ["es-ES", "Spanish"], ["fr-FR", "French"]]} />
        <div className="grow">
          <label className="field-label" htmlFor="stt-cont">Mode</label>
          <label>
            <input id="stt-cont" type="checkbox" checked={continuous}
              onChange={(e) => setContinuous(e.target.checked)} /> Continuous dictation
          </label>
        </div>
      </div>
      <div className="btn-row">
        {!listening
          ? <button type="button" className="btn" onClick={start}>🎙️ Start listening</button>
          : <button type="button" className="btn" onClick={stop}>⏹ Stop</button>}
        <button type="button" className="btn secondary small"
          onClick={() => { setFinalText(""); setInterim(""); setError(""); }} disabled={!finalText && !interim}>
          Clear
        </button>
        {listening && <span className="hint" role="status">● Listening… speak now</span>}
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div>
        <label className="field-label" htmlFor="stt-out">Transcript</label>
        <textarea id="stt-out" rows={7} value={finalText}
          onChange={(e) => setFinalText(e.target.value)}
          placeholder="Your dictated text will appear here. You can edit it freely." />
        {interim && <div className="hint" aria-live="polite">Hearing: {interim}</div>}
      </div>
      <div className="btn-row">
        <CopyButton text={finalText} label="Copy transcript" />
        <button type="button" className="btn secondary small" disabled={!finalText}
          onClick={() => downloadText(finalText, "transcript.txt")}>⬇ Download .txt</button>
      </div>
      <p className="hint">Privacy note: this page stores nothing, but Chrome may send audio to Google's servers for recognition. Do not dictate passwords or secrets.</p>
    </div>
  );
}

function HeicToJpg() {
  const [file, setFile] = useState(null);
  const [format, setFormat] = useState("image/jpeg");
  const [quality, setQuality] = useState(0.9);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null); // {url, blob, name}
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  const convert = async () => {
    if (!file) return;
    setBusy(true); setError("");
    try {
      const mod = await import("heic2any");
      const heic2any = mod.default || mod;
      const out = await heic2any({ blob: file, toType: format, quality });
      const blob = Array.isArray(out) ? out[0] : out;
      const ext = format === "image/png" ? "png" : "jpg";
      setResult({ url: URL.createObjectURL(blob), blob, name: `${baseName(file.name)}.${ext}` });
    } catch (e) {
      setError("Conversion failed. Make sure the file is a genuine HEIC/HEIF photo — very large images can also run out of memory on phones. Try on a computer for big files.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="widget">
      <FilePicker id="heic-file" accept=".heic,.heif,image/heic,image/heif" file={file}
        onFile={(f) => { setFile(f); setResult(null); setError(""); }}
        label="Drop a HEIC photo here or click to browse"
        hint="Converted locally — your photo is never uploaded." />
      <div className="row">
        <SelectField id="heic-format" label="Output format" value={format} onChange={setFormat}
          choices={[["image/jpeg", "JPG (smaller, best for sharing)"], ["image/png", "PNG (lossless, larger)"]]} />
        {format === "image/jpeg" && (
          <div className="grow">
            <label className="field-label" htmlFor="heic-q">JPG quality: {Math.round(quality * 100)}%</label>
            <input id="heic-q" type="range" min="0.5" max="1" step="0.05" value={quality}
              onChange={(e) => setQuality(parseFloat(e.target.value))} />
          </div>
        )}
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={convert} disabled={!file || busy}>
          {busy ? "Converting…" : "Convert"}
        </button>
        {result && (
          <button type="button" className="btn secondary"
            onClick={() => downloadBlob(result.blob, result.name)}>
            ⬇ Download {result.name} ({fileSize(result.blob.size)})
          </button>
        )}
        <button type="button" className="btn secondary small" disabled={busy}
          onClick={() => { setFile(null); setResult(null); setError(""); }}>Clear</button>
      </div>
      {busy && <ProgressBar value={60} label="Decoding HEIC…" />}
      {result && <img className="preview-img" src={result.url} alt="Converted photo preview" />}
    </div>
  );
}

/* Minimal JPEG EXIF (APP1/TIFF) reader: IFD0 + Exif IFD + GPS presence. */
function parseExif(buffer) {
  const view = new DataView(buffer);
  if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8)
    return { error: "not-jpeg" };
  let offset = 2;
  while (offset + 4 <= view.byteLength) {
    const marker = view.getUint16(offset);
    if ((marker & 0xff00) !== 0xff00) break;
    const size = view.getUint16(offset + 2);
    if (marker === 0xffe1 && size > 8) {
      const sig = String.fromCharCode(
        view.getUint8(offset + 4), view.getUint8(offset + 5),
        view.getUint8(offset + 6), view.getUint8(offset + 7));
      if (sig === "Exif") return readTiff(view, offset + 10);
    }
    if (marker === 0xffda) break; // start of scan
    offset += 2 + size;
  }
  return { tags: [], gps: false, none: true };
}
function readTiff(view, start) {
  const le = view.getUint16(start) === 0x4949;
  const u16 = (o) => view.getUint16(o, le);
  const u32 = (o) => view.getUint32(o, le);
  if (u16(start + 2) !== 42) return { tags: [], gps: false, none: true };
  const NAMES = {
    0x010f: "Camera make", 0x0110: "Camera model", 0x0112: "Orientation",
    0x011a: "X resolution", 0x011b: "Y resolution", 0x0131: "Software",
    0x0132: "Date/time (file)", 0x013b: "Artist", 0x829a: "Exposure time",
    0x829d: "F-number", 0x8827: "ISO", 0x9003: "Date/time original",
    0x9004: "Date/time digitised", 0xa002: "Pixel width", 0xa003: "Pixel height",
    0xa405: "Focal length (35mm eq.)", 0x920a: "Focal length",
  };
  const typeSize = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
  const readValue = (entry) => {
    const type = u16(entry + 2);
    const count = u32(entry + 4);
    const total = (typeSize[type] || 1) * count;
    const dataOff = total <= 4 ? entry + 8 : start + u32(entry + 8);
    if (dataOff + total > view.byteLength) return null;
    if (type === 2) {
      let s = "";
      for (let i = 0; i < count; i++) {
        const c = view.getUint8(dataOff + i);
        if (c === 0) break;
        s += String.fromCharCode(c);
      }
      return s.trim();
    }
    if (type === 3) return u16(dataOff);
    if (type === 4 || type === 9) return u32(dataOff);
    if (type === 5 || type === 10) {
      const n = u32(dataOff); const d = u32(dataOff + 4);
      return d ? Math.round((n / d) * 1000) / 1000 : null;
    }
    return null;
  };
  const tags = [];
  let gps = false;
  const readIfd = (ifdOff, depth) => {
    if (!ifdOff || depth > 3) return;
    const abs = start + ifdOff;
    if (abs + 2 > view.byteLength) return;
    const count = u16(abs);
    for (let i = 0; i < count; i++) {
      const entry = abs + 2 + i * 12;
      if (entry + 12 > view.byteLength) break;
      const tag = u16(entry);
      if (tag === 0x8769) { readIfd(u32(entry + 8), depth + 1); continue; }
      if (tag === 0x8825) { gps = true; continue; }
      if (NAMES[tag]) {
        const v = readValue(entry);
        if (v !== null && v !== "") tags.push({ name: NAMES[tag], value: String(v) });
      }
    }
  };
  readIfd(u32(start + 4), 0);
  return { tags, gps, none: tags.length === 0 && !gps };
}

function ExifViewerRemover() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [info, setInfo] = useState(null);
  const [format, setFormat] = useState("image/jpeg");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const pick = async (f) => {
    setFile(f); setError(""); setDone(""); setInfo(null);
    setPreview(URL.createObjectURL(f));
    try {
      const buf = await f.arrayBuffer();
      setInfo(parseExif(buf));
    } catch {
      setInfo({ tags: [], gps: false, none: true });
    }
  };
  const strip = async () => {
    if (!file) return;
    setBusy(true); setError(""); setDone("");
    try {
      let bmp = null;
      try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); } catch { bmp = null; }
      const src = bmp || (await loadImageFile(file)).img;
      const w = bmp ? bmp.width : src.naturalWidth;
      const h = bmp ? bmp.height : src.naturalHeight;
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      canvas.getContext("2d").drawImage(src, 0, 0, w, h);
      if (bmp) bmp.close();
      const blob = await canvasBlob(canvas, format, 0.92);
      const ext = format === "image/png" ? "png" : "jpg";
      downloadBlob(blob, `${baseName(file.name)}-clean.${ext}`);
      setDone(`Clean copy downloaded (${fileSize(blob.size)}). Metadata removed by re-encoding.`);
    } catch (e) {
      setError(e.message || "Could not process that image. Try a JPG or PNG file.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="widget">
      <FilePicker id="exif-file" accept="image/*" file={file} onFile={pick}
        label="Drop a photo here, paste it, or click to browse"
        hint="EXIF reading works for JPEG. Everything stays on your device." />
      {preview && <img className="preview-img" src={preview} alt="Selected photo preview" />}
      {info && info.error === "not-jpeg" && (
        <div className="note-box">This is not a JPEG, so EXIF tags cannot be read. You can still download a re-encoded clean copy below.</div>
      )}
      {info && !info.error && info.none && (
        <div className="success-box" role="status">No EXIF metadata found in this file. It may already be clean.</div>
      )}
      {info && info.gps && (
        <div className="error-box" role="alert">⚠️ This photo contains GPS/location metadata. Remove it before sharing publicly.</div>
      )}
      {info && info.tags && info.tags.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Tag</th><th>Value</th></tr></thead>
            <tbody>
              {info.tags.map((tRow, i) => (
                <tr key={i}><td>{tRow.name}</td><td>{tRow.value}</td></tr>
              ))}
              {info.gps && <tr><td>GPS location</td><td>Present (coordinates not displayed)</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      <div className="row">
        <SelectField id="exif-format" label="Clean copy format" value={format} onChange={setFormat}
          choices={[["image/jpeg", "JPG (high quality)"], ["image/png", "PNG (lossless, larger)"]]} />
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {done && <div className="success-box" role="status">{done}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={strip} disabled={!file || busy}>
          {busy ? "Cleaning…" : "⬇ Download clean copy (no metadata)"}
        </button>
        <button type="button" className="btn secondary small" disabled={busy}
          onClick={() => { setFile(null); setPreview(""); setInfo(null); setError(""); setDone(""); }}>Clear</button>
      </div>
      <p className="hint">Honest note: this viewer shows common readable tags; maker-specific data may exist but is not listed. The clean copy is re-encoded, which removes the metadata block (JPG is slightly recompressed).</p>
    </div>
  );
}

function ImageSplitter() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [dims, setDims] = useState(null);
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [pieces, setPieces] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const imgRef = useRef(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => () => pieces.forEach((p) => URL.revokeObjectURL(p.url)), [pieces]);

  const pick = async (f) => {
    setFile(f); setError(""); setPieces([]);
    try {
      const { img, url } = await loadImageFile(f);
      imgRef.current = img;
      setPreview(url);
      setDims({ w: img.naturalWidth, h: img.naturalHeight });
    } catch (e) {
      setError(e.message);
    }
  };
  const split = async () => {
    const img = imgRef.current;
    if (!img) return;
    const r = Math.max(1, Math.min(10, Math.round(num(rows) || 1)));
    const c = Math.max(1, Math.min(10, Math.round(num(cols) || 1)));
    if (r * c < 2) { setError("Choose at least 2 pieces (for example 3×1 or 3×3)."); return; }
    setBusy(true); setError("");
    try {
      const out = [];
      for (let i = 0; i < r; i++) {
        for (let j = 0; j < c; j++) {
          const x0 = Math.round((j * img.naturalWidth) / c);
          const x1 = Math.round(((j + 1) * img.naturalWidth) / c);
          const y0 = Math.round((i * img.naturalHeight) / r);
          const y1 = Math.round(((i + 1) * img.naturalHeight) / r);
          const canvas = document.createElement("canvas");
          canvas.width = x1 - x0; canvas.height = y1 - y0;
          canvas.getContext("2d").drawImage(img, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0);
          const blob = await canvasBlob(canvas, "image/png");
          out.push({
            blob, url: URL.createObjectURL(blob),
            name: `${baseName(file.name)}-piece-${i * c + j + 1}-of-${r * c}.png`,
            label: `Piece ${i * c + j + 1} (row ${i + 1}, col ${j + 1})`,
          });
        }
      }
      setPieces(out);
    } catch (e) {
      setError(e.message || "Splitting failed. The image may be too large for this device.");
    } finally {
      setBusy(false);
    }
  };
  const downloadAll = () => {
    pieces.forEach((p, i) => setTimeout(() => downloadBlob(p.blob, p.name), i * 350));
  };
  return (
    <div className="widget">
      <FilePicker id="split-file" accept="image/*" file={file} onFile={pick}
        label="Drop an image here, paste it, or click to browse"
        hint="Pieces are exported as full-resolution PNGs." />
      {dims && <div className="hint">Image size: {dims.w} × {dims.h}px</div>}
      <div className="row">
        <NumField id="split-rows" label="Rows" value={rows} onChange={setRows} min={1} max={10} step={1} />
        <NumField id="split-cols" label="Columns" value={cols} onChange={setCols} min={1} max={10} step={1} />
      </div>
      {preview && (
        <div style={{ position: "relative", maxWidth: 520 }}>
          <img className="preview-img" src={preview} alt="Image to split, with grid preview" style={{ display: "block", width: "100%" }} />
          <div aria-hidden="true" style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            backgroundImage:
              "linear-gradient(to right, rgba(255,60,60,.8) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,60,60,.8) 1px, transparent 1px)",
            backgroundSize: `${100 / Math.max(1, num(cols) || 1)}% ${100 / Math.max(1, num(rows) || 1)}%`,
          }} />
        </div>
      )}
      {error && <div className="error-box" role="alert">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={split} disabled={!file || busy}>
          {busy ? "Splitting…" : "Split image"}
        </button>
        {pieces.length > 0 && (
          <button type="button" className="btn secondary" onClick={downloadAll}>
            ⬇ Download all {pieces.length} pieces
          </button>
        )}
        <button type="button" className="btn secondary small" disabled={busy}
          onClick={() => { setFile(null); setPreview(""); setDims(null); setPieces([]); setError(""); }}>Clear</button>
      </div>
      {pieces.length > 0 && (
        <div>
          <p className="hint">Pieces are numbered in reading order. For an Instagram profile grid, upload them in reverse order. Your browser may ask permission for multiple downloads.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(120px,1fr))", gap: 10 }}>
            {pieces.map((p) => (
              <figure key={p.name} style={{ margin: 0 }}>
                <img src={p.url} alt={p.label} style={{ width: "100%", display: "block", borderRadius: 6 }} />
                <figcaption className="hint">{p.label} · {fileSize(p.blob.size)}</figcaption>
                <button type="button" className="btn secondary small"
                  onClick={() => downloadBlob(p.blob, p.name)}>⬇ Download</button>
              </figure>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── PDF tools ───────────────────────── */

async function loadPdfLib() {
  return import("pdf-lib");
}
async function openPdf(file, ignoreEncryption = false) {
  const { PDFDocument } = await loadPdfLib();
  const bytes = await file.arrayBuffer();
  return PDFDocument.load(bytes, { ignoreEncryption });
}
const pdfError = (e) =>
  /encrypt|password/i.test(e && e.message || "")
    ? "This PDF is password-protected/encrypted and could not be opened. Remove its password first, then try again."
    : "That PDF could not be opened. It may be corrupted or use unsupported security. Try another file.";

function SignPdf() {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastRef = useRef(null);
  const [hasSig, setHasSig] = useState(false);
  const [file, setFile] = useState(null);
  const [pageCount, setPageCount] = useState(null);
  const [page, setPage] = useState(1);
  const [position, setPosition] = useState("bottom-right");
  const [widthPct, setWidthPct] = useState(30);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const pos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  };
  const startDraw = (e) => {
    e.preventDefault();
    canvasRef.current.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    lastRef.current = pos(e);
  };
  const moveDraw = (e) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    const p = pos(e);
    ctx.strokeStyle = "#111";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(lastRef.current.x, lastRef.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    lastRef.current = p;
    setHasSig(true);
  };
  const endDraw = () => { drawingRef.current = false; };
  const clearSig = () => {
    const c = canvasRef.current;
    c.getContext("2d").clearRect(0, 0, c.width, c.height);
    setHasSig(false);
  };
  const pick = async (f) => {
    setFile(f); setError(""); setDone(""); setPageCount(null);
    try {
      const doc = await openPdf(f);
      setPageCount(doc.getPageCount());
      setPage(doc.getPageCount());
    } catch (e) {
      setError(pdfError(e));
    }
  };
  const sign = async () => {
    if (!file || !hasSig) return;
    setBusy(true); setError(""); setDone("");
    try {
      const doc = await openPdf(file);
      const pages = doc.getPages();
      const idx = Math.max(0, Math.min(pages.length - 1, (Math.round(num(page)) || 1) - 1));
      const target = pages[idx];
      const { width: pw, height: ph } = target.getSize();
      const pngBlob = await canvasBlob(canvasRef.current, "image/png");
      const png = await doc.embedPng(await pngBlob.arrayBuffer());
      const w = (pw * Math.max(5, Math.min(90, num(widthPct) || 30))) / 100;
      const h = (png.height / png.width) * w;
      const margin = 36;
      const spots = {
        "bottom-right": [pw - w - margin, margin],
        "bottom-left": [margin, margin],
        "bottom-center": [(pw - w) / 2, margin],
        "top-right": [pw - w - margin, ph - h - margin],
        "top-left": [margin, ph - h - margin],
        center: [(pw - w) / 2, (ph - h) / 2],
      };
      const [x, y] = spots[position] || spots["bottom-right"];
      target.drawImage(png, { x, y, width: w, height: h });
      const out = await doc.save();
      downloadBlob(new Blob([out], { type: "application/pdf" }), `${baseName(file.name)}-signed.pdf`);
      setDone(`Signed PDF downloaded (signature on page ${idx + 1} of ${pages.length}).`);
    } catch (e) {
      setError(pdfError(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="widget">
      <div>
        <span className="field-label">1. Draw your signature</span>
        <canvas ref={canvasRef} width={640} height={200}
          aria-label="Signature drawing pad. Draw with mouse or finger."
          style={{ width: "100%", maxWidth: 640, height: 160, border: "1px dashed rgba(127,127,127,.6)", borderRadius: 8, touchAction: "none", background: "rgba(127,127,127,.06)", cursor: "crosshair" }}
          onPointerDown={startDraw} onPointerMove={moveDraw}
          onPointerUp={endDraw} onPointerCancel={endDraw} />
        <div className="btn-row">
          <button type="button" className="btn secondary small" onClick={clearSig} disabled={!hasSig}>Clear signature</button>
          {!hasSig && <span className="hint">Draw above with mouse or finger.</span>}
        </div>
      </div>
      <span className="field-label">2. Choose the PDF</span>
      <FilePicker id="sign-file" accept="application/pdf,.pdf" file={file} onFile={pick}
        label="Drop a PDF here or click to browse"
        hint="Processed locally — your document is never uploaded." />
      {pageCount && <div className="hint">This PDF has {pageCount} page{pageCount === 1 ? "" : "s"}.</div>}
      <div className="row">
        <NumField id="sign-page" label="Page number" value={page} onChange={setPage} min={1} step={1} />
        <SelectField id="sign-pos" label="Position" value={position} onChange={setPosition}
          choices={[["bottom-right", "Bottom right"], ["bottom-left", "Bottom left"], ["bottom-center", "Bottom centre"], ["top-right", "Top right"], ["top-left", "Top left"], ["center", "Centre"]]} />
        <div className="grow">
          <label className="field-label" htmlFor="sign-w">Signature width: {widthPct}% of page</label>
          <input id="sign-w" type="range" min="10" max="60" step="1" value={widthPct}
            onChange={(e) => setWidthPct(parseInt(e.target.value, 10))} />
        </div>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {done && <div className="success-box" role="status">{done}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={sign} disabled={!file || !hasSig || busy}>
          {busy ? "Signing…" : "Sign & download PDF"}
        </button>
      </div>
      <p className="hint">This stamps an image of your signature; it is not a certificate-based digital signature. Check recipient requirements for regulated documents.</p>
    </div>
  );
}

function AddPageNumbersPdf() {
  const [file, setFile] = useState(null);
  const [position, setPosition] = useState("bottom-center");
  const [format, setFormat] = useState("plain");
  const [start, setStart] = useState(1);
  const [fontSize, setFontSize] = useState(11);
  const [skipFirst, setSkipFirst] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const run = async () => {
    if (!file) return;
    setBusy(true); setError(""); setDone(""); setProgress(5);
    try {
      const { StandardFonts, rgb } = await loadPdfLib();
      const doc = await openPdf(file);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const startNum = Math.round(num(start)) || 1;
      const size = Math.max(6, Math.min(36, num(fontSize) || 11));
      pages.forEach((page, i) => {
        if (skipFirst && i === 0) return;
        const n = startNum + i - (skipFirst ? 1 : 0);
        const total = startNum + pages.length - 1 - (skipFirst ? 1 : 0);
        const label = format === "page" ? `Page ${n}` : format === "of" ? `${n} of ${total}` : `${n}`;
        const { width, height } = page.getSize();
        const tw = font.widthOfTextAtSize(label, size);
        const margin = 28;
        const x = position.endsWith("left") ? margin
          : position.endsWith("right") ? width - tw - margin
          : (width - tw) / 2;
        const y = position.startsWith("top") ? height - margin : margin - size / 2;
        page.drawText(label, { x, y, size, font, color: rgb(0.25, 0.25, 0.25) });
        setProgress(Math.round(((i + 1) / pages.length) * 90) + 5);
      });
      const out = await doc.save();
      downloadBlob(new Blob([out], { type: "application/pdf" }), `${baseName(file.name)}-numbered.pdf`);
      setDone(`Page numbers added to ${pages.length} page${pages.length === 1 ? "" : "s"} and downloaded.`);
    } catch (e) {
      setError(pdfError(e));
    } finally {
      setBusy(false); setProgress(null);
    }
  };
  return (
    <div className="widget">
      <FilePicker id="pn-file" accept="application/pdf,.pdf" file={file}
        onFile={(f) => { setFile(f); setError(""); setDone(""); }}
        label="Drop a PDF here or click to browse"
        hint="Processed locally — never uploaded." />
      <div className="row">
        <SelectField id="pn-pos" label="Position" value={position} onChange={setPosition}
          choices={[["bottom-center", "Bottom centre"], ["bottom-left", "Bottom left"], ["bottom-right", "Bottom right"], ["top-center", "Top centre"], ["top-left", "Top left"], ["top-right", "Top right"]]} />
        <SelectField id="pn-format" label="Format" value={format} onChange={setFormat}
          choices={[["plain", "3"], ["page", "Page 3"], ["of", "3 of 12"]]} />
        <NumField id="pn-start" label="Start number" value={start} onChange={setStart} step={1} />
        <NumField id="pn-size" label="Font size" value={fontSize} onChange={setFontSize} min={6} max={36} step={1} suffix="pt" />
      </div>
      <label>
        <input type="checkbox" checked={skipFirst} onChange={(e) => setSkipFirst(e.target.checked)} />
        {" "}Skip first page (cover page stays clean)
      </label>
      {busy && progress !== null && <ProgressBar value={progress} label="Stamping pages…" />}
      {error && <div className="error-box" role="alert">{error}</div>}
      {done && <div className="success-box" role="status">{done}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={run} disabled={!file || busy}>
          {busy ? "Working…" : "Add numbers & download"}
        </button>
        <button type="button" className="btn secondary small" disabled={busy}
          onClick={() => { setFile(null); setError(""); setDone(""); }}>Clear</button>
      </div>
    </div>
  );
}

function WatermarkPdf() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(0.18);
  const [size, setSize] = useState(64);
  const [angle, setAngle] = useState(45);
  const [color, setColor] = useState("gray");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const run = async () => {
    if (!file || !text.trim()) return;
    setBusy(true); setError(""); setDone(""); setProgress(5);
    try {
      const { StandardFonts, rgb, degrees } = await loadPdfLib();
      const doc = await openPdf(file);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const colors = { gray: rgb(0.45, 0.45, 0.45), red: rgb(0.85, 0.15, 0.15), blue: rgb(0.15, 0.3, 0.85), black: rgb(0, 0, 0) };
      const pages = doc.getPages();
      const label = text.trim();
      pages.forEach((page, i) => {
        const { width, height } = page.getSize();
        let fs = Math.max(12, Math.min(160, num(size) || 64));
        const maxW = Math.hypot(width, height) * 0.85;
        while (font.widthOfTextAtSize(label, fs) > maxW && fs > 10) fs -= 2;
        const tw = font.widthOfTextAtSize(label, fs);
        const rad = ((num(angle) || 0) * Math.PI) / 180;
        const x = width / 2 - (tw / 2) * Math.cos(rad) + (fs / 3) * Math.sin(rad);
        const y = height / 2 - (tw / 2) * Math.sin(rad) - (fs / 3) * Math.cos(rad);
        page.drawText(label, {
          x, y, size: fs, font, color: colors[color] || colors.gray,
          opacity: Math.max(0.03, Math.min(0.9, num(opacity) || 0.18)),
          rotate: degrees(num(angle) || 0),
        });
        setProgress(Math.round(((i + 1) / pages.length) * 90) + 5);
      });
      const out = await doc.save();
      downloadBlob(new Blob([out], { type: "application/pdf" }), `${baseName(file.name)}-watermarked.pdf`);
      setDone(`Watermark added to ${pages.length} page${pages.length === 1 ? "" : "s"} and downloaded.`);
    } catch (e) {
      setError(pdfError(e));
    } finally {
      setBusy(false); setProgress(null);
    }
  };
  return (
    <div className="widget">
      <FilePicker id="wm-file" accept="application/pdf,.pdf" file={file}
        onFile={(f) => { setFile(f); setError(""); setDone(""); }}
        label="Drop a PDF here or click to browse"
        hint="Processed locally — never uploaded." />
      <div className="row">
        <TextField id="wm-text" label="Watermark text" value={text} onChange={setText} placeholder="CONFIDENTIAL" />
        <SelectField id="wm-color" label="Colour" value={color} onChange={setColor}
          choices={[["gray", "Gray"], ["red", "Red"], ["blue", "Blue"], ["black", "Black"]]} />
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="wm-opacity">Opacity: {Math.round(opacity * 100)}%</label>
          <input id="wm-opacity" type="range" min="0.05" max="0.6" step="0.01" value={opacity}
            onChange={(e) => setOpacity(parseFloat(e.target.value))} />
        </div>
        <NumField id="wm-size" label="Font size" value={size} onChange={setSize} min={12} max={160} step={2} suffix="pt" />
        <NumField id="wm-angle" label="Angle" value={angle} onChange={setAngle} min={-90} max={90} step={5} suffix="°" />
      </div>
      <div aria-hidden="true" style={{
        border: "1px solid rgba(127,127,127,.4)", borderRadius: 8, height: 110,
        display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
      }}>
        <span style={{
          fontWeight: 800, fontSize: Math.min(44, Math.max(14, (num(size) || 64) / 1.6)),
          opacity, transform: `rotate(${-1 * (num(angle) || 0)}deg)`,
          color: { gray: "#737373", red: "#d92626", blue: "#264dd9", black: "#000" }[color],
          whiteSpace: "nowrap",
        }}>{text || "WATERMARK"}</span>
      </div>
      {busy && progress !== null && <ProgressBar value={progress} label="Stamping pages…" />}
      {error && <div className="error-box" role="alert">{error}</div>}
      {done && <div className="success-box" role="status">{done}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={run} disabled={!file || !text.trim() || busy}>
          {busy ? "Working…" : "Add watermark & download"}
        </button>
        <button type="button" className="btn secondary small" disabled={busy}
          onClick={() => { setFile(null); setError(""); setDone(""); }}>Clear</button>
      </div>
      <p className="hint">A watermark discourages casual reuse but is not encryption — determined users can remove it with PDF tools.</p>
    </div>
  );
}

function UnlockPdf() {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [agree, setAgree] = useState(false);

  const run = async () => {
    if (!file) return;
    setBusy(true); setError(""); setDone("");
    try {
      const doc = await openPdf(file, true);
      const pages = doc.getPageCount();
      const out = await doc.save();
      downloadBlob(new Blob([out], { type: "application/pdf" }), `${baseName(file.name)}-unlocked.pdf`);
      setDone(`Unlocked copy downloaded (${pages} page${pages === 1 ? "" : "s"}). Printing/copying restrictions removed where present.`);
    } catch (e) {
      setError(
        "This PDF could not be unlocked here. If it asks for a password just to open and you don't know it, no tool can legitimately bypass that. If you know the password, open it in a desktop reader and print/save it as a new PDF."
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="widget">
      <FilePicker id="unlock-file" accept="application/pdf,.pdf" file={file}
        onFile={(f) => { setFile(f); setError(""); setDone(""); }}
        label="Drop a restricted PDF here or click to browse"
        hint="Processed locally — your document is never uploaded." />
      <label>
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        {" "}I own this document or have permission to modify it.
      </label>
      {error && <div className="error-box" role="alert">{error}</div>}
      {done && <div className="success-box" role="status">{done}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={run} disabled={!file || !agree || busy}>
          {busy ? "Unlocking…" : "🔓 Unlock PDF & download"}
        </button>
        <button type="button" className="btn secondary small" disabled={busy}
          onClick={() => { setFile(null); setError(""); setDone(""); }}>Clear</button>
      </div>
      <p className="hint">Honest limits: this removes owner restrictions (print/copy/edit blocks) from PDFs that already open, and re-saves some encrypted files the browser library can read. It cannot crack an unknown open-password, and not every protected PDF will open.</p>
    </div>
  );
}

/* ───────────────────────── SEO / web tools ───────────────────────── */

const cleanDomain = (raw) =>
  (raw || "").trim().toLowerCase()
    .replace(/^https?:\/\//, "").replace(/^www\./, "")
    .split("/")[0].split("?")[0].split(":")[0].replace(/\.$/, "");

async function fetchRdap(domain) {
  let res;
  try {
    res = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      headers: { Accept: "application/rdap+json" },
    });
  } catch {
    throw new Error(apiError("the RDAP registry service (rdap.org)"));
  }
  if (res.status === 404)
    throw new Error(`No registration found for "${domain}". It may be unregistered, misspelled, or use an extension without public RDAP data.`);
  if (!res.ok)
    throw new Error(`RDAP lookup failed (HTTP ${res.status}). The registry may be busy — please try again shortly.`);
  return res.json();
}
function rdapSummary(data) {
  const events = {};
  (data.events || []).forEach((e) => { events[e.eventAction] = e.eventDate; });
  let registrar = "";
  (data.entities || []).forEach((ent) => {
    if ((ent.roles || []).includes("registrar")) {
      const fn = ((ent.vcardArray || [])[1] || []).find((x) => x[0] === "fn");
      if (fn) registrar = fn[3];
    }
  });
  return {
    registrar,
    created: events.registration || "",
    updated: events["last changed"] || "",
    expires: events.expiration || "",
    status: data.status || [],
    nameservers: (data.nameservers || []).map((n) => n.ldhName).filter(Boolean),
    handle: data.handle || "",
  };
}
const fmtDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

function DomainLookup({ mode }) {
  const [domain, setDomain] = useState("example.com");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const run = async () => {
    const d = cleanDomain(domain);
    if (!d || !d.includes(".")) {
      setError("Enter a valid domain name, for example example.com.");
      return;
    }
    setBusy(true); setError(""); setResult(null);
    try {
      const data = await fetchRdap(d);
      setResult({ domain: d, ...rdapSummary(data) });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const age = useMemo(() => {
    if (!result || !result.created) return null;
    const created = new Date(result.created);
    const now = new Date();
    const days = Math.floor((now - created) / 86400000);
    const years = Math.floor(days / 365.25);
    const months = Math.floor((days - years * 365.25) / 30.44);
    const expiryDays = result.expires
      ? Math.ceil((new Date(result.expires) - now) / 86400000)
      : null;
    return { days, years, months, expiryDays };
  }, [result]);

  return (
    <div className="widget">
      <div className="row">
        <TextField id={`${mode}-domain`} label="Domain name" value={domain} onChange={setDomain}
          placeholder="example.com" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={run} disabled={busy}>
          {busy ? "Looking up…" : mode === "age" ? "Check domain age" : "Look up WHOIS"}
        </button>
        <button type="button" className="btn secondary small"
          onClick={() => { setDomain(""); setResult(null); setError(""); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {result && mode === "age" && age && (
        <ResultGrid rows={[
          { value: `${age.years}y ${age.months}m`, label: "Domain age" },
          { value: age.days.toLocaleString(), label: "Days old" },
          { value: fmtDate(result.created), label: "Registered" },
          { value: age.expiryDays === null ? "—" : `${age.expiryDays.toLocaleString()} days`, label: "Until expiry" },
        ]} />
      )}
      {result && (
        <div className="table-wrap">
          <table className="data-table">
            <tbody>
              <tr><th>Domain</th><td>{result.domain}</td></tr>
              {result.registrar && <tr><th>Registrar</th><td>{result.registrar}</td></tr>}
              <tr><th>Registered</th><td>{fmtDate(result.created)}</td></tr>
              {result.updated && <tr><th>Last updated</th><td>{fmtDate(result.updated)}</td></tr>}
              <tr><th>Expires</th><td>{fmtDate(result.expires)}</td></tr>
              {result.status.length > 0 && <tr><th>Status</th><td>{result.status.join(", ")}</td></tr>}
              {result.nameservers.length > 0 && (
                <tr><th>Name servers</th><td>{result.nameservers.join(", ")}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <p className="hint">Live data from the public RDAP system via rdap.org. Owner personal details are usually redacted for privacy; some country-code domains publish no RDAP data.</p>
    </div>
  );
}
const WhoisLookup = () => <DomainLookup mode="whois" />;
const DomainAgeChecker = () => <DomainLookup mode="age" />;

function DnsLookup() {
  const [name, setName] = useState("example.com");
  const [type, setType] = useState("A");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState(null);
  const TYPE_NAMES = { 1: "A", 2: "NS", 5: "CNAME", 6: "SOA", 15: "MX", 16: "TXT", 28: "AAAA" };

  const run = async () => {
    const d = cleanDomain(name);
    if (!d) { setError("Enter a domain or hostname."); return; }
    setBusy(true); setError(""); setAnswers(null);
    try {
      const res = await fetch(
        `https://dns.google/resolve?name=${encodeURIComponent(d)}&type=${encodeURIComponent(type)}`,
        { headers: { Accept: "application/dns-json" } }
      );
      if (!res.ok) throw new Error(`DNS query failed (HTTP ${res.status}). Please try again.`);
      const data = await res.json();
      if (data.Status === 3) {
        setError(`"${d}" does not exist (NXDOMAIN). Check the spelling.`);
        return;
      }
      if (data.Status !== 0) {
        setError(`DNS server returned status ${data.Status}. The domain may be misconfigured — try again shortly.`);
        return;
      }
      setAnswers(data.Answer || []);
    } catch (e) {
      setError(e.message && e.message.startsWith("DNS") ? e.message : apiError("Google Public DNS"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="widget">
      <div className="row">
        <TextField id="dns-name" label="Domain / hostname" value={name} onChange={setName} placeholder="example.com" />
        <SelectField id="dns-type" label="Record type" value={type} onChange={setType}
          choices={[["A", "A (IPv4)"], ["AAAA", "AAAA (IPv6)"], ["MX", "MX (mail)"], ["TXT", "TXT (verification/SPF)"], ["NS", "NS (name servers)"], ["CNAME", "CNAME (alias)"], ["SOA", "SOA (authority)"]]} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={run} disabled={busy}>
          {busy ? "Querying…" : "Look up records"}
        </button>
        <button type="button" className="btn secondary small"
          onClick={() => { setName(""); setAnswers(null); setError(""); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {answers && answers.length === 0 && (
        <div className="note-box">No {type} records found for this name. The record may not exist yet, or DNS changes may still be propagating.</div>
      )}
      {answers && answers.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Name</th><th>Type</th><th>TTL (s)</th><th>Value</th></tr></thead>
            <tbody>
              {answers.map((a, i) => (
                <tr key={i}>
                  <td>{a.name}</td>
                  <td>{TYPE_NAMES[a.type] || a.type}</td>
                  <td>{a.TTL}</td>
                  <td className="mono" style={{ wordBreak: "break-all" }}>{a.data}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="hint">Answers come from Google Public DNS (dns.google). Recent changes may not show until the old TTL expires.</p>
    </div>
  );
}

function MyIpAddress() {
  const [ipv4, setIpv4] = useState("");
  const [ipv6, setIpv6] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState(null);

  const load = useCallback(async () => {
    setBusy(true); setError("");
    const grab = async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error("bad");
      const j = await res.json();
      return j.ip || "";
    };
    const [v4, v6] = await Promise.allSettled([
      grab("https://api.ipify.org?format=json"),
      grab("https://api64.ipify.org?format=json"),
    ]);
    if (v4.status === "fulfilled") setIpv4(v4.value);
    if (v6.status === "fulfilled" && v6.value !== (v4.status === "fulfilled" ? v4.value : ""))
      setIpv6(v6.value);
    if (v4.status === "rejected" && v6.status === "rejected")
      setError(apiError("the ipify IP service"));
    setInfo({
      userAgent: navigator.userAgent,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "—",
      screen: `${window.screen.width} × ${window.screen.height}`,
      viewport: `${window.innerWidth} × ${window.innerHeight}`,
      platform: navigator.platform || "—",
      online: navigator.onLine ? "Online" : "Offline",
      cores: navigator.hardwareConcurrency || "—",
      cookies: navigator.cookieEnabled ? "Enabled" : "Disabled",
    });
    setBusy(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <div className="widget">
      {error && <div className="error-box" role="alert">{error}</div>}
      <ResultGrid rows={[
        { value: busy && !ipv4 ? "…" : ipv4 || "Not detected", label: "Public IPv4 address" },
        { value: busy && !ipv6 ? "…" : ipv6 || "Not detected", label: "Public IPv6 address" },
      ]} />
      <div className="btn-row">
        <CopyButton text={ipv4} label="Copy IPv4" />
        {ipv6 && <CopyButton text={ipv6} label="Copy IPv6" />}
        <button type="button" className="btn secondary small" onClick={load} disabled={busy}>
          {busy ? "Refreshing…" : "↻ Refresh"}
        </button>
      </div>
      {info && (
        <div className="table-wrap">
          <table className="data-table">
            <tbody>
              <tr><th>Browser / device</th><td style={{ wordBreak: "break-all" }}>{info.userAgent}</td></tr>
              <tr><th>Platform</th><td>{info.platform}</td></tr>
              <tr><th>Language</th><td>{info.language}</td></tr>
              <tr><th>Timezone</th><td>{info.timezone}</td></tr>
              <tr><th>Screen</th><td>{info.screen} (viewport {info.viewport})</td></tr>
              <tr><th>CPU cores</th><td>{info.cores}</td></tr>
              <tr><th>Cookies</th><td>{info.cookies}</td></tr>
              <tr><th>Connection</th><td>{info.online}</td></tr>
            </tbody>
          </table>
        </div>
      )}
      <p className="hint">Your IP is fetched from ipify and shown only to you — it is not stored by HamzixTech Studio. No IPv6 usually means your network is IPv4-only.</p>
    </div>
  );
}

function SitemapGenerator() {
  const [urls, setUrls] = useState("https://example.com/\nhttps://example.com/about\nhttps://example.com/services\nhttps://example.com/contact");
  const [changefreq, setChangefreq] = useState("weekly");
  const [priority, setPriority] = useState("0.8");
  const [lastmod, setLastmod] = useState(() => new Date().toISOString().slice(0, 10));
  const [includeLastmod, setIncludeLastmod] = useState(true);

  const { xml, valid, invalid } = useMemo(() => {
    const lines = urls.split("\n").map((l) => l.trim()).filter(Boolean);
    const good = [];
    const bad = [];
    lines.forEach((l) => {
      try {
        const u = new URL(l);
        if (u.protocol === "http:" || u.protocol === "https:") good.push(u.href);
        else bad.push(l);
      } catch { bad.push(l); }
    });
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
    const body = good.map((u) => [
      "  <url>",
      `    <loc>${esc(u)}</loc>`,
      includeLastmod && lastmod ? `    <lastmod>${lastmod}</lastmod>` : null,
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority}</priority>`,
      "  </url>",
    ].filter(Boolean).join("\n")).join("\n");
    return {
      xml: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`,
      valid: good.length,
      invalid: bad,
    };
  }, [urls, changefreq, priority, lastmod, includeLastmod]);

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="sm-urls">Page URLs (one per line)</label>
        <textarea id="sm-urls" rows={7} value={urls} onChange={(e) => setUrls(e.target.value)}
          placeholder={"https://yoursite.com/\nhttps://yoursite.com/about"} />
        <div className="hint">{valid} valid URL{valid === 1 ? "" : "s"}{invalid.length ? ` · ${invalid.length} invalid (skipped)` : ""}</div>
      </div>
      {invalid.length > 0 && (
        <div className="error-box" role="alert">
          Skipped invalid lines (must start with http:// or https://): {invalid.slice(0, 5).join(", ")}{invalid.length > 5 ? "…" : ""}
        </div>
      )}
      <div className="row">
        <SelectField id="sm-freq" label="Change frequency" value={changefreq} onChange={setChangefreq}
          choices={[["always", "always"], ["hourly", "hourly"], ["daily", "daily"], ["weekly", "weekly"], ["monthly", "monthly"], ["yearly", "yearly"], ["never", "never"]]} />
        <SelectField id="sm-pri" label="Priority" value={priority} onChange={setPriority}
          choices={[["1.0", "1.0 (homepage)"], ["0.8", "0.8 (key pages)"], ["0.5", "0.5 (normal)"], ["0.3", "0.3 (low)"]]} />
        <div className="grow">
          <label className="field-label" htmlFor="sm-lastmod">Last modified</label>
          <input id="sm-lastmod" type="date" value={lastmod} disabled={!includeLastmod}
            onChange={(e) => setLastmod(e.target.value)} />
          <label>
            <input type="checkbox" checked={includeLastmod}
              onChange={(e) => setIncludeLastmod(e.target.checked)} /> Include lastmod
          </label>
        </div>
      </div>
      <div>
        <span className="field-label">sitemap.xml</span>
        <div className="output-box mono" aria-live="polite" style={{ whiteSpace: "pre-wrap", wordBreak: "break-all", maxHeight: 320, overflow: "auto" }}>
          {valid ? xml : <span className="hint">Add at least one valid URL to generate your sitemap.</span>}
        </div>
      </div>
      <div className="btn-row">
        <CopyButton text={valid ? xml : ""} label="Copy XML" />
        <button type="button" className="btn secondary small" disabled={!valid}
          onClick={() => downloadText(xml, "sitemap.xml", "application/xml;charset=utf-8")}>
          ⬇ Download sitemap.xml
        </button>
        <button type="button" className="btn secondary small" onClick={() => setUrls("")} disabled={!urls}>Clear</button>
      </div>
      <p className="hint">Upload sitemap.xml to your site root, then submit its URL in Google Search Console. One file may hold up to 50,000 URLs.</p>
    </div>
  );
}

function SchemaGenerator() {
  const [type, setType] = useState("faq");
  const [faqText, setFaqText] = useState(
    "How long does delivery take? | Orders arrive in 2–4 working days.\nDo you offer cash on delivery? | Yes, COD is available across Pakistan."
  );
  const [headline, setHeadline] = useState("How to Start a Small Business in Pakistan");
  const [author, setAuthor] = useState("HamzixTech Studio");
  const [datePublished, setDatePublished] = useState(() => new Date().toISOString().slice(0, 10));
  const [articleImage, setArticleImage] = useState("https://example.com/images/article.jpg");
  const [bizName, setBizName] = useState("HamzixTech Studio");
  const [bizPhone, setBizPhone] = useState("+92-300-0000000");
  const [bizAddress, setBizAddress] = useState("Main Bazaar Road, Taunsa, Punjab, Pakistan");
  const [bizUrl, setBizUrl] = useState("https://example.com");
  const [priceRange, setPriceRange] = useState("Rs");

  const { json, error } = useMemo(() => {
    try {
      let obj;
      if (type === "faq") {
        const pairs = faqText.split("\n").map((l) => l.trim()).filter(Boolean)
          .map((l) => {
            const idx = l.indexOf("|");
            return idx === -1 ? null : { q: l.slice(0, idx).trim(), a: l.slice(idx + 1).trim() };
          }).filter((p) => p && p.q && p.a);
        if (!pairs.length) return { json: "", error: "Add at least one FAQ line in the form: Question | Answer" };
        obj = {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: pairs.map((p) => ({
            "@type": "Question",
            name: p.q,
            acceptedAnswer: { "@type": "Answer", text: p.a },
          })),
        };
      } else if (type === "article") {
        if (!headline.trim()) return { json: "", error: "Enter the article headline." };
        obj = {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: headline.trim(),
          author: { "@type": "Person", name: author.trim() || "Unknown" },
          datePublished,
          ...(articleImage.trim() ? { image: [articleImage.trim()] } : {}),
        };
      } else {
        if (!bizName.trim()) return { json: "", error: "Enter the business name." };
        obj = {
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: bizName.trim(),
          ...(bizPhone.trim() ? { telephone: bizPhone.trim() } : {}),
          ...(bizUrl.trim() ? { url: bizUrl.trim() } : {}),
          ...(priceRange.trim() ? { priceRange: priceRange.trim() } : {}),
          address: { "@type": "PostalAddress", streetAddress: bizAddress.trim() },
        };
      }
      return { json: `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`, error: "" };
    } catch (e) {
      return { json: "", error: e.message };
    }
  }, [type, faqText, headline, author, datePublished, articleImage, bizName, bizPhone, bizAddress, bizUrl, priceRange]);

  return (
    <div className="widget">
      <div className="row">
        <SelectField id="schema-type" label="Schema type" value={type} onChange={setType}
          choices={[["faq", "FAQ page"], ["article", "Article / blog post"], ["local", "Local business"]]} />
      </div>
      {type === "faq" && (
        <div>
          <label className="field-label" htmlFor="schema-faq">Questions & answers (one per line: Question | Answer)</label>
          <textarea id="schema-faq" rows={5} value={faqText} onChange={(e) => setFaqText(e.target.value)} />
        </div>
      )}
      {type === "article" && (
        <>
          <div className="row">
            <TextField id="schema-headline" label="Headline" value={headline} onChange={setHeadline} />
            <TextField id="schema-author" label="Author" value={author} onChange={setAuthor} />
          </div>
          <div className="row">
            <div className="grow">
              <label className="field-label" htmlFor="schema-date">Date published</label>
              <input id="schema-date" type="date" value={datePublished}
                onChange={(e) => setDatePublished(e.target.value)} />
            </div>
            <TextField id="schema-img" label="Image URL" value={articleImage} onChange={setArticleImage} />
          </div>
        </>
      )}
      {type === "local" && (
        <>
          <div className="row">
            <TextField id="schema-biz" label="Business name" value={bizName} onChange={setBizName} />
            <TextField id="schema-phone" label="Phone" value={bizPhone} onChange={setBizPhone} />
          </div>
          <div className="row">
            <TextField id="schema-addr" label="Address" value={bizAddress} onChange={setBizAddress} />
            <TextField id="schema-url" label="Website URL" value={bizUrl} onChange={setBizUrl} />
            <TextField id="schema-price" label="Price range" value={priceRange} onChange={setPriceRange} />
          </div>
        </>
      )}
      {error && <div className="error-box" role="alert">{error}</div>}
      <div>
        <span className="field-label">JSON-LD snippet</span>
        <div className="output-box mono" aria-live="polite" style={{ whiteSpace: "pre-wrap", wordBreak: "break-all", maxHeight: 340, overflow: "auto" }}>
          {json || <span className="hint">Fill in the fields to generate schema.</span>}
        </div>
      </div>
      <div className="btn-row">
        <CopyButton text={json} label="Copy JSON-LD" />
        <button type="button" className="btn secondary small" disabled={!json}
          onClick={() => downloadText(json, "schema.jsonld.html", "text/html;charset=utf-8")}>
          ⬇ Download snippet
        </button>
      </div>
      <p className="hint">Paste into your page HTML, then validate with Google's Rich Results Test. Schema content must match what visitors see on the page.</p>
    </div>
  );
}

function OpenGraphPreview() {
  const [title, setTitle] = useState("HamzixTech Studio — Free Online Tools");
  const [desc, setDesc] = useState("100+ free tools for text, images, PDF, SEO and more. No sign-up, everything runs in your browser.");
  const [url, setUrl] = useState("https://example.com/");
  const [image, setImage] = useState("");
  const [site, setSite] = useState("HamzixTech Studio");
  const [card, setCard] = useState("summary_large_image");
  const [imgError, setImgError] = useState(false);

  const host = useMemo(() => {
    try { return new URL(url).hostname; } catch { return "example.com"; }
  }, [url]);
  const tags = useMemo(() => {
    const esc = (s) => (s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    return [
      `<title>${esc(title)}</title>`,
      `<meta name="description" content="${esc(desc)}">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:site_name" content="${esc(site)}">`,
      `<meta property="og:title" content="${esc(title)}">`,
      `<meta property="og:description" content="${esc(desc)}">`,
      `<meta property="og:url" content="${esc(url)}">`,
      image ? `<meta property="og:image" content="${esc(image)}">` : null,
      `<meta name="twitter:card" content="${card}">`,
      `<meta name="twitter:title" content="${esc(title)}">`,
      `<meta name="twitter:description" content="${esc(desc)}">`,
      image ? `<meta name="twitter:image" content="${esc(image)}">` : null,
    ].filter(Boolean).join("\n");
  }, [title, desc, url, image, site, card]);

  const cardImg = image && !imgError ? (
    <img src={image} alt="Social preview" onError={() => setImgError(true)}
      style={{ width: "100%", aspectRatio: "1200/630", objectFit: "cover", display: "block" }} />
  ) : (
    <div style={{
      width: "100%", aspectRatio: "1200/630", display: "flex", alignItems: "center",
      justifyContent: "center", background: "linear-gradient(135deg,#334155,#0f172a)",
      color: "#e2e8f0", fontWeight: 700, padding: 16, textAlign: "center",
    }}>{site || "Your image (1200×630)"}</div>
  );
  return (
    <div className="widget">
      <div className="row">
        <TextField id="og-title" label={`Title (${title.length} chars)`} value={title} onChange={setTitle} />
        <TextField id="og-site" label="Site name" value={site} onChange={setSite} />
      </div>
      <div>
        <label className="field-label" htmlFor="og-desc">Description ({desc.length} chars)</label>
        <textarea id="og-desc" rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} />
      </div>
      <div className="row">
        <TextField id="og-url" label="Page URL" value={url} onChange={setUrl} />
        <TextField id="og-image" label="Image URL (1200×630 best)" value={image}
          onChange={(v) => { setImage(v); setImgError(false); }} placeholder="https://example.com/og.jpg" />
        <SelectField id="og-card" label="X (Twitter) card" value={card} onChange={setCard}
          choices={[["summary_large_image", "Large image"], ["summary", "Summary (small)"]]} />
      </div>
      {imgError && image && <div className="error-box" role="alert">That image URL could not be loaded. Check it is public and correct.</div>}
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="grow">
          <span className="field-label">Facebook preview</span>
          <div style={{ border: "1px solid rgba(127,127,127,.45)", borderRadius: 8, overflow: "hidden", maxWidth: 500 }}>
            {cardImg}
            <div style={{ padding: "10px 12px", background: "rgba(127,127,127,.08)" }}>
              <div className="hint" style={{ textTransform: "uppercase" }}>{host}</div>
              <div style={{ fontWeight: 700 }}>{title || "Page title"}</div>
              <div className="hint">{desc}</div>
            </div>
          </div>
        </div>
        <div className="grow">
          <span className="field-label">X (Twitter) preview</span>
          <div style={{ border: "1px solid rgba(127,127,127,.45)", borderRadius: 16, overflow: "hidden", maxWidth: 500 }}>
            {card === "summary_large_image" ? cardImg : (
              <div style={{ display: "flex" }}>
                <div style={{ width: 110, flexShrink: 0 }}>{cardImg}</div>
                <div style={{ padding: "10px 12px" }}>
                  <div className="hint">{host}</div>
                  <div style={{ fontWeight: 700 }}>{title || "Page title"}</div>
                  <div className="hint">{desc}</div>
                </div>
              </div>
            )}
            {card === "summary_large_image" && (
              <div style={{ padding: "10px 12px" }}>
                <div className="hint">{host}</div>
                <div style={{ fontWeight: 700 }}>{title || "Page title"}</div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div>
        <span className="field-label">Meta tags for your page &lt;head&gt;</span>
        <div className="output-box mono" aria-live="polite" style={{ whiteSpace: "pre-wrap", wordBreak: "break-all" }}>{tags}</div>
      </div>
      <div className="btn-row">
        <CopyButton text={tags} label="Copy meta tags" />
        <button type="button" className="btn secondary small"
          onClick={() => { setTitle(""); setDesc(""); setUrl(""); setImage(""); setSite(""); }}>Clear</button>
      </div>
      <p className="hint">Keep titles under ~60 characters and descriptions under ~155. Facebook caches previews — use the Sharing Debugger to refresh after changes.</p>
    </div>
  );
}

/* ───────────────────────── text / language ───────────────────────── */

const WORD_LIST = (
  "time year people way day man thing woman life child world school state family student group country problem hand part place case week company system program question work government number night point home water room mother area money story fact month lot right study book eye job word business issue side kind head house service friend father power hour game line end member law car city community name team minute idea body information back parent face others level office door health person art war history party result change morning reason research girl boy moment air teacher force education love human set policy process heart music market sense nation plan product black short numeral class wind question happen complete ship area half rock order fire south problem piece told knew pass since top whole king space heard best hour better true during hundred five remember step early hold west ground interest reach fast verb sing listen six table travel less morning ten simple several vowel toward war lay against pattern slow center love person money serve appear road map rain rule govern pull cold notice voice unit power town fine certain fly fall lead cry dark machine note wait plan figure star box noun field rest correct able pound done beauty drive stood contain front teach week final gave green oh quick develop ocean warm free minute strong special mind behind clear tail produce fact street inch multiply nothing course stay wheel full force blue object decide surface deep moon island foot system busy test record boat common gold possible plane stead dry wonder laugh thousand ago ran check game shape equate hot miss brought heat snow tire bring yes distant fill east paint language among grand ball yet wave drop heart present heavy dance engine position arm wide sail material size vary settle speak weight general ice matter circle pair include divide syllable felt perhaps pick sudden count square reason length represent art subject region energy hunt probable bed brother egg ride cell believe fraction forest sit race window store summer train sleep prove lone leg exercise wall catch mount wish sky board joy winter sat written wild instrument kept glass grass cow job edge sign visit past soft fun bright gas weather month million bear finish happy hope flower clothe strange gone jump baby eight village meet root buy raise solve metal whether push seven paragraph third shall held hair describe cook floor either result burn hill safe cat century consider type law bit coast copy phrase silent tall sand soil roll temperature finger industry value fight lie beat excite natural view sense ear else quite broke case middle kill son lake moment scale loud spring observe child straight consonant nation dictionary milk speed method organ pay age section dress cloud surprise quiet stone tiny climb bad oil blow blood touch grew cent mix team wire cost lost brown wear garden equal sent choose fell fit flow fair bank collect save control decimal ear else quite broke case middle kill son lake moment scale loud spring observe child straight consonant nation dictionary milk speed method organ pay age section dress cloud surprise quiet stone tiny climb bad oil blow blood touch grew cent mix team wire cost lost brown wear garden equal sent choose fell fit flow fair bank collect save control decimal gentleman captain fear hope happy flower clothe strange gone jump baby eight village meet root buy raise solve metal whether push seven paragraph third shall held hair describe cook floor either result burn hill safe cat century consider type law bit coast copy phrase silent tall sand soil roll temperature finger industry value fight lie beat excite natural view sense ear else quite broke case middle kill son lake moment scale loud spring observe child straight consonant nation dictionary milk speed method organ pay age section dress cloud surprise quiet stone tiny climb bad oil blow blood touch grew cent mix team wire cost lost brown wear garden equal sent choose fell fit flow fair bank collect save control decimal able about above across act action active activity actor actual add afraid after again age agency agent agree ahead allow almost alone along already also although always among amount ancient angle angry animal announce another answer any apart apple apply appoint approach area argue arise arm army around arrive arrow art article artist ask asleep aspect assess asset assign assist assume assure attach attack attempt attend attract audience author auto autumn average avoid awake award aware awful baby back badge bag bake balance ball band bank bar bare bargain barn base basic basket bath battle bay beach beam bean bear beat beautiful become bed bee beef before begin behave behind belief bell belong below belt bench bend benefit beside best bet better between beyond bible bid big bill bind bird birth bit bite black blade blame blank blast bleed bless blind block blood blow blue board boat body boil bold bolt bomb bond bone book boost boot border borrow boss both bother bottle bottom bound bowl brain branch brave bread break breath breathe brick bridge brief bright bring broad broken brother brow brown brush bubble budget build bullet bundle burden burn burst bury bus bush business busy butter button buy buyer cable cage cake calculate calendar call calm camera camp campaign campus can cancel cancer candidate candle canvas capital captain capture car card care career careful carpet carry cart case cash cast castle cat catch cattle cause cease ceiling celebrate cell cent center central century ceremony certain chain chair chalk champion chance change channel chaos chapter charge charity chart chase cheap check cheese chemical chest chicken chief child choice choose church cigarette circle cite citizen city civil claim class classic clean clear clerk clever click client climate climb clock close cloth cloud club clue coach coast code coffee coin cold collapse colleague collect college color column combat come comedy comfort command comment commerce common company compare compete complain complete complex component compose computer concentrate concept concern concert conclude condition conduct conference confidence confirm conflict confuse congress connect consent consist constant consult contact contain contemporary content contest context continue contract contrast control cook cookie cool copy core corn correct cost cottage cotton couch could count county couple course court cousin cover crack craft crash crazy cream create credit creek crew crime crisis criterion critic crop cross crowd crucial cry culture cup cure curious current curtain curve custom cut cycle daily damage dance danger dare dark data date daughter dawn dead deal dear death debate debt decade decide declare decline decorate decrease deep deer defeat defend define degree delay deliver demand democracy demonstrate dense deny depart depend deposit depression depth deputy derive describe desert design desk desperate destroy detail detect develop device devote diagram dialogue diamond diary die diet differ digital dimension dinner direct dirt dirty disagree disappear disaster discipline discount discover discuss disease dish dismiss display distance distinct divide doctor document dog doll domain door dose double doubt down dozen draft drag drama draw dream dress drift drill drink drive drop drum dry duck due dull dump dust duty each eager ear early earn earth ease east easy eat echo economy edge edit education effect efficient effort egg either elbow elder elect elegant element elephant elevator elite else embark emerge emotion employ empty enable encounter end enemy energy enforce engage engine english enhance enjoy enough ensure enter entire entry envelope episode equal equipment era error escape essay establish estate estimate ethics evaluate even evening event every evidence evil exact exam example exceed exchange excite excuse exercise exhibit exist exit expand expect expense experience experiment expert explain explode export expose express extend extra eye fabric face factor factory fade fail fair faith fall false fame family famous fan fancy fantastic farm fashion fast fat fate father fault favor fear feather feature february federal fee feed feel fellow female fence festival fetch fever few fiber fiction field fierce figure file fill film final finance find fine finger finish fire firm first fish fishing fit fitness fix flag flame flash flat flavor flee flesh flight float flood floor flour flow fluent fly focus fog folk follow food fool foot for force foreign forest forget fork form formal format former fortune forward found frame framework free freedom freeze frequent fresh friend frog from front frost fruit fuel full fun function fund funny furniture further future gain galaxy gallery game gap garage garbage garden gas gate gather general genius genre gentle genuine gesture ghost giant gift girl give glad glance glass global glory glove glow goal goat god gold golden golf good government grab grace grade grain grand grant grape graph grasp grass grateful grave gray great green greet grief grin grip grocery ground group grow growth guarantee guard guess guest guide guilty guitar gun guy habit habitat hair half hall hand handle hang happen happy harbor hard harm harvest hat hate have hazard head health hear heart heat heaven heavy heel height helicopter hell hello helmet help helpful hence herb here hero hesitate hidden high highway hill hint hire history hit hobby hockey hold hole holiday hollow holy home honest honey honor hope horizon horn horror horse hospital host hotel hour house however huge human humor hunt hurry hurt husband ice icon idea ideal identify idle ignore ill illegal image imagine immediate immigrant immune impact implement imply import impose improve inch include income increase index indicate industry infant infection inflation influence inform ingredient initial injury inner input inquiry insect inside insist inspire install instance instead instrument insurance intellectual intend intense interact interest internal international internet interpret interrupt interview introduce invent invest investigate invite involve iron island issue item jacket january jazz jealous jeans jet jewel job join joint joke journal journey joy judge juice jump junior jury just keep key kick kid kill kind kingdom kiss kit kitchen knee knife knock know label labor lack ladder lady lake lamp land landscape lane language lap large largely laser last late laugh laundry law lawn lawsuit layer lazy lead leaf league lean learn leather leave lecture left leg legal legend leisure lemon lend length lens lesson let letter level liberal library license life lift light like limit line link lion liquid list listen literally little live load loan local locate lock log lonely long look loose lose loss lot loud lounge love lover low lower luck luggage lumber lunch lung luxury lyric machine mad magic mail main maintain major make male mall manage manner manufacturer many map march margin marine mark market marriage married mask mass master match material math matter maximum may maybe meal mean measure meat mechanism media medical meet member memory mental mention menu mere merely mess metal meter method middle might mild milk mill mind mine minimum minor minute miracle mirror miss missile mission mistake mix mode model modest mom moment monitor month mood moon moral more moreover morning most mostly mother motion motor mount mouse mouth move movie much multiple murder muscle museum music must mutual myself mystery myth naked name narrow nation native natural near nearby nearly neck need negative neglect negotiate neighbor neither nerve nervous nest net network never nevertheless new news newspaper next nice night noble nobody nod noise nomination none nonetheless noodle normal north nose notable note nothing notice notion novel now nuclear number nurse nut oak object obligation observe obtain obvious occasion occupy occur ocean odd off offer officer official often oil old olympic on once one onion online only onto open operate opinion opponent opportunity oppose option or orange order ordinary organ organic organization origin other others ought our outcome outer output outside oven over overall overcome owe own owner pace pack package page pain paint pair palace palm pan panel panic pant paper parade parent park part participant particular partly partner party pass passage passenger passion past patch path patient pattern pause pay peace peak peanut peer pen penalty pension people pepper per perceive percent perfect perform perhaps period permanent permit person pet phase phenomenon philosophy phone photo phrase physical piano pick picture pie piece pig pile pilot pine pink pipe pitch place plain plan plane planet plant plastic plate platform play please pleasure plenty plot plus pocket poem poet poetry point pole police policy poll pollution pool poor pop popular population porch port pose position positive possess possibility post pot potato potential pound pour poverty powder power practical praise pray precisely predict prefer pregnancy premise preparation presence present president press pressure pretend pretty prevent price pride priest primarily prime principal print prior prison privacy private prize probably problem procedure proceed process produce product profession professor profile profit program project promise proof proper property proposal prospect protect proud prove provide psychology public publication publish pull punishment purchase pure purpose pursue push put qualify quality quarter queen question quick quiet quit quite quote race radio rail rain raise range rapid rare rate rather raw reach react read ready real realm rear reason rebel recall receive recent recipe recognition recommend record recycle reduce reflect reform refrigerator refuse regard region register regular regulate reinforce reject relate relax release relevant relief rely remain remark remember remind remote remove render rent repair repeat replace reply report represent request require rescue research resemble reservation resident resist resolution resort resource respect respond response responsibility rest restaurant restore restriction result resume retain retire return reveal revenue review reward rice rich rid ride rifle right rigid ring riot rise risk rival river road roast robot rock rocket role roll roof room root rope rose rough round route routine row rub rude rule rumor run rural rush sad safe sail salad salary sale salt same sample sanction sand satisfy sauce save say scale scan scared scenario scene schedule scheme scholar school science scissors score scratch screen script sea search season seat second secret section sector secure see seed seek seem segment seize select sell seminar senior sense sentence separate sequence series serious serve session set settle seven several severe shade shadow shall shame shape share sharp sheep sheet shelf shell sheriff shift shine ship shirt shock shoe shoot shop short shot should shoulder shout show shower shut sick side sigh sight sign signal significance silent silk silly silver similar simple simply sin since sing single sink sir sister sit site situation six size ski skill skin skirt sky slave sleep slice slide slight slim slip slope slow small smart smell smile smoke smooth snake snap snow so soap soccer social society sock soda sofa soft software soil solar soldier solid solution solve some son song soon sophisticated sorry sort soul sound soup source south space spare speak special species speech speed spend sphere spill spin spirit split spokesman sponsor spoon sport spot spring square squeeze stability stable staff stage stair stake stand standard star stare start state statement station status stay steady steal steel steep stem step stick still stir stock stomach stone stop storage store storm story stove straight strange strategic stream street strength stress stretch strict strike string strip stroke strong structure student studio study stuff style subject submit substance succeed such sudden suffer sugar suggest suit summer super supply support suppose supreme sure surface surgery surprise surround survey survive suspect sustain swear sweat sweep sweet swim swing switch symbol symptom system table tackle tail take tale talent talk tall tank tap tape target task taste tax taxi tea teach team tear technical technique technology teen telephone telescope tell temperature temple temporary ten tend tennis tension tent term terrible territory test text than thank theater their theme theory therapy there therefore thick thief thin thing think third thorough those though thought thousand threat three throat through throw thus ticket tide tie tight tile till timber time tin tiny tip tire title to tobacco today toe together tomato tomorrow ton tone tongue tonight too tool tooth top topic toss total touch tough tour toward towel tower town toy trace track trade tradition traffic trail train transfer transform translate transport travel tray treasure treat treaty tree trend trial tribe trick trigger trip troop trouble truck true truly trunk trust truth try tube tune tunnel turkey turn tv twelve twenty twice twin two type typical ugly ultimate umbrella unable unaware uncle under undergo uniform union unique unit united universe university unknown unless unlike unlikely until unusual up upon upper urban urge us use used useful user usual utility vacation valley valuable value van various vary vast vegetable vehicle venture version versus very vessel veteran via victim victory video view village violate violence violent virtually virus visible vision visit visual vital voice volume volunteer vote voter vs vulnerable wage wait wake walk wall wander want war warm warn wash waste watch water wave way weak wealth weapon wear weather wedding week weekend weigh welcome welfare well west wet whale what whatever wheat wheel when where whereas whether which while whisper white who whole whom whose why wide wife wild will win wind window wine wing winner winter wipe wire wisdom wise wish with withdraw within without witness wolf woman wonder wood wooden word work worker world worried worry worth would wound wrap wrist write wrong yard year yell yellow yes yesterday yet yield you young your youth zone zoo"
).split(/\s+/);

const DICTIONARY = (() => {
  const set = new Set();
  for (const w of WORD_LIST) {
    if (!/^[a-z]{2,15}$/.test(w)) continue;
    set.add(w);
    if (!w.endsWith("s")) set.add(`${w}s`);
    if (w.endsWith("e")) set.add(`${w}d`);
    else if (w.length > 2) set.add(`${w}ed`);
    set.add(w.endsWith("e") ? `${w.slice(0, -1)}ing` : `${w}ing`);
  }
  return [...set];
})();

function WordUnscrambler() {
  const [letters, setLetters] = useState("listen");
  const [minLen, setMinLen] = useState(3);
  const [searched, setSearched] = useState("");
  const results = useMemo(() => {
    const clean = searched.toLowerCase().replace(/[^a-z]/g, "");
    if (clean.length < 2) return [];
    const counts = {};
    for (const ch of clean) counts[ch] = (counts[ch] || 0) + 1;
    return DICTIONARY.filter((w) => {
      if (w.length > clean.length || w.length < minLen) return false;
      const c = { ...counts };
      for (const ch of w) {
        if (!c[ch]) return false;
        c[ch] -= 1;
      }
      return true;
    }).sort((a, b) => b.length - a.length || a.localeCompare(b));
  }, [searched, minLen]);
  const grouped = useMemo(() => {
    const g = {};
    results.forEach((w) => { (g[w.length] = g[w.length] || []).push(w); });
    return Object.entries(g).sort((a, b) => b[0] - a[0]);
  }, [results]);
  const clean = letters.toLowerCase().replace(/[^a-z]/g, "");
  return (
    <div className="widget">
      <div className="row">
        <TextField id="unscramble-letters" label="Your letters" value={letters}
          onChange={(v) => setLetters(v.replace(/[^a-zA-Z]/g, "").slice(0, 15))}
          placeholder="e.g. listen" />
        <SelectField id="unscramble-min" label="Minimum length" value={String(minLen)}
          onChange={(v) => setMinLen(parseInt(v, 10))}
          choices={[["2", "2 letters"], ["3", "3 letters"], ["4", "4 letters"], ["5", "5 letters"]]} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" disabled={clean.length < 2}
          onClick={() => setSearched(clean)}>Unscramble</button>
        <button type="button" className="btn secondary small"
          onClick={() => { setLetters(""); setSearched(""); }} disabled={!letters}>Clear</button>
        {searched && <span className="hint" role="status">{results.length} word{results.length === 1 ? "" : "s"} found from “{searched}”</span>}
      </div>
      {searched && results.length === 0 && (
        <div className="note-box">No words found in the built-in dictionary for those letters. Try different letters or a shorter minimum length.</div>
      )}
      {grouped.map(([len, words]) => (
        <div key={len}>
          <span className="field-label">{len}-letter words ({words.length})</span>
          <div className="chips">
            {words.slice(0, 120).map((w) => (
              <span key={w} className="chip" style={w.length === searched.length ? { fontWeight: 800 } : undefined}>{w}</span>
            ))}
            {words.length > 120 && <span className="chip">+{words.length - 120} more</span>}
          </div>
        </div>
      ))}
      {results.length > 0 && (
        <div className="btn-row"><CopyButton text={results.join("\n")} label="Copy word list" /></div>
      )}
      <p className="hint">Built-in dictionary of {DICTIONARY.length.toLocaleString()} common words and forms — great for casual games, but not the full official Scrabble list. Bold words use all your letters.</p>
    </div>
  );
}

function SynonymFinder() {
  const [word, setWord] = useState("happy");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [synonyms, setSynonyms] = useState(null);
  const [related, setRelated] = useState([]);
  const [searched, setSearched] = useState("");

  const run = async (raw) => {
    const w = (raw || "").trim().toLowerCase();
    if (!w) return;
    setWord(w);
    setBusy(true); setError(""); setSynonyms(null); setRelated([]);
    try {
      const [synRes, relRes] = await Promise.all([
        fetch(`https://api.datamuse.com/words?rel_syn=${encodeURIComponent(w)}&max=40`),
        fetch(`https://api.datamuse.com/words?ml=${encodeURIComponent(w)}&max=24`),
      ]);
      if (!synRes.ok) throw new Error("bad");
      const syn = await synRes.json();
      const rel = relRes.ok ? await relRes.json() : [];
      const synWords = syn.map((x) => x.word);
      setSynonyms(synWords);
      setRelated(rel.map((x) => x.word).filter((x) => x !== w && !synWords.includes(x)));
      setSearched(w);
    } catch {
      setError(apiError("the Datamuse word API"));
    } finally {
      setBusy(false);
    }
  };
  const chipRow = (words) => (
    <div className="chips">
      {words.map((w) => (
        <button key={w} type="button" className="chip" onClick={() => run(w)}
          aria-label={`Find synonyms for ${w}`}>{w}</button>
      ))}
    </div>
  );
  return (
    <div className="widget">
      <div className="row">
        <TextField id="syn-word" label="Word" value={word} onChange={setWord} placeholder="e.g. happy" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => run(word)} disabled={busy || !word.trim()}>
          {busy ? "Searching…" : "Find synonyms"}
        </button>
        <button type="button" className="btn secondary small"
          onClick={() => { setWord(""); setSynonyms(null); setRelated([]); setError(""); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {synonyms && synonyms.length === 0 && (
        <div className="note-box">No synonyms found for “{searched}”. Check the spelling or try the base form of the word.</div>
      )}
      {synonyms && synonyms.length > 0 && (
        <div>
          <span className="field-label">Synonyms for “{searched}” — click any word to explore it</span>
          {chipRow(synonyms)}
        </div>
      )}
      {related.length > 0 && (
        <div>
          <span className="field-label">Related words</span>
          {chipRow(related)}
        </div>
      )}
      {synonyms && synonyms.length > 0 && (
        <div className="btn-row"><CopyButton text={synonyms.join(", ")} label="Copy synonyms" /></div>
      )}
      <p className="hint">Results from the free Datamuse API; your search word is sent to api.datamuse.com. Near-synonyms may differ in tone — check context before using.</p>
    </div>
  );
}

function DictionaryTool() {
  const [word, setWord] = useState("serendipity");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [entry, setEntry] = useState(null);

  const run = async (raw) => {
    const w = (raw || "").trim().toLowerCase();
    if (!w) return;
    setWord(w);
    setBusy(true); setError(""); setEntry(null);
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`);
      if (res.status === 404) {
        setError(`No definition found for “${w}”. Check spelling, or try the singular/base form — slang and brand names may not be listed.`);
        return;
      }
      if (!res.ok) throw new Error("bad");
      const data = await res.json();
      setEntry(data[0]);
    } catch {
      setError(apiError("the Dictionary API"));
    } finally {
      setBusy(false);
    }
  };
  const audio = entry && (entry.phonetics || []).find((p) => p.audio);
  const phonetic = entry && (entry.phonetic || (entry.phonetics || []).find((p) => p.text)?.text || "");
  return (
    <div className="widget">
      <div className="row">
        <TextField id="dict-word" label="Word to define" value={word} onChange={setWord} placeholder="e.g. serendipity" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => run(word)} disabled={busy || !word.trim()}>
          {busy ? "Looking up…" : "Look up"}
        </button>
        <button type="button" className="btn secondary small"
          onClick={() => { setWord(""); setEntry(null); setError(""); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {entry && (
        <div aria-live="polite">
          <p className="widget-h3" style={{ marginBottom: 4 }}>
            {entry.word} {phonetic && <span className="hint">{phonetic}</span>}
          </p>
          {audio && (
            <div className="btn-row">
              <audio controls src={audio.audio.startsWith("//") ? `https:${audio.audio}` : audio.audio}
                aria-label={`Pronunciation of ${entry.word}`} />
            </div>
          )}
          {(entry.meanings || []).map((m, i) => (
            <div key={i}>
              <span className="field-label">{m.partOfSpeech}</span>
              <ol style={{ marginTop: 4 }}>
                {(m.definitions || []).slice(0, 5).map((d, j) => (
                  <li key={j}>
                    {d.definition}
                    {d.example && <div className="hint">“{d.example}”</div>}
                  </li>
                ))}
              </ol>
              {(m.synonyms || []).length > 0 && (
                <div className="chips" aria-label="Synonyms">
                  <span className="hint">Synonyms:</span>
                  {m.synonyms.slice(0, 10).map((s) => (
                    <button key={s} type="button" className="chip" onClick={() => run(s)}>{s}</button>
                  ))}
                </div>
              )}
              {(m.antonyms || []).length > 0 && (
                <div className="hint">Antonyms: {m.antonyms.slice(0, 8).join(", ")}</div>
              )}
            </div>
          ))}
        </div>
      )}
      <p className="hint">Definitions from the free Dictionary API (dictionaryapi.dev); your search word is sent there to fetch results.</p>
    </div>
  );
}

const TRANSLATE_LANGS = [
  ["en", "English"], ["ur", "Urdu"], ["ar", "Arabic"], ["hi", "Hindi"],
  ["es", "Spanish"], ["fr", "French"], ["de", "German"], ["pt", "Portuguese"],
  ["it", "Italian"], ["ru", "Russian"], ["tr", "Turkish"], ["fa", "Persian"],
  ["ps", "Pashto"], ["bn", "Bengali"], ["pa", "Punjabi"], ["zh-CN", "Chinese (Simplified)"],
  ["ja", "Japanese"], ["ko", "Korean"], ["id", "Indonesian"], ["ms", "Malay"],
  ["nl", "Dutch"], ["pl", "Polish"], ["sv", "Swedish"], ["th", "Thai"], ["vi", "Vietnamese"],
];

function LanguageTranslator() {
  const [from, setFrom] = useState("en");
  const [to, setTo] = useState("ur");
  const [input, setInput] = useState("Knowledge is power, but character is more important.");
  const [output, setOutput] = useState("");
  const [quality, setQuality] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    const text = input.trim();
    if (!text) return;
    if (from === to) { setError("Choose two different languages."); return; }
    setBusy(true); setError(""); setOutput(""); setQuality(null);
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 500))}&langpair=${encodeURIComponent(from)}|${encodeURIComponent(to)}`
      );
      if (!res.ok) throw new Error("bad");
      const data = await res.json();
      const status = String(data.responseStatus || "");
      const translated = data.responseData && data.responseData.translatedText;
      if (status === "429" || /QUERY LENGTH LIMIT|USED ALL AVAILABLE FREE TRANSLATIONS/i.test(translated || "")) {
        setError("The free MyMemory daily limit for your connection has been reached. Please try again tomorrow, or translate shorter text.");
        return;
      }
      if (!translated || status.startsWith("4")) {
        setError("Translation failed for that text/language pair. Try shorter text or another language combination.");
        return;
      }
      setOutput(translated);
      const match = data.responseData.match;
      if (typeof match === "number") setQuality(Math.round(match * 100));
    } catch {
      setError(apiError("the MyMemory translation API"));
    } finally {
      setBusy(false);
    }
  };
  const swap = () => {
    setFrom(to); setTo(from);
    if (output) { setInput(output); setOutput(""); }
  };
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="tr-from" label="From" value={from} onChange={setFrom} choices={TRANSLATE_LANGS} />
        <div className="grow" style={{ alignSelf: "end" }}>
          <button type="button" className="btn secondary" onClick={swap} aria-label="Swap languages">⇄ Swap</button>
        </div>
        <SelectField id="tr-to" label="To" value={to} onChange={setTo} choices={TRANSLATE_LANGS} />
      </div>
      <div>
        <label className="field-label" htmlFor="tr-input">Text to translate</label>
        <textarea id="tr-input" rows={4} maxLength={500} value={input}
          onChange={(e) => setInput(e.target.value)} placeholder="Type or paste text (max 500 characters)…" />
        <div className="hint">{input.length}/500 characters</div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={run} disabled={busy || !input.trim()}>
          {busy ? "Translating…" : "Translate"}
        </button>
        <button type="button" className="btn secondary small"
          onClick={() => { setInput(""); setOutput(""); setError(""); setQuality(null); }} disabled={!input && !output}>
          Clear
        </button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div>
        <span className="field-label">Translation{quality !== null ? ` (match quality ~${quality}%)` : ""}</span>
        <div className="output-box" aria-live="polite" dir={["ur", "ar", "fa", "ps"].includes(to) ? "rtl" : "ltr"}>
          {output || <span className="hint">Your translation will appear here.</span>}
        </div>
      </div>
      <div className="btn-row"><CopyButton text={output} label="Copy translation" /></div>
      <p className="hint">Powered by the free MyMemory API — your text is sent there for translation, and a daily free limit applies. Avoid confidential text; machine translation can mishandle idioms and formal documents.</p>
    </div>
  );
}

function LeaveApplication() {
  const [kind, setKind] = useState("school");
  const [name, setName] = useState("Ahmed Khan");
  const [detail, setDetail] = useState("Class 10-A, Roll No. 12");
  const [recipient, setRecipient] = useState("The Principal");
  const [institution, setInstitution] = useState("Government High School, Taunsa");
  const [city, setCity] = useState("Taunsa");
  const [reason, setReason] = useState("illness");
  const [customReason, setCustomReason] = useState("");
  const [fromDate, setFromDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [toDate, setToDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));

  const letter = useMemo(() => {
    const fmtD = (iso) => {
      const d = new Date(`${iso}T00:00:00`);
      return Number.isNaN(d.getTime()) ? iso
        : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    };
    const days = Math.max(1, Math.round((new Date(toDate) - new Date(fromDate)) / 86400000) + 1);
    const dayWord = days === 1 ? "one day" : `${days} days`;
    const reasonText = {
      illness: "I am suffering from fever and the doctor has advised me complete rest",
      family: "I have to attend an important family function at home",
      urgent: "some urgent work has arisen at home which requires my presence",
      travel: "I have to travel out of station with my family for an unavoidable purpose",
      custom: customReason.trim() || "an unavoidable reason",
    }[reason];
    const subject = kind === "school"
      ? `Subject: Application for ${dayWord} leave`
      : `Subject: Request for ${dayWord} leave`;
    const body = kind === "school"
      ? `With due respect, it is stated that ${reasonText}. Therefore, I shall not be able to attend school from ${fmtD(fromDate)} to ${fmtD(toDate)} (${dayWord}).\n\nKindly grant me leave for the above-mentioned days. I shall be very thankful to you and will complete all missed work on my return.`
      : `With due respect, it is stated that ${reasonText}. Therefore, I request leave from ${fmtD(fromDate)} to ${fmtD(toDate)} (${dayWord}). I have handed over my urgent tasks and will remain reachable on phone for anything critical.\n\nKindly approve my leave for the above-mentioned days. I shall be grateful to you.`;
    return [
      `To,\n${recipient},\n${institution}.`,
      subject,
      "Respected Sir/Madam,",
      body,
      `Yours obediently,\n${name}\n${detail}\n${city}\nDate: ${fmtD(new Date().toISOString().slice(0, 10))}`,
    ].join("\n\n");
  }, [kind, name, detail, recipient, institution, city, reason, customReason, fromDate, toDate]);

  return (
    <div className="widget">
      <div className="row">
        <SelectField id="leave-kind" label="Application type" value={kind}
          onChange={(v) => {
            setKind(v);
            if (v === "office") { setRecipient("The Manager"); setDetail("Accounts Officer"); setInstitution("HamzixTech Studio"); }
            else { setRecipient("The Principal"); setDetail("Class 10-A, Roll No. 12"); setInstitution("Government High School, Taunsa"); }
          }}
          choices={[["school", "School / College"], ["office", "Office"]]} />
        <TextField id="leave-name" label="Your name" value={name} onChange={setName} />
        <TextField id="leave-detail" label={kind === "school" ? "Class & roll no." : "Designation"} value={detail} onChange={setDetail} />
      </div>
      <div className="row">
        <TextField id="leave-recipient" label="Addressed to" value={recipient} onChange={setRecipient} />
        <TextField id="leave-inst" label={kind === "school" ? "School / college" : "Company / department"} value={institution} onChange={setInstitution} />
        <TextField id="leave-city" label="City" value={city} onChange={setCity} />
      </div>
      <div className="row">
        <SelectField id="leave-reason" label="Reason" value={reason} onChange={setReason}
          choices={[["illness", "Illness / fever"], ["family", "Family function"], ["urgent", "Urgent work at home"], ["travel", "Out-of-station travel"], ["custom", "Write my own reason"]]} />
        <div className="grow">
          <label className="field-label" htmlFor="leave-from">Leave from</label>
          <input id="leave-from" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="leave-to">Leave to</label>
          <input id="leave-to" type="date" value={toDate} min={fromDate} onChange={(e) => setToDate(e.target.value)} />
        </div>
      </div>
      {reason === "custom" && (
        <div>
          <label className="field-label" htmlFor="leave-custom">Your reason (complete the sentence: “it is stated that …”)</label>
          <textarea id="leave-custom" rows={2} value={customReason} onChange={(e) => setCustomReason(e.target.value)}
            placeholder="e.g. I have to appear in an interview in Multan" />
        </div>
      )}
      <div>
        <span className="field-label">Your leave application</span>
        <div className="output-box" aria-live="polite" style={{ whiteSpace: "pre-wrap" }}>{letter}</div>
      </div>
      <div className="btn-row">
        <CopyButton text={letter} label="Copy application" />
        <button type="button" className="btn secondary small"
          onClick={() => downloadText(letter, "leave-application.txt")}>⬇ Download .txt</button>
      </div>
      <p className="hint">Many schools prefer the application handwritten on plain paper — copy this text neatly and sign it. Attach a medical certificate for long sick leave if asked.</p>
    </div>
  );
}

/* ───────────────────────── calculators ───────────────────────── */

function SipCalculator() {
  const [monthly, setMonthly] = useState(10000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(10);
  const [stepUp, setStepUp] = useState(0);
  const result = useMemo(() => {
    const p0 = num(monthly); const r = num(rate) / 100 / 12;
    const yrs = Math.round(num(years)); const su = num(stepUp) / 100;
    if (!(p0 > 0) || !(yrs > 0) || !Number.isFinite(r)) return null;
    let balance = 0; let invested = 0; let p = p0;
    const rows = [];
    for (let y = 1; y <= yrs; y++) {
      for (let m = 0; m < 12; m++) {
        balance = (balance + p) * (1 + r);
        invested += p;
      }
      rows.push({ year: y, monthly: p, invested, value: balance });
      p = p * (1 + su);
    }
    return { invested, value: balance, gains: balance - invested, rows };
  }, [monthly, rate, years, stepUp]);
  return (
    <div className="widget">
      <div className="row">
        <NumField id="sip-monthly" label="Monthly investment" value={monthly} onChange={setMonthly} min={0} />
        <NumField id="sip-rate" label="Expected annual return" value={rate} onChange={setRate} suffix="%" />
        <NumField id="sip-years" label="Time period" value={years} onChange={setYears} min={1} max={50} step={1} suffix="years" />
        <NumField id="sip-step" label="Annual step-up (optional)" value={stepUp} onChange={setStepUp} min={0} suffix="%" />
      </div>
      {!result && <div className="note-box">Enter a monthly amount and time period to see the projection.</div>}
      {result && (
        <>
          <ResultGrid rows={[
            { value: money(result.value), label: "Maturity value" },
            { value: money(result.invested), label: "Total invested" },
            { value: money(result.gains), label: "Estimated gains" },
          ]} />
          <div className="table-wrap" style={{ maxHeight: 300, overflow: "auto" }}>
            <table className="data-table">
              <thead><tr><th>Year</th><th>Monthly</th><th>Invested so far</th><th>Value</th></tr></thead>
              <tbody>
                {result.rows.map((r) => (
                  <tr key={r.year}>
                    <td>{r.year}</td><td>{money(r.monthly)}</td>
                    <td>{money(r.invested)}</td><td>{money(r.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <p className="hint">Educational estimate with monthly compounding. Market returns are not guaranteed — try a conservative return for planning.</p>
    </div>
  );
}

function GstCalculator() {
  const [amount, setAmount] = useState(10000);
  const [rate, setRate] = useState("18");
  const [customRate, setCustomRate] = useState(18);
  const [mode, setMode] = useState("add");
  const [split, setSplit] = useState(false);
  const effectiveRate = rate === "custom" ? num(customRate) : num(rate);
  const result = useMemo(() => {
    const a = num(amount); const r = effectiveRate;
    if (!(a >= 0) || !(r >= 0)) return null;
    if (mode === "add") {
      const tax = (a * r) / 100;
      return { base: a, tax, total: a + tax };
    }
    const base = a / (1 + r / 100);
    return { base, tax: a - base, total: a };
  }, [amount, effectiveRate, mode]);
  return (
    <div className="widget">
      <div className="row">
        <NumField id="gst-amount" label="Amount" value={amount} onChange={setAmount} min={0} />
        <SelectField id="gst-rate" label="GST / VAT rate" value={rate} onChange={setRate}
          choices={[["18", "18% (Pakistan standard / India slab)"], ["5", "5%"], ["12", "12%"], ["17", "17%"], ["28", "28%"], ["0", "0% (exempt)"], ["custom", "Custom rate…"]]} />
        {rate === "custom" && (
          <NumField id="gst-custom" label="Custom rate" value={customRate} onChange={setCustomRate} min={0} suffix="%" />
        )}
        <SelectField id="gst-mode" label="Calculation" value={mode} onChange={setMode}
          choices={[["add", "Add GST to amount"], ["remove", "Remove GST from total"]]} />
      </div>
      <label>
        <input type="checkbox" checked={split} onChange={(e) => setSplit(e.target.checked)} />
        {" "}Split into CGST + SGST (India, intra-state)
      </label>
      {result && (
        <ResultGrid rows={[
          { value: money(result.base), label: "Base amount (excl. tax)" },
          { value: money(result.tax), label: `GST @ ${fmt(effectiveRate)}%` },
          { value: money(result.total), label: "Total (incl. tax)" },
          ...(split ? [
            { value: money(result.tax / 2), label: `CGST @ ${fmt(effectiveRate / 2)}%` },
            { value: money(result.tax / 2), label: `SGST @ ${fmt(effectiveRate / 2)}%` },
          ] : []),
        ]} />
      )}
      <p className="hint">Rates change by country, sector and province — confirm the current rate (for example with FBR in Pakistan) before invoicing.</p>
    </div>
  );
}

function GratuityCalculator() {
  const [salary, setSalary] = useState(80000);
  const [years, setYears] = useState(10);
  const [months, setMonths] = useState(0);
  const result = useMemo(() => {
    const s = num(salary);
    const totalYears = (num(years) || 0) + (num(months) || 0) / 12;
    if (!(s > 0) || !(totalYears > 0)) return null;
    return { totalYears, amount: s * totalYears, perYear: s };
  }, [salary, years, months]);
  return (
    <div className="widget">
      <div className="row">
        <NumField id="grat-salary" label="Last drawn monthly salary (Rs)" value={salary} onChange={setSalary} min={0} />
        <NumField id="grat-years" label="Completed years of service" value={years} onChange={setYears} min={0} step={1} />
        <NumField id="grat-months" label="Extra months" value={months} onChange={setMonths} min={0} max={11} step={1} />
      </div>
      {result && (
        <ResultGrid rows={[
          { value: `Rs ${money(result.amount)}`, label: "Estimated gratuity" },
          { value: `${fmt(result.totalYears)} years`, label: "Service counted" },
          { value: `Rs ${money(result.perYear)}`, label: "Per year (30 days' wages)" },
        ]} />
      )}
      <div className="note-box">
        Estimate only: based on the commonly applied Pakistan formula of 30 days' last-drawn wages per completed year of service.
        Eligibility, provincial rules, provident-fund arrangements and your contract/fund rules can change the actual amount — confirm with HR or a labour-law adviser.
      </div>
    </div>
  );
}

function FitranaCalculator() {
  const [people, setPeople] = useState(5);
  const [rate, setRate] = useState(300);
  const [basis, setBasis] = useState("wheat");
  const total = (num(people) || 0) * (num(rate) || 0);
  const basisNote = {
    wheat: "Half a Sa'a (≈1.6–2 kg) of wheat per person.",
    barley: "One Sa'a of barley per person.",
    dates: "One Sa'a of dates per person.",
    raisins: "One Sa'a of raisins per person.",
    cash: "Cash value announced by your local scholars/committee.",
  }[basis];
  return (
    <div className="widget">
      <div className="row">
        <NumField id="fit-people" label="People you are paying for" value={people} onChange={setPeople} min={1} step={1} />
        <NumField id="fit-rate" label="Fitrana per person (Rs) — editable" value={rate} onChange={setRate} min={0} />
        <SelectField id="fit-basis" label="Commodity basis" value={basis} onChange={setBasis}
          choices={[["wheat", "Wheat"], ["barley", "Barley"], ["dates", "Dates"], ["raisins", "Raisins"], ["cash", "Announced cash rate"]]} />
      </div>
      <p className="hint">{basisNote}</p>
      <ResultGrid rows={[
        { value: `Rs ${money(total)}`, label: "Total Fitrana to pay" },
        { value: fmt(num(people) || 0, 0), label: "People" },
        { value: `Rs ${money(num(rate) || 0)}`, label: "Per person" },
      ]} />
      <div className="note-box">
        The per-person amount changes every year with food prices and differs by city. Enter the rate announced for your area this Ramadan — the pre-filled figure is only a placeholder, not a fatwa. Pay before the Eid-ul-Fitr prayer.
      </div>
    </div>
  );
}

function MacroCalculator() {
  const [sex, setSex] = useState("male");
  const [age, setAge] = useState(28);
  const [weight, setWeight] = useState(75);
  const [height, setHeight] = useState(175);
  const [activity, setActivity] = useState("1.55");
  const [goal, setGoal] = useState("-500");
  const [split, setSplit] = useState("30,40,30");
  const result = useMemo(() => {
    const w = num(weight); const h = num(height); const a = num(age);
    if (!(w > 0) || !(h > 0) || !(a > 0)) return null;
    const bmr = 10 * w + 6.25 * h - 5 * a + (sex === "male" ? 5 : -161);
    const tdee = bmr * num(activity);
    const calories = Math.max(1200, tdee + num(goal));
    const [p, c, f] = split.split(",").map(Number);
    return {
      bmr, tdee, calories,
      protein: (calories * p) / 100 / 4,
      carbs: (calories * c) / 100 / 4,
      fat: (calories * f) / 100 / 9,
      p, c, f,
    };
  }, [sex, age, weight, height, activity, goal, split]);
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="macro-sex" label="Sex" value={sex} onChange={setSex}
          choices={[["male", "Male"], ["female", "Female"]]} />
        <NumField id="macro-age" label="Age" value={age} onChange={setAge} min={10} max={100} step={1} suffix="years" />
        <NumField id="macro-weight" label="Weight" value={weight} onChange={setWeight} min={0} suffix="kg" />
        <NumField id="macro-height" label="Height" value={height} onChange={setHeight} min={0} suffix="cm" />
      </div>
      <div className="row">
        <SelectField id="macro-activity" label="Activity level" value={activity} onChange={setActivity}
          choices={[["1.2", "Sedentary (desk job)"], ["1.375", "Light (1–3 workouts/week)"], ["1.55", "Moderate (3–5/week)"], ["1.725", "Very active (6–7/week)"], ["1.9", "Athlete / physical job"]]} />
        <SelectField id="macro-goal" label="Goal" value={goal} onChange={setGoal}
          choices={[["-500", "Lose fat (−500 kcal)"], ["-250", "Lose slowly (−250 kcal)"], ["0", "Maintain weight"], ["250", "Gain muscle (+250 kcal)"], ["500", "Gain fast (+500 kcal)"]]} />
        <SelectField id="macro-split" label="Macro split (P/C/F %)" value={split} onChange={setSplit}
          choices={[["30,40,30", "Balanced 30/40/30"], ["40,30,30", "High protein 40/30/30"], ["35,35,30", "Even 35/35/30"], ["30,20,50", "Low carb 30/20/50"], ["25,50,25", "High carb 25/50/25"]]} />
      </div>
      {result && (
        <ResultGrid rows={[
          { value: `${fmt(result.calories, 0)} kcal`, label: "Daily calorie target" },
          { value: `${fmt(result.protein, 0)} g`, label: `Protein (${result.p}%)` },
          { value: `${fmt(result.carbs, 0)} g`, label: `Carbs (${result.c}%)` },
          { value: `${fmt(result.fat, 0)} g`, label: `Fat (${result.f}%)` },
          { value: `${fmt(result.tdee, 0)} kcal`, label: "Maintenance (TDEE)" },
          { value: `${fmt(result.bmr, 0)} kcal`, label: "BMR" },
        ]} />
      )}
      <p className="hint">Estimate using the Mifflin-St Jeor equation. Adjust by ~100–200 kcal after 2–3 weeks based on your weight trend. Not medical advice.</p>
    </div>
  );
}

function ProteinCalculator() {
  const [weight, setWeight] = useState(75);
  const [unit, setUnit] = useState("kg");
  const [goal, setGoal] = useState("1.8");
  const [meals, setMeals] = useState(3);
  const result = useMemo(() => {
    const w = num(weight);
    if (!(w > 0)) return null;
    const kg = unit === "lb" ? w * 0.453592 : w;
    const factor = num(goal);
    const target = kg * factor;
    return {
      kg,
      target,
      low: kg * Math.max(0.8, factor - 0.3),
      high: kg * (factor + 0.4),
      perMeal: target / Math.max(1, num(meals) || 3),
    };
  }, [weight, unit, goal, meals]);
  return (
    <div className="widget">
      <div className="row">
        <NumField id="prot-weight" label="Body weight" value={weight} onChange={setWeight} min={0} />
        <SelectField id="prot-unit" label="Unit" value={unit} onChange={setUnit}
          choices={[["kg", "Kilograms (kg)"], ["lb", "Pounds (lb)"]]} />
        <SelectField id="prot-goal" label="Activity / goal" value={goal} onChange={setGoal}
          choices={[
            ["0.8", "Sedentary (0.8 g/kg)"],
            ["1.2", "Lightly active (1.2 g/kg)"],
            ["1.6", "Active / general fitness (1.6 g/kg)"],
            ["1.8", "Muscle gain (1.8 g/kg)"],
            ["2.2", "Fat loss, keep muscle (2.2 g/kg)"],
            ["2.4", "Athlete / contest prep (2.4 g/kg)"],
          ]} />
        <NumField id="prot-meals" label="Meals per day" value={meals} onChange={setMeals} min={1} max={6} step={1} />
      </div>
      {result && (
        <ResultGrid rows={[
          { value: `${fmt(result.target, 0)} g`, label: "Daily protein target" },
          { value: `${fmt(result.low, 0)}–${fmt(result.high, 0)} g`, label: "Reasonable range" },
          { value: `${fmt(result.perMeal, 0)} g`, label: "Per meal" },
          { value: `${fmt(result.kg, 1)} kg`, label: "Weight used" },
        ]} />
      )}
      <p className="hint">If you carry significant body fat, base the target on your goal weight. People with kidney conditions should follow medical guidance instead.</p>
    </div>
  );
}

const SHOE_TABLES = {
  men: [
    // [US, UK, EU, cm]
    [6, 5.5, 38.5, 24.1], [6.5, 6, 39, 24.5], [7, 6.5, 40, 25.0], [7.5, 7, 40.5, 25.4],
    [8, 7.5, 41, 25.7], [8.5, 8, 42, 26.0], [9, 8.5, 42.5, 26.7], [9.5, 9, 43, 27.1],
    [10, 9.5, 44, 27.4], [10.5, 10, 44.5, 27.8], [11, 10.5, 45, 28.3], [11.5, 11, 45.5, 28.7],
    [12, 11.5, 46, 29.2], [13, 12.5, 47.5, 30.0], [14, 13.5, 48.5, 30.8],
  ],
  women: [
    [5, 3, 35.5, 22.1], [5.5, 3.5, 36, 22.5], [6, 4, 36.5, 22.9], [6.5, 4.5, 37.5, 23.3],
    [7, 5, 38, 23.7], [7.5, 5.5, 38.5, 24.1], [8, 6, 39, 24.5], [8.5, 6.5, 40, 25.0],
    [9, 7, 40.5, 25.4], [9.5, 7.5, 41, 25.7], [10, 8, 42, 26.0], [10.5, 8.5, 42.5, 26.5],
    [11, 9, 43, 27.1], [12, 10, 44.5, 27.9],
  ],
};

function ShoeSizeConverter() {
  const [gender, setGender] = useState("men");
  const [system, setSystem] = useState("uk");
  const [size, setSize] = useState(8);
  const table = SHOE_TABLES[gender];
  const colIdx = { us: 0, uk: 1, pk: 1, eu: 2, cm: 3 }[system];
  const match = useMemo(() => {
    const s = num(size);
    if (!Number.isFinite(s)) return null;
    let best = null;
    table.forEach((row) => {
      const diff = Math.abs(row[colIdx] - s);
      if (!best || diff < best.diff) best = { row, diff };
    });
    return best;
  }, [size, table, colIdx]);
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="shoe-gender" label="Sizing" value={gender} onChange={setGender}
          choices={[["men", "Men"], ["women", "Women"]]} />
        <SelectField id="shoe-system" label="I know my size in" value={system} onChange={setSystem}
          choices={[["uk", "UK"], ["pk", "Pakistan (PK ≈ UK)"], ["us", "US"], ["eu", "EU"], ["cm", "Foot length (cm)"]]} />
        <NumField id="shoe-size" label="Size" value={size} onChange={setSize} min={0} step={0.5} />
      </div>
      {match && (
        <ResultGrid rows={[
          { value: fmt(match.row[0], 1), label: "US" },
          { value: fmt(match.row[1], 1), label: "UK" },
          { value: fmt(match.row[1], 1), label: "Pakistan (PK)" },
          { value: fmt(match.row[2], 1), label: "EU" },
          { value: `${fmt(match.row[3], 1)} cm`, label: "Foot length" },
        ]} />
      )}
      <div className="table-wrap" style={{ maxHeight: 280, overflow: "auto" }}>
        <table className="data-table">
          <thead><tr><th>US</th><th>UK / PK</th><th>EU</th><th>Foot (cm)</th></tr></thead>
          <tbody>
            {table.map((row, i) => (
              <tr key={i} style={match && match.row === row ? { fontWeight: 800 } : undefined}>
                <td>{fmt(row[0], 1)}</td><td>{fmt(row[1], 1)}</td>
                <td>{fmt(row[2], 1)}</td><td>{fmt(row[3], 1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">Conversions are approximate — brands vary. Foot length in cm is the most reliable guide; measure in the evening and allow ~0.5 cm room.</p>
    </div>
  );
}

const INGREDIENTS = {
  "All-purpose flour": 120, "Bread flour": 127, "Whole wheat flour": 113,
  "Granulated sugar": 200, "Brown sugar (packed)": 220, "Powdered sugar": 120,
  "Butter": 227, "Milk / water": 240, "Oil": 218, "Honey": 340,
  "Uncooked rice": 185, "Cooked rice": 195, "Rolled oats": 90,
  "Cocoa powder": 100, "Cornstarch": 128, "Grated cheese": 113,
  "Chopped nuts": 120, "Breadcrumbs": 108, "Yogurt": 245, "Cream": 238,
};
const COOK_UNITS = { cup: 240, tbsp: 15, tsp: 5, ml: 1, litre: 1000, floz: 29.5735 };

function CookingConverter() {
  const [ingredient, setIngredient] = useState("All-purpose flour");
  const [amount, setAmount] = useState(1);
  const [from, setFrom] = useState("cup");
  const [to, setTo] = useState("g");
  const result = useMemo(() => {
    const a = num(amount);
    if (!(a >= 0)) return null;
    const gramsPerCup = INGREDIENTS[ingredient];
    const toGrams = (val, unit) =>
      unit === "g" ? val
      : unit === "oz" ? val * 28.3495
      : unit === "kg" ? val * 1000
      : (val * COOK_UNITS[unit] / 240) * gramsPerCup;
    const fromGrams = (g, unit) =>
      unit === "g" ? g
      : unit === "oz" ? g / 28.3495
      : unit === "kg" ? g / 1000
      : (g / gramsPerCup) * (240 / COOK_UNITS[unit]);
    const grams = toGrams(a, from);
    return { value: fromGrams(grams, to), grams, ml: (grams / gramsPerCup) * 240 };
  }, [ingredient, amount, from, to]);
  const unitChoices = [
    ["cup", "Cups"], ["tbsp", "Tablespoons (tbsp)"], ["tsp", "Teaspoons (tsp)"],
    ["ml", "Millilitres (ml)"], ["litre", "Litres"], ["floz", "Fluid ounces"],
    ["g", "Grams (g)"], ["kg", "Kilograms (kg)"], ["oz", "Ounces (oz, weight)"],
  ];
  const unitLabel = (u) => unitChoices.find(([v]) => v === u)[1];
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="cook-ing" label="Ingredient" value={ingredient} onChange={setIngredient}
          choices={Object.keys(INGREDIENTS).map((k) => [k, k])} />
        <NumField id="cook-amount" label="Amount" value={amount} onChange={setAmount} min={0} />
      </div>
      <div className="row">
        <SelectField id="cook-from" label="From" value={from} onChange={setFrom} choices={unitChoices} />
        <div className="grow" style={{ alignSelf: "end" }}>
          <button type="button" className="btn secondary"
            onClick={() => { setFrom(to); setTo(from); }} aria-label="Swap units">⇄ Swap</button>
        </div>
        <SelectField id="cook-to" label="To" value={to} onChange={setTo} choices={unitChoices} />
      </div>
      {result && (
        <ResultGrid rows={[
          { value: `${fmt(result.value, result.value < 10 ? 2 : 1)}`, label: unitLabel(to) },
          { value: `${fmt(result.grams, 0)} g`, label: "Weight" },
          { value: `${fmt(result.ml, 0)} ml`, label: "Volume" },
          { value: `${INGREDIENTS[ingredient]} g`, label: "1 cup of this ingredient" },
        ]} />
      )}
      <p className="hint">Uses standard ingredient densities (1 cup = 240 ml, 1 tbsp = 15 ml). Scooping technique changes results — weighing is most accurate for baking.</p>
    </div>
  );
}

const COMMON_ZONES = [
  "Asia/Karachi", "Asia/Dubai", "Asia/Kolkata", "Asia/Dhaka", "Asia/Singapore",
  "Asia/Tokyo", "Europe/London", "Europe/Berlin", "Europe/Paris",
  "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles",
  "America/Toronto", "Australia/Sydney", "Pacific/Auckland", "UTC",
];

function TimeZoneConverter() {
  const allZones = useMemo(() => {
    try {
      const supported = Intl.supportedValuesOf("timeZone");
      return [...COMMON_ZONES, ...supported.filter((z) => !COMMON_ZONES.includes(z))];
    } catch {
      return COMMON_ZONES;
    }
  }, []);
  const [dt, setDt] = useState(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });
  const [from, setFrom] = useState("Asia/Karachi");
  const [to, setTo] = useState("Europe/London");

  const result = useMemo(() => {
    if (!dt) return null;
    // Interpret the wall-clock input in the "from" zone: find the UTC
    // instant whose representation in that zone equals the input.
    const [datePart, timePart] = dt.split("T");
    const [y, mo, d] = datePart.split("-").map(Number);
    const [hh, mm] = (timePart || "00:00").split(":").map(Number);
    const asUTC = Date.UTC(y, mo - 1, d, hh, mm);
    const offsetMs = (zone, instant) => {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: zone, hour12: false,
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit",
      }).formatToParts(new Date(instant));
      const p = {};
      parts.forEach((x) => { p[x.type] = x.value; });
      const zonedAsUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
      return zonedAsUTC - instant;
    };
    let instant = asUTC - offsetMs(from, asUTC);
    instant = asUTC - offsetMs(from, instant); // refine across DST edges
    const fmtIn = (zone) => new Intl.DateTimeFormat("en-GB", {
      timeZone: zone, weekday: "short", day: "numeric", month: "short", year: "numeric",
      hour: "numeric", minute: "2-digit", hour12: true, timeZoneName: "short",
    }).format(new Date(instant));
    const diffH = (offsetMs(to, instant) - offsetMs(from, instant)) / 3600000;
    return { instant, fromText: fmtIn(from), toText: fmtIn(to), utcText: fmtIn("UTC"), diffH };
  }, [dt, from, to]);

  const zoneChoices = allZones.map((z) => [z, z.replace(/_/g, " ")]);
  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="tz-dt">Date & time</label>
          <input id="tz-dt" type="datetime-local" value={dt} onChange={(e) => setDt(e.target.value)} />
        </div>
        <button type="button" className="btn secondary small" style={{ alignSelf: "end" }}
          onClick={() => {
            const d = new Date();
            d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
            setDt(d.toISOString().slice(0, 16));
          }}>Now</button>
      </div>
      <div className="row">
        <SelectField id="tz-from" label="From time zone" value={from} onChange={setFrom} choices={zoneChoices} />
        <div className="grow" style={{ alignSelf: "end" }}>
          <button type="button" className="btn secondary"
            onClick={() => { setFrom(to); setTo(from); }} aria-label="Swap time zones">⇄ Swap</button>
        </div>
        <SelectField id="tz-to" label="To time zone" value={to} onChange={setTo} choices={zoneChoices} />
      </div>
      {result && (
        <>
          <ResultGrid rows={[
            { value: result.toText, label: to.replace(/_/g, " ") },
            { value: result.fromText, label: from.replace(/_/g, " ") },
            { value: `${result.diffH > 0 ? "+" : ""}${fmt(result.diffH, 2)} hours`, label: "Difference (to − from)" },
            { value: result.utcText, label: "UTC" },
          ]} />
        </>
      )}
      <p className="hint">Uses your browser's IANA timezone database, so daylight saving changes are handled for the exact date chosen.</p>
    </div>
  );
}

/* ───────────────────────── developer / design ───────────────────────── */

function HtmlMinifier() {
  const [input, setInput] = useState(
    '<!-- Header -->\n<div class="hero">\n  <h1>  Welcome   to my site  </h1>\n  <p>\n    This is a   sample paragraph.\n  </p>\n</div>'
  );
  const [removeComments, setRemoveComments] = useState(true);
  const [collapse, setCollapse] = useState(true);
  const result = useMemo(() => {
    if (!input) return { output: "", saved: 0, pct: 0 };
    // Protect whitespace-sensitive blocks.
    const protectedBlocks = [];
    let work = input.replace(/<(pre|textarea|script|style)\b[\s\S]*?<\/\1>/gi, (m) => {
      protectedBlocks.push(m);
      return `\u0000${protectedBlocks.length - 1}\u0000`;
    });
    if (removeComments) work = work.replace(/<!--(?!\[if)[\s\S]*?-->/g, "");
    if (collapse) {
      work = work
        .replace(/>\s+</g, "><")
        .replace(/\s{2,}/g, " ")
        .replace(/\s+>/g, ">")
        .replace(/<\s+/g, "<");
    }
    work = work.trim();
    const output = work.replace(/\u0000(\d+)\u0000/g, (_, i) => protectedBlocks[Number(i)]);
    const saved = input.length - output.length;
    return { output, saved, pct: input.length ? (saved / input.length) * 100 : 0 };
  }, [input, removeComments, collapse]);
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="htmlmin-in">Your HTML</label>
        <textarea id="htmlmin-in" className="mono" rows={8} value={input}
          onChange={(e) => setInput(e.target.value)} placeholder="Paste HTML here…" />
        <div className="hint">{input.length.toLocaleString()} characters</div>
      </div>
      <div className="row">
        <label>
          <input type="checkbox" checked={removeComments}
            onChange={(e) => setRemoveComments(e.target.checked)} /> Remove comments
        </label>
        <label>
          <input type="checkbox" checked={collapse}
            onChange={(e) => setCollapse(e.target.checked)} /> Collapse whitespace
        </label>
      </div>
      {result.output && (
        <ResultGrid rows={[
          { value: `${input.length.toLocaleString()} B`, label: "Original size" },
          { value: `${result.output.length.toLocaleString()} B`, label: "Minified size" },
          { value: `${result.saved.toLocaleString()} B (${fmt(result.pct, 1)}%)`, label: "Saved" },
        ]} />
      )}
      <div>
        <span className="field-label">Minified HTML</span>
        <div className="output-box mono" aria-live="polite" style={{ whiteSpace: "pre-wrap", wordBreak: "break-all", maxHeight: 260, overflow: "auto" }}>
          {result.output || <span className="hint">Minified output appears here as you type.</span>}
        </div>
      </div>
      <div className="btn-row">
        <CopyButton text={result.output} label="Copy minified HTML" />
        <button type="button" className="btn secondary small" disabled={!result.output}
          onClick={() => downloadText(result.output, "minified.html", "text/html;charset=utf-8")}>
          ⬇ Download .html
        </button>
        <button type="button" className="btn secondary small" onClick={() => setInput("")} disabled={!input}>Clear</button>
      </div>
      <p className="hint">Conservative minifier: pre, textarea, script and style contents are preserved untouched. Test before deploying; combine with gzip/Brotli for best results.</p>
    </div>
  );
}

function XmlFormatter() {
  const [input, setInput] = useState(
    '<?xml version="1.0" encoding="UTF-8"?><catalog><book id="1"><title>Web Design Basics</title><price>1500</price></book><book id="2"><title>JavaScript Guide</title><price>2200</price></book></catalog>'
  );
  const [indent, setIndent] = useState("2");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const parse = () => {
    const doc = new DOMParser().parseFromString(input, "application/xml");
    const err = doc.querySelector("parsererror");
    if (err) {
      throw new Error(
        "Invalid XML: " + (err.textContent || "parse error").replace(/\s+/g, " ").trim().slice(0, 220)
      );
    }
    return doc;
  };
  const formatNode = (node, pad, level) => {
    const indentStr = pad.repeat(level);
    if (node.nodeType === 3) return node.nodeValue.trim();
    if (node.nodeType === 8) return `${indentStr}<!--${node.nodeValue}-->`;
    if (node.nodeType === 4) return `${indentStr}<![CDATA[${node.nodeValue}]]>`;
    if (node.nodeType !== 1) return "";
    const attrs = [...node.attributes].map((a) => ` ${a.name}="${a.value}"`).join("");
    const children = [...node.childNodes];
    const elementChildren = children.filter((c) => c.nodeType === 1 || c.nodeType === 8 || c.nodeType === 4);
    const text = children.filter((c) => c.nodeType === 3).map((c) => c.nodeValue.trim()).join("");
    if (!children.length) return `${indentStr}<${node.tagName}${attrs}/>`;
    if (!elementChildren.length)
      return `${indentStr}<${node.tagName}${attrs}>${text}</${node.tagName}>`;
    const inner = children
      .map((c) => formatNode(c, pad, level + 1))
      .filter(Boolean)
      .join("\n");
    return `${indentStr}<${node.tagName}${attrs}>\n${inner}\n${indentStr}</${node.tagName}>`;
  };
  const run = (mode) => {
    setError(""); setSuccess(""); setOutput("");
    if (!input.trim()) { setError("Paste some XML first."); return; }
    try {
      const doc = parse();
      if (mode === "minify") {
        const serialized = new XMLSerializer().serializeToString(doc);
        setOutput(serialized.replace(/>\s+</g, "><").trim());
        setSuccess("Valid XML — minified successfully.");
      } else {
        const pad = indent === "tab" ? "\t" : " ".repeat(parseInt(indent, 10));
        const decl = input.trimStart().startsWith("<?xml")
          ? '<?xml version="1.0" encoding="UTF-8"?>\n' : "";
        setOutput(decl + formatNode(doc.documentElement, pad, 0));
        setSuccess("Valid XML — formatted successfully.");
      }
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="xml-in">Your XML</label>
        <textarea id="xml-in" className="mono" rows={8} value={input}
          onChange={(e) => setInput(e.target.value)} placeholder="Paste XML here…" />
      </div>
      <div className="row">
        <SelectField id="xml-indent" label="Indent" value={indent} onChange={setIndent}
          choices={[["2", "2 spaces"], ["4", "4 spaces"], ["tab", "Tabs"]]} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => run("format")} disabled={!input.trim()}>Format XML</button>
        <button type="button" className="btn secondary" onClick={() => run("minify")} disabled={!input.trim()}>Minify</button>
        <button type="button" className="btn secondary small"
          onClick={() => { setInput(""); setOutput(""); setError(""); setSuccess(""); }} disabled={!input}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {success && <div className="success-box" role="status">{success}</div>}
      <div>
        <span className="field-label">Result</span>
        <div className="output-box mono" aria-live="polite" style={{ whiteSpace: "pre-wrap", wordBreak: "break-all", maxHeight: 340, overflow: "auto" }}>
          {output || <span className="hint">Formatted XML will appear here.</span>}
        </div>
      </div>
      <div className="btn-row">
        <CopyButton text={output} label="Copy XML" />
        <button type="button" className="btn secondary small" disabled={!output}
          onClick={() => downloadText(output, "formatted.xml", "application/xml;charset=utf-8")}>
          ⬇ Download .xml
        </button>
      </div>
      <p className="hint">Parsed locally in your browser — safe for config files. XML is strict: close every tag, quote attributes, escape &amp; and &lt;.</p>
    </div>
  );
}

const hexToRgb = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec((hex || "").trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};
const rgbToHex = ({ r, g, b }) =>
  "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const luminance = ({ r, g, b }) => {
  const f = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrastRatio = (a, b) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

function ColorContrastChecker() {
  const [fg, setFg] = useState("#1f2937");
  const [bg, setBg] = useState("#ffffff");
  const fgRgb = hexToRgb(fg);
  const bgRgb = hexToRgb(bg);
  const ratio = fgRgb && bgRgb ? contrastRatio(fgRgb, bgRgb) : null;
  const grade = (need) => (ratio !== null && ratio >= need ? "✅ Pass" : "❌ Fail");
  const autoFix = () => {
    if (!fgRgb || !bgRgb) return;
    const darken = luminance(bgRgb) > 0.18;
    let cur = { ...fgRgb };
    for (let i = 0; i < 60 && contrastRatio(cur, bgRgb) < 4.5; i++) {
      cur = darken
        ? { r: cur.r * 0.92, g: cur.g * 0.92, b: cur.b * 0.92 }
        : { r: cur.r + (255 - cur.r) * 0.08, g: cur.g + (255 - cur.g) * 0.08, b: cur.b + (255 - cur.b) * 0.08 };
    }
    setFg(rgbToHex(cur));
  };
  const colorField = (id, label, value, setValue) => (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <div className="row" style={{ alignItems: "center" }}>
        <input id={id} type="color" value={hexToRgb(value) ? value : "#000000"}
          onChange={(e) => setValue(e.target.value)} aria-label={`${label} picker`} />
        <input type="text" value={value} onChange={(e) => setValue(e.target.value)}
          aria-label={`${label} hex value`} className="mono" style={{ maxWidth: 120 }} />
      </div>
    </div>
  );
  return (
    <div className="widget">
      <div className="row">
        {colorField("cc-fg", "Text colour", fg, setFg)}
        {colorField("cc-bg", "Background colour", bg, setBg)}
      </div>
      {ratio === null && <div className="error-box" role="alert">Enter valid 6-digit hex colours, for example #1f2937.</div>}
      {ratio !== null && (
        <>
          <ResultGrid rows={[
            { value: `${ratio.toFixed(2)} : 1`, label: "Contrast ratio" },
            { value: grade(4.5), label: "AA normal text (4.5:1)" },
            { value: grade(3), label: "AA large text (3:1)" },
            { value: grade(7), label: "AAA normal text (7:1)" },
            { value: grade(4.5), label: "AAA large text (4.5:1)" },
          ]} />
          <div style={{ background: bg, color: fg, border: "1px solid rgba(127,127,127,.45)", borderRadius: 8, padding: 18 }}>
            <div style={{ fontSize: 24, fontWeight: 800 }}>Large heading text (24px bold)</div>
            <p style={{ margin: "8px 0 0" }}>
              Normal body text at 16px. The quick brown fox jumps over the lazy dog.
              Readable contrast helps every visitor, including people with low vision.
            </p>
          </div>
        </>
      )}
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => { setFg(bg); setBg(fg); }}>⇄ Swap colours</button>
        <button type="button" className="btn secondary" onClick={autoFix} disabled={ratio === null || ratio >= 4.5}>
          Auto-fix text colour to AA
        </button>
        <CopyButton text={ratio !== null ? `color: ${fg}; background: ${bg}; /* contrast ${ratio.toFixed(2)}:1 */` : ""} label="Copy CSS" />
      </div>
      <p className="hint">WCAG AA needs 4.5:1 for normal text and 3:1 for large text (18pt+, or 14pt+ bold). Aim for AA at minimum.</p>
    </div>
  );
}

const GITIGNORE_TEMPLATES = {
  "Node.js": ["node_modules/", "npm-debug.log*", "yarn-error.log*", ".npm", "dist/", "build/", "coverage/", ".env", ".env.local", ".env.*.local"],
  "Next.js": [".next/", "out/", "next-env.d.ts", ".vercel"],
  "React (Vite/CRA)": ["dist/", "build/", ".env.local", ".env.development.local", ".env.production.local"],
  "Python": ["__pycache__/", "*.py[cod]", "venv/", ".venv/", "env/", ".pytest_cache/", "*.egg-info/", ".env"],
  "WordPress": ["wp-config.php", "wp-content/uploads/", "wp-content/cache/", ".htaccess"],
  "VS Code": [".vscode/*", "!.vscode/extensions.json", "*.code-workspace"],
  "macOS": [".DS_Store", "._*", ".Spotlight-V100", ".Trashes"],
  "Windows": ["Thumbs.db", "Desktop.ini", "$RECYCLE.BIN/"],
  "Logs & temp": ["*.log", "tmp/", "temp/", "*.tmp", "*.swp"],
  "Env & secrets": [".env", ".env.*", "!.env.example", "*.pem", "*.key"],
};

function GitignoreGenerator() {
  const [selected, setSelected] = useState(["Node.js", "Next.js", "Env & secrets"]);
  const [custom, setCustom] = useState("");
  const output = useMemo(() => {
    const seen = new Set();
    const sections = [];
    selected.forEach((name) => {
      const lines = GITIGNORE_TEMPLATES[name].filter((l) => {
        if (seen.has(l)) return false;
        seen.add(l);
        return true;
      });
      if (lines.length) sections.push(`# ${name}\n${lines.join("\n")}`);
    });
    const customLines = custom.split("\n").map((l) => l.trim()).filter(Boolean)
      .filter((l) => !seen.has(l));
    if (customLines.length) sections.push(`# Custom\n${customLines.join("\n")}`);
    return sections.join("\n\n") + (sections.length ? "\n" : "");
  }, [selected, custom]);
  const toggle = (name) =>
    setSelected((s) => (s.includes(name) ? s.filter((x) => x !== name) : [...s, name]));
  return (
    <div className="widget">
      <span className="field-label">Technologies in your project</span>
      <div className="chips">
        {Object.keys(GITIGNORE_TEMPLATES).map((name) => (
          <label key={name} className="chip" style={selected.includes(name) ? { fontWeight: 800 } : undefined}>
            <input type="checkbox" checked={selected.includes(name)} onChange={() => toggle(name)} /> {name}
          </label>
        ))}
      </div>
      <div>
        <label className="field-label" htmlFor="gi-custom">Custom patterns (one per line, optional)</label>
        <textarea id="gi-custom" className="mono" rows={3} value={custom}
          onChange={(e) => setCustom(e.target.value)} placeholder={"*.sqlite\nprivate/"} />
      </div>
      <div>
        <span className="field-label">.gitignore</span>
        <div className="output-box mono" aria-live="polite" style={{ whiteSpace: "pre-wrap", maxHeight: 320, overflow: "auto" }}>
          {output || <span className="hint">Tick at least one technology.</span>}
        </div>
      </div>
      <div className="btn-row">
        <CopyButton text={output} label="Copy .gitignore" />
        <button type="button" className="btn secondary small" disabled={!output}
          onClick={() => downloadText(output, ".gitignore")}>⬇ Download .gitignore</button>
        <button type="button" className="btn secondary small"
          onClick={() => { setSelected([]); setCustom(""); }}>Clear</button>
      </div>
      <p className="hint">Save as .gitignore in your repository root. Already-committed files need git rm -r --cached &lt;path&gt; once to become ignored.</p>
    </div>
  );
}

function ReadmeGenerator() {
  const [name, setName] = useState("HamzixTech Studio");
  const [tagline, setTagline] = useState("100+ free online tools that run entirely in your browser.");
  const [features, setFeatures] = useState("No sign-up or API keys\n100% client-side and private\nFast, mobile-friendly pages");
  const [tech, setTech] = useState("Next.js, React, JavaScript");
  const [install, setInstall] = useState("npm install\nnpm run dev");
  const [usage, setUsage] = useState("Open http://localhost:3000 and pick a tool.");
  const [license, setLicense] = useState("MIT");
  const [author, setAuthor] = useState("HamzixTech");
  const [badges, setBadges] = useState(true);

  const md = useMemo(() => {
    const featureLines = features.split("\n").map((l) => l.trim()).filter(Boolean)
      .map((l) => `- ${l}`).join("\n");
    return [
      `# ${name || "Project Name"}`,
      badges ? "![License](https://img.shields.io/badge/license-" + license.replace(/\s+/g, "%20") + "-blue) ![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)" : null,
      tagline,
      featureLines ? `## ✨ Features\n\n${featureLines}` : null,
      tech.trim() ? `## 🛠️ Built With\n\n${tech.split(",").map((t) => `- ${t.trim()}`).join("\n")}` : null,
      install.trim() ? `## 🚀 Getting Started\n\n\`\`\`bash\n${install.trim()}\n\`\`\`` : null,
      usage.trim() ? `## 📖 Usage\n\n${usage.trim()}` : null,
      "## 🤝 Contributing\n\nContributions, issues and feature requests are welcome. Feel free to open an issue or submit a pull request.",
      `## 📄 License\n\nThis project is licensed under the ${license} License.`,
      author.trim() ? `---\n\nMade with ❤️ by ${author.trim()}` : null,
    ].filter(Boolean).join("\n\n") + "\n";
  }, [name, tagline, features, tech, install, usage, license, author, badges]);

  return (
    <div className="widget">
      <div className="row">
        <TextField id="rm-name" label="Project name" value={name} onChange={setName} />
        <TextField id="rm-author" label="Author / team" value={author} onChange={setAuthor} />
        <SelectField id="rm-license" label="License" value={license} onChange={setLicense}
          choices={[["MIT", "MIT"], ["Apache-2.0", "Apache 2.0"], ["GPL-3.0", "GPL 3.0"], ["Unlicense", "Unlicense"]]} />
      </div>
      <div>
        <label className="field-label" htmlFor="rm-tagline">One-line description</label>
        <textarea id="rm-tagline" rows={2} value={tagline} onChange={(e) => setTagline(e.target.value)} />
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="rm-features">Features (one per line)</label>
          <textarea id="rm-features" rows={4} value={features} onChange={(e) => setFeatures(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="rm-install">Install / run commands</label>
          <textarea id="rm-install" className="mono" rows={4} value={install} onChange={(e) => setInstall(e.target.value)} />
        </div>
      </div>
      <div className="row">
        <TextField id="rm-tech" label="Tech stack (comma separated)" value={tech} onChange={setTech} />
        <TextField id="rm-usage" label="Usage notes" value={usage} onChange={setUsage} />
      </div>
      <label>
        <input type="checkbox" checked={badges} onChange={(e) => setBadges(e.target.checked)} />
        {" "}Include badges
      </label>
      <div>
        <span className="field-label">README.md</span>
        <div className="output-box mono" aria-live="polite" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", maxHeight: 360, overflow: "auto" }}>{md}</div>
      </div>
      <div className="btn-row">
        <CopyButton text={md} label="Copy README" />
        <button type="button" className="btn secondary small"
          onClick={() => downloadText(md, "README.md", "text/markdown;charset=utf-8")}>⬇ Download README.md</button>
      </div>
      <p className="hint">Add a screenshot or demo GIF near the top after generating — it is the single biggest upgrade for any README.</p>
    </div>
  );
}

const APACHE_TEXT = `                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS`;

function licenseText(kind, holder, year) {
  if (kind === "mit") {
    return `MIT License

Copyright (c) ${year} ${holder}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;
  }
  if (kind === "apache") {
    return `${APACHE_TEXT}

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright ${year} ${holder}

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
`;
  }
  // GPL-3.0: concise template with the standard application notice.
  // The full GPLv3 text is ~35 KB; the notice below is the standard
  // header the FSF recommends, and points to the complete license.
  return `GNU GENERAL PUBLIC LICENSE
Version 3, 29 June 2007

Copyright (C) ${year} ${holder}

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.

----------------------------------------------------------------------
Key terms of the GNU GPL v3 (summary — the full license text at
https://www.gnu.org/licenses/gpl-3.0.txt is the legally binding
document; include it in your repository for complete compliance):

* You may run, study, share and modify the software freely.
* If you distribute the software or a modified version, you must
  provide the corresponding source code under the same GPL v3 terms.
* Modified versions must be marked as changed, with dates.
* No additional restrictions may be imposed on recipients' rights.
* The software is provided "as is", without warranty of any kind.
* Contributors grant a patent license for their contributions;
  patent litigation against the work terminates that grant.
----------------------------------------------------------------------
`;
}

function LicenseGenerator() {
  const [kind, setKind] = useState("mit");
  const [holder, setHolder] = useState("HamzixTech Studio");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const text = licenseText(kind, holder.trim() || "[Your Name]", year.trim() || String(new Date().getFullYear()));
  const summary = {
    mit: "MIT: anyone may use, copy, modify and sell your code, even commercially, as long as they keep your copyright notice. No warranty.",
    apache: "Apache 2.0: permissive like MIT, plus an explicit patent grant and trademark exclusion. Changes must be marked; include the license and NOTICE file.",
    gpl: "GPL-3.0: copyleft — derivatives must stay open source under GPL with source provided. Below is the standard GPL notice plus a key-terms summary; include the full text from gnu.org in your repo.",
  }[kind];
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="lic-kind" label="License" value={kind} onChange={setKind}
          choices={[["mit", "MIT (permissive)"], ["apache", "Apache 2.0 (permissive + patents)"], ["gpl", "GPL-3.0 (copyleft)"]]} />
        <TextField id="lic-holder" label="Copyright holder" value={holder} onChange={setHolder} />
        <TextField id="lic-year" label="Year" value={year} onChange={setYear} />
      </div>
      <div className="note-box">{summary}</div>
      <div>
        <span className="field-label">LICENSE</span>
        <div className="output-box mono" aria-live="polite" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", maxHeight: 380, overflow: "auto" }}>{text}</div>
      </div>
      <div className="btn-row">
        <CopyButton text={text} label="Copy license" />
        <button type="button" className="btn secondary small"
          onClick={() => downloadText(text, "LICENSE")}>⬇ Download LICENSE</button>
      </div>
      <p className="hint">Standard templates for convenience, not legal advice. Verify the full text at opensource.org / gnu.org for important projects. Save as LICENSE in your repository root.</p>
    </div>
  );
}

/* ───────────────────────── device tests ───────────────────────── */

const KEY_ROWS = [
  ["Escape", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12"],
  ["Backquote", "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus", "Equal", "Backspace"],
  ["Tab", "KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft", "BracketRight", "Backslash"],
  ["CapsLock", "KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote", "Enter"],
  ["ShiftLeft", "KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash", "ShiftRight"],
  ["ControlLeft", "AltLeft", "Space", "AltRight", "ControlRight", "ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"],
];
const KEY_LABELS = {
  Escape: "Esc", Backquote: "`", Minus: "-", Equal: "=", Backspace: "⌫",
  Tab: "Tab", BracketLeft: "[", BracketRight: "]", Backslash: "\\",
  CapsLock: "Caps", Semicolon: ";", Quote: "'", Enter: "Enter",
  ShiftLeft: "Shift", ShiftRight: "Shift", Comma: ",", Period: ".", Slash: "/",
  ControlLeft: "Ctrl", ControlRight: "Ctrl", AltLeft: "Alt", AltRight: "Alt",
  Space: "Space", ArrowLeft: "←", ArrowUp: "↑", ArrowDown: "↓", ArrowRight: "→",
};
const keyLabel = (code) =>
  KEY_LABELS[code] || code.replace(/^Key/, "").replace(/^Digit/, "");

function KeyboardTester() {
  const [pressed, setPressed] = useState(new Set());
  const [tested, setTested] = useState(new Set());
  const [last, setLast] = useState(null);
  useEffect(() => {
    const down = (e) => {
      if (["Tab", "Space", "AltLeft", "AltRight"].includes(e.code)) e.preventDefault();
      setPressed((s) => new Set(s).add(e.code));
      setTested((s) => new Set(s).add(e.code));
      setLast({ key: e.key, code: e.code });
    };
    const up = (e) =>
      setPressed((s) => { const n = new Set(s); n.delete(e.code); return n; });
    const blur = () => setPressed(new Set());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, []);
  const totalKeys = KEY_ROWS.flat().length;
  const testedShown = KEY_ROWS.flat().filter((c) => tested.has(c)).length;
  return (
    <div className="widget">
      <p className="hint">Click on this page, then press keys on your keyboard. Keys light up while held and stay marked once tested. Nothing is recorded or sent anywhere.</p>
      <div aria-live="polite">
        {last
          ? <>Last key: <strong>{last.key === " " ? "Space" : last.key}</strong> <span className="hint">(code: {last.code})</span></>
          : <span className="hint">No key pressed yet.</span>}
        {" · "}Tested {testedShown} of {totalKeys} shown keys
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, overflowX: "auto" }} aria-hidden="true">
        {KEY_ROWS.map((row, i) => (
          <div key={i} style={{ display: "flex", gap: 6 }}>
            {row.map((code) => {
              const isDown = pressed.has(code);
              const wasTested = tested.has(code);
              return (
                <span key={code} style={{
                  flex: code === "Space" ? "0 0 220px" : "1 0 34px",
                  textAlign: "center", padding: "10px 2px", borderRadius: 6,
                  border: "1px solid rgba(127,127,127,.5)", fontSize: 13,
                  fontWeight: isDown ? 800 : 500,
                  background: isDown ? "#22c55e" : wasTested ? "rgba(34,197,94,.25)" : "rgba(127,127,127,.08)",
                  color: isDown ? "#fff" : "inherit",
                  transition: "background .08s",
                }}>{keyLabel(code)}</span>
              );
            })}
          </div>
        ))}
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small"
          onClick={() => { setTested(new Set()); setPressed(new Set()); setLast(null); }}>
          Reset test
        </button>
      </div>
      <p className="hint">Windows/Command, Fn and some media keys are intercepted by the operating system and may not register here — that alone does not mean they are broken.</p>
    </div>
  );
}

function WebcamTest() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [on, setOn] = useState(false);
  const [dims, setDims] = useState(null);
  const [error, setError] = useState("");
  const [snapshot, setSnapshot] = useState("");
  useEffect(() => () => {
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    if (snapshot) URL.revokeObjectURL(snapshot);
  }, [snapshot]);

  const start = async () => {
    setError("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Camera access is not available in this browser or context (HTTPS is required). Try Chrome or Edge.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setOn(true);
    } catch (e) {
      setError(
        e.name === "NotAllowedError"
          ? "Camera permission was denied. Allow camera access for this site in your browser settings, then try again."
          : e.name === "NotFoundError"
            ? "No camera was found on this device."
            : e.name === "NotReadableError"
              ? "Your camera is busy in another app. Close other apps using it and try again."
              : "Could not start the camera. Check permissions and try again."
      );
    }
  };
  const stop = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setOn(false);
    setDims(null);
  };
  const snap = async () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth; canvas.height = v.videoHeight;
    canvas.getContext("2d").drawImage(v, 0, 0);
    const blob = await canvasBlob(canvas, "image/png");
    setSnapshot(URL.createObjectURL(blob));
    downloadBlob(blob, "webcam-snapshot.png");
  };
  return (
    <div className="widget">
      <video ref={videoRef} playsInline muted
        aria-label="Webcam preview"
        onLoadedMetadata={(e) => setDims({ w: e.target.videoWidth, h: e.target.videoHeight })}
        style={{
          width: "100%", maxWidth: 640, aspectRatio: "16/9", borderRadius: 10,
          background: "rgba(127,127,127,.15)", objectFit: "cover", display: "block",
        }} />
      {on && dims && <div className="hint" role="status">Camera working — resolution {dims.w} × {dims.h}px</div>}
      {!on && <div className="hint">Camera is off. Video stays on your device; nothing is uploaded or recorded.</div>}
      {error && <div className="error-box" role="alert">{error}</div>}
      <div className="btn-row">
        {!on
          ? <button type="button" className="btn" onClick={start}>📹 Start camera</button>
          : <button type="button" className="btn" onClick={stop}>⏹ Stop camera</button>}
        <button type="button" className="btn secondary" onClick={snap} disabled={!on}>📸 Take snapshot</button>
      </div>
      {snapshot && <img className="preview-img" src={snapshot} alt="Webcam snapshot" />}
      <p className="hint">Tip: face a window or lamp and raise the camera to eye level for the best picture.</p>
    </div>
  );
}

function MicrophoneTest() {
  const streamRef = useRef(null);
  const ctxRef = useRef(null);
  const rafRef = useRef(null);
  const [on, setOn] = useState(false);
  const [level, setLevel] = useState(0); // 0..1
  const [peak, setPeak] = useState(0);
  const [error, setError] = useState("");

  const stop = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setOn(false);
    setLevel(0);
  }, []);
  useEffect(() => stop, [stop]);

  const start = async () => {
    setError("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Microphone access is not available in this browser or context (HTTPS is required). Try Chrome or Edge.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      setPeak(0);
      setOn(true);
      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        const lvl = Math.min(1, rms * 3);
        setLevel(lvl);
        setPeak((p) => Math.max(p, lvl));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      setError(
        e.name === "NotAllowedError"
          ? "Microphone permission was denied. Allow microphone access for this site in your browser settings, then try again."
          : e.name === "NotFoundError"
            ? "No microphone was found on this device."
            : "Could not start the microphone. It may be busy in another app — close it and try again."
      );
    }
  };
  const db = level > 0.001 ? Math.round(20 * Math.log10(level)) : -60;
  const verdict = !on ? ""
    : peak < 0.08 ? "Very quiet — move closer to the microphone or raise input gain."
    : peak > 0.95 ? "Too loud — you are clipping. Move back or lower the gain."
    : "Good level for calls and recording.";
  return (
    <div className="widget">
      <div>
        <span className="field-label">Input level {on ? `(${db} dB)` : ""}</span>
        <div role="meter" aria-label="Microphone level" aria-valuemin={0} aria-valuemax={100}
          aria-valuenow={Math.round(level * 100)}
          style={{ height: 26, borderRadius: 8, background: "rgba(127,127,127,.2)", overflow: "hidden", position: "relative" }}>
          <div style={{
            height: "100%", width: `${level * 100}%`,
            background: level > 0.9 ? "#ef4444" : level > 0.65 ? "#f59e0b" : "#22c55e",
            transition: "width .05s linear",
          }} />
          {peak > 0 && (
            <div aria-hidden="true" style={{
              position: "absolute", top: 0, bottom: 0, left: `${peak * 100}%`,
              width: 3, background: "rgba(0,0,0,.55)",
            }} />
          )}
        </div>
        <div className="hint">Peak: {Math.round(peak * 100)}%{verdict ? ` · ${verdict}` : ""}</div>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div className="btn-row">
        {!on
          ? <button type="button" className="btn" onClick={start}>🎤 Start microphone test</button>
          : <button type="button" className="btn" onClick={stop}>⏹ Stop</button>}
        <button type="button" className="btn secondary small" onClick={() => setPeak(0)} disabled={!on}>
          Reset peak
        </button>
      </div>
      <p className="hint">Audio is analysed locally only to draw the meter — nothing is recorded or uploaded. Use headphones to avoid echo/feedback.</p>
    </div>
  );
}

const PIXEL_COLORS = [
  ["Black", "#000000"], ["White", "#ffffff"], ["Red", "#ff0000"],
  ["Green", "#00ff00"], ["Blue", "#0000ff"], ["Grey", "#808080"],
];

function DeadPixelTest() {
  const boxRef = useRef(null);
  const [idx, setIdx] = useState(0);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const onFs = () => setActive(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        setIdx((i) => (i + 1) % PIXEL_COLORS.length);
      } else if (e.key === "ArrowLeft") {
        setIdx((i) => (i - 1 + PIXEL_COLORS.length) % PIXEL_COLORS.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);
  const start = async () => {
    try {
      await boxRef.current.requestFullscreen();
      setActive(true);
    } catch {
      setActive(true); // fall back to in-page large preview
    }
  };
  const [name, hex] = PIXEL_COLORS[idx];
  return (
    <div className="widget">
      <p className="hint">
        Clean your screen, then start the test. Click (or press → / Space) to cycle colours and inspect
        closely for dots that stay the wrong colour. Press <strong>Esc</strong> to exit full-screen.
      </p>
      <div ref={boxRef}
        role="button" tabIndex={0}
        aria-label={`Dead pixel test colour ${name}. Activate to change colour.`}
        onClick={() => active && setIdx((i) => (i + 1) % PIXEL_COLORS.length)}
        onKeyDown={(e) => {
          if (e.key === "Enter") start();
        }}
        style={{
          background: hex, borderRadius: active ? 0 : 10,
          height: active ? "100%" : 220, width: "100%",
          display: "flex", alignItems: "flex-end", justifyContent: "center",
          cursor: active ? "pointer" : "default", border: "1px solid rgba(127,127,127,.45)",
        }}>
        <span style={{
          padding: "6px 14px", marginBottom: 14, borderRadius: 999,
          background: "rgba(0,0,0,.55)", color: "#fff", fontSize: 14,
        }}>
          {name} ({idx + 1}/{PIXEL_COLORS.length}){active ? " — click for next colour, Esc to exit" : ""}
        </span>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={start}>⛶ Start full-screen test</button>
        <button type="button" className="btn secondary"
          onClick={() => setIdx((i) => (i - 1 + PIXEL_COLORS.length) % PIXEL_COLORS.length)}>← Previous colour</button>
        <button type="button" className="btn secondary"
          onClick={() => setIdx((i) => (i + 1) % PIXEL_COLORS.length)}>Next colour →</button>
      </div>
      <div className="chips">
        {PIXEL_COLORS.map(([n, h], i) => (
          <button key={n} type="button" className="chip" onClick={() => setIdx(i)}
            aria-label={`Show ${n}`} style={i === idx ? { fontWeight: 800 } : undefined}>
            <span aria-hidden="true" style={{
              display: "inline-block", width: 12, height: 12, borderRadius: 3,
              background: h, border: "1px solid rgba(127,127,127,.6)", marginRight: 6, verticalAlign: -1,
            }} />{n}
          </button>
        ))}
      </div>
      <p className="hint">A dead pixel stays black on every colour; a stuck pixel is frozen on one bright colour. Test new screens within the return window.</p>
    </div>
  );
}

/* ───────────────────────── generators ───────────────────────── */

const WHEEL_COLORS = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#14b8a6", "#f97316"];

function SpinTheWheel() {
  const [entriesText, setEntriesText] = useState("Ali\nFatima\nAhmed\nAyesha\nBilal\nZainab");
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState("");
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const entries = useMemo(
    () => entriesText.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 60),
    [entriesText]
  );
  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  const draw = useCallback((rot) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const size = canvas.width;
    const cx = size / 2; const cy = size / 2; const r = size / 2 - 6;
    ctx.clearRect(0, 0, size, size);
    const n = Math.max(entries.length, 1);
    const slice = (Math.PI * 2) / n;
    for (let i = 0; i < n; i++) {
      const start = rot + i * slice;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + slice);
      ctx.closePath();
      ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.85)";
      ctx.lineWidth = 2;
      ctx.stroke();
      if (entries[i]) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(start + slice / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "#fff";
        ctx.font = `bold ${Math.max(11, Math.min(17, 260 / n))}px sans-serif`;
        const label = entries[i].length > 16 ? `${entries[i].slice(0, 15)}…` : entries[i];
        ctx.fillText(label, r - 12, 5);
        ctx.restore();
      }
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = "#111827";
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SPIN", cx, cy + 5);
    // Pointer at top
    ctx.beginPath();
    ctx.moveTo(cx - 13, 2);
    ctx.lineTo(cx + 13, 2);
    ctx.lineTo(cx, 30);
    ctx.closePath();
    ctx.fillStyle = "#111827";
    ctx.fill();
  }, [entries]);

  useEffect(() => { draw(rotation); }, [draw, rotation]);

  const spin = () => {
    if (entries.length < 2 || spinning) return;
    setWinner("");
    setSpinning(true);
    const startRot = rotation;
    const extra = Math.PI * 2 * (5 + Math.random() * 3) + Math.random() * Math.PI * 2;
    const target = startRot + extra;
    const duration = 4200;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      const rot = startRot + extra * eased;
      setRotation(rot);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setSpinning(false);
        const slice = (Math.PI * 2) / entries.length;
        const pointerAngle = -Math.PI / 2;
        let rel = (pointerAngle - target) % (Math.PI * 2);
        if (rel < 0) rel += Math.PI * 2;
        const idx = Math.floor(rel / slice) % entries.length;
        setWinner(entries[idx]);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };
  const removeWinner = () => {
    if (!winner) return;
    const lines = entriesText.split("\n");
    const idx = lines.findIndex((l) => l.trim() === winner);
    if (idx >= 0) lines.splice(idx, 1);
    setEntriesText(lines.join("\n"));
    setWinner("");
  };
  const shuffle = () => {
    const arr = [...entries];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setEntriesText(arr.join("\n"));
    setWinner("");
  };
  return (
    <div className="widget">
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="grow">
          <label className="field-label" htmlFor="wheel-entries">Entries (one per line)</label>
          <textarea id="wheel-entries" rows={8} value={entriesText}
            onChange={(e) => { setEntriesText(e.target.value); setWinner(""); }}
            placeholder={"One name per line…"} />
          <div className="hint">{entries.length} entries</div>
          <div className="btn-row">
            <button type="button" className="btn" onClick={spin} disabled={entries.length < 2 || spinning}>
              {spinning ? "Spinning…" : "🎡 Spin the wheel"}
            </button>
            <button type="button" className="btn secondary small" onClick={shuffle} disabled={spinning || entries.length < 2}>Shuffle</button>
            <button type="button" className="btn secondary small"
              onClick={() => { setEntriesText(""); setWinner(""); }} disabled={spinning}>Clear</button>
          </div>
          {entries.length < 2 && <div className="note-box">Add at least 2 entries to spin.</div>}
          {winner && (
            <div className="success-box" role="status">
              🎉 Winner: <strong>{winner}</strong>
              <div className="btn-row" style={{ marginTop: 8 }}>
                <button type="button" className="btn secondary small" onClick={removeWinner}>
                  Remove winner & spin again
                </button>
                <CopyButton text={winner} label="Copy winner" />
              </div>
            </div>
          )}
        </div>
        <div className="grow" style={{ textAlign: "center" }}>
          <canvas ref={canvasRef} width={380} height={380}
            role="img" aria-label={`Prize wheel with ${entries.length} entries`}
            style={{ width: "100%", maxWidth: 380, height: "auto" }} />
        </div>
      </div>
    </div>
  );
}

function useQrCode(payload, size = 512) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    if (!payload) { setUrl(""); return undefined; }
    (async () => {
      try {
        const mod = await import("qrcode");
        const QRCode = mod.default || mod;
        const dataUrl = await QRCode.toDataURL(payload, {
          width: size, margin: 2, errorCorrectionLevel: "M",
        });
        if (alive) { setUrl(dataUrl); setError(""); }
      } catch {
        if (alive) setError("Could not generate the QR code — the content may be too long. Shorten it and try again.");
      }
    })();
    return () => { alive = false; };
  }, [payload, size]);
  return { url, error };
}

function WifiQrGenerator() {
  const [ssid, setSsid] = useState("MyHomeWiFi");
  const [password, setPassword] = useState("");
  const [security, setSecurity] = useState("WPA");
  const [hidden, setHidden] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const payload = useMemo(() => {
    if (!ssid.trim()) return "";
    const esc = (s) => s.replace(/([\\;,":])/g, "\\$1");
    const parts = [`WIFI:T:${security}`, `S:${esc(ssid.trim())}`];
    if (security !== "nopass") parts.push(`P:${esc(password)}`);
    if (hidden) parts.push("H:true");
    return `${parts.join(";")};;`;
  }, [ssid, password, security, hidden]);
  const { url, error } = useQrCode(payload);
  return (
    <div className="widget">
      <div className="row">
        <TextField id="wifi-ssid" label="Network name (SSID)" value={ssid} onChange={setSsid} />
        <SelectField id="wifi-sec" label="Security type" value={security} onChange={setSecurity}
          choices={[["WPA", "WPA / WPA2 / WPA3"], ["WEP", "WEP (old)"], ["nopass", "Open (no password)"]]} />
      </div>
      {security !== "nopass" && (
        <div className="row">
          <div className="grow">
            <label className="field-label" htmlFor="wifi-pw">WiFi password</label>
            <input id="wifi-pw" type={showPw ? "text" : "password"} value={password}
              onChange={(e) => setPassword(e.target.value)} autoComplete="off"
              placeholder="Your WiFi password" />
          </div>
          <label style={{ alignSelf: "end" }}>
            <input type="checkbox" checked={showPw} onChange={(e) => setShowPw(e.target.checked)} /> Show password
          </label>
        </div>
      )}
      <label>
        <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
        {" "}Hidden network
      </label>
      {error && <div className="error-box" role="alert">{error}</div>}
      {url && (
        <div style={{ textAlign: "center" }}>
          <img src={url} alt={`QR code to join WiFi network ${ssid}`} width={260} height={260}
            style={{ maxWidth: "100%", height: "auto", borderRadius: 8 }} />
          <div className="hint">Guests scan this with their phone camera to join “{ssid}”.</div>
        </div>
      )}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!url}
          onClick={async () => {
            const res = await fetch(url);
            downloadBlob(await res.blob(), "wifi-qr.png");
          }}>⬇ Download QR PNG</button>
        <button type="button" className="btn secondary small"
          onClick={() => { setSsid(""); setPassword(""); }}>Clear</button>
      </div>
      <p className="hint">Generated locally — your password is never sent to a server. Anyone who scans the code can join (and extract the password), so share it only with trusted guests.</p>
    </div>
  );
}

function VcardQrGenerator() {
  const [first, setFirst] = useState("Hamza");
  const [last, setLast] = useState("Khan");
  const [phone, setPhone] = useState("+92 300 0000000");
  const [email, setEmail] = useState("hello@example.com");
  const [org, setOrg] = useState("HamzixTech Studio");
  const [title, setTitle] = useState("Founder");
  const [website, setWebsite] = useState("https://example.com");
  const [address, setAddress] = useState("Taunsa, Punjab, Pakistan");
  const payload = useMemo(() => {
    const full = `${first.trim()} ${last.trim()}`.trim();
    if (!full && !phone.trim()) return "";
    const esc = (s) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    return [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${esc(last.trim())};${esc(first.trim())};;;`,
      `FN:${esc(full)}`,
      org.trim() ? `ORG:${esc(org.trim())}` : null,
      title.trim() ? `TITLE:${esc(title.trim())}` : null,
      phone.trim() ? `TEL;TYPE=CELL:${esc(phone.trim())}` : null,
      email.trim() ? `EMAIL:${esc(email.trim())}` : null,
      website.trim() ? `URL:${esc(website.trim())}` : null,
      address.trim() ? `ADR:;;${esc(address.trim())};;;;` : null,
      "END:VCARD",
    ].filter(Boolean).join("\n");
  }, [first, last, phone, email, org, title, website, address]);
  const { url, error } = useQrCode(payload);
  return (
    <div className="widget">
      <div className="row">
        <TextField id="vc-first" label="First name" value={first} onChange={setFirst} />
        <TextField id="vc-last" label="Last name" value={last} onChange={setLast} />
      </div>
      <div className="row">
        <TextField id="vc-phone" label="Mobile phone" value={phone} onChange={setPhone} type="tel" />
        <TextField id="vc-email" label="Email" value={email} onChange={setEmail} type="email" />
      </div>
      <div className="row">
        <TextField id="vc-org" label="Company / organisation" value={org} onChange={setOrg} />
        <TextField id="vc-title" label="Job title" value={title} onChange={setTitle} />
      </div>
      <div className="row">
        <TextField id="vc-web" label="Website" value={website} onChange={setWebsite} />
        <TextField id="vc-addr" label="Address" value={address} onChange={setAddress} />
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {url && (
        <div style={{ textAlign: "center" }}>
          <img src={url} alt="vCard QR code with your contact details" width={260} height={260}
            style={{ maxWidth: "100%", height: "auto", borderRadius: 8 }} />
          <div className="hint">Scanning saves {`${first} ${last}`.trim() || "this contact"} straight into phone contacts.</div>
        </div>
      )}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!url}
          onClick={async () => {
            const res = await fetch(url);
            downloadBlob(await res.blob(), "contact-qr.png");
          }}>⬇ Download QR PNG</button>
        <button type="button" className="btn secondary small" disabled={!payload}
          onClick={() => downloadText(payload, "contact.vcf", "text/vcard;charset=utf-8")}>
          ⬇ Download .vcf
        </button>
        <CopyButton text={payload} label="Copy vCard text" />
      </div>
      <p className="hint">Generated locally in your browser. Keep details concise — very long cards make dense QR codes that are harder to scan when printed small.</p>
    </div>
  );
}

/* ───────────────────────── export map ───────────────────────── */

export const widgetsGap = {
  "image-to-text-ocr": ImageToTextOcr,
  "text-to-speech": TextToSpeech,
  "speech-to-text": SpeechToText,
  "heic-to-jpg-converter": HeicToJpg,
  "exif-viewer-remover": ExifViewerRemover,
  "image-splitter": ImageSplitter,
  "sign-pdf": SignPdf,
  "add-page-numbers-to-pdf": AddPageNumbersPdf,
  "watermark-pdf": WatermarkPdf,
  "unlock-pdf": UnlockPdf,
  "whois-lookup": WhoisLookup,
  "domain-age-checker": DomainAgeChecker,
  "dns-lookup": DnsLookup,
  "my-ip-address": MyIpAddress,
  "sitemap-generator": SitemapGenerator,
  "schema-markup-generator": SchemaGenerator,
  "open-graph-preview": OpenGraphPreview,
  "word-unscrambler": WordUnscrambler,
  "synonym-finder": SynonymFinder,
  dictionary: DictionaryTool,
  "language-translator": LanguageTranslator,
  "leave-application-generator": LeaveApplication,
  "sip-calculator": SipCalculator,
  "gst-calculator": GstCalculator,
  "gratuity-calculator": GratuityCalculator,
  "fitrana-calculator": FitranaCalculator,
  "macro-calculator": MacroCalculator,
  "protein-intake-calculator": ProteinCalculator,
  "shoe-size-converter": ShoeSizeConverter,
  "cooking-converter": CookingConverter,
  "time-zone-converter": TimeZoneConverter,
  "html-minifier": HtmlMinifier,
  "xml-formatter": XmlFormatter,
  "color-contrast-checker": ColorContrastChecker,
  "gitignore-generator": GitignoreGenerator,
  "readme-generator": ReadmeGenerator,
  "license-generator": LicenseGenerator,
  "keyboard-tester": KeyboardTester,
  "webcam-test": WebcamTest,
  "microphone-test": MicrophoneTest,
  "dead-pixel-test": DeadPixelTest,
  "spin-the-wheel": SpinTheWheel,
  "wifi-qr-generator": WifiQrGenerator,
  "vcard-qr-generator": VcardQrGenerator,
};
