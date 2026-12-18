"use client";

// ─────────────────────────────────────────────────────────────
// HamzixTech Studio — widgets final C (17 tools)
// Developer, Pakistan, Islamic, productivity and HamzixTech
// quote tools. Zero-cost and client-side. The Urdu OCR tool
// loads Tesseract.js from a free CDN on demand (same pattern
// as widgets-gap.js); everything else runs fully offline in
// the browser. No dangerouslySetInnerHTML, no eval — the
// Markdown preview is a hand-written parser that renders
// React elements and whitelists link/image URLs.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from "react";

/* ───────────────────────── shared helpers ───────────────────────── */

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};
function fmt(n, digits = 2) {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", { maximumFractionDigits: digits });
}
const pkr = (n, digits = 0) =>
  Number.isFinite(n) ? `Rs ${fmt(n, digits)}` : "—";
const clampInt = (v, min, max, fallback) => {
  const n = Math.round(num(v));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};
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

function NumField({ id, label, value, onChange, min, max, step = "any", placeholder }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input id={id} type="number" inputMode="decimal" value={value} min={min} max={max} step={step}
        placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
function TextField({ id, label, value, onChange, placeholder, type = "text" }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input id={id} type={type} value={value} placeholder={placeholder}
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
function Check({ id, label, checked, onChange }) {
  return (
    <label className="check-row" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}
function Output({ text, rows = 12, label }) {
  return (
    <div>
      {label && <div className="field-label">{label}</div>}
      <textarea className="output-box mono" readOnly rows={rows} value={text} aria-label={label || "Output"} />
    </div>
  );
}
function ProgressBar({ value, label }) {
  const pct = Math.min(100, Math.max(0, Math.round(value || 0)));
  return (
    <div>
      <div className="progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label || "Progress"}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      {label && <p className="hint" style={{ marginTop: 6 }}>{label} — {pct}%</p>}
    </div>
  );
}
const store = {
  get(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  },
  set(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
  },
};

/* ═══════════════════════ 1. CSS grid generator ═══════════════════════ */

function CssGridGenerator() {
  const [cols, setCols] = useState("3");
  const [rows, setRows] = useState("2");
  const [colGap, setColGap] = useState("16");
  const [rowGap, setRowGap] = useState("16");
  const [colMode, setColMode] = useState("fr"); // fr | px | auto
  const [colSize, setColSize] = useState("180");
  const [rowHeight, setRowHeight] = useState("90");
  const [items, setItems] = useState("");
  const [justify, setJustify] = useState("stretch");
  const [align, setAlign] = useState("stretch");

  const c = clampInt(cols, 1, 12, 3);
  const r = clampInt(rows, 1, 12, 2);
  const cg = Math.min(200, Math.max(0, num(colGap) || 0));
  const rg = Math.min(200, Math.max(0, num(rowGap) || 0));
  const size = Math.min(2000, Math.max(10, num(colSize) || 180));
  const rh = Math.min(2000, Math.max(10, num(rowHeight) || 90));
  const count = items === "" ? c * r : clampInt(items, 1, 144, c * r);

  const colTemplate =
    colMode === "px" ? `repeat(${c}, ${size}px)`
    : colMode === "auto" ? `repeat(auto-fill, minmax(${size}px, 1fr))`
    : `repeat(${c}, 1fr)`;
  const css = `.grid-container {
  display: grid;
  grid-template-columns: ${colTemplate};
  grid-template-rows: repeat(${r}, ${rh}px);
  column-gap: ${cg}px;
  row-gap: ${rg}px;${justify !== "stretch" ? `\n  justify-items: ${justify};` : ""}${align !== "stretch" ? `\n  align-items: ${align};` : ""}
}`;
  const html = `<div class="grid-container">\n${Array.from({ length: count }, (_, i) => `  <div class="grid-item">${i + 1}</div>`).join("\n")}\n</div>`;

  return (
    <div className="widget">
      <div className="row">
        <NumField id="grid-cols" label="Columns (1–12)" value={cols} onChange={setCols} min="1" max="12" step="1" />
        <NumField id="grid-rows" label="Rows (1–12)" value={rows} onChange={setRows} min="1" max="12" step="1" />
        <NumField id="grid-items" label="Preview items (blank = cols × rows)" value={items} onChange={setItems} min="1" max="144" step="1" placeholder={String(c * r)} />
      </div>
      <div className="row">
        <SelectField id="grid-colmode" label="Column sizing" value={colMode} onChange={setColMode}
          choices={[["fr", "Equal fractions (1fr)"], ["px", "Fixed pixel width"], ["auto", "Responsive auto-fill (minmax)"]]} />
        {colMode !== "fr" && (
          <NumField id="grid-colsize" label={colMode === "px" ? "Column width (px)" : "Minimum column width (px)"}
            value={colSize} onChange={setColSize} min="10" max="2000" step="1" />
        )}
        <NumField id="grid-rowh" label="Row height (px)" value={rowHeight} onChange={setRowHeight} min="10" max="2000" step="1" />
      </div>
      <div className="row">
        <NumField id="grid-colgap" label="Column gap (px)" value={colGap} onChange={setColGap} min="0" max="200" step="1" />
        <NumField id="grid-rowgap" label="Row gap (px)" value={rowGap} onChange={setRowGap} min="0" max="200" step="1" />
        <SelectField id="grid-justify" label="justify-items" value={justify} onChange={setJustify}
          choices={[["stretch", "stretch"], ["start", "start"], ["center", "center"], ["end", "end"]]} />
        <SelectField id="grid-align" label="align-items" value={align} onChange={setAlign}
          choices={[["stretch", "stretch"], ["start", "start"], ["center", "center"], ["end", "end"]]} />
      </div>
      <div>
        <div className="field-label">Live preview</div>
        <div style={{
          display: "grid", gridTemplateColumns: colTemplate,
          gridTemplateRows: `repeat(${r}, ${Math.min(rh, 110)}px)`,
          columnGap: cg, rowGap: rg, justifyItems: justify, alignItems: align,
          overflowX: "auto", padding: 4,
        }}>
          {Array.from({ length: count }, (_, i) => (
            <div key={i} style={{
              background: "var(--accent-soft)", border: "1.5px solid var(--output-border)",
              borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, minWidth: justify === "stretch" ? 0 : 56, minHeight: align === "stretch" ? 0 : 44,
              padding: "6px 10px",
            }}>{i + 1}</div>
          ))}
        </div>
      </div>
      <Output text={css} rows={8} label="Generated CSS" />
      <div className="btn-row">
        <CopyButton text={css} label="Copy CSS" />
        <CopyButton text={html} label="Copy HTML" />
        <CopyButton text={`${html}\n\n<style>\n${css}\n</style>`} label="Copy both" />
        <button type="button" className="btn secondary small" onClick={() => {
          setCols("3"); setRows("2"); setColGap("16"); setRowGap("16"); setColMode("fr");
          setColSize("180"); setRowHeight("90"); setItems(""); setJustify("stretch"); setAlign("stretch");
        }}>↺ Reset</button>
      </div>
      <p className="hint">Tip: “Responsive auto-fill” uses <code>repeat(auto-fill, minmax(…, 1fr))</code> so columns wrap automatically on small screens — great for card layouts. The preview caps row height so the page stays compact; your CSS keeps the full value.</p>
    </div>
  );
}

/* ═══════════════════════ 2. Markdown editor (XSS-safe) ═══════════════════════ */
/* Hand-written parser → React elements. Raw HTML in the source is
   treated as plain text, and link/image URLs are whitelisted, so
   nothing the user types can inject markup into the page. */

const MD_LINK_OK = /^(https?:\/\/|mailto:)/i;
const MD_IMG_OK = /^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i;

function parseInline(text) {
  const nodes = [];
  let rest = text;
  let guard = 0;
  while (rest.length && guard++ < 2000) {
    let m;
    if ((m = rest.match(/^`([^`]+)`/))) {
      nodes.push({ t: "code", text: m[1] });
    } else if ((m = rest.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/))) {
      nodes.push(MD_IMG_OK.test(m[2]) ? { t: "img", alt: m[1], src: m[2] } : { t: "text", text: m[0] });
    } else if ((m = rest.match(/^\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/))) {
      nodes.push(MD_LINK_OK.test(m[2])
        ? { t: "link", href: m[2], children: parseInline(m[1]) }
        : { t: "text", text: m[0] });
    } else if ((m = rest.match(/^(\*\*|__)(.+?)\1/))) {
      nodes.push({ t: "strong", children: parseInline(m[2]) });
    } else if ((m = rest.match(/^~~(.+?)~~/))) {
      nodes.push({ t: "del", children: parseInline(m[1]) });
    } else if ((m = rest.match(/^(\*|_)([^*_]+?)\1/))) {
      nodes.push({ t: "em", children: parseInline(m[2]) });
    } else {
      // consume up to the next possible markup character
      const next = rest.slice(1).search(/[`![*_~]/);
      const take = next === -1 ? rest.length : next + 1;
      nodes.push({ t: "text", text: rest.slice(0, take) });
      rest = rest.slice(take);
      continue;
    }
    rest = rest.slice(m[0].length);
  }
  return nodes;
}

function parseBlocks(src) {
  const lines = String(src).replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let i = 0;
  const isTableSep = (l) => /^\s*\|?[\s:|-]+\|?\s*$/.test(l) && l.includes("-");
  const splitRow = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((s) => s.trim());
  while (i < lines.length) {
    const line = lines[i];
    let m;
    if (!line.trim()) { i++; continue; }
    if ((m = line.match(/^```(\w*)\s*$/))) {
      const buf = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++; // closing fence (or EOF)
      blocks.push({ t: "pre", lang: m[1], text: buf.join("\n") });
    } else if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
      blocks.push({ t: "h", level: m[1].length, children: parseInline(m[2].trim()) });
      i++;
    } else if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      blocks.push({ t: "hr" });
      i++;
    } else if (/^\s*>/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ""));
      blocks.push({ t: "quote", children: parseBlocks(buf.join("\n")) });
    } else if (line.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) rows.push(splitRow(lines[i++]));
      blocks.push({ t: "table", head: head.map(parseInline), rows: rows.map((r) => r.map(parseInline)) });
    } else if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const raw = lines[i++].replace(/^\s*[-*+]\s+/, "");
        const task = raw.match(/^\[( |x|X)\]\s+(.*)$/);
        items.push(task
          ? { task: true, done: task[1].toLowerCase() === "x", children: parseInline(task[2]) }
          : { task: false, children: parseInline(raw) });
      }
      blocks.push({ t: "ul", items });
    } else if (/^\s*\d+[.)]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push({ children: parseInline(lines[i++].replace(/^\s*\d+[.)]\s+/, "")) });
      }
      blocks.push({ t: "ol", items });
    } else {
      const buf = [line.trim()];
      i++;
      while (i < lines.length && lines[i].trim() &&
        !/^(#{1,6})\s|^\s*>|^\s*[-*+]\s|^\s*\d+[.)]\s|^```/.test(lines[i])) {
        buf.push(lines[i++].trim());
      }
      blocks.push({ t: "p", children: parseInline(buf.join(" ")) });
    }
  }
  return blocks;
}

function inlineReact(nodes, keyPrefix) {
  return nodes.map((n, i) => {
    const k = `${keyPrefix}-${i}`;
    switch (n.t) {
      case "code": return <code key={k}>{n.text}</code>;
      case "strong": return <strong key={k}>{inlineReact(n.children, k)}</strong>;
      case "em": return <em key={k}>{inlineReact(n.children, k)}</em>;
      case "del": return <del key={k}>{inlineReact(n.children, k)}</del>;
      case "link": return <a key={k} href={n.href} target="_blank" rel="noopener noreferrer">{inlineReact(n.children, k)}</a>;
      case "img": return <img key={k} src={n.src} alt={n.alt} style={{ maxWidth: "100%", borderRadius: 8 }} loading="lazy" />;
      default: return <span key={k}>{n.text}</span>;
    }
  });
}
function blocksReact(blocks, keyPrefix = "b") {
  return blocks.map((b, i) => {
    const k = `${keyPrefix}-${i}`;
    switch (b.t) {
      case "h": {
        const Tag = `h${b.level}`;
        return <Tag key={k} style={{ margin: "0.7em 0 0.35em" }}>{inlineReact(b.children, k)}</Tag>;
      }
      case "p": return <p key={k} style={{ margin: "0.5em 0" }}>{inlineReact(b.children, k)}</p>;
      case "hr": return <hr key={k} />;
      case "pre": return (
        <pre key={k} style={{ overflowX: "auto", background: "var(--surface-2)", padding: "12px 14px", borderRadius: 10 }}>
          <code>{b.text}</code>
        </pre>
      );
      case "quote": return (
        <blockquote key={k} style={{ borderLeft: "4px solid var(--accent)", margin: "0.6em 0", padding: "2px 14px", color: "var(--muted)" }}>
          {blocksReact(b.children, k)}
        </blockquote>
      );
      case "ul": return (
        <ul key={k} style={{ margin: "0.5em 0", paddingLeft: "1.4em" }}>
          {b.items.map((it, j) => (
            <li key={j} style={it.task ? { listStyle: "none", marginLeft: "-1.2em" } : undefined}>
              {it.task && <input type="checkbox" checked={it.done} readOnly aria-label={it.done ? "Done" : "Not done"} style={{ marginRight: 7 }} />}
              {inlineReact(it.children, `${k}-${j}`)}
            </li>
          ))}
        </ul>
      );
      case "ol": return (
        <ol key={k} style={{ margin: "0.5em 0", paddingLeft: "1.4em" }}>
          {b.items.map((it, j) => <li key={j}>{inlineReact(it.children, `${k}-${j}`)}</li>)}
        </ol>
      );
      case "table": return (
        <div key={k} className="table-wrap">
          <table className="data-table">
            <thead><tr>{b.head.map((c, j) => <th key={j}>{inlineReact(c, `${k}-h${j}`)}</th>)}</tr></thead>
            <tbody>
              {b.rows.map((r, j) => (
                <tr key={j}>{r.map((c, x) => <td key={x}>{inlineReact(c, `${k}-${j}-${x}`)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      default: return null;
    }
  });
}

const escapeHtml = (s) => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
function inlineHtml(nodes) {
  return nodes.map((n) => {
    switch (n.t) {
      case "code": return `<code>${escapeHtml(n.text)}</code>`;
      case "strong": return `<strong>${inlineHtml(n.children)}</strong>`;
      case "em": return `<em>${inlineHtml(n.children)}</em>`;
      case "del": return `<del>${inlineHtml(n.children)}</del>`;
      case "link": return `<a href="${escapeHtml(n.href)}" target="_blank" rel="noopener noreferrer">${inlineHtml(n.children)}</a>`;
      case "img": return `<img src="${escapeHtml(n.src)}" alt="${escapeHtml(n.alt)}" style="max-width:100%">`;
      default: return escapeHtml(n.text);
    }
  }).join("");
}
function blocksHtml(blocks) {
  return blocks.map((b) => {
    switch (b.t) {
      case "h": return `<h${b.level}>${inlineHtml(b.children)}</h${b.level}>`;
      case "p": return `<p>${inlineHtml(b.children)}</p>`;
      case "hr": return "<hr>";
      case "pre": return `<pre><code>${escapeHtml(b.text)}</code></pre>`;
      case "quote": return `<blockquote>\n${blocksHtml(b.children)}\n</blockquote>`;
      case "ul": return `<ul>\n${b.items.map((it) =>
        `<li>${it.task ? `<input type="checkbox" disabled${it.done ? " checked" : ""}> ` : ""}${inlineHtml(it.children)}</li>`).join("\n")}\n</ul>`;
      case "ol": return `<ol>\n${b.items.map((it) => `<li>${inlineHtml(it.children)}</li>`).join("\n")}\n</ol>`;
      case "table": return `<table>\n<thead><tr>${b.head.map((c) => `<th>${inlineHtml(c)}</th>`).join("")}</tr></thead>\n<tbody>\n${b.rows.map((r) => `<tr>${r.map((c) => `<td>${inlineHtml(c)}</td>`).join("")}</tr>`).join("\n")}\n</tbody>\n</table>`;
      default: return "";
    }
  }).join("\n");
}

const MD_SAMPLE = `# Welcome to the Markdown Editor

Write **bold**, *italic*, ~~strikethrough~~ and \`inline code\` easily.
Links like [HamzixTech](https://hamzixtechstudio.dpdns.org) are supported.

## Features
- Live preview as you type
- [x] Autosaves in your browser
- [ ] Download as .md or .html

> Raw HTML such as <script>alert(1)</script> is shown as plain text — never executed.

| Tool | Price |
| --- | --- |
| This editor | Free |
| Your next website | Ask HamzixTech |

\`\`\`js
const hello = "Assalam-o-Alaikum, world!";
console.log(hello);
\`\`\`

1. Write something great
2. Download it
3. Share it
`;

function MarkdownEditor() {
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const saved = store.get("hamzix-markdown-editor", null);
    setText(typeof saved === "string" && saved ? saved : MD_SAMPLE);
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) store.set("hamzix-markdown-editor", text);
  }, [text, loaded]);

  const blocks = useMemo(() => parseBlocks(text), [text]);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const htmlDoc = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Document</title>\n</head>\n<body>\n${blocksHtml(blocks)}\n</body>\n</html>\n`;

  return (
    <div className="widget">
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => setText(MD_SAMPLE)}>Load sample</button>
        <button type="button" className="btn secondary small" onClick={() => setText("")}>Clear</button>
        <CopyButton text={text} label="Copy Markdown" />
        <CopyButton text={htmlDoc} label="Copy HTML" />
        <button type="button" className="btn secondary small" disabled={!text}
          onClick={() => downloadText(text, "document.md", "text/markdown;charset=utf-8")}>⬇ .md</button>
        <button type="button" className="btn secondary small" disabled={!text}
          onClick={() => downloadText(htmlDoc, "document.html", "text/html;charset=utf-8")}>⬇ .html</button>
      </div>
      <div className="row" style={{ alignItems: "start" }}>
        <div className="grow">
          <label className="field-label" htmlFor="md-input">Markdown</label>
          <textarea id="md-input" className="mono" rows={18} value={text} spellCheck={false}
            placeholder="# Start writing…" onChange={(e) => setText(e.target.value)} />
        </div>
        <div className="grow">
          <div className="field-label">Live preview</div>
          <div className="output-box" style={{ whiteSpace: "normal", minHeight: 200 }} aria-live="polite">
            {text.trim() ? blocksReact(blocks) : <p className="hint">Your preview will appear here.</p>}
          </div>
        </div>
      </div>
      <ResultGrid rows={[
        { value: fmt(words, 0), label: "Words" },
        { value: fmt(text.length, 0), label: "Characters" },
        { value: fmt(text ? text.split("\n").length : 0, 0), label: "Lines" },
        { value: words ? `${Math.max(1, Math.round(words / 200))} min` : "—", label: "Reading time" },
      ]} />
      <p className="hint">Autosaved in this browser only (localStorage). Supports headings, bold/italic/strikethrough, code blocks, links, images, lists, task lists, blockquotes and tables. Raw HTML is displayed as text and only http/https/mailto links are clickable, so pasted Markdown cannot inject scripts.</p>
    </div>
  );
}

/* ═══════════════════════ 3. Code beautifier ═══════════════════════ */
/* JSON is formatted exactly (JSON.parse/stringify). JS/CSS/HTML/SQL
   use careful token-based formatters that preserve strings and
   comments; they are not full parsers (see the note in the UI). */

function tokenizeJs(src) {
  const tokens = [];
  let i = 0;
  let newlines = 0;
  const push = (type, value) => { tokens.push({ type, value, newlines }); newlines = 0; };
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { if (ch === "\n") newlines++; i++; continue; }
    if (src.startsWith("//", i)) {
      let j = src.indexOf("\n", i);
      if (j === -1) j = src.length;
      push("comment", src.slice(i, j).trim());
      i = j;
    } else if (src.startsWith("/*", i)) {
      let j = src.indexOf("*/", i + 2);
      j = j === -1 ? src.length : j + 2;
      push("comment", src.slice(i, j));
      i = j;
    } else if (ch === "'" || ch === '"' || ch === "`") {
      let j = i + 1;
      let depth = 0;
      while (j < src.length) {
        const c = src[j];
        if (c === "\\") { j += 2; continue; }
        if (ch === "`" && c === "$" && src[j + 1] === "{") { depth++; j += 2; continue; }
        if (ch === "`" && c === "}" && depth > 0) { depth--; j++; continue; }
        if (c === ch && depth === 0) { j++; break; }
        if (c === "\n" && ch !== "`") break;
        j++;
      }
      push("string", src.slice(i, j));
      i = j;
    } else if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1;
      while (j < src.length && /[\w$]/.test(src[j])) j++;
      push("word", src.slice(i, j));
      i = j;
    } else if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < src.length && /[\w.]/.test(src[j])) j++;
      push("word", src.slice(i, j));
      i = j;
    } else {
      const ops = ["===", "!==", "...", "**=", "<<=", ">>=", "=>", "==", "!=", "<=", ">=", "&&", "||", "??", "?.", "++", "--", "+=", "-=", "*=", "/=", "%=", "**", "<<", ">>"];
      const op = ops.find((o) => src.startsWith(o, i));
      if (op) { push("op", op); i += op.length; }
      else { push("punct", ch); i++; }
    }
  }
  return tokens;
}

function formatJs(src, unit) {
  const tokens = tokenizeJs(src);
  const KEYWORDS_SPACE = new Set(["return", "typeof", "new", "delete", "void", "in", "of", "instanceof", "case", "throw", "await", "yield", "else", "do", "extends"]);
  const PAREN_KEYWORDS = new Set(["if", "for", "while", "switch", "catch", "with"]);
  const SPACED_OPS = new Set(["=", "==", "===", "!=", "!==", "<", ">", "<=", ">=", "+", "-", "*", "/", "%", "&&", "||", "??", "+=", "-=", "*=", "/=", "%=", "**", "<<", ">>", "<<=", ">>=", "**=", "=>", "?", "&", "|", "^"]);
  let out = "";
  let level = 0;
  let atLineStart = true;
  const parenStack = []; // true = for( ... ) paren, semicolons stay inline
  let braceBalance = 0;
  const newline = (blank) => {
    out = out.replace(/[ \t]+$/, "");
    if (!out.endsWith("\n")) out += "\n" + (blank ? "\n" : "");
    else if (blank && !out.endsWith("\n\n")) out += "\n";
    out += unit.repeat(Math.max(0, level));
    atLineStart = true;
  };
  const write = (s) => { out += s; atLineStart = false; };
  const space = () => { if (!atLineStart && !out.endsWith(" ")) write(" "); };
  const bracketStack = [];

  tokens.forEach((tok, idx) => {
    const prev = tokens[idx - 1];
    const next = tokens[idx + 1];
    const v = tok.value;
    if (tok.newlines >= 2 && prev && !atLineStart && prev.value !== "{" && v !== "}") newline(true);

    if (v === "{") {
      braceBalance++;
      bracketStack.push("{");
      if (prev && !["(", "["].includes(prev.value)) space();
      write("{");
      level++;
      if (next && next.value !== "}") newline(false);
    } else if (v === "}") {
      braceBalance--;
      if (bracketStack[bracketStack.length - 1] === "{") bracketStack.pop();
      level = Math.max(0, level - 1);
      if (prev && prev.value === "{") { write("}"); }
      else { newline(false); write("}"); }
      if (next && ["else", "catch", "finally", "while"].includes(next.value)) space();
      else if (next && ![";", ",", ")", "]", ".", "?.", "(", "["].includes(next.value) && next.type !== "op") newline(false);
    } else if (v === ";") {
      write(";");
      const inFor = parenStack[parenStack.length - 1];
      if (next && !inFor && next.value !== "}") newline(false);
      else if (inFor && next && next.value !== ")") write(" ");
    } else if (v === ",") {
      write(",");
      if (next && next.value !== "}" && next.value !== "]") {
        if (bracketStack[bracketStack.length - 1] === "{") newline(false);
        else write(" ");
      }
    } else if (v === "(") {
      parenStack.push(!!(prev && prev.value === "for"));
      bracketStack.push("(");
      if (prev && PAREN_KEYWORDS.has(prev.value)) space();
      write("(");
    } else if (v === ")") {
      parenStack.pop();
      if (bracketStack[bracketStack.length - 1] === "(") bracketStack.pop();
      write(")");
    } else if (v === "[") {
      bracketStack.push("[");
      if (prev && ["=", ",", ":", "?", "return", "=>"].includes(prev.value)) space();
      write("[");
    } else if (v === "]" || v === "." || v === "?.") {
      if (v === "]" && bracketStack[bracketStack.length - 1] === "[") bracketStack.pop();
      write(v);
    } else if (v === ":") {
      write(": ");
    } else if (tok.type === "comment") {
      if (!atLineStart && v.startsWith("//")) newline(false);
      else space();
      write(v);
      if (next && next.value !== "}") newline(false);
    } else if (SPACED_OPS.has(v)) {
      const unary = (v === "+" || v === "-" || v === "*" ) && prev &&
        (["(", ",", "=", ":", "?", "[", "return", "=>"].includes(prev.value) || SPACED_OPS.has(prev.value));
      if (unary) write(v);
      else { space(); write(v); write(" "); }
    } else if (v === "!" || v === "~" || v === "++" || v === "--") {
      if (prev && (prev.type === "word" || prev.value === ")" || prev.value === "]") && (v === "++" || v === "--")) write(v);
      else { if (!atLineStart && prev && prev.value === ",") { /* space already added */ } write(v); }
    } else {
      // word / string / number
      if (!atLineStart && prev) {
        const prevWord = prev.type === "word" || prev.type === "string";
        if (prevWord && (tok.type === "word" || tok.type === "string")) space();
        else if (KEYWORDS_SPACE.has(prev.value)) space();
        else if (prev.value === "}" && tok.type === "word") space();
      }
      write(v);
      if (KEYWORDS_SPACE.has(v) && next && ![";", ")", ",", "}"].includes(next.value) && next.value !== "(") space();
    }
  });
  const text = out.split("\n").map((l) => l.replace(/[ \t]+$/, "")).join("\n").trim() + "\n";
  return { text, warning: braceBalance !== 0 ? `Braces look unbalanced (net ${braceBalance > 0 ? "+" : ""}${braceBalance}). Check the original code.` : "" };
}

function formatCss(src, unit) {
  // split into chunks and structural characters, respecting strings/comments
  const parts = [];
  let i = 0;
  let buf = "";
  const flush = () => { if (buf.trim()) parts.push({ t: "text", v: buf }); buf = ""; };
  while (i < src.length) {
    if (src.startsWith("/*", i)) {
      flush();
      let j = src.indexOf("*/", i + 2);
      j = j === -1 ? src.length : j + 2;
      parts.push({ t: "comment", v: src.slice(i, j) });
      i = j;
    } else if (src[i] === '"' || src[i] === "'") {
      const q = src[i];
      let j = i + 1;
      while (j < src.length && src[j] !== q) { if (src[j] === "\\") j++; j++; }
      buf += src.slice(i, Math.min(j + 1, src.length));
      i = j + 1;
    } else if ("{};".includes(src[i])) {
      flush();
      parts.push({ t: src[i], v: src[i] });
      i++;
    } else {
      buf += src[i++];
    }
  }
  flush();
  const lines = [];
  let level = 0;
  let balance = 0;
  let pending = "";
  const clean = (s) => s.replace(/\s+/g, " ").trim()
    .replace(/^@(media|supports|import|keyframes|font-face)\(/, "@$1 (");
  parts.forEach((p, idx) => {
    if (p.t === "text") pending = clean(p.v);
    else if (p.t === "comment") lines.push(unit.repeat(level) + p.v);
    else if (p.t === "{") {
      balance++;
      lines.push(unit.repeat(level) + (pending || "") + " {");
      pending = "";
      level++;
    } else if (p.t === ";") {
      if (pending) {
        const colon = pending.indexOf(":");
        const decl = colon > 0 && !pending.startsWith("@")
          ? `${pending.slice(0, colon).trim()}: ${pending.slice(colon + 1).trim()}`
          : pending;
        lines.push(unit.repeat(level) + decl + ";");
        pending = "";
      }
    } else if (p.t === "}") {
      balance--;
      if (pending) { // last declaration without semicolon
        const colon = pending.indexOf(":");
        const decl = colon > 0 ? `${pending.slice(0, colon).trim()}: ${pending.slice(colon + 1).trim()}` : pending;
        lines.push(unit.repeat(level) + decl + ";");
        pending = "";
      }
      level = Math.max(0, level - 1);
      lines.push(unit.repeat(level) + "}");
      if (parts[idx + 1] && parts[idx + 1].t !== "}") lines.push("");
    }
  });
  if (pending) lines.push(pending);
  return {
    text: lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n",
    warning: balance !== 0 ? "Braces look unbalanced — check the original CSS." : "",
  };
}

function formatHtml(src, unit) {
  const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
  const INLINE = new Set(["a", "abbr", "b", "bdi", "bdo", "br", "cite", "code", "data", "em", "i", "kbd", "mark", "q", "s", "samp", "small", "span", "strong", "sub", "sup", "time", "u", "var", "wbr"]);
  const tokenRe = /<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<(script|style|pre|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>|<[^>]+>|[^<]+/gi;
  const tokens = src.match(tokenRe) || [];
  const lines = [];
  const stack = [];
  let current = "";
  let currentLevel = 0;
  const flush = () => { if (current.trim()) lines.push(unit.repeat(currentLevel) + current.trim()); current = ""; };
  tokens.forEach((tok) => {
    const tagMatch = tok.match(/^<\/?([A-Za-z][\w-]*)/);
    if (tok.startsWith("<!--") || /^<!DOCTYPE/i.test(tok)) {
      flush();
      lines.push(unit.repeat(stack.length) + tok.trim());
    } else if (tagMatch && /^(script|style|pre|textarea)$/i.test(tagMatch[1]) && tok.includes("</")) {
      flush();
      lines.push(unit.repeat(stack.length) + tok.trim());
    } else if (tagMatch) {
      const name = tagMatch[1].toLowerCase();
      const closing = tok.startsWith("</");
      const selfClosing = /\/>$/.test(tok) || VOID.has(name);
      if (INLINE.has(name) && !closing && stack.length && INLINE.has(stack[stack.length - 1])) {
        current += tok;
        if (!selfClosing) stack.push(name);
      } else if (INLINE.has(name)) {
        if (closing) {
          current += tok;
          const at = stack.lastIndexOf(name);
          if (at !== -1) stack.length = at;
        } else {
          if (!current.trim()) currentLevel = stack.length;
          else if (!current.endsWith(">") || /<\/[a-z]+>$/i.test(current)) current += " ";
          current += tok;
          if (!selfClosing) stack.push(name);
        }
      } else if (closing) {
        const at = stack.lastIndexOf(name);
        if (at !== -1) stack.length = at;
        flush();
        lines.push(unit.repeat(stack.length) + tok.trim());
      } else {
        flush();
        lines.push(unit.repeat(stack.length) + tok.trim());
        if (!selfClosing) stack.push(name);
      }
    } else {
      const text = tok.replace(/\s+/g, " ").trim();
      if (text) {
        if (!current.trim()) currentLevel = stack.length;
        current += (current && (!current.endsWith(">") || /<\/[a-z]+>$/i.test(current)) ? " " : "") + text;
      }
    }
  });
  flush();
  return {
    text: lines.join("\n") + "\n",
    warning: stack.length ? `Unclosed tag(s): ${[...new Set(stack)].join(", ")}. Check the original HTML.` : "",
  };
}

function formatSql(src, unit) {
  const KEYWORDS = ["SELECT DISTINCT", "SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET",
    "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "CREATE TABLE", "ALTER TABLE", "DROP TABLE",
    "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "FULL JOIN", "CROSS JOIN", "JOIN", "ON", "UNION ALL", "UNION",
    "AND", "OR", "AS", "IN", "IS", "NOT", "NULL", "LIKE", "BETWEEN", "EXISTS", "CASE", "WHEN", "THEN", "ELSE", "END", "ASC", "DESC",
    "COUNT", "SUM", "AVG", "MAX", "MIN", "PRIMARY KEY", "FOREIGN KEY", "REFERENCES", "DEFAULT", "UNIQUE"];
  // protect string literals and comments
  const protectedParts = [];
  let work = src.replace(/'(?:[^']|'')*'|--[^\n]*|\/\*[\s\S]*?\*\//g, (m) => {
    protectedParts.push(m);
    return `\u0001${protectedParts.length - 1}\u0002`;
  });
  work = work.replace(/\s+/g, " ").trim();
  KEYWORDS.forEach((kw) => {
    work = work.replace(new RegExp(`\\b${kw.replace(/ /g, "\\s+")}\\b`, "gi"), kw);
  });
  const CLAUSES = ["SELECT DISTINCT", "SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET",
    "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "CREATE TABLE", "ALTER TABLE", "DROP TABLE",
    "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "FULL JOIN", "CROSS JOIN", "JOIN", "UNION ALL", "UNION"];
  const clauseRe = new RegExp(`\\s*\\b(${CLAUSES.map((c) => c.replace(/ /g, "\\s+")).join("|")})\\b\\s*`, "g");
  work = work.replace(clauseRe, (_, kw) => `\n${kw.replace(/\s+/g, " ")} `);
  work = work.replace(/\s*(<=|>=|<>|!=|=|<|>)\s*/g, " $1 ");
  work = work.replace(/\s+\b(AND|OR)\b\s+/g, `\n${unit}$1 `);
  work = work.replace(/,\s*/g, `,\n${unit}`);
  work = work.replace(/\s*;\s*/g, ";\n");
  work = work.replace(/\u0001(\d+)\u0002/g, (_, n) => protectedParts[Number(n)]);
  return { text: work.trim() + "\n", warning: "" };
}

const BEAUTIFY_SAMPLES = {
  javascript: 'const user={name:"Ali",age:28,skills:["React","Laravel"]};function greet(u){if(u.age>=18){return "Welcome "+u.name;}else{return "Hello "+u.name;}}for(let i=0;i<user.skills.length;i++){console.log(i,user.skills[i]);}',
  json: '{"name":"HamzixTech","city":"Taunsa","services":["web","ai","software"],"contact":{"phone":"+92 317 6815009"}}',
  css: '.card{background:#fff;border-radius:12px;padding:20px}.card h2{color:#4f46e5;margin:0 0 8px}@media (max-width:600px){.card{padding:12px}}',
  html: '<!DOCTYPE html><html><head><title>HamzixTech</title></head><body><header><h1>Welcome</h1><p>We build <strong>websites</strong> and apps.</p></header><ul><li>Web</li><li>AI</li></ul></body></html>',
  sql: "select u.id,u.name,count(o.id) as orders from users u left join orders o on o.user_id=u.id where u.city='Taunsa' and u.active=1 group by u.id,u.name order by orders desc limit 10;",
};
const BEAUTIFY_EXT = { javascript: "js", json: "json", css: "css", html: "html", sql: "sql" };

function CodeBeautifier() {
  const [lang, setLang] = useState("javascript");
  const [indent, setIndent] = useState("2");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");

  const run = () => {
    setError(""); setWarning(""); setOutput("");
    if (!input.trim()) { setError("Paste some code first, or load the sample."); return; }
    const unit = indent === "tab" ? "\t" : " ".repeat(Number(indent));
    try {
      let result;
      if (lang === "json") {
        result = { text: JSON.stringify(JSON.parse(input), null, indent === "tab" ? "\t" : Number(indent)) + "\n", warning: "" };
      } else if (lang === "javascript") result = formatJs(input, unit);
      else if (lang === "css") result = formatCss(input, unit);
      else if (lang === "html") result = formatHtml(input, unit);
      else result = formatSql(input, unit);
      setOutput(result.text);
      setWarning(result.warning || "");
    } catch (e) {
      setError(lang === "json"
        ? `Invalid JSON: ${e.message}. Check for trailing commas, single quotes or unquoted keys.`
        : `Could not format this code: ${e.message}`);
    }
  };

  return (
    <div className="widget">
      <div className="row">
        <SelectField id="beauty-lang" label="Language" value={lang} onChange={(v) => { setLang(v); setOutput(""); setError(""); setWarning(""); }}
          choices={[["javascript", "JavaScript"], ["json", "JSON"], ["css", "CSS"], ["html", "HTML"], ["sql", "SQL"]]} />
        <SelectField id="beauty-indent" label="Indent size" value={indent} onChange={setIndent}
          choices={[["2", "2 spaces"], ["4", "4 spaces"], ["tab", "Tab"]]} />
      </div>
      <div>
        <label className="field-label" htmlFor="beauty-in">Your code</label>
        <textarea id="beauty-in" className="mono" rows={10} value={input} spellCheck={false}
          placeholder="Paste messy code here…" onChange={(e) => setInput(e.target.value)} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={run}>✨ Beautify</button>
        <button type="button" className="btn secondary small" onClick={() => { setInput(BEAUTIFY_SAMPLES[lang]); setOutput(""); setError(""); }}>Load sample</button>
        <button type="button" className="btn secondary small" onClick={() => { setInput(""); setOutput(""); setError(""); setWarning(""); }}>↺ Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {warning && <div className="note-box" role="status">⚠ {warning}</div>}
      {output && (
        <>
          <Output text={output} rows={14} label="Beautified code" />
          <ResultGrid rows={[
            { value: fmt(output.split("\n").length - 1, 0), label: "Lines" },
            { value: fmt(output.length, 0), label: "Characters" },
          ]} />
          <div className="btn-row">
            <CopyButton text={output} label="Copy result" />
            <button type="button" className="btn secondary small"
              onClick={() => downloadText(output, `beautified.${BEAUTIFY_EXT[lang]}`)}>⬇ Download .{BEAUTIFY_EXT[lang]}</button>
            <button type="button" className="btn secondary small" onClick={() => setInput(output)}>Use as input</button>
          </div>
        </>
      )}
      <p className="hint">JSON is parsed and re-printed exactly, so invalid JSON is reported. JavaScript/CSS/HTML/SQL use a token-based formatter that preserves strings and comments — always eyeball the result before committing, especially around regex literals in JS and complex SQL.</p>
    </div>
  );
}

/* ═══════════════════════ 4. Bill splitter ═══════════════════════ */

function BillSplitter() {
  const [total, setTotal] = useState("4500");
  const [tip, setTip] = useState("10");
  const [tax, setTax] = useState("0");
  const [mode, setMode] = useState("equal"); // equal | shares
  const [people, setPeople] = useState([
    { name: "Ali", share: "1" }, { name: "Ahmed", share: "1" }, { name: "Fatima", share: "1" },
  ]);
  const setPerson = (i, patch) => setPeople((p) => p.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const base = num(total);
  const tipPct = Math.max(0, num(tip) || 0);
  const taxPct = Math.max(0, num(tax) || 0);
  const valid = Number.isFinite(base) && base > 0 && people.length > 0;
  const taxAmt = valid ? base * taxPct / 100 : 0;
  const tipAmt = valid ? base * tipPct / 100 : 0;
  const grand = valid ? base + taxAmt + tipAmt : 0;
  const weights = people.map((p) => (mode === "equal" ? 1 : Math.max(0, num(p.share) || 0)));
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const sharesOk = valid && weightSum > 0;
  const amounts = people.map((p, i) => (sharesOk ? grand * weights[i] / weightSum : 0));
  const summary = sharesOk
    ? [`Bill split — total ${pkr(grand)} (bill ${pkr(base)}${taxAmt ? ` + tax ${pkr(taxAmt)}` : ""}${tipAmt ? ` + tip ${pkr(tipAmt)}` : ""})`,
       ...people.map((p, i) => `${p.name.trim() || `Person ${i + 1}`}: ${pkr(amounts[i])}`)].join("\n")
    : "";

  return (
    <div className="widget">
      <div className="row">
        <NumField id="bill-total" label="Bill total (Rs)" value={total} onChange={setTotal} min="0" />
        <NumField id="bill-tax" label="Tax / GST (%)" value={tax} onChange={setTax} min="0" max="100" />
        <NumField id="bill-tip" label="Tip (%)" value={tip} onChange={setTip} min="0" max="100" />
        <SelectField id="bill-mode" label="Split mode" value={mode} onChange={setMode}
          choices={[["equal", "Equal split"], ["shares", "Custom shares (weights)"]]} />
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Person</th>{mode === "shares" && <th>Share weight</th>}<th>Pays</th><th></th></tr></thead>
          <tbody>
            {people.map((p, i) => (
              <tr key={i}>
                <td><input aria-label={`Name of person ${i + 1}`} value={p.name} placeholder={`Person ${i + 1}`}
                  onChange={(e) => setPerson(i, { name: e.target.value })} /></td>
                {mode === "shares" && (
                  <td><input aria-label={`Share weight of person ${i + 1}`} type="number" inputMode="decimal" min="0" step="any"
                    value={p.share} onChange={(e) => setPerson(i, { share: e.target.value })} /></td>
                )}
                <td><strong>{sharesOk ? pkr(amounts[i]) : "—"}</strong></td>
                <td>
                  <button type="button" className="btn secondary small" aria-label={`Remove person ${i + 1}`}
                    disabled={people.length <= 1}
                    onClick={() => setPeople((x) => x.filter((_, j) => j !== i))}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small" disabled={people.length >= 30}
          onClick={() => setPeople((p) => [...p, { name: "", share: "1" }])}>＋ Add person</button>
        <button type="button" className="btn secondary small" onClick={() => {
          setTotal("4500"); setTip("10"); setTax("0"); setMode("equal");
          setPeople([{ name: "Ali", share: "1" }, { name: "Ahmed", share: "1" }, { name: "Fatima", share: "1" }]);
        }}>↺ Reset</button>
      </div>
      {!valid && <div className="error-box">Enter a bill total above zero and at least one person.</div>}
      {valid && !sharesOk && <div className="error-box">Share weights must add up to more than zero.</div>}
      {sharesOk && (
        <>
          <ResultGrid rows={[
            { value: pkr(base), label: "Bill" },
            { value: pkr(taxAmt), label: `Tax (${fmt(taxPct)}%)` },
            { value: pkr(tipAmt), label: `Tip (${fmt(tipPct)}%)` },
            { value: pkr(grand), label: "Grand total" },
            ...(mode === "equal" ? [{ value: pkr(grand / people.length), label: "Per person" }] : []),
          ]} />
          <div className="btn-row">
            <CopyButton text={summary} label="Copy summary" />
            <button type="button" className="btn secondary small" onClick={() => window.print()}>🖨 Print</button>
          </div>
          <p className="hint">Amounts are rounded to the nearest rupee for display, so rounded shares may differ from the grand total by a rupee or two — one person can cover the difference.{mode === "shares" ? " Weights are relative: a weight of 2 pays double a weight of 1; weight 0 pays nothing." : ""}</p>
        </>
      )}
    </div>
  );
}

/* ═══════════════════════ 5. CNIC format checker ═══════════════════════ */

const CNIC_REGIONS = {
  1: "Khyber Pakhtunkhwa",
  2: "Former FATA (now merged into Khyber Pakhtunkhwa)",
  3: "Punjab",
  4: "Sindh",
  5: "Balochistan",
  6: "Islamabad Capital Territory",
  7: "Gilgit-Baltistan / Azad Jammu & Kashmir",
};

function CnicFormatChecker() {
  const [input, setInput] = useState("");
  const [masked, setMasked] = useState(true);
  const digits = input.replace(/[\s-]/g, "");
  const onlyDigits = /^\d*$/.test(digits);
  const complete = onlyDigits && digits.length === 13;
  const region = complete ? CNIC_REGIONS[digits[0]] : null;
  const formatted = complete ? `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits[12]}` : "";
  const display = complete && masked ? `${digits.slice(0, 5)}-•••••••-${digits[12]}` : formatted;
  const lastDigit = complete ? Number(digits[12]) : null;

  return (
    <div className="widget">
      <TextField id="cnic-input" label="CNIC number (with or without dashes)" value={input}
        onChange={(v) => setInput(v.slice(0, 20))} placeholder="35202-1234567-1" />
      <div className="btn-row">
        <Check id="cnic-mask" label="Hide the middle digits on screen" checked={masked} onChange={setMasked} />
        <button type="button" className="btn secondary small" onClick={() => { setInput(""); setMasked(true); }}>↺ Clear</button>
      </div>
      {input.trim() && !onlyDigits && (
        <div className="error-box" role="alert">A CNIC contains only digits and dashes — remove any letters or other characters.</div>
      )}
      {input.trim() && onlyDigits && digits.length !== 13 && (
        <div className="error-box" role="alert">
          {digits.length < 13
            ? `Too short: ${digits.length} of 13 digits entered.`
            : `Too long: ${digits.length} digits entered, a CNIC has exactly 13.`}
        </div>
      )}
      {complete && !region && (
        <div className="error-box" role="alert">13 digits, but a CNIC never starts with {digits[0]} — the first digit (province/region code) is 1–7. Please re-check the number.</div>
      )}
      {complete && region && (
        <>
          <div className="success-box" role="status">✓ Valid CNIC format: {display}</div>
          <ResultGrid rows={[
            { value: digits.slice(0, 5), label: "Locality code (first 5)" },
            { value: region, label: "Province / region (1st digit)" },
            { value: masked ? "•••••••" : digits.slice(5, 12), label: "Family / serial number (middle 7)" },
            { value: lastDigit % 2 === 1 ? "Odd → male" : "Even → female", label: `Last digit ${lastDigit} (gender convention)` },
          ]} />
          <div className="btn-row">
            <CopyButton text={formatted} label="Copy formatted CNIC" />
          </div>
        </>
      )}
      <div className="note-box">
        🔒 <strong>Privacy:</strong> this checks the <em>format only</em>, entirely in your browser. Nothing is saved, stored or sent anywhere, and it cannot confirm that a CNIC was actually issued by NADRA or who it belongs to. The odd/even last digit is NADRA's long-standing convention (odd = male, even = female), shown for information only. Never share your real CNIC with websites you don't trust.
      </div>
    </div>
  );
}

/* ═══════════════════════ 6. Mobile network finder (Pakistan) ═══════════════════════ */

const PK_NETWORKS = [
  { from: 300, to: 309, name: "Jazz", note: "Originally Mobilink" },
  { from: 310, to: 319, name: "Zong", note: "CMPak (China Mobile)" },
  { from: 320, to: 329, name: "Jazz", note: "Originally Warid, merged into Jazz" },
  { from: 330, to: 338, name: "Ufone", note: "PTML (PTCL group)" },
  { from: 339, to: 339, name: "Onic", note: "Ufone/PTML digital brand" },
  { from: 340, to: 349, name: "Telenor", note: "Now part of PTML (Ufone group); brand and codes still in use" },
  { from: 355, to: 355, name: "SCOM (SCO)", note: "Azad Kashmir & Gilgit-Baltistan" },
  { from: 370, to: 371, name: "Zong", note: "Newer Zong allocation" },
];

function MobileNetworkFinder() {
  const [input, setInput] = useState("");
  const raw = input.replace(/[\s()-]/g, "");
  let national = "";
  if (/^\+92\d{10}$/.test(raw)) national = "0" + raw.slice(3);
  else if (/^92\d{10}$/.test(raw)) national = "0" + raw.slice(2);
  else if (/^0\d{10}$/.test(raw)) national = raw;
  else if (/^3\d{9}$/.test(raw)) national = "0" + raw;
  const prefix = national ? Number(national.slice(1, 4)) : NaN;
  const match = national ? PK_NETWORKS.find((n) => prefix >= n.from && prefix <= n.to) : null;
  const intl = national ? `+92 ${national.slice(1, 4)} ${national.slice(4)}` : "";
  const pretty = national ? `${national.slice(0, 4)}-${national.slice(4)}` : "";
  const touched = input.trim().length > 0;

  return (
    <div className="widget">
      <TextField id="net-input" label="Pakistani mobile number" value={input}
        onChange={(v) => setInput(v.slice(0, 20))} placeholder="0300 1234567 or +92 300 1234567" />
      <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }}>
        {["0300", "0312", "0321", "0333", "0339", "0345", "0355", "0370"].map((p) => (
          <button key={p} type="button" className="chip" onClick={() => setInput(`${p}1234567`)}>{p}…</button>
        ))}
      </div>
      {touched && !national && (
        <div className="error-box" role="alert">That doesn't look like a Pakistani mobile number yet. Use 11 digits starting with 03 (e.g. 0300 1234567) or the international form +92 300 1234567.</div>
      )}
      {national && !match && (
        <div className="error-box" role="alert">Valid format ({pretty}), but prefix 0{prefix} is not allocated to any known Pakistani mobile network — it may be unissued or a typo.</div>
      )}
      {national && match && (
        <>
          <div className="success-box" role="status">📱 {pretty} was originally issued by <strong>{match.name}</strong> — {match.note}.</div>
          <ResultGrid rows={[
            { value: match.name, label: "Original network" },
            { value: pretty, label: "National format" },
            { value: intl, label: "International format" },
            { value: `0${prefix}`, label: "Prefix" },
          ]} />
          <div className="btn-row">
            <CopyButton text={intl} label="Copy international" />
            <CopyButton text={pretty} label="Copy national" />
            <button type="button" className="btn secondary small" onClick={() => setInput("")}>↺ Clear</button>
          </div>
        </>
      )}
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Prefix range</th><th>Original network</th><th>Note</th></tr></thead>
          <tbody>
            {PK_NETWORKS.map((n) => (
              <tr key={`${n.from}-${n.name}`}>
                <td>0{n.from}{n.to !== n.from ? `–0${n.to}` : ""}</td>
                <td><strong>{n.name}</strong></td>
                <td>{n.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">The prefix shows the network that <em>originally issued</em> the number. Because of Mobile Number Portability (MNP), the subscriber may have ported to a different network since — the current network can differ and cannot be known from the number alone.</p>
    </div>
  );
}

/* ═══════════════════════ 7. Fuel average calculator ═══════════════════════ */

function FuelAverageCalculator() {
  const [distance, setDistance] = useState("450");
  const [mode, setMode] = useState("litres"); // litres | cost
  const [litres, setLitres] = useState("32");
  const [cost, setCost] = useState("8500");
  const [price, setPrice] = useState("265");
  const [vehicle, setVehicle] = useState("car");
  const [monthlyKm, setMonthlyKm] = useState("1200");

  const dist = num(distance);
  const priceN = num(price);
  const fuel = mode === "litres" ? num(litres) : (num(cost) > 0 && priceN > 0 ? num(cost) / priceN : NaN);
  const valid = dist > 0 && fuel > 0;
  const kml = valid ? dist / fuel : NaN;
  const totalCost = valid ? (mode === "cost" ? num(cost) : priceN > 0 ? fuel * priceN : NaN) : NaN;
  const costPerKm = Number.isFinite(totalCost) && dist > 0 ? totalCost / dist : NaN;
  const mKm = num(monthlyKm);
  const monthlyLitres = valid && mKm > 0 ? mKm / kml : NaN;
  const monthlyCost = Number.isFinite(monthlyLitres) && priceN > 0 ? monthlyLitres * priceN : NaN;
  const verdict = !valid ? "" :
    vehicle === "bike" ? (kml >= 45 ? "Excellent for a bike 🏍" : kml >= 35 ? "Good bike average" : "Low for a bike — check tuning, tyre pressure and riding style")
    : vehicle === "car" ? (kml >= 16 ? "Excellent for a car 🚗" : kml >= 12 ? "Decent car average" : kml >= 9 ? "Below average — city driving, AC and load matter" : "Very low — a tune-up / throttle-body cleaning may help")
    : (kml >= 10 ? "Good for a loaded/heavy vehicle" : "Heavy vehicles and full loads naturally drink more fuel");

  return (
    <div className="widget">
      <div className="row">
        <SelectField id="fuel-vehicle" label="Vehicle type" value={vehicle} onChange={setVehicle}
          choices={[["bike", "Motorcycle"], ["car", "Car"], ["heavy", "SUV / pickup / loaded vehicle"]]} />
        <NumField id="fuel-dist" label="Distance travelled (km)" value={distance} onChange={setDistance} min="0" />
        <SelectField id="fuel-mode" label="Fuel measured by" value={mode} onChange={setMode}
          choices={[["litres", "Litres filled"], ["cost", "Amount spent (Rs)"]]} />
      </div>
      <div className="row">
        {mode === "litres"
          ? <NumField id="fuel-litres" label="Fuel used (litres)" value={litres} onChange={setLitres} min="0" />
          : <NumField id="fuel-cost" label="Amount spent (Rs)" value={cost} onChange={setCost} min="0" />}
        <NumField id="fuel-price" label="Fuel price (Rs / litre)" value={price} onChange={setPrice} min="0" />
        <NumField id="fuel-monthly" label="Your monthly driving (km)" value={monthlyKm} onChange={setMonthlyKm} min="0" />
      </div>
      {!valid && <div className="error-box">Enter a distance above zero and the {mode === "litres" ? "litres used" : "amount spent plus the per-litre price"}.</div>}
      {valid && (
        <>
          <ResultGrid rows={[
            { value: `${fmt(kml, 2)} km/l`, label: "Fuel average" },
            { value: `${fmt(100 / kml, 2)} l/100km`, label: "Consumption" },
            { value: Number.isFinite(totalCost) ? pkr(totalCost) : "—", label: "Trip fuel cost" },
            { value: Number.isFinite(costPerKm) ? `${pkr(costPerKm, 2)}/km` : "—", label: "Cost per km" },
            { value: Number.isFinite(monthlyLitres) ? `${fmt(monthlyLitres, 1)} litres` : "—", label: "Monthly fuel" },
            { value: Number.isFinite(monthlyCost) ? pkr(monthlyCost) : "—", label: "Monthly fuel cost" },
          ]} />
          <div className="note-box">{verdict}. For an accurate average, fill the tank full, reset the trip meter, drive normally, then refill to full — the litres you add are the litres you used.</div>
          <div className="btn-row">
            <CopyButton label="Copy result" text={`Fuel average: ${fmt(kml, 2)} km/l over ${fmt(dist, 0)} km using ${fmt(fuel, 2)} litres${Number.isFinite(costPerKm) ? ` — ${pkr(costPerKm, 2)} per km` : ""}.`} />
            <button type="button" className="btn secondary small" onClick={() => {
              setDistance("450"); setMode("litres"); setLitres("32"); setCost("8500"); setPrice("265"); setMonthlyKm("1200");
            }}>↺ Reset</button>
          </div>
        </>
      )}
    </div>
  );
}

/* ═══════════════════════ 8. CPS (click speed) test ═══════════════════════ */

function cpsRank(cps) {
  if (cps >= 12) return "🏆 Godlike — pro gamer fingers!";
  if (cps >= 10) return "🔥 Lightning fast";
  if (cps >= 8) return "⚡ Very fast";
  if (cps >= 6.5) return "💪 Above average";
  if (cps >= 5) return "👍 Average clicker";
  if (cps >= 3.5) return "🐢 Warming up";
  return "🌱 Keep practising";
}

function CpsTest() {
  const [duration, setDuration] = useState(5);
  const [phase, setPhase] = useState("idle"); // idle | running | done
  const [clicks, setClicks] = useState(0);
  const [remaining, setRemaining] = useState(5);
  const [best, setBest] = useState({});
  const startRef = useRef(0);
  const clicksRef = useRef(0);
  const timerRef = useRef(null);

  useEffect(() => { setBest(store.get("hamzix-cps-best", {})); }, []);
  useEffect(() => () => clearInterval(timerRef.current), []);

  const finish = () => {
    clearInterval(timerRef.current);
    setPhase("done");
    setRemaining(0);
    const cps = clicksRef.current / duration;
    setBest((b) => {
      const next = { ...b, [duration]: Math.max(b[duration] || 0, cps) };
      store.set("hamzix-cps-best", next);
      return next;
    });
  };
  const start = () => {
    clicksRef.current = 1;
    setClicks(1);
    startRef.current = Date.now();
    setPhase("running");
    setRemaining(duration);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const left = duration - (Date.now() - startRef.current) / 1000;
      if (left <= 0) finish();
      else setRemaining(left);
    }, 47);
  };
  const press = (e) => {
    e.preventDefault();
    if (phase === "idle") start();
    else if (phase === "running") {
      if ((Date.now() - startRef.current) / 1000 >= duration) { finish(); return; }
      clicksRef.current += 1;
      setClicks(clicksRef.current);
    }
  };
  const reset = (d) => {
    clearInterval(timerRef.current);
    if (d) { setDuration(d); setRemaining(d); }
    setPhase("idle");
    setClicks(0);
    clicksRef.current = 0;
    if (!d) setRemaining(duration);
  };
  const cps = phase === "done" ? clicks / duration
    : phase === "running" ? clicks / Math.max(0.1, duration - remaining) : 0;

  return (
    <div className="widget">
      <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }} role="group" aria-label="Test duration">
        {[1, 5, 10, 30, 60].map((d) => (
          <button key={d} type="button" className={`chip${duration === d ? " active" : ""}`}
            aria-pressed={duration === d} onClick={() => reset(d)}>{d}s</button>
        ))}
      </div>
      <ResultGrid rows={[
        { value: fmt(clicks, 0), label: "Clicks" },
        { value: phase === "idle" ? `${duration}.0s` : `${remaining.toFixed(1)}s`, label: "Time left" },
        { value: phase === "idle" ? "—" : fmt(cps, 2), label: "Clicks / second" },
        { value: best[duration] ? fmt(best[duration], 2) : "—", label: `Best CPS (${duration}s)` },
      ]} />
      {phase === "running" && <ProgressBar value={(1 - remaining / duration) * 100} label="Test progress" />}
      <button type="button" onPointerDown={press} onContextMenu={(e) => e.preventDefault()}
        aria-label={phase === "done" ? "Test finished" : "Click pad — click as fast as you can"}
        style={{
          minHeight: 220, borderRadius: 18, border: "2px dashed var(--output-border)",
          background: phase === "running" ? "var(--accent-soft)" : "var(--surface-2)",
          color: "var(--text)", fontSize: "1.35rem", fontWeight: 800, cursor: phase === "done" ? "default" : "pointer",
          userSelect: "none", WebkitUserSelect: "none", touchAction: "manipulation", width: "100%",
        }}>
        {phase === "idle" && <>🖱 Click here to start<br /><span style={{ fontSize: "0.95rem", fontWeight: 600 }}>Then click as fast as you can for {duration} second{duration > 1 ? "s" : ""}!</span></>}
        {phase === "running" && <>{clicks}<br /><span style={{ fontSize: "0.95rem", fontWeight: 600 }}>Keep clicking!</span></>}
        {phase === "done" && <>{fmt(cps, 2)} CPS<br /><span style={{ fontSize: "1rem", fontWeight: 700 }}>{cpsRank(cps)}</span></>}
      </button>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => reset()}>{phase === "done" ? "↻ Try again" : "↺ Restart"}</button>
        {phase === "done" && (
          <CopyButton label="Copy result" text={`I scored ${fmt(cps, 2)} CPS (${clicks} clicks in ${duration}s) on HamzixTech Studio's CPS test! ${cpsRank(cps)}`} />
        )}
      </div>
      <p className="hint">The timer starts on your first click. Works with mouse and touch; your best score for each duration is saved in this browser. Most people score 5–7 CPS — butterfly and jitter clicking can push past 10.</p>
    </div>
  );
}

/* ═══════════════════════ 9. Habit tracker ═══════════════════════ */

const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function HabitTracker() {
  const [habits, setHabits] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState("");
  useEffect(() => {
    const saved = store.get("hamzix-habits", null);
    setHabits(Array.isArray(saved) ? saved : [
      { id: 1, name: "Fajr prayer", days: {} },
      { id: 2, name: "30 min walk / exercise", days: {} },
      { id: 3, name: "Read / learn something", days: {} },
    ]);
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) store.set("hamzix-habits", habits); }, [habits, loaded]);

  const days = useMemo(() => {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      out.push(d);
    }
    return out;
  }, []);
  const todayKey = dayKey(new Date());
  const toggle = (id, key) => setHabits((h) => h.map((x) =>
    x.id === id ? { ...x, days: { ...x.days, [key]: !x.days[key] } } : x));
  const streak = (habit) => {
    let count = 0;
    const d = new Date();
    if (!habit.days[dayKey(d)]) d.setDate(d.getDate() - 1); // streak survives until end of today
    while (habit.days[dayKey(d)]) { count++; d.setDate(d.getDate() - 1); }
    return count;
  };
  const totalCells = habits.length * 7;
  const doneCells = habits.reduce((sum, h) => sum + days.filter((d) => h.days[dayKey(d)]).length, 0);
  const weekPct = totalCells ? Math.round(doneCells / totalCells * 100) : 0;
  const add = () => {
    const n = name.trim().slice(0, 60);
    if (!n) return;
    setHabits((h) => [...h, { id: Date.now(), name: n, days: {} }]);
    setName("");
  };

  return (
    <div className="widget">
      <div className="row">
        <TextField id="habit-name" label="New habit" value={name} onChange={setName}
          placeholder="e.g. Drink 8 glasses of water" />
        <div className="grow" style={{ alignSelf: "end" }}>
          <button type="button" className="btn" onClick={add} disabled={!name.trim()}>＋ Add habit</button>
        </div>
      </div>
      {habits.length === 0 ? (
        <div className="note-box">No habits yet — add your first one above. Small daily wins beat big occasional efforts. 🌱</div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Habit</th>
                  {days.map((d) => (
                    <th key={dayKey(d)} style={dayKey(d) === todayKey ? { color: "var(--accent)" } : undefined}>
                      {d.toLocaleDateString("en-GB", { weekday: "short" })}<br />{d.getDate()}
                    </th>
                  ))}
                  <th>🔥 Streak</th><th></th>
                </tr>
              </thead>
              <tbody>
                {habits.map((h) => (
                  <tr key={h.id}>
                    <td><strong>{h.name}</strong></td>
                    {days.map((d) => {
                      const k = dayKey(d);
                      return (
                        <td key={k}>
                          <input type="checkbox" checked={!!h.days[k]} onChange={() => toggle(h.id, k)}
                            aria-label={`${h.name} on ${d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" })}`}
                            style={{ width: 22, height: 22, cursor: "pointer" }} />
                        </td>
                      );
                    })}
                    <td>{streak(h)} day{streak(h) === 1 ? "" : "s"}</td>
                    <td>
                      <button type="button" className="btn secondary small" aria-label={`Delete habit ${h.name}`}
                        onClick={() => setHabits((x) => x.filter((y) => y.id !== h.id))}>✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ProgressBar value={weekPct} label={`Last 7 days: ${doneCells} of ${totalCells} check-ins done`} />
          <ResultGrid rows={[
            { value: `${weekPct}%`, label: "Weekly completion" },
            { value: fmt(habits.filter((h) => h.days[todayKey]).length, 0) + ` / ${habits.length}`, label: "Done today" },
            { value: `${Math.max(0, ...habits.map(streak))} days`, label: "Best current streak" },
          ]} />
        </>
      )}
      <p className="hint">Tap a box to mark a day done. Habits and history are saved only in this browser (localStorage) — clearing browser data will erase them. A streak counts back from today (or yesterday, if today isn't done yet).</p>
    </div>
  );
}

/* ═══════════════════════ 10. To-do list ═══════════════════════ */

function TodoList() {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState("medium");
  const [due, setDue] = useState("");
  const [filter, setFilter] = useState("all"); // all | active | done
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    const saved = store.get("hamzix-todos", null);
    setItems(Array.isArray(saved) ? saved : []);
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) store.set("hamzix-todos", items); }, [items, loaded]);

  const add = () => {
    const t = text.trim().slice(0, 200);
    if (!t) return;
    setItems((x) => [{ id: Date.now(), text: t, done: false, priority, due }, ...x]);
    setText(""); setDue("");
  };
  const today = dayKey(new Date());
  const visible = items.filter((i) => filter === "all" || (filter === "done") === i.done);
  const activeCount = items.filter((i) => !i.done).length;
  const doneCount = items.length - activeCount;
  const prioBadge = { high: "🔴 High", medium: "🟡 Medium", low: "🟢 Low" };

  return (
    <div className="widget">
      <div className="row">
        <TextField id="todo-text" label="New task" value={text} onChange={setText} placeholder="What needs doing?" />
        <SelectField id="todo-priority" label="Priority" value={priority} onChange={setPriority}
          choices={[["high", "🔴 High"], ["medium", "🟡 Medium"], ["low", "🟢 Low"]]} />
        <TextField id="todo-due" label="Due date (optional)" value={due} onChange={setDue} type="date" />
        <div className="grow" style={{ alignSelf: "end" }}>
          <button type="button" className="btn" onClick={add} disabled={!text.trim()}>＋ Add task</button>
        </div>
      </div>
      <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }} role="group" aria-label="Filter tasks">
        {[["all", `All (${items.length})`], ["active", `Active (${activeCount})`], ["done", `Done (${doneCount})`]].map(([v, l]) => (
          <button key={v} type="button" className={`chip${filter === v ? " active" : ""}`}
            aria-pressed={filter === v} onClick={() => setFilter(v)}>{l}</button>
        ))}
      </div>
      {visible.length === 0 ? (
        <div className="note-box">
          {items.length === 0 ? "Your list is empty — add your first task above. ✅"
            : filter === "done" ? "Nothing completed yet. You can do it! 💪"
            : "All done — nothing active. Enjoy the clear list! 🎉"}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th></th><th>Task</th><th>Priority</th><th>Due</th><th></th></tr></thead>
            <tbody>
              {visible.map((item) => {
                const overdue = !item.done && item.due && item.due < today;
                return (
                  <tr key={item.id}>
                    <td>
                      <input type="checkbox" checked={item.done} aria-label={`Mark “${item.text}” as ${item.done ? "not done" : "done"}`}
                        style={{ width: 22, height: 22, cursor: "pointer" }}
                        onChange={() => setItems((x) => x.map((y) => y.id === item.id ? { ...y, done: !y.done } : y))} />
                    </td>
                    <td style={item.done ? { textDecoration: "line-through", color: "var(--muted)" } : undefined}>
                      {editId === item.id ? (
                        <input aria-label="Edit task" value={editText} autoFocus
                          onChange={(e) => setEditText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && editText.trim()) {
                              setItems((x) => x.map((y) => y.id === item.id ? { ...y, text: editText.trim().slice(0, 200) } : y));
                              setEditId(null);
                            }
                            if (e.key === "Escape") setEditId(null);
                          }} />
                      ) : item.text}
                    </td>
                    <td>{prioBadge[item.priority] || item.priority}</td>
                    <td style={overdue ? { color: "var(--error)", fontWeight: 700 } : undefined}>
                      {item.due ? `${item.due}${overdue ? " ⚠ overdue" : item.due === today && !item.done ? " (today)" : ""}` : "—"}
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      {editId === item.id ? (
                        <button type="button" className="btn secondary small" disabled={!editText.trim()}
                          onClick={() => {
                            setItems((x) => x.map((y) => y.id === item.id ? { ...y, text: editText.trim().slice(0, 200) } : y));
                            setEditId(null);
                          }}>Save</button>
                      ) : (
                        <button type="button" className="btn secondary small" aria-label={`Edit task ${item.text}`}
                          onClick={() => { setEditId(item.id); setEditText(item.text); }}>✎</button>
                      )}{" "}
                      <button type="button" className="btn secondary small" aria-label={`Delete task ${item.text}`}
                        onClick={() => setItems((x) => x.filter((y) => y.id !== item.id))}>✕</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="btn-row">
        <button type="button" className="btn secondary small" disabled={doneCount === 0}
          onClick={() => setItems((x) => x.filter((y) => !y.done))}>Clear completed ({doneCount})</button>
        {items.length > 0 && (
          <CopyButton label="Copy list" text={items.map((i) => `${i.done ? "☑" : "☐"} ${i.text}${i.due ? ` (due ${i.due})` : ""}`).join("\n")} />
        )}
      </div>
      <p className="hint">Saved only in this browser (localStorage). Press Enter while editing to save, Esc to cancel.</p>
    </div>
  );
}

/* ═══════════════════════ 11. Advanced zakat calculator ═══════════════════════ */

function AdvancedZakatCalculator() {
  const [cash, setCash] = useState("500000");
  const [goldGrams, setGoldGrams] = useState("40");
  const [goldRate, setGoldRate] = useState("21000");
  const [silverGrams, setSilverGrams] = useState("0");
  const [silverRate, setSilverRate] = useState("280");
  const [goods, setGoods] = useState("0");
  const [receivables, setReceivables] = useState("0");
  const [other, setOther] = useState("0");
  const [debts, setDebts] = useState("0");
  const [nisabBasis, setNisabBasis] = useState("silver");

  const v = (s) => Math.max(0, num(s) || 0);
  const goldValue = v(goldGrams) * v(goldRate);
  const silverValue = v(silverGrams) * v(silverRate);
  const assets = v(cash) + goldValue + silverValue + v(goods) + v(receivables) + v(other);
  const net = Math.max(0, assets - v(debts));
  const nisabGold = 87.48 * v(goldRate);
  const nisabSilver = 612.36 * v(silverRate);
  const nisab = nisabBasis === "gold" ? nisabGold : nisabSilver;
  const ratesMissing = (v(goldGrams) > 0 && v(goldRate) === 0) || (v(silverGrams) > 0 && v(silverRate) === 0)
    || (nisabBasis === "gold" && v(goldRate) === 0) || (nisabBasis === "silver" && v(silverRate) === 0);
  const liable = !ratesMissing && nisab > 0 && net >= nisab;
  const zakat = liable ? net * 0.025 : 0;
  const rows = [
    ["Cash in hand & bank accounts", v(cash)],
    [`Gold (${fmt(v(goldGrams))} g × ${pkr(v(goldRate))}/g)`, goldValue],
    [`Silver (${fmt(v(silverGrams))} g × ${pkr(v(silverRate))}/g)`, silverValue],
    ["Business goods / trade inventory", v(goods)],
    ["Receivables (money owed to you, expected back)", v(receivables)],
    ["Other zakatable assets (shares, etc.)", v(other)],
  ];
  const summary = `Zakat calculation\n${rows.map(([l, a]) => `${l}: ${pkr(a)}`).join("\n")}\nTotal assets: ${pkr(assets)}\nLess debts: ${pkr(v(debts))}\nNet zakatable wealth: ${pkr(net)}\nNisab (${nisabBasis} basis): ${pkr(nisab)}\n${liable ? `Zakat due (2.5%): ${pkr(zakat)}` : "Below nisab — no zakat due on this wealth."}`;

  return (
    <div className="widget">
      <div className="row">
        <NumField id="zakat-cash" label="Cash & bank balance (Rs)" value={cash} onChange={setCash} min="0" />
        <NumField id="zakat-goods" label="Business goods / inventory (Rs)" value={goods} onChange={setGoods} min="0" />
        <NumField id="zakat-recv" label="Receivables owed to you (Rs)" value={receivables} onChange={setReceivables} min="0" />
      </div>
      <div className="row">
        <NumField id="zakat-gold-g" label="Gold owned (grams)" value={goldGrams} onChange={setGoldGrams} min="0" />
        <NumField id="zakat-gold-r" label="Gold rate (Rs / gram)" value={goldRate} onChange={setGoldRate} min="0" />
        <NumField id="zakat-silver-g" label="Silver owned (grams)" value={silverGrams} onChange={setSilverGrams} min="0" />
        <NumField id="zakat-silver-r" label="Silver rate (Rs / gram)" value={silverRate} onChange={setSilverRate} min="0" />
      </div>
      <div className="row">
        <NumField id="zakat-other" label="Other zakatable assets (Rs)" value={other} onChange={setOther} min="0" />
        <NumField id="zakat-debts" label="Debts you owe, due now (Rs)" value={debts} onChange={setDebts} min="0" />
        <SelectField id="zakat-nisab" label="Nisab threshold basis" value={nisabBasis} onChange={setNisabBasis}
          choices={[["silver", "Silver nisab (612.36 g) — lower, more cautious"], ["gold", "Gold nisab (87.48 g)"]]} />
      </div>
      {ratesMissing && <div className="error-box" role="alert">Please enter the current per-gram rate for your gold/silver (and for the nisab basis you selected) — check today's local sarafa rate.</div>}
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Item</th><th>Value</th></tr></thead>
          <tbody>
            {rows.map(([l, a]) => <tr key={l}><td>{l}</td><td>{pkr(a)}</td></tr>)}
            <tr><td><strong>Total zakatable assets</strong></td><td><strong>{pkr(assets)}</strong></td></tr>
            <tr><td>Less: debts owed</td><td>− {pkr(v(debts))}</td></tr>
            <tr><td><strong>Net zakatable wealth</strong></td><td><strong>{pkr(net)}</strong></td></tr>
            <tr><td>Nisab ({nisabBasis} basis)</td><td>{nisab > 0 ? pkr(nisab) : "—"}</td></tr>
          </tbody>
        </table>
      </div>
      {!ratesMissing && (
        liable ? (
          <div className="success-box" role="status">
            Your net wealth ({pkr(net)}) is at or above the nisab ({pkr(nisab)}). Zakat due at 2.5% = <strong>{pkr(zakat)}</strong>
            {net > 0 ? ` — about ${pkr(zakat / 12)} per month if you spread it over a year.` : ""}
          </div>
        ) : (
          <div className="note-box" role="status">
            Your net wealth ({pkr(net)}) is below the {nisabBasis} nisab ({pkr(nisab)}), so no zakat is due on this wealth. You would need {pkr(Math.max(0, nisab - net))} more to reach nisab. Giving sadaqah is still always rewarded. 🤲
          </div>
        )
      )}
      <div className="btn-row">
        <CopyButton text={summary} label="Copy breakdown" />
        <button type="button" className="btn secondary small" onClick={() => window.print()}>🖨 Print</button>
        <button type="button" className="btn secondary small" onClick={() => {
          setCash("500000"); setGoldGrams("40"); setGoldRate("21000"); setSilverGrams("0"); setSilverRate("280");
          setGoods("0"); setReceivables("0"); setOther("0"); setDebts("0"); setNisabBasis("silver");
        }}>↺ Reset</button>
      </div>
      <p className="hint">Zakat is 2.5% of net zakatable wealth held for one lunar year (hawl) at or above nisab: 87.48 g of gold or 612.36 g of silver. Your home, car and personal-use items are not zakatable; trade goods are valued at current selling price. Many scholars advise the silver nisab because it benefits the poor more. This is an educational estimate — for jewellery in regular use, pensions, shares and other specific cases, please confirm with a qualified mufti.</p>
    </div>
  );
}

/* ═══════════════════════ 12. Islamic inheritance (faraid) ═══════════════════════ */
/* Basic Hanafi cases with spouse, sons, daughters, father, mother.
   Fixed shares first, residue to the asaba (sons with daughters 2:1,
   otherwise father), then 'awl (proportional reduction) if fixed
   shares exceed the estate, or radd (return of surplus to fixed-share
   heirs other than the spouse) if there is no residuary. */

function computeInheritance({ husband, wives, sons, daughters, father, mother }) {
  const notes = [];
  const hasChildren = sons + daughters > 0;
  const rows = [];
  const add = (key, label, count, share, basis) => {
    if (count > 0) rows.push({ key, label, count, share, basis, fixed: share });
  };

  // Spouse
  if (husband > 0) add("husband", "Husband", 1, hasChildren ? 1 / 4 : 1 / 2, hasChildren ? "1/4 (children present)" : "1/2 (no children)");
  if (wives > 0) add("wives", wives > 1 ? `Wives (${wives}, shared equally)` : "Wife", wives,
    hasChildren ? 1 / 8 : 1 / 4, hasChildren ? "1/8 shared (children present)" : "1/4 shared (no children)");

  // Mother — 1/6 with children; otherwise 1/3, except the 'umariyyah
  // cases (spouse + mother + father) where she takes 1/3 of the remainder.
  const spouseShare = husband > 0 ? (hasChildren ? 1 / 4 : 1 / 2)
    : wives > 0 ? (hasChildren ? 1 / 8 : 1 / 4) : 0;
  if (mother > 0) {
    if (hasChildren) add("mother", "Mother", 1, 1 / 6, "1/6 (children present)");
    else if (spouseShare > 0 && father > 0) {
      add("mother", "Mother", 1, (1 - spouseShare) / 3, "1/3 of the remainder after the spouse ('umariyyah case)");
      notes.push("This is one of the two 'umariyyah cases: with a spouse, mother and father (and no children), the mother receives one-third of what remains after the spouse's share, and the father takes the rest.");
    } else add("mother", "Mother", 1, 1 / 3, "1/3 (no children)");
  }

  // Father — 1/6 fixed with children (plus residue if only daughters);
  // pure residuary when there are no children.
  let fatherResiduary = false;
  if (father > 0) {
    if (sons > 0) add("father", "Father", 1, 1 / 6, "1/6 (son present)");
    else if (daughters > 0) { add("father", "Father", 1, 1 / 6, "1/6 + residue (daughters, no son)"); fatherResiduary = true; }
    else { add("father", "Father", 1, 0, "Residue (no children)"); fatherResiduary = true; }
  }

  // Daughters — fixed share only when there is no son.
  if (daughters > 0 && sons === 0) {
    add("daughters", daughters > 1 ? `Daughters (${daughters}, shared equally)` : "Daughter", daughters,
      daughters === 1 ? 1 / 2 : 2 / 3, daughters === 1 ? "1/2 (only daughter, no son)" : "2/3 shared (daughters, no son)");
  }

  const fixedSum = rows.reduce((s, r) => s + r.fixed, 0);
  let unallocated = 0;

  if (fixedSum > 1 + 1e-9) {
    // 'Awl: every fixed share is reduced in the same proportion.
    rows.forEach((r) => { r.share = r.fixed / fixedSum; r.basis += " → reduced by 'awl"; });
    notes.push(`'Awl applies: the fixed shares add up to more than the whole estate (${(fixedSum * 100).toFixed(1)}%), so each fixed share is reduced proportionally and there is no residue.`);
  } else {
    const residue = 1 - fixedSum;
    if (sons > 0) {
      const parts = sons * 2 + daughters;
      rows.push({ key: "sons", label: sons > 1 ? `Sons (${sons}, shared equally)` : "Son", count: sons,
        share: residue * (2 * sons) / parts, basis: daughters > 0 ? "Residue, son:daughter = 2:1" : "Residue (asaba)" });
      if (daughters > 0) {
        rows.push({ key: "daughters", label: daughters > 1 ? `Daughters (${daughters}, shared equally)` : "Daughter", count: daughters,
          share: residue * daughters / parts, basis: "Residue with sons, son:daughter = 2:1" });
      }
    } else if (fatherResiduary) {
      const fr = rows.find((r) => r.key === "father");
      fr.share += residue;
    } else if (residue > 1e-9) {
      // Radd: surplus returns to fixed-share heirs except the spouse (Hanafi).
      const raddRows = rows.filter((r) => r.key !== "husband" && r.key !== "wives" && r.fixed > 0);
      const raddBase = raddRows.reduce((s, r) => s + r.fixed, 0);
      if (raddBase > 0) {
        raddRows.forEach((r) => {
          r.share = r.fixed + residue * (r.fixed / raddBase);
          r.basis += " + radd (surplus returned)";
        });
        notes.push("Radd applies: after the fixed shares there is a surplus and no residuary heir, so the surplus is returned to the fixed-share heirs (other than the spouse) in proportion to their shares.");
      } else {
        unallocated = residue;
        notes.push("Only a spouse survives in this combination. After the spouse's fixed share, the remainder classically goes to the public treasury (bayt al-mal) or to more distant relatives not covered by this basic calculator — please consult a mufti.");
      }
    }
  }
  return { rows, notes, unallocated };
}

function IslamicInheritanceCalculator() {
  const [estate, setEstate] = useState("2400000");
  const [deductions, setDeductions] = useState("0");
  const [husband, setHusband] = useState("0");
  const [wives, setWives] = useState("1");
  const [sons, setSons] = useState("1");
  const [daughters, setDaughters] = useState("1");
  const [father, setFather] = useState("0");
  const [mother, setMother] = useState("0");

  const counts = {
    husband: clampInt(husband, 0, 1, 0),
    wives: clampInt(wives, 0, 4, 0),
    sons: clampInt(sons, 0, 20, 0),
    daughters: clampInt(daughters, 0, 20, 0),
    father: clampInt(father, 0, 1, 0),
    mother: clampInt(mother, 0, 1, 0),
  };
  const net = Math.max(0, (num(estate) || 0) - Math.max(0, num(deductions) || 0));
  const heirCount = Object.values(counts).reduce((a, b) => a + b, 0);
  const conflict = counts.husband > 0 && counts.wives > 0;
  const valid = net > 0 && heirCount > 0 && !conflict;
  const result = valid ? computeInheritance(counts) : { rows: [], notes: [], unallocated: 0 };
  const summary = valid
    ? [`Islamic inheritance (faraid) — net estate ${pkr(net)}`,
       ...result.rows.map((r) => `${r.label}: ${(r.share * 100).toFixed(2)}% = ${pkr(r.share * net)}${r.count > 1 ? ` (${pkr(r.share * net / r.count)} each)` : ""} — ${r.basis}`),
       ...(result.unallocated > 0 ? [`Unallocated remainder: ${(result.unallocated * 100).toFixed(2)}% = ${pkr(result.unallocated * net)}`] : []),
      ].join("\n")
    : "";

  return (
    <div className="widget">
      <div className="row">
        <NumField id="inh-estate" label="Total estate (Rs)" value={estate} onChange={setEstate} min="0" />
        <NumField id="inh-deductions" label="Less: funeral, debts & wasiyyah (Rs)" value={deductions} onChange={setDeductions} min="0" />
      </div>
      <p className="hint" style={{ margin: 0 }}>Enter the heirs who survive the deceased. The estate is divided after funeral expenses and debts; a wasiyyah (bequest) to non-heirs is limited to one-third of what remains.</p>
      <div className="row">
        <SelectField id="inh-husband" label="Husband survives?" value={husband} onChange={setHusband}
          choices={[["0", "No"], ["1", "Yes"]]} />
        <NumField id="inh-wives" label="Wives (0–4)" value={wives} onChange={setWives} min="0" max="4" step="1" />
        <NumField id="inh-sons" label="Sons" value={sons} onChange={setSons} min="0" max="20" step="1" />
        <NumField id="inh-daughters" label="Daughters" value={daughters} onChange={setDaughters} min="0" max="20" step="1" />
        <SelectField id="inh-father" label="Father survives?" value={father} onChange={setFather}
          choices={[["0", "No"], ["1", "Yes"]]} />
        <SelectField id="inh-mother" label="Mother survives?" value={mother} onChange={setMother}
          choices={[["0", "No"], ["1", "Yes"]]} />
      </div>
      {conflict && <div className="error-box" role="alert">A deceased cannot leave both a husband and wives — please correct the spouse entries.</div>}
      {!conflict && net <= 0 && <div className="error-box">Enter an estate value above zero (after deductions).</div>}
      {!conflict && net > 0 && heirCount === 0 && <div className="error-box">Add at least one surviving heir.</div>}
      {valid && (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Heir</th><th>Share</th><th>Amount</th><th>Each</th><th>Basis</th></tr></thead>
              <tbody>
                {result.rows.map((r) => (
                  <tr key={r.key}>
                    <td><strong>{r.label}</strong></td>
                    <td>{(r.share * 100).toFixed(2)}%</td>
                    <td>{pkr(r.share * net)}</td>
                    <td>{r.count > 1 ? pkr(r.share * net / r.count) : "—"}</td>
                    <td>{r.basis}</td>
                  </tr>
                ))}
                {result.unallocated > 0 && (
                  <tr>
                    <td><strong>Unallocated remainder</strong></td>
                    <td>{(result.unallocated * 100).toFixed(2)}%</td>
                    <td>{pkr(result.unallocated * net)}</td>
                    <td>—</td>
                    <td>See note below</td>
                  </tr>
                )}
                <tr>
                  <td><strong>Total</strong></td>
                  <td><strong>100%</strong></td>
                  <td><strong>{pkr(net)}</strong></td>
                  <td></td><td></td>
                </tr>
              </tbody>
            </table>
          </div>
          {result.notes.map((n, i) => <div key={i} className="note-box">{n}</div>)}
          <div className="btn-row">
            <CopyButton text={summary} label="Copy shares" />
            <button type="button" className="btn secondary small" onClick={() => window.print()}>🖨 Print</button>
            <button type="button" className="btn secondary small" onClick={() => {
              setEstate("2400000"); setDeductions("0"); setHusband("0"); setWives("1");
              setSons("1"); setDaughters("1"); setFather("0"); setMother("0");
            }}>↺ Reset</button>
          </div>
        </>
      )}
      <div className="note-box">
        ⚠ <strong>Educational tool only.</strong> This covers basic Hanafi faraid cases with a spouse, sons, daughters, father and mother. It does not cover grandparents, siblings, grandchildren, half-relations, missing/unborn heirs, or differences between madhhabs. Real inheritance cases must be confirmed with a qualified mufti or scholar before distributing any estate.
      </div>
    </div>
  );
}

/* ═══════════════════════ 13. Ramadan & Eid countdown ═══════════════════════ */

const HIJRI_MONTHS = ["Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani", "Jumada al-Ula", "Jumada al-Akhirah",
  "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhul-Qa'dah", "Dhul-Hijjah"];

function hijriParts(date) {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic", {
      day: "numeric", month: "numeric", year: "numeric",
    }).formatToParts(date);
    const get = (t) => Number(parts.find((p) => p.type === t)?.value);
    return { day: get("day"), month: get("month"), year: get("year") };
  } catch { return null; }
}
function nextHijriDate(month, day) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  for (let i = 0; i < 420; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const h = hijriParts(d);
    if (h && h.month === month && h.day === day) return { date: d, hijri: h };
  }
  return null;
}

function RamadanEidCountdown() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const events = useMemo(() => [
    { key: "ramadan", name: "🌙 Ramadan begins", month: 9, day: 1, note: "1 Ramadan — first fast" },
    { key: "fitr", name: "🎉 Eid al-Fitr", month: 10, day: 1, note: "1 Shawwal" },
    { key: "adha", name: "🐐 Eid al-Adha", month: 12, day: 10, note: "10 Dhul-Hijjah" },
  ].map((e) => ({ ...e, found: nextHijriDate(e.month, e.day) })), []);
  const todayHijri = hijriParts(now);
  const supported = !!todayHijri && events.every((e) => e.found);

  const countdown = (date) => {
    const ms = Math.max(0, date.getTime() - now.getTime());
    const s = Math.floor(ms / 1000);
    return {
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
    };
  };

  if (!supported) {
    return (
      <div className="widget">
        <div className="error-box">Your browser doesn't support the Islamic calendar needed for this countdown. Please try a recent version of Chrome, Edge, Firefox or Safari.</div>
      </div>
    );
  }
  return (
    <div className="widget">
      <div className="success-box" role="status">
        Today is {now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        {" "}— approximately <strong>{todayHijri.day} {HIJRI_MONTHS[todayHijri.month - 1]} {todayHijri.year} AH</strong>.
        {todayHijri.month === 9 && " Ramadan Mubarak! 🌙 May Allah accept your fasts."}
        {todayHijri.month === 10 && todayHijri.day === 1 && " Eid Mubarak! 🎉"}
        {todayHijri.month === 12 && todayHijri.day === 10 && " Eid al-Adha Mubarak! 🐐"}
      </div>
      {events.map((e) => {
        const c = countdown(e.found.date);
        const isToday = c.days === 0 && e.found.date.toDateString() === now.toDateString();
        return (
          <div key={e.key}>
            <div className="field-label">
              {e.name} — {e.note} {e.found.hijri.year} AH ·{" "}
              {e.found.date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              {isToday ? " (today!)" : ""}
            </div>
            <ResultGrid rows={[
              { value: fmt(c.days, 0), label: "Days" },
              { value: fmt(c.hours, 0), label: "Hours" },
              { value: fmt(c.minutes, 0), label: "Minutes" },
              { value: fmt(c.seconds, 0), label: "Seconds" },
            ]} />
          </div>
        );
      })}
      <div className="btn-row">
        <CopyButton label="Copy dates" text={events.map((e) =>
          `${e.name.replace(/^\S+\s/, "")}: ${e.found.date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} (${e.note} ${e.found.hijri.year} AH, approx.)`).join("\n")} />
      </div>
      <p className="hint">Dates are calculated with the browser's built-in Islamic calendar and are <strong>approximate</strong>: in Pakistan the actual start of Ramadan and Eid depends on the Ruet-e-Hilal Committee's moon-sighting announcement and may differ by a day. Countdowns run to local midnight at the start of each day.</p>
    </div>
  );
}

/* ═══════════════════════ 14. Hajj savings planner ═══════════════════════ */

function HajjSavingsPlanner() {
  const [target, setTarget] = useState("1500000");
  const [saved, setSaved] = useState("200000");
  const [monthly, setMonthly] = useState("30000");
  const [targetDate, setTargetDate] = useState("");
  const [increase, setIncrease] = useState("0");

  const targetN = Math.max(0, num(target) || 0);
  const savedN = Math.max(0, num(saved) || 0);
  const monthlyN = Math.max(0, num(monthly) || 0);
  const increaseN = Math.min(30, Math.max(0, num(increase) || 0));
  const remaining = Math.max(0, targetN - savedN);
  const progress = targetN > 0 ? Math.min(100, savedN / targetN * 100) : 0;
  const monthsNeeded = remaining === 0 ? 0 : monthlyN > 0 ? Math.ceil(remaining / monthlyN) : NaN;
  const finishDate = Number.isFinite(monthsNeeded)
    ? new Date(new Date().getFullYear(), new Date().getMonth() + monthsNeeded, 1) : null;
  // required monthly for chosen date
  let requiredMonthly = NaN;
  let monthsToDate = NaN;
  if (targetDate) {
    const td = new Date(`${targetDate}T00:00:00`);
    if (!Number.isNaN(td.getTime())) {
      monthsToDate = Math.max(0, Math.round((td - new Date()) / (1000 * 60 * 60 * 24 * 30.44)));
      requiredMonthly = monthsToDate > 0 ? remaining / monthsToDate : remaining;
    }
  }
  // future cost if prices rise while saving at current pace
  const futureTarget = Number.isFinite(monthsNeeded) && increaseN > 0
    ? targetN * Math.pow(1 + increaseN / 100, monthsNeeded / 12) : NaN;
  const valid = targetN > 0;

  return (
    <div className="widget">
      <div className="row">
        <NumField id="hajj-target" label="Estimated Hajj cost (Rs)" value={target} onChange={setTarget} min="0" />
        <NumField id="hajj-saved" label="Already saved (Rs)" value={saved} onChange={setSaved} min="0" />
        <NumField id="hajj-monthly" label="Monthly saving (Rs)" value={monthly} onChange={setMonthly} min="0" />
      </div>
      <div className="row">
        <TextField id="hajj-date" label="Target date (optional)" value={targetDate} onChange={setTargetDate} type="date" />
        <NumField id="hajj-increase" label="Expected yearly cost increase % (optional)" value={increase} onChange={setIncrease} min="0" max="30" />
      </div>
      {!valid && <div className="error-box">Enter your estimated Hajj cost to start planning. Government and private packages differ — use the figure for the package you hope to take.</div>}
      {valid && (
        <>
          <ProgressBar value={progress} label={`${pkr(savedN)} saved of ${pkr(targetN)}`} />
          <ResultGrid rows={[
            { value: `${fmt(progress, 1)}%`, label: "Saved so far" },
            { value: pkr(remaining), label: "Still needed" },
            { value: remaining === 0 ? "Goal reached 🎉"
              : Number.isFinite(monthsNeeded) ? `${fmt(monthsNeeded, 0)} months (${fmt(monthsNeeded / 12, 1)} years)` : "Add a monthly saving",
              label: "Time to goal at current saving" },
            { value: finishDate && remaining > 0
              ? finishDate.toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "—",
              label: "You could be ready by" },
            ...(targetDate ? [{
              value: Number.isFinite(requiredMonthly) ? pkr(requiredMonthly) : "Pick a future date",
              label: `Monthly saving needed by ${targetDate}`,
            }] : []),
            ...(Number.isFinite(futureTarget) && remaining > 0 ? [{
              value: pkr(futureTarget),
              label: `Cost by then if prices rise ${fmt(increaseN)}%/yr`,
            }] : []),
          ]} />
          {remaining === 0 && <div className="success-box">MashaAllah — you have saved the full estimated amount. May Allah accept your Hajj. 🤲</div>}
          {remaining > 0 && monthlyN === 0 && <div className="note-box">Add a monthly saving amount to see how long the journey will take — even a small regular amount adds up.</div>}
          <div className="btn-row">
            <CopyButton label="Copy plan" text={`Hajj savings plan: target ${pkr(targetN)}, saved ${pkr(savedN)} (${fmt(progress, 1)}%), remaining ${pkr(remaining)}${Number.isFinite(monthsNeeded) && remaining > 0 ? `, saving ${pkr(monthlyN)}/month reaches the goal in about ${monthsNeeded} months` : ""}.`} />
            <button type="button" className="btn secondary small" onClick={() => {
              setTarget("1500000"); setSaved("200000"); setMonthly("30000"); setTargetDate(""); setIncrease("0");
            }}>↺ Reset</button>
          </div>
        </>
      )}
      <p className="hint">Hajj package prices change every year with airfare, riyal rates and government policy, so treat the target as an estimate and re-check it each season. Saving a little extra as a buffer is wise. May Allah grant every Muslim the ability to perform Hajj. 🤲</p>
    </div>
  );
}

/* ═══════════════════════ 15. Urdu OCR ═══════════════════════ */
/* Same Tesseract.js CDN pattern as widgets-gap.js. */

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

function UrduOcr() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [lang, setLang] = useState("urd+eng");
  const [text, setText] = useState("");
  const [progress, setProgress] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const workerRef = useRef(null);
  const cancelledRef = useRef(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => () => { if (workerRef.current) workerRef.current.terminate().catch(() => {}); }, []);

  const pick = (f) => {
    setText(""); setError(""); setStatus("");
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("Please choose an image file (JPG, PNG, WebP…). PDFs are not supported here.");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError(`That image is ${(f.size / 1024 / 1024).toFixed(1)} MB — please use one under 10 MB so recognition stays fast.`);
      return;
    }
    setFile(f);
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
      setStatus(out ? `Done — confidence about ${Math.round(data.confidence || 0)}%. Please proofread carefully.` : "");
      if (!out) setError("No text was recognised. Try a sharper, straight, high-contrast photo with printed text.");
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
      <div>
        <label className="field-label" htmlFor="urdu-ocr-file">Image with Urdu text (max 10 MB)</label>
        <input id="urdu-ocr-file" type="file" accept="image/*"
          onChange={(e) => pick(e.target.files && e.target.files[0])} />
        <p className="hint" style={{ marginTop: 6 }}>Your image never leaves this device — recognition runs in your browser. The OCR engine and language data download once from a free CDN, so the first run needs internet.</p>
      </div>
      {preview && <img className="preview-img" src={preview} alt="Image selected for Urdu OCR" />}
      <div className="row">
        <SelectField id="urdu-ocr-lang" label="Text language" value={lang} onChange={setLang}
          choices={[["urd+eng", "Urdu + English (mixed)"], ["urd", "Urdu only"], ["eng", "English only"]]} />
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
        <label className="field-label" htmlFor="urdu-ocr-out">Recognised text</label>
        <textarea id="urdu-ocr-out" value={text} dir="auto" rows={9}
          placeholder="Extracted Urdu text will appear here — you can edit it before copying."
          onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="btn-row">
        <CopyButton text={text} label="Copy text" />
        <button type="button" className="btn secondary small" disabled={!text}
          onClick={() => downloadText(text, "urdu-ocr.txt")}>⬇ Download .txt</button>
      </div>
      <p className="hint">Honest note: Urdu (Nastaliq) OCR is much harder than English — joined letters and diacritics often confuse the engine. Clear printed text in a simple font works best; handwriting and decorative calligraphy usually fail. Always proofread the result.</p>
    </div>
  );
}

/* ═══════════════════════ 16. Roman Urdu ⇄ Urdu script converter ═══════════════════════ */

const ROMAN_URDU_DICT = {
  // greetings & everyday phrases
  assalamualaikum: "السلام علیکم", assalam: "السلام", alaikum: "علیکم", walaikumassalam: "وعلیکم السلام",
  shukriya: "شکریہ", mehrbani: "مہربانی", khushamdeed: "خوش آمدید", mubarak: "مبارک", khuda: "خدا",
  hafiz: "حافظ", allah: "اللہ", inshallah: "ان شاء اللہ", mashallah: "ما شاء اللہ", alhamdulillah: "الحمدللہ",
  subhanallah: "سبحان اللہ", bismillah: "بسم اللہ", maaf: "معاف", kijiye: "کیجیے", ji: "جی", haan: "ہاں",
  nahi: "نہیں", nahin: "نہیں", theek: "ٹھیک", acha: "اچھا", achha: "اچھا", bohat: "بہت", boht: "بہت",
  // pronouns & question words
  main: "میں", mein: "میں", hum: "ہم", tum: "تم", aap: "آپ", woh: "وہ", wo: "وہ", yeh: "یہ", ye: "یہ",
  mera: "میرا", meri: "میری", mere: "میرے", tera: "تیرا", tumhara: "تمہارا", aapka: "آپ کا", apna: "اپنا",
  uska: "اس کا", iska: "اس کا", unka: "ان کا", kya: "کیا", kyun: "کیوں", kyu: "کیوں", kab: "کب",
  kahan: "کہاں", kidhar: "کدھر", kaun: "کون", kon: "کون", kaise: "کیسے", kesay: "کیسے", kitna: "کتنا",
  kitni: "کتنی", kitne: "کتنے", konsa: "کون سا", kis: "کس", kisi: "کسی", kuch: "کچھ", koi: "کوئی",
  sab: "سب", har: "ہر", jo: "جو", jab: "جب", tab: "تب", ab: "اب", phir: "پھر", bhi: "بھی",
  // common verbs
  hai: "ہے", hain: "ہیں", tha: "تھا", thi: "تھی", thay: "تھے", hoga: "ہوگا", hogi: "ہوگی", hona: "ہونا",
  karna: "کرنا", karo: "کرو", kar: "کر", karta: "کرتا", karti: "کرتی", karte: "کرتے", kiya: "کیا",
  jana: "جانا", jao: "جاؤ", gaya: "گیا", gayi: "گئی", gaye: "گئے", aana: "آنا", aao: "آؤ",
  aaya: "آیا", aayi: "آئی", aaye: "آئے", dena: "دینا", do: "دو", diya: "دیا", lena: "لینا", lo: "لو",
  liya: "لیا", khana: "کھانا", khao: "کھاؤ", peena: "پینا", sona: "سونا", uthna: "اٹھنا", baithna: "بیٹھنا",
  parhna: "پڑھنا", likhna: "لکھنا", bolna: "بولنا", sunna: "سننا", dekhna: "دیکھنا", samajhna: "سمجھنا",
  chahiye: "چاہیے", chahye: "چاہیے", sakta: "سکتا", sakti: "سکتی", sakte: "سکتے", raha: "رہا",
  rahi: "رہی", rahe: "رہے", gayaa: "گیا", milna: "ملنا", mila: "ملا", sochna: "سوچنا", kehna: "کہنا",
  kaha: "کہا", batana: "بتانا", batao: "بتاؤ", seekhna: "سیکھنا", sikhana: "سکھانا", banana: "بنانا",
  banaya: "بنایا", khareedna: "خریدنا", bechna: "بیچنا", chalana: "چلانا", chalna: "چلنا", rukna: "رکنا",
  // people & family
  dost: "دوست", bhai: "بھائی", behen: "بہن", bahin: "بہن", ammi: "امی", abbu: "ابو", maa: "ماں",
  baap: "باپ", walid: "والد", walida: "والدہ", beta: "بیٹا", beti: "بیٹی", bacha: "بچہ", bachay: "بچے",
  larka: "لڑکا", larki: "لڑکی", aadmi: "آدمی", aurat: "عورت", log: "لوگ", insaan: "انسان", mard: "مرد",
  biwi: "بیوی", shohar: "شوہر", khandan: "خاندان", ghar: "گھر", ustad: "استاد", shagird: "شاگرد",
  // everyday nouns
  pani: "پانی", chai: "چائے", roti: "روٹی", chawal: "چاول", gosht: "گوشت", sabzi: "سبزی", phal: "پھل",
  doodh: "دودھ", cheeni: "چینی", namak: "نمک", kitaab: "کتاب", kitab: "کتاب", qalam: "قلم", kagaz: "کاغذ",
  paisa: "پیسہ", paisay: "پیسے", kaam: "کام", nokri: "نوکری", karobar: "کاروبار", dukaan: "دکان",
  bazaar: "بازار", sheher: "شہر", gaon: "گاؤں", mulk: "ملک", pakistan: "پاکستان", masjid: "مسجد",
  school: "اسکول", daftar: "دفتر", hospital: "ہسپتال", gaari: "گاڑی", gari: "گاڑی", sadak: "سڑک",
  rasta: "راستہ", manzil: "منزل", waqt: "وقت", din: "دن", raat: "رات", subah: "صبح", shaam: "شام",
  dopahar: "دوپہر", kal: "کل", aaj: "آج", parson: "پرسوں", saal: "سال", mahina: "مہینہ", hafta: "ہفتہ",
  zindagi: "زندگی", mohabbat: "محبت", dil: "دل", dunya: "دنیا", duniya: "دنیا", khushi: "خوشی",
  gham: "غم", dua: "دعا", namaz: "نماز", roza: "روزہ", eid: "عید", ramadan: "رمضان", hajj: "حج",
  ilm: "علم", taleem: "تعلیم", sehat: "صحت", bimari: "بیماری", dawa: "دوا", khabar: "خبر", baat: "بات",
  naam: "نام", sawal: "سوال", jawab: "جواب", masla: "مسئلہ", mushkil: "مشکل", aasan: "آسان",
  qeemat: "قیمت", daam: "دام", cheez: "چیز", jagah: "جگہ", taraf: "طرف", saath: "ساتھ", baghair: "بغیر",
  // adjectives & adverbs
  bara: "بڑا", bari: "بڑی", chota: "چھوٹا", choti: "چھوٹی", naya: "نیا", nayi: "نئی", purana: "پرانا",
  garam: "گرم", thanda: "ٹھنڈا", tez: "تیز", dheere: "دھیرے", jaldi: "جلدی", der: "دیر", zyada: "زیادہ",
  kam: "کم", pura: "پورا", aadha: "آدھا", pehla: "پہلا", dusra: "دوسرا", aakhri: "آخری", khubsurat: "خوبصورت",
  bura: "برا", behtar: "بہتر", behtreen: "بہترین", sahi: "صحیح", ghalat: "غلط", sach: "سچ", jhoot: "جھوٹ",
  ameer: "امیر", ghareeb: "غریب", khush: "خوش", udaas: "اداس", thaka: "تھکا", bhooka: "بھوکا", pyasa: "پیاسا",
  mazboot: "مضبوط", kamzor: "کمزور", hamesha: "ہمیشہ", kabhi: "کبھی", aksar: "اکثر", shayad: "شاید",
  zaroor: "ضرور", bilkul: "بالکل", sirf: "صرف", lekin: "لیکن", magar: "مگر", aur: "اور", ya: "یا",
  agar: "اگر", to: "تو", kyunki: "کیونکہ", isliye: "اس لیے", warna: "ورنہ", matlab: "مطلب",
  // numbers
  ek: "ایک", doosra: "دوسرا", teen: "تین", chaar: "چار", paanch: "پانچ", chhe: "چھ", saat: "سات",
  aath: "آٹھ", nau: "نو", das: "دس", bees: "بیس", tees: "تیس", chaalees: "چالیس", pachaas: "پچاس",
  sau: "سو", hazaar: "ہزار", lakh: "لاکھ", crore: "کروڑ", karor: "کروڑ",
  // connectors & misc
  mein2: "میں", par: "پر", se: "سے", ko: "کو", ka: "کا", ki: "کی", ke: "کے", ne: "نے",
  tak: "تک", baad: "بعد", pehle: "پہلے", andar: "اندر", bahar: "باہر", upar: "اوپر", neeche: "نیچے",
  saamne: "سامنے", peeche: "پیچھے", qareeb: "قریب", door: "دور", yahan: "یہاں", wahan: "وہاں",
  idhar: "ادھر", udhar: "ادھر", wapis: "واپس", dobara: "دوبارہ", abhi: "ابھی", foran: "فوراً",
  zaroorat: "ضرورت", koshish: "کوشش", kamyabi: "کامیابی", nakami: "ناکامی", mehnat: "محنت",
  website: "ویب سائٹ", mobile: "موبائل", computer: "کمپیوٹر", internet: "انٹرنیٹ", online: "آن لائن",
  order: "آرڈر", delivery: "ڈیلیوری", customer: "گاہک", gahak: "گاہک", paigham: "پیغام", message: "پیغام",
  rabta: "رابطہ", number: "نمبر", tasveer: "تصویر", video: "ویڈیو", channel: "چینل",
  hoon: "ہوں", mujhe: "مجھے", tumhe: "تمہیں", hamein: "ہمیں", humain: "ہمیں", aapko: "آپ کو",
  wala: "والا", wali: "والی", walay: "والے", chalo: "چلو", dekho: "دیکھو", suno: "سنو",
  samjho: "سمجھو", ruko: "رکو", karen: "کریں", karain: "کریں", jayen: "جائیں", ayen: "آئیں",
  khayen: "کھائیں", piyen: "پئیں", likhen: "لکھیں", parhen: "پڑھیں", bolen: "بولیں", sochen: "سوچیں",
};
const URDU_ROMAN_DICT = {};
Object.entries(ROMAN_URDU_DICT).forEach(([roman, urdu]) => {
  if (!urdu.includes(" ") && !(urdu in URDU_ROMAN_DICT)) URDU_ROMAN_DICT[urdu] = roman.replace(/\d+$/, "");
});

function romanWordToUrdu(word) {
  const lower = word.toLowerCase();
  if (ROMAN_URDU_DICT[lower]) return ROMAN_URDU_DICT[lower];
  // phonetic fallback
  const digraphs = [
    ["kh", "خ"], ["gh", "غ"], ["ch", "چ"], ["sh", "ش"], ["zh", "ژ"],
    ["bh", "بھ"], ["ph", "پھ"], ["th", "تھ"], ["dh", "دھ"], ["jh", "جھ"],
    ["aa", "آ"], ["ee", "ی"], ["ii", "ی"], ["oo", "و"], ["uu", "و"],
    ["ai", "ے"], ["au", "او"], ["ay", "ے"], ["ey", "ے"], ["ow", "او"],
  ];
  const letters = {
    b: "ب", c: "ک", d: "د", f: "ف", g: "گ", h: "ہ", j: "ج", k: "ک", l: "ل",
    m: "م", n: "ن", p: "پ", q: "ق", r: "ر", s: "س", t: "ت", v: "و", w: "و",
    x: "کس", y: "ی", z: "ز",
  };
  let out = "";
  let i = 0;
  while (i < lower.length) {
    const two = lower.slice(i, i + 2);
    const dg = digraphs.find(([d]) => d === two);
    if (dg) { out += dg[1]; i += 2; continue; }
    const ch = lower[i];
    if (ch === "a") out += i === 0 ? "ا" : "ا";
    else if (ch === "e") out += "ے";
    else if (ch === "i") out += i === 0 ? "ا" : "";
    else if (ch === "o") out += "و";
    else if (ch === "u") out += i === 0 ? "ا" : "و";
    else if (letters[ch]) out += letters[ch];
    else out += ch;
    i++;
  }
  return out;
}
function romanToUrdu(text) {
  return text.replace(/[A-Za-z]+/g, (w) => romanWordToUrdu(w));
}

const URDU_CHAR_ROMAN = {
  "ا": "a", "آ": "aa", "ب": "b", "پ": "p", "ت": "t", "ٹ": "t", "ث": "s", "ج": "j",
  "چ": "ch", "ح": "h", "خ": "kh", "د": "d", "ڈ": "d", "ذ": "z", "ر": "r", "ڑ": "r",
  "ز": "z", "ژ": "zh", "س": "s", "ش": "sh", "ص": "s", "ض": "z", "ط": "t", "ظ": "z",
  "ع": "a", "غ": "gh", "ف": "f", "ق": "q", "ک": "k", "گ": "g", "ل": "l", "م": "m",
  "ن": "n", "ں": "n", "و": "o", "ہ": "h", "ھ": "h", "ی": "i", "ے": "e", "ؤ": "o",
  "ئ": "i", "أ": "a", "إ": "i", "ٰ": "a", "َ": "a", "ِ": "i", "ُ": "u", "ّ": "",
  "ْ": "", "ء": "", "ة": "a", "ۃ": "a",
};
function urduWordToRoman(word) {
  if (URDU_ROMAN_DICT[word]) return URDU_ROMAN_DICT[word];
  let out = "";
  for (const ch of word) out += URDU_CHAR_ROMAN[ch] ?? ch;
  return out;
}
function urduToRoman(text) {
  return text.replace(/[\u0621-\u064A\u064B-\u065F\u066E-\u06D3\u06FA-\u06FC\u06FF\u0670]+/g, (w) => urduWordToRoman(w));
}

function RomanUrduConverter() {
  const [direction, setDirection] = useState("roman-to-urdu");
  const [input, setInput] = useState("");
  const output = useMemo(
    () => (direction === "roman-to-urdu" ? romanToUrdu(input) : urduToRoman(input)),
    [direction, input],
  );
  const sample = direction === "roman-to-urdu"
    ? "Assalamualaikum dost, aap kaise hain? Main theek hoon, shukriya. HamzixTech aap ke karobar ke liye behtreen website banata hai."
    : "السلام علیکم دوست، آپ کیسے ہیں؟ میں ٹھیک ہوں، شکریہ۔ پاکستان ہمارا پیارا ملک ہے۔";

  return (
    <div className="widget">
      <div className="row">
        <SelectField id="ru-direction" label="Direction" value={direction} onChange={setDirection}
          choices={[["roman-to-urdu", "Roman Urdu → اردو script"], ["urdu-to-roman", "اردو script → Roman Urdu"]]} />
        <div className="grow" style={{ alignSelf: "end" }}>
          <button type="button" className="btn secondary small" disabled={!output}
            onClick={() => {
              setDirection(direction === "roman-to-urdu" ? "urdu-to-roman" : "roman-to-urdu");
              setInput(output);
            }}>⇄ Swap &amp; convert back</button>
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="ru-in">{direction === "roman-to-urdu" ? "Roman Urdu" : "اردو text"}</label>
        <textarea id="ru-in" rows={6} value={input} dir="auto"
          placeholder={direction === "roman-to-urdu" ? "Yahan Roman Urdu likhen…" : "یہاں اردو لکھیں…"}
          onChange={(e) => setInput(e.target.value)} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => setInput(sample)}>Load sample</button>
        <button type="button" className="btn secondary small" onClick={() => setInput("")}>↺ Clear</button>
      </div>
      <div>
        <div className="field-label">{direction === "roman-to-urdu" ? "اردو script" : "Roman Urdu"}</div>
        <div className="output-box" dir="auto" style={{ fontSize: direction === "roman-to-urdu" ? "1.3rem" : undefined, lineHeight: 2 }}>
          {output || <span className="hint">Conversion will appear here as you type.</span>}
        </div>
      </div>
      <div className="btn-row">
        <CopyButton text={output} label="Copy result" />
        <button type="button" className="btn secondary small" disabled={!output}
          onClick={() => downloadText(output, "converted.txt")}>⬇ Download .txt</button>
      </div>
      <p className="hint">Uses a built-in dictionary of {Object.keys(ROMAN_URDU_DICT).length} common words plus phonetic letter rules for everything else, so everyday sentences convert well — but Roman Urdu has no single spelling standard, and names or rare words may come out approximate. Please proofread before publishing.</p>
    </div>
  );
}

/* ═══════════════════════ 17. HamzixTech quote calculator ═══════════════════════ */

const QUOTE_TYPES = {
  landing: { label: "Landing page (single page)", low: 25000, high: 45000, includedPages: 1 },
  business: { label: "Business website", low: 60000, high: 120000, includedPages: 5 },
  ecommerce: { label: "E-commerce / online store", low: 150000, high: 350000, includedPages: 10 },
  custom: { label: "Custom software / web app", low: 250000, high: 800000, includedPages: 0 },
};
const QUOTE_FEATURES = [
  ["admin", "Admin panel / dashboard", 20000, 40000],
  ["payment", "Online payment (card / JazzCash / EasyPaisa)", 25000, 50000],
  ["multilingual", "Multilingual (Urdu + English etc.)", 15000, 30000],
  ["seo", "SEO setup (Google-ready)", 15000, 35000],
  ["booking", "Booking / appointment system", 30000, 60000],
  ["whatsapp", "WhatsApp chat & order buttons", 5000, 10000],
  ["content", "Content writing help", 10000, 25000],
  ["logo", "Logo & branding basics", 10000, 20000],
];
const QUOTE_MAINTENANCE = [8000, 20000]; // per month

function QuoteCalculator() {
  const [type, setType] = useState("business");
  const [pages, setPages] = useState("5");
  const [features, setFeatures] = useState({ admin: true, seo: true, whatsapp: true });
  const [maintenance, setMaintenance] = useState(false);
  const [timeline, setTimeline] = useState("standard");
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");

  const base = QUOTE_TYPES[type];
  const pageCount = clampInt(pages, 1, 200, base.includedPages || 1);
  const extraPages = Math.max(0, pageCount - base.includedPages);
  let low = base.low + extraPages * 3000;
  let high = base.high + extraPages * 6000;
  const chosen = QUOTE_FEATURES.filter(([key]) => features[key]);
  chosen.forEach(([, , lo, hi]) => { low += lo; high += hi; });
  const factor = timeline === "urgent" ? 1.25 : timeline === "relaxed" ? 0.95 : 1;
  const roundK = (n) => Math.round(n * factor / 1000) * 1000;
  const estLow = roundK(low);
  const estHigh = roundK(high);
  const timelineLabel = { relaxed: "Relaxed (no rush)", standard: "Standard", urgent: "Urgent / priority" }[timeline];

  const quoteText = [
    "Assalamualaikum HamzixTech! I would like a quote.",
    name.trim() ? `Name: ${name.trim()}` : null,
    business.trim() ? `Business: ${business.trim()}` : null,
    `Project: ${base.label}`,
    `Pages: ${pageCount}`,
    `Features: ${chosen.length ? chosen.map(([, l]) => l).join(", ") : "Standard"}`,
    maintenance ? "Monthly maintenance: Yes" : null,
    `Timeline: ${timelineLabel}`,
    `Website estimate from calculator: ${pkr(estLow)} – ${pkr(estHigh)}${maintenance ? ` + ${pkr(QUOTE_MAINTENANCE[0])}–${pkr(QUOTE_MAINTENANCE[1])}/month maintenance` : ""}`,
    "Please share the final quote and next steps. Shukriya!",
  ].filter(Boolean).join("\n");
  const waLink = `https://wa.me/923176815009?text=${encodeURIComponent(quoteText)}`;

  return (
    <div className="widget">
      <div className="row">
        <SelectField id="quote-type" label="What do you need?" value={type} onChange={setType}
          choices={Object.entries(QUOTE_TYPES).map(([v, t]) => [v, t.label])} />
        <NumField id="quote-pages" label={`Pages (first ${base.includedPages} included)`} value={pages} onChange={setPages} min="1" max="200" step="1" />
        <SelectField id="quote-timeline" label="Timeline" value={timeline} onChange={setTimeline}
          choices={[["relaxed", "Relaxed — no rush (−5%)"], ["standard", "Standard"], ["urgent", "Urgent / priority (+25%)"]]} />
      </div>
      <div>
        <div className="field-label">Extra features</div>
        <div style={{ display: "grid", gap: 2 }}>
          {QUOTE_FEATURES.map(([key, label, lo, hi]) => (
            <Check key={key} id={`quote-feat-${key}`} label={`${label} (+${pkr(lo)}–${pkr(hi)})`}
              checked={!!features[key]}
              onChange={(v) => setFeatures((f) => ({ ...f, [key]: v }))} />
          ))}
          <Check id="quote-maintenance" label={`Monthly maintenance & updates (+${pkr(QUOTE_MAINTENANCE[0])}–${pkr(QUOTE_MAINTENANCE[1])}/month)`}
            checked={maintenance} onChange={setMaintenance} />
        </div>
      </div>
      <div className="row">
        <TextField id="quote-name" label="Your name (optional)" value={name} onChange={setName} placeholder="e.g. Ahmed Khan" />
        <TextField id="quote-business" label="Business name (optional)" value={business} onChange={setBusiness} placeholder="e.g. Ahmed Electronics, Taunsa" />
      </div>
      <div className="success-box" role="status" style={{ fontSize: "1.05rem" }}>
        Estimated investment: <strong>{pkr(estLow)} – {pkr(estHigh)}</strong>
        {maintenance && <> plus <strong>{pkr(QUOTE_MAINTENANCE[0])}–{pkr(QUOTE_MAINTENANCE[1])}/month</strong> maintenance</>}
        {" "}for a {base.label.toLowerCase()} with {pageCount} page{pageCount === 1 ? "" : "s"}
        {chosen.length ? ` and ${chosen.length} extra feature${chosen.length === 1 ? "" : "s"}` : ""}.
      </div>
      <Output text={quoteText} rows={9} label="Your enquiry message" />
      <div className="btn-row">
        <a className="btn" href={waLink} target="_blank" rel="noopener noreferrer">💬 Send on WhatsApp</a>
        <CopyButton text={quoteText} label="Copy quote" />
        <button type="button" className="btn secondary small" onClick={() => {
          setType("business"); setPages("5"); setFeatures({ admin: true, seo: true, whatsapp: true });
          setMaintenance(false); setTimeline("standard"); setName(""); setBusiness("");
        }}>↺ Reset</button>
      </div>
      <p className="hint">This is a rough estimate to help you budget — the <strong>final quote is confirmed after a short discussion</strong> about your exact requirements, and can be lower or higher depending on design and functionality. HamzixTech, Taunsa — web development, AI and custom software for Pakistani businesses. WhatsApp: +92 317 6815009.</p>
    </div>
  );
}

/* ───────────────────────── export map ───────────────────────── */

export const widgetsFinalC = {
  "css-grid-generator": CssGridGenerator,
  "markdown-editor": MarkdownEditor,
  "code-beautifier": CodeBeautifier,
  "bill-splitter": BillSplitter,
  "cnic-format-checker": CnicFormatChecker,
  "mobile-network-finder": MobileNetworkFinder,
  "fuel-average-calculator": FuelAverageCalculator,
  "cps-test": CpsTest,
  "habit-tracker": HabitTracker,
  "todo-list": TodoList,
  "advanced-zakat-calculator": AdvancedZakatCalculator,
  "islamic-inheritance-calculator": IslamicInheritanceCalculator,
  "ramadan-eid-countdown": RamadanEidCountdown,
  "hajj-savings-planner": HajjSavingsPlanner,
  "urdu-ocr": UrduOcr,
  "roman-urdu-converter": RomanUrduConverter,
  "quote-calculator": QuoteCalculator,
};
