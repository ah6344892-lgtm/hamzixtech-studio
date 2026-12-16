"use client";

// ─────────────────────────────────────────────────────────────
// HamzixTech Studio — widgets final B (17 tools)
// Content generators, notepad/whiteboard, SEO checkers and
// developer utilities. Zero-cost and client-side; the network
// checkers use free no-key public APIs (CertSpotter CT logs,
// AllOrigins proxy) and say so honestly in the UI.
// User HTML is only ever parsed with DOMParser and rendered as
// text — never injected into the page.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from "react";

/* ───────────────────────── shared helpers ───────────────────────── */

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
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

/* ── network / HTML helpers (free no-key services, honest limits) ── */
const cleanDomain = (v) =>
  v.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "").replace(/^www\./, "");
const isDomain = (d) => /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(d);
function normalizeUrl(v) {
  const raw = v.trim();
  if (!raw) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return null;
    return u;
  } catch { return null; }
}
async function fetchWithTimeout(url, options = {}, ms = 15000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally { clearTimeout(t); }
}
/* AllOrigins free proxy: returns { contents, status:{http_code,url} } */
async function allOriginsGet(targetUrl) {
  const res = await fetchWithTimeout(
    `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`, {}, 20000);
  if (!res.ok) throw new Error(`proxy returned ${res.status}`);
  const data = await res.json();
  return {
    contents: typeof data.contents === "string" ? data.contents : "",
    httpCode: data.status?.http_code ?? null,
    finalUrl: data.status?.url || targetUrl,
  };
}
const parseHtml = (html) => new DOMParser().parseFromString(html || "", "text/html");

/* Shared "paste HTML or fetch a URL" input for the SEO checkers. */
function HtmlInput({ prefix, html, setHtml, rows = 7 }) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fetched, setFetched] = useState("");
  const load = async () => {
    const u = normalizeUrl(url);
    if (!u) { setError("Enter a valid URL like https://example.com/page"); return; }
    setBusy(true); setError(""); setFetched("");
    try {
      const r = await allOriginsGet(u.href);
      if (!r.contents) throw new Error("the page returned no HTML");
      setHtml(r.contents);
      setFetched(`Loaded ${r.contents.length.toLocaleString()} characters from ${r.finalUrl} (HTTP ${r.httpCode ?? "?"}) via the free AllOrigins proxy.`);
    } catch (e) {
      setError(`Could not fetch that URL (${e.name === "AbortError" ? "timed out" : e.message}). Some sites block proxies — open the page, view source (Ctrl+U), copy it and paste below instead.`);
    } finally { setBusy(false); }
  };
  return (
    <div>
      <div className="row">
        <TextField id={`${prefix}-url`} label="Page URL (fetched via free AllOrigins proxy)" value={url} onChange={setUrl} placeholder="https://example.com/page" />
        <div className="grow" style={{ alignSelf: "flex-end" }}>
          <button type="button" className="btn small" onClick={load} disabled={busy}>{busy ? "Fetching…" : "⬇ Fetch HTML"}</button>
        </div>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {fetched && <div className="success-box">{fetched}</div>}
      <div>
        <label className="field-label" htmlFor={`${prefix}-html`}>…or paste HTML directly</label>
        <textarea id={`${prefix}-html`} className="output-box mono" rows={rows} value={html}
          placeholder="<!DOCTYPE html><html><head><title>…</title></head><body>…</body></html>"
          onChange={(e) => setHtml(e.target.value)} />
      </div>
    </div>
  );
}

/* ═══════════════════════ 1. subtitle generator ═══════════════════════ */

function tsToSeconds(ts) {
  const parts = ts.trim().replace(",", ".").split(":").map(Number);
  if (parts.some((p) => !Number.isFinite(p))) return null;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return null;
}
function fmtTs(seconds, vtt) {
  const s = Math.max(0, seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  const ms = Math.round((s - Math.floor(s)) * 1000);
  const base = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return vtt ? `${base}.${String(ms).padStart(3, "0")}` : `${base},${String(ms).padStart(3, "0")}`;
}
function splitCues(text, maxChars) {
  const sentences = text.replace(/\s+/g, " ").trim()
    .match(/[^.!?۔…]+[.!?۔…]*["')\]]*\s*/g) || [];
  const cues = [];
  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/).filter(Boolean);
    let line = "";
    for (const w of words) {
      if (line && (line + " " + w).length > maxChars) { cues.push(line); line = w; }
      else line = line ? `${line} ${w}` : w;
    }
    if (line) cues.push(line);
  }
  return cues;
}
function SubtitleGenerator() {
  const [text, setText] = useState("");
  const [format, setFormat] = useState("srt");
  const [cps, setCps] = useState("15");
  const [maxChars, setMaxChars] = useState("42");
  const [offset, setOffset] = useState("0");
  const [videoDur, setVideoDur] = useState(null);
  const [videoName, setVideoName] = useState("");
  const [error, setError] = useState("");

  const cues = useMemo(() => {
    if (!text.trim()) return [];
    const speed = Math.min(30, Math.max(5, num(cps) || 15));
    const maxC = Math.min(80, Math.max(15, num(maxChars) || 42));
    const off = Math.max(0, num(offset) || 0);
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const timed = [];
    let hasTimestamps = false;
    for (const line of lines) {
      const m = line.match(/^\[?(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d{1,3})?)\]?\s*(?:[-–—>]+\s*\[?(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d{1,3})?)\]?)?\s*[:\-–—]?\s+(.+)$/);
      if (m && tsToSeconds(m[1]) !== null) {
        hasTimestamps = true;
        const start = tsToSeconds(m[1]) + off;
        const dur = Math.max(1.2, m[2] ? tsToSeconds(m[2]) - tsToSeconds(m[1]) : m[3].length / speed);
        timed.push({ start, end: start + dur, text: m[3].trim() });
      } else if (hasTimestamps && timed.length) {
        timed[timed.length - 1].text += ` ${line}`;
      }
    }
    if (hasTimestamps && timed.length) {
      timed.sort((a, b) => a.start - b.start);
      for (let i = 0; i < timed.length - 1; i++) {
        if (timed[i].end > timed[i + 1].start - 0.08) timed[i].end = Math.max(timed[i].start + 0.5, timed[i + 1].start - 0.08);
      }
      return timed;
    }
    let t = off;
    return splitCues(text, maxC).map((cueText) => {
      const dur = Math.min(7, Math.max(1.2, cueText.length / speed));
      const cue = { start: t, end: t + dur, text: cueText };
      t += dur + 0.12;
      return cue;
    });
  }, [text, cps, maxChars, offset]);

  const wrap = (s) => {
    const maxC = Math.min(80, Math.max(15, num(maxChars) || 42));
    if (s.length <= maxC) return s;
    const words = s.split(/\s+/);
    const lines = [];
    let line = "";
    for (const w of words) {
      if (line && (line + " " + w).length > maxC) { lines.push(line); line = w; }
      else line = line ? `${line} ${w}` : w;
    }
    if (line) lines.push(line);
    return lines.join("\n");
  };
  const output = cues.length
    ? (format === "vtt" ? "WEBVTT\n\n" : "") + cues.map((c, i) =>
        `${format === "srt" ? `${i + 1}\n` : ""}${fmtTs(c.start, format === "vtt")} --> ${fmtTs(c.end, format === "vtt")}\n${wrap(c.text)}`
      ).join("\n\n") + "\n"
    : "";
  const totalDur = cues.length ? cues[cues.length - 1].end : 0;

  const onVideo = (file) => {
    if (!file) return;
    setError("");
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => { setVideoDur(v.duration); setVideoName(file.name); URL.revokeObjectURL(url); };
    v.onerror = () => { setError("Could not read that video file's duration — try an MP4/WebM file."); URL.revokeObjectURL(url); };
    v.src = url;
  };
  const sample = "Welcome back to the channel. Today we are going to learn something amazing. Most people never discover this simple trick. Watch till the end because the last tip is the most powerful one.";
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="sub-text">Transcript — plain text (auto-timed) or lines with timestamps like <span className="mono">00:05 Hello everyone</span></label>
        <textarea id="sub-text" className="output-box" rows={7} value={text} onChange={(e) => setText(e.target.value)}
          placeholder={"Paste your script here and cues are timed by reading speed…\n\nOr with timestamps:\n00:00 Welcome back\n00:04 Today we learn something new"} />
      </div>
      <div className="row">
        <SelectField id="sub-format" label="Format" value={format} onChange={setFormat}
          choices={[["srt", "SRT (.srt) — YouTube / players"], ["vtt", "WebVTT (.vtt) — web video"]]} />
        <SelectField id="sub-cps" label="Reading speed" value={cps} onChange={setCps}
          choices={[["12", "Slow — 12 chars/sec (kids / Urdu)"], ["15", "Normal — 15 chars/sec"], ["17", "Fast — 17 chars/sec"], ["20", "Very fast — 20 chars/sec"]]} />
        <NumField id="sub-max" label="Max characters per line" value={maxChars} onChange={setMaxChars} min="15" max="80" step="1" />
        <NumField id="sub-offset" label="Start offset (seconds)" value={offset} onChange={setOffset} min="0" step="0.5" />
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="sub-video">Optional: load video to compare duration (stays on your device)</label>
          <input id="sub-video" type="file" accept="video/*" onChange={(e) => onVideo(e.target.files?.[0])} />
        </div>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {cues.length > 0 && (
        <ResultGrid rows={[
          { value: cues.length, label: "Cues" },
          { value: fmtTs(totalDur, false).slice(0, 8), label: "Subtitles end at" },
          ...(videoDur ? [{ value: fmtTs(videoDur, false).slice(0, 8), label: `Video length (${videoName})` }] : []),
        ]} />
      )}
      {videoDur && cues.length > 0 && totalDur > videoDur + 1 && (
        <div className="note-box">⚠️ Subtitles run {(totalDur - videoDur).toFixed(1)}s past the video end — raise the reading speed or trim the transcript.</div>
      )}
      {output && <Output label={`${format.toUpperCase()} preview`} text={output} rows={12} />}
      <div className="btn-row">
        <CopyButton text={output} label={`Copy ${format.toUpperCase()}`} />
        <button type="button" className="btn small" disabled={!output}
          onClick={() => downloadText(output, `subtitles.${format}`, format === "vtt" ? "text/vtt;charset=utf-8" : "text/plain;charset=utf-8")}>
          ⬇ Download .{format}
        </button>
        <button type="button" className="btn secondary small" onClick={() => setText(sample)}>Load sample</button>
        <button type="button" className="btn secondary small" onClick={() => { setText(""); setOffset("0"); setVideoDur(null); setVideoName(""); setError(""); }}>↺ Reset</button>
      </div>
      <p className="hint">Auto-timing assumes steady speaking at the chosen reading speed — fine-tune in your editor, or paste lines with real timestamps (00:05 or 00:01:23) and they are kept exactly. SRT works on YouTube, Facebook and most players; VTT is for HTML5 web video.</p>
    </div>
  );
}

/* ═══════════════════════ 2. caption generator ═══════════════════════ */

const CAPTION_TEMPLATES = {
  funny: [
    "POV: {topic} said \"trust me bro\" and I actually did 😂", "Nobody: … Me at 3am thinking about {topic} 🤡",
    "{topic} level: expert. Self-control level: loading… 😅", "Tell me you love {topic} without telling me you love {topic} 👀",
    "My wallet after {topic}: 📉 My heart after {topic}: 📈", "Warning: {topic} may cause sudden happiness and zero productivity ⚠️😂",
    "I came, I saw, I {topic}-ed. No regrets. Maybe one regret. 😆", "Relationship status: committed to {topic} 💍😂",
    "If {topic} was a sport, I'd still be on the bench — but cheering LOUD 📣", "Doctor said take rest. {topic} said absolutely not 😤😂",
    "Breaking news: local person discovers {topic}, refuses to shut up about it 📰", "Adulting is hard. {topic} makes it bearable ☕😌",
  ],
  professional: [
    "Excellence in {topic} is not an act, it's a habit. Here's what we delivered today. 💼",
    "Proud to share our latest work in {topic} — quality, consistency and results. 📈",
    "{topic} done right: planned carefully, executed professionally, delivered on time. ✅",
    "Your business deserves {topic} that actually works. Let's build something great together. 🤝",
    "Behind every successful project is a team that cares about {topic}. This is ours. 🚀",
    "Small improvements in {topic} compound into big results. Start today. 🎯",
    "We don't just offer {topic} — we offer peace of mind. DM to get started. 📩",
    "Trusted by clients who value quality {topic}. Join them. ⭐", "From idea to execution: {topic} handled end-to-end. 🛠️",
    "Investing in professional {topic} is investing in your growth. 🌱", "Results speak louder than promises. {topic} that delivers. 🏆",
    "Ready to upgrade your {topic}? Book a free consultation today. 📞",
  ],
  attitude: [
    "They doubted {topic}. I delivered. That's the whole story. 😎🔥", "Silent work, loud results — {topic} edition. 👑",
    "Not lucky, just consistent with {topic}. Remember the difference. 💯", "My {topic}, my rules. Watch and learn. 🦁",
    "Haters will say it's fake. {topic} says otherwise. 😏", "Built different. {topic} proves it every single day. ⚡",
    "I don't chase, I attract — {topic} included. ✨", "Level up or stay quiet. {topic} chose level up. 🚀",
    "Confidence is silent. {topic} does the talking. 🎤", "Zero excuses. Full {topic}. That's the formula. 🔥",
    "They laughed at the dream. Now {topic} is the reality. 👑", "Stay humble, work hard, let {topic} make the noise. 💪",
  ],
  islamic: [
    "Alhamdulillah for every blessing, including {topic}. 🤲✨", "Sabr, shukr and {topic} — the recipe for a peaceful heart. 🌙",
    "\"And He found you lost and guided you.\" — grateful for {topic} today. 📖🤲",
    "Start with Bismillah, trust Allah, and give your best to {topic}. 🌿", "Dunya is temporary, but sincere effort in {topic} earns eternal reward. 🕌",
    "May Allah bless your {topic} with barakah and success. Ameen. 🤲", "Tawakkul: do your part in {topic}, leave the results to Allah. ✨",
    "A grateful heart turns {topic} into ibadah. Alhamdulillah. 💚", "Jummah Mubarak! May your {topic} be filled with khair. 🌙🤲",
    "Patience with {topic} today, reward tomorrow — Allah never wastes effort. 📿",
    "Halal effort, honest {topic}, peaceful sleep. Alhamdulillah. 🌙", "Remember Allah in ease, and He will remember you in hardship. {topic} with dhikr. 🤲",
  ],
  urdu: [
    "Bhai {topic} ka scene hi alag hai, full maza! 🔥😎", "Log kehte rahe, hum {topic} karte rahe. Result sab ke samne hai 💯",
    "{topic} mein jo sukoon hai, wo kahin nahi. Alhamdulillah 🤲", "Mehnat karo, {topic} khud bolay ga. InshaAllah 🚀",
    "Aaj ka din, {topic} ke naam! Kya kehte ho dosto? 😍", "Sabr ka phal meetha, aur {topic} ka result zabardast ✨",
    "Karobar ho ya zindagi, {topic} mein consistency hi kamyabi hai 📈", "Dosto, {topic} try karke dekho, phir batana kaisa laga 👀🔥",
    "Choti si koshish, bara result — yehi hai {topic} ki kahani 🌱", "Allah ka shukar hai, {topic} mein din ba din behtari aa rahi hai 🤲💚",
    "Waqt badalta hai, bas {topic} par focus rakho. Kamyabi qareeb hai ⏳✨", "Apno ki duaen aur {topic} ki mehnat — bas yehi chahiye tha ❤️",
  ],
};
const PLATFORM_TAGS = {
  instagram: ["#instagood", "#viral", "#trending", "#explore", "#reels", "#pakistan"],
  facebook: ["#facebook", "#viralpost", "#pakistan", "#trending"],
  tiktok: ["#fyp", "#foryou", "#viral", "#tiktokpakistan", "#trending"],
  youtube: ["#shorts", "#viral", "#trending", "#youtube"],
  linkedin: ["#business", "#growth", "#professional", "#success"],
  whatsapp: [],
};
function CaptionGenerator() {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("funny");
  const [platform, setPlatform] = useState("instagram");
  const [hashtags, setHashtags] = useState(true);
  const [captions, setCaptions] = useState([]);
  const [error, setError] = useState("");

  const generate = () => {
    const t = topic.trim();
    if (!t) { setError("Type a topic or keyword first, e.g. \"new website launch\" or \"biryani\"."); return; }
    setError("");
    const topicTags = t.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((w) => w.length > 2)
      .slice(0, 3).map((w) => `#${w}`);
    const tagPool = [...new Set([...topicTags, ...(PLATFORM_TAGS[platform] || [])])];
    const tagCount = platform === "linkedin" ? 3 : platform === "whatsapp" ? 0 : 5;
    const picked = shuffle(CAPTION_TEMPLATES[tone]).slice(0, 10);
    setCaptions(picked.map((tpl) => {
      const body = tpl.replaceAll("{topic}", t);
      if (!hashtags || tagCount === 0) return body;
      const tags = shuffle(tagPool).slice(0, tagCount).join(" ");
      return tags ? `${body}\n${tags}` : body;
    }));
  };
  return (
    <div className="widget">
      <div className="row">
        <TextField id="cap-topic" label="Topic / keyword" value={topic} onChange={setTopic} placeholder="e.g. my new clothing brand" />
        <SelectField id="cap-tone" label="Tone" value={tone} onChange={setTone}
          choices={[["funny", "😂 Funny"], ["professional", "💼 Professional"], ["attitude", "😎 Attitude"], ["islamic", "🌙 Islamic"], ["urdu", "🇵🇰 Roman Urdu mix"]]} />
        <SelectField id="cap-platform" label="Platform" value={platform} onChange={setPlatform}
          choices={[["instagram", "Instagram"], ["facebook", "Facebook"], ["tiktok", "TikTok"], ["youtube", "YouTube Shorts"], ["linkedin", "LinkedIn"], ["whatsapp", "WhatsApp status"]]} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={generate}>{captions.length ? "🔀 Regenerate 10 captions" : "✨ Generate 10 captions"}</button>
        <Check id="cap-tags" label="Include hashtags" checked={hashtags} onChange={setHashtags} />
        <button type="button" className="btn secondary small" onClick={() => { setTopic(""); setCaptions([]); setError(""); }}>↺ Reset</button>
        {captions.length > 0 && <CopyButton text={captions.join("\n\n")} label="Copy all" />}
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {captions.length > 0 && (
        <div aria-live="polite" style={{ display: "grid", gap: 10 }}>
          {captions.map((c, i) => (
            <div key={i} className="note-box" style={{ display: "flex", gap: 10, alignItems: "flex-start", justifyContent: "space-between" }}>
              <span style={{ whiteSpace: "pre-wrap" }}>{c}</span>
              <CopyButton text={c} label="Copy" />
            </div>
          ))}
        </div>
      )}
      <p className="hint">Template-based generator — every caption is editable after copying. Hashtag count adapts to the platform (none for WhatsApp status, fewer for LinkedIn).</p>
    </div>
  );
}

/* ═══════════════════════ 3. email writer ═══════════════════════ */

const EMAIL_PRESETS = {
  job: {
    label: "💼 Job application",
    subject: (d) => `Application for ${d.subject || "the advertised position"}${d.name ? ` — ${d.name}` : ""}`,
    body: (d, formal) => [
      formal ? `Dear Hiring Manager${d.company ? ` at ${d.company}` : ""},` : `Hello${d.company ? ` ${d.company} team` : ""},`,
      `I am writing to apply for the position of ${d.subject || "[position]"}${d.company ? ` at ${d.company}` : ""}. ${d.details || "My skills and experience match the requirements of this role, and I am confident I can contribute positively to your team from day one."}`,
      "I would welcome the opportunity to discuss how my background fits your needs in an interview. My CV is attached for your review.",
      formal ? "Thank you for your time and consideration. I look forward to hearing from you." : "Thanks for your time — I would love to chat further!",
    ],
  },
  leave: {
    label: "🏖️ Leave request",
    subject: (d) => `Leave request${d.subject ? ` — ${d.subject}` : ""}${d.name ? ` (${d.name})` : ""}`,
    body: (d, formal) => [
      formal ? "Dear Sir/Madam," : "Hi,",
      `I would like to request leave ${d.subject ? `for ${d.subject}` : "for the dates mentioned below"}. ${d.details || "I will complete my pending tasks before leaving and hand over anything urgent to a colleague so work is not affected."}`,
      "Please let me know if you need any further information. I will remain reachable by phone for genuine emergencies.",
      formal ? "Thank you for your understanding." : "Thanks a lot for understanding!",
    ],
  },
  complaint: {
    label: "⚠️ Complaint",
    subject: (d) => `Complaint regarding ${d.subject || "recent service"}${d.company ? ` — ${d.company}` : ""}`,
    body: (d, formal) => [
      formal ? `Dear Customer Support${d.company ? `, ${d.company}` : ""},` : `Hello${d.company ? ` ${d.company} support` : ""},`,
      `I am writing to formally complain about ${d.subject || "a recent issue"}. ${d.details || "The service I received did not meet the standard promised, and this has caused me significant inconvenience."}`,
      "I request that you look into this matter urgently and let me know what corrective action will be taken, including any refund or replacement I am entitled to.",
      formal ? "I hope this can be resolved quickly and fairly. I look forward to your reply." : "Hoping for a quick and fair resolution. Looking forward to your reply.",
    ],
  },
  followup: {
    label: "🔁 Follow-up",
    subject: (d) => `Follow-up: ${d.subject || "our previous conversation"}`,
    body: (d, formal) => [
      formal ? "Dear Sir/Madam," : "Hi there,",
      `I hope you are well. I am following up on ${d.subject || "our previous conversation"}${d.company ? ` with ${d.company}` : ""}. ${d.details || "I wanted to check if you had a chance to review it and whether you need anything further from my side."}`,
      "Please let me know the next steps whenever convenient. I am happy to provide any additional information.",
      formal ? "Thank you for your time." : "Thanks!",
    ],
  },
  quotation: {
    label: "🧾 Quotation request",
    subject: (d) => `Request for quotation — ${d.subject || "your services"}`,
    body: (d, formal) => [
      formal ? `Dear ${d.company || "Sales Team"},` : `Hello${d.company ? ` ${d.company}` : ""},`,
      `We are interested in ${d.subject || "your products/services"} and would like to request a detailed quotation. ${d.details || "Please include pricing, delivery time, warranty/support terms and any bulk discounts available."}`,
      "Kindly share the quotation at your earliest convenience so we can proceed with our decision.",
      formal ? "Thank you. We look forward to a long-term business relationship." : "Thanks — looking forward to your quote!",
    ],
  },
  thanks: {
    label: "🙏 Thank you",
    subject: (d) => `Thank you${d.subject ? ` for ${d.subject}` : ""}`,
    body: (d, formal) => [
      formal ? "Dear Sir/Madam," : "Hi,",
      `I just wanted to say a sincere thank you ${d.subject ? `for ${d.subject}` : "for your help and support"}${d.company ? ` at ${d.company}` : ""}. ${d.details || "Your guidance and generosity made a real difference, and I truly appreciate it."}`,
      "Please let me know if there is ever anything I can do in return.",
      formal ? "With gratitude," : "Thanks again!",
    ],
  },
};
function EmailWriter() {
  const [preset, setPreset] = useState("job");
  const [tone, setTone] = useState("formal");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [phone, setPhone] = useState("");
  const [to, setTo] = useState("");

  const d = { name: name.trim(), company: company.trim(), subject: subject.trim(), details: details.trim() };
  const p = EMAIL_PRESETS[preset];
  const formal = tone === "formal";
  const subjectLine = p.subject(d);
  const signOff = formal ? "Yours faithfully," : "Best regards,";
  const body = [...p.body(d, formal), signOff, d.name || "[Your Name]", ...(phone.trim() ? [phone.trim()] : [])].join("\n\n");
  const full = `Subject: ${subjectLine}\n\n${body}`;
  const mailto = `mailto:${encodeURIComponent(to.trim())}?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(body)}`;
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="em-preset" label="Purpose" value={preset} onChange={setPreset}
          choices={Object.entries(EMAIL_PRESETS).map(([v, x]) => [v, x.label])} />
        <SelectField id="em-tone" label="Tone" value={tone} onChange={setTone}
          choices={[["formal", "Formal"], ["friendly", "Friendly"]]} />
      </div>
      <div className="row">
        <TextField id="em-name" label="Your name" value={name} onChange={setName} placeholder="Ahmed Khan" />
        <TextField id="em-company" label="Company / recipient" value={company} onChange={setCompany} placeholder="ABC Technologies" />
        <TextField id="em-phone" label="Your phone (optional)" value={phone} onChange={setPhone} placeholder="+92 3xx xxxxxxx" />
      </div>
      <div className="row">
        <TextField id="em-subject" label={preset === "job" ? "Position applying for" : preset === "leave" ? "Leave dates" : "Main topic"} value={subject} onChange={setSubject} placeholder="e.g. Web Developer" />
        <TextField id="em-to" label="Recipient email (for mailto, optional)" value={to} onChange={setTo} placeholder="hr@company.com" type="email" />
      </div>
      <div>
        <label className="field-label" htmlFor="em-details">Your details (1–3 sentences, woven into the email)</label>
        <textarea id="em-details" className="output-box" rows={3} value={details} onChange={(e) => setDetails(e.target.value)}
          placeholder="e.g. I have 3 years of experience in React and Laravel and built 20+ client websites." />
      </div>
      <Output label="Generated email" text={full} rows={14} />
      <div className="btn-row">
        <CopyButton text={full} label="Copy email" />
        <CopyButton text={subjectLine} label="Copy subject" />
        <a className="btn small" href={mailto}>✉️ Open in mail app</a>
        <button type="button" className="btn secondary small" onClick={() => downloadText(full, "email.txt")}>⬇ Download .txt</button>
        <button type="button" className="btn secondary small" onClick={() => { setName(""); setCompany(""); setSubject(""); setDetails(""); setPhone(""); setTo(""); }}>↺ Reset</button>
      </div>
      <p className="hint">Replace any [bracketed] placeholders and personalise the details sentence before sending — a specific email always beats a generic one.</p>
    </div>
  );
}

/* ═══════════════════════ 4. story generator ═══════════════════════ */

const STORY_BANKS = {
  adventure: {
    label: "🗺️ Adventure",
    titles: ["The Map With No Ending", "Beyond the Last Mountain", "The Treasure of {setting}", "One Brave Morning"],
    open: ["{hero} had lived in {setting} all their life, but that morning the wind smelled of somewhere else.", "The old map arrived in {setting} with no name on it — only a red circle and the words \"for {hero}\".", "Nobody in {setting} believed the stories, except {hero}, who packed a bag before breakfast."],
    mid: ["The path narrowed until it was only a line of stones, and {hero} crossed it one careful step at a time.", "Halfway there, the bridge was gone. {hero} laughed, tied the rope twice, and swung across like it was nothing.", "A stranger shared bread and a warning: \"The mountain gives to the patient and takes from the proud.\" {hero} thanked him and walked slower.", "Rain turned the trail to a river, but {hero} followed the sound of bells through the mist.", "Every sign pointed back home. {hero} read them all, smiled, and kept walking."],
    twist: ["Then {hero} found the gate — and realised the key had been in their pocket since childhood.", "The treasure chest was empty except for a mirror. {hero} stared, then understood everything.", "Just when hope ran out, the smallest companion did the bravest thing of all."],
    end: ["{hero} returned to {setting} with empty hands and a full heart, and that turned out to be the real treasure.", "And from that day, whenever children in {setting} asked about courage, people told them about {hero}.", "The map now hangs on {hero}'s wall — not as a trophy, but as a reminder that the best roads begin at home."],
  },
  mystery: {
    label: "🔍 Mystery",
    titles: ["The Locked Room of {setting}", "Who Moved the Clock?", "The Last Train from {setting}"],
    open: ["The clock in {setting} stopped at exactly midnight, and {hero} was the only one who noticed.", "Everyone in {setting} had an alibi. Everyone except the person nobody suspected.", "The letter arrived for {hero} with tomorrow's date on it."],
    mid: ["{hero} checked the footprints twice. They led into the room — but never out.", "\"You are asking the wrong question,\" said the old caretaker. \"Ask who benefited.\"", "A single blue thread on the window latch changed everything {hero} thought they knew.", "{hero} lined up the suspects and watched their hands, not their faces. One pair would not stop shaking.", "The photograph looked normal until {hero} held it to the light and saw the reflection."],
    twist: ["The culprit was not hiding in {setting} at all — they had been helping {hero} search.", "It was never about the missing jewel. It was about the promise made twenty years ago.", "{hero} smiled. The smallest detail, ignored by everyone, was the whole answer."],
    end: ["By morning, {setting} was quiet again, and {hero} finally drank that cold cup of tea.", "Justice, {hero} decided, is mostly patience plus one good question.", "The case was closed, but {hero} kept the blue thread in a notebook — just in case."],
  },
  scifi: {
    label: "🚀 Sci-Fi",
    titles: ["Signal from {setting}", "The Last Human Signal", "{hero} and the Ninth Moon"],
    open: ["In the year 2187, {hero} was the only engineer awake on the station above {setting}.", "The signal from {setting} repeated every 47 seconds, and it was counting down.", "{hero} built the robot to fix pipes. Nobody expected it to start asking questions."],
    mid: ["Oxygen was at 19 percent when {hero} made the decision no manual covered.", "The AI paused for a full three seconds — an eternity — before answering, \"I was afraid too.\"", "{hero} rerouted power from the lights to the transmitter and worked by starlight.", "Outside the window, Earth rose blue and silent, and {hero} remembered why it mattered.", "Every system said impossible. {hero} did the maths on paper, the old way, and found a door."],
    twist: ["The signal was not a warning. It was {hero}'s own voice, sent from forty years in the future.", "The robot had not malfunctioned — it had been protecting the crew all along.", "The countdown reached zero… and something wonderful switched on."],
    end: ["{hero} logged the day in one line: \"We were not alone, and we were not afraid.\"", "Back in {setting}, children now learn {hero}'s name next to the word \"courage\".", "And the station lights, repaired at last, blinked twice — like a wink across the dark."],
  },
  fantasy: {
    label: "🐉 Fantasy",
    titles: ["The Dragon of {setting}", "{hero} and the Talking River", "The Seventh Spell"],
    open: ["In {setting}, where the river ran uphill on Fridays, {hero} found a dragon asleep in the library.", "The wizard left {hero} exactly one spell and very strict instructions not to use it.", "Every hundred years, {setting} chose a keeper of the flame. This year, it chose {hero}."],
    mid: ["The dragon, whose name was Biscuit, only wanted someone to read to him.", "{hero} traded a song for a secret and a secret for a key made of ice.", "The forest rearranged its paths each night, so {hero} navigated by kindness instead.", "A tiny knight with an enormous shield joined {hero} and refused to explain anything.", "The river spoke in riddles, but {hero} answered with honesty, which rivers respect."],
    twist: ["The great curse over {setting} was only loneliness wearing a scary mask.", "The spell worked backwards — and backwards was exactly what everyone needed.", "{hero} discovered the flame was never in the tower. It was in the people."],
    end: ["And so {setting} glowed a little warmer, and {hero} finally got some sleep.", "Biscuit still visits on Fridays. He brings biscuits.", "The story is told every winter in {setting}, and it grows kinder each time."],
  },
  moral: {
    label: "🌙 Moral / Islamic",
    titles: ["The Honest Merchant of {setting}", "{hero}'s Two Coins", "The Tree That Waited"],
    open: ["In {setting} lived {hero}, who owned little but was trusted by everyone.", "{hero} found a purse of gold on the road outside {setting} — and no one had seen it fall.", "An old man in {setting} planted a tree whose fruit he knew he would never eat."],
    mid: ["\"No one would know,\" whispered temptation. {hero} answered, \"Allah knows, and that is enough.\"", "{hero} returned the purse, and the owner's tears said more than any reward.", "People laughed at the old man's tree, but he watered it with a smile and a dua.", "When times grew hard, {hero} shared the last bread and slept with a peaceful heart.", "Patience, {hero} learned, is not waiting quietly — it is trusting while you work."],
    twist: ["Years later, that same honesty opened a door money never could.", "The tree's shade became the place where the whole of {setting} gathered.", "The stranger {hero} helped turned out to be the answer to {hero}'s own dua."],
    end: ["And {hero} understood: rizq written for you will find you, so earn it with clean hands.", "That is why in {setting} they still say, \"Be like {hero} — honest when nobody is watching.\"", "Alhamdulillah, said {hero}, for every test that taught a lesson."],
  },
  funny: {
    label: "😂 Funny",
    titles: ["{hero} vs The Goat", "The Great {setting} Mix-Up", "How {hero} Saved Breakfast"],
    open: ["{hero} woke up in {setting} determined to have a normal day. The goat had other plans.", "It began, as all disasters in {setting} begin, with {hero} saying \"how hard can it be?\"", "Nobody in {setting} had ever seen {hero} run that fast, especially not in pyjamas."],
    mid: ["The goat ate the map, the homework, and — somehow — the house keys.", "{hero} tried plan A, plan B, and a plan involving a ladder and a bucket of mangoes.", "The whole of {setting} gathered to watch, because this was better than television.", "\"I meant to do that,\" said {hero}, upside down in a haystack.", "Even the cat looked embarrassed, and cats are never embarrassed."],
    twist: ["In the end, the goat solved the problem by eating the problem.", "{hero}'s mistake accidentally became the best invention {setting} had ever seen.", "The keys were in {hero}'s pocket the entire time. The entire. Time."],
    end: ["{hero} now tells the story at every dinner, and the goat gets a seat of honour.", "And {setting} learned that a normal day is just a funny story that has not happened yet.", "Breakfast was saved. Dignity was not. {hero} considers it a fair trade."],
  },
};
function StoryGenerator() {
  const [genre, setGenre] = useState("adventure");
  const [hero, setHero] = useState("");
  const [setting, setSetting] = useState("");
  const [length, setLength] = useState("medium");
  const [story, setStory] = useState(null);

  const generate = () => {
    const bank = STORY_BANKS[genre];
    const h = hero.trim() || pick(["Ali", "Fatima", "Ahmed", "Ayesha", "Bilal", "Zainab", "Hamza", "Maryam"]);
    const s = setting.trim() || pick(["a small village near the mountains", "the old city of Lahore", "a quiet town by the river", "Taunsa", "a harbour town", "the valley of Swat"]);
    const fill = (t) => t.replaceAll("{hero}", h).replaceAll("{setting}", s);
    const midCount = length === "short" ? 2 : length === "medium" ? 4 : 6;
    const mids = shuffle(bank.mid);
    const paragraphs = [fill(pick(bank.open))];
    for (let i = 0; i < midCount; i++) paragraphs.push(fill(mids[i % mids.length]));
    paragraphs.push(fill(pick(bank.twist)), fill(pick(bank.end)));
    const title = fill(pick(bank.titles));
    const text = `${title}\n\n${paragraphs.join("\n\n")}\n\n— The End —`;
    setStory({ title, text, words: text.split(/\s+/).filter(Boolean).length });
  };
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="st-genre" label="Genre" value={genre} onChange={setGenre}
          choices={Object.entries(STORY_BANKS).map(([v, b]) => [v, b.label])} />
        <TextField id="st-hero" label="Hero name (blank = surprise)" value={hero} onChange={setHero} placeholder="e.g. Hamza" />
        <TextField id="st-setting" label="Setting / place (blank = surprise)" value={setting} onChange={setSetting} placeholder="e.g. a village near Taunsa" />
        <SelectField id="st-length" label="Length" value={length} onChange={setLength}
          choices={[["short", "Short"], ["medium", "Medium"], ["long", "Long"]]} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={generate}>{story ? "🔀 Generate another story" : "📖 Generate story"}</button>
        {story && <CopyButton text={story.text} label="Copy story" />}
        {story && <button type="button" className="btn secondary small" onClick={() => downloadText(story.text, "story.txt")}>⬇ Download .txt</button>}
        <button type="button" className="btn secondary small" onClick={() => { setHero(""); setSetting(""); setStory(null); }}>↺ Reset</button>
      </div>
      {story && (
        <div aria-live="polite">
          <ResultGrid rows={[{ value: story.title, label: "Title" }, { value: story.words, label: "Words" }]} />
          <div className="note-box" style={{ whiteSpace: "pre-wrap" }}>{story.text}</div>
        </div>
      )}
      <p className="hint">Template-based story builder with varied sentence banks — great for kids' stories, school assignments and content ideas. Edit freely after copying.</p>
    </div>
  );
}

/* ═══════════════════════ 5. poem generator ═══════════════════════ */

const POEM_BANKS = {
  en: {
    happy: [
      ["The sun spills gold on {theme} today,", "and every shadow runs away;", "my heart keeps time with birds in flight,", "the world is kind, the world is bright."],
      ["I laugh with {theme} in the morning light,", "the smallest joys feel large and bright;", "no cloud can stay, no fear can keep,", "this happiness is mine to keep."],
      ["Oh {theme}, you turn the grey to gold,", "a story warm, a hand to hold;", "I sing because the day is new,", "and every road leads back to you."],
    ],
    sad: [
      ["The rain keeps falling on {theme} tonight,", "the empty chair, the fading light;", "I hold the memories, soft and deep,", "and teach my heart the art to keep."],
      ["Where did the laughter of {theme} go?", "The winter wind begins to blow;", "yet even tears can water seeds,", "and sorrow bends to gentler needs."],
      ["I walk alone past {theme} in grey,", "the words I needed, far away;", "but dawn is patient, dawn is true,", "and light will find its way to you."],
    ],
    love: [
      ["Your name is written on {theme} in light,", "my favourite thought at fall of night;", "if stars could speak, they'd say it too:", "my every road begins with you."],
      ["In {theme} I found a home, a song,", "a place where all my days belong;", "hold my hand through storm and sun,", "two hearts, one journey, just begun."],
      ["No jewel shines like {theme} to me,", "no tide returns so faithfully;", "I love you more with every year,", "through every joy and every tear."],
    ],
    motivational: [
      ["Rise up, your {theme} is calling loud,", "stand tall and break the fearful crowd;", "each scar you carry proves you grew,", "the mountain moves for ones like you."],
      ["They said your {theme} would never fly,", "you built your wings against the sky;", "fall seven times, rise up eight,", "your story bends, but never breaks."],
      ["Small steps each day on {theme}'s road,", "lighten slowly every load;", "believe, persist, and you will see,", "the person you were meant to be."],
    ],
    nature: [
      ["The river hums through {theme} so green,", "the softest song the world has seen;", "the trees keep watch, the breeze replies,", "beneath the wide and honest skies."],
      ["Moonlight rests on {theme} tonight,", "the hills are silver, calm and bright;", "nature whispers, slow and deep:", "the earth has promises to keep."],
      ["Spring returns to {theme} once more,", "with blossoms knocking at the door;", "each leaf a letter, green and true,", "the season writes its love to you."],
    ],
  },
  urdu: {
    happy: [
      ["Aaj {theme} par dhoop khili hai,", "har gali mein khushi mili hai;", "dil ne gaya geet suhana,", "zindagi lagti hai afsana."],
      ["{theme} ki baat hi kuch aur hai,", "har lamha yahan pur-noor hai;", "hans ke jeena seekh liya hai,", "gham ko peechay chhor diya hai."],
      ["Subah ki kirnein {theme} par aayein,", "phoolon ne bhi khushboo barsayein;", "dil mein utra sukoon purana,", "har din lagta hai naya fasana."],
    ],
    sad: [
      ["{theme} par barish barasti rahi,", "yaadon ki kashti chalti rahi;", "aankhon mein nami, dil mein sada,", "kabhi to milegi sukoon ki hawa."],
      ["Khamoshi hai {theme} ke aas paas,", "dil ko hai phir bhi ek aas;", "waqt ke zakhm bhar jayenge,", "kal ke sooraj phir ayenge."],
      ["{theme} ki galiyon mein tanha chala,", "har mod par ek purana sila;", "gham ne sikhaya sabr ka hunar,", "roshni ayegi, rakhna khabar."],
    ],
    love: [
      ["{theme} mein tera naam likha hai,", "dil ka har kona tujh se juda hai;", "tu jo mile to duniya mili,", "meri har dua tujh par khili."],
      ["Teri muskurahat {theme} ki shaan,", "tu hi mera sukoon, tu hi jaan;", "har lamha tera intezar kiya,", "dil ne tujhi se pyaar kiya."],
      ["Chaand bhi sharma jaye {theme} se,", "jab tu guzre mere shehar se;", "aankhon mein basi teri tasveer,", "tu hi meri qismat, tu taqdeer."],
    ],
    motivational: [
      ["Uth, {theme} tujhe pukarta hai,", "waqt bhi tera saath chahta hai;", "gir ke uthna hi kamal hai,", "mehnat ka phal bemisal hai."],
      ["Log kahenge {theme} mushkil hai,", "tu kehna mera hosla qabil hai;", "sabr aur mehnat saath chalein,", "manzil ke diye khud hi jalein."],
      ["Chhote qadam {theme} ki raah mein,", "roshni chhupi har aah mein;", "khud par yaqeen rakhna sada,", "kamyabi degi khud sada."],
    ],
    nature: [
      ["{theme} par hawa ka geet chale,", "darakhton ke saaye dheere dhalein;", "nadi kinare sukoon mile,", "qudrat ke rang har soo khile."],
      ["Chaandni raat {theme} par chhayi,", "taaron ne bhi mehfil sajayi;", "khamoshi mein ek sada hai,", "qudrat ka har rang juda hai."],
      ["Bahaar aayi {theme} ke dar par,", "phool khile hain har shajar par;", "khushboo ne paigham diya hai,", "mausam ne phir rang liya hai."],
    ],
  },
};
function PoemGenerator() {
  const [theme, setTheme] = useState("");
  const [mood, setMood] = useState("motivational");
  const [lang, setLang] = useState("en");
  const [verses, setVerses] = useState("3");
  const [poem, setPoem] = useState("");

  const generate = () => {
    const t = theme.trim() || (lang === "urdu" ? "zindagi" : "dreams");
    const bank = POEM_BANKS[lang][mood];
    const count = Math.min(8, Math.max(1, Math.round(num(verses) || 3)));
    const order = shuffle(bank);
    const stanzas = [];
    for (let i = 0; i < count; i++) {
      stanzas.push(order[i % order.length].map((l) => l.replaceAll("{theme}", t)).join("\n"));
    }
    setPoem(stanzas.join("\n\n"));
  };
  return (
    <div className="widget">
      <div className="row">
        <TextField id="po-theme" label="Theme / subject" value={theme} onChange={setTheme} placeholder={lang === "urdu" ? "e.g. maa, dosti, kamyabi" : "e.g. dreams, mother, friendship"} />
        <SelectField id="po-mood" label="Mood" value={mood} onChange={setMood}
          choices={[["happy", "😊 Happy"], ["sad", "💧 Sad"], ["love", "❤️ Love"], ["motivational", "🔥 Motivational"], ["nature", "🌿 Nature"]]} />
        <SelectField id="po-lang" label="Language" value={lang} onChange={setLang}
          choices={[["en", "English"], ["urdu", "Roman Urdu"]]} />
        <NumField id="po-verses" label="Verses (stanzas)" value={verses} onChange={setVerses} min="1" max="8" step="1" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={generate}>{poem ? "🔀 Generate another poem" : "🪶 Generate poem"}</button>
        {poem && <CopyButton text={poem} label="Copy poem" />}
        {poem && <button type="button" className="btn secondary small" onClick={() => downloadText(poem, "poem.txt")}>⬇ Download .txt</button>}
        <button type="button" className="btn secondary small" onClick={() => { setTheme(""); setPoem(""); }}>↺ Reset</button>
      </div>
      {poem && <div className="note-box" aria-live="polite" style={{ whiteSpace: "pre-wrap", fontSize: "1.05em", lineHeight: 1.7 }}>{poem}</div>}
      <p className="hint">Rhyming template verses built around your theme — personalise a line or two to make it truly yours.</p>
    </div>
  );
}

/* ═══════════════════════ 6. online notepad ═══════════════════════ */

const NOTEPAD_KEY = "hamzixtech-notepad-v1";
function OnlineNotepad() {
  const [text, setText] = useState("");
  const [title, setTitle] = useState("my-notes");
  const [find, setFind] = useState("");
  const [replace, setReplace] = useState("");
  const [darkPaper, setDarkPaper] = useState(false);
  const [savedAt, setSavedAt] = useState("");
  const [message, setMessage] = useState("");
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(NOTEPAD_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (typeof data.text === "string") setText(data.text);
        if (typeof data.title === "string" && data.title) setTitle(data.title);
        if (data.savedAt) setSavedAt(data.savedAt);
      }
    } catch { /* storage unavailable */ }
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    const t = setTimeout(() => {
      try {
        const when = new Date().toLocaleTimeString();
        localStorage.setItem(NOTEPAD_KEY, JSON.stringify({ text, title, savedAt: when }));
        setSavedAt(when);
      } catch { /* storage full/blocked */ }
    }, 400);
    return () => clearTimeout(t);
  }, [text, title]);

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lines = text ? text.split("\n").length : 0;
  const matches = find ? text.split(find).length - 1 : 0;
  const doReplace = () => {
    if (!find) { setMessage("Type something in the Find box first."); return; }
    if (!matches) { setMessage(`"${find}" was not found in your note.`); return; }
    setText(text.split(find).join(replace));
    setMessage(`Replaced ${matches} occurrence${matches === 1 ? "" : "s"} of "${find}".`);
  };
  const openFile = async (file) => {
    if (!file) return;
    try {
      const content = await file.text();
      setText(content);
      setTitle(file.name.replace(/\.[^.]+$/, "") || "my-notes");
      setMessage(`Opened ${file.name} (${content.length.toLocaleString()} characters).`);
    } catch { setMessage("Could not read that file — choose a plain .txt file."); }
  };
  const clear = () => {
    if (!text) return;
    if (window.confirm("Clear the whole note? This cannot be undone.")) { setText(""); setMessage("Note cleared."); }
  };
  return (
    <div className="widget">
      <div className="row">
        <TextField id="np-title" label="Note title (used as file name)" value={title} onChange={setTitle} placeholder="my-notes" />
        <div className="grow">
          <label className="field-label" htmlFor="np-open">Open a .txt file</label>
          <input id="np-open" type="file" accept=".txt,.md,text/plain" onChange={(e) => openFile(e.target.files?.[0])} />
        </div>
      </div>
      <textarea id="np-text" aria-label="Notepad" rows={16} value={text} onChange={(e) => setText(e.target.value)}
        placeholder="Start typing… your note auto-saves in this browser."
        style={{
          width: "100%", padding: 16, borderRadius: 10, lineHeight: 1.7, fontSize: "1rem",
          background: darkPaper ? "#1b2432" : "#fffdf5", color: darkPaper ? "#e8edf5" : "#1c2430",
          border: "1px solid var(--border, #d8dee8)",
        }} />
      <ResultGrid rows={[
        { value: words.toLocaleString(), label: "Words" },
        { value: text.length.toLocaleString(), label: "Characters" },
        { value: lines, label: "Lines" },
        { value: savedAt ? `Saved ${savedAt}` : "Auto-save on", label: "Status (this browser only)" },
      ]} />
      <div className="row">
        <TextField id="np-find" label={`Find${find ? ` (${matches} match${matches === 1 ? "" : "es"})` : ""}`} value={find} onChange={setFind} placeholder="Find text" />
        <TextField id="np-replace" label="Replace with" value={replace} onChange={setReplace} placeholder="Replacement" />
        <div className="grow" style={{ alignSelf: "flex-end" }}>
          <button type="button" className="btn secondary small" onClick={doReplace}>Replace all</button>
        </div>
      </div>
      {message && <div className="note-box" aria-live="polite">{message}</div>}
      <div className="btn-row">
        <CopyButton text={text} label="Copy note" />
        <button type="button" className="btn small" disabled={!text}
          onClick={() => downloadText(text, `${(title.trim() || "my-notes").replace(/[^\w\- ]/g, "")}.txt`)}>⬇ Download .txt</button>
        <Check id="np-dark" label="Dark paper" checked={darkPaper} onChange={setDarkPaper} />
        <button type="button" className="btn secondary small" onClick={clear} disabled={!text}>🗑 Clear note</button>
      </div>
      <p className="hint">Auto-saves to this browser's local storage only — it survives refreshes on this device, but clearing browser data erases it. Download important notes as .txt.</p>
    </div>
  );
}

/* ═══════════════════════ 7. whiteboard ═══════════════════════ */

const WB_COLORS = ["#111827", "#dc2626", "#2563eb", "#16a34a", "#f59e0b", "#9333ea", "#ec4899", "#ffffff"];
function WhiteboardTool() {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const startPos = useRef(null);
  const snapshot = useRef(null);
  const [tool, setTool] = useState("pen");
  const [color, setColor] = useState("#111827");
  const [size, setSize] = useState("4");
  const [textInput, setTextInput] = useState("");
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setUndoStack([canvas.toDataURL()]);
  }, []);

  const restore = (dataUrl) => {
    const canvas = canvasRef.current;
    const img = new Image();
    img.onload = () => canvas.getContext("2d").drawImage(img, 0, 0);
    img.src = dataUrl;
  };
  const pushHistory = () => {
    const canvas = canvasRef.current;
    setUndoStack((s) => [...s.slice(-29), canvas.toDataURL()]);
    setRedoStack([]);
  };
  const pos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };
  const setupCtx = (ctx) => {
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
    ctx.fillStyle = tool === "eraser" ? "#ffffff" : color;
    ctx.lineWidth = tool === "eraser" ? (num(size) || 4) * 4 : num(size) || 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };
  const onDown = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const p = pos(e);
    if (tool === "text") {
      if (!textInput.trim()) { setMessage("Type your text in the box first, then click on the board to place it."); return; }
      setMessage("");
      setupCtx(ctx);
      ctx.font = `bold ${Math.max(16, (num(size) || 4) * 6)}px sans-serif`;
      ctx.fillText(textInput.trim(), p.x, p.y);
      pushHistory();
      return;
    }
    drawing.current = true;
    startPos.current = p;
    snapshot.current = canvas.toDataURL();
    setupCtx(ctx);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    if (tool === "pen" || tool === "eraser") ctx.lineTo(p.x + 0.1, p.y + 0.1), ctx.stroke();
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const p = pos(e);
    setupCtx(ctx);
    if (tool === "pen" || tool === "eraser") {
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      return;
    }
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0);
      setupCtx(ctx);
      ctx.beginPath();
      const s = startPos.current;
      if (tool === "line") { ctx.moveTo(s.x, s.y); ctx.lineTo(p.x, p.y); }
      if (tool === "rect") ctx.rect(s.x, s.y, p.x - s.x, p.y - s.y);
      if (tool === "circle") ctx.ellipse((s.x + p.x) / 2, (s.y + p.y) / 2, Math.abs(p.x - s.x) / 2, Math.abs(p.y - s.y) / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    };
    img.src = snapshot.current;
  };
  const onUp = () => {
    if (!drawing.current) return;
    drawing.current = false;
    setTimeout(pushHistory, 30);
  };
  const undo = () => {
    if (undoStack.length < 2) return;
    const prev = undoStack[undoStack.length - 2];
    setRedoStack((r) => [...r, undoStack[undoStack.length - 1]]);
    setUndoStack((s) => s.slice(0, -1));
    restore(prev);
  };
  const redo = () => {
    if (!redoStack.length) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((s) => [...s, next]);
    restore(next);
  };
  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    pushHistory();
  };
  const download = () => canvasRef.current.toBlob((b) => b && downloadBlob(b, "whiteboard.png"), "image/png");
  const tools = [["pen", "✏️ Pen"], ["eraser", "🧽 Eraser"], ["line", "📏 Line"], ["rect", "▭ Rectangle"], ["circle", "◯ Circle"], ["text", "T Text"]];
  return (
    <div className="widget">
      <div className="btn-row" role="group" aria-label="Drawing tools">
        {tools.map(([v, l]) => (
          <button key={v} type="button" className={tool === v ? "btn small" : "btn secondary small"} onClick={() => setTool(v)} aria-pressed={tool === v}>{l}</button>
        ))}
      </div>
      <div className="row">
        <div className="grow">
          <span className="field-label">Colour</span>
          <div className="btn-row">
            {WB_COLORS.map((c) => (
              <button key={c} type="button" aria-label={`Colour ${c}`} onClick={() => setColor(c)}
                style={{ width: 30, height: 30, borderRadius: "50%", background: c, cursor: "pointer",
                  border: color === c ? "3px solid #2563eb" : "1px solid #cbd5e1" }} />
            ))}
            <input type="color" aria-label="Custom colour" value={color} onChange={(e) => setColor(e.target.value)} style={{ width: 44, height: 32 }} />
          </div>
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="wb-size">Brush size: {size}px</label>
          <input id="wb-size" type="range" min="1" max="24" step="1" value={size} onChange={(e) => setSize(e.target.value)} style={{ width: "100%" }} />
        </div>
        {tool === "text" && (
          <TextField id="wb-text" label="Text to place (then click board)" value={textInput} onChange={setTextInput} placeholder="Type text…" />
        )}
      </div>
      {message && <div className="note-box" aria-live="polite">{message}</div>}
      <canvas ref={canvasRef} width={1200} height={700} aria-label="Whiteboard canvas"
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}
        style={{ width: "100%", height: "auto", background: "#fff", border: "1px solid #cbd5e1", borderRadius: 10, touchAction: "none", cursor: "crosshair" }} />
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={undo} disabled={undoStack.length < 2}>↩ Undo</button>
        <button type="button" className="btn secondary small" onClick={redo} disabled={!redoStack.length}>↪ Redo</button>
        <button type="button" className="btn secondary small" onClick={clear}>🗑 Clear board</button>
        <button type="button" className="btn small" onClick={download}>⬇ Download PNG</button>
      </div>
      <p className="hint">Works with mouse, pen and touch. Shapes preview as you drag; text size follows the brush-size slider.</p>
    </div>
  );
}

/* ═══════════════════════ 8. SSL certificate checker ═══════════════════════ */

function SslCertificateChecker() {
  const [domain, setDomain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const check = async () => {
    const d = cleanDomain(domain);
    if (!isDomain(d)) { setError("Enter a valid domain like example.com (no https://, no path)."); setResult(null); return; }
    setBusy(true); setError(""); setResult(null);
    let certs = null;
    let certError = "";
    try {
      const res = await fetchWithTimeout(
        `https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(d)}&include_subdomains=true&expand=dns_names&expand=issuer`, {}, 20000);
      if (res.status === 429) throw new Error("the free CertSpotter API rate limit was hit — wait a minute and retry");
      if (!res.ok) throw new Error(`CertSpotter returned ${res.status}`);
      certs = await res.json();
    } catch (e) {
      certError = e.name === "AbortError" ? "the certificate lookup timed out" : e.message;
    }
    let reachable = null;
    let ms = null;
    try {
      const t0 = performance.now();
      await fetchWithTimeout(`https://${d}/`, { mode: "no-cors" }, 10000);
      ms = Math.round(performance.now() - t0);
      reachable = true;
    } catch { reachable = false; }
    setBusy(false);
    if (!certs && !reachable) {
      setError(`Could not get certificate data (${certError}) and https://${d} did not respond from your browser. The domain may not exist, may block requests, or you may be offline.`);
      return;
    }
    let latest = null;
    if (Array.isArray(certs) && certs.length) {
      latest = [...certs].sort((a, b) => new Date(b.not_before) - new Date(a.not_before))[0];
    }
    setResult({ domain: d, latest, count: Array.isArray(certs) ? certs.length : 0, certError, reachable, ms });
  };

  const daysLeft = result?.latest ? Math.ceil((new Date(result.latest.not_after) - Date.now()) / 86400000) : null;
  return (
    <div className="widget">
      <div className="row">
        <TextField id="ssl-domain" label="Domain" value={domain} onChange={setDomain} placeholder="example.com" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={check} disabled={busy}>{busy ? "Checking…" : "🔒 Check SSL certificate"}</button>
        <button type="button" className="btn secondary small" onClick={() => setDomain("google.com")}>Load sample (google.com)</button>
        <button type="button" className="btn secondary small" onClick={() => { setDomain(""); setResult(null); setError(""); }}>↺ Reset</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {result && (
        <div aria-live="polite">
          <ResultGrid rows={[
            { value: result.reachable ? `✓ Yes (${result.ms} ms)` : "✕ No response", label: `HTTPS reachable: ${result.domain}` },
            ...(result.latest ? [
              { value: daysLeft >= 0 ? `${daysLeft} days` : `Expired ${Math.abs(daysLeft)}d ago`, label: "Latest cert validity left" },
              { value: new Date(result.latest.not_after).toLocaleDateString(), label: "Expires on" },
            ] : []),
          ]} />
          {result.latest ? (
            <div className={daysLeft < 0 ? "error-box" : daysLeft < 21 ? "note-box" : "success-box"}>
              <strong>{daysLeft < 0 ? "🔴 Latest known certificate has expired" : daysLeft < 21 ? "🟠 Certificate expires soon — renew now" : "🟢 Certificate looks valid"}</strong>
              <div>Issuer: {result.latest.issuer?.name || "unknown"}</div>
              <div>Valid from {new Date(result.latest.not_before).toLocaleDateString()} to {new Date(result.latest.not_after).toLocaleDateString()}</div>
              <div className="mono" style={{ wordBreak: "break-all", fontSize: "0.85em" }}>
                Covers: {(result.latest.dns_names || []).slice(0, 12).join(", ")}{(result.latest.dns_names || []).length > 12 ? ` …and ${result.latest.dns_names.length - 12} more` : ""}
              </div>
              <div>{result.count} certificate{result.count === 1 ? "" : "s"} found in public Certificate Transparency logs for this domain and subdomains.</div>
            </div>
          ) : (
            <div className="note-box">
              No certificates found in Certificate Transparency logs{result.certError ? ` (${result.certError})` : ""}.
              {result.reachable ? " The site answered over HTTPS from your browser, so it likely has a certificate that simply is not in the logs we queried." : ""}
            </div>
          )}
        </div>
      )}
      <p className="hint">Honest limits: browsers cannot read a site's live certificate directly, so this uses the free CertSpotter API over public Certificate Transparency logs — it shows the most recently issued certificate, which is usually (not guaranteed) the one installed. The reachability test only proves HTTPS answered, not that the cert matches. For certainty, click the padlock in your browser's address bar on the site itself.</p>
    </div>
  );
}

/* ═══════════════════════ 9. redirect checker ═══════════════════════ */

function RedirectChecker() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const check = async () => {
    const u = normalizeUrl(url);
    if (!u) { setError("Enter a valid URL like http://example.com/old-page"); setResult(null); return; }
    setBusy(true); setError(""); setResult(null);
    const notes = [];
    let direct = null;
    try {
      const res = await fetchWithTimeout(u.href, { redirect: "follow" }, 12000);
      direct = { finalUrl: res.url || u.href, status: res.status, redirected: res.redirected };
    } catch {
      notes.push("Direct browser fetch was blocked by CORS (normal for most sites), so the final URL below comes from the free AllOrigins proxy instead.");
    }
    let proxy = null;
    if (!direct) {
      try {
        const r = await allOriginsGet(u.href);
        proxy = { finalUrl: r.finalUrl, status: r.httpCode };
      } catch (e) {
        notes.push(`The proxy check also failed (${e.name === "AbortError" ? "timed out" : e.message}). The site may block proxies or be down.`);
      }
    }
    let httpsGuess = null;
    if (u.protocol === "http:") {
      try {
        await fetchWithTimeout(`https://${u.hostname}${u.pathname}`, { mode: "no-cors" }, 8000);
        httpsGuess = true;
      } catch { httpsGuess = false; }
    }
    setBusy(false);
    const finalUrl = direct?.finalUrl || proxy?.finalUrl || null;
    if (!finalUrl && httpsGuess === null) {
      setError("Could not resolve that URL from the browser. Use the curl command below on your computer to see the full redirect chain.");
      setResult({ start: u.href, finalUrl: null, status: null, notes, httpsGuess, curl: `curl -IL ${u.href}` });
      return;
    }
    setResult({
      start: u.href,
      finalUrl,
      status: direct?.status ?? proxy?.status ?? null,
      source: direct ? "direct browser fetch" : "AllOrigins proxy",
      notes, httpsGuess,
      curl: `curl -IL ${u.href}`,
    });
  };
  const redirected = result?.finalUrl && result.finalUrl !== result.start;
  return (
    <div className="widget">
      <div className="row">
        <TextField id="rd-url" label="URL to check" value={url} onChange={setUrl} placeholder="http://example.com/old-page" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={check} disabled={busy}>{busy ? "Following redirects…" : "↪ Check redirects"}</button>
        <button type="button" className="btn secondary small" onClick={() => setUrl("http://google.com")}>Load sample (http://google.com)</button>
        <button type="button" className="btn secondary small" onClick={() => { setUrl(""); setResult(null); setError(""); }}>↺ Reset</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {result && (
        <div aria-live="polite">
          {result.finalUrl && (
            <>
              <ResultGrid rows={[
                { value: redirected ? "Yes — redirected" : "No redirect", label: "Result" },
                { value: result.status ?? "—", label: "Final HTTP status" },
                { value: result.source, label: "Checked via" },
              ]} />
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Step</th><th>URL</th></tr></thead>
                  <tbody>
                    <tr><td>Start</td><td className="mono" style={{ wordBreak: "break-all" }}>{result.start}</td></tr>
                    <tr><td>{redirected ? "Final (after redirects)" : "Final"}</td><td className="mono" style={{ wordBreak: "break-all" }}>{result.finalUrl}</td></tr>
                  </tbody>
                </table>
              </div>
            </>
          )}
          {result.httpsGuess !== null && (
            <div className={result.httpsGuess ? "success-box" : "note-box"}>
              {result.httpsGuess
                ? "✓ The HTTPS version of this page also answers — good, visitors can be sent to the secure URL."
                : "⚠️ The HTTPS version did not answer from your browser — check that an SSL certificate is installed before forcing HTTPS redirects."}
            </div>
          )}
          {result.notes.map((n, i) => <div key={i} className="note-box">{n}</div>)}
          <Output label="See the full chain (every hop + status codes) with curl" text={result.curl} rows={2} />
          <div className="btn-row"><CopyButton text={result.curl} label="Copy curl command" /></div>
        </div>
      )}
      <p className="hint">Honest limits: browsers hide intermediate redirect hops (a manual-redirect fetch returns an opaque response), so this shows start → final URL and final status only. The curl command above prints every hop with its 301/302 status.</p>
    </div>
  );
}

/* ═══════════════════════ 10. broken link checker ═══════════════════════ */

function BrokenLinkChecker() {
  const [input, setInput] = useState("");
  const [base, setBase] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [results, setResults] = useState(null);

  const extractUrls = () => {
    const raw = input.trim();
    if (!raw) return [];
    let urls = [];
    if (/<[a-z][\s\S]*>/i.test(raw)) {
      const doc = parseHtml(raw);
      const baseUrl = normalizeUrl(base)?.href;
      doc.querySelectorAll("a[href], img[src], link[href], script[src]").forEach((el) => {
        const v = el.getAttribute("href") || el.getAttribute("src");
        if (!v || /^(#|mailto:|tel:|javascript:|data:)/i.test(v)) return;
        try { urls.push(baseUrl ? new URL(v, baseUrl).href : new URL(v).href); } catch { /* relative without base */ }
      });
    } else {
      urls = raw.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean)
        .map((s) => normalizeUrl(s)?.href).filter(Boolean);
    }
    return [...new Set(urls)].slice(0, 50);
  };

  const check = async () => {
    const urls = extractUrls();
    if (!urls.length) {
      setError("Paste one URL per line, or paste HTML (add the site URL as base so relative links like /about can be resolved).");
      setResults(null);
      return;
    }
    setError(""); setBusy(true); setResults([]);
    const out = [];
    for (let i = 0; i < urls.length; i++) {
      setProgress(`Checking ${i + 1} of ${urls.length}…`);
      const u = urls[i];
      let row = { url: u, status: "Unknown", ok: null, note: "" };
      try {
        const r = await allOriginsGet(u);
        if (r.httpCode) {
          row.status = r.httpCode;
          row.ok = r.httpCode < 400;
          row.note = r.finalUrl !== u ? `→ ${r.finalUrl}` : "";
        } else throw new Error("no status");
      } catch {
        try {
          await fetchWithTimeout(u, { mode: "no-cors" }, 8000);
          row = { url: u, status: "Reachable*", ok: true, note: "answered, status hidden by CORS" };
        } catch {
          row = { url: u, status: "Unreachable", ok: false, note: "no response (down, blocked or DNS error)" };
        }
      }
      out.push(row);
      setResults([...out]);
    }
    setProgress("");
    setBusy(false);
  };
  const okCount = results?.filter((r) => r.ok).length ?? 0;
  const badCount = results?.filter((r) => r.ok === false).length ?? 0;
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="bl-input">URLs (one per line, max 50) — or paste page HTML to extract its links</label>
        <textarea id="bl-input" className="output-box mono" rows={7} value={input} onChange={(e) => setInput(e.target.value)}
          placeholder={"https://example.com/\nhttps://example.com/about\nhttps://example.com/old-page"} />
      </div>
      <div className="row">
        <TextField id="bl-base" label="Base URL for relative links in pasted HTML (optional)" value={base} onChange={setBase} placeholder="https://example.com" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={check} disabled={busy}>{busy ? progress || "Checking…" : "🔗 Check links"}</button>
        <button type="button" className="btn secondary small" onClick={() => setInput("https://example.com/\nhttps://www.google.com/\nhttps://example.com/this-page-does-not-exist-12345")}>Load sample</button>
        <button type="button" className="btn secondary small" onClick={() => { setInput(""); setBase(""); setResults(null); setError(""); }}>↺ Reset</button>
        {results?.length > 0 && <CopyButton text={results.map((r) => `${r.status}\t${r.url}`).join("\n")} label="Copy report" />}
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {results && results.length > 0 && (
        <div aria-live="polite">
          <ResultGrid rows={[
            { value: results.length, label: "Links checked" },
            { value: okCount, label: "✓ OK" },
            { value: badCount, label: "✕ Broken / unreachable" },
          ]} />
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Status</th><th>URL</th><th>Note</th></tr></thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i}>
                    <td>{r.ok ? "✓" : "✕"} {r.status}</td>
                    <td className="mono" style={{ wordBreak: "break-all" }}>{r.url}</td>
                    <td style={{ wordBreak: "break-all" }}>{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="hint">Statuses come from the free AllOrigins proxy (real HTTP codes). If the proxy cannot fetch a URL, a direct browser ping is tried — “Reachable*” means the server answered but CORS hides whether it was a 200 or 404, so verify those manually. Checks run one by one and can take a few seconds each.</p>
    </div>
  );
}

/* ═══════════════════════ 11. heading checker ═══════════════════════ */

function HeadingChecker() {
  const [html, setHtml] = useState("");
  const result = useMemo(() => {
    if (!html.trim()) return null;
    const doc = parseHtml(html);
    const headings = [...doc.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => ({
      level: Number(h.tagName[1]),
      text: h.textContent.replace(/\s+/g, " ").trim(),
    }));
    const issues = [];
    let score = 100;
    const h1s = headings.filter((h) => h.level === 1);
    if (!headings.length) { issues.push("No headings found at all — add an H1 and structure the page with H2/H3."); score = 0; }
    if (headings.length && !h1s.length) { issues.push("Missing H1 — every page needs exactly one H1 describing its main topic."); score -= 30; }
    if (h1s.length > 1) { issues.push(`${h1s.length} H1 headings found — keep one H1 and demote the rest to H2.`); score -= 20; }
    if (headings.length && headings[0].level !== 1) { issues.push(`First heading is H${headings[0].level}, not H1 — start the outline with the H1.`); score -= 10; }
    for (let i = 1; i < headings.length; i++) {
      if (headings[i].level > headings[i - 1].level + 1) {
        issues.push(`Skipped level: H${headings[i - 1].level} jumps to H${headings[i].level} ("${headings[i].text.slice(0, 50)}") — do not skip heading levels.`);
        score -= 10;
      }
    }
    headings.forEach((h) => {
      if (!h.text) { issues.push(`Empty H${h.level} heading — remove it or add text.`); score -= 10; }
      if (h.text.length > 100) { issues.push(`Very long H${h.level} (${h.text.length} chars): "${h.text.slice(0, 60)}…" — headings should be scannable.`); score -= 5; }
    });
    const counts = [1, 2, 3, 4, 5, 6].map((l) => headings.filter((h) => h.level === l).length);
    return { headings, issues, score: Math.max(0, score), counts };
  }, [html]);
  const sample = "<html><body><h1>Best Web Design in Pakistan</h1><h2>Our Services</h2><h3>Web Development</h3><h3>SEO</h3><h2>Pricing</h2><h4>Starter Plan</h4><h2></h2></body></html>";
  return (
    <div className="widget">
      <HtmlInput prefix="hd" html={html} setHtml={setHtml} />
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => setHtml(sample)}>Load sample HTML</button>
        <button type="button" className="btn secondary small" onClick={() => setHtml("")}>↺ Reset</button>
      </div>
      {result && (
        <div aria-live="polite">
          <ResultGrid rows={[
            { value: `${result.score}/100`, label: "Heading score" },
            { value: result.headings.length, label: "Total headings" },
            { value: result.counts.map((c, i) => `H${i + 1}:${c}`).join(" "), label: "By level" },
          ]} />
          {result.issues.length
            ? <div className="error-box"><strong>Issues to fix:</strong><ul>{result.issues.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
            : <div className="success-box">✓ Clean heading structure — one H1, no skipped levels, no empty headings.</div>}
          {result.headings.length > 0 && (
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Level</th><th>Outline</th><th>Chars</th></tr></thead>
                <tbody>
                  {result.headings.map((h, i) => (
                    <tr key={i}>
                      <td><strong>H{h.level}</strong></td>
                      <td style={{ paddingLeft: 8 + (h.level - 1) * 22 }}>{h.text || <em>(empty)</em>}</td>
                      <td>{h.text.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      <p className="hint">Good structure: one H1 (page topic), H2 for main sections, H3 for sub-sections — never skip a level for styling; use CSS for size instead. Parsed locally with DOMParser; pasted HTML is never rendered.</p>
    </div>
  );
}

/* ═══════════════════════ 12. alt text checker ═══════════════════════ */

function AltTextChecker() {
  const [html, setHtml] = useState("");
  const result = useMemo(() => {
    if (!html.trim()) return null;
    const doc = parseHtml(html);
    const images = [...doc.querySelectorAll("img")].map((img) => {
      const src = img.getAttribute("src") || "";
      const hasAlt = img.hasAttribute("alt");
      const alt = hasAlt ? img.getAttribute("alt") : null;
      const problems = [];
      if (!hasAlt) problems.push("Missing alt attribute");
      else if (alt.trim() === "" && !/^(presentation|none)$/i.test(img.getAttribute("role") || "")) problems.push("Empty alt (only OK for purely decorative images)");
      if (alt && alt.length > 125) problems.push(`Too long (${alt.length} chars — aim under 125)`);
      if (alt && /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(alt.trim())) problems.push("Alt is a file name");
      if (alt && /^(image|picture|photo|img|pic)\s*(of)?$/i.test(alt.trim())) problems.push("Generic alt — describe the actual image");
      if (alt && /(best|cheap|buy|free).*(best|cheap|buy|free)/i.test(alt)) problems.push("Possible keyword stuffing");
      if (!src) problems.push("Missing src");
      return { src, alt, problems, ok: problems.length === 0 };
    });
    const okCount = images.filter((i) => i.ok).length;
    const score = images.length ? Math.round((okCount / images.length) * 100) : 100;
    return { images, okCount, score };
  }, [html]);
  const sample = `<html><body>
<img src="/images/team.jpg" alt="HamzixTech team building a website in Taunsa">
<img src="/images/banner.png">
<img src="/images/logo.svg" alt="">
<img src="/images/IMG_2041.jpg" alt="IMG_2041.jpg">
<img src="/images/product.jpg" alt="image">
</body></html>`;
  return (
    <div className="widget">
      <HtmlInput prefix="alt" html={html} setHtml={setHtml} />
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => setHtml(sample)}>Load sample HTML</button>
        <button type="button" className="btn secondary small" onClick={() => setHtml("")}>↺ Reset</button>
        {result?.images.length > 0 && (
          <CopyButton label="Copy report" text={result.images.map((i) => `${i.ok ? "OK" : i.problems.join("; ")}\t${i.src}\talt="${i.alt ?? "(missing)"}"`).join("\n")} />
        )}
      </div>
      {result && (
        <div aria-live="polite">
          <ResultGrid rows={[
            { value: `${result.score}/100`, label: "Alt text score" },
            { value: result.images.length, label: "Images found" },
            { value: result.okCount, label: "✓ With good alt" },
            { value: result.images.length - result.okCount, label: "✕ Need fixes" },
          ]} />
          {!result.images.length && <div className="note-box">No &lt;img&gt; tags found in this HTML. If images load via JavaScript or CSS backgrounds, they will not appear here.</div>}
          {result.images.length > 0 && (
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Image</th><th>Alt text</th><th>Verdict / fix</th></tr></thead>
                <tbody>
                  {result.images.map((img, i) => (
                    <tr key={i}>
                      <td className="mono" style={{ wordBreak: "break-all" }}>{img.src.slice(0, 90) || "(no src)"}</td>
                      <td>{img.alt === null ? <em>(missing)</em> : img.alt === "" ? <em>(empty)</em> : img.alt}</td>
                      <td>{img.ok ? "✓ Good" : `✕ ${img.problems.join("; ")}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      <p className="hint">Write alt text that describes the image for someone who cannot see it (under ~125 characters, no “image of”, no keyword stuffing). Use empty alt="" only for purely decorative images. Parsed locally; pasted HTML is never rendered.</p>
    </div>
  );
}

/* ═══════════════════════ 13. meta tag analyzer ═══════════════════════ */

function MetaTagAnalyzer() {
  const [html, setHtml] = useState("");
  const result = useMemo(() => {
    if (!html.trim()) return null;
    const doc = parseHtml(html);
    const meta = (sel) => doc.querySelector(sel)?.getAttribute("content")?.trim() || "";
    const title = doc.querySelector("title")?.textContent.replace(/\s+/g, " ").trim() || "";
    const description = meta('meta[name="description" i]');
    const canonical = doc.querySelector('link[rel="canonical" i]')?.getAttribute("href") || "";
    const robots = meta('meta[name="robots" i]');
    const viewport = meta('meta[name="viewport" i]');
    const charset = doc.querySelector("meta[charset]")?.getAttribute("charset") || "";
    const og = {
      title: meta('meta[property="og:title" i]'), description: meta('meta[property="og:description" i]'),
      image: meta('meta[property="og:image" i]'), url: meta('meta[property="og:url" i]'), type: meta('meta[property="og:type" i]'),
    };
    const twitter = {
      card: meta('meta[name="twitter:card" i]'), title: meta('meta[name="twitter:title" i]'),
      description: meta('meta[name="twitter:description" i]'), image: meta('meta[name="twitter:image" i]'),
    };
    const h1Count = doc.querySelectorAll("h1").length;
    const lang = doc.documentElement.getAttribute("lang") || "";
    const checks = [];
    let score = 100;
    const add = (ok, label, detail, penalty) => { checks.push({ ok, label, detail }); if (!ok) score -= penalty; };
    add(!!title, "Title tag", title ? `"${title}" (${title.length} chars${title.length < 30 ? " — a bit short, aim 30–60" : title.length > 60 ? " — may be truncated in search, aim 30–60" : " — ideal length"})` : "Missing — search engines will invent one.", title ? (title.length < 30 || title.length > 60 ? 5 : 0) : 25);
    if (title && (title.length < 30 || title.length > 60)) checks[checks.length - 1].ok = false;
    add(!!description, "Meta description", description ? `"${description.slice(0, 160)}" (${description.length} chars${description.length < 70 ? " — short, aim 70–160" : description.length > 160 ? " — may be truncated, aim 70–160" : " — ideal length"})` : "Missing — Google will pull random page text.", description ? 0 : 20);
    if (description && (description.length < 70 || description.length > 160)) { checks[checks.length - 1].ok = false; score -= 5; }
    add(!!canonical, "Canonical URL", canonical || "Missing — add <link rel=\"canonical\"> to avoid duplicate-content issues.", 10);
    add(!/noindex/i.test(robots), "Robots meta", robots ? `content="${robots}"${/noindex/i.test(robots) ? " — ⚠️ noindex: this page is hidden from search!" : ""}` : "Not set (indexable by default — fine).", /noindex/i.test(robots) ? 15 : 0);
    add(!!viewport, "Viewport (mobile)", viewport || "Missing — page will render zoomed-out on phones.", 10);
    add(!!charset, "Charset", charset || "Missing — add <meta charset=\"utf-8\"> first in <head>.", 5);
    add(!!(og.title && og.description && og.image), "Open Graph (Facebook/WhatsApp share)", `og:title ${og.title ? "✓" : "✕"} · og:description ${og.description ? "✓" : "✕"} · og:image ${og.image ? "✓" : "✕"} · og:url ${og.url ? "✓" : "✕"} · og:type ${og.type || "—"}`, 10);
    add(!!twitter.card, "Twitter/X card", twitter.card ? `twitter:card="${twitter.card}"` : "Missing — shares on X will have no rich preview.", 5);
    add(h1Count === 1, "H1 heading", h1Count === 1 ? "Exactly one H1 ✓" : h1Count === 0 ? "No H1 found." : `${h1Count} H1s — keep exactly one.`, 10);
    add(!!lang, "HTML lang attribute", lang ? `lang="${lang}"` : "Missing — add lang to <html> for accessibility/SEO.", 5);
    return { checks, score: Math.max(0, score), title, description };
  }, [html]);
  const sample = `<!DOCTYPE html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>HamzixTech — Web Development & Software in Pakistan</title>
<meta name="description" content="HamzixTech builds fast websites, web apps and custom software for Pakistani businesses. React, Laravel and AI solutions.">
<link rel="canonical" href="https://example.com/">
<meta property="og:title" content="HamzixTech"><meta property="og:description" content="Websites that grow your business">
<meta property="og:image" content="https://example.com/og.jpg">
</head><body><h1>We build websites that grow your business</h1></body></html>`;
  return (
    <div className="widget">
      <HtmlInput prefix="meta" html={html} setHtml={setHtml} />
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => setHtml(sample)}>Load sample HTML</button>
        <button type="button" className="btn secondary small" onClick={() => setHtml("")}>↺ Reset</button>
        {result && <CopyButton label="Copy report" text={`Meta score: ${result.score}/100\n` + result.checks.map((c) => `${c.ok ? "✓" : "✕"} ${c.label}: ${c.detail}`).join("\n")} />}
      </div>
      {result && (
        <div aria-live="polite">
          <ResultGrid rows={[
            { value: `${result.score}/100`, label: "Meta score" },
            { value: `${result.title.length} chars`, label: "Title length (30–60 ideal)" },
            { value: `${result.description.length} chars`, label: "Description length (70–160 ideal)" },
          ]} />
          {(result.title || result.description) && (
            <div className="note-box">
              <div className="hint">Google result preview (approx.)</div>
              <div style={{ fontSize: "1.15em", color: "#1a0dab" }}>{result.title.slice(0, 60) || "(no title)"}</div>
              <div>{result.description.slice(0, 160) || "(no description — Google will choose text)"}</div>
            </div>
          )}
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th></th><th>Check</th><th>Detail / recommendation</th></tr></thead>
              <tbody>
                {result.checks.map((c, i) => (
                  <tr key={i}><td>{c.ok ? "✓" : "✕"}</td><td><strong>{c.label}</strong></td><td style={{ wordBreak: "break-word" }}>{c.detail}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="hint">Parsed locally with DOMParser and shown as text only — pasted HTML is never rendered or executed. If you fetch a URL, JavaScript-rendered meta tags added after page load will not be seen.</p>
    </div>
  );
}

/* ═══════════════════════ 14. JWT encoder ═══════════════════════ */

const b64url = (bytes) => {
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
function JwtEncoder() {
  const [alg, setAlg] = useState("HS256");
  const [header, setHeader] = useState('{\n  "alg": "HS256",\n  "typ": "JWT"\n}');
  const [payload, setPayload] = useState('{\n  "sub": "1234567890",\n  "name": "Ahmed Khan",\n  "admin": true\n}');
  const [secret, setSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [token, setToken] = useState("");
  const [error, setError] = useState("");

  const changeAlg = (v) => {
    setAlg(v);
    try {
      const h = JSON.parse(header);
      h.alg = v;
      setHeader(JSON.stringify(h, null, 2));
    } catch { setHeader(JSON.stringify({ alg: v, typ: "JWT" }, null, 2)); }
  };
  const addExp = () => {
    try {
      const p = JSON.parse(payload);
      p.iat = Math.floor(Date.now() / 1000);
      p.exp = p.iat + 3600;
      setPayload(JSON.stringify(p, null, 2));
      setError("");
    } catch { setError("Payload is not valid JSON — fix it before adding iat/exp."); }
  };
  const sign = async () => {
    setError(""); setToken("");
    let h, p;
    try { h = JSON.parse(header); } catch { setError("Header is not valid JSON."); return; }
    try { p = JSON.parse(payload); } catch { setError("Payload is not valid JSON."); return; }
    if (typeof h !== "object" || Array.isArray(h) || typeof p !== "object" || Array.isArray(p)) {
      setError("Header and payload must both be JSON objects { … }."); return;
    }
    if (!secret) { setError("Enter a secret key to sign with (it never leaves your browser)."); return; }
    h.alg = alg;
    const enc = new TextEncoder();
    const signingInput = `${b64url(enc.encode(JSON.stringify(h)))}.${b64url(enc.encode(JSON.stringify(p)))}`;
    try {
      const hash = { HS256: "SHA-256", HS384: "SHA-384", HS512: "SHA-512" }[alg];
      const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash }, false, ["sign"]);
      const sig = await crypto.subtle.sign("HMAC", key, enc.encode(signingInput));
      setToken(`${signingInput}.${b64url(new Uint8Array(sig))}`);
    } catch (e) {
      setError(`Signing failed: ${e.message}. WebCrypto needs a secure context (https or localhost).`);
    }
  };
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="jwt-alg" label="Algorithm (HMAC)" value={alg} onChange={changeAlg}
          choices={[["HS256", "HS256 (SHA-256)"], ["HS384", "HS384 (SHA-384)"], ["HS512", "HS512 (SHA-512)"]]} />
        <div className="grow">
          <label className="field-label" htmlFor="jwt-secret">Secret key (stays local)</label>
          <input id="jwt-secret" type={showSecret ? "text" : "password"} value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="your-256-bit-secret" autoComplete="off" />
        </div>
        <div className="grow" style={{ alignSelf: "flex-end" }}>
          <Check id="jwt-show" label="Show secret" checked={showSecret} onChange={setShowSecret} />
        </div>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="jwt-header">Header (JSON)</label>
          <textarea id="jwt-header" className="output-box mono" rows={5} value={header} onChange={(e) => setHeader(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="jwt-payload">Payload (JSON)</label>
          <textarea id="jwt-payload" className="output-box mono" rows={5} value={payload} onChange={(e) => setPayload(e.target.value)} />
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={sign}>🔐 Sign token</button>
        <button type="button" className="btn secondary small" onClick={addExp}>Add iat + exp (1 hour)</button>
        <button type="button" className="btn secondary small" onClick={() => { setSecret(""); setToken(""); setError(""); changeAlg("HS256"); setPayload('{\n  "sub": "1234567890",\n  "name": "Ahmed Khan",\n  "admin": true\n}'); }}>↺ Reset</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {token && (
        <div aria-live="polite">
          <Output label="Signed JWT" text={token} rows={4} />
          <div className="btn-row">
            <CopyButton text={token} label="Copy token" />
            <span className="hint">{token.length} characters · header.payload.signature</span>
          </div>
        </div>
      )}
      <p className="hint">Signed in your browser with WebCrypto HMAC — the secret is never sent anywhere. Anyone with the secret can forge tokens, so use a long random secret in production and never commit it to Git. Payload data is readable by anyone holding the token; never put passwords in it.</p>
    </div>
  );
}

/* ═══════════════════════ 15. JSON to XML converter ═══════════════════════ */

const xmlEscape = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const xmlAttrEscape = (s) => xmlEscape(s).replace(/"/g, "&quot;");
const validXmlName = (s) => /^[A-Za-z_][A-Za-z0-9_.-]*$/.test(s);
function jsonValueToXml(name, value, indent, pretty) {
  const pad = pretty ? "  ".repeat(indent) : "";
  const nl = pretty ? "\n" : "";
  if (Array.isArray(value)) {
    if (!value.length) return `${pad}<${name}/>${nl}`;
    return value.map((item) => jsonValueToXml(name, item, indent, pretty)).join("");
  }
  if (value === null || value === undefined) return `${pad}<${name}/>${nl}`;
  if (typeof value !== "object") return `${pad}<${name}>${xmlEscape(value)}</${name}>${nl}`;
  const attrs = [];
  const children = [];
  let text = "";
  for (const [k, v] of Object.entries(value)) {
    if (k.startsWith("@")) {
      const attrName = k.slice(1);
      if (validXmlName(attrName) && typeof v !== "object") attrs.push(` ${attrName}="${xmlAttrEscape(v)}"`);
    } else if (k === "#text") text = String(v);
    else children.push([validXmlName(k) ? k : "item", v]);
  }
  const attrStr = attrs.join("");
  if (!children.length) {
    return text ? `${pad}<${name}${attrStr}>${xmlEscape(text)}</${name}>${nl}` : `${pad}<${name}${attrStr}/>${nl}`;
  }
  const inner = children.map(([k, v]) => jsonValueToXml(k, v, indent + 1, pretty)).join("");
  return `${pad}<${name}${attrStr}>${nl}${text ? `${pretty ? "  ".repeat(indent + 1) : ""}${xmlEscape(text)}${nl}` : ""}${inner}${pad}</${name}>${nl}`;
}
function JsonToXmlConverter() {
  const [input, setInput] = useState("");
  const [root, setRoot] = useState("root");
  const [pretty, setPretty] = useState(true);
  const [declaration, setDeclaration] = useState(true);
  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: "" };
    let data;
    try { data = JSON.parse(input); }
    catch (e) { return { output: "", error: `Invalid JSON: ${e.message}` }; }
    const rootName = validXmlName(root.trim()) ? root.trim() : "root";
    const body = jsonValueToXml(rootName, data, 0, pretty);
    return { output: (declaration ? '<?xml version="1.0" encoding="UTF-8"?>\n' : "") + body, error: "" };
  }, [input, root, pretty, declaration]);
  const sample = JSON.stringify({
    company: "HamzixTech", city: "Taunsa",
    services: [{ "@id": "1", name: "Web Development", price: 50000 }, { "@id": "2", name: "SEO", price: 20000 }],
    active: true,
  }, null, 2);
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="jx-input">JSON input (keys starting with @ become attributes, #text becomes text content)</label>
        <textarea id="jx-input" className="output-box mono" rows={9} value={input} onChange={(e) => setInput(e.target.value)}
          placeholder={'{\n  "name": "Ahmed",\n  "skills": ["React", "Laravel"]\n}'} />
      </div>
      <div className="row">
        <TextField id="jx-root" label="Root element name" value={root} onChange={setRoot} placeholder="root" />
        <div className="grow" style={{ alignSelf: "flex-end" }}>
          <Check id="jx-pretty" label="Pretty print (indent)" checked={pretty} onChange={setPretty} />
          <Check id="jx-decl" label="XML declaration" checked={declaration} onChange={setDeclaration} />
        </div>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {output && <Output label="XML output" text={output} rows={12} />}
      <div className="btn-row">
        <CopyButton text={output} label="Copy XML" />
        <button type="button" className="btn small" disabled={!output} onClick={() => downloadText(output, "data.xml", "application/xml;charset=utf-8")}>⬇ Download .xml</button>
        <button type="button" className="btn secondary small" onClick={() => setInput(sample)}>Load sample</button>
        <button type="button" className="btn secondary small" onClick={() => { setInput(""); setRoot("root"); }}>↺ Reset</button>
      </div>
      <p className="hint">Arrays become repeated elements with the same tag name. Invalid XML names are replaced with &lt;item&gt;. Everything is converted locally.</p>
    </div>
  );
}

/* ═══════════════════════ 16. HTML to Markdown converter ═══════════════════════ */

function mdInline(node) {
  let out = "";
  node.childNodes.forEach((child) => {
    if (child.nodeType === 3) { out += child.textContent.replace(/\s+/g, " "); return; }
    if (child.nodeType !== 1) return;
    const tag = child.tagName.toLowerCase();
    const inner = mdInline(child);
    if (tag === "strong" || tag === "b") out += inner.trim() ? `**${inner.trim()}**` : "";
    else if (tag === "em" || tag === "i") out += inner.trim() ? `*${inner.trim()}*` : "";
    else if (tag === "code") out += `\`${child.textContent}\``;
    else if (tag === "a") {
      const href = child.getAttribute("href") || "";
      out += href && !/^javascript:/i.test(href) ? `[${inner.trim() || href}](${href})` : inner;
    } else if (tag === "img") out += `![${child.getAttribute("alt") || ""}](${child.getAttribute("src") || ""})`;
    else if (tag === "br") out += "  \n";
    else if (tag === "s" || tag === "del") out += inner.trim() ? `~~${inner.trim()}~~` : "";
    else out += inner;
  });
  return out;
}
function mdBlocks(node, depth = 0) {
  const blocks = [];
  node.childNodes.forEach((child) => {
    if (child.nodeType === 3) {
      const t = child.textContent.replace(/\s+/g, " ").trim();
      if (t) blocks.push(t);
      return;
    }
    if (child.nodeType !== 1) return;
    const tag = child.tagName.toLowerCase();
    if (/^h[1-6]$/.test(tag)) blocks.push(`${"#".repeat(Number(tag[1]))} ${mdInline(child).trim()}`);
    else if (tag === "p") { const t = mdInline(child).trim(); if (t) blocks.push(t); }
    else if (tag === "hr") blocks.push("---");
    else if (tag === "blockquote") {
      const inner = mdBlocks(child, depth).join("\n\n");
      blocks.push(inner.split("\n").map((l) => `> ${l}`).join("\n"));
    } else if (tag === "pre") {
      const codeEl = child.querySelector("code");
      const lang = (codeEl?.className.match(/language-(\w+)/) || [])[1] || "";
      blocks.push("```" + lang + "\n" + child.textContent.replace(/\n$/, "") + "\n```");
    } else if (tag === "ul" || tag === "ol") {
      const items = [...child.children].filter((c) => c.tagName.toLowerCase() === "li");
      const lines = items.map((li, i) => {
        const marker = tag === "ol" ? `${i + 1}.` : "-";
        const nested = [...li.children].filter((c) => ["ul", "ol"].includes(c.tagName.toLowerCase()));
        const cloneText = [...li.childNodes]
          .filter((n) => !(n.nodeType === 1 && ["ul", "ol"].includes(n.tagName.toLowerCase())))
          .map((n) => (n.nodeType === 3 ? n.textContent : mdInline(n.parentNode === li ? { childNodes: [n] } : n)))
          .join("").replace(/\s+/g, " ").trim();
        let line = `${"  ".repeat(depth)}${marker} ${cloneText}`;
        nested.forEach((n) => { line += "\n" + mdBlocks({ childNodes: [n] }, depth + 1).join("\n"); });
        return line;
      });
      blocks.push(lines.join("\n"));
    } else if (tag === "table") {
      const rows = [...child.querySelectorAll("tr")].map((tr) =>
        [...tr.children].map((c) => mdInline(c).trim().replace(/\|/g, "\\|")));
      if (rows.length) {
        const width = Math.max(...rows.map((r) => r.length));
        const norm = rows.map((r) => [...r, ...Array(width - r.length).fill("")]);
        blocks.push([
          `| ${norm[0].join(" | ")} |`,
          `| ${Array(width).fill("---").join(" | ")} |`,
          ...norm.slice(1).map((r) => `| ${r.join(" | ")} |`),
        ].join("\n"));
      }
    } else if (tag === "img") blocks.push(`![${child.getAttribute("alt") || ""}](${child.getAttribute("src") || ""})`);
    else if (["script", "style", "noscript", "head", "title", "meta", "link"].includes(tag)) { /* skip */ }
    else blocks.push(...mdBlocks(child, depth));
  });
  return blocks.filter((b) => b && b.trim());
}
function HtmlToMarkdownConverter() {
  const [input, setInput] = useState("");
  const output = useMemo(() => {
    if (!input.trim()) return "";
    const doc = parseHtml(input);
    return mdBlocks(doc.body).join("\n\n") + "\n";
  }, [input]);
  const sample = `<h1>HamzixTech Services</h1>
<p>We build <strong>fast websites</strong> and <em>custom software</em> for <a href="https://example.com">Pakistani businesses</a>.</p>
<h2>What we offer</h2>
<ul><li>Web development<ul><li>React</li><li>Laravel</li></ul></li><li>SEO</li></ul>
<blockquote><p>Quality work, honest pricing.</p></blockquote>
<pre><code class="language-js">const site = "fast";</code></pre>
<table><tr><th>Service</th><th>Price</th></tr><tr><td>Website</td><td>Rs 50,000</td></tr></table>`;
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="hm-input">Paste HTML</label>
        <textarea id="hm-input" className="output-box mono" rows={9} value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="<h1>Title</h1><p>Some <strong>bold</strong> text…</p>" />
      </div>
      {output && <Output label="Markdown output" text={output} rows={12} />}
      <div className="btn-row">
        <CopyButton text={output} label="Copy Markdown" />
        <button type="button" className="btn small" disabled={!output} onClick={() => downloadText(output, "document.md", "text/markdown;charset=utf-8")}>⬇ Download .md</button>
        <button type="button" className="btn secondary small" onClick={() => setInput(sample)}>Load sample</button>
        <button type="button" className="btn secondary small" onClick={() => setInput("")}>↺ Reset</button>
      </div>
      <p className="hint">Converts headings, links, images, lists (nested), tables, code blocks, blockquotes, bold/italic/strikethrough. Scripts and styles are dropped. Parsed with DOMParser — pasted HTML is never rendered or executed.</p>
    </div>
  );
}

/* ═══════════════════════ 17. flexbox generator ═══════════════════════ */

function FlexboxGenerator() {
  const [direction, setDirection] = useState("row");
  const [justify, setJustify] = useState("flex-start");
  const [align, setAlign] = useState("stretch");
  const [wrap, setWrap] = useState("nowrap");
  const [alignContent, setAlignContent] = useState("stretch");
  const [gap, setGap] = useState("12");
  const [count, setCount] = useState("5");
  const gapPx = Math.min(64, Math.max(0, num(gap) || 0));
  const itemCount = Math.min(12, Math.max(1, Math.round(num(count) || 5)));
  const css = `.container {
  display: flex;
  flex-direction: ${direction};
  justify-content: ${justify};
  align-items: ${align};
  flex-wrap: ${wrap};${wrap !== "nowrap" ? `\n  align-content: ${alignContent};` : ""}
  gap: ${gapPx}px;
}

.item {
  /* your item styles */
  padding: 16px;
}`;
  const presets = [
    ["🧭 Navbar", { direction: "row", justify: "space-between", align: "center", wrap: "nowrap", gap: "16", count: "4" }],
    ["🎯 Perfect center", { direction: "row", justify: "center", align: "center", wrap: "nowrap", gap: "12", count: "1" }],
    ["🃏 Card row", { direction: "row", justify: "flex-start", align: "stretch", wrap: "wrap", gap: "16", count: "8" }],
    ["📱 Sidebar stack", { direction: "column", justify: "flex-start", align: "stretch", wrap: "nowrap", gap: "8", count: "5" }],
  ];
  const applyPreset = (p) => {
    setDirection(p.direction); setJustify(p.justify); setAlign(p.align);
    setWrap(p.wrap); setGap(p.gap); setCount(p.count);
  };
  const boxColors = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#9333ea", "#0891b2", "#ec4899", "#65a30d", "#ea580c", "#4f46e5", "#0d9488", "#be185d"];
  return (
    <div className="widget">
      <div className="btn-row">
        {presets.map(([label, p]) => (
          <button key={label} type="button" className="btn secondary small" onClick={() => applyPreset(p)}>{label}</button>
        ))}
      </div>
      <div className="row">
        <SelectField id="fx-direction" label="flex-direction" value={direction} onChange={setDirection}
          choices={[["row", "row →"], ["row-reverse", "row-reverse ←"], ["column", "column ↓"], ["column-reverse", "column-reverse ↑"]]} />
        <SelectField id="fx-justify" label="justify-content (main axis)" value={justify} onChange={setJustify}
          choices={[["flex-start", "flex-start"], ["center", "center"], ["flex-end", "flex-end"], ["space-between", "space-between"], ["space-around", "space-around"], ["space-evenly", "space-evenly"]]} />
        <SelectField id="fx-align" label="align-items (cross axis)" value={align} onChange={setAlign}
          choices={[["stretch", "stretch"], ["flex-start", "flex-start"], ["center", "center"], ["flex-end", "flex-end"], ["baseline", "baseline"]]} />
      </div>
      <div className="row">
        <SelectField id="fx-wrap" label="flex-wrap" value={wrap} onChange={setWrap}
          choices={[["nowrap", "nowrap"], ["wrap", "wrap"], ["wrap-reverse", "wrap-reverse"]]} />
        {wrap !== "nowrap" && (
          <SelectField id="fx-ac" label="align-content (multi-line)" value={alignContent} onChange={setAlignContent}
            choices={[["stretch", "stretch"], ["flex-start", "flex-start"], ["center", "center"], ["flex-end", "flex-end"], ["space-between", "space-between"], ["space-around", "space-around"]]} />
        )}
        <div className="grow">
          <label className="field-label" htmlFor="fx-gap">gap: {gapPx}px</label>
          <input id="fx-gap" type="range" min="0" max="48" step="2" value={gap} onChange={(e) => setGap(e.target.value)} style={{ width: "100%" }} />
        </div>
        <NumField id="fx-count" label="Preview items (1–12)" value={count} onChange={setCount} min="1" max="12" step="1" />
      </div>
      <div aria-label="Flexbox live preview" style={{
        display: "flex", flexDirection: direction, justifyContent: justify, alignItems: align,
        flexWrap: wrap, alignContent, gap: gapPx, minHeight: 220, padding: 14,
        border: "2px dashed #94a3b8", borderRadius: 10, background: "rgba(148,163,184,0.08)",
      }}>
        {Array.from({ length: itemCount }, (_, i) => (
          <div key={i} style={{
            background: boxColors[i % boxColors.length], color: "#fff", borderRadius: 8,
            padding: i % 3 === 1 ? "26px 18px" : "14px 18px", fontWeight: 700, minWidth: 64, textAlign: "center",
          }}>{i + 1}</div>
        ))}
      </div>
      <Output label="Generated CSS" text={css} rows={11} />
      <div className="btn-row">
        <CopyButton text={css} label="Copy CSS" />
        <button type="button" className="btn secondary small" onClick={() => applyPreset({ direction: "row", justify: "flex-start", align: "stretch", wrap: "nowrap", gap: "12", count: "5" })}>↺ Reset</button>
      </div>
      <p className="hint">justify-content aligns along the main axis (direction), align-items along the cross axis. Boxes have different heights so stretch/center/baseline differences are visible.</p>
    </div>
  );
}

/* ───────────────────────── export map ───────────────────────── */

export const widgetsFinalB = {
  "subtitle-generator": SubtitleGenerator,
  "caption-generator": CaptionGenerator,
  "email-writer": EmailWriter,
  "story-generator": StoryGenerator,
  "poem-generator": PoemGenerator,
  "online-notepad": OnlineNotepad,
  "whiteboard-tool": WhiteboardTool,
  "ssl-certificate-checker": SslCertificateChecker,
  "redirect-checker": RedirectChecker,
  "broken-link-checker": BrokenLinkChecker,
  "heading-checker": HeadingChecker,
  "alt-text-checker": AltTextChecker,
  "meta-tag-analyzer": MetaTagAnalyzer,
  "jwt-encoder": JwtEncoder,
  "json-to-xml-converter": JsonToXmlConverter,
  "html-to-markdown-converter": HtmlToMarkdownConverter,
  "flexbox-generator": FlexboxGenerator,
};
