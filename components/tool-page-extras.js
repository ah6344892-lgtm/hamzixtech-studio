"use client";

// ─────────────────────────────────────────────────────────────
// TOOL PAGE EXTRAS + GROWTH + TRUST components (Batch 3)
// Drop-in sections for tool / roadmap / about / blog pages.
// The coordinator wires these into templates; nothing here
// changes existing pages by itself.
//
//   Growth : FeedbackWidget (helpful? + comment), 
//            FeatureRequestVoting (roadmap), NewsletterBox
//            (prominent, separate from the Footer form),
//            EmbedBoxEnhanced (copy code + size options),
//            ShareImageButton (per-tool OG share image)
//   Tool pg: RatingUsageInfo (honest local rating/usage — no
//            invented aggregate numbers), HowToSteps,
//            FaqSection, RelatedToolsSection ("people also use")
//   Trust  : TestimonialsSection, TrustBadges, ContactCard
//            (data passed in as props from lib/pages-content.js
//            so this bundle stays small)
//
// SECURITY (boss directive): every form has a honeypot field,
// strict input length limits, and XSS-safe handling — user text
// is only ever rendered as React text (never innerHTML) and is
// encodeURIComponent'd into mailto links. No secrets, no API
// keys, no network calls: feedback/newsletter/votes live in
// localStorage and reach HamzixTech via the visitor's own mail
// app (mailto) or WhatsApp link. Analytics fires only through
// trackEvent(), which is env-gated (NEXT_PUBLIC_GA_ID).
// Styling reuses existing globals.css classes; no CSS change
// is required.
// ─────────────────────────────────────────────────────────────

import Link from "next/link";
import { useEffect, useState } from "react";
import { copyText, toast, trackEvent } from "./tool-helpers";

export const CONTACT_EMAIL = "ah9596685@gmail.com";
export const WHATSAPP_NUMBER = "923176815009";
export const WHATSAPP_DISPLAY = "+92 317 6815009";

/* ───────────────────────── input safety ───────────────────────── */

export const LIMITS = { name: 80, email: 120, comment: 600, suggestion: 300 };

// Strip control characters and cap length. Rendering is always
// via React text nodes, so markup in input can never execute.
export function sanitizeTextInput(value, max = LIMITS.comment) {
  return String(value ?? "")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .slice(0, max);
}

export const isValidEmail = (email) =>
  /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(String(email || "").trim()) &&
  String(email).length <= LIMITS.email;

// Hidden honeypot: real visitors never see/fill it; bots do.
// If filled, the submit handler silently pretends success.
function Honeypot({ value, onChange }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
      <label>
        Leave this field empty
        <input type="text" name="website" tabIndex={-1} autoComplete="off"
          value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

const readJSON = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return v ?? fallback;
  } catch { return fallback; }
};
const writeJSON = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
};

/* ───────────────────────── labels (en / ur / roman-urdu) ───────────────────────── */

const LABELS = {
  en: {
    feedbackTitle: "Was this tool helpful?", yes: "👍 Yes", no: "👎 Not really",
    commentPlaceholder: "Tell us what worked or what to improve (optional)…",
    sendFeedback: "Send feedback", thanks: "Shukriya! Your feedback helps us improve.",
    feedbackSaved: "Saved on this device. Tap Send to email it to HamzixTech.",
    newsletterTitle: "New free tools, once in a while",
    newsletterText: "Join the HamzixTech Studio list for new tools and Pakistan guides. No spam, unsubscribe anytime.",
    emailPlaceholder: "Your email address", subscribe: "Subscribe",
    subscribed: "You're on the list — welcome aboard!",
    invalidEmail: "Please enter a valid email address.",
    vote: "Vote", voted: "Voted ✓", votes: "votes",
    suggestTitle: "Suggest a feature or tool",
    suggestPlaceholder: "e.g. Batch image compressor for 50 photos…",
    sendSuggestion: "Send suggestion",
    embedTitle: "Embed this tool on your website", copyCode: "Copy code",
    copied: "Copied!", size: "Size", preview: "Preview",
    shareImage: "Share image", downloadImage: "⬇ Download share image",
    copyImageLink: "Copy image link",
    yourRating: "Your rating", youUsed: "You have used this tool",
    times: "times on this device", firstTime: "First visit to this tool on this device",
    peopleAlsoUse: "People also use", related: "Related tools",
    madeBy: "Made by HamzixTech — Taunsa, Pakistan",
    responseTime: "We usually reply within 1–2 business days (Mon–Sat, PKT).",
    whatsapp: "Chat on WhatsApp",
  },
  ur: {
    feedbackTitle: "کیا یہ ٹول مفید تھا؟", yes: "👍 جی ہاں", no: "👎 خاص نہیں",
    commentPlaceholder: "بتائیں کیا اچھا لگا یا کیا بہتر ہو (اختیاری)…",
    sendFeedback: "فیڈبیک بھیجیں", thanks: "شکریہ! آپ کا فیڈبیک بہتری میں مدد کرتا ہے۔",
    feedbackSaved: "اس آلے پر محفوظ ہو گیا۔ HamzixTech کو ای میل کرنے کے لیے بھیجیں دبائیں۔",
    newsletterTitle: "نئے مفت ٹولز، کبھی کبھار",
    newsletterText: "نئے ٹولز اور پاکستان گائیڈز کے لیے HamzixTech Studio کی فہرست میں شامل ہوں۔ کوئی سپام نہیں۔",
    emailPlaceholder: "آپ کا ای میل ایڈریس", subscribe: "شامل ہوں",
    subscribed: "آپ فہرست میں شامل ہو گئے — خوش آمدید!",
    invalidEmail: "براہ کرم درست ای میل ایڈریس لکھیں۔",
    vote: "ووٹ دیں", voted: "ووٹ ہو گیا ✓", votes: "ووٹ",
    suggestTitle: "کوئی فیچر یا ٹول تجویز کریں",
    suggestPlaceholder: "مثلاً 50 تصاویر کے لیے بیچ امیج کمپریسر…",
    sendSuggestion: "تجویز بھیجیں",
    embedTitle: "یہ ٹول اپنی ویب سائٹ پر لگائیں", copyCode: "کوڈ کاپی کریں",
    copied: "کاپی ہو گیا!", size: "سائز", preview: "پیش نظارہ",
    shareImage: "شیئر تصویر", downloadImage: "⬇ شیئر تصویر ڈاؤن لوڈ کریں",
    copyImageLink: "تصویر کا لنک کاپی کریں",
    yourRating: "آپ کی درجہ بندی", youUsed: "آپ یہ ٹول استعمال کر چکے ہیں",
    times: "بار اس آلے پر", firstTime: "اس آلے پر اس ٹول کا پہلا دورہ",
    peopleAlsoUse: "لوگ یہ بھی استعمال کرتے ہیں", related: "متعلقہ ٹولز",
    madeBy: "HamzixTech کی تیار کردہ — تونسہ، پاکستان",
    responseTime: "ہم عموماً 1–2 کاروباری دنوں میں جواب دیتے ہیں (پیر–ہفتہ، PKT)۔",
    whatsapp: "واٹس ایپ پر بات کریں",
  },
  "roman-urdu": {
    feedbackTitle: "Kya ye tool helpful tha?", yes: "👍 Ji haan", no: "👎 Khaas nahi",
    commentPlaceholder: "Batayein kya acha laga ya kya behtar ho (optional)…",
    sendFeedback: "Feedback bhejein", thanks: "Shukriya! Aap ka feedback behtari mein madad karta hai.",
    feedbackSaved: "Is device par save ho gaya. HamzixTech ko email karne ke liye Send dabayein.",
    newsletterTitle: "Naye free tools, kabhi kabhar",
    newsletterText: "Naye tools aur Pakistan guides ke liye HamzixTech Studio ki list mein shamil hon. Koi spam nahi.",
    emailPlaceholder: "Aap ka email address", subscribe: "Subscribe karein",
    subscribed: "Aap list mein shamil ho gaye — khush amdeed!",
    invalidEmail: "Barah-e-karam sahi email address likhein.",
    vote: "Vote dein", voted: "Vote ho gaya ✓", votes: "votes",
    suggestTitle: "Koi feature ya tool suggest karein",
    suggestPlaceholder: "Masalan 50 photos ke liye batch image compressor…",
    sendSuggestion: "Suggestion bhejein",
    embedTitle: "Ye tool apni website par lagayein", copyCode: "Code copy karein",
    copied: "Copy ho gaya!", size: "Size", preview: "Preview",
    shareImage: "Share image", downloadImage: "⬇ Share image download karein",
    copyImageLink: "Image link copy karein",
    yourRating: "Aap ki rating", youUsed: "Aap ye tool istemal kar chuke hain",
    times: "baar is device par", firstTime: "Is device par is tool ka pehla visit",
    peopleAlsoUse: "Log ye bhi istemal karte hain", related: "Related tools",
    madeBy: "Made by HamzixTech — Taunsa, Pakistan",
    responseTime: "Hum aam tor par 1–2 business days mein reply karte hain (Mon–Sat, PKT).",
    whatsapp: "WhatsApp par chat karein",
  },
};
export const extrasLabels = (locale) => LABELS[locale] || LABELS.en;

/* ───────────────────────── feedback widget (H) ───────────────────────── */

// Helpful yes/no + optional comment. Complements the existing
// star ToolRating in ui-client.js (that one has no comment box).
// Saved locally; Send opens the visitor's mail app (mailto) so
// feedback actually reaches HamzixTech with zero backend cost.
export function FeedbackWidget({ slug, name, locale = "en" }) {
  const t = extrasLabels(locale);
  const [helpful, setHelpful] = useState(null);
  const [comment, setComment] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const saved = readJSON(`ht-feedback-${slug}`, null);
    if (saved) { setHelpful(saved.helpful ?? null); setComment(saved.comment || ""); }
  }, [slug]);

  const save = (next) => writeJSON(`ht-feedback-${slug}`, { ...next, at: Date.now() });
  const choose = (value) => {
    setHelpful(value);
    save({ helpful: value, comment });
    trackEvent("tool_feedback", { item_id: slug, helpful: value ? "yes" : "no" });
  };
  const send = () => {
    if (honeypot) { setSent(true); return; } // bot: pretend success, send nothing
    const clean = sanitizeTextInput(comment, LIMITS.comment).trim();
    save({ helpful, comment: clean });
    const body = `Assalamualaikum,\n\nTool: ${name || slug} (${slug})\nHelpful: ${helpful === null ? "—" : helpful ? "Yes" : "No"}\nFeedback: ${clean || "(no comment)"}\n\n— Sent from HamzixTech Studio`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Feedback: ${name || slug}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
    trackEvent("tool_feedback_sent", { item_id: slug });
  };

  return (
    <section className="content-block" aria-label={t.feedbackTitle} style={{ position: "relative" }}>
      <h2>{t.feedbackTitle}</h2>
      <div className="btn-row">
        <button type="button" className={`btn small${helpful === true ? "" : " secondary"}`}
          aria-pressed={helpful === true} onClick={() => choose(true)}>{t.yes}</button>
        <button type="button" className={`btn small${helpful === false ? "" : " secondary"}`}
          aria-pressed={helpful === false} onClick={() => choose(false)}>{t.no}</button>
      </div>
      {helpful !== null && (
        <>
          <label className="field-label" htmlFor={`fb-${slug}`}>{t.commentPlaceholder}</label>
          <textarea id={`fb-${slug}`} value={comment} rows={3} maxLength={LIMITS.comment}
            placeholder={t.commentPlaceholder}
            onChange={(e) => setComment(sanitizeTextInput(e.target.value, LIMITS.comment))} />
          <p className="hint">{comment.length}/{LIMITS.comment} · {t.feedbackSaved}</p>
          <Honeypot value={honeypot} onChange={setHoneypot} />
          <div className="btn-row">
            <button type="button" className="btn small" onClick={send}>✉ {t.sendFeedback}</button>
            {sent && <span className="hint" role="status">{t.thanks}</span>}
          </div>
        </>
      )}
    </section>
  );
}

/* ───────────────────────── feature-request voting (H) ───────────────────────── */

export const ROADMAP_FEATURES = [
  { id: "batch-image-tools", title: "Batch mode for image tools (compress/convert 50 photos at once)", status: "planned" },
  { id: "urdu-voice-tools", title: "More Urdu-first tools (Roman Urdu ↔ Urdu script, Urdu typing)", status: "planned" },
  { id: "saved-workspaces", title: "Saved workspaces — your inputs remembered per tool", status: "planned" },
  { id: "offline-tools", title: "Offline mode for calculators and text tools (PWA)", status: "planned" },
  { id: "more-pakistan-tools", title: "More Pakistan tools (bill estimators, exam aggregates, tax)", status: "planned" },
  { id: "creator-pack", title: "Creator pack: Shorts/Reels caption + hashtag bundles", status: "planned" },
];

// Votes are stored locally (ht-feature-votes) — honest counts
// start from the visitor's own vote; no fake totals are shown.
// `baseVotes` may be supplied by the coordinator later if real
// aggregate numbers ever exist.
export function FeatureRequestVoting({ items = ROADMAP_FEATURES, baseVotes = {}, locale = "en" }) {
  const t = extrasLabels(locale);
  const [myVotes, setMyVotes] = useState({});
  const [suggestion, setSuggestion] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [suggested, setSuggested] = useState(false);

  useEffect(() => { setMyVotes(readJSON("ht-feature-votes", {})); }, []);

  const toggle = (id) => {
    const next = { ...myVotes, [id]: !myVotes[id] };
    if (!next[id]) delete next[id];
    setMyVotes(next);
    writeJSON("ht-feature-votes", next);
    trackEvent("feature_vote", { item_id: id, voted: Boolean(next[id]) });
  };
  const sendSuggestion = () => {
    if (honeypot) { setSuggested(true); return; }
    const clean = sanitizeTextInput(suggestion, LIMITS.suggestion).trim();
    if (clean.length < 5) { toast(t.suggestPlaceholder); return; }
    const list = readJSON("ht-feature-suggestions", []);
    writeJSON("ht-feature-suggestions", [...list.slice(-19), { text: clean, at: Date.now() }]);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Feature request — HamzixTech Studio")}&body=${encodeURIComponent(`Assalamualaikum,\n\nMy feature/tool request:\n${clean}\n\n— Sent from the HamzixTech Studio roadmap`)}`;
    setSuggested(true);
    trackEvent("feature_suggestion", {});
  };

  const sorted = [...items].sort((a, b) =>
    ((baseVotes[b.id] || 0) + (myVotes[b.id] ? 1 : 0)) - ((baseVotes[a.id] || 0) + (myVotes[a.id] ? 1 : 0)));

  return (
    <section className="content-block" style={{ position: "relative" }}>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {sorted.map((item) => {
          const count = (baseVotes[item.id] || 0) + (myVotes[item.id] ? 1 : 0);
          return (
            <li key={item.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--border, #e5e7eb)" }}>
              <button type="button" className={`btn small${myVotes[item.id] ? "" : " secondary"}`}
                aria-pressed={Boolean(myVotes[item.id])} onClick={() => toggle(item.id)}>
                {myVotes[item.id] ? t.voted : `▲ ${t.vote}`}
              </button>
              <span style={{ flex: 1 }}>{item.title}</span>
              {count > 0 && <span className="hint">{count} {t.votes}</span>}
            </li>
          );
        })}
      </ul>
      <h3 style={{ marginTop: 22 }}>{t.suggestTitle}</h3>
      <label className="field-label" htmlFor="feature-suggestion">{t.suggestPlaceholder}</label>
      <textarea id="feature-suggestion" rows={2} value={suggestion} maxLength={LIMITS.suggestion}
        placeholder={t.suggestPlaceholder}
        onChange={(e) => setSuggestion(sanitizeTextInput(e.target.value, LIMITS.suggestion))} />
      <p className="hint">{suggestion.length}/{LIMITS.suggestion}</p>
      <Honeypot value={honeypot} onChange={setHoneypot} />
      <div className="btn-row">
        <button type="button" className="btn small" onClick={sendSuggestion}>✉ {t.sendSuggestion}</button>
        {suggested && <span className="hint" role="status">{t.thanks}</span>}
      </div>
    </section>
  );
}

/* ───────────────────────── newsletter box (H) ───────────────────────── */

// Prominent standalone newsletter section (the Footer keeps its
// own compact form — untouched). Zero-cost: the address is kept
// locally and a mailto subscribe message is offered; swap the
// submit handler for a real provider later without UI changes.
export function NewsletterBox({ locale = "en" }) {
  const t = extrasLabels(locale);
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { if (readJSON("ht-newsletter", null)) setDone(true); }, []);

  const submit = (e) => {
    e.preventDefault();
    if (honeypot) { setDone(true); return; }
    const clean = sanitizeTextInput(email, LIMITS.email).trim().toLowerCase();
    if (!isValidEmail(clean)) { setError(t.invalidEmail); return; }
    setError("");
    writeJSON("ht-newsletter", { email: clean, at: Date.now() });
    setDone(true);
    trackEvent("newsletter_signup", { method: "newsletter_box" });
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Subscribe — HamzixTech Studio newsletter")}&body=${encodeURIComponent(`Assalamualaikum, please add ${clean} to the HamzixTech Studio newsletter.`)}`;
  };

  return (
    <section className="cta-box" aria-label={t.newsletterTitle} style={{ position: "relative" }}>
      <h2>📬 {t.newsletterTitle}</h2>
      <p>{t.newsletterText}</p>
      {done ? (
        <p role="status"><strong>{t.subscribed}</strong></p>
      ) : (
        <form onSubmit={submit} noValidate>
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <label className="sr-only" htmlFor="newsletter-email">{t.emailPlaceholder}</label>
            <input id="newsletter-email" type="email" inputMode="email" autoComplete="email"
              value={email} maxLength={LIMITS.email} placeholder={t.emailPlaceholder}
              onChange={(e) => setEmail(sanitizeTextInput(e.target.value, LIMITS.email))}
              style={{ flex: "1 1 260px", maxWidth: 360 }} />
            <button type="submit" className="btn">{t.subscribe}</button>
          </div>
          <Honeypot value={honeypot} onChange={setHoneypot} />
          {error && <p className="hint" role="alert">{error}</p>}
        </form>
      )}
    </section>
  );
}

/* ───────────────────────── embed box, enhanced (H) ───────────────────────── */

const EMBED_SIZES = [
  { id: "responsive", label: "Responsive (100% × 560)", width: "100%", height: 560 },
  { id: "compact", label: "Compact (100% × 420)", width: "100%", height: 420 },
  { id: "tall", label: "Tall (100% × 720)", width: "100%", height: 720 },
  { id: "fixed", label: "Fixed (800 × 600)", width: 800, height: 600 },
];

// Improved version of ui-client's EmbedCodeBox: size presets,
// live preview toggle, copy with toast. Embed pages themselves
// are noindex and frame-ancestors-open by design (see
// next.config.mjs); the credit link inside the embed points
// back to the canonical tool page.
export function EmbedBoxEnhanced({ slug, name, locale = "en", origin }) {
  const t = extrasLabels(locale);
  const [sizeId, setSizeId] = useState("responsive");
  const [preview, setPreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const size = EMBED_SIZES.find((s) => s.id === sizeId) || EMBED_SIZES[0];
  const base = origin || (typeof window !== "undefined" ? window.location.origin : "https://hamzixtech-studio.vercel.app");
  const embedPath = locale === "en" ? `/embed/${slug}` : `/${locale}/embed/${slug}`;
  const code = `<iframe src="${base}${embedPath}" width="${size.width}" height="${size.height}" style="border:0;border-radius:16px;max-width:100%" loading="lazy" title="${(name || slug).replace(/"/g, "")} — HamzixTech Studio"></iframe>`;

  return (
    <section className="content-block embed-box" aria-label={t.embedTitle}>
      <h2>🧩 {t.embedTitle}</h2>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor={`embed-size-${slug}`}>{t.size}</label>
          <select id={`embed-size-${slug}`} value={sizeId} onChange={(e) => setSizeId(e.target.value)}>
            {EMBED_SIZES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
      </div>
      <div className="embed-row">
        <code className="embed-code">{code}</code>
      </div>
      <div className="btn-row">
        <button type="button" className="btn small"
          onClick={async () => {
            if (await copyText(code)) { setCopied(true); toast(t.copied); setTimeout(() => setCopied(false), 1600); }
            trackEvent("embed_copy", { item_id: slug, size: sizeId });
          }}>
          {copied ? `✓ ${t.copied}` : `⧉ ${t.copyCode}`}
        </button>
        <button type="button" className="btn secondary small" aria-pressed={preview}
          onClick={() => setPreview((p) => !p)}>
          👁 {t.preview}
        </button>
      </div>
      {preview && (
        <iframe src={embedPath} title={`${name || slug} embed preview`} loading="lazy"
          style={{ width: "100%", height: size.height, border: "1px solid var(--border, #e5e7eb)", borderRadius: 16, marginTop: 12 }} />
      )}
    </section>
  );
}

/* ───────────────────────── share image (H) ───────────────────────── */

// Per-tool OG image already exists at /tools/<slug>/
// opengraph-image (1200×630, pre-rendered for English). This
// button lets visitors download/copy it for WhatsApp/Facebook.
export function ShareImageButton({ slug, name, locale = "en" }) {
  const t = extrasLabels(locale);
  const path = `/tools/${slug}/opengraph-image`;
  return (
    <span className="btn-row" style={{ display: "inline-flex", margin: 0 }}>
      <a className="btn secondary small" href={path} download={`${slug}-hamzixtech.png`}
        onClick={() => trackEvent("share_image_download", { item_id: slug })}>
        {t.downloadImage}
      </a>
      <button type="button" className="btn secondary small"
        onClick={async () => {
          const url = `${window.location.origin}${path}`;
          if (await copyText(url)) toast(t.copied);
        }}>
        ⧉ {t.copyImageLink}
      </button>
      <span className="sr-only">{name || slug} {t.shareImage}</span>
    </span>
  );
}

/* ───────────────────────── rating / usage info (J) ───────────────────────── */

// Honest, local-only signals: the visitor's own star rating
// (ht-rating-<slug>, set by ToolRating) and how often they have
// opened this tool on this device (ht-tool-usage-<slug>).
// No invented site-wide averages or user counts.
export function RatingUsageInfo({ slug, locale = "en" }) {
  const t = extrasLabels(locale);
  const [info, setInfo] = useState(null);
  useEffect(() => {
    const rating = readJSON(`ht-rating-${slug}`, null);
    const usageKey = `ht-tool-usage-${slug}`;
    const count = (readJSON(usageKey, 0) || 0) + 1;
    writeJSON(usageKey, count);
    setInfo({ rating: rating?.rating || 0, count });
  }, [slug]);
  if (!info) return null;
  return (
    <p className="hint" role="status">
      {info.rating > 0 && <>{t.yourRating}: {"★".repeat(info.rating)}{"☆".repeat(5 - info.rating)} · </>}
      {info.count > 1 ? `${t.youUsed} ${info.count} ${t.times}` : t.firstTime}
    </p>
  );
}

/* ───────────────────────── how-to / FAQ / related (J) ───────────────────────── */

export function HowToSteps({ title, steps = [] }) {
  if (!steps.length) return null;
  return (
    <section className="content-block" aria-label={title}>
      <h2>{title}</h2>
      <ol className="steps">
        {steps.map((step, i) => <li key={`${i}-${step.slice(0, 24)}`}><span>{step}</span></li>)}
      </ol>
    </section>
  );
}

export function FaqSection({ title, faqs = [] }) {
  if (!faqs.length) return null;
  return (
    <section className="content-block" aria-label={title}>
      <h2>{title}</h2>
      <div className="faq">
        {faqs.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

// items / alsoUsed: [{ slug, name, desc, href }] pre-localized by
// the server template, so this stays a light presentational box.
export function RelatedToolsSection({ items = [], alsoUsed = [], locale = "en", relatedTitle, alsoTitle }) {
  const t = extrasLabels(locale);
  const renderList = (list) => (
    <div className="chips" style={{ justifyContent: "flex-start" }}>
      {list.map((tool) => (
        <Link key={tool.slug} href={tool.href} className="chip" title={tool.desc || tool.name}>
          {tool.name}
        </Link>
      ))}
    </div>
  );
  if (!items.length && !alsoUsed.length) return null;
  return (
    <>
      {items.length > 0 && (
        <section className="content-block" aria-label={relatedTitle || t.related}>
          <h2>{relatedTitle || t.related}</h2>
          {renderList(items)}
        </section>
      )}
      {alsoUsed.length > 0 && (
        <section className="content-block" aria-label={alsoTitle || t.peopleAlsoUse}>
          <h2>{alsoTitle || t.peopleAlsoUse}</h2>
          {renderList(alsoUsed)}
        </section>
      )}
    </>
  );
}

/* ───────────────────────── trust (L) ───────────────────────── */

export function TrustBadges({ locale = "en", items }) {
  const t = extrasLabels(locale);
  const badges = items || [
    "🔒 100% private — files never leave your device",
    "🆓 Free forever — no sign-up, no watermark",
    "🌍 6 languages — English, Urdu, Arabic, French, Spanish, Roman Urdu",
    `🇵🇰 ${t.madeBy}`,
  ];
  return (
    <div className="trust-points" role="list" aria-label={t.madeBy}>
      {badges.map((b) => <span key={b} role="listitem">{b}</span>)}
    </div>
  );
}

// testimonials: [{ quote, name, role, city }] from
// lib/pages-content.js (passed in by the server template).
export function TestimonialsSection({ testimonials = [], title = "What people say" }) {
  if (!testimonials.length) return null;
  return (
    <section className="section" aria-label={title}>
      <div className="section-head"><h2>💬 {title}</h2></div>
      <div className="grid">
        {testimonials.map((item) => (
          <figure key={`${item.name}-${item.quote.slice(0, 24)}`} className="side-card" style={{ margin: 0 }}>
            <blockquote style={{ margin: 0 }}>“{item.quote}”</blockquote>
            <figcaption className="hint" style={{ marginTop: 10 }}>
              <strong>{item.name}</strong>
              {item.role ? ` — ${item.role}` : ""}{item.city ? `, ${item.city}` : ""}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function ContactCard({ locale = "en" }) {
  const t = extrasLabels(locale);
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Assalamualaikum, mujhe HamzixTech Studio ke baare mein kuch poochna hai.")}`;
  return (
    <div className="side-card">
      <h3>📞 HamzixTech — Taunsa, Pakistan</h3>
      <p className="hint" style={{ marginTop: 0 }}>{t.madeBy}. {t.responseTime}</p>
      <div className="btn-row">
        <a className="btn small" href={wa} target="_blank" rel="noopener noreferrer">💬 {t.whatsapp}: {WHATSAPP_DISPLAY}</a>
        <a className="btn secondary small" href={`mailto:${CONTACT_EMAIL}`}>✉ {CONTACT_EMAIL}</a>
      </div>
    </div>
  );
}
