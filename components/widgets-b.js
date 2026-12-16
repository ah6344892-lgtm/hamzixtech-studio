"use client";
import { useMemo, useRef, useState } from "react";

/* HamzixTech Studio — widgets B. 100% client-side, no network calls
   (barcode lazy-loads the bundled jsbarcode package only). */

function CopyButton({ text, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!text) return;
    try { await navigator.clipboard.writeText(String(text)); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = String(text); document.body.appendChild(ta);
      ta.select(); try { document.execCommand("copy"); } catch {}
      ta.remove();
    }
    setCopied(true); setTimeout(() => setCopied(false), 1600);
  };
  return <button type="button" className="btn secondary small" onClick={copy} disabled={!text}>{copied ? "✓ Copied!" : `⧉ ${label}`}</button>;
}
function Stat({ value, label }) {
  return <div className="result-stat"><div className="value">{value}</div><div className="label">{label}</div></div>;
}
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
const downloadText = (text, filename, type = "text/plain;charset=utf-8") =>
  downloadBlob(new Blob([text], { type }), filename);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const fmtBytes = (b) => !Number.isFinite(b) ? "—" : b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(2)} MB`;
const escHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const titleCase = (s) => String(s).trim().toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

/* Generic text-in / text-out engine: copy, clear, swap, stats, errors. */
function TextTransform({ id, inputLabel, placeholder, sample = "", modes, note, downloadName, downloadType, showSavings }) {
  const [input, setInput] = useState(sample);
  const [mode, setMode] = useState(modes[0].value);
  const result = useMemo(() => {
    if (!input) return { output: "", error: "" };
    try { return { output: String(modes.find((m) => m.value === mode).fn(input) ?? ""), error: "" }; }
    catch (e) { return { output: "", error: e.message || "Could not process that input. Please check it and try again." }; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, mode]);
  const savings = input.length ? Math.max(0, (1 - result.output.length / input.length) * 100) : 0;
  return (
    <div className="widget">
      {modes.length > 1 && (
        <div className="chips" role="group" aria-label="Mode" style={{ justifyContent: "flex-start", margin: 0 }}>
          {modes.map((m) => (
            <button key={m.value} type="button" className={`chip${mode === m.value ? " active" : ""}`} aria-pressed={mode === m.value} onClick={() => setMode(m.value)}>{m.label}</button>
          ))}
        </div>
      )}
      <div>
        <label className="field-label" htmlFor={`${id}-in`}>{inputLabel}</label>
        <textarea id={`${id}-in`} value={input} onChange={(e) => setInput(e.target.value)} placeholder={placeholder} spellCheck={false} />
        <div className="char-count">{input.length.toLocaleString()} characters · {input ? input.split("\n").length : 0} lines</div>
      </div>
      {result.error && <div className="error-box" role="alert">{result.error}</div>}
      <div>
        <label className="field-label" htmlFor={`${id}-out`}>Result</label>
        <textarea id={`${id}-out`} value={result.output} readOnly placeholder="Your result will appear here…" spellCheck={false} style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "0.92rem" }} />
        <div className="char-count">{result.output.length.toLocaleString()} characters{showSavings && result.output ? ` · saved ${savings.toFixed(1)}%` : ""}</div>
      </div>
      {showSavings && result.output && (
        <div className="result-grid">
          <Stat value={fmtBytes(new Blob([input]).size)} label="Original size" />
          <Stat value={fmtBytes(new Blob([result.output]).size)} label="Minified size" />
          <Stat value={`${savings.toFixed(1)}%`} label="Saved" />
        </div>
      )}
      <div className="btn-row">
        <CopyButton text={result.output} label="Copy result" />
        {downloadName && <button type="button" className="btn secondary small" disabled={!result.output} onClick={() => downloadText(result.output, downloadName, downloadType)}>⬇ Download</button>}
        <button type="button" className="btn secondary small" disabled={!result.output} onClick={() => setInput(result.output)}>⇅ Use result as input</button>
        <button type="button" className="btn secondary small" onClick={() => setInput("")}>Clear</button>
      </div>
      {note && <div className="note-box">{note}</div>}
    </div>
  );
}

/* ───────────────────── developer tools ───────────────────── */

function htmlDecode(s) {
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", copy: "©", reg: "®", trade: "™", hellip: "…", mdash: "—", ndash: "–", laquo: "«", raquo: "»" };
  return s.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (whole, body) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    return body in named ? named[body] : whole;
  });
}
function HtmlEncoderDecoder() {
  return <TextTransform id="html" inputLabel="Text or HTML" placeholder={'Type text like <p>Hello & "world"</p>'} sample={'<p class="intro">Fish & Chips — 5 > 3</p>'}
    modes={[
      { value: "encode", label: "Encode", fn: (s) => escHtml(s) },
      { value: "decode", label: "Decode", fn: htmlDecode },
    ]}
    note={'Encoding converts & < > " and \' into HTML entities so the text displays literally instead of being parsed as markup.'} />;
}

function minifyCss(css) {
  let out = "", i = 0, quote = null;
  while (i < css.length) {
    const c = css[i], next = css[i + 1] || "";
    if (quote) { out += c; if (c === "\\") { out += next; i += 2; continue; } if (c === quote) quote = null; i++; continue; }
    if (c === '"' || c === "'") { quote = c; out += c; i++; continue; }
    if (c === "/" && next === "*") { const end = css.indexOf("*/", i + 2); i = end === -1 ? css.length : end + 2; continue; }
    out += c; i++;
  }
  return out
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>~+])\s*/g, "$1")
    .replace(/;}/g, "}")
    .replace(/:\s+/g, ":")
    .trim();
}
function CssMinifier() {
  return <TextTransform id="cssmin" inputLabel="CSS code" placeholder="Paste your CSS here…" showSavings downloadName="styles.min.css" downloadType="text/css"
    sample={"/* Header styles */\n.header {\n  display: flex;\n  justify-content: space-between;\n  padding: 16px 24px;\n  color: #17172b;\n}\n.header a:hover {\n  color: #4f46e5;\n}"}
    modes={[{ value: "min", label: "Minify", fn: minifyCss }]}
    note="Comments and unnecessary whitespace are removed. Keep your original file — minified CSS is for production delivery, not editing." />;
}

function minifyJs(src) {
  let out = "", i = 0, quote = null;
  while (i < src.length) {
    const c = src[i], next = src[i + 1] || "";
    if (quote) {
      out += c;
      if (c === "\\") { out += next; i += 2; continue; }
      if (c === quote) quote = null;
      i++; continue;
    }
    if (c === '"' || c === "'" || c === "`") { quote = c; out += c; i++; continue; }
    if (c === "/" && next === "/") { const end = src.indexOf("\n", i); i = end === -1 ? src.length : end; continue; }
    if (c === "/" && next === "*") { const end = src.indexOf("*/", i + 2); i = end === -1 ? src.length : end + 2; out += " "; continue; }
    out += c; i++;
  }
  return out
    .split("\n").map((l) => l.trim()).filter(Boolean).join("\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*([{}();,])\s*/g, "$1")
    .replace(/;\}/g, "}")
    .trim();
}
function JavascriptMinifier() {
  return <TextTransform id="jsmin" inputLabel="JavaScript code" placeholder="Paste your JavaScript here…" showSavings downloadName="script.min.js" downloadType="text/javascript"
    sample={"// Greet the user\nfunction greet(name) {\n  const message = \"Hello, \" + name + \"!\";\n  console.log(message);\n  return message;\n}\n\ngreet(\"World\");"}
    modes={[{ value: "min", label: "Minify", fn: minifyJs }]}
    note="⚠️ This is a basic minifier: it strips comments and collapses whitespace, but does not rename variables or parse regex literals. Always test the output before using it in production — for serious builds use a bundler such as Vite, webpack or esbuild." />;
}

function RegexTester() {
  const [pattern, setPattern] = useState("\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b");
  const [flags, setFlags] = useState("gi");
  const [text, setText] = useState("Contact us at hello@hamzixtech.example or support@test.org for help.");
  const result = useMemo(() => {
    if (!pattern) return { matches: [], error: "" };
    try {
      const cleanFlags = [...new Set(flags.replace(/[^dgimsuvy]/g, ""))].join("");
      const re = new RegExp(pattern, cleanFlags.includes("g") ? cleanFlags : cleanFlags + "g");
      const matches = [];
      let m, guard = 0;
      while ((m = re.exec(text)) !== null && guard++ < 500) {
        matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
        if (m[0] === "") re.lastIndex++;
      }
      return { matches, error: "" };
    } catch (e) { return { matches: [], error: `Invalid regular expression: ${e.message}` }; }
  }, [pattern, flags, text]);
  const highlighted = useMemo(() => {
    if (!result.matches.length) return null;
    const parts = []; let pos = 0;
    result.matches.forEach((m, i) => {
      if (m.index > pos) parts.push(<span key={`t${i}`}>{text.slice(pos, m.index)}</span>);
      parts.push(<mark key={`m${i}`} style={{ background: "#fde68a", borderRadius: 3, padding: "0 2px" }}>{m.match || "∅"}</mark>);
      pos = m.index + m.match.length;
    });
    if (pos < text.length) parts.push(<span key="tail">{text.slice(pos)}</span>);
    return parts;
  }, [result.matches, text]);
  return (
    <div className="widget">
      <div className="row">
        <div className="grow" style={{ flex: "3 1 260px" }}>
          <label className="field-label" htmlFor="re-pattern">Regular expression pattern</label>
          <input type="text" id="re-pattern" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="e.g. \d{3}-\d{4}" spellCheck={false} style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace" }} />
        </div>
        <div className="grow" style={{ flex: "1 1 110px" }}>
          <label className="field-label" htmlFor="re-flags">Flags</label>
          <input type="text" id="re-flags" value={flags} onChange={(e) => setFlags(e.target.value)} placeholder="gi" spellCheck={false} aria-describedby="re-flags-hint" />
        </div>
      </div>
      <p className="hint" id="re-flags-hint" style={{ margin: 0 }}>Flags: <strong>g</strong> global · <strong>i</strong> ignore case · <strong>m</strong> multiline · <strong>s</strong> dot matches newline · <strong>u</strong> unicode. Global matching is always used to list every match.</p>
      <div>
        <label className="field-label" htmlFor="re-text">Test text</label>
        <textarea id="re-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste text to test against…" />
      </div>
      {result.error && <div className="error-box" role="alert">{result.error}</div>}
      {!result.error && (
        <>
          <div className="result-grid">
            <Stat value={result.matches.length} label={result.matches.length === 1 ? "Match found" : "Matches found"} />
            <Stat value={text.length} label="Characters tested" />
          </div>
          {highlighted
            ? <div className="output-box" aria-label="Highlighted matches">{highlighted}</div>
            : <div className="empty-state">No matches in the test text.</div>}
          {result.matches.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
                <thead><tr>{["#", "Match", "Index", "Capture groups"].map((h) => <th key={h} style={{ textAlign: "left", padding: "8px 10px", borderBottom: "2px solid var(--border)" }}>{h}</th>)}</tr></thead>
                <tbody>
                  {result.matches.map((m, i) => (
                    <tr key={i}>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid var(--border)" }}>{i + 1}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid var(--border)", fontFamily: "ui-monospace, Menlo, Consolas, monospace", wordBreak: "break-all" }}>{m.match || "(empty)"}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid var(--border)" }}>{m.index}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid var(--border)", fontFamily: "ui-monospace, Menlo, Consolas, monospace", wordBreak: "break-all" }}>{m.groups.length ? m.groups.map((g, gi) => `$${gi + 1}=${g ?? "undefined"}`).join("  ") : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function b64UrlDecode(part) {
  let s = part.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const bin = atob(s);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
function JwtDecoder() {
  const [input, setInput] = useState("");
  const result = useMemo(() => {
    const token = input.trim().replace(/^Bearer\s+/i, "");
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length !== 3) return { error: `A JWT has 3 parts separated by dots (header.payload.signature) — this has ${parts.length}.` };
    try {
      const header = JSON.parse(b64UrlDecode(parts[0]));
      const payload = JSON.parse(b64UrlDecode(parts[1]));
      return { header, payload, signature: parts[2] };
    } catch { return { error: "Could not decode this token. Check that the header and payload are valid base64url-encoded JSON." }; }
  }, [input]);
  const timeRow = (label, v) => typeof v === "number"
    ? <p key={label} style={{ margin: "4px 0" }}><strong>{label}:</strong> {new Date(v * 1000).toLocaleString()} <span className="hint">({v} · {label === "Expires (exp)" ? (v * 1000 < Date.now() ? "⚠️ expired" : "still valid") : ""})</span></p>
    : null;
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="jwt-in">JSON Web Token</label>
        <textarea id="jwt-in" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste a JWT (eyJhbGciOi…)" spellCheck={false} style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "0.88rem" }} />
      </div>
      <div className="btn-row"><button type="button" className="btn secondary small" onClick={() => setInput("")}>Clear</button></div>
      {result?.error && <div className="error-box" role="alert">{result.error}</div>}
      {result && !result.error && (
        <>
          <div>
            <label className="field-label">Header</label>
            <div className="output-box mono">{JSON.stringify(result.header, null, 2)}</div>
          </div>
          <div>
            <label className="field-label">Payload</label>
            <div className="output-box mono">{JSON.stringify(result.payload, null, 2)}</div>
          </div>
          <div className="output-box">
            {timeRow("Issued at (iat)", result.payload.iat)}
            {timeRow("Expires (exp)", result.payload.exp)}
            {timeRow("Not before (nbf)", result.payload.nbf)}
            {result.payload.iss && <p style={{ margin: "4px 0" }}><strong>Issuer (iss):</strong> {String(result.payload.iss)}</p>}
            {result.payload.sub && <p style={{ margin: "4px 0" }}><strong>Subject (sub):</strong> {String(result.payload.sub)}</p>}
            <p style={{ margin: "4px 0", wordBreak: "break-all" }}><strong>Signature:</strong> <span style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "0.85rem" }}>{result.signature || "(empty)"}</span></p>
          </div>
          <div className="btn-row">
            <CopyButton text={JSON.stringify(result.payload, null, 2)} label="Copy payload JSON" />
            <CopyButton text={JSON.stringify(result.header, null, 2)} label="Copy header JSON" />
          </div>
        </>
      )}
      <div className="note-box">🔒 Decoding happens entirely in your browser — the token is never sent anywhere. The signature is <strong>not verified</strong>; anyone can read a JWT's contents, so never put secrets in one.</div>
    </div>
  );
}

function HashGenerator() {
  const [input, setInput] = useState("Hello, HamzixTech!");
  const [hashes, setHashes] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const generate = async (text) => {
    setBusy(true); setError("");
    try {
      if (!crypto?.subtle) throw new Error("Web Crypto is not available in this browser context (it needs HTTPS or localhost).");
      const data = new TextEncoder().encode(text);
      const algos = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];
      const out = [];
      for (const algo of algos) {
        const buf = await crypto.subtle.digest(algo, data);
        out.push({ algo, hex: [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("") });
      }
      setHashes(out);
    } catch (e) { setError(e.message || "Hashing failed."); setHashes([]); }
    setBusy(false);
  };
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="hash-in">Text to hash</label>
        <textarea id="hash-in" value={input} onChange={(e) => { setInput(e.target.value); }} placeholder="Type or paste text…" />
        <div className="char-count">{input.length.toLocaleString()} characters · {new Blob([input]).size.toLocaleString()} bytes (UTF-8)</div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => generate(input)} disabled={busy}>{busy ? "Hashing…" : "# Generate hashes"}</button>
        <button type="button" className="btn secondary small" onClick={() => { setInput(""); setHashes([]); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {hashes.map((h) => (
        <div key={h.algo}>
          <label className="field-label">{h.algo} <span className="hint">({h.hex.length * 4} bits)</span></label>
          <div className="output-box mono" style={{ wordBreak: "break-all" }}>{h.hex}</div>
          <div className="btn-row" style={{ marginTop: 8 }}><CopyButton text={h.hex} label={`Copy ${h.algo}`} /></div>
        </div>
      ))}
      <div className="note-box">Hashes are one-way fingerprints computed locally with the Web Crypto API. SHA-1 is shown for compatibility only — use SHA-256 or stronger for anything security-related. Never hash passwords with plain SHA; use bcrypt, scrypt or Argon2.</div>
    </div>
  );
}

function TimestampConverter() {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const [ts, setTs] = useState("");
  const [unit, setUnit] = useState("seconds");
  const [dateVal, setDateVal] = useState("");
  const parsed = useMemo(() => {
    if (!ts.trim()) return null;
    const n = Number(ts.trim());
    if (!Number.isFinite(n)) return { error: "Enter a numeric Unix timestamp, e.g. 1735689600." };
    const ms = unit === "seconds" ? n * 1000 : n;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return { error: "That timestamp is outside the representable date range." };
    return { d, ms };
  }, [ts, unit]);
  const fromDate = useMemo(() => {
    if (!dateVal) return null;
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return { error: "Pick a valid date and time." };
    return { sec: Math.floor(d.getTime() / 1000), ms: d.getTime() };
  }, [dateVal]);
  const refreshNow = () => setNow(Math.floor(Date.now() / 1000));
  return (
    <div className="widget">
      <div className="result-grid">
        <Stat value={now.toLocaleString()} label="Current Unix time (s)" />
        <Stat value={(now * 1000).toLocaleString()} label="Current time (ms)" />
        <Stat value={new Date(now * 1000).toLocaleTimeString()} label="Your local time" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={refreshNow}>↻ Refresh current time</button>
        <CopyButton text={String(now)} label="Copy current timestamp" />
        <button type="button" className="btn secondary small" onClick={() => { refreshNow(); setTs(String(Math.floor(Date.now() / 1000))); setUnit("seconds"); }}>Use current timestamp below</button>
      </div>
      <div className="row">
        <div className="grow" style={{ flex: "2 1 220px" }}>
          <label className="field-label" htmlFor="ts-in">Unix timestamp → date</label>
          <input type="text" id="ts-in" inputMode="numeric" value={ts} onChange={(e) => setTs(e.target.value)} placeholder="e.g. 1735689600" />
        </div>
        <div className="grow" style={{ flex: "1 1 140px" }}>
          <label className="field-label" htmlFor="ts-unit">Unit</label>
          <select id="ts-unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option value="seconds">Seconds</option>
            <option value="milliseconds">Milliseconds</option>
          </select>
        </div>
      </div>
      {parsed?.error && <div className="error-box" role="alert">{parsed.error}</div>}
      {parsed?.d && (
        <div className="output-box">
          <p style={{ margin: "4px 0" }}><strong>Local:</strong> {parsed.d.toLocaleString()}</p>
          <p style={{ margin: "4px 0" }}><strong>UTC:</strong> {parsed.d.toUTCString()}</p>
          <p style={{ margin: "4px 0" }}><strong>ISO 8601:</strong> {parsed.d.toISOString()}</p>
        </div>
      )}
      <div>
        <label className="field-label" htmlFor="ts-date">Date &amp; time → Unix timestamp</label>
        <input type="datetime-local" id="ts-date" value={dateVal} onChange={(e) => setDateVal(e.target.value)}
          style={{ width: "100%", padding: "12px 14px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: "1rem", fontFamily: "inherit", background: "#fff", color: "var(--text)" }} />
        <p className="hint">Interpreted in your local timezone ({Intl.DateTimeFormat().resolvedOptions().timeZone || "local"}).</p>
      </div>
      {fromDate?.error && <div className="error-box" role="alert">{fromDate.error}</div>}
      {fromDate && !fromDate.error && (
        <>
          <div className="result-grid">
            <Stat value={fromDate.sec.toLocaleString()} label="Unix seconds" />
            <Stat value={fromDate.ms.toLocaleString()} label="Unix milliseconds" />
          </div>
          <div className="btn-row"><CopyButton text={String(fromDate.sec)} label="Copy seconds" /><CopyButton text={String(fromDate.ms)} label="Copy milliseconds" /></div>
        </>
      )}
    </div>
  );
}

const csvEscape = (v) => {
  const s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
function flattenObj(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flattenObj(v, key, out);
    else out[key] = v;
  }
  return out;
}
function jsonToCsv(input) {
  let data;
  try { data = JSON.parse(input); } catch (e) { throw new Error(`Invalid JSON: ${e.message}`); }
  if (data && !Array.isArray(data) && typeof data === "object") data = [data];
  if (!Array.isArray(data) || !data.length) throw new Error("Expected a JSON array of objects, e.g. [{\"name\":\"Ali\",\"age\":30}].");
  if (data.some((r) => !r || typeof r !== "object" || Array.isArray(r))) throw new Error("Every item in the array must be an object.");
  const rows = data.map((r) => flattenObj(r));
  const headers = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  return [headers.map(csvEscape).join(","), ...rows.map((r) => headers.map((h) => csvEscape(r[h])).join(","))].join("\n");
}
function JsonToCsvConverter() {
  return <TextTransform id="j2c" inputLabel="JSON (array of objects)" placeholder='[{"name":"Ali","city":"Lahore"}]' downloadName="data.csv" downloadType="text/csv;charset=utf-8"
    sample={'[\n  {"name": "Ali Khan", "city": "Lahore", "score": 92},\n  {"name": "Sara Ahmed", "city": "Karachi", "score": 88}\n]'}
    modes={[{ value: "csv", label: "Convert to CSV", fn: jsonToCsv }]}
    note="Nested objects are flattened with dot keys (address.city). Arrays inside values are kept as JSON text in their cell." />;
}

function parseCsv(text) {
  const rows = []; let row = [], field = "", inQuotes = false;
  const src = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') { if (src[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
      else field += c;
    } else if (c === '"' && field === "") inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (inQuotes) throw new Error("Unclosed quoted field in the CSV — check for a missing closing quote.");
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}
function csvToJson(input) {
  const rows = parseCsv(input);
  if (rows.length < 2) throw new Error("CSV needs a header row plus at least one data row.");
  const headers = rows[0].map((h, i) => h.trim() || `column_${i + 1}`);
  const coerce = (v) => {
    const t = v.trim();
    if (t === "") return "";
    if (/^-?\d+(\.\d+)?$/.test(t) && !/^0\d/.test(t)) return Number(t);
    if (/^(true|false)$/i.test(t)) return t.toLowerCase() === "true";
    return v;
  };
  const data = rows.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, coerce(r[i] ?? "")])));
  return JSON.stringify(data, null, 2);
}
function CsvToJsonConverter() {
  return <TextTransform id="c2j" inputLabel="CSV data (first row = headers)" placeholder={"name,city,score\nAli,Lahore,92"} downloadName="data.json" downloadType="application/json"
    sample={'name,city,score\n"Ali Khan","Lahore, PK",92\nSara Ahmed,Karachi,88'}
    modes={[{ value: "json", label: "Convert to JSON", fn: csvToJson }]}
    note="Quoted fields (including commas and line breaks inside quotes) are handled. Numbers and true/false values are converted to JSON types." />;
}

function mdInline(s) {
  // Input is already HTML-escaped; only our own tags are inserted.
  // URLs are protocol-whitelisted so javascript:/data: links in
  // user Markdown can never become clickable XSS in the preview.
  const safeUrl = (u) => /^(https?:\/\/|mailto:|\/|#)/i.test(u) ? u : "#";
  return s
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, src) => `<img src="${safeUrl(src)}" alt="${alt}" />`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, href) => `<a href="${safeUrl(href)}" rel="noopener noreferrer">${text}</a>`)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/_([^_]+)_/g, "<em>$1</em>")
    .replace(/~~([^~]+)~~/g, "<del>$1</del>");
}
function markdownToHtml(md) {
  const lines = escHtml(md).split("\n");
  const html = []; let i = 0, listType = null, para = [];
  const flushPara = () => { if (para.length) { html.push(`<p>${mdInline(para.join(" "))}</p>`); para = []; } };
  const closeList = () => { if (listType) { html.push(listType === "ul" ? "</ul>" : "</ol>"); listType = null; } };
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line.trim())) {
      flushPara(); closeList();
      const buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i].trim())) { buf.push(lines[i]); i++; }
      i++; html.push(`<pre><code>${buf.join("\n")}</code></pre>`); continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) { flushPara(); closeList(); const lvl = heading[1].length; html.push(`<h${lvl}>${mdInline(heading[2].trim())}</h${lvl}>`); i++; continue; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { flushPara(); closeList(); html.push("<hr />"); i++; continue; }
    if (/^\s*&gt;\s?/.test(line)) {
      flushPara(); closeList(); const buf = [];
      while (i < lines.length && /^\s*&gt;\s?/.test(lines[i])) { buf.push(lines[i].replace(/^\s*&gt;\s?/, "")); i++; }
      html.push(`<blockquote><p>${mdInline(buf.join(" "))}</p></blockquote>`); continue;
    }
    const ul = line.match(/^\s*[-*+]\s+(.*)$/);
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      flushPara();
      const type = ul ? "ul" : "ol";
      if (listType !== type) { closeList(); html.push(`<${type}>`); listType = type; }
      html.push(`<li>${mdInline((ul || ol)[1])}</li>`); i++; continue;
    }
    if (!line.trim()) { flushPara(); closeList(); i++; continue; }
    para.push(line.trim()); i++;
  }
  flushPara(); closeList();
  return html.join("\n");
}
function MarkdownToHtmlConverter() {
  const [input, setInput] = useState("# Hello World\n\nThis is **bold**, *italic* and `inline code`.\n\n- First item\n- Second item\n\n> A wise quote goes here.\n\n[Visit HamzixTech](https://example.com)");
  const html = useMemo(() => { try { return markdownToHtml(input); } catch { return ""; } }, [input]);
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="md-in">Markdown</label>
        <textarea id="md-in" value={input} onChange={(e) => setInput(e.target.value)} placeholder="# Heading&#10;&#10;Write **Markdown** here…" spellCheck={false} />
      </div>
      <div>
        <label className="field-label">Live preview</label>
        <div className="output-box" style={{ whiteSpace: "normal" }} dangerouslySetInnerHTML={{ __html: html || '<p class="hint">Preview will appear here.</p>' }} />
      </div>
      <div>
        <label className="field-label" htmlFor="md-out">Generated HTML</label>
        <textarea id="md-out" value={html} readOnly spellCheck={false} style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "0.9rem" }} />
      </div>
      <div className="btn-row">
        <CopyButton text={html} label="Copy HTML" />
        <button type="button" className="btn secondary small" disabled={!html} onClick={() => downloadText(html, "converted.html", "text/html;charset=utf-8")}>⬇ Download .html</button>
        <button type="button" className="btn secondary small" onClick={() => setInput("")}>Clear</button>
      </div>
      <div className="note-box">Supports headings, bold, italic, strikethrough, links, images, lists, blockquotes, code blocks and horizontal rules. Raw HTML in your input is escaped, not rendered.</div>
    </div>
  );
}

function SubnetCalculator() {
  const [ip, setIp] = useState("192.168.1.10");
  const [prefix, setPrefix] = useState(24);
  const result = useMemo(() => {
    const parts = ip.trim().split(".");
    if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255))
      return { error: "Enter a valid IPv4 address, e.g. 192.168.1.10 (each part 0–255)." };
    const p = clamp(Math.round(Number(prefix) || 0), 0, 32);
    const ipNum = parts.reduce((acc, part) => acc * 256 + Number(part), 0);
    const mask = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
    const network = (ipNum & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const toIp = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");
    const total = 2 ** (32 - p);
    const usable = p >= 31 ? total : total - 2;
    return {
      p, network: toIp(network), broadcast: toIp(broadcast),
      first: p >= 31 ? toIp(network) : toIp(network + 1),
      last: p >= 31 ? toIp(broadcast) : toIp(broadcast - 1),
      netmask: toIp(mask), wildcard: toIp(~mask >>> 0),
      total, usable,
      cls: Number(parts[0]) < 128 ? "A" : Number(parts[0]) < 192 ? "B" : Number(parts[0]) < 224 ? "C" : Number(parts[0]) < 240 ? "D (multicast)" : "E (reserved)",
      priv: /^10\./.test(ip) || /^192\.168\./.test(ip) || /^172\.(1[6-9]|2\d|3[01])\./.test(ip),
    };
  }, [ip, prefix]);
  return (
    <div className="widget">
      <div className="row">
        <div className="grow" style={{ flex: "2 1 220px" }}>
          <label className="field-label" htmlFor="subnet-ip">IPv4 address</label>
          <input type="text" id="subnet-ip" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="192.168.1.10" spellCheck={false} />
        </div>
        <div className="grow" style={{ flex: "1 1 160px" }}>
          <label className="field-label" htmlFor="subnet-prefix">CIDR prefix: /{clamp(Math.round(Number(prefix) || 0), 0, 32)}</label>
          <input type="range" id="subnet-prefix" min="0" max="32" step="1" value={prefix} onChange={(e) => setPrefix(Number(e.target.value))} />
        </div>
        <div className="grow" style={{ flex: "0 1 110px" }}>
          <label className="field-label" htmlFor="subnet-prefix-num">Prefix</label>
          <input type="number" id="subnet-prefix-num" min="0" max="32" value={prefix} onChange={(e) => setPrefix(clamp(Number(e.target.value) || 0, 0, 32))} />
        </div>
      </div>
      {result.error && <div className="error-box" role="alert">{result.error}</div>}
      {!result.error && (
        <>
          <div className="result-grid">
            <Stat value={`${result.network}/${result.p}`} label="Network (CIDR)" />
            <Stat value={result.broadcast} label="Broadcast" />
            <Stat value={result.usable.toLocaleString()} label="Usable hosts" />
            <Stat value={result.total.toLocaleString()} label="Total addresses" />
          </div>
          <div className="output-box mono">
            {`First usable host : ${result.first}\nLast usable host  : ${result.last}\nSubnet mask       : ${result.netmask}\nWildcard mask     : ${result.wildcard}\nAddress class     : ${result.cls}\nRange type        : ${result.priv ? "Private (RFC 1918)" : "Public"}`}
          </div>
          <div className="btn-row"><CopyButton text={`${result.network}/${result.p} mask ${result.netmask} broadcast ${result.broadcast} hosts ${result.first}–${result.last} (${result.usable} usable)`} label="Copy summary" /></div>
          {result.p >= 31 && <div className="note-box">/{result.p} is a point-to-point / single-host network, so there is no separate network/broadcast reservation — first and last addresses are the network and broadcast addresses themselves.</div>}
        </>
      )}
    </div>
  );
}

function AsciiConverter() {
  const [mode, setMode] = useState("text-to-codes");
  const [base, setBase] = useState("dec");
  const [input, setInput] = useState("Hello!");
  const radix = base === "dec" ? 10 : base === "hex" ? 16 : 2;
  const result = useMemo(() => {
    if (!input) return { output: "", error: "" };
    try {
      if (mode === "text-to-codes") {
        const codes = [...input].map((ch) => {
          const code = ch.codePointAt(0);
          return base === "hex" ? code.toString(16).toUpperCase().padStart(2, "0") : base === "bin" ? code.toString(2).padStart(8, "0") : String(code);
        });
        return { output: codes.join(" "), error: "" };
      }
      const tokens = input.trim().split(/[\s,]+/).filter(Boolean);
      const chars = tokens.map((t) => {
        const clean = t.replace(/^0x/i, "");
        if (!new RegExp(`^[0-9a-fA-F]+$`).test(clean)) throw new Error(`"${t}" is not a valid ${base} code. Separate codes with spaces.`);
        const code = parseInt(clean, radix);
        if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) throw new Error(`Code "${t}" is out of range.`);
        return String.fromCodePoint(code);
      });
      return { output: chars.join(""), error: "" };
    } catch (e) { return { output: "", error: e.message }; }
  }, [input, mode, base]);
  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="ascii-mode">Direction</label>
          <select id="ascii-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="text-to-codes">Text → codes</option>
            <option value="codes-to-text">Codes → text</option>
          </select>
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="ascii-base">Code format</label>
          <select id="ascii-base" value={base} onChange={(e) => setBase(e.target.value)}>
            <option value="dec">Decimal (72 101 …)</option>
            <option value="hex">Hexadecimal (48 65 …)</option>
            <option value="bin">Binary (01001000 …)</option>
          </select>
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="ascii-in">{mode === "text-to-codes" ? "Text" : "Codes (space-separated)"}</label>
        <textarea id="ascii-in" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "text-to-codes" ? "Type text…" : "72 101 108 108 111"} spellCheck={false} />
      </div>
      {result.error && <div className="error-box" role="alert">{result.error}</div>}
      <div>
        <label className="field-label" htmlFor="ascii-out">Result</label>
        <textarea id="ascii-out" value={result.output} readOnly spellCheck={false} style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace" }} />
      </div>
      <div className="btn-row">
        <CopyButton text={result.output} label="Copy result" />
        <button type="button" className="btn secondary small" disabled={!result.output} onClick={() => { setInput(result.output); setMode(mode === "text-to-codes" ? "codes-to-text" : "text-to-codes"); }}>⇅ Swap direction</button>
        <button type="button" className="btn secondary small" onClick={() => setInput("")}>Clear</button>
      </div>
      <p className="hint">Characters beyond plain ASCII (é, emoji…) use their Unicode code point, so they round-trip correctly too.</p>
    </div>
  );
}

/* ───────────────────── cron & fake data ───────────────────── */

const CRON_PRESETS = [
  { label: "Every minute", expr: "* * * * *" },
  { label: "Every 5 minutes", expr: "*/5 * * * *" },
  { label: "Every hour", expr: "0 * * * *" },
  { label: "Daily at midnight", expr: "0 0 * * *" },
  { label: "Daily at 9 AM", expr: "0 9 * * *" },
  { label: "Weekdays at 9 AM", expr: "0 9 * * 1-5" },
  { label: "Weekly (Mon 9 AM)", expr: "0 9 * * 1" },
  { label: "Monthly (1st, midnight)", expr: "0 0 1 * *" },
  { label: "Yearly (Jan 1)", expr: "0 0 1 1 *" },
];
function describeCronField(v, unit, names) {
  if (v === "*") return `every ${unit}`;
  if (v.startsWith("*/")) return `every ${v.slice(2)} ${unit}s`;
  const label = (x) => (names && names[Number(x)] ? names[Number(x)] : x);
  if (/^\d+-\d+$/.test(v)) { const [a, b] = v.split("-"); return `${unit} ${label(a)} through ${label(b)}`; }
  if (v.includes(",")) return `${unit} ${v.split(",").map(label).join(", ")}`;
  return `${unit} ${label(v)}`;
}
function CronExpressionGenerator() {
  const [fields, setFields] = useState(["0", "9", "*", "*", "1-5"]);
  const labels = ["Minute (0–59)", "Hour (0–23)", "Day of month (1–31)", "Month (1–12)", "Day of week (0–6, Sun=0)"];
  const expr = fields.map((f) => f.trim() || "*").join(" ");
  const valid = fields.every((f, i) => {
    const max = [59, 23, 31, 12, 6][i];
    return f.trim() === "*" || /^(\*\/\d+|\d+(-\d+)?(,\d+(-\d+)?)*)$/.test(f.trim()) &&
      (f.match(/\d+/g) || []).every((n) => Number(n) <= (f.includes("*/") ? 59 : max));
  });
  const months = [null, "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const explanation = valid
    ? `Runs at ${describeCronField(fields[0].trim() || "*", "minute")}, ${describeCronField(fields[1].trim() || "*", "hour")}, on ${describeCronField(fields[2].trim() || "*", "day of the month")}, in ${describeCronField(fields[3].trim() || "*", "month", months)}, on ${describeCronField(fields[4].trim() || "*", "day", days)}.`
    : "";
  return (
    <div className="widget">
      <div>
        <span className="field-label">Common presets</span>
        <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }}>
          {CRON_PRESETS.map((p) => (
            <button key={p.expr + p.label} type="button" className={`chip${expr === p.expr ? " active" : ""}`} onClick={() => setFields(p.expr.split(" "))}>{p.label}</button>
          ))}
        </div>
      </div>
      <div className="row">
        {labels.map((label, i) => (
          <div className="grow" key={label} style={{ flex: "1 1 130px" }}>
            <label className="field-label" htmlFor={`cron-${i}`}>{label}</label>
            <input type="text" id={`cron-${i}`} value={fields[i]} spellCheck={false}
              onChange={(e) => setFields(fields.map((f, j) => (j === i ? e.target.value : f)))} placeholder="*" />
          </div>
        ))}
      </div>
      <p className="hint" style={{ margin: 0 }}>Use <strong>*</strong> for every value, <strong>*/5</strong> for every 5, <strong>1-5</strong> for a range, or <strong>1,15</strong> for a list.</p>
      {!valid && <div className="error-box" role="alert">One of the fields is out of range or malformed. Check minute 0–59, hour 0–23, day 1–31, month 1–12, weekday 0–6.</div>}
      <div>
        <label className="field-label">Cron expression</label>
        <div className="output-box mono" style={{ fontSize: "1.3rem", textAlign: "center", fontWeight: 700 }}>{expr}</div>
      </div>
      {explanation && <div className="success-box">🕐 {explanation}</div>}
      <div className="btn-row"><CopyButton text={expr} label="Copy expression" /></div>
    </div>
  );
}

const FAKE = {
  first: ["Ali", "Sara", "Ahmed", "Fatima", "Bilal", "Ayesha", "Usman", "Hira", "Hassan", "Zainab", "Omar", "Maryam", "James", "Emma", "Liam", "Olivia", "Noah", "Ava", "Lucas", "Mia"],
  last: ["Khan", "Ahmed", "Malik", "Raza", "Shah", "Iqbal", "Hussain", "Smith", "Johnson", "Brown", "Taylor", "Wilson", "Garcia", "Miller", "Davis"],
  city: ["Lahore", "Karachi", "Islamabad", "Faisalabad", "Multan", "Peshawar", "Quetta", "Rawalpindi", "London", "New York", "Toronto", "Sydney", "Dubai", "Berlin"],
  companyA: ["Nova", "Vertex", "Bright", "Swift", "Prime", "Apex", "Blue", "Green", "Hyper", "Quantum", "Crystal", "Golden"],
  companyB: ["Tech", "Labs", "Soft", "Works", "Systems", "Digital", "Solutions", "Hub", "Wave", "Forge"],
};
function FakeDataGenerator() {
  const [count, setCount] = useState(10);
  const [fields, setFields] = useState({ name: true, email: true, phone: true, city: true, company: false });
  const [rows, setRows] = useState([]);
  const toggle = (k) => setFields({ ...fields, [k]: !fields[k] });
  const generate = () => {
    const n = clamp(Math.round(Number(count) || 1), 1, 500);
    const out = Array.from({ length: n }, (_, i) => {
      const first = pick(FAKE.first), last = pick(FAKE.last);
      const row = {};
      if (fields.name) row.name = `${first} ${last}`;
      if (fields.email) row.email = `${first.toLowerCase()}.${last.toLowerCase()}${Math.floor(Math.random() * 900 + 100)}@example.com`;
      if (fields.phone) row.phone = `+92 3${Math.floor(Math.random() * 90 + 10)} ${Math.floor(Math.random() * 9000000 + 1000000)}`;
      if (fields.city) row.city = pick(FAKE.city);
      if (fields.company) row.company = `${pick(FAKE.companyA)}${pick(FAKE.companyB)}`;
      if (!Object.keys(row).length) row.id = i + 1;
      return row;
    });
    setRows(out);
  };
  const headers = rows.length ? Object.keys(rows[0]) : [];
  const asCsv = rows.length ? [headers.join(","), ...rows.map((r) => headers.map((h) => csvEscape(r[h])).join(","))].join("\n") : "";
  const asJson = rows.length ? JSON.stringify(rows, null, 2) : "";
  return (
    <div className="widget">
      <div className="row">
        <div className="grow" style={{ flex: "0 1 160px" }}>
          <label className="field-label" htmlFor="fake-count">How many records? (1–500)</label>
          <input type="number" id="fake-count" min="1" max="500" value={count} onChange={(e) => setCount(e.target.value)} />
        </div>
        <div className="grow">
          <span className="field-label">Fields</span>
          <div className="check-row">
            {Object.keys(fields).map((k) => (
              <label key={k}><input type="checkbox" checked={fields[k]} onChange={() => toggle(k)} /> {titleCase(k)}</label>
            ))}
          </div>
        </div>
      </div>
      <div className="btn-row"><button type="button" className="btn" onClick={generate}>🎲 Generate fake data</button></div>
      {rows.length > 0 && (
        <>
          <div style={{ overflowX: "auto", maxHeight: 380, overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
              <thead><tr>{headers.map((h) => <th key={h} style={{ textAlign: "left", padding: "8px 10px", borderBottom: "2px solid var(--border)", textTransform: "capitalize" }}>{h}</th>)}</tr></thead>
              <tbody>{rows.map((r, i) => <tr key={i}>{headers.map((h) => <td key={h} style={{ padding: "7px 10px", borderBottom: "1px solid var(--border)" }}>{r[h]}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <div className="btn-row">
            <CopyButton text={asCsv} label="Copy CSV" />
            <CopyButton text={asJson} label="Copy JSON" />
            <button type="button" className="btn secondary small" onClick={() => downloadText(asCsv, "fake-data.csv", "text/csv;charset=utf-8")}>⬇ CSV</button>
            <button type="button" className="btn secondary small" onClick={() => downloadText(asJson, "fake-data.json", "application/json")}>⬇ JSON</button>
          </div>
        </>
      )}
      <div className="note-box">All records are randomly invented for testing and demos — emails use the reserved example.com domain and phone numbers are made up. Never treat them as real people.</div>
    </div>
  );
}

/* ───────────────────── SEO tools ───────────────────── */

function CharHint({ value, min, max, label }) {
  const len = value.length;
  const ok = len >= min && len <= max;
  return <div className="char-count" style={{ color: !len ? undefined : ok ? "var(--success)" : "var(--error)", fontWeight: 600 }}>{label}: {len} characters (ideal {min}–{max}){len ? (ok ? " ✓" : len < min ? " — a bit short" : " — may be truncated") : ""}</div>;
}
function MetaTagGenerator() {
  const [f, setF] = useState({ title: "", description: "", keywords: "", author: "", robots: "index, follow", canonical: "", ogTitle: "", ogDescription: "", ogImage: "", ogType: "website", twitterCard: "summary_large_image" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const output = useMemo(() => {
    const lines = [];
    if (f.title) lines.push(`<title>${escHtml(f.title)}</title>`);
    if (f.description) lines.push(`<meta name="description" content="${escHtml(f.description)}" />`);
    if (f.keywords) lines.push(`<meta name="keywords" content="${escHtml(f.keywords)}" />`);
    if (f.author) lines.push(`<meta name="author" content="${escHtml(f.author)}" />`);
    lines.push(`<meta name="robots" content="${escHtml(f.robots)}" />`);
    if (f.canonical) lines.push(`<link rel="canonical" href="${escHtml(f.canonical)}" />`);
    const ogTitle = f.ogTitle || f.title, ogDesc = f.ogDescription || f.description;
    if (ogTitle) lines.push(`<meta property="og:title" content="${escHtml(ogTitle)}" />`);
    if (ogDesc) lines.push(`<meta property="og:description" content="${escHtml(ogDesc)}" />`);
    lines.push(`<meta property="og:type" content="${escHtml(f.ogType)}" />`);
    if (f.canonical) lines.push(`<meta property="og:url" content="${escHtml(f.canonical)}" />`);
    if (f.ogImage) lines.push(`<meta property="og:image" content="${escHtml(f.ogImage)}" />`);
    lines.push(`<meta name="twitter:card" content="${escHtml(f.twitterCard)}" />`);
    if (ogTitle) lines.push(`<meta name="twitter:title" content="${escHtml(ogTitle)}" />`);
    if (ogDesc) lines.push(`<meta name="twitter:description" content="${escHtml(ogDesc)}" />`);
    if (f.ogImage) lines.push(`<meta name="twitter:image" content="${escHtml(f.ogImage)}" />`);
    return lines.join("\n");
  }, [f]);
  const field = (key, label, placeholder, hint) => (
    <div key={key}>
      <label className="field-label" htmlFor={`meta-${key}`}>{label}</label>
      <input type="text" id={`meta-${key}`} value={f[key]} onChange={set(key)} placeholder={placeholder} />
      {hint}
    </div>
  );
  return (
    <div className="widget">
      {field("title", "Page title", "e.g. Free Online Tools — HamzixTech Studio", <CharHint value={f.title} min={30} max={60} label="Title" />)}
      <div>
        <label className="field-label" htmlFor="meta-description">Meta description</label>
        <textarea id="meta-description" value={f.description} onChange={set("description")} placeholder="A compelling summary that makes people click…" style={{ minHeight: 90 }} />
        <CharHint value={f.description} min={120} max={160} label="Description" />
      </div>
      <div className="row">
        <div className="grow">{field("keywords", "Keywords (comma-separated)", "online tools, seo, converter")}</div>
        <div className="grow">{field("author", "Author", "HamzixTech Studio")}</div>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="meta-robots">Robots</label>
          <select id="meta-robots" value={f.robots} onChange={set("robots")}>
            <option>index, follow</option><option>noindex, follow</option>
            <option>index, nofollow</option><option>noindex, nofollow</option>
          </select>
        </div>
        <div className="grow">{field("canonical", "Canonical URL", "https://example.com/page")}</div>
      </div>
      <div className="row">
        <div className="grow">{field("ogTitle", "Open Graph title (optional)", "Defaults to page title")}</div>
        <div className="grow">
          <label className="field-label" htmlFor="meta-ogType">OG type</label>
          <select id="meta-ogType" value={f.ogType} onChange={set("ogType")}>
            <option>website</option><option>article</option><option>product</option><option>profile</option>
          </select>
        </div>
      </div>
      {field("ogDescription", "Open Graph description (optional)", "Defaults to meta description")}
      <div className="row">
        <div className="grow">{field("ogImage", "Social share image URL", "https://example.com/og-image.jpg")}</div>
        <div className="grow">
          <label className="field-label" htmlFor="meta-twitterCard">Twitter card</label>
          <select id="meta-twitterCard" value={f.twitterCard} onChange={set("twitterCard")}>
            <option value="summary_large_image">Summary with large image</option>
            <option value="summary">Summary</option>
          </select>
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="meta-out">Generated meta tags — paste inside &lt;head&gt;</label>
        <textarea id="meta-out" value={output} readOnly spellCheck={false} style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "0.88rem" }} />
      </div>
      <div className="btn-row"><CopyButton text={output} label="Copy meta tags" /></div>
    </div>
  );
}

const STOPWORDS = new Set("the a an and or but if of at by for with to in on is are was were be been it its this that these those i you he she we they my your his her our their as from not no do does have has had will would can could should there here what when where who how all any each more most other some such only own same so than too very just".split(" "));
function KeywordDensityChecker() {
  const [text, setText] = useState("");
  const [keyword, setKeyword] = useState("");
  const [excludeStop, setExcludeStop] = useState(true);
  const result = useMemo(() => {
    const words = (text.toLowerCase().match(/[a-z0-9']+/g) || []).filter((w) => w.length > 1 || /\d/.test(w));
    const counts = new Map();
    for (const w of words) { if (excludeStop && STOPWORDS.has(w)) continue; counts.set(w, (counts.get(w) || 0) + 1); }
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20)
      .map(([word, count]) => ({ word, count, density: words.length ? (count / words.length) * 100 : 0 }));
    let kw = null;
    const k = keyword.trim().toLowerCase();
    if (k && words.length) {
      const kwWords = k.split(/\s+/);
      let hits = 0;
      for (let i = 0; i <= words.length - kwWords.length; i++)
        if (kwWords.every((w, j) => words[i + j] === w)) hits++;
      kw = { hits, density: (hits / words.length) * 100 };
    }
    return { total: words.length, unique: counts.size, top, kw };
  }, [text, keyword, excludeStop]);
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="kd-text">Your content</label>
        <textarea id="kd-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your article, blog post or page copy…" style={{ minHeight: 180 }} />
        <div className="char-count">{result.total.toLocaleString()} words</div>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="kd-keyword">Target keyword / phrase (optional)</label>
          <input type="text" id="kd-keyword" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="e.g. online tools" />
        </div>
        <div className="check-row" style={{ paddingBottom: 12 }}>
          <label><input type="checkbox" checked={excludeStop} onChange={(e) => setExcludeStop(e.target.checked)} /> Exclude stop words (the, and, of…)</label>
        </div>
      </div>
      {result.total > 0 && (
        <>
          <div className="result-grid">
            <Stat value={result.total.toLocaleString()} label="Total words" />
            <Stat value={result.unique.toLocaleString()} label="Unique words" />
            {result.kw && <Stat value={`${result.kw.hits}× · ${result.kw.density.toFixed(2)}%`} label={`"${keyword.trim()}" density`} />}
          </div>
          {result.kw && (
            <div className={result.kw.density > 3 ? "note-box" : "success-box"}>
              {result.kw.hits === 0 ? "⚠️ Your target keyword does not appear in the text yet."
                : result.kw.density > 3 ? "⚠️ Density above ~3% can look like keyword stuffing — write naturally and use variations."
                : "✓ Healthy keyword density. Aim for natural writing, roughly 1–2% for a main keyword."}
            </div>
          )}
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.94rem" }}>
              <thead><tr>{["#", "Word", "Count", "Density"].map((h) => <th key={h} style={{ textAlign: "left", padding: "8px 10px", borderBottom: "2px solid var(--border)" }}>{h}</th>)}</tr></thead>
              <tbody>
                {result.top.map((r, i) => (
                  <tr key={r.word}>
                    <td style={{ padding: "7px 10px", borderBottom: "1px solid var(--border)" }}>{i + 1}</td>
                    <td style={{ padding: "7px 10px", borderBottom: "1px solid var(--border)", fontWeight: 600 }}>{r.word}</td>
                    <td style={{ padding: "7px 10px", borderBottom: "1px solid var(--border)" }}>{r.count}</td>
                    <td style={{ padding: "7px 10px", borderBottom: "1px solid var(--border)" }}>{r.density.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {!text && <div className="empty-state">Paste your content above to see keyword density.</div>}
    </div>
  );
}

function SerpSnippetPreview() {
  const [title, setTitle] = useState("Free Online Tools for Everyone — HamzixTech Studio");
  const [url, setUrl] = useState("https://hamzixtech.example/tools");
  const [desc, setDesc] = useState("332 free online tools: media and PDF converters, calculators, SEO helpers, image tools and generators. No sign-up, works right in your browser.");
  const displayUrl = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const crumbs = displayUrl.split("/").filter(Boolean);
  const warn = (len, max, name) => len > max ? `⚠️ ${name} is ${len} characters — Google will likely truncate it around ${max}.` : null;
  const warnings = [warn(title.length, 60, "Title"), warn(desc.length, 160, "Description")].filter(Boolean);
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="serp-title">Title tag</label>
        <input type="text" id="serp-title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <CharHint value={title} min={30} max={60} label="Title" />
      </div>
      <div>
        <label className="field-label" htmlFor="serp-url">Page URL</label>
        <input type="text" id="serp-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/page" />
      </div>
      <div>
        <label className="field-label" htmlFor="serp-desc">Meta description</label>
        <textarea id="serp-desc" value={desc} onChange={(e) => setDesc(e.target.value)} style={{ minHeight: 90 }} />
        <CharHint value={desc} min={120} max={160} label="Description" />
      </div>
      <div>
        <span className="field-label">Google search preview</span>
        <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: 12, padding: "18px 20px", maxWidth: 640, fontFamily: "arial, sans-serif" }}>
          <div style={{ fontSize: "0.88rem", color: "#202124" }}>{crumbs[0] || "example.com"}{crumbs.length > 1 && <span style={{ color: "#5f6368" }}> › {crumbs.slice(1).join(" › ")}</span>}</div>
          <div style={{ fontSize: "1.25rem", color: "#1a0dab", lineHeight: 1.3, margin: "3px 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title || "Your page title"}</div>
          <div style={{ fontSize: "0.9rem", color: "#4d5156", lineHeight: 1.5 }}>{desc.length > 160 ? `${desc.slice(0, 157)}…` : desc || "Your meta description will appear here."}</div>
        </div>
      </div>
      {warnings.length
        ? warnings.map((w) => <div key={w} className="note-box">{w}</div>)
        : <div className="success-box">✓ Title and description lengths look good for search results.</div>}
      <p className="hint">Approximation only — Google measures title width in pixels and may rewrite titles/descriptions it finds unhelpful.</p>
    </div>
  );
}

function RobotsTxtGenerator() {
  const [bot, setBot] = useState("*");
  const [allow, setAllow] = useState("/");
  const [disallow, setDisallow] = useState("/admin/\n/private/");
  const [sitemap, setSitemap] = useState("");
  const [delay, setDelay] = useState("");
  const output = useMemo(() => {
    const lines = [`User-agent: ${bot}`];
    allow.split("\n").map((s) => s.trim()).filter(Boolean).forEach((p) => lines.push(`Allow: ${p.startsWith("/") ? p : `/${p}`}`));
    disallow.split("\n").map((s) => s.trim()).filter(Boolean).forEach((p) => lines.push(`Disallow: ${p.startsWith("/") ? p : `/${p}`}`));
    if (delay !== "" && Number(delay) >= 0) lines.push(`Crawl-delay: ${Number(delay)}`);
    if (sitemap.trim()) lines.push("", `Sitemap: ${sitemap.trim()}`);
    return lines.join("\n");
  }, [bot, allow, disallow, sitemap, delay]);
  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="robots-bot">Applies to (user-agent)</label>
          <select id="robots-bot" value={bot} onChange={(e) => setBot(e.target.value)}>
            <option value="*">All bots (*)</option>
            <option value="Googlebot">Googlebot</option>
            <option value="Bingbot">Bingbot</option>
            <option value="DuckDuckBot">DuckDuckBot</option>
            <option value="GPTBot">GPTBot (AI crawler)</option>
            <option value="CCBot">CCBot (AI crawler)</option>
          </select>
        </div>
        <div className="grow" style={{ flex: "0 1 170px" }}>
          <label className="field-label" htmlFor="robots-delay">Crawl-delay (seconds, optional)</label>
          <input type="number" id="robots-delay" min="0" value={delay} onChange={(e) => setDelay(e.target.value)} placeholder="e.g. 10" />
        </div>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="robots-allow">Allow paths (one per line)</label>
          <textarea id="robots-allow" value={allow} onChange={(e) => setAllow(e.target.value)} placeholder="/" style={{ minHeight: 90 }} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="robots-disallow">Disallow paths (one per line)</label>
          <textarea id="robots-disallow" value={disallow} onChange={(e) => setDisallow(e.target.value)} placeholder="/admin/" style={{ minHeight: 90 }} />
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="robots-sitemap">Sitemap URL (optional)</label>
        <input type="text" id="robots-sitemap" value={sitemap} onChange={(e) => setSitemap(e.target.value)} placeholder="https://example.com/sitemap.xml" />
      </div>
      <div>
        <label className="field-label" htmlFor="robots-out">robots.txt — place at your domain root</label>
        <textarea id="robots-out" value={output} readOnly spellCheck={false} style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", minHeight: 140 }} />
      </div>
      <div className="btn-row">
        <CopyButton text={output} label="Copy robots.txt" />
        <button type="button" className="btn secondary small" onClick={() => downloadText(output, "robots.txt")}>⬇ Download robots.txt</button>
      </div>
      <div className="note-box">robots.txt is a request, not a lock — well-behaved crawlers obey it, but it does not hide pages or protect private data. Note Google ignores Crawl-delay.</div>
    </div>
  );
}

function countSyllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const groups = w.replace(/e$/, "").match(/[aeiouy]+/g);
  return Math.max(1, groups ? groups.length : 1);
}
function ReadabilityChecker() {
  const [text, setText] = useState("");
  const r = useMemo(() => {
    const words = text.match(/[A-Za-z']+/g) || [];
    const sentences = Math.max(1, (text.match(/[^.!?]+[.!?]+/g) || []).length || (words.length ? 1 : 0));
    if (!words.length) return null;
    const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
    const asl = words.length / sentences;
    const asw = syllables / words.length;
    const ease = 206.835 - 1.015 * asl - 84.6 * asw;
    const grade = 0.39 * asl + 11.8 * asw - 15.59;
    const label = ease >= 90 ? "Very easy — 5th grade" : ease >= 80 ? "Easy — 6th grade" : ease >= 70 ? "Fairly easy — 7th grade" : ease >= 60 ? "Standard — 8th–9th grade" : ease >= 50 ? "Fairly difficult — high school" : ease >= 30 ? "Difficult — college" : "Very difficult — academic";
    return { words: words.length, sentences, syllables, asl, ease, grade: Math.max(0, grade), label, readingMin: words.length / 200 };
  }, [text]);
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="read-text">Your text</label>
        <textarea id="read-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste an article, essay or blog post (a few sentences minimum for a reliable score)…" style={{ minHeight: 190 }} />
        <div className="char-count">{text.length.toLocaleString()} characters</div>
      </div>
      {r ? (
        <>
          <div className="result-grid">
            <Stat value={r.ease.toFixed(1)} label="Flesch Reading Ease" />
            <Stat value={r.grade.toFixed(1)} label="Flesch–Kincaid grade" />
            <Stat value={r.asl.toFixed(1)} label="Avg words / sentence" />
            <Stat value={r.words.toLocaleString()} label="Words" />
            <Stat value={r.sentences.toLocaleString()} label="Sentences" />
            <Stat value={`${Math.max(1, Math.round(r.readingMin))} min`} label="Reading time" />
          </div>
          <div className={r.ease >= 60 ? "success-box" : "note-box"}>
            📖 <strong>{r.label}.</strong> {r.ease >= 70 ? "Great for a general web audience." : r.ease >= 60 ? "Fine for most readers; shorter sentences would help skimmers." : "Consider shorter sentences and simpler words to reach more readers."}
          </div>
          <p className="hint">Flesch Reading Ease runs 0–100 (higher = easier). Most popular web content scores 60–80. Syllables are estimated, so treat scores as a guide.</p>
        </>
      ) : <div className="empty-state">Paste some text above to check its readability.</div>}
    </div>
  );
}

/* ───────────────────── image tools ───────────────────── */

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("That file could not be read as an image."));
    img.src = src;
  });
}
function ImageDrop({ id, onFile, label }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const handle = (file) => { if (file) onFile(file); };
  return (
    <div>
      <div className={`drop-zone${dragging ? " dragging" : ""}`} role="button" tabIndex={0}
        aria-label={label}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inputRef.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handle(e.dataTransfer.files?.[0]); }}>
        🖼️ {label}<br /><span className="hint">Click to browse, or drag &amp; drop — the file never leaves your device.</span>
      </div>
      <input ref={inputRef} type="file" id={id} accept="image/*" style={{ display: "none" }}
        onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
  );
}
async function readImageFile(file, setError) {
  if (!file.type.startsWith("image/")) { setError("Please choose an image file (PNG, JPG, GIF, WebP…)."); return null; }
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  }).catch((e) => { setError(e.message); return null; });
  if (!dataUrl) return null;
  try {
    const img = await loadImage(dataUrl);
    return { dataUrl, img, file };
  } catch (e) { setError(e.message); return null; }
}

function ImageToBase64() {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const onFile = async (file) => {
    setError("");
    const loaded = await readImageFile(file, setError);
    if (loaded) setInfo({ ...loaded, name: file.name, size: file.size, type: file.type });
  };
  return (
    <div className="widget">
      <ImageDrop id="i2b-file" label="Choose an image to convert to Base64" onFile={onFile} />
      {error && <div className="error-box" role="alert">{error}</div>}
      {info && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="preview-img" src={info.dataUrl} alt={`Preview of ${info.name}`} />
          <div className="result-grid">
            <Stat value={`${info.img.naturalWidth}×${info.img.naturalHeight}`} label="Dimensions (px)" />
            <Stat value={fmtBytes(info.size)} label="File size" />
            <Stat value={fmtBytes(info.dataUrl.length)} label="Base64 size" />
            <Stat value={info.type.replace("image/", "").toUpperCase()} label="Format" />
          </div>
          {info.size > 2 * 1024 * 1024 && <div className="note-box">⚠️ This image is over 2 MB — embedding it as Base64 will make your HTML/CSS very large and slow to load. Consider compressing or resizing it first.</div>}
          <div>
            <label className="field-label" htmlFor="i2b-out">Data URI (use as an img src or CSS background)</label>
            <textarea id="i2b-out" value={info.dataUrl} readOnly spellCheck={false} style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "0.8rem", minHeight: 110 }} />
          </div>
          <div className="btn-row">
            <CopyButton text={info.dataUrl} label="Copy data URI" />
            <CopyButton text={info.dataUrl.split(",")[1] || ""} label="Copy raw Base64" />
            <button type="button" className="btn secondary small" onClick={() => downloadText(info.dataUrl, `${info.name}.txt`)}>⬇ Download .txt</button>
          </div>
        </>
      )}
    </div>
  );
}

function Base64ToImage() {
  const [input, setInput] = useState("");
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const convert = async () => {
    setError(""); setPreview(null);
    let s = input.trim();
    if (!s) { setError("Paste a Base64 string or data URI first."); return; }
    if (!s.startsWith("data:")) {
      const mime = s.startsWith("/9j/") ? "image/jpeg" : s.startsWith("R0lGOD") ? "image/gif" : s.startsWith("UklGR") ? "image/webp" : "image/png";
      s = `data:${mime};base64,${s.replace(/\s+/g, "")}`;
    }
    try {
      const img = await loadImage(s);
      const mime = (s.match(/^data:([^;,]+)/) || [])[1] || "image/png";
      setPreview({ src: s, width: img.naturalWidth, height: img.naturalHeight, mime });
    } catch { setError("That doesn't decode to a valid image. Check the Base64 string is complete and uncorrupted."); }
  };
  const ext = preview ? (preview.mime.split("/")[1] || "png").replace("jpeg", "jpg") : "png";
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="b2i-in">Base64 string or data URI</label>
        <textarea id="b2i-in" value={input} onChange={(e) => setInput(e.target.value)} placeholder="data:image/png;base64,iVBORw0KGgo…  (or just the raw Base64)" spellCheck={false} style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "0.85rem" }} />
        <div className="char-count">{input.length.toLocaleString()} characters</div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={convert}>🖼️ Convert to image</button>
        <button type="button" className="btn secondary small" onClick={() => { setInput(""); setPreview(null); setError(""); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {preview && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="preview-img" src={preview.src} alt="Decoded Base64 image" />
          <div className="result-grid">
            <Stat value={`${preview.width}×${preview.height}`} label="Dimensions (px)" />
            <Stat value={preview.mime} label="Format" />
          </div>
          <div className="btn-row">
            <button type="button" className="btn" onClick={() => {
              const [head, body] = preview.src.split(",");
              const bin = atob(body);
              const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
              downloadBlob(new Blob([bytes], { type: preview.mime }), `image.${ext}`);
            }}>⬇ Download image</button>
          </div>
        </>
      )}
    </div>
  );
}

function ImageCropper() {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const [result, setResult] = useState(null);
  const onFile = async (file) => {
    setError(""); setResult(null);
    const loaded = await readImageFile(file, setError);
    if (loaded) {
      setInfo(loaded);
      setCrop({ x: 0, y: 0, w: loaded.img.naturalWidth, h: loaded.img.naturalHeight });
    }
  };
  const setField = (k) => (e) => setCrop({ ...crop, [k]: Number(e.target.value) || 0 });
  const applyAspect = (ratio) => {
    if (!info) return;
    const W = info.img.naturalWidth, H = info.img.naturalHeight;
    let w = W, h = Math.round(W / ratio);
    if (h > H) { h = H; w = Math.round(H * ratio); }
    setCrop({ x: Math.round((W - w) / 2), y: Math.round((H - h) / 2), w, h });
  };
  const doCrop = (format) => {
    if (!info) return;
    const W = info.img.naturalWidth, H = info.img.naturalHeight;
    const x = clamp(Math.round(crop.x), 0, W - 1), y = clamp(Math.round(crop.y), 0, H - 1);
    const w = clamp(Math.round(crop.w), 1, W - x), h = clamp(Math.round(crop.h), 1, H - y);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (format === "image/jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(info.img, x, y, w, h, 0, 0, w, h);
    setResult({ src: canvas.toDataURL(format, 0.92), w, h, format });
  };
  return (
    <div className="widget">
      <ImageDrop id="crop-file" label="Choose an image to crop" onFile={onFile} />
      {error && <div className="error-box" role="alert">{error}</div>}
      {info && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="preview-img" src={info.dataUrl} alt="Original image to crop" />
          <p className="hint" style={{ textAlign: "center", margin: 0 }}>Original: {info.img.naturalWidth} × {info.img.naturalHeight} px. Coordinates start at the top-left corner.</p>
          <div>
            <span className="field-label">Aspect ratio presets (centred crop)</span>
            <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }}>
              {[["1:1 Square", 1], ["4:3", 4 / 3], ["16:9 Wide", 16 / 9], ["9:16 Story", 9 / 16], ["3:2 Photo", 3 / 2]].map(([label, ratio]) => (
                <button key={label} type="button" className="chip" onClick={() => applyAspect(ratio)}>{label}</button>
              ))}
              <button type="button" className="chip" onClick={() => setCrop({ x: 0, y: 0, w: info.img.naturalWidth, h: info.img.naturalHeight })}>Full image</button>
            </div>
          </div>
          <div className="row">
            {[["x", "Crop X (px)"], ["y", "Crop Y (px)"], ["w", "Width (px)"], ["h", "Height (px)"]].map(([k, label]) => (
              <div className="grow" key={k} style={{ flex: "1 1 110px" }}>
                <label className="field-label" htmlFor={`crop-${k}`}>{label}</label>
                <input type="number" id={`crop-${k}`} min="0" value={crop[k]} onChange={setField(k)} />
              </div>
            ))}
          </div>
          <div className="btn-row">
            <button type="button" className="btn" onClick={() => doCrop("image/png")}>✂️ Crop as PNG</button>
            <button type="button" className="btn secondary" onClick={() => doCrop("image/jpeg")}>Crop as JPG</button>
          </div>
        </>
      )}
      {result && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="preview-img" src={result.src} alt="Cropped result" />
          <div className="result-grid"><Stat value={`${result.w}×${result.h}`} label="Cropped size (px)" /></div>
          <div className="btn-row">
            <button type="button" className="btn" onClick={() => {
              const a = document.createElement("a");
              a.href = result.src; a.download = `cropped.${result.format === "image/png" ? "png" : "jpg"}`;
              document.body.appendChild(a); a.click(); a.remove();
            }}>⬇ Download cropped image</button>
          </div>
        </>
      )}
    </div>
  );
}

function RotateFlipImage() {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const [angle, setAngle] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [result, setResult] = useState(null);
  const onFile = async (file) => {
    setError(""); setResult(null); setAngle(0); setFlipH(false); setFlipV(false);
    const loaded = await readImageFile(file, setError);
    if (loaded) setInfo(loaded);
  };
  const render = () => {
    if (!info) return;
    const img = info.img, rad = (angle * Math.PI) / 180;
    const cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
    const w = Math.round(img.naturalWidth * cos + img.naturalHeight * sin);
    const h = Math.round(img.naturalWidth * sin + img.naturalHeight * cos);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, w); canvas.height = Math.max(1, h);
    const ctx = canvas.getContext("2d");
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rad);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    setResult({ src: canvas.toDataURL("image/png"), w: canvas.width, h: canvas.height });
  };
  const transform = `rotate(${angle}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`;
  return (
    <div className="widget">
      <ImageDrop id="rot-file" label="Choose an image to rotate or flip" onFile={onFile} />
      {error && <div className="error-box" role="alert">{error}</div>}
      {info && (
        <>
          <div style={{ overflow: "hidden", textAlign: "center", padding: 12 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="preview-img" src={info.dataUrl} alt="Image being rotated or flipped" style={{ transform, transition: "transform 0.25s ease" }} />
          </div>
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <button type="button" className="btn secondary small" onClick={() => setAngle((angle - 90 + 360) % 360)}>⟲ Rotate left 90°</button>
            <button type="button" className="btn secondary small" onClick={() => setAngle((angle + 90) % 360)}>⟳ Rotate right 90°</button>
            <button type="button" className={`btn small${flipH ? "" : " secondary"}`} aria-pressed={flipH} onClick={() => setFlipH(!flipH)}>⇋ Flip horizontal</button>
            <button type="button" className={`btn small${flipV ? "" : " secondary"}`} aria-pressed={flipV} onClick={() => setFlipV(!flipV)}>⇅ Flip vertical</button>
            <button type="button" className="btn secondary small" onClick={() => { setAngle(0); setFlipH(false); setFlipV(false); setResult(null); }}>Reset</button>
          </div>
          <div>
            <label className="field-label" htmlFor="rot-angle">Custom angle: {angle}°</label>
            <input type="range" id="rot-angle" min="0" max="360" step="1" value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
          </div>
          <div className="btn-row"><button type="button" className="btn" onClick={render}>✓ Apply &amp; prepare download</button></div>
        </>
      )}
      {result && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="preview-img" src={result.src} alt="Rotated and flipped result" />
          <div className="result-grid"><Stat value={`${result.w}×${result.h}`} label="Output size (px)" /></div>
          <div className="btn-row">
            <button type="button" className="btn" onClick={() => {
              const a = document.createElement("a");
              a.href = result.src; a.download = "rotated-image.png";
              document.body.appendChild(a); a.click(); a.remove();
            }}>⬇ Download PNG</button>
          </div>
          <p className="hint">Custom angles expand the canvas so nothing is cut off; corners are transparent in the PNG.</p>
        </>
      )}
    </div>
  );
}

/* ───────────────────── colour & CSS generators ───────────────────── */

function hexToHsl(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0; const l = (max + min) / 2, d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  return { h: (h + 360) % 360, s: s * 100, l: l * 100 };
}
function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return `#${[r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}
function Swatch({ hex, label }) {
  const [copied, setCopied] = useState(false);
  const { l } = hexToHsl(hex);
  return (
    <button type="button" aria-label={`Copy ${label || ""} colour ${hex}`}
      onClick={async () => { try { await navigator.clipboard.writeText(hex); } catch {} setCopied(true); setTimeout(() => setCopied(false), 1400); }}
      style={{ background: hex, color: l > 62 ? "#17172b" : "#ffffff", border: "1px solid var(--border)", borderRadius: 12, padding: "22px 8px 12px", cursor: "pointer", fontFamily: "inherit", fontWeight: 700, fontSize: "0.88rem", minWidth: 104, flex: "1 1 104px" }}>
      {copied ? "✓ Copied" : hex}{label ? <span style={{ display: "block", fontWeight: 500, fontSize: "0.76rem", opacity: 0.85 }}>{label}</span> : null}
    </button>
  );
}
function ColorPaletteGenerator() {
  const [base, setBase] = useState("#4F46E5");
  const { h, s, l } = hexToHsl(base);
  const groups = [
    ["Complementary", [base, hslToHex(h + 180, s, l)]],
    ["Analogous", [-60, -30, 0, 30, 60].map((d) => hslToHex(h + d, s, l))],
    ["Triadic", [0, 120, 240].map((d) => hslToHex(h + d, s, l))],
    ["Split-complementary", [0, 150, 210].map((d) => hslToHex(h + d, s, l))],
    ["Monochromatic", [18, 34, 50, 66, 84].map((ll) => hslToHex(h, s, ll))],
  ];
  return (
    <div className="widget">
      <div className="row">
        <div>
          <label className="field-label" htmlFor="pal-base">Base colour</label>
          <input type="color" id="pal-base" value={base} onChange={(e) => setBase(e.target.value.toUpperCase())} />
        </div>
        <div className="grow" style={{ flex: "0 1 170px" }}>
          <label className="field-label" htmlFor="pal-hex">HEX</label>
          <input type="text" id="pal-hex" value={base} spellCheck={false}
            onChange={(e) => { const v = e.target.value.trim(); if (/^#[0-9a-fA-F]{6}$/.test(v)) setBase(v.toUpperCase()); else setBase(v); }} />
        </div>
        <button type="button" className="btn secondary small" onClick={() => setBase(hslToHex(Math.random() * 360, 55 + Math.random() * 35, 40 + Math.random() * 25))}>🎲 Random base</button>
      </div>
      {/^#[0-9a-fA-F]{6}$/.test(base) ? groups.map(([name, colors]) => (
        <div key={name}>
          <span className="field-label">{name}</span>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {colors.map((c, i) => <Swatch key={`${c}-${i}`} hex={c} />)}
          </div>
          <div className="btn-row" style={{ marginTop: 8 }}><CopyButton text={colors.join(", ")} label={`Copy ${name.toLowerCase()} palette`} /></div>
        </div>
      )) : <div className="error-box" role="alert">Enter a valid 6-digit HEX colour like #4F46E5.</div>}
      <p className="hint">Click any swatch to copy its HEX code.</p>
    </div>
  );
}

function GradientGenerator() {
  const [colors, setColors] = useState(["#4F46E5", "#EC4899"]);
  const [angle, setAngle] = useState(135);
  const [type, setType] = useState("linear");
  const gradient = type === "linear"
    ? `linear-gradient(${angle}deg, ${colors.join(", ")})`
    : `radial-gradient(circle, ${colors.join(", ")})`;
  const css = `background: ${gradient};`;
  return (
    <div className="widget">
      <div style={{ height: 190, borderRadius: 14, background: gradient, border: "1px solid var(--border)" }} role="img" aria-label={`Gradient preview: ${colors.join(" to ")}`} />
      <div className="row">
        {colors.map((c, i) => (
          <div key={i}>
            <label className="field-label" htmlFor={`grad-${i}`}>Colour {i + 1}</label>
            <input type="color" id={`grad-${i}`} value={c} onChange={(e) => setColors(colors.map((x, j) => (j === i ? e.target.value.toUpperCase() : x)))} />
            <div className="hint" style={{ textAlign: "center" }}>{c}</div>
          </div>
        ))}
        <div className="btn-row" style={{ paddingBottom: 18 }}>
          <button type="button" className="btn secondary small" disabled={colors.length >= 5} onClick={() => setColors([...colors, hslToHex(Math.random() * 360, 75, 55)])}>+ Add colour</button>
          <button type="button" className="btn secondary small" disabled={colors.length <= 2} onClick={() => setColors(colors.slice(0, -1))}>− Remove</button>
          <button type="button" className="btn secondary small" onClick={() => setColors(colors.map(() => hslToHex(Math.random() * 360, 65 + Math.random() * 30, 45 + Math.random() * 20)))}>🎲 Randomize</button>
        </div>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="grad-type">Gradient type</label>
          <select id="grad-type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="linear">Linear</option>
            <option value="radial">Radial</option>
          </select>
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="grad-angle">Angle: {angle}°{type === "radial" ? " (linear only)" : ""}</label>
          <input type="range" id="grad-angle" min="0" max="360" value={angle} disabled={type === "radial"} onChange={(e) => setAngle(Number(e.target.value))} />
        </div>
      </div>
      <div className="output-box mono">{css}</div>
      <div className="btn-row"><CopyButton text={css} label="Copy CSS" /></div>
    </div>
  );
}

function SliderField({ id, label, value, min, max, unit = "px", onChange }) {
  return (
    <div className="grow" style={{ flex: "1 1 180px" }}>
      <label className="field-label" htmlFor={id}>{label}: {value}{unit}</label>
      <input type="range" id={id} min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
function BoxShadowGenerator() {
  const [x, setX] = useState(0); const [y, setY] = useState(12);
  const [blur, setBlur] = useState(28); const [spread, setSpread] = useState(0);
  const [opacity, setOpacity] = useState(25); const [color, setColor] = useState("#4F46E5");
  const [inset, setInset] = useState(false);
  const n = parseInt(color.replace("#", ""), 16);
  const rgba = `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${(opacity / 100).toFixed(2)})`;
  const shadow = `${inset ? "inset " : ""}${x}px ${y}px ${blur}px ${spread}px ${rgba}`;
  const css = `box-shadow: ${shadow};`;
  return (
    <div className="widget">
      <div style={{ background: "var(--surface-2)", borderRadius: 14, padding: "46px 20px", display: "grid", placeItems: "center" }}>
        <div style={{ width: 190, height: 130, background: "#fff", borderRadius: 16, boxShadow: shadow, display: "grid", placeItems: "center", fontWeight: 700, color: "var(--muted)" }}>Preview</div>
      </div>
      <div className="row">
        <SliderField id="shadow-x" label="Horizontal offset (X)" value={x} min={-60} max={60} onChange={setX} />
        <SliderField id="shadow-y" label="Vertical offset (Y)" value={y} min={-60} max={60} onChange={setY} />
      </div>
      <div className="row">
        <SliderField id="shadow-blur" label="Blur radius" value={blur} min={0} max={100} onChange={setBlur} />
        <SliderField id="shadow-spread" label="Spread radius" value={spread} min={-30} max={60} onChange={setSpread} />
      </div>
      <div className="row">
        <SliderField id="shadow-opacity" label="Opacity" value={opacity} min={0} max={100} unit="%" onChange={setOpacity} />
        <div>
          <label className="field-label" htmlFor="shadow-color">Shadow colour</label>
          <input type="color" id="shadow-color" value={color} onChange={(e) => setColor(e.target.value.toUpperCase())} />
        </div>
        <div className="check-row" style={{ paddingBottom: 10 }}>
          <label><input type="checkbox" checked={inset} onChange={(e) => setInset(e.target.checked)} /> Inset (inner shadow)</label>
        </div>
      </div>
      <div className="output-box mono">{css}</div>
      <div className="btn-row"><CopyButton text={css} label="Copy CSS" /></div>
    </div>
  );
}

function BorderRadiusGenerator() {
  const [corners, setCorners] = useState([24, 24, 24, 24]);
  const [linked, setLinked] = useState(true);
  const names = ["Top-left", "Top-right", "Bottom-right", "Bottom-left"];
  const setCorner = (i, v) => setCorners(linked ? [v, v, v, v] : corners.map((c, j) => (j === i ? v : c)));
  const value = corners.every((c) => c === corners[0]) ? `${corners[0]}px` : corners.map((c) => `${c}px`).join(" ");
  const css = `border-radius: ${value};`;
  return (
    <div className="widget">
      <div style={{ background: "var(--surface-2)", borderRadius: 14, padding: "40px 20px", display: "grid", placeItems: "center" }}>
        <div style={{ width: 230, height: 160, background: "linear-gradient(135deg, var(--accent), var(--accent-2))", borderRadius: value, display: "grid", placeItems: "center", color: "#fff", fontWeight: 800 }}>Preview</div>
      </div>
      <div className="check-row">
        <label><input type="checkbox" checked={linked} onChange={(e) => { setLinked(e.target.checked); if (e.target.checked) setCorners([corners[0], corners[0], corners[0], corners[0]]); }} /> Link all corners</label>
      </div>
      <div className="row">
        {names.map((name, i) => (
          <SliderField key={name} id={`radius-${i}`} label={name} value={corners[i]} min={0} max={120} onChange={(v) => setCorner(i, v)} />
        ))}
      </div>
      <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }}>
        {[["Sharp (0)", [0, 0, 0, 0]], ["Subtle (8)", [8, 8, 8, 8]], ["Rounded (24)", [24, 24, 24, 24]], ["Pill (999)", [999, 999, 999, 999]], ["Leaf", [0, 48, 0, 48]], ["Blob-ish", [70, 30, 60, 40]]].map(([label, vals]) => (
          <button key={label} type="button" className="chip" onClick={() => { setCorners(vals); setLinked(vals.every((v) => v === vals[0])); }}>{label}</button>
        ))}
      </div>
      <div className="output-box mono">{css}</div>
      <div className="btn-row"><CopyButton text={css} label="Copy CSS" /></div>
    </div>
  );
}

/* ───────────────────── idea generators ───────────────────── */

function IdeaList({ items, copyLabel = "Copy all" }) {
  if (!items.length) return null;
  return (
    <>
      <div style={{ display: "grid", gap: 8 }}>
        {items.map((item, i) => (
          <div key={`${item}-${i}`} className="output-box" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "10px 14px", minHeight: 0 }}>
            <span style={{ wordBreak: "break-word" }}>{item}</span>
            <CopyButton text={item} label="Copy" />
          </div>
        ))}
      </div>
      <div className="btn-row"><CopyButton text={items.join("\n")} label={copyLabel} /></div>
    </>
  );
}
const cleanWords = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);

function HashtagGenerator() {
  const [topic, setTopic] = useState("");
  const [tags, setTags] = useState([]);
  const generate = () => {
    const words = cleanWords(topic);
    if (!words.length) { setTags([]); return; }
    const joined = words.join("");
    const camel = words.map(titleCase).join("");
    const suffixes = ["", "Tips", "Daily", "Community", "Lovers", "Life", "Goals", "Inspiration", "Motivation", "Trends", "Guide", "Ideas", "World", "Hub", "Official"];
    const prefixes = ["", "Best", "Daily", "Love", "My", "Top"];
    const set = new Set([`#${camel}`]);
    suffixes.forEach((s) => set.add(`#${camel}${s}`));
    prefixes.forEach((p) => { if (p) set.add(`#${p}${camel}`); });
    words.forEach((w) => set.add(`#${titleCase(w)}`));
    ["#Viral", "#Trending", "#ExplorePage", "#InstaDaily", "#ContentCreator", "#SmallBusiness", "#SupportLocal"].forEach((t) => set.add(t));
    if (joined !== camel.toLowerCase()) set.add(`#${joined}`);
    setTags([...set].slice(0, 30));
  };
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="hash-topic">Topic or keywords</label>
        <input type="text" id="hash-topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. fitness coaching, homemade food, web design"
          onKeyDown={(e) => { if (e.key === "Enter") generate(); }} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={generate} disabled={!topic.trim()}># Generate hashtags</button>
        {tags.length > 0 && <CopyButton text={tags.join(" ")} label="Copy all as one block" />}
      </div>
      {tags.length > 0 && (
        <>
          <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }}>
            {tags.map((t) => <span key={t} className="chip" style={{ cursor: "default" }}>{t}</span>)}
          </div>
          <div className="output-box" style={{ wordBreak: "break-word" }}>{tags.join(" ")}</div>
          <p className="hint">Tip: 5–15 relevant hashtags usually beat 30 generic ones. Mix niche tags (your topic) with a couple of broad ones, and check each tag's existing posts before using it.</p>
        </>
      )}
    </div>
  );
}

const INDUSTRIES = ["Technology", "Food & Restaurant", "Fashion & Clothing", "Health & Fitness", "Education", "Real Estate", "Beauty & Salon", "Travel", "E-commerce", "Construction", "Finance", "Marketing Agency"];
const INDUSTRY_WORDS = {
  "Technology": ["Tech", "Soft", "Labs", "Systems", "Digital", "Cloud", "Byte"],
  "Food & Restaurant": ["Kitchen", "Bites", "Flavours", "Cafe", "Grill", "Taste"],
  "Fashion & Clothing": ["Styles", "Threads", "Wear", "Apparel", "Mode", "Vogue"],
  "Health & Fitness": ["Fit", "Wellness", "Active", "Health", "Gym", "Vital"],
  "Education": ["Academy", "Institute", "Learning", "Scholars", "Edu", "Campus"],
  "Real Estate": ["Properties", "Estates", "Homes", "Realty", "Spaces", "Build"],
  "Beauty & Salon": ["Beauty", "Glow", "Salon", "Studio", "Luxe", "Blush"],
  "Travel": ["Travels", "Tours", "Journeys", "Voyage", "Trips", "Explore"],
  "E-commerce": ["Store", "Mart", "Shop", "Bazaar", "Cart", "Goods"],
  "Construction": ["Builders", "Construction", "Structures", "Works", "Infra", "Concrete"],
  "Finance": ["Capital", "Finance", "Wealth", "Partners", "Advisors", "Funds"],
  "Marketing Agency": ["Media", "Marketing", "Creative", "Brand", "Growth", "Ads"],
};
function BusinessNameGenerator() {
  const [keyword, setKeyword] = useState("");
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [names, setNames] = useState([]);
  const generate = () => {
    const words = cleanWords(keyword);
    const base = words.length ? words.map(titleCase).join("") : pick(["Nova", "Apex", "Vertex", "Prime", "Bright", "Swift"]);
    const suffixes = INDUSTRY_WORDS[industry] || ["Group"];
    const prefixes = ["", "The ", "Go", "Get", "My", "Pro", "Ultra", "Meta", "Hyper", "True"];
    const endings = ["", " Hub", " Studio", " Co.", " Group", " Solutions", "ify", "ly", "ora", "ix"];
    const set = new Set();
    let guard = 0;
    while (set.size < 18 && guard++ < 200) {
      const style = Math.floor(Math.random() * 4);
      if (style === 0) set.add(`${base}${pick(suffixes)}`);
      else if (style === 1) set.add(`${pick(prefixes)}${base}${pick(endings)}`.trim());
      else if (style === 2) set.add(`${base} ${pick(suffixes)}`);
      else set.add(`${pick(["Nova", "Apex", "Vertex", "Prime", "Bright", "Swift", "Crystal", "Golden"])}${base}`);
    }
    setNames([...set]);
  };
  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="biz-keyword">Keyword or your name (optional)</label>
          <input type="text" id="biz-keyword" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="e.g. Hamza, fresh, cloud…" onKeyDown={(e) => { if (e.key === "Enter") generate(); }} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="biz-industry">Industry</label>
          <select id="biz-industry" value={industry} onChange={(e) => setIndustry(e.target.value)}>
            {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
          </select>
        </div>
      </div>
      <div className="btn-row"><button type="button" className="btn" onClick={generate}>{names.length ? "↻ Generate more names" : "💡 Generate business names"}</button></div>
      <IdeaList items={names} copyLabel="Copy all names" />
      {names.length > 0 && <p className="hint">Before committing, check the name is free as a domain, on social media, and in your local business/trademark register.</p>}
    </div>
  );
}

function UsernameGenerator() {
  const [keyword, setKeyword] = useState("");
  const [style, setStyle] = useState("cool");
  const [names, setNames] = useState([]);
  const generate = () => {
    const words = cleanWords(keyword);
    const base = words.length ? words.join("") : pick(["shadow", "pixel", "nova", "echo", "drift", "orbit"]);
    const cap = titleCase(base);
    const pools = {
      cool: [`xX${cap}Xx`, `${base}_official`, `its${base}`, `${base}.exe`, `the${base}`, `${base}vibes`, `not${base}`, `${base}zone`, `mr${cap}`, `${base}ify`],
      professional: [`${base}.official`, `${base}hq`, `team${base}`, `${base}studio`, `${base}works`, `hello${base}`, `${base}digital`, `get${base}`],
      cute: [`${base}ie`, `little${base}`, `${base}bun`, `miss${cap}`, `${base}pie`, `sweet${base}`, `${base}bear`, `its${base}xo`],
      gaming: [`${cap}Plays`, `${base}_gg`, `NoScope${cap}`, `${cap}OP`, `Dark${cap}`, `${base}ttv`, `${cap}Frags`, `x${cap}x`],
    };
    const set = new Set(pools[style] || pools.cool);
    while (set.size < 16) set.add(`${base}${Math.floor(Math.random() * 900 + 10)}`);
    while (set.size < 20) set.add(`${pick(["real", "just", "iam", "hey", "yo"])}.${base}${Math.floor(Math.random() * 99)}`);
    setNames(shuffle([...set]).slice(0, 20));
  };
  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="user-keyword">Your name or keyword</label>
          <input type="text" id="user-keyword" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="e.g. hamza, photographer, coder" onKeyDown={(e) => { if (e.key === "Enter") generate(); }} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="user-style">Style</label>
          <select id="user-style" value={style} onChange={(e) => setStyle(e.target.value)}>
            <option value="cool">Cool / casual</option>
            <option value="professional">Professional</option>
            <option value="cute">Cute</option>
            <option value="gaming">Gaming</option>
          </select>
        </div>
      </div>
      <div className="btn-row"><button type="button" className="btn" onClick={generate}>{names.length ? "↻ Generate more" : "@ Generate usernames"}</button></div>
      <IdeaList items={names} copyLabel="Copy all usernames" />
      {names.length > 0 && <p className="hint">Availability isn't checked — try your favourites on the platform. Avoid using your birth year or other personal details.</p>}
    </div>
  );
}

function RandomNamePicker() {
  const [input, setInput] = useState("");
  const [winner, setWinner] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [removeWinner, setRemoveWinner] = useState(false);
  const [history, setHistory] = useState([]);
  const names = input.split("\n").map((s) => s.trim()).filter(Boolean);
  const pickWinner = () => {
    if (!names.length || spinning) return;
    setSpinning(true); setWinner("");
    let ticks = 0;
    const final = names[Math.floor(Math.random() * names.length)];
    const timer = setInterval(() => {
      setWinner(names[Math.floor(Math.random() * names.length)]);
      ticks++;
      if (ticks >= 16) {
        clearInterval(timer);
        setWinner(final); setSpinning(false);
        setHistory((h) => [final, ...h].slice(0, 20));
        if (removeWinner) setInput(names.filter((n) => n !== final).join("\n"));
      }
    }, 80);
  };
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="picker-names">Names (one per line)</label>
        <textarea id="picker-names" value={input} onChange={(e) => setInput(e.target.value)} placeholder={"Ali\nSara\nAhmed\nFatima"} style={{ minHeight: 170 }} />
        <div className="char-count">{names.length} name{names.length === 1 ? "" : "s"} entered</div>
      </div>
      <div className="check-row">
        <label><input type="checkbox" checked={removeWinner} onChange={(e) => setRemoveWinner(e.target.checked)} /> Remove winner after picking (no repeats)</label>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={pickWinner} disabled={!names.length || spinning}>{spinning ? "🎡 Picking…" : "🎡 Pick a winner"}</button>
        <button type="button" className="btn secondary small" onClick={() => { setInput(""); setWinner(""); setHistory([]); }}>Clear all</button>
      </div>
      {winner && (
        <div className="output-box" style={{ textAlign: "center", fontSize: "2rem", fontWeight: 850, padding: 28 }} aria-live="polite">
          {spinning ? winner : `🏆 ${winner}`}
        </div>
      )}
      {history.length > 1 && <p className="hint">Previous winners: {history.slice(1).join(", ")}</p>}
    </div>
  );
}

function DiceRoller() {
  const [count, setCount] = useState(2);
  const [sides, setSides] = useState(6);
  const [rolls, setRolls] = useState([]);
  const [history, setHistory] = useState([]);
  const [rolling, setRolling] = useState(false);
  const roll = () => {
    if (rolling) return;
    const n = clamp(Math.round(Number(count) || 1), 1, 20);
    setRolling(true);
    let ticks = 0;
    const timer = setInterval(() => {
      setRolls(Array.from({ length: n }, () => Math.floor(Math.random() * sides) + 1));
      if (++ticks >= 8) {
        clearInterval(timer); setRolling(false);
        const final = Array.from({ length: n }, () => Math.floor(Math.random() * sides) + 1);
        setRolls(final);
        setHistory((h) => [{ dice: `${n}d${sides}`, rolls: final, total: final.reduce((a, b) => a + b, 0) }, ...h].slice(0, 10));
      }
    }, 70);
  };
  const total = rolls.reduce((a, b) => a + b, 0);
  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="dice-count">Number of dice (1–20)</label>
          <input type="number" id="dice-count" min="1" max="20" value={count} onChange={(e) => setCount(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="dice-sides">Die type</label>
          <select id="dice-sides" value={sides} onChange={(e) => setSides(Number(e.target.value))}>
            {[4, 6, 8, 10, 12, 20, 100].map((s) => <option key={s} value={s}>d{s}{s === 6 ? " (standard)" : ""}</option>)}
          </select>
        </div>
      </div>
      <div className="btn-row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn" onClick={roll} disabled={rolling}>{rolling ? "🎲 Rolling…" : `🎲 Roll ${clamp(Math.round(Number(count) || 1), 1, 20)}d${sides}`}</button>
      </div>
      {rolls.length > 0 && (
        <>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }} aria-live="polite">
            {rolls.map((r, i) => (
              <div key={i} style={{ width: 72, height: 72, display: "grid", placeItems: "center", background: "#fff", border: "2px solid var(--border)", borderRadius: 16, fontSize: "1.7rem", fontWeight: 850, color: r === sides ? "var(--success)" : r === 1 ? "var(--error)" : "var(--text)", boxShadow: "var(--shadow)" }}>{r}</div>
            ))}
          </div>
          <div className="result-grid">
            <Stat value={total} label="Total" />
            <Stat value={Math.max(...rolls)} label="Highest" />
            <Stat value={Math.min(...rolls)} label="Lowest" />
            <Stat value={(total / rolls.length).toFixed(1)} label="Average" />
          </div>
        </>
      )}
      {history.length > 0 && (
        <div>
          <span className="field-label">Recent rolls</span>
          <div className="output-box mono" style={{ fontSize: "0.9rem" }}>
            {history.map((h, i) => `${h.dice}: [${h.rolls.join(", ")}] = ${h.total}`).join("\n")}
          </div>
        </div>
      )}
    </div>
  );
}

function CoinFlipper() {
  const [result, setResult] = useState("");
  const [flipping, setFlipping] = useState(false);
  const [stats, setStats] = useState({ heads: 0, tails: 0 });
  const flip = () => {
    if (flipping) return;
    setFlipping(true);
    let ticks = 0;
    const timer = setInterval(() => {
      setResult(Math.random() < 0.5 ? "Heads" : "Tails");
      if (++ticks >= 10) {
        clearInterval(timer);
        const final = Math.random() < 0.5 ? "Heads" : "Tails";
        setResult(final); setFlipping(false);
        setStats((s) => ({ ...s, [final.toLowerCase()]: s[final.toLowerCase()] + 1 }));
      }
    }, 80);
  };
  const total = stats.heads + stats.tails;
  return (
    <div className="widget">
      <div style={{ textAlign: "center", padding: "10px 0" }}>
        <div aria-live="polite" style={{ width: 150, height: 150, margin: "0 auto", borderRadius: "50%", display: "grid", placeItems: "center", fontSize: result ? "1.5rem" : "3rem", fontWeight: 850, color: "#92400e", background: "radial-gradient(circle at 35% 30%, #fef3c7, #f59e0b 70%)", border: "4px solid #d97706", boxShadow: "var(--shadow)", transform: flipping ? "rotateY(180deg)" : "none", transition: "transform 0.15s ease" }}>
          {result || "🪙"}
        </div>
        {result && !flipping && <p style={{ fontSize: "1.2rem", fontWeight: 800, margin: "14px 0 0" }}>It's {result}!</p>}
      </div>
      <div className="btn-row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn" onClick={flip} disabled={flipping}>{flipping ? "Flipping…" : "🪙 Flip the coin"}</button>
        {total > 0 && <button type="button" className="btn secondary small" onClick={() => { setStats({ heads: 0, tails: 0 }); setResult(""); }}>Reset stats</button>}
      </div>
      {total > 0 && (
        <div className="result-grid">
          <Stat value={`${stats.heads} (${Math.round((stats.heads / total) * 100)}%)`} label="Heads" />
          <Stat value={`${stats.tails} (${Math.round((stats.tails / total) * 100)}%)`} label="Tails" />
          <Stat value={total} label="Total flips" />
        </div>
      )}
    </div>
  );
}

function RandomColorGenerator() {
  const randomPalette = () => Array.from({ length: 5 }, () => hslToHex(Math.random() * 360, 45 + Math.random() * 50, 35 + Math.random() * 40));
  const [colors, setColors] = useState(() => ["#4F46E5", "#EC4899", "#F59E0B", "#10B981", "#0EA5E9"]);
  return (
    <div className="widget">
      <div tabIndex={0} role="button" aria-label="Random colour palette. Press spacebar to regenerate."
        onKeyDown={(e) => { if (e.code === "Space") { e.preventDefault(); setColors(randomPalette()); } }}
        style={{ outline: "none" }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {colors.map((c, i) => <Swatch key={`${c}-${i}`} hex={c} />)}
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => setColors(randomPalette())}>🎨 Generate new palette</button>
        <CopyButton text={colors.join(", ")} label="Copy all HEX codes" />
      </div>
      <p className="hint">Click a swatch to copy its HEX code. Click the palette then press the spacebar to regenerate.</p>
    </div>
  );
}

function BarcodeGenerator() {
  const [text, setText] = useState("HAMZIX-2026");
  const [format, setFormat] = useState("CODE128");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const svgRef = useRef(null);
  const hints = {
    CODE128: "Any text or numbers.",
    EAN13: "Exactly 12 digits (check digit added) or 13 digits.",
    CODE39: "Uppercase letters, digits and - . $ / + % space.",
    UPC: "Exactly 11 digits (check digit added) or 12 digits.",
  };
  const generate = async () => {
    setError(""); setReady(false);
    if (!text.trim()) { setError("Enter the text or number to encode."); return; }
    try {
      const mod = await import("jsbarcode");
      const JsBarcode = mod.default || mod;
      JsBarcode(svgRef.current, text.trim(), { format, displayValue: true, width: 2, height: 90, margin: 12, fontSize: 16 });
      setReady(true);
    } catch (e) {
      setError(`"${text.trim()}" is not valid for ${format}. ${hints[format]}`);
    }
  };
  const downloadPng = () => {
    const svg = svgRef.current;
    if (!svg || !ready) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width * 3; canvas.height = img.height * 3;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => { if (blob) downloadBlob(blob, `barcode-${format.toLowerCase()}.png`); }, "image/png");
    };
    img.onerror = () => setError("Could not render the barcode as PNG. Try generating it again.");
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  };
  return (
    <div className="widget">
      <div className="row">
        <div className="grow" style={{ flex: "2 1 240px" }}>
          <label className="field-label" htmlFor="barcode-text">Text / number to encode</label>
          <input type="text" id="barcode-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. 590123412345" spellCheck={false}
            onKeyDown={(e) => { if (e.key === "Enter") generate(); }} />
          <p className="hint">{hints[format]}</p>
        </div>
        <div className="grow" style={{ flex: "1 1 160px" }}>
          <label className="field-label" htmlFor="barcode-format">Barcode format</label>
          <select id="barcode-format" value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="CODE128">CODE128 (general)</option>
            <option value="EAN13">EAN-13 (retail, EU)</option>
            <option value="CODE39">CODE39</option>
            <option value="UPC">UPC-A (retail, US)</option>
          </select>
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={generate}>▦ Generate barcode</button>
        <button type="button" className="btn secondary" onClick={downloadPng} disabled={!ready}>⬇ Download PNG</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div style={{ textAlign: "center", background: "#fff", border: "1px solid var(--border)", borderRadius: 12, padding: 16, minHeight: 90, display: "grid", placeItems: "center" }}>
        <svg ref={svgRef} role="img" aria-label={ready ? `Barcode encoding ${text}` : "Barcode preview area"} style={{ maxWidth: "100%" }} />
        {!ready && !error && <span className="hint">Your barcode will appear here.</span>}
      </div>
      <p className="hint">EAN-13 and UPC codes for real retail products must be registered (GS1) — a generated barcode alone doesn't make a product scannable at checkouts.</p>
    </div>
  );
}

function HeadlineGenerator() {
  const [topic, setTopic] = useState("");
  const [type, setType] = useState("blog");
  const [items, setItems] = useState([]);
  const generate = () => {
    const t = topic.trim() || "Your Topic";
    const T = titleCase(t);
    const n = () => pick([5, 7, 9, 10, 12, 15, 21]);
    const templates = {
      blog: [
        `${n()} Proven Ways to Master ${T} (Even as a Beginner)`,
        `The Ultimate Guide to ${T}: Everything You Need to Know`,
        `How to Get Started With ${T} in ${pick([7, 14, 30])} Days`,
        `${T} Explained: A Simple Guide for Beginners`,
        `${n()} ${T} Mistakes Almost Everyone Makes (And How to Fix Them)`,
        `Why ${T} Matters More Than Ever in ${new Date().getFullYear()}`,
        `The Beginner's Roadmap to ${T} Success`,
        `${n()} ${T} Tips the Experts Don't Tell You`,
        `From Zero to Hero: Your ${T} Journey Starts Here`,
        `What Nobody Tells You About ${T}`,
      ],
      youtube: [
        `I Tried ${T} for 30 Days — Here's What Happened`,
        `${T} in 10 Minutes (Full Beginner Tutorial)`,
        `STOP Doing ${T} Wrong! Do This Instead`,
        `${n()} ${T} Secrets Nobody Shares`,
        `Why Everyone Is Talking About ${T}`,
        `${T} vs The Old Way — The Results Shocked Me`,
        `The Truth About ${T} (Honest Review)`,
        `How I Mastered ${T} With Zero Experience`,
      ],
      business: [
        `Transform Your Business With ${T}`,
        `${T} Solutions Built for Growing Companies`,
        `Why Smart Businesses Choose ${T}`,
        `Grow Faster With Professional ${T} Services`,
        `${T} That Delivers Real, Measurable Results`,
        `Your Trusted Partner for ${T}`,
        `Save Time and Money With Smarter ${T}`,
        `The ${T} Advantage Your Competitors Don't Have`,
      ],
      social: [
        `POV: You Finally Understand ${T} ✨`,
        `Nobody talks about this side of ${T}…`,
        `${n()} ${T} hacks you wish you knew sooner 🔥`,
        `Day 1 of learning ${T} — follow the journey!`,
        `This ${T} trick changed everything for me`,
        `Tag someone who needs to see this ${T} tip 👇`,
        `Save this ${T} cheat sheet for later 📌`,
      ],
    };
    setItems(shuffle(templates[type] || templates.blog));
  };
  return (
    <div className="widget">
      <div className="row">
        <div className="grow" style={{ flex: "2 1 240px" }}>
          <label className="field-label" htmlFor="headline-topic">Topic / keyword</label>
          <input type="text" id="headline-topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. weight loss, freelancing, SEO" onKeyDown={(e) => { if (e.key === "Enter") generate(); }} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="headline-type">Headline type</label>
          <select id="headline-type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="blog">Blog / article</option>
            <option value="youtube">YouTube video</option>
            <option value="business">Business / landing page</option>
            <option value="social">Social media</option>
          </select>
        </div>
      </div>
      <div className="btn-row"><button type="button" className="btn" onClick={generate}>{items.length ? "↻ Generate more headlines" : "✍️ Generate headlines"}</button></div>
      <IdeaList items={items} copyLabel="Copy all headlines" />
    </div>
  );
}

function SloganGenerator() {
  const [brand, setBrand] = useState("");
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [items, setItems] = useState([]);
  const generate = () => {
    const b = brand.trim() ? titleCase(brand.trim()) : "Your Brand";
    const field = industry.split(" ")[0].toLowerCase();
    const templates = [
      `${b} — Quality You Can Trust`,
      `${b}: Where Innovation Meets Excellence`,
      `Think ${field}, Think ${b}`,
      `${b} — Built for Your Success`,
      `Experience the ${b} Difference`,
      `${b}: Your Partner in Progress`,
      `Simply Better. Simply ${b}.`,
      `${b} — Crafted With Passion, Delivered With Pride`,
      `Grow With ${b}`,
      `${b}: Making ${field} Easy for Everyone`,
      `The Smart Choice Is ${b}`,
      `${b} — Because You Deserve the Best`,
      `Innovate. Create. ${b}.`,
      `${b}: Excellence in Every Detail`,
      `Your Vision, Our Mission — ${b}`,
      `${b} — Trusted by Thousands, Loved by All`,
    ];
    setItems(shuffle(templates).slice(0, 12));
  };
  return (
    <div className="widget">
      <div className="row">
        <div className="grow" style={{ flex: "2 1 240px" }}>
          <label className="field-label" htmlFor="slogan-brand">Brand / business name</label>
          <input type="text" id="slogan-brand" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. HamzixTech" onKeyDown={(e) => { if (e.key === "Enter") generate(); }} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="slogan-industry">Industry</label>
          <select id="slogan-industry" value={industry} onChange={(e) => setIndustry(e.target.value)}>
            {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
          </select>
        </div>
      </div>
      <div className="btn-row"><button type="button" className="btn" onClick={generate}>{items.length ? "↻ Generate more slogans" : "💬 Generate slogans"}</button></div>
      <IdeaList items={items} copyLabel="Copy all slogans" />
      {items.length > 0 && <p className="hint">A great slogan is short, memorable and true. Check your favourite isn't already a registered trademark.</p>}
    </div>
  );
}

/* ───────────────────── registry ───────────────────── */

export const widgetsB = {
  "html-encoder-decoder": HtmlEncoderDecoder,
  "css-minifier": CssMinifier,
  "javascript-minifier": JavascriptMinifier,
  "regex-tester": RegexTester,
  "jwt-decoder": JwtDecoder,
  "hash-generator": HashGenerator,
  "timestamp-converter": TimestampConverter,
  "json-to-csv-converter": JsonToCsvConverter,
  "csv-to-json-converter": CsvToJsonConverter,
  "markdown-to-html-converter": MarkdownToHtmlConverter,
  "subnet-calculator": SubnetCalculator,
  "ascii-converter": AsciiConverter,
  "cron-expression-generator": CronExpressionGenerator,
  "fake-data-generator": FakeDataGenerator,
  "meta-tag-generator": MetaTagGenerator,
  "keyword-density-checker": KeywordDensityChecker,
  "serp-snippet-preview": SerpSnippetPreview,
  "robots-txt-generator": RobotsTxtGenerator,
  "readability-checker": ReadabilityChecker,
  "image-to-base64": ImageToBase64,
  "base64-to-image": Base64ToImage,
  "image-cropper": ImageCropper,
  "rotate-flip-image": RotateFlipImage,
  "color-palette-generator": ColorPaletteGenerator,
  "gradient-generator": GradientGenerator,
  "box-shadow-generator": BoxShadowGenerator,
  "border-radius-generator": BorderRadiusGenerator,
  "hashtag-generator": HashtagGenerator,
  "business-name-generator": BusinessNameGenerator,
  "username-generator": UsernameGenerator,
  "random-name-picker": RandomNamePicker,
  "dice-roller": DiceRoller,
  "coin-flipper": CoinFlipper,
  "random-color-generator": RandomColorGenerator,
  "barcode-generator": BarcodeGenerator,
  "headline-generator": HeadlineGenerator,
  "slogan-generator": SloganGenerator,
};
