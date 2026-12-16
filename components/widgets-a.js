"use client";

// ─────────────────────────────────────────────────────────────
// HamzixTech Studio — widgets A (45 tools)
// Text tools, calculators, health/finance tools and converters.
// Everything runs 100% client-side; no network calls. Calculator
// history is kept only in the visitor's own localStorage.
// Built on three small engines: TextTransform, Calc, converters.
// ─────────────────────────────────────────────────────────────

import { useMemo, useState } from "react";
import { HistoryPanel, printSummary, toast, useLocalHistory } from "./tool-helpers";

/* ───────────────────────── shared helpers ───────────────────────── */

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};

// Number formatting that never prints NaN/Infinity and trims noise.
function fmt(n, digits = 2) {
  if (!Number.isFinite(n)) return "—";
  if (n !== 0 && (Math.abs(n) < 0.000001 || Math.abs(n) >= 1e15)) {
    return n.toExponential(6).replace(/\.?0+e/, "e");
  }
  return n.toLocaleString("en-US", { maximumFractionDigits: digits });
}
const money = (n) =>
  Number.isFinite(n)
    ? n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "—";
const pct = (n, digits = 2) => (Number.isFinite(n) ? `${fmt(n, digits)}%` : "—");
// High-precision trimmed value for converter inputs.
function trimNum(n) {
  if (!Number.isFinite(n)) return "";
  if (n !== 0 && (Math.abs(n) < 1e-9 || Math.abs(n) >= 1e15)) {
    return String(Number(n.toPrecision(10)));
  }
  return String(Number(n.toFixed(10)));
}

function CopyButton({ text, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text ?? "");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text ?? "";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch { /* clipboard unavailable */ }
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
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

/* ───────────────────────── text engine ─────────────────────────
   transform(text, opts) → string, or
   { output, error, success, note, stats: [{label, value}] }        */

function TextTransform({
  id, label = "Your text", placeholder, transform,
  initialOpts = {}, options = null, mono = false, hint = null,
  outputLabel = "Result",
}) {
  const [text, setText] = useState("");
  const [opts, setOpts] = useState(initialOpts);
  const setOpt = (key, value) => setOpts((o) => ({ ...o, [key]: value }));

  const result = useMemo(() => {
    if (!text) return { output: "" };
    try {
      const r = transform(text, opts);
      return typeof r === "string" ? { output: r } : r || { output: "" };
    } catch (e) {
      return { output: "", error: e.message || "Something went wrong with that input." };
    }
  }, [text, opts, transform]);

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor={`${id}-input`}>{label}</label>
        <textarea
          id={`${id}-input`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
        />
        <div className="char-count">{text.length.toLocaleString()} characters</div>
      </div>
      {options && options(opts, setOpt)}
      {result.error && <div className="error-box" role="alert">{result.error}</div>}
      {result.success && <div className="success-box" role="status">{result.success}</div>}
      {result.stats && result.stats.length > 0 && <ResultGrid rows={result.stats} />}
      <div>
        <label className="field-label">{outputLabel}</label>
        <div className={`output-box${mono ? " mono" : ""}`} aria-live="polite">
          {result.output || <span className="hint">Your result will appear here as you type…</span>}
        </div>
      </div>
      {result.note && <p className="hint">{result.note}</p>}
      <div className="btn-row">
        <CopyButton text={result.output} label="Copy result" />
        <button
          type="button" className="btn secondary small"
          onClick={() => setText("")} disabled={!text}
        >
          Clear
        </button>
        {result.output && (
          <span className="hint">{result.output.length.toLocaleString()} characters</span>
        )}
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

function OptSelect({ id, label, value, onChange, choices }) {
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

function OptCheck({ label, checked, onChange }) {
  return (
    <label>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/* ───────────────────────── calculator engine ─────────────────────────
   fields: [{ key, label, type: number|text|select, def, options,
              step, min, placeholder, optional }]
   compute(n, values) → { rows: [{label, value}], note, success }
                        | { error }
   n(key, fallback?) parses a float; fallback used when empty/invalid. */

function Calc({ id, fields, compute, note = null, hint = null }) {
  const defaults = () => Object.fromEntries(fields.map((f) => [f.key, f.def ?? ""]));
  const [values, setValues] = useState(defaults);
  const { history, add: addHistory, clear: clearHistory } = useLocalHistory(`ht-calc-history-${id}`);
  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));

  const missing = fields.some(
    (f) => !f.optional && String(values[f.key] ?? "").trim() === ""
  );

  const result = useMemo(() => {
    if (missing) return null;
    const n = (key, fallback) => {
      const v = num(values[key]);
      return Number.isFinite(v) ? v : fallback;
    };
    try {
      return compute(n, values) || { error: "Please check your inputs." };
    } catch (e) {
      return { error: e.message || "Please check your inputs." };
    }
  }, [values, missing, compute]);

  return (
    <div className="widget">
      <div className="row">
        {fields.map((f) => (
          <div className="grow" key={f.key}>
            <label className="field-label" htmlFor={`${id}-${f.key}`}>{f.label}</label>
            {f.type === "select" ? (
              <select
                id={`${id}-${f.key}`}
                value={values[f.key]}
                onChange={(e) => set(f.key, e.target.value)}
              >
                {f.options.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            ) : (
              <input
                id={`${id}-${f.key}`}
                type={f.type === "text" ? "text" : "number"}
                inputMode={f.type === "text" ? undefined : "decimal"}
                step={f.step ?? "any"}
                min={f.min}
                value={values[f.key]}
                placeholder={f.placeholder}
                onChange={(e) => set(f.key, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>
      {missing && (
        <p className="hint">{hint || "Fill in the fields above — results update instantly."}</p>
      )}
      {result?.error && <div className="error-box" role="alert">{result.error}</div>}
      {result?.success && <div className="success-box" role="status">{result.success}</div>}
      {result?.rows && <ResultGrid rows={result.rows} />}
      {(result?.note || note) && <p className="hint">{result?.note || note}</p>}
      {result?.rows && (
        <div className="btn-row">
          <CopyButton
            text={result.rows.map((r) => `${r.label}: ${r.value}`).join("\n")}
            label="Copy results"
          />
          <button type="button" className="btn secondary small" onClick={() => {
            const first = result.rows[0];
            addHistory({
              label: fields.map((f) => `${f.label}: ${values[f.key]}`).join(", ").slice(0, 120),
              value: first ? `${first.label}: ${first.value}` : "Result",
              inputs: { ...values },
            });
            toast("Saved to history (this device only)");
          }}>🕘 Save to history</button>
          <button type="button" className="btn secondary small" onClick={() =>
            printSummary({
              title: id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
              rows: [
                ...fields.map((f) => [f.label, String(values[f.key] ?? "")]),
                ...result.rows.map((r) => [r.label, String(r.value)]),
              ],
            })}>🖨 Print / PDF</button>
          <button type="button" className="btn secondary small" onClick={() => setValues(defaults())}>↺ Reset</button>
        </div>
      )}
      <HistoryPanel history={history} onClear={clearHistory}
        onRestore={(entry) => entry.inputs && setValues({ ...defaults(), ...entry.inputs })} />
    </div>
  );
}

const bad = (msg) => ({ error: msg });

/* ════════════════════════ TEXT TOOLS (13) ════════════════════════ */

function reverseGraphemes(s) {
  try {
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
      return [...seg.segment(s)].map((x) => x.segment).reverse().join("");
    }
  } catch { /* fall through */ }
  return [...s].reverse().join("");
}

function ReverseText() {
  return (
    <TextTransform
      id="reverse-text"
      placeholder="Type or paste text to reverse, e.g. Hello World"
      initialOpts={{ mode: "whole" }}
      options={(o, set) => (
        <div className="row">
          <OptSelect
            id="reverse-mode" label="Reverse mode" value={o.mode}
            onChange={(v) => set("mode", v)}
            choices={[
              ["whole", "Whole text (character by character)"],
              ["lines", "Each line separately"],
              ["words", "Word order (keep words intact)"],
              ["line-order", "Line order (last line first)"],
            ]}
          />
        </div>
      )}
      transform={(text, o) => {
        if (o.mode === "lines") return text.split("\n").map(reverseGraphemes).join("\n");
        if (o.mode === "words") return text.split("\n").map((l) => l.split(/\s+/).filter(Boolean).reverse().join(" ")).join("\n");
        if (o.mode === "line-order") return text.split("\n").reverse().join("\n");
        return reverseGraphemes(text);
      }}
    />
  );
}

function RemoveExtraSpaces() {
  return (
    <TextTransform
      id="remove-extra-spaces"
      placeholder={"Paste messy   text    with    extra     spaces…"}
      initialOpts={{ collapse: true, trimLines: true, dropBlank: false }}
      options={(o, set) => (
        <div className="check-row">
          <OptCheck label="Collapse multiple spaces/tabs" checked={o.collapse} onChange={(v) => set("collapse", v)} />
          <OptCheck label="Trim start/end of each line" checked={o.trimLines} onChange={(v) => set("trimLines", v)} />
          <OptCheck label="Remove blank lines" checked={o.dropBlank} onChange={(v) => set("dropBlank", v)} />
        </div>
      )}
      transform={(text, o) => {
        let lines = text.split("\n");
        if (o.collapse) lines = lines.map((l) => l.replace(/[ \t]+/g, " "));
        if (o.trimLines) lines = lines.map((l) => l.trim());
        if (o.dropBlank) lines = lines.filter((l) => l.trim() !== "");
        const output = lines.join("\n");
        const removed = text.length - output.length;
        return {
          output,
          note: removed > 0 ? `Removed ${removed.toLocaleString()} extra character${removed === 1 ? "" : "s"}.` : "No extra spaces found.",
        };
      }}
    />
  );
}

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function FindAndReplace() {
  return (
    <TextTransform
      id="find-and-replace"
      placeholder="Paste the text you want to search and replace in…"
      initialOpts={{ find: "", replace: "", caseSensitive: false, wholeWord: false, regex: false }}
      options={(o, set) => (
        <>
          <div className="row">
            <div className="grow">
              <label className="field-label" htmlFor="fr-find">Find</label>
              <input id="fr-find" type="text" value={o.find} placeholder="Text to find" onChange={(e) => set("find", e.target.value)} />
            </div>
            <div className="grow">
              <label className="field-label" htmlFor="fr-replace">Replace with</label>
              <input id="fr-replace" type="text" value={o.replace} placeholder="Replacement (can be empty)" onChange={(e) => set("replace", e.target.value)} />
            </div>
          </div>
          <div className="check-row">
            <OptCheck label="Match case" checked={o.caseSensitive} onChange={(v) => set("caseSensitive", v)} />
            <OptCheck label="Whole words only" checked={o.wholeWord} onChange={(v) => set("wholeWord", v)} />
            <OptCheck label="Regular expression" checked={o.regex} onChange={(v) => set("regex", v)} />
          </div>
        </>
      )}
      transform={(text, o) => {
        if (!o.find) return { output: text, note: "Type something in the Find box to start replacing." };
        let pattern = o.regex ? o.find : escapeRegExp(o.find);
        if (o.wholeWord) pattern = `\\b(?:${pattern})\\b`;
        let re;
        try {
          re = new RegExp(pattern, o.caseSensitive ? "g" : "gi");
        } catch (e) {
          return { output: "", error: `Invalid regular expression: ${e.message}` };
        }
        const matches = text.match(re);
        const count = matches ? matches.length : 0;
        // In plain mode, escape $ so the replacement is literal.
        const replacement = o.regex ? o.replace : o.replace.replace(/\$/g, "$$$$");
        return {
          output: text.replace(re, replacement),
          note: count === 0 ? "No matches found." : `Replaced ${count.toLocaleString()} occurrence${count === 1 ? "" : "s"}.`,
        };
      }}
      hint="Tip: enable Regular expression to use patterns like \\d+ (numbers) and $1 back-references in the replacement."
    />
  );
}

function SortLines() {
  return (
    <TextTransform
      id="sort-lines"
      label="Your list (one item per line)"
      placeholder={"banana\nApple\ncherry\napple"}
      mono
      initialOpts={{ direction: "asc", caseInsensitive: true, dedupe: false, dropBlank: true, numeric: false }}
      options={(o, set) => (
        <>
          <div className="row">
            <OptSelect
              id="sort-direction" label="Order" value={o.direction}
              onChange={(v) => set("direction", v)}
              choices={[["asc", "A → Z (ascending)"], ["desc", "Z → A (descending)"]]}
            />
          </div>
          <div className="check-row">
            <OptCheck label="Ignore case" checked={o.caseInsensitive} onChange={(v) => set("caseInsensitive", v)} />
            <OptCheck label="Remove duplicates" checked={o.dedupe} onChange={(v) => set("dedupe", v)} />
            <OptCheck label="Remove blank lines" checked={o.dropBlank} onChange={(v) => set("dropBlank", v)} />
            <OptCheck label="Natural number order (2 before 10)" checked={o.numeric} onChange={(v) => set("numeric", v)} />
          </div>
        </>
      )}
      transform={(text, o) => {
        let lines = text.split("\n").map((l) => l.trim());
        if (o.dropBlank) lines = lines.filter(Boolean);
        if (o.dedupe) {
          const seen = new Set();
          lines = lines.filter((l) => {
            const k = o.caseInsensitive ? l.toLowerCase() : l;
            if (seen.has(k)) return false;
            seen.add(k);
            return true;
          });
        }
        const dir = o.direction === "desc" ? -1 : 1;
        lines.sort((a, b) => dir * a.localeCompare(b, undefined, {
          numeric: o.numeric,
          sensitivity: o.caseInsensitive ? "base" : "variant",
        }));
        return {
          output: lines.join("\n"),
          note: `${lines.length.toLocaleString()} line${lines.length === 1 ? "" : "s"} sorted.`,
        };
      }}
    />
  );
}

function makeExtractor({ id, label, placeholder, regex, clean, noun, hint }) {
  return function Extractor() {
    return (
      <TextTransform
        id={id}
        label={label}
        placeholder={placeholder}
        mono
        outputLabel={`Extracted ${noun}`}
        initialOpts={{ dedupe: true, lowercase: true }}
        options={(o, set) => (
          <div className="check-row">
            <OptCheck label="Remove duplicates" checked={o.dedupe} onChange={(v) => set("dedupe", v)} />
            <OptCheck label="Convert to lowercase" checked={o.lowercase} onChange={(v) => set("lowercase", v)} />
          </div>
        )}
        transform={(text, o) => {
          let found = (text.match(regex) || []).map((m) => clean(m));
          const total = found.length;
          if (o.lowercase) found = found.map((m) => m.toLowerCase());
          if (o.dedupe) found = [...new Set(found)];
          return {
            output: found.join("\n"),
            stats: [
              { label: `${noun} found`, value: total.toLocaleString() },
              { label: `Unique ${noun}`, value: new Set(found.map((f) => f.toLowerCase())).size.toLocaleString() },
              { label: "Shown", value: found.length.toLocaleString() },
            ],
            note: total === 0 ? `No ${noun} found in that text.` : undefined,
          };
        }}
        hint={hint}
      />
    );
  };
}

const ExtractEmails = makeExtractor({
  id: "extract-emails",
  label: "Paste text containing email addresses",
  placeholder: "Contact us at support@example.com or sales@hamzixtech.com for help…",
  regex: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
  clean: (m) => m.replace(/[.,;:]+$/, ""),
  noun: "emails",
  hint: "One email per line in the result — ready to copy into a spreadsheet or mailing list.",
});

const ExtractUrls = makeExtractor({
  id: "extract-urls",
  label: "Paste text containing links",
  placeholder: "Visit https://example.com/page or www.hamzixtech.com for more…",
  regex: /\b(?:https?:\/\/|www\.)[^\s<>"'`)\]}]+/gi,
  clean: (m) => m.replace(/[.,;:!?]+$/, ""),
  noun: "URLs",
  hint: "Finds full http(s):// links and www. addresses; trailing sentence punctuation is trimmed.",
});

function RemovePunctuation() {
  return (
    <TextTransform
      id="remove-punctuation"
      placeholder="Paste text, e.g. Hello, world! How are you? I'm fine…"
      initialOpts={{ mode: "remove", keepApostrophes: false }}
      options={(o, set) => (
        <>
          <div className="row">
            <OptSelect
              id="rp-mode" label="Replace punctuation with" value={o.mode}
              onChange={(v) => set("mode", v)}
              choices={[["remove", "Nothing (delete it)"], ["space", "A space"]]}
            />
          </div>
          <div className="check-row">
            <OptCheck label="Keep apostrophes (don't → don't)" checked={o.keepApostrophes} onChange={(v) => set("keepApostrophes", v)} />
          </div>
        </>
      )}
      transform={(text, o) => {
        const re = o.keepApostrophes
          ? /[^\p{L}\p{N}\s']/gu
          : /[^\p{L}\p{N}\s]/gu;
        let output = text.replace(re, o.mode === "space" ? " " : "");
        if (o.mode === "space") output = output.replace(/[ \t]+/g, " ").replace(/ +\n/g, "\n").trim();
        const removed = (text.match(re) || []).length;
        return {
          output,
          note: `Removed ${removed.toLocaleString()} punctuation mark${removed === 1 ? "" : "s"}. Letters, numbers and spaces are kept.`,
        };
      }}
    />
  );
}

const MORSE = {
  a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....",
  i: "..", j: ".---", k: "-.-", l: ".-..", m: "--", n: "-.", o: "---", p: ".--.",
  q: "--.-", r: ".-.", s: "...", t: "-", u: "..-", v: "...-", w: ".--", x: "-..-",
  y: "-.--", z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....",
  6: "-....", 7: "--...", 8: "---..", 9: "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--",
  "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...",
  ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", _: "..--.-",
  '"': ".-..-.", "@": ".--.-.",
};
const MORSE_REVERSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

function MorseConverter() {
  return (
    <TextTransform
      id="morse-code"
      label="Text or Morse code"
      placeholder="Type HELLO WORLD — or paste .... . .-.. .-.. --- / .-- --- .-. .-.. -.."
      mono
      initialOpts={{ direction: "encode" }}
      options={(o, set) => (
        <div className="row">
          <OptSelect
            id="morse-direction" label="Direction" value={o.direction}
            onChange={(v) => set("direction", v)}
            choices={[["encode", "Text → Morse code"], ["decode", "Morse code → Text"]]}
          />
        </div>
      )}
      transform={(text, o) => {
        if (o.direction === "encode") {
          let unknown = 0;
          const output = text.trim().toLowerCase().split(/\s+/).map((word) =>
            [...word].map((ch) => {
              if (MORSE[ch]) return MORSE[ch];
              unknown += 1;
              return "?";
            }).join(" ")
          ).join(" / ");
          return {
            output,
            note: unknown ? `${unknown} unsupported character(s) shown as ?. Letters, digits and common punctuation are supported.` : "Words are separated by / and letters by a space.",
          };
        }
        let unknown = 0;
        const output = text.trim().split(/\s*\/\s*|\s{2,}/).map((word) =>
          word.trim().split(/\s+/).filter(Boolean).map((code) => {
            const ch = MORSE_REVERSE[code];
            if (!ch) { unknown += 1; return "?"; }
            return ch;
          }).join("")
        ).join(" ").toUpperCase();
        return {
          output,
          note: unknown ? `${unknown} code group(s) could not be decoded (shown as ?). Separate letters with spaces and words with / .` : undefined,
        };
      }}
      hint="Example: SOS = ... --- ..."
    />
  );
}

function TextToBinary() {
  return (
    <TextTransform
      id="text-to-binary"
      placeholder="Type text, e.g. Hi"
      mono
      initialOpts={{ separator: "space" }}
      options={(o, set) => (
        <div className="row">
          <OptSelect
            id="tb-separator" label="Byte separator" value={o.separator}
            onChange={(v) => set("separator", v)}
            choices={[["space", "Space (01001000 01101001)"], ["none", "None (continuous)"]]}
          />
        </div>
      )}
      transform={(text, o) => {
        const bytes = new TextEncoder().encode(text);
        const parts = [...bytes].map((b) => b.toString(2).padStart(8, "0"));
        return {
          output: parts.join(o.separator === "space" ? " " : ""),
          note: `${bytes.length} byte${bytes.length === 1 ? "" : "s"} (UTF-8), 8 bits each.`,
        };
      }}
    />
  );
}

function BinaryToText() {
  return (
    <TextTransform
      id="binary-to-text"
      label="Binary code"
      placeholder="Paste binary, e.g. 01001000 01101001"
      mono
      transform={(text) => {
        const cleaned = text.replace(/\s+/g, "");
        if (!/^[01]+$/.test(cleaned)) {
          return { output: "", error: "Binary can only contain 0s, 1s and spaces." };
        }
        if (cleaned.length % 8 !== 0) {
          return { output: "", error: `That is ${cleaned.length} bits — text needs complete 8-bit bytes (a multiple of 8).` };
        }
        const bytes = [];
        for (let i = 0; i < cleaned.length; i += 8) {
          bytes.push(parseInt(cleaned.slice(i, i + 8), 2));
        }
        try {
          const output = new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(bytes));
          return { output, note: `Decoded ${bytes.length} byte${bytes.length === 1 ? "" : "s"} as UTF-8 text.` };
        } catch {
          return { output: "", error: "Those bytes are not valid UTF-8 text." };
        }
      }}
    />
  );
}

function CaesarCipher() {
  return (
    <TextTransform
      id="caesar-cipher"
      placeholder="Type a message, e.g. Meet me at noon"
      initialOpts={{ shift: "3", mode: "encode" }}
      options={(o, set) => (
        <div className="row">
          <OptSelect
            id="caesar-mode" label="Mode" value={o.mode}
            onChange={(v) => set("mode", v)}
            choices={[["encode", "Encode (shift forward)"], ["decode", "Decode (shift back)"]]}
          />
          <div className="grow">
            <label className="field-label" htmlFor="caesar-shift">Shift (1–25): {o.shift}</label>
            <input
              id="caesar-shift" type="range" min="1" max="25" value={o.shift}
              onChange={(e) => set("shift", e.target.value)}
            />
          </div>
        </div>
      )}
      transform={(text, o) => {
        const raw = ((parseInt(o.shift, 10) || 0) % 26 + 26) % 26;
        const shift = o.mode === "decode" ? (26 - raw) % 26 : raw;
        const output = text.replace(/[a-zA-Z]/g, (ch) => {
          const base = ch <= "Z" ? 65 : 97;
          return String.fromCharCode(((ch.charCodeAt(0) - base + shift) % 26) + base);
        });
        return { output, note: `Shift of ${raw} (ROT${raw}). Numbers, spaces and punctuation are unchanged.` };
      }}
      hint="The classic Caesar cipher shifts every letter by the same amount. ROT13 (shift 13) encodes and decodes the same way."
    />
  );
}

function PalindromeChecker() {
  return (
    <TextTransform
      id="palindrome"
      label="Word or phrase to check"
      placeholder="e.g. A man, a plan, a canal: Panama"
      outputLabel="Cleaned text compared"
      initialOpts={{ ignoreCase: true, ignorePunct: true, ignoreSpaces: true }}
      options={(o, set) => (
        <div className="check-row">
          <OptCheck label="Ignore case" checked={o.ignoreCase} onChange={(v) => set("ignoreCase", v)} />
          <OptCheck label="Ignore punctuation" checked={o.ignorePunct} onChange={(v) => set("ignorePunct", v)} />
          <OptCheck label="Ignore spaces" checked={o.ignoreSpaces} onChange={(v) => set("ignoreSpaces", v)} />
        </div>
      )}
      transform={(text, o) => {
        let cleaned = text;
        if (o.ignorePunct) cleaned = cleaned.replace(/[^\p{L}\p{N}\s]/gu, "");
        if (o.ignoreSpaces) cleaned = cleaned.replace(/\s+/g, "");
        if (o.ignoreCase) cleaned = cleaned.toLowerCase();
        if (!cleaned) return { output: "", error: "Nothing left to compare — try adding some letters or numbers." };
        const reversed = reverseGraphemes(cleaned);
        const isPal = cleaned === reversed;
        return {
          output: cleaned,
          success: isPal ? "✓ Yes — this is a palindrome! It reads the same forwards and backwards." : undefined,
          error: isPal ? undefined : "✗ Not a palindrome — it reads differently backwards.",
          note: `Backwards: ${reversed}`,
        };
      }}
    />
  );
}

function CharacterCounter() {
  const [text, setText] = useState("");
  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const letters = (text.match(/\p{L}/gu) || []).length;
    const digits = (text.match(/\d/g) || []).length;
    const spaces = (text.match(/ /g) || []).length;
    const sentences = trimmed ? (trimmed.match(/[^.!?…]+[.!?…]+/g) || []).length || (words ? 1 : 0) : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
    const lines = text ? text.split("\n").length : 0;
    const freq = {};
    for (const ch of text.toLowerCase()) {
      if (/\p{L}/u.test(ch)) freq[ch] = (freq[ch] || 0) + 1;
    }
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
    return [
      { label: "Characters", value: text.length.toLocaleString() },
      { label: "Chars (no spaces)", value: text.replace(/\s/g, "").length.toLocaleString() },
      { label: "Words", value: words.toLocaleString() },
      { label: "Sentences", value: sentences.toLocaleString() },
      { label: "Paragraphs", value: paragraphs.toLocaleString() },
      { label: "Lines", value: lines.toLocaleString() },
      { label: "Letters", value: letters.toLocaleString() },
      { label: "Digits", value: digits.toLocaleString() },
      { label: "Spaces", value: spaces.toLocaleString() },
      { label: "Avg. word length", value: words ? fmt(letters / words, 1) : "—" },
      { label: "Reading time", value: words ? (words < 200 ? `${Math.max(1, Math.round((words / 200) * 60))} sec` : `${fmt(words / 200, 1)} min`) : "—" },
      { label: "Most common letter", value: top ? `${top[0].toUpperCase()} (${top[1]}×)` : "—" },
    ];
  }, [text]);

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="char-counter-input">Your text</label>
        <textarea
          id="char-counter-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your text — every count updates instantly…"
          style={{ minHeight: 200 }}
        />
        <div className="char-count">{text.length.toLocaleString()} characters</div>
      </div>
      <ResultGrid rows={stats} />
      <div className="btn-row">
        <CopyButton text={text} />
        <button type="button" className="btn secondary small" onClick={() => setText("")} disabled={!text}>Clear</button>
      </div>
      <p className="hint">Handy for checking social-media limits, meta descriptions (aim ~155 characters) and essay lengths.</p>
    </div>
  );
}

/* ════════════════════════ CALCULATORS ════════════════════════ */

const GRADE_POINTS = [
  ["4.0", "A (4.0)"], ["3.7", "A− (3.7)"], ["3.3", "B+ (3.3)"], ["3.0", "B (3.0)"],
  ["2.7", "B− (2.7)"], ["2.3", "C+ (2.3)"], ["2.0", "C (2.0)"], ["1.7", "C− (1.7)"],
  ["1.3", "D+ (1.3)"], ["1.0", "D (1.0)"], ["0", "F (0.0)"],
];

function GpaCalculator() {
  const [rows, setRows] = useState([
    { course: "Mathematics", credits: "3", grade: "4.0" },
    { course: "English", credits: "3", grade: "3.3" },
    { course: "Science", credits: "4", grade: "3.7" },
  ]);
  const update = (i, key, value) =>
    setRows((r) => r.map((row, j) => (j === i ? { ...row, [key]: value } : row)));
  const add = () => setRows((r) => [...r, { course: "", credits: "3", grade: "4.0" }]);
  const remove = (i) => setRows((r) => r.filter((_, j) => j !== i));

  const { gpa, totalCredits, qualityPoints, counted } = useMemo(() => {
    let credits = 0, points = 0, count = 0;
    for (const row of rows) {
      const c = num(row.credits), g = num(row.grade);
      if (c > 0 && Number.isFinite(g)) {
        credits += c;
        points += c * g;
        count += 1;
      }
    }
    return {
      gpa: credits > 0 ? points / credits : NaN,
      totalCredits: credits,
      qualityPoints: points,
      counted: count,
    };
  }, [rows]);

  const standing = !Number.isFinite(gpa) ? "" :
    gpa >= 3.7 ? "Excellent (Dean's list range)" :
    gpa >= 3.0 ? "Good standing" :
    gpa >= 2.0 ? "Satisfactory" : "At risk — below 2.0";

  return (
    <div className="widget">
      {rows.map((row, i) => (
        <div className="row" key={i}>
          <div className="grow">
            <label className="field-label" htmlFor={`gpa-course-${i}`}>Course {i + 1}</label>
            <input
              id={`gpa-course-${i}`} type="text" value={row.course}
              placeholder="Course name (optional)"
              onChange={(e) => update(i, "course", e.target.value)}
            />
          </div>
          <div className="grow">
            <label className="field-label" htmlFor={`gpa-credits-${i}`}>Credits</label>
            <input
              id={`gpa-credits-${i}`} type="number" min="0" step="0.5" value={row.credits}
              onChange={(e) => update(i, "credits", e.target.value)}
            />
          </div>
          <div className="grow">
            <label className="field-label" htmlFor={`gpa-grade-${i}`}>Grade</label>
            <select id={`gpa-grade-${i}`} value={row.grade} onChange={(e) => update(i, "grade", e.target.value)}>
              {GRADE_POINTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <button
            type="button" className="btn secondary small"
            aria-label={`Remove course ${i + 1}`}
            onClick={() => remove(i)} disabled={rows.length <= 1}
          >
            ✕ Remove
          </button>
        </div>
      ))}
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={add}>+ Add course</button>
      </div>
      {Number.isFinite(gpa) ? (
        <ResultGrid rows={[
          { label: "Your GPA (4.0 scale)", value: gpa.toFixed(2) },
          { label: "Total credits", value: fmt(totalCredits, 1) },
          { label: "Quality points", value: fmt(qualityPoints, 1) },
          { label: "Courses counted", value: counted },
          { label: "Standing", value: standing },
        ]} />
      ) : (
        <p className="hint">Add at least one course with credits above zero to see your GPA.</p>
      )}
      <p className="hint">GPA = Σ (grade points × credits) ÷ total credits, on the standard 4.0 scale. Your school may weight honours/AP courses differently.</p>
    </div>
  );
}

function letterGrade(p) {
  if (p >= 97) return "A+";
  if (p >= 93) return "A";
  if (p >= 90) return "A−";
  if (p >= 87) return "B+";
  if (p >= 83) return "B";
  if (p >= 80) return "B−";
  if (p >= 77) return "C+";
  if (p >= 73) return "C";
  if (p >= 70) return "C−";
  if (p >= 67) return "D+";
  if (p >= 63) return "D";
  if (p >= 60) return "D−";
  return "F";
}

function GradeCalculator() {
  return (
    <Calc
      id="grade"
      fields={[
        { key: "score", label: "Your score", def: "42", min: "0" },
        { key: "total", label: "Total marks", def: "50", min: "0" },
        { key: "target", label: "Target grade (%) — optional", optional: true, placeholder: "e.g. 90", min: "0" },
      ]}
      compute={(n) => {
        const score = n("score"), total = n("total"), target = n("target");
        if (!(total > 0)) return bad("Total marks must be greater than zero.");
        if (!(score >= 0)) return bad("Your score cannot be negative.");
        const percent = (score / total) * 100;
        const rows = [
          { label: "Percentage", value: pct(percent, 1) },
          { label: "Letter grade", value: letterGrade(percent) },
          { label: "Marks lost", value: fmt(Math.max(0, total - score), 1) },
          { label: "Score fraction", value: `${fmt(score, 1)} / ${fmt(total, 1)}` },
        ];
        if (Number.isFinite(target) && target > 0) {
          const needed = Math.ceil((target / 100) * total * 100) / 100;
          rows.push({
            label: `Needed for ${fmt(target, 0)}%`,
            value: score >= needed ? "Already there ✓" : `${fmt(needed, 1)} marks (${fmt(needed - score, 1)} more)`,
          });
        }
        return {
          rows,
          success: percent >= 60 ? `✓ Pass — ${letterGrade(percent)} (${pct(percent, 1)})` : undefined,
          note: percent > 100 ? "Over 100% — extra credit included." : "Letter scale: A ≥ 90%, B ≥ 80%, C ≥ 70%, D ≥ 60%, F below 60%.",
        };
      }}
    />
  );
}

function SalaryCalculator() {
  return (
    <Calc
      id="salary"
      fields={[
        { key: "amount", label: "Pay amount", def: "25", min: "0" },
        {
          key: "period", label: "Paid per", type: "select", def: "hour",
          options: [["hour", "Hour"], ["week", "Week"], ["month", "Month"], ["year", "Year"]],
        },
        { key: "hours", label: "Hours per week", def: "40", min: "0" },
        { key: "weeks", label: "Weeks per year", def: "52", min: "0" },
      ]}
      compute={(n, v) => {
        const amount = n("amount"), hours = n("hours"), weeks = n("weeks");
        if (!(amount >= 0)) return bad("Pay amount cannot be negative.");
        if (!(hours > 0) || !(weeks > 0)) return bad("Hours per week and weeks per year must be above zero.");
        const hoursPerYear = hours * weeks;
        const yearly =
          v.period === "hour" ? amount * hoursPerYear :
          v.period === "week" ? amount * weeks :
          v.period === "month" ? amount * 12 : amount;
        return {
          rows: [
            { label: "Hourly", value: money(yearly / hoursPerYear) },
            { label: "Weekly", value: money(yearly / weeks) },
            { label: "Every 2 weeks", value: money((yearly / weeks) * 2) },
            { label: "Monthly", value: money(yearly / 12) },
            { label: "Yearly", value: money(yearly) },
            { label: "Work hours / year", value: fmt(hoursPerYear, 0) },
          ],
          note: "Gross pay before tax and deductions, based on the hours and weeks you entered.",
        };
      }}
    />
  );
}

function SalesTaxCalculator() {
  return (
    <Calc
      id="sales-tax"
      fields={[
        { key: "price", label: "Price", def: "100", min: "0" },
        { key: "rate", label: "Sales tax / VAT rate (%)", def: "8.25", min: "0" },
        {
          key: "mode", label: "Calculation", type: "select", def: "add",
          options: [["add", "Add tax to price"], ["remove", "Price already includes tax"]],
        },
      ]}
      compute={(n, v) => {
        const price = n("price"), rate = n("rate");
        if (!(price >= 0) || !(rate >= 0)) return bad("Price and tax rate cannot be negative.");
        if (v.mode === "add") {
          const tax = (price * rate) / 100;
          return { rows: [
            { label: "Price before tax", value: money(price) },
            { label: `Tax (${fmt(rate)}%)`, value: money(tax) },
            { label: "Total to pay", value: money(price + tax) },
          ] };
        }
        const net = price / (1 + rate / 100);
        return { rows: [
          { label: "Price before tax", value: money(net) },
          { label: `Tax included (${fmt(rate)}%)`, value: money(price - net) },
          { label: "Total paid", value: money(price) },
        ] };
      }}
      note="Works for sales tax, VAT and GST — just enter your local rate."
    />
  );
}

function ProfitMarginCalculator() {
  return (
    <Calc
      id="profit-margin"
      fields={[
        { key: "cost", label: "Cost price (per item)", def: "60", min: "0" },
        { key: "price", label: "Selling price (per item)", def: "100", min: "0" },
        { key: "qty", label: "Quantity sold — optional", optional: true, placeholder: "1", min: "0" },
      ]}
      compute={(n) => {
        const cost = n("cost"), price = n("price"), qty = n("qty", 1);
        if (!(cost >= 0) || !(price > 0)) return bad("Selling price must be above zero and cost cannot be negative.");
        if (!(qty > 0)) return bad("Quantity must be above zero.");
        const profit = price - cost;
        return {
          rows: [
            { label: "Profit per item", value: money(profit) },
            { label: "Profit margin", value: pct((profit / price) * 100) },
            { label: "Markup on cost", value: cost > 0 ? pct((profit / cost) * 100) : "—" },
            { label: "Total revenue", value: money(price * qty) },
            { label: "Total cost", value: money(cost * qty) },
            { label: "Total profit", value: money(profit * qty) },
          ],
          note: profit < 0 ? "You are selling at a loss at this price." :
            "Margin = profit ÷ selling price. Markup = profit ÷ cost. They are not the same number!",
        };
      }}
    />
  );
}

function RoiCalculator() {
  return (
    <Calc
      id="roi"
      fields={[
        { key: "initial", label: "Amount invested", def: "10000", min: "0" },
        { key: "final", label: "Final value / amount returned", def: "13500", min: "0" },
        { key: "years", label: "Years held — optional", optional: true, placeholder: "e.g. 3", min: "0" },
      ]}
      compute={(n) => {
        const initial = n("initial"), final = n("final"), years = n("years");
        if (!(initial > 0)) return bad("Amount invested must be above zero.");
        if (!(final >= 0)) return bad("Final value cannot be negative.");
        const gain = final - initial;
        const rows = [
          { label: "Net gain / loss", value: money(gain) },
          { label: "ROI", value: pct((gain / initial) * 100) },
          { label: "Return multiple", value: `${fmt(final / initial)}×` },
        ];
        if (Number.isFinite(years) && years > 0 && final > 0) {
          rows.push({ label: "Annualised return", value: pct((Math.pow(final / initial, 1 / years) - 1) * 100) });
        }
        return { rows, note: "ROI = (final − invested) ÷ invested × 100. Annualised return spreads that growth evenly across the years." };
      }}
    />
  );
}

function MortgageCalculator() {
  return (
    <Calc
      id="mortgage"
      fields={[
        { key: "price", label: "Home price", def: "350000", min: "0" },
        { key: "down", label: "Down payment", def: "70000", min: "0" },
        { key: "rate", label: "Annual interest rate (%)", def: "6.5", min: "0" },
        { key: "years", label: "Loan term (years)", def: "30", min: "0" },
        { key: "tax", label: "Property tax / year — optional", optional: true, placeholder: "0", min: "0" },
        { key: "insurance", label: "Insurance / year — optional", optional: true, placeholder: "0", min: "0" },
      ]}
      compute={(n) => {
        const price = n("price"), down = n("down", 0), rate = n("rate"), years = n("years");
        const tax = n("tax", 0), insurance = n("insurance", 0);
        if (!(price > 0)) return bad("Home price must be above zero.");
        if (!(down >= 0) || down >= price) return bad("Down payment must be less than the home price.");
        if (!(rate >= 0) || !(years > 0)) return bad("Enter a rate of 0% or more and a term above zero years.");
        const loan = price - down;
        const months = Math.round(years * 12);
        const r = rate / 1200;
        const pi = r === 0 ? loan / months
          : (loan * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
        const monthlyExtras = (tax + insurance) / 12;
        const totalInterest = pi * months - loan;
        return {
          rows: [
            { label: "Loan amount", value: money(loan) },
            { label: "Monthly principal & interest", value: money(pi) },
            { label: "Monthly tax + insurance", value: money(monthlyExtras) },
            { label: "Total monthly payment", value: money(pi + monthlyExtras) },
            { label: "Total interest", value: money(totalInterest) },
            { label: "Total cost of loan", value: money(pi * months) },
            { label: "Down payment", value: pct((down / price) * 100, 1) },
            { label: "Payments", value: fmt(months, 0) },
          ],
          note: "Estimate only — excludes PMI, HOA fees, closing costs and rate changes. Confirm figures with your lender.",
        };
      }}
    />
  );
}

function SimpleInterestCalculator() {
  return (
    <Calc
      id="simple-interest"
      fields={[
        { key: "principal", label: "Principal amount", def: "10000", min: "0" },
        { key: "rate", label: "Annual interest rate (%)", def: "5", min: "0" },
        { key: "years", label: "Time (years)", def: "3", min: "0" },
      ]}
      compute={(n) => {
        const p = n("principal"), r = n("rate"), t = n("years");
        if (!(p >= 0) || !(r >= 0) || !(t >= 0)) return bad("All values must be zero or more.");
        const interest = (p * r * t) / 100;
        return {
          rows: [
            { label: "Interest earned / owed", value: money(interest) },
            { label: "Total amount", value: money(p + interest) },
            { label: "Interest per year", value: money(t > 0 ? interest / t : 0) },
            { label: "Interest per month", value: money(t > 0 ? interest / (t * 12) : 0) },
          ],
          note: "Simple interest = Principal × Rate × Time ÷ 100. Interest is not added to the principal (no compounding).",
        };
      }}
    />
  );
}

function SavingsGoalCalculator() {
  return (
    <Calc
      id="savings-goal"
      fields={[
        { key: "goal", label: "Savings goal", def: "50000", min: "0" },
        { key: "current", label: "Already saved", def: "5000", min: "0" },
        { key: "monthly", label: "Monthly contribution", def: "500", min: "0" },
        { key: "rate", label: "Annual return (%)", def: "6", min: "0" },
      ]}
      compute={(n) => {
        const goal = n("goal"), current = n("current", 0), monthly = n("monthly", 0), rate = n("rate", 0);
        if (!(goal > 0)) return bad("Your goal must be above zero.");
        if (current < 0 || monthly < 0 || rate < 0) return bad("Savings, contribution and return cannot be negative.");
        if (current >= goal) {
          return { rows: [{ label: "Time to goal", value: "Already reached 🎉" }, { label: "Current savings", value: money(current) }] };
        }
        const r = rate / 1200;
        let months;
        if (r === 0) {
          if (monthly <= 0) return bad("With 0% return you need a monthly contribution to reach the goal.");
          months = (goal - current) / monthly;
        } else {
          const denom = current * r + monthly;
          if (denom <= 0) return bad("Add current savings or a monthly contribution to grow toward the goal.");
          months = Math.log((goal * r + monthly) / denom) / Math.log(1 + r);
        }
        if (!Number.isFinite(months) || months < 0) return bad("That combination never reaches the goal — try saving more each month.");
        const wholeMonths = Math.ceil(months);
        const projected = r === 0
          ? current + monthly * wholeMonths
          : current * Math.pow(1 + r, wholeMonths) + monthly * ((Math.pow(1 + r, wholeMonths) - 1) / r);
        const contributed = current + monthly * wholeMonths;
        return {
          rows: [
            { label: "Time to goal", value: `${fmt(wholeMonths, 0)} months` },
            { label: "That's about", value: `${fmt(wholeMonths / 12, 1)} years` },
            { label: "Projected balance", value: money(projected) },
            { label: "You contribute", value: money(contributed) },
            { label: "Growth from returns", value: money(projected - contributed) },
          ],
          note: "Assumes monthly compounding and contributions at each month-end, before tax and inflation.",
        };
      }}
    />
  );
}

function InflationCalculator() {
  return (
    <Calc
      id="inflation"
      fields={[
        { key: "amount", label: "Amount", def: "1000", min: "0" },
        { key: "rate", label: "Annual inflation rate (%)", def: "3", min: "0" },
        { key: "years", label: "Years", def: "10", min: "0" },
        {
          key: "mode", label: "Calculation", type: "select", def: "future",
          options: [
            ["future", "What will it cost in the future?"],
            ["past", "What was it worth in today's money?"],
          ],
        },
      ]}
      compute={(n, v) => {
        const amount = n("amount"), rate = n("rate"), years = n("years");
        if (!(amount >= 0) || !(rate >= 0) || !(years >= 0)) return bad("All values must be zero or more.");
        const factor = Math.pow(1 + rate / 100, years);
        if (v.mode === "future") {
          const future = amount * factor;
          return { rows: [
            { label: `Cost in ${fmt(years, 0)} years`, value: money(future) },
            { label: "Price increase", value: money(future - amount) },
            { label: "Total inflation", value: pct((factor - 1) * 100, 1) },
            { label: "Buying power of today's amount then", value: money(amount / factor) },
          ] };
        }
        const today = amount / factor;
        return { rows: [
          { label: "Value in today's money", value: money(today) },
          { label: "Purchasing power lost", value: money(amount - today) },
          { label: "Total inflation over period", value: pct((factor - 1) * 100, 1) },
        ] };
      }}
      note="Uses a constant average inflation rate. Real inflation varies year to year."
    />
  );
}

function StockAverageCalculator() {
  return (
    <Calc
      id="stock-average"
      fields={[
        { key: "shares1", label: "First purchase — shares", def: "100", min: "0" },
        { key: "price1", label: "First purchase — price/share", def: "50", min: "0" },
        { key: "shares2", label: "Second purchase — shares", def: "50", min: "0" },
        { key: "price2", label: "Second purchase — price/share", def: "40", min: "0" },
        { key: "shares3", label: "Third purchase — shares (optional)", optional: true, placeholder: "0", min: "0" },
        { key: "price3", label: "Third purchase — price/share (optional)", optional: true, placeholder: "0", min: "0" },
        { key: "current", label: "Current price/share — optional", optional: true, placeholder: "e.g. 55", min: "0" },
      ]}
      compute={(n) => {
        const lots = [
          [n("shares1", 0), n("price1", 0)],
          [n("shares2", 0), n("price2", 0)],
          [n("shares3", 0), n("price3", 0)],
        ];
        if (lots.some(([s, p]) => s < 0 || p < 0)) return bad("Shares and prices cannot be negative.");
        const totalShares = lots.reduce((a, [s]) => a + s, 0);
        const invested = lots.reduce((a, [s, p]) => a + s * p, 0);
        if (!(totalShares > 0)) return bad("Enter at least one purchase with shares above zero.");
        const avg = invested / totalShares;
        const rows = [
          { label: "Average cost / share", value: money(avg) },
          { label: "Total shares", value: fmt(totalShares, 4) },
          { label: "Total invested", value: money(invested) },
          { label: "Break-even price", value: money(avg) },
        ];
        const current = n("current");
        if (Number.isFinite(current) && current >= 0) {
          const value = current * totalShares;
          rows.push(
            { label: "Current value", value: money(value) },
            { label: "Profit / loss", value: money(value - invested) },
            { label: "Return", value: invested > 0 ? pct(((value - invested) / invested) * 100) : "—" }
          );
        }
        return { rows, note: "Average cost = total invested ÷ total shares. Brokerage fees and taxes are not included." };
      }}
    />
  );
}

function CryptoProfitCalculator() {
  return (
    <Calc
      id="crypto-profit"
      fields={[
        { key: "buy", label: "Buy price (per coin)", def: "30000", min: "0" },
        { key: "sell", label: "Sell price (per coin)", def: "45000", min: "0" },
        { key: "qty", label: "Coins / quantity", def: "0.5", min: "0" },
        { key: "fee", label: "Fees (% each trade) — optional", optional: true, placeholder: "0", min: "0" },
      ]}
      compute={(n) => {
        const buy = n("buy"), sell = n("sell"), qty = n("qty"), fee = n("fee", 0);
        if (!(buy > 0) || !(qty > 0)) return bad("Buy price and quantity must be above zero.");
        if (!(sell >= 0) || fee < 0 || fee >= 100) return bad("Sell price cannot be negative and fees must be under 100%.");
        const invested = buy * qty * (1 + fee / 100);
        const proceeds = sell * qty * (1 - fee / 100);
        const profit = proceeds - invested;
        const breakEven = fee >= 100 ? NaN : (buy * (1 + fee / 100)) / (1 - fee / 100);
        return {
          rows: [
            { label: "Total invested (incl. fees)", value: money(invested) },
            { label: "Sale proceeds (after fees)", value: money(proceeds) },
            { label: "Profit / loss", value: money(profit) },
            { label: "ROI", value: pct((profit / invested) * 100) },
            { label: "Break-even sell price", value: money(breakEven) },
          ],
          success: profit > 0 ? `✓ Profit of ${money(profit)} (${pct((profit / invested) * 100)})` : undefined,
          note: profit < 0 ? "This trade is at a loss at the sell price entered. Crypto is volatile — this is not financial advice." :
            "Before tax. Crypto prices are volatile — this is not financial advice.",
        };
      }}
    />
  );
}

function ZakatCalculator() {
  return (
    <Calc
      id="zakat"
      fields={[
        { key: "cash", label: "Cash & bank balance", def: "20000", min: "0" },
        { key: "gold", label: "Gold & silver value", def: "5000", min: "0" },
        { key: "business", label: "Business assets / stock for trade", def: "0", min: "0" },
        { key: "other", label: "Other zakatable assets — optional", optional: true, placeholder: "0", min: "0" },
        { key: "debts", label: "Debts you owe (deduct)", def: "2000", min: "0" },
        { key: "nisab", label: "Nisab threshold (value of 87.48g gold)", def: "8000", min: "0" },
      ]}
      compute={(n) => {
        const cash = n("cash", 0), gold = n("gold", 0), business = n("business", 0);
        const other = n("other", 0), debts = n("debts", 0), nisab = n("nisab");
        if ([cash, gold, business, other, debts].some((x) => x < 0)) return bad("Amounts cannot be negative.");
        if (!(nisab > 0)) return bad("Enter the nisab threshold in your currency (value of 87.48g of gold today).");
        const gross = cash + gold + business + other;
        const net = gross - debts;
        const due = net >= nisab ? net * 0.025 : 0;
        return {
          rows: [
            { label: "Total zakatable assets", value: money(gross) },
            { label: "Net wealth after debts", value: money(net) },
            { label: "Nisab threshold", value: money(nisab) },
            { label: "Above nisab?", value: net >= nisab ? "Yes" : "No" },
            { label: "Zakat due (2.5%)", value: money(due) },
          ],
          success: net >= nisab ? `Zakat due: ${money(due)} (2.5% of ${money(net)})` : undefined,
          note: net >= nisab
            ? "Edit the nisab field to today's gold price in your currency for an accurate threshold. Confirm details with a trusted scholar."
            : `Net wealth is ${money(nisab - net)} below the nisab, so no zakat is due on these figures. Edit the nisab to today's gold value and confirm with a trusted scholar.`,
        };
      }}
    />
  );
}

/* ───────────────────────── date & time ───────────────────────── */

function DateDifferenceCalculator() {
  const today = new Date().toISOString().slice(0, 10);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState(today);
  const [includeEnd, setIncludeEnd] = useState(false);

  const result = useMemo(() => {
    if (!start || !end) return null;
    const a = new Date(`${start}T00:00:00`);
    const b = new Date(`${end}T00:00:00`);
    if (isNaN(a) || isNaN(b)) return { error: "Please choose two valid dates." };
    const swapped = b < a;
    const from = swapped ? b : a;
    const to = swapped ? a : b;
    let years = to.getFullYear() - from.getFullYear();
    let months = to.getMonth() - from.getMonth();
    let days = to.getDate() - from.getDate();
    if (days < 0) {
      months -= 1;
      days += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
    }
    if (months < 0) { years -= 1; months += 12; }
    const totalDays = Math.round((to - from) / 86400000) + (includeEnd ? 1 : 0);
    // Weekdays (Mon–Fri) in [from, to), plus end date if included.
    let weekdays = 0;
    const span = Math.round((to - from) / 86400000);
    const fullWeeks = Math.floor(span / 7);
    weekdays += fullWeeks * 5;
    for (let i = fullWeeks * 7; i < span; i += 1) {
      const d = new Date(from); d.setDate(d.getDate() + i);
      if (d.getDay() >= 1 && d.getDay() <= 5) weekdays += 1;
    }
    if (includeEnd && to.getDay() >= 1 && to.getDay() <= 5) weekdays += 1;
    return { years, months, days, totalDays, weekdays, swapped };
  }, [start, end, includeEnd]);

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="dd-start">Start date</label>
          <input id="dd-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="dd-end">End date</label>
          <input id="dd-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
      </div>
      <div className="check-row">
        <OptCheck label="Include the end date in the day count" checked={includeEnd} onChange={setIncludeEnd} />
      </div>
      {result?.error && <div className="error-box" role="alert">{result.error}</div>}
      {result && !result.error && (
        <>
          <div className="output-box" style={{ textAlign: "center", fontSize: "1.25rem", fontWeight: 800 }}>
            {result.years} year{result.years === 1 ? "" : "s"}, {result.months} month{result.months === 1 ? "" : "s"}, {result.days} day{result.days === 1 ? "" : "s"}
          </div>
          <ResultGrid rows={[
            { label: "Total days", value: result.totalDays.toLocaleString() },
            { label: "Total weeks", value: `${fmt(Math.floor(result.totalDays / 7), 0)} wks ${result.totalDays % 7} days` },
            { label: "Total months (calendar)", value: (result.years * 12 + result.months).toLocaleString() },
            { label: "Years (decimal)", value: fmt(result.totalDays / 365.25, 2) },
            { label: "Weekdays (Mon–Fri)", value: result.weekdays.toLocaleString() },
            { label: "Total hours", value: (result.totalDays * 24).toLocaleString() },
          ]} />
          {result.swapped && <p className="hint">The end date is before the start date, so the difference is shown as a positive span.</p>}
        </>
      )}
      {!start && <p className="hint">Pick a start date to calculate the exact difference.</p>}
    </div>
  );
}

function TimeCalculator() {
  return (
    <Calc
      id="time-calc"
      fields={[
        { key: "h1", label: "Duration A — hours", def: "2", min: "0" },
        { key: "m1", label: "A — minutes", def: "45", min: "0" },
        { key: "s1", label: "A — seconds", def: "30", min: "0" },
        {
          key: "op", label: "Operation", type: "select", def: "add",
          options: [["add", "Add (A + B)"], ["subtract", "Subtract (A − B)"]],
        },
        { key: "h2", label: "Duration B — hours", def: "1", min: "0" },
        { key: "m2", label: "B — minutes", def: "20", min: "0" },
        { key: "s2", label: "B — seconds", def: "15", min: "0" },
      ]}
      compute={(n, v) => {
        const parts = [n("h1", 0), n("m1", 0), n("s1", 0), n("h2", 0), n("m2", 0), n("s2", 0)];
        if (parts.some((x) => !(x >= 0))) return bad("Durations cannot be negative — use Subtract to take time away.");
        const a = parts[0] * 3600 + parts[1] * 60 + parts[2];
        const b = parts[3] * 3600 + parts[4] * 60 + parts[5];
        const total = v.op === "add" ? a + b : a - b;
        const sign = total < 0 ? "−" : "";
        const abs = Math.abs(total);
        const h = Math.floor(abs / 3600);
        const m = Math.floor((abs % 3600) / 60);
        const s = Math.round(abs % 60);
        const pad = (x) => String(x).padStart(2, "0");
        return {
          rows: [
            { label: "Result (h:mm:ss)", value: `${sign}${h}:${pad(m)}:${pad(s)}` },
            { label: "Decimal hours", value: fmt(total / 3600, 4) },
            { label: "Total minutes", value: fmt(total / 60, 2) },
            { label: "Total seconds", value: fmt(total, 0) },
            { label: "Days", value: fmt(total / 86400, 4) },
          ],
          note: total < 0 ? "B is longer than A, so the result is negative." : "Minutes and seconds above 59 are normalised automatically.",
        };
      }}
    />
  );
}

/* ───────────────────────── maths tools ───────────────────────── */

const AREA_SHAPES = {
  rectangle: {
    label: "Rectangle", formula: "Area = length × width",
    fields: [["length", "Length"], ["width", "Width"]],
    area: (v) => v.length * v.width,
    extra: (v) => ({ label: "Perimeter", value: 2 * (v.length + v.width) }),
  },
  triangle: {
    label: "Triangle", formula: "Area = ½ × base × height",
    fields: [["base", "Base"], ["height", "Height (vertical)"]],
    area: (v) => 0.5 * v.base * v.height,
  },
  circle: {
    label: "Circle", formula: "Area = π × radius²",
    fields: [["radius", "Radius"]],
    area: (v) => Math.PI * v.radius * v.radius,
    extra: (v) => ({ label: "Circumference", value: 2 * Math.PI * v.radius }),
  },
  trapezoid: {
    label: "Trapezoid / trapezium", formula: "Area = ½ × (a + b) × height",
    fields: [["a", "Parallel side a"], ["b", "Parallel side b"], ["height", "Height"]],
    area: (v) => 0.5 * (v.a + v.b) * v.height,
  },
  parallelogram: {
    label: "Parallelogram", formula: "Area = base × height",
    fields: [["base", "Base"], ["height", "Height (vertical)"]],
    area: (v) => v.base * v.height,
  },
  square: {
    label: "Square", formula: "Area = side²",
    fields: [["side", "Side length"]],
    area: (v) => v.side * v.side,
    extra: (v) => ({ label: "Perimeter", value: 4 * v.side }),
  },
};

function AreaCalculator() {
  const [shape, setShape] = useState("rectangle");
  const [unit, setUnit] = useState("cm");
  const [values, setValues] = useState({ length: "10", width: "5", base: "10", height: "6", radius: "7", a: "8", b: "12", side: "9" });
  const cfg = AREA_SHAPES[shape];
  const parsed = Object.fromEntries(cfg.fields.map(([k]) => [k, num(values[k])]));
  const valid = cfg.fields.every(([k]) => parsed[k] > 0);
  const area = valid ? cfg.area(parsed) : NaN;
  const extra = valid && cfg.extra ? cfg.extra(parsed) : null;

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="area-shape">Shape</label>
          <select id="area-shape" value={shape} onChange={(e) => setShape(e.target.value)}>
            {Object.entries(AREA_SHAPES).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="area-unit">Unit</label>
          <select id="area-unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
            {[["mm", "Millimetres (mm)"], ["cm", "Centimetres (cm)"], ["m", "Metres (m)"], ["km", "Kilometres (km)"], ["in", "Inches (in)"], ["ft", "Feet (ft)"], ["yd", "Yards (yd)"]].map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="row">
        {cfg.fields.map(([key, label]) => (
          <div className="grow" key={key}>
            <label className="field-label" htmlFor={`area-${key}`}>{label} ({unit})</label>
            <input
              id={`area-${key}`} type="number" min="0" step="any" value={values[key] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
            />
          </div>
        ))}
      </div>
      {valid ? (
        <>
          <ResultGrid rows={[
            { label: `Area (${unit}²)`, value: fmt(area, 4) },
            ...(extra ? [{ label: `${extra.label} (${unit})`, value: fmt(extra.value, 4) }] : []),
          ]} />
          <p className="hint">{cfg.formula}.</p>
        </>
      ) : (
        <p className="hint">Enter measurements above zero — {cfg.formula.toLowerCase()}.</p>
      )}
    </div>
  );
}

const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));

function FractionCalculator() {
  return (
    <Calc
      id="fraction"
      fields={[
        { key: "n1", label: "First numerator", def: "3" },
        { key: "d1", label: "First denominator", def: "4" },
        {
          key: "op", label: "Operation", type: "select", def: "add",
          options: [["add", "Add (+)"], ["subtract", "Subtract (−)"], ["multiply", "Multiply (×)"], ["divide", "Divide (÷)"]],
        },
        { key: "n2", label: "Second numerator", def: "2" },
        { key: "d2", label: "Second denominator", def: "5" },
      ]}
      compute={(n, v) => {
        const [n1, d1, n2, d2] = [n("n1"), n("d1"), n("n2"), n("d2")];
        if ([n1, d1, n2, d2].some((x) => !Number.isInteger(x))) return bad("Use whole numbers for numerators and denominators.");
        if (d1 === 0 || d2 === 0) return bad("A denominator cannot be zero.");
        if (v.op === "divide" && n2 === 0) return bad("You cannot divide by a fraction that equals zero.");
        let rn, rd;
        if (v.op === "add") { rn = n1 * d2 + n2 * d1; rd = d1 * d2; }
        else if (v.op === "subtract") { rn = n1 * d2 - n2 * d1; rd = d1 * d2; }
        else if (v.op === "multiply") { rn = n1 * n2; rd = d1 * d2; }
        else { rn = n1 * d2; rd = d1 * n2; }
        if (rd < 0) { rn = -rn; rd = -rd; }
        const g = gcd(rn, rd) || 1;
        const sn = rn / g, sd = rd / g;
        const decimal = sn / sd;
        const whole = Math.trunc(sn / sd);
        const rem = Math.abs(sn % sd);
        const mixed = sd === 1 ? `${sn}` :
          whole !== 0 && rem !== 0 ? `${whole} ${rem}/${sd}` : `${sn}/${sd}`;
        const symbol = { add: "+", subtract: "−", multiply: "×", divide: "÷" }[v.op];
        return {
          rows: [
            { label: "Simplified result", value: sd === 1 ? `${sn}` : `${sn}/${sd}` },
            { label: "Mixed number", value: mixed },
            { label: "Decimal", value: fmt(decimal, 6) },
            { label: "Percentage", value: pct(decimal * 100, 2) },
          ],
          success: `${n1}/${d1} ${symbol} ${n2}/${d2} = ${sd === 1 ? sn : `${sn}/${sd}`}`,
          note: g > 1 ? `Simplified by dividing top and bottom by ${g}.` : "Already in its simplest form.",
        };
      }}
    />
  );
}

function QuadraticSolver() {
  return (
    <Calc
      id="quadratic"
      fields={[
        { key: "a", label: "a (x² coefficient)", def: "1" },
        { key: "b", label: "b (x coefficient)", def: "-5" },
        { key: "c", label: "c (constant)", def: "6" },
      ]}
      compute={(n) => {
        const a = n("a"), b = n("b"), c = n("c");
        if (a === 0) return bad("a cannot be zero — that would be a linear equation, not quadratic.");
        const disc = b * b - 4 * a * c;
        const vertexX = -b / (2 * a);
        const vertexY = a * vertexX * vertexX + b * vertexX + c;
        let roots, kind;
        if (disc > 0) {
          const sq = Math.sqrt(disc);
          roots = [`x₁ = ${fmt((-b + sq) / (2 * a), 6)}`, `x₂ = ${fmt((-b - sq) / (2 * a), 6)}`];
          kind = "Two distinct real roots";
        } else if (disc === 0) {
          roots = [`x = ${fmt(vertexX, 6)} (repeated)`];
          kind = "One repeated real root";
        } else {
          const real = -b / (2 * a);
          const imag = Math.sqrt(-disc) / (2 * Math.abs(a));
          roots = [`x₁ = ${fmt(real, 6)} + ${fmt(imag, 6)}i`, `x₂ = ${fmt(real, 6)} − ${fmt(imag, 6)}i`];
          kind = "Two complex roots (no real solutions)";
        }
        return {
          rows: [
            { label: "Discriminant (b² − 4ac)", value: fmt(disc, 6) },
            { label: "Root type", value: kind },
            ...roots.map((r, i) => ({ label: `Root ${i + 1}`, value: r.replace(/^x[₁₂] = /, "") })),
            { label: "Vertex", value: `(${fmt(vertexX, 4)}, ${fmt(vertexY, 4)})` },
            { label: "Axis of symmetry", value: `x = ${fmt(vertexX, 4)}` },
            { label: "Opens", value: a > 0 ? "Upwards ∪" : "Downwards ∩" },
          ],
          success: `${fmt(a, 4)}x² ${b < 0 ? "−" : "+"} ${fmt(Math.abs(b), 4)}x ${c < 0 ? "−" : "+"} ${fmt(Math.abs(c), 4)} = 0  →  ${roots.join(",  ")}`,
        };
      }}
      note="Uses the quadratic formula x = (−b ± √(b² − 4ac)) ÷ 2a."
    />
  );
}

function isPrimeInt(n) {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}

function PrimeChecker() {
  return (
    <Calc
      id="prime"
      fields={[
        { key: "n", label: "Whole number to check", def: "97", min: "0", placeholder: "e.g. 97" },
      ]}
      compute={(n) => {
        const value = n("n");
        if (!Number.isInteger(value) || value < 0) return bad("Enter a whole number of 0 or more.");
        if (value > 1e12) return bad("Please keep the number at or below 1,000,000,000,000 so the check stays instant.");
        const prime = isPrimeInt(value);
        // Prime factorisation + divisor count.
        let rest = value;
        const factors = [];
        let divisorCount = 1;
        for (let p = 2; p * p <= rest; p += p === 2 ? 1 : 2) {
          if (rest % p === 0) {
            let exp = 0;
            while (rest % p === 0) { rest /= p; exp += 1; }
            factors.push(exp > 1 ? `${p}^${exp}` : `${p}`);
            divisorCount *= exp + 1;
          }
        }
        if (rest > 1) { factors.push(`${rest}`); divisorCount *= 2; }
        let next = value + 1;
        while (!isPrimeInt(next)) next += 1;
        let prev = value - 1;
        while (prev >= 2 && !isPrimeInt(prev)) prev -= 1;
        return {
          rows: [
            { label: "Prime?", value: value < 2 ? "Neither" : prime ? "Yes ✓" : "No (composite)" },
            { label: "Prime factorisation", value: value < 2 ? "—" : factors.join(" × ") },
            { label: "Number of divisors", value: value === 0 ? "Infinite" : divisorCount },
            { label: "Next prime", value: next.toLocaleString() },
            { label: "Previous prime", value: prev >= 2 ? prev.toLocaleString() : "—" },
            { label: "Even or odd", value: value % 2 === 0 ? "Even" : "Odd" },
          ],
          success: prime ? `✓ ${value.toLocaleString()} is a prime number.` : undefined,
          note: value < 2 ? "0 and 1 are neither prime nor composite by definition." :
            prime ? "It has exactly two divisors: 1 and itself." :
            `${value.toLocaleString()} = ${factors.join(" × ")}, so it is composite.`,
        };
      }}
    />
  );
}

const ROMAN_TABLE = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
  [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

function toRoman(n) {
  let out = "";
  let rest = n;
  for (const [value, symbol] of ROMAN_TABLE) {
    while (rest >= value) { out += symbol; rest -= value; }
  }
  return out;
}

function RomanNumeralConverter() {
  const [decimal, setDecimal] = useState("2026");
  const [roman, setRoman] = useState("MMXXVI");
  const [error, setError] = useState("");

  const fromDecimal = (value) => {
    setDecimal(value);
    if (value.trim() === "") { setRoman(""); setError(""); return; }
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 3999) {
      setRoman("");
      setError("Roman numerals cover whole numbers from 1 to 3,999.");
      return;
    }
    setError("");
    setRoman(toRoman(n));
  };

  const fromRoman = (value) => {
    const clean = value.toUpperCase().replace(/[^IVXLCDM]/g, "");
    setRoman(clean);
    if (!clean) { setDecimal(""); setError(""); return; }
    const values = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    let total = 0;
    for (let i = 0; i < clean.length; i += 1) {
      const cur = values[clean[i]];
      const next = values[clean[i + 1]] || 0;
      total += cur < next ? -cur : cur;
    }
    if (total < 1 || total > 3999 || toRoman(total) !== clean) {
      setDecimal("");
      setError(`"${clean}" is not a standard Roman numeral (e.g. IIII should be IV).`);
      return;
    }
    setError("");
    setDecimal(String(total));
  };

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="roman-decimal">Decimal number (1–3,999)</label>
          <input
            id="roman-decimal" type="number" min="1" max="3999" value={decimal}
            placeholder="e.g. 2026" onChange={(e) => fromDecimal(e.target.value)}
          />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="roman-numeral">Roman numeral</label>
          <input
            id="roman-numeral" type="text" value={roman} placeholder="e.g. MMXXVI"
            autoCapitalize="characters" onChange={(e) => fromRoman(e.target.value)}
          />
        </div>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {decimal && roman && !error && (
        <div className="output-box" style={{ textAlign: "center", fontSize: "1.35rem", fontWeight: 800 }}>
          {Number(decimal).toLocaleString()} = {roman}
        </div>
      )}
      <div className="btn-row">
        <CopyButton text={roman} label="Copy Roman" />
        <CopyButton text={decimal} label="Copy number" />
      </div>
      <p className="hint">I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1,000. A smaller symbol before a bigger one subtracts (IV = 4, IX = 9, XL = 40).</p>
    </div>
  );
}

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const SCALES = ["", " thousand", " million", " billion"];

function threeDigitsToWords(n) {
  const parts = [];
  if (n >= 100) parts.push(`${ONES[Math.floor(n / 100)]} hundred`);
  const rest = n % 100;
  if (rest >= 20) {
    parts.push(TENS[Math.floor(rest / 10)] + (rest % 10 ? `-${ONES[rest % 10]}` : ""));
  } else if (rest > 0) {
    parts.push(ONES[rest]);
  }
  return parts.join(" ");
}

function integerToWords(n) {
  if (n === 0) return "zero";
  const groups = [];
  let rest = n;
  let scale = 0;
  while (rest > 0) {
    const group = rest % 1000;
    if (group > 0) groups.unshift(threeDigitsToWords(group) + SCALES[scale]);
    rest = Math.floor(rest / 1000);
    scale += 1;
  }
  return groups.join(" ");
}

const ORDINAL_EXCEPTIONS = {
  one: "first", two: "second", three: "third", five: "fifth", eight: "eighth",
  nine: "ninth", twelve: "twelfth", twenty: "twentieth", thirty: "thirtieth",
  forty: "fortieth", fifty: "fiftieth", sixty: "sixtieth", seventy: "seventieth",
  eighty: "eightieth", ninety: "ninetieth",
};

function NumberToWords() {
  return (
    <Calc
      id="number-words"
      fields={[
        { key: "value", label: "Number (up to 999,999,999,999)", type: "text", def: "1234567", placeholder: "e.g. 1234.56" },
        {
          key: "format", label: "Format", type: "select", def: "plain",
          options: [["plain", "Plain words"], ["ordinal", "Ordinal (first, second…)"]],
        },
      ]}
      compute={(n, v) => {
        const raw = String(v.value).trim().replace(/,/g, "");
        if (!/^-?\d+(\.\d+)?$/.test(raw)) return bad("Enter a number like 1234 or 1234.56 (commas are fine).");
        const negative = raw.startsWith("-");
        const [intPart, decPart] = raw.replace("-", "").split(".");
        const intValue = Number(intPart);
        if (intValue > 999999999999) return bad("This tool supports numbers up to 999,999,999,999 (just under one trillion).");
        if (v.format === "ordinal" && decPart) return bad("Ordinal format works with whole numbers only — remove the decimal part.");
        let words = integerToWords(intValue);
        if (decPart) {
          words += ` point ${[...decPart].map((d) => ONES[Number(d)]).join(" ")}`;
        }
        if (v.format === "ordinal") {
          const tokens = words.split(" ");
          let last = tokens[tokens.length - 1];
          if (last.includes("-")) {
            const [a, b] = last.split("-");
            last = `${a}-${ORDINAL_EXCEPTIONS[b] || `${b}th`}`;
          } else {
            last = ORDINAL_EXCEPTIONS[last] || `${last}th`;
          }
          tokens[tokens.length - 1] = last;
          words = tokens.join(" ");
        }
        const full = `${negative && (intValue > 0 || decPart) ? "negative " : ""}${words}`;
        const capitalised = full.charAt(0).toUpperCase() + full.slice(1);
        return {
          rows: [
            { label: "In words", value: capitalised },
            { label: "Number", value: Number(raw).toLocaleString("en-US", { maximumFractionDigits: 10 }) },
          ],
          success: capitalised,
          note: "Useful for writing cheques, contracts and amounts in words. Decimals are read digit by digit after “point”.",
        };
      }}
    />
  );
}

function BinaryHexConverter() {
  const [values, setValues] = useState({ dec: "255", bin: "11111111", hex: "FF", oct: "377" });
  const [error, setError] = useState("");
  const bases = [
    ["dec", "Decimal (base 10)", /^-?\d+$/, 10n],
    ["bin", "Binary (base 2)", /^-?[01]+$/, 2n],
    ["hex", "Hexadecimal (base 16)", /^-?[0-9a-fA-F]+$/, 16n],
    ["oct", "Octal (base 8)", /^-?[0-7]+$/, 8n],
  ];

  const update = (key, raw) => {
    const cleaned = key === "hex" ? raw.toUpperCase() : raw;
    if (cleaned.trim() === "" || cleaned.trim() === "-") {
      setValues({ dec: "", bin: "", hex: "", oct: "", [key]: cleaned });
      setError("");
      return;
    }
    const [, label, pattern, base] = bases.find(([k]) => k === key);
    const trimmed = cleaned.trim();
    if (!pattern.test(trimmed)) {
      setValues((v) => ({ ...v, [key]: cleaned }));
      setError(`That is not a valid ${label.split(" (")[0].toLowerCase()} number.`);
      return;
    }
    const negative = trimmed.startsWith("-");
    const digits = negative ? trimmed.slice(1) : trimmed;
    let value = 0n;
    for (const ch of digits) value = value * base + BigInt(parseInt(ch, 16));
    if (negative) value = -value;
    const sign = value < 0n ? "-" : "";
    const abs = value < 0n ? -value : value;
    setError("");
    setValues({
      dec: value.toString(10),
      bin: sign + abs.toString(2),
      hex: sign + abs.toString(16).toUpperCase(),
      oct: sign + abs.toString(8),
      [key]: cleaned,
    });
  };

  return (
    <div className="widget">
      <div className="row">
        {bases.map(([key, label]) => (
          <div className="grow" key={key}>
            <label className="field-label" htmlFor={`base-${key}`}>{label}</label>
            <input
              id={`base-${key}`} type="text" value={values[key]}
              autoCapitalize="characters" spellCheck={false}
              placeholder={key === "dec" ? "255" : key === "bin" ? "11111111" : key === "hex" ? "FF" : "377"}
              onChange={(e) => update(key, e.target.value)}
              style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}
            />
          </div>
        ))}
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {!error && values.dec && (
        <div className="output-box mono" aria-live="polite">
          {values.dec} (dec) = {values.bin} (bin) = 0x{values.hex.replace("-", "")} (hex) = {values.oct} (oct)
        </div>
      )}
      <div className="btn-row">
        <CopyButton text={values.dec} label="Copy decimal" />
        <CopyButton text={values.bin} label="Copy binary" />
        <CopyButton text={values.hex} label="Copy hex" />
        <CopyButton text={values.oct} label="Copy octal" />
      </div>
      <p className="hint">Type in any box and the other three update instantly. Very large integers are handled exactly; negatives use sign-and-magnitude.</p>
    </div>
  );
}

/* ───────────────────── scientific calculator ─────────────────────
   Hand-written recursive-descent parser — no eval / Function.      */

function evaluateExpression(input, degrees, ans) {
  const src = input.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-")
    .replace(/π/g, "pi").replace(/√/g, "sqrt");
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i += 1; continue; }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      let dots = 0;
      while (j < src.length && /[0-9.]/.test(src[j])) {
        if (src[j] === ".") dots += 1;
        j += 1;
      }
      if (dots > 1) throw new Error("A number can only have one decimal point.");
      tokens.push({ type: "num", value: parseFloat(src.slice(i, j)) });
      i = j;
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let j = i;
      while (j < src.length && /[a-zA-Z]/.test(src[j])) j += 1;
      tokens.push({ type: "name", value: src.slice(i, j).toLowerCase() });
      i = j;
      continue;
    }
    if ("+-*/^%!(),".includes(ch)) {
      tokens.push({ type: ch });
      i += 1;
      continue;
    }
    throw new Error(`Unexpected character "${ch}".`);
  }
  if (tokens.length === 0) throw new Error("Enter an expression first.");

  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];
  const toRad = (x) => (degrees ? (x * Math.PI) / 180 : x);
  const fromRad = (x) => (degrees ? (x * 180) / Math.PI : x);
  const FUNCTIONS = {
    sin: (x) => Math.sin(toRad(x)), cos: (x) => Math.cos(toRad(x)),
    tan: (x) => Math.tan(toRad(x)),
    asin: (x) => fromRad(Math.asin(x)), acos: (x) => fromRad(Math.acos(x)),
    atan: (x) => fromRad(Math.atan(x)),
    log: (x) => Math.log10(x), ln: (x) => Math.log(x),
    sqrt: (x) => Math.sqrt(x), abs: (x) => Math.abs(x), exp: (x) => Math.exp(x),
  };

  function parseExpr() {
    let value = parseTerm();
    while (peek() && (peek().type === "+" || peek().type === "-")) {
      const op = next().type;
      const rhs = parseTerm();
      value = op === "+" ? value + rhs : value - rhs;
    }
    return value;
  }
  function parseTerm() {
    let value = parseUnary();
    for (;;) {
      const t = peek();
      if (!t) break;
      if (t.type === "*" || t.type === "/") {
        next();
        const rhs = parseUnary();
        if (t.type === "/" && rhs === 0) throw new Error("Cannot divide by zero.");
        value = t.type === "*" ? value * rhs : value / rhs;
      } else if (t.type === "num" || t.type === "name" || t.type === "(") {
        value *= parseUnary(); // implicit multiplication: 2pi, 3(4+1)
      } else break;
    }
    return value;
  }
  function parseUnary() {
    const t = peek();
    if (t && t.type === "+") { next(); return parseUnary(); }
    if (t && t.type === "-") { next(); return -parseUnary(); }
    return parsePower();
  }
  function parsePower() {
    const base = parsePostfix();
    if (peek() && peek().type === "^") {
      next();
      return Math.pow(base, parseUnary());
    }
    return base;
  }
  function parsePostfix() {
    let value = parsePrimary();
    for (;;) {
      const t = peek();
      if (t && t.type === "%") { next(); value /= 100; }
      else if (t && t.type === "!") {
        next();
        if (!Number.isInteger(value) || value < 0 || value > 170) {
          throw new Error("Factorial (!) needs a whole number from 0 to 170.");
        }
        let f = 1;
        for (let k = 2; k <= value; k += 1) f *= k;
        value = f;
      } else break;
    }
    return value;
  }
  function parsePrimary() {
    const t = next();
    if (!t) throw new Error("Expression ends unexpectedly.");
    if (t.type === "num") return t.value;
    if (t.type === "(") {
      const value = parseExpr();
      if (!peek() || peek().type !== ")") throw new Error("Missing closing bracket ).");
      next();
      return value;
    }
    if (t.type === "name") {
      if (t.value === "pi") return Math.PI;
      if (t.value === "e") return Math.E;
      if (t.value === "ans") {
        if (!Number.isFinite(ans)) throw new Error("ANS is empty — calculate something first.");
        return ans;
      }
      const fn = FUNCTIONS[t.value];
      if (!fn) throw new Error(`Unknown function "${t.value}". Try sin, cos, tan, log, ln or sqrt.`);
      if (!peek() || peek().type !== "(") throw new Error(`${t.value} needs brackets, e.g. ${t.value}(30).`);
      next();
      const arg = parseExpr();
      if (!peek() || peek().type !== ")") throw new Error(`Missing closing bracket after ${t.value}(…`);
      next();
      return fn(arg);
    }
    throw new Error(`Unexpected "${t.type}" in the expression.`);
  }

  const result = parseExpr();
  if (pos < tokens.length) throw new Error("Could not understand the whole expression — check brackets and operators.");
  if (Number.isNaN(result)) throw new Error("That calculation is undefined (for example √ of a negative, or log of 0 or less).");
  if (!Number.isFinite(result)) throw new Error("Result is too large to display.");
  return result;
}

function ScientificCalculator() {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState("");
  const [error, setError] = useState("");
  const [degrees, setDegrees] = useState(true);
  const [ans, setAns] = useState(NaN);

  const evaluate = (expression = expr) => {
    if (!expression.trim()) { setError("Enter an expression first, e.g. 2×(3+4)^2"); return; }
    try {
      const value = evaluateExpression(expression, degrees, ans);
      const shown = trimNum(Number(value.toPrecision(12)));
      setResult(shown);
      setAns(value);
      setHistory(`${expression} =`);
      setError("");
    } catch (e) {
      setError(e.message);
      setResult(null);
    }
  };

  const press = (key) => {
    setError("");
    if (key === "C") { setExpr(""); setResult(null); setHistory(""); return; }
    if (key === "⌫") { setExpr((e) => e.slice(0, -1)); return; }
    if (key === "=") { evaluate(); return; }
    if (key === "DEG" || key === "RAD") { setDegrees((d) => !d); return; }
    const insert = {
      "sin": "sin(", "cos": "cos(", "tan": "tan(", "log": "log(", "ln": "ln(",
      "√": "sqrt(", "x²": "^2", "ANS": "ANS",
    }[key] ?? key;
    setExpr((e) => e + insert);
  };

  const keys = [
    "C", "⌫", "(", ")", "÷",
    "sin", "cos", "tan", "log", "ln",
    "√", "^", "%", "π", "e",
    "7", "8", "9", "×", "−",
    "4", "5", "6", "+", "ANS",
    "1", "2", "3", ".", "=",
    "0", "!", "x²", degrees ? "DEG" : "RAD", "00",
  ];

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="sci-expr">
          Expression <span className="hint">({degrees ? "degrees" : "radians"} mode — tap {degrees ? "DEG" : "RAD"} to switch)</span>
        </label>
        <input
          id="sci-expr" type="text" value={expr} spellCheck={false}
          placeholder="e.g. sin(30) + 2×(3+4)^2"
          onChange={(e) => setExpr(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") evaluate(); }}
          style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "1.1rem" }}
        />
        {history && <div className="char-count">{history}</div>}
      </div>
      <div className="output-box mono" aria-live="polite" style={{ textAlign: "right", fontSize: "1.6rem", fontWeight: 800 }}>
        {result ?? <span className="hint">0</span>}
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }} role="group" aria-label="Calculator keypad">
        {keys.map((key) => (
          <button
            key={key} type="button"
            className={`btn small${key === "=" ? "" : " secondary"}`}
            aria-label={key === "⌫" ? "Backspace" : key === "C" ? "Clear" : key}
            onClick={() => press(key)}
            style={{ padding: "12px 4px", fontSize: "1rem" }}
          >
            {key}
          </button>
        ))}
      </div>
      <div className="btn-row">
        <CopyButton text={result ?? ""} label="Copy result" />
        <button
          type="button" className="btn secondary small"
          onClick={() => { if (result !== null) setExpr(result); }}
          disabled={result === null}
        >
          Use result as new expression
        </button>
      </div>
      <p className="hint">Supports + − × ÷, powers (^), brackets, %, factorial (!), sin/cos/tan, log (base 10), ln, sqrt, π, e and ANS. You can also type with your keyboard and press Enter.</p>
    </div>
  );
}

/* ════════════════════════ HEALTH TOOLS ════════════════════════ */

function CalorieCalculator() {
  return (
    <Calc
      id="calorie"
      fields={[
        {
          key: "sex", label: "Sex", type: "select", def: "male",
          options: [["male", "Male"], ["female", "Female"]],
        },
        { key: "age", label: "Age (years)", def: "30", min: "0" },
        { key: "weight", label: "Weight (kg)", def: "70", min: "0" },
        { key: "height", label: "Height (cm)", def: "175", min: "0" },
        {
          key: "activity", label: "Activity level", type: "select", def: "1.55",
          options: [
            ["1.2", "Sedentary (desk job, little exercise)"],
            ["1.375", "Lightly active (1–3 days/week)"],
            ["1.55", "Moderately active (3–5 days/week)"],
            ["1.725", "Very active (6–7 days/week)"],
            ["1.9", "Athlete / physical job"],
          ],
        },
      ]}
      compute={(n, v) => {
        const age = n("age"), weight = n("weight"), height = n("height"), factor = num(v.activity);
        if (!(age > 0 && age < 120)) return bad("Enter an age between 1 and 119.");
        if (!(weight > 0) || !(height > 0)) return bad("Weight and height must be above zero.");
        const bmr = 10 * weight + 6.25 * height - 5 * age + (v.sex === "male" ? 5 : -161);
        const tdee = bmr * factor;
        const round10 = (x) => Math.round(x / 10) * 10;
        return {
          rows: [
            { label: "BMR (calories at rest)", value: `${fmt(round10(bmr), 0)} kcal` },
            { label: "Maintenance (TDEE)", value: `${fmt(round10(tdee), 0)} kcal` },
            { label: "Mild weight loss (−250)", value: `${fmt(round10(tdee - 250), 0)} kcal` },
            { label: "Weight loss (−500)", value: `${fmt(round10(tdee - 500), 0)} kcal` },
            { label: "Mild weight gain (+250)", value: `${fmt(round10(tdee + 250), 0)} kcal` },
            { label: "Weight gain (+500)", value: `${fmt(round10(tdee + 500), 0)} kcal` },
          ],
          note: "BMR uses the Mifflin-St Jeor equation; TDEE multiplies it by your activity level. A 500 kcal/day deficit ≈ 0.45 kg/week. This is general guidance, not medical advice — avoid going below 1,200 kcal/day without professional supervision.",
        };
      }}
    />
  );
}

function WaterIntakeCalculator() {
  return (
    <Calc
      id="water-intake"
      fields={[
        { key: "weight", label: "Body weight (kg)", def: "70", min: "0" },
        {
          key: "activity", label: "Activity level", type: "select", def: "35",
          options: [
            ["30", "Sedentary (30 ml per kg)"],
            ["35", "Moderately active (35 ml per kg)"],
            ["40", "Very active / sport (40 ml per kg)"],
          ],
        },
        {
          key: "climate", label: "Climate", type: "select", def: "0",
          options: [
            ["0", "Mild / indoor"],
            ["500", "Hot weather (+500 ml)"],
            ["1000", "Very hot / outdoor work (+1,000 ml)"],
          ],
        },
      ]}
      compute={(n, v) => {
        const weight = n("weight");
        if (!(weight > 0)) return bad("Enter your body weight in kilograms.");
        const ml = weight * num(v.activity) + num(v.climate);
        return {
          rows: [
            { label: "Water per day", value: `${fmt(ml / 1000, 2)} litres` },
            { label: "In millilitres", value: `${fmt(ml, 0)} ml` },
            { label: "Glasses (250 ml)", value: fmt(ml / 250, 1) },
            { label: "Bottles (500 ml)", value: fmt(ml / 500, 1) },
            { label: "US cups (237 ml)", value: fmt(ml / 237, 1) },
          ],
          note: "A general guide based on body weight, activity and climate. Food also provides water, and needs rise with illness, pregnancy and breastfeeding — follow your doctor's advice for medical conditions.",
        };
      }}
    />
  );
}

function IdealWeightCalculator() {
  return (
    <Calc
      id="ideal-weight"
      fields={[
        {
          key: "sex", label: "Sex", type: "select", def: "male",
          options: [["male", "Male"], ["female", "Female"]],
        },
        { key: "height", label: "Height (cm)", def: "175", min: "0" },
      ]}
      compute={(n, v) => {
        const heightCm = n("height");
        if (!(heightCm > 50 && heightCm < 280)) return bad("Enter a height in centimetres, e.g. 175.");
        const inchesOver5ft = heightCm / 2.54 - 60;
        const male = v.sex === "male";
        const formulas = [
          ["Devine", (male ? 50 : 45.5) + 2.3 * inchesOver5ft],
          ["Robinson", (male ? 52 : 49) + 1.9 * inchesOver5ft],
          ["Miller", (male ? 56.2 : 53.1) + 1.41 * inchesOver5ft],
          ["Hamwi", (male ? 48 : 45.5) + 2.7 * inchesOver5ft],
        ];
        const meters = heightCm / 100;
        const healthyMin = 18.5 * meters * meters;
        const healthyMax = 24.9 * meters * meters;
        const average = formulas.reduce((a, [, x]) => a + x, 0) / formulas.length;
        return {
          rows: [
            ...formulas.map(([name, kg]) => ({ label: `${name} formula`, value: `${fmt(kg, 1)} kg` })),
            { label: "Average of formulas", value: `${fmt(average, 1)} kg` },
            { label: "Healthy BMI range", value: `${fmt(healthyMin, 1)} – ${fmt(healthyMax, 1)} kg` },
          ],
          note: "These classic formulas estimate a reference weight from height only — they don't account for muscle, frame or body composition. The healthy BMI range (18.5–24.9) is usually the more useful guide.",
        };
      }}
    />
  );
}

/* ════════════════════════ CONVERTERS ════════════════════════ */

function PairConverter({ id, aLabel, bLabel, aUnit, bUnit, toB, toA, initialA, tableValues, formula }) {
  const [a, setA] = useState(String(initialA));
  const [b, setB] = useState(() => trimNum(toB(initialA)));

  const change = (side, value) => {
    if (side === "a") {
      setA(value);
      const n = num(value);
      setB(value.trim() === "" || !Number.isFinite(n) ? "" : trimNum(toB(n)));
    } else {
      setB(value);
      const n = num(value);
      setA(value.trim() === "" || !Number.isFinite(n) ? "" : trimNum(toA(n)));
    }
  };

  const aNum = num(a), bNum = num(b);
  const valid = Number.isFinite(aNum) && Number.isFinite(bNum) && a.trim() !== "";

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor={`${id}-a`}>{aLabel}</label>
          <input
            id={`${id}-a`} type="number" step="any" value={a}
            onChange={(e) => change("a", e.target.value)}
          />
        </div>
        <span aria-hidden="true" style={{ fontWeight: 800, paddingBottom: 12 }}>=</span>
        <div className="grow">
          <label className="field-label" htmlFor={`${id}-b`}>{bLabel}</label>
          <input
            id={`${id}-b`} type="number" step="any" value={b}
            onChange={(e) => change("b", e.target.value)}
          />
        </div>
      </div>
      {valid ? (
        <div className="output-box" aria-live="polite" style={{ textAlign: "center", fontSize: "1.3rem", fontWeight: 800 }}>
          {fmt(aNum, 6)} {aUnit} = {fmt(bNum, 6)} {bUnit}
        </div>
      ) : (
        <p className="hint">Type a value in either box — the other side converts instantly.</p>
      )}
      <div className="btn-row">
        <CopyButton text={valid ? `${trimNum(aNum)} ${aUnit} = ${trimNum(bNum)} ${bUnit}` : ""} label="Copy conversion" />
        <button
          type="button" className="btn secondary small"
          onClick={() => change("a", b)} disabled={!valid}
        >
          ⇄ Swap values
        </button>
      </div>
      <div>
        <label className="field-label">Quick reference</label>
        <div className="output-box mono">
          {tableValues.map((v) => `${fmt(v, 4)} ${aUnit} = ${fmt(toB(v), 4)} ${bUnit}`).join("\n")}
        </div>
      </div>
      <p className="hint">{formula}</p>
    </div>
  );
}

function KgToLbs() {
  return (
    <PairConverter
      id="kg-lbs" aLabel="Kilograms (kg)" bLabel="Pounds (lb)" aUnit="kg" bUnit="lb"
      toB={(kg) => kg * 2.2046226218} toA={(lb) => lb / 2.2046226218}
      initialA={70} tableValues={[1, 5, 10, 25, 50, 70, 100]}
      formula="Formula: pounds = kilograms × 2.20462. One pound is exactly 0.45359237 kg."
    />
  );
}

function CmToInches() {
  return (
    <PairConverter
      id="cm-inches" aLabel="Centimetres (cm)" bLabel="Inches (in)" aUnit="cm" bUnit="in"
      toB={(cm) => cm / 2.54} toA={(inch) => inch * 2.54}
      initialA={175} tableValues={[1, 10, 30, 100, 150, 175, 180]}
      formula="Formula: inches = centimetres ÷ 2.54. One inch is exactly 2.54 cm (12 inches = 1 foot)."
    />
  );
}

function CelsiusToFahrenheit() {
  return (
    <PairConverter
      id="celsius-fahrenheit" aLabel="Celsius (°C)" bLabel="Fahrenheit (°F)" aUnit="°C" bUnit="°F"
      toB={(c) => (c * 9) / 5 + 32} toA={(f) => ((f - 32) * 5) / 9}
      initialA={37} tableValues={[-40, 0, 10, 20, 25, 30, 37, 100]}
      formula="Formula: °F = °C × 9/5 + 32. Water freezes at 0°C (32°F), body temperature is about 37°C (98.6°F), and water boils at 100°C (212°F)."
    />
  );
}

function KmToMiles() {
  return (
    <PairConverter
      id="km-miles" aLabel="Kilometres (km)" bLabel="Miles (mi)" aUnit="km" bUnit="mi"
      toB={(km) => km * 0.6213711922} toA={(mi) => mi / 0.6213711922}
      initialA={100} tableValues={[1, 5, 10, 42.195, 50, 100, 500]}
      formula="Formula: miles = kilometres × 0.62137. A marathon is 42.195 km ≈ 26.2 miles."
    />
  );
}

function UnitSelectConverter({ id, units, initialValue, initialFrom, initialTo, note, tableValues }) {
  const [value, setValue] = useState(String(initialValue));
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const factorOf = (key) => units.find(([k]) => k === key)[2];
  const labelOf = (key) => units.find(([k]) => k === key)[1];
  const convert = (v, f, t) => (v * factorOf(f)) / factorOf(t);

  const v = num(value);
  const valid = Number.isFinite(v) && value.trim() !== "";
  const result = valid ? convert(v, from, to) : NaN;

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor={`${id}-value`}>Value</label>
          <input
            id={`${id}-value`} type="number" step="any" value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor={`${id}-from`}>From</label>
          <select id={`${id}-from`} value={from} onChange={(e) => setFrom(e.target.value)}>
            {units.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
        <button
          type="button" className="btn secondary" aria-label="Swap units"
          onClick={() => { setFrom(to); setTo(from); }}
        >
          ⇄ Swap
        </button>
        <div className="grow">
          <label className="field-label" htmlFor={`${id}-to`}>To</label>
          <select id={`${id}-to`} value={to} onChange={(e) => setTo(e.target.value)}>
            {units.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
      </div>
      {valid ? (
        <>
          <div className="output-box" aria-live="polite" style={{ textAlign: "center", fontSize: "1.3rem", fontWeight: 800 }}>
            {fmt(v, 6)} {labelOf(from)} = {fmt(result, 8)} {labelOf(to)}
          </div>
          <div>
            <label className="field-label">Same amount in every unit</label>
            <ResultGrid rows={units.map(([key, label]) => ({
              label,
              value: fmt(convert(v, from, key), 6),
            }))} />
          </div>
          <div>
            <label className="field-label">Quick reference ({labelOf(from)} → {labelOf(to)})</label>
            <div className="output-box mono">
              {tableValues.map((x) => `${fmt(x, 4)} ${labelOf(from)} = ${fmt(convert(x, from, to), 6)} ${labelOf(to)}`).join("\n")}
            </div>
          </div>
        </>
      ) : (
        <p className="hint">Enter a value and choose units to convert instantly.</p>
      )}
      <div className="btn-row">
        <CopyButton text={valid ? trimNum(result) : ""} label="Copy result" />
      </div>
      <p className="hint">{note}</p>
    </div>
  );
}

function DataStorageConverter() {
  return (
    <UnitSelectConverter
      id="data-storage"
      units={[
        ["bit", "Bits (bit)", 1 / 8],
        ["B", "Bytes (B)", 1],
        ["KB", "Kilobytes (KB)", 1e3],
        ["MB", "Megabytes (MB)", 1e6],
        ["GB", "Gigabytes (GB)", 1e9],
        ["TB", "Terabytes (TB)", 1e12],
        ["PB", "Petabytes (PB)", 1e15],
        ["KiB", "Kibibytes (KiB)", 1024],
        ["MiB", "Mebibytes (MiB)", 1024 ** 2],
        ["GiB", "Gibibytes (GiB)", 1024 ** 3],
        ["TiB", "Tebibytes (TiB)", 1024 ** 4],
      ]}
      initialValue={1} initialFrom="GB" initialTo="MB"
      tableValues={[1, 2, 5, 10, 100, 1000]}
      note="Decimal units (KB, MB, GB) use powers of 1,000 — how drive makers label capacity. Binary units (KiB, MiB, GiB) use powers of 1,024 — how operating systems often measure. That difference is why a “500 GB” drive shows as about 465 GiB."
    />
  );
}

function TimeUnitConverter() {
  return (
    <UnitSelectConverter
      id="time-unit"
      units={[
        ["ms", "Milliseconds", 0.001],
        ["s", "Seconds", 1],
        ["min", "Minutes", 60],
        ["h", "Hours", 3600],
        ["day", "Days", 86400],
        ["week", "Weeks", 604800],
        ["month", "Months (avg)", 2629746],
        ["year", "Years (avg)", 31556952],
      ]}
      initialValue={90} initialFrom="min" initialTo="h"
      tableValues={[1, 5, 10, 30, 60, 100, 1000]}
      note="Months and years use calendar averages (1 year = 365.25 days, 1 month = 1/12 of that), since real months vary from 28 to 31 days."
    />
  );
}

/* ════════════════════════ REGISTRY (45 tools) ════════════════════════ */

export const widgetsA = {
  "reverse-text": ReverseText,
  "remove-extra-spaces": RemoveExtraSpaces,
  "find-and-replace": FindAndReplace,
  "sort-lines-alphabetically": SortLines,
  "extract-emails": ExtractEmails,
  "extract-urls": ExtractUrls,
  "remove-punctuation": RemovePunctuation,
  "morse-code-converter": MorseConverter,
  "text-to-binary": TextToBinary,
  "binary-to-text": BinaryToText,
  "caesar-cipher": CaesarCipher,
  "palindrome-checker": PalindromeChecker,
  "character-counter": CharacterCounter,
  "gpa-calculator": GpaCalculator,
  "grade-calculator": GradeCalculator,
  "salary-calculator": SalaryCalculator,
  "sales-tax-calculator": SalesTaxCalculator,
  "profit-margin-calculator": ProfitMarginCalculator,
  "roi-calculator": RoiCalculator,
  "mortgage-calculator": MortgageCalculator,
  "simple-interest-calculator": SimpleInterestCalculator,
  "date-difference-calculator": DateDifferenceCalculator,
  "time-calculator": TimeCalculator,
  "area-calculator": AreaCalculator,
  "fraction-calculator": FractionCalculator,
  "quadratic-equation-solver": QuadraticSolver,
  "prime-number-checker": PrimeChecker,
  "roman-numeral-converter": RomanNumeralConverter,
  "number-to-words": NumberToWords,
  "binary-hex-converter": BinaryHexConverter,
  "scientific-calculator": ScientificCalculator,
  "zakat-calculator": ZakatCalculator,
  "savings-goal-calculator": SavingsGoalCalculator,
  "inflation-calculator": InflationCalculator,
  "stock-average-calculator": StockAverageCalculator,
  "crypto-profit-calculator": CryptoProfitCalculator,
  "calorie-calculator": CalorieCalculator,
  "water-intake-calculator": WaterIntakeCalculator,
  "ideal-weight-calculator": IdealWeightCalculator,
  "kg-to-lbs-converter": KgToLbs,
  "cm-to-inches-converter": CmToInches,
  "celsius-to-fahrenheit-converter": CelsiusToFahrenheit,
  "km-to-miles-converter": KmToMiles,
  "data-storage-converter": DataStorageConverter,
  "time-unit-converter": TimeUnitConverter,
};
