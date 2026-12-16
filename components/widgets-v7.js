"use client";

// ─────────────────────────────────────────────────────────────
// HamzixTech Studio — widgets v7 (23 tools, Batch 2)
// Scanners (QR / barcode / document), website & SEO testers
// (responsive, robots.txt, sitemap, schema, accessibility,
// favicon), validators (email, phone, IBAN, card, password
// breach), makers (mind map, flowchart, kanban), calculators
// (meeting cost, carbon footprint), time tracker, logo palette
// extractor and Urdu voice tools.
// Zero-cost: no paid APIs or keys. Everything runs in the
// browser; the only network calls are clearly-labelled free
// lookups (AllOrigins proxy for fetching a page the user named,
// Have I Been Pwned k-anonymity range search which receives
// only the first 5 characters of a SHA-1 hash — never the
// password — and Google's free favicon service for previews).
// Camera/microphone permission is requested only on click and
// denial is handled with a friendly message + upload fallback.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from "react";

/* ═══════════════════ PURE-LOGIC-START ═══════════════════
   Pure functions (no DOM, no JSX) — extracted and unit-tested
   with node: validators, parsers and calculators must behave
   for normal, empty, invalid and Unicode input. */

const clampNum = (v, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(+v) ? +v : lo));
const round2 = (v) => Math.round((+v + Number.EPSILON) * 100) / 100;

function normalizeUrlInput(v) {
  const raw = String(v || "").trim();
  if (!raw) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return null;
    return u;
  } catch { return null; }
}
function cleanDomainInput(v) {
  return String(v || "").trim().toLowerCase()
    .replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "").replace(/^www\./, "");
}
const isDomainName = (d) => /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(d || "");

/* ── email ── */
const EMAIL_TYPO_DOMAINS = {
  "gmail.con": "gmail.com", "gmial.com": "gmail.com", "gamil.com": "gmail.com",
  "gmail.co": "gmail.com", "yahoo.con": "yahoo.com", "yaho.com": "yahoo.com",
  "hotmail.con": "hotmail.com", "hotmial.com": "hotmail.com",
  "outlook.con": "outlook.com", "icloud.con": "icloud.com",
};
function validateEmail(input) {
  const email = String(input || "").trim();
  const checks = [];
  const add = (label, ok) => checks.push({ label, ok: !!ok });
  if (!email) return { valid: false, email, checks: [{ label: "Email is empty", ok: false }], suggestion: null };
  add("No spaces inside the address", !/\s/.test(email));
  const parts = email.split("@");
  add("Exactly one @ symbol", parts.length === 2);
  const [local = "", domain = ""] = parts.length === 2 ? parts : ["", ""];
  add("Name part before @ is present (max 64 characters)", local.length >= 1 && local.length <= 64);
  add("Name part uses valid characters, no leading/trailing or double dots",
    /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]+$/.test(local) && !local.startsWith(".") && !local.endsWith(".") && !local.includes(".."));
  add("Domain looks like example.com", isDomainName(domain.toLowerCase()));
  const tld = domain.split(".").pop() || "";
  add("Domain ending (TLD) is at least 2 letters", /^[A-Za-z]{2,}$/.test(tld));
  add("Whole address is at most 254 characters", email.length <= 254);
  const valid = checks.every((c) => c.ok);
  const typo = EMAIL_TYPO_DOMAINS[domain.toLowerCase()];
  return {
    valid, email, local, domain: domain.toLowerCase(), checks,
    suggestion: typo ? `${local}@${typo}` : null,
    disposableHint: /(mailinator|tempmail|10minutemail|guerrillamail|yopmail)\./i.test(domain),
  };
}

/* ── phone (E.164-ish, friendly country detection) ── */
const PHONE_COUNTRIES = [
  ["92", "Pakistan", 10], ["91", "India", 10], ["880", "Bangladesh", 10],
  ["971", "UAE", 9], ["966", "Saudi Arabia", 9], ["44", "United Kingdom", 10],
  ["61", "Australia", 9], ["49", "Germany", 11], ["33", "France", 9],
  ["86", "China", 11], ["81", "Japan", 10], ["1", "USA / Canada", 10],
];
function validatePhone(input, defaultCode = "92") {
  const raw = String(input || "").trim();
  const checks = [];
  const add = (label, ok) => checks.push({ label, ok: !!ok });
  if (!raw) return { valid: false, checks: [{ label: "Number is empty", ok: false }] };
  add("Only digits, +, spaces, dashes and brackets", /^[+()\-.\s\d]+$/.test(raw));
  let digits = raw.replace(/\D/g, "");
  const international = raw.startsWith("+") || digits.startsWith("00");
  if (digits.startsWith("00")) digits = digits.slice(2);
  let country = null, national = digits;
  if (international) {
    const sorted = [...PHONE_COUNTRIES].sort((a, b) => b[0].length - a[0].length);
    const hit = sorted.find(([code]) => digits.startsWith(code));
    if (hit) { country = { code: hit[0], name: hit[1], nationalLength: hit[2] }; national = digits.slice(hit[0].length); }
  } else {
    const hit = PHONE_COUNTRIES.find(([code]) => code === defaultCode);
    if (hit) {
      country = { code: hit[0], name: hit[1], nationalLength: hit[2] };
      national = digits.replace(/^0+/, "");
      digits = hit[0] + national;
    }
  }
  add("Total length is valid for international numbers (7–15 digits)", digits.length >= 7 && digits.length <= 15);
  if (country) {
    add(`National part is ${country.nationalLength} digits for ${country.name}`,
      national.length === country.nationalLength ||
      (country.code === "49" && national.length >= 10 && national.length <= 11));
  }
  let type = "Unknown";
  if (country?.code === "92") type = /^3/.test(national) ? "Mobile" : "Landline / other";
  else if (country?.code === "91") type = /^[6-9]/.test(national) ? "Mobile" : "Landline / other";
  else if (country?.code === "1") type = "Mobile or landline (NANP)";
  const valid = checks.every((c) => c.ok) && !!country;
  const formatted = country ? `+${country.code} ${national.replace(/(\d{3})(\d{3})(\d+)/, "$1 $2 $3")}` : `+${digits}`;
  return { valid, checks, country: country?.name || "Unknown", code: country?.code || "", national, e164: `+${digits}`, formatted, type };
}

/* ── IBAN (ISO 13616 mod-97) ── */
const IBAN_LENGTHS = {
  PK: 24, GB: 22, DE: 22, FR: 27, AE: 23, SA: 24, QA: 29, KW: 30, BH: 22,
  TR: 26, NL: 18, ES: 24, IT: 27, CH: 21, BE: 16, AT: 20, PL: 28, NO: 15,
  DK: 18, SE: 24, IE: 22, PT: 25, GR: 27, CZ: 24, HU: 28, EG: 29, JO: 30,
  LB: 28, MU: 30, LK: 0, IN: 0, US: 0,
};
const IBAN_COUNTRIES = {
  PK: "Pakistan", GB: "United Kingdom", DE: "Germany", FR: "France", AE: "UAE",
  SA: "Saudi Arabia", QA: "Qatar", KW: "Kuwait", BH: "Bahrain", TR: "Türkiye",
  NL: "Netherlands", ES: "Spain", IT: "Italy", CH: "Switzerland", BE: "Belgium",
  AT: "Austria", PL: "Poland", NO: "Norway", DK: "Denmark", SE: "Sweden",
  IE: "Ireland", PT: "Portugal", GR: "Greece", CZ: "Czechia", HU: "Hungary",
  EG: "Egypt", JO: "Jordan", LB: "Lebanon", MU: "Mauritius",
};
function ibanMod97(iban) {
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;
  for (const ch of rearranged) {
    const code = ch >= "A" && ch <= "Z" ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of code) remainder = (remainder * 10 + (d.charCodeAt(0) - 48)) % 97;
  }
  return remainder;
}
function validateIban(input) {
  const compact = String(input || "").replace(/[\s-]/g, "").toUpperCase();
  const checks = [];
  const add = (label, ok) => checks.push({ label, ok: !!ok });
  if (!compact) return { valid: false, checks: [{ label: "IBAN is empty", ok: false }] };
  add("Starts with a 2-letter country code + 2 check digits", /^[A-Z]{2}\d{2}/.test(compact));
  add("Only letters and digits", /^[A-Z0-9]+$/.test(compact));
  const countryCode = compact.slice(0, 2);
  const expected = IBAN_LENGTHS[countryCode];
  if (expected) add(`Length is ${expected} characters for ${IBAN_COUNTRIES[countryCode] || countryCode}`, compact.length === expected);
  else if (expected === 0) add(`${countryCode} does not use IBANs`, false);
  else add("Length is between 15 and 34 characters", compact.length >= 15 && compact.length <= 34);
  const checksumOk = /^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(compact) && ibanMod97(compact) === 1;
  add("Mod-97 checksum passes (digits are not mistyped)", checksumOk);
  return {
    valid: checks.every((c) => c.ok), checks, compact,
    formatted: compact.replace(/(.{4})/g, "$1 ").trim(),
    country: IBAN_COUNTRIES[countryCode] || countryCode,
    bankCode: compact.slice(4, 8),
  };
}

/* ── credit/debit card (Luhn, brand, masking — nothing stored) ── */
function luhnCheck(digits) {
  let sum = 0, double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (d < 0 || d > 9) return false;
    if (double) { d *= 2; if (d > 9) d -= 9; }
    sum += d; double = !double;
  }
  return digits.length > 0 && sum % 10 === 0;
}
function cardBrand(digits) {
  if (/^4/.test(digits)) return { name: "Visa", lengths: [13, 16, 19] };
  if (/^(5[1-5]|2[2-7])/.test(digits)) return { name: "Mastercard", lengths: [16] };
  if (/^3[47]/.test(digits)) return { name: "American Express", lengths: [15] };
  if (/^(6011|65|64[4-9])/.test(digits)) return { name: "Discover", lengths: [16, 19] };
  if (/^62/.test(digits)) return { name: "UnionPay", lengths: [16, 17, 18, 19] };
  if (/^35/.test(digits)) return { name: "JCB", lengths: [16, 17, 18, 19] };
  if (/^3(0[0-5]|[68])/.test(digits)) return { name: "Diners Club", lengths: [14, 16] };
  if (/^220[0-4]/.test(digits)) return { name: "MIR", lengths: [16, 17, 18, 19] };
  return { name: "Unknown brand", lengths: [13, 14, 15, 16, 17, 18, 19] };
}
function validateCard(input) {
  const digits = String(input || "").replace(/[\s-]/g, "");
  const checks = [];
  const add = (label, ok) => checks.push({ label, ok: !!ok });
  if (!digits) return { valid: false, checks: [{ label: "Card number is empty", ok: false }] };
  add("Only digits (spaces and dashes are ignored)", /^\d+$/.test(digits));
  const brand = cardBrand(digits);
  add(`Length matches ${brand.name} (${brand.lengths.join(" or ")} digits)`, brand.lengths.includes(digits.length));
  add("Luhn checksum passes (number is not mistyped)", luhnCheck(digits));
  return {
    valid: checks.every((c) => c.ok), checks, brand: brand.name,
    masked: digits.length > 4 ? `${"•".repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}` : "••••",
    last4: digits.slice(-4), length: digits.length,
  };
}

/* ── Have I Been Pwned range response parsing ── */
function parseHibpRange(text, suffix) {
  const target = String(suffix || "").trim().toUpperCase();
  if (!target) return 0;
  for (const line of String(text || "").split(/\r?\n/)) {
    const [hash, count] = line.trim().split(":");
    if (hash && hash.trim().toUpperCase() === target) return parseInt(count, 10) || 0;
  }
  return 0;
}

/* ── robots.txt parsing + rule testing ── */
function parseRobots(text) {
  const groups = [];
  const sitemaps = [];
  let current = null;
  for (const rawLine of String(text || "").split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const field = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (field === "user-agent") {
      if (!current || current.rules.length > 0) { current = { agents: [], rules: [] }; groups.push(current); }
      current.agents.push(value);
    } else if (field === "sitemap") {
      sitemaps.push(value);
    } else if ((field === "allow" || field === "disallow") && current) {
      current.rules.push({ type: field, path: value });
    } else if (field === "crawl-delay" && current) {
      current.crawlDelay = value;
    }
  }
  return { groups, sitemaps };
}
function robotsRuleMatches(rulePath, path) {
  if (rulePath === "") return false;
  const anchored = rulePath.endsWith("$");
  const pattern = (anchored ? rulePath.slice(0, -1) : rulePath)
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${pattern}${anchored ? "$" : ""}`).test(path);
}
function testRobots(text, urlOrPath, userAgent = "*") {
  const { groups, sitemaps } = parseRobots(text);
  let path = String(urlOrPath || "/").trim() || "/";
  try { const u = new URL(path); path = u.pathname + u.search; } catch { if (!path.startsWith("/")) path = `/${path}`; }
  const ua = String(userAgent || "*").toLowerCase();
  const group = groups.find((g) => g.agents.some((a) => a.toLowerCase() === ua))
    || groups.find((g) => g.agents.some((a) => a !== "*" && ua.includes(a.toLowerCase())))
    || groups.find((g) => g.agents.includes("*"));
  if (!group) return { allowed: true, path, matchedRule: null, groups, sitemaps, note: "No group matches this crawler, so everything is allowed." };
  let best = null;
  for (const rule of group.rules) {
    if (robotsRuleMatches(rule.path, path)) {
      if (!best || rule.path.length > best.path.length ||
        (rule.path.length === best.path.length && rule.type === "allow")) best = rule;
    }
  }
  return {
    allowed: !best || best.type === "allow", path, matchedRule: best, groups, sitemaps,
    note: best ? `Longest matching rule wins: ${best.type}: ${best.path}` : "No rule matches this path, so it is allowed.",
  };
}

/* ── sitemap.xml validation (regex-based so it is testable) ── */
function validateSitemap(xml) {
  const text = String(xml || "").trim();
  const issues = [];
  const add = (level, message) => issues.push({ level, message });
  if (!text) return { valid: false, type: null, urlCount: 0, urls: [], issues: [{ level: "error", message: "Sitemap content is empty." }] };
  const isIndex = /<sitemapindex[\s>]/i.test(text);
  const isUrlset = /<urlset[\s>]/i.test(text);
  if (!isIndex && !isUrlset) add("error", "No <urlset> or <sitemapindex> root element found — this does not look like a sitemap.");
  if (!/^<\?xml/i.test(text)) add("warning", "Missing <?xml version=\"1.0\" encoding=\"UTF-8\"?> declaration (recommended).");
  const locs = [...text.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((m) => m[1].trim());
  if (locs.length === 0) add("error", "No <loc> entries found.");
  if (locs.length > 50000) add("error", `${locs.length.toLocaleString()} URLs exceeds the 50,000 URL limit per sitemap file — split it with a sitemap index.`);
  const seen = new Set(); let duplicates = 0, relative = 0, insecure = 0;
  for (const loc of locs) {
    if (seen.has(loc)) duplicates++; seen.add(loc);
    if (!/^https?:\/\//i.test(loc)) relative++;
    else if (/^http:\/\//i.test(loc)) insecure++;
  }
  if (duplicates) add("warning", `${duplicates} duplicate URL(s) found.`);
  if (relative) add("error", `${relative} <loc> value(s) are not absolute URLs (they must start with https://).`);
  if (insecure) add("warning", `${insecure} URL(s) use http:// instead of https://.`);
  const lastmods = [...text.matchAll(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/gi)].map((m) => m[1].trim());
  const badDates = lastmods.filter((d) => Number.isNaN(Date.parse(d))).length;
  if (badDates) add("warning", `${badDates} <lastmod> value(s) are not valid dates (use YYYY-MM-DD).`);
  const entries = isIndex
    ? (text.match(/<sitemap[\s>]/gi) || []).length
    : (text.match(/<url[\s>]/gi) || []).length;
  if (entries > 0 && locs.length < entries) add("error", `${entries - locs.length} entr${entries - locs.length === 1 ? "y is" : "ies are"} missing a <loc>.`);
  if (/<priority>|<changefreq>/i.test(text)) add("info", "priority/changefreq tags are present — Google ignores them, but they do no harm.");
  if (!issues.some((i) => i.level === "error") && locs.length > 0) add("info", "Structure looks valid.");
  return {
    valid: !issues.some((i) => i.level === "error"),
    type: isIndex ? "Sitemap index" : isUrlset ? "URL sitemap" : null,
    urlCount: locs.length, urls: locs.slice(0, 20), issues,
  };
}

/* ── schema.org JSON-LD validation ── */
const SCHEMA_REQUIRED = {
  Article: ["headline"], BlogPosting: ["headline"], NewsArticle: ["headline"],
  Product: ["name"], FAQPage: ["mainEntity"], LocalBusiness: ["name", "address"],
  Organization: ["name"], WebSite: ["name", "url"], WebPage: ["name"],
  BreadcrumbList: ["itemListElement"], Event: ["name", "startDate"],
  Recipe: ["name", "recipeIngredient", "recipeInstructions"],
  Person: ["name"], VideoObject: ["name", "thumbnailUrl", "uploadDate"],
  JobPosting: ["title", "description", "datePosted"], Course: ["name", "description"],
  Review: ["itemReviewed", "reviewRating"], AggregateRating: ["ratingValue"],
  HowTo: ["name", "step"], SoftwareApplication: ["name", "applicationCategory"],
  Book: ["name", "author"], Movie: ["name"], Restaurant: ["name", "address"],
};
const SCHEMA_RECOMMENDED = {
  Article: ["author", "datePublished", "image"], Product: ["image", "description", "offers", "brand"],
  LocalBusiness: ["telephone", "openingHours", "geo"], Organization: ["url", "logo", "sameAs"],
  Event: ["location", "description"], FAQPage: [], WebSite: ["potentialAction"],
};
function extractJsonLd(html) {
  return [...String(html || "").matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .map((m) => m[1].trim()).filter(Boolean);
}
function validateSchema(input) {
  const text = String(input || "").trim();
  const issues = [];
  const add = (level, message) => issues.push({ level, message });
  if (!text) return { valid: false, types: [], issues: [{ level: "error", message: "Nothing to validate — paste JSON-LD or page HTML." }], blocks: 0 };
  const blocks = text.includes("<") ? extractJsonLd(text) : [text];
  if (blocks.length === 0) {
    add("error", "No <script type=\"application/ld+json\"> block found in this HTML.");
    return { valid: false, types: [], issues, blocks: 0 };
  }
  const types = [];
  blocks.forEach((block, bi) => {
    let data;
    try { data = JSON.parse(block); } catch (e) {
      add("error", `Block ${bi + 1}: invalid JSON (${e.message}). Check commas and quotes.`);
      return;
    }
    const items = Array.isArray(data) ? data : (Array.isArray(data["@graph"]) ? data["@graph"] : [data]);
    items.forEach((item) => {
      if (!item || typeof item !== "object") { add("error", `Block ${bi + 1}: an entry is not an object.`); return; }
      const ctx = item["@context"] || data["@context"];
      if (!ctx) add("warning", "Missing @context (should be \"https://schema.org\").");
      else if (!String(ctx).includes("schema.org")) add("warning", `@context "${ctx}" does not point to schema.org.`);
      const type = Array.isArray(item["@type"]) ? item["@type"][0] : item["@type"];
      if (!type) { add("error", "Missing @type — search engines cannot tell what this describes."); return; }
      types.push(type);
      if (!SCHEMA_REQUIRED[type]) {
        add("info", `@type "${type}" is not in our checklist — basic structure only was verified.`);
        return;
      }
      for (const field of SCHEMA_REQUIRED[type]) {
        if (item[field] === undefined || item[field] === "") add("error", `${type}: required property "${field}" is missing.`);
      }
      for (const field of SCHEMA_RECOMMENDED[type] || []) {
        if (item[field] === undefined) add("warning", `${type}: recommended property "${field}" is missing (helps rich results).`);
      }
      if (type === "FAQPage" && Array.isArray(item.mainEntity)) {
        item.mainEntity.forEach((q, i) => {
          if (!q?.name || !q?.acceptedAnswer?.text) add("error", `FAQPage question ${i + 1} needs "name" and "acceptedAnswer.text".`);
        });
      }
      if (type === "BreadcrumbList" && Array.isArray(item.itemListElement)) {
        item.itemListElement.forEach((el, i) => {
          if (el?.position !== i + 1) add("warning", `BreadcrumbList item ${i + 1} should have position ${i + 1}.`);
        });
      }
    });
  });
  if (!issues.some((i) => i.level === "error") && types.length) add("info", "JSON-LD parses and required properties are present.");
  return { valid: !issues.some((i) => i.level === "error"), types, issues, blocks: blocks.length };
}

/* ── accessibility checks on pasted HTML ── */
function checkAccessibility(html) {
  const text = String(html || "");
  const issues = [];
  const add = (level, message) => issues.push({ level, message });
  if (!text.trim()) return { score: 0, issues: [{ level: "error", message: "Paste some HTML first." }], stats: {} };
  const count = (re) => (text.match(re) || []).length;
  const imgs = [...text.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const imgsNoAlt = imgs.filter((t) => !/\balt\s*=/.test(t)).length;
  const imgsEmptyAlt = imgs.filter((t) => /\balt\s*=\s*(""|'')/.test(t)).length;
  if (imgsNoAlt) add("error", `${imgsNoAlt} image(s) have no alt attribute — screen readers cannot describe them.`);
  if (imgsEmptyAlt) add("info", `${imgsEmptyAlt} image(s) have empty alt="" (fine only if purely decorative).`);
  if (/<html\b[^>]*>/i.test(text) && !/<html\b[^>]*\blang\s*=/i.test(text)) add("error", "<html> has no lang attribute — screen readers may pronounce text wrongly.");
  if (/<html\b/i.test(text) && !/<title>[\s\S]*?<\/title>/i.test(text)) add("error", "Page has no <title>.");
  const headings = [...text.matchAll(/<h([1-6])\b/gi)].map((m) => +m[1]);
  if (headings.length && !headings.includes(1)) add("warning", "No <h1> heading found.");
  if (headings.filter((h) => h === 1).length > 1) add("warning", "More than one <h1> — usually one main heading is best.");
  for (let i = 1; i < headings.length; i++) {
    if (headings[i] > headings[i - 1] + 1) { add("warning", `Heading level jumps from h${headings[i - 1]} to h${headings[i]} — do not skip levels.`); break; }
  }
  const inputs = [...text.matchAll(/<input\b[^>]*>/gi)].map((m) => m[0])
    .filter((t) => !/type\s*=\s*["'](hidden|submit|button|reset)["']/i.test(t));
  const labelFors = new Set([...text.matchAll(/<label\b[^>]*\bfor\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]));
  const unlabeled = inputs.filter((t) => {
    const id = (t.match(/\bid\s*=\s*["']([^"']+)["']/) || [])[1];
    return !/\baria-label\s*=/.test(t) && !(id && labelFors.has(id));
  }).length;
  if (unlabeled) add("error", `${unlabeled} form input(s) have no connected <label> or aria-label.`);
  const links = [...text.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => m[1].replace(/<[^>]+>/g, "").trim());
  const vague = links.filter((t) => /^(click here|here|read more|more|link)$/i.test(t)).length;
  const emptyLinks = links.filter((t) => !t).length;
  if (vague) add("warning", `${vague} link(s) use vague text like "click here" — describe the destination instead.`);
  if (emptyLinks) add("error", `${emptyLinks} link(s) have no readable text (add text or aria-label).`);
  const buttons = [...text.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)];
  const emptyButtons = buttons.filter((m) => !m[2].replace(/<[^>]+>/g, "").trim() && !/aria-label\s*=/.test(m[1])).length;
  if (emptyButtons) add("error", `${emptyButtons} button(s) have no text or aria-label.`);
  if (/\btabindex\s*=\s*["']?[1-9]/i.test(text)) add("warning", "Positive tabindex found — it breaks natural keyboard order; use tabindex=\"0\" or -1.");
  if (/<div\b[^>]*\bonclick\s*=/i.test(text)) add("warning", "Clickable <div> found — use a real <button> so keyboards can reach it.");
  if (!/<main\b/i.test(text) && /<body\b/i.test(text)) add("info", "No <main> landmark — landmarks help screen-reader navigation.");
  if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/i.test(text)) add("warning", "Viewport blocks zooming (user-scalable=no / maximum-scale=1) — low-vision users need pinch zoom.");
  const errors = issues.filter((i) => i.level === "error").length;
  const warnings = issues.filter((i) => i.level === "warning").length;
  const score = Math.max(0, 100 - errors * 15 - warnings * 6);
  if (!issues.length) add("info", "No common accessibility problems found in this HTML. Still test with keyboard and a screen reader.");
  return { score, issues, stats: { images: imgs.length, headings: headings.length, links: links.length, inputs: inputs.length } };
}

/* ── favicon helpers ── */
function extractFaviconLinks(html, baseUrl) {
  const out = [];
  for (const m of String(html || "").matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    const rel = (tag.match(/\brel\s*=\s*["']([^"']+)["']/i) || [])[1] || "";
    if (!/(^|\s)(icon|shortcut icon|apple-touch-icon|mask-icon)(\s|$)/i.test(rel)) continue;
    const href = (tag.match(/\bhref\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (!href) continue;
    let absolute = href;
    try { absolute = new URL(href, baseUrl).href; } catch { /* keep raw */ }
    out.push({
      rel: rel.toLowerCase(), href: absolute,
      sizes: (tag.match(/\bsizes\s*=\s*["']([^"']+)["']/i) || [])[1] || "any",
      type: (tag.match(/\btype\s*=\s*["']([^"']+)["']/i) || [])[1] || "",
    });
  }
  return out;
}
function faviconCandidates(domain) {
  const d = cleanDomainInput(domain);
  if (!isDomainName(d)) return [];
  return [
    { label: "Standard /favicon.ico", url: `https://${d}/favicon.ico` },
    { label: "PNG 32×32", url: `https://${d}/favicon-32x32.png` },
    { label: "PNG 16×16", url: `https://${d}/favicon-16x16.png` },
    { label: "Apple touch icon 180×180", url: `https://${d}/apple-touch-icon.png` },
    { label: "Android Chrome 192×192", url: `https://${d}/android-chrome-192x192.png` },
  ];
}

/* ── calculators ── */
function meetingCost({ people, avgHourly, durationMin, meetingsPerWeek = 1 }) {
  const p = clampNum(people, 0, 10000), rate = clampNum(avgHourly, 0, 1e7);
  const mins = clampNum(durationMin, 0, 100000), perWeek = clampNum(meetingsPerWeek, 0, 100);
  const total = p * rate * (mins / 60);
  return {
    total: round2(total), perMinute: round2(mins ? total / mins : 0),
    perPerson: round2(p ? total / p : 0),
    weekly: round2(total * perWeek), monthly: round2(total * perWeek * 4.33),
    yearly: round2(total * perWeek * 52), personHours: round2(p * mins / 60),
  };
}
const CARBON_FACTORS = {
  electricityKwh: 0.45,   // kg CO2e per kWh (grid average, varies by country)
  gasKwh: 0.183,          // kg CO2e per kWh natural gas
  carKm: 0.21,            // kg CO2e per km average petrol car
  motorbikeKm: 0.11,
  busKm: 0.08,            // per passenger km
  flightShort: 250,       // kg per short return flight
  flightLong: 1100,       // kg per long-haul return flight
  meatMeal: 2.5,          // kg per meat-heavy meal
  treeYear: 21,           // kg absorbed per tree per year
};
function carbonFootprint(input = {}) {
  const f = CARBON_FACTORS;
  const parts = {
    electricity: clampNum(input.electricityKwhMonth, 0, 1e6) * 12 * f.electricityKwh,
    gas: clampNum(input.gasKwhMonth, 0, 1e6) * 12 * f.gasKwh,
    car: clampNum(input.carKmWeek, 0, 1e6) * 52 * f.carKm,
    motorbike: clampNum(input.motorbikeKmWeek, 0, 1e6) * 52 * f.motorbikeKm,
    bus: clampNum(input.busKmWeek, 0, 1e6) * 52 * f.busKm,
    flights: clampNum(input.shortFlightsYear, 0, 1000) * f.flightShort
      + clampNum(input.longFlightsYear, 0, 1000) * f.flightLong,
    food: clampNum(input.meatMealsWeek, 0, 100) * 52 * f.meatMeal,
  };
  const totalKg = Object.values(parts).reduce((a, b) => a + b, 0);
  const household = Math.max(1, clampNum(input.householdSize || 1, 1, 100));
  return {
    parts: Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, round2(v)])),
    totalKg: round2(totalKg), totalTonnes: round2(totalKg / 1000),
    perPersonTonnes: round2(totalKg / household / 1000),
    treesNeeded: Math.ceil(totalKg / f.treeYear),
    monthlyKg: round2(totalKg / 12),
  };
}

/* ── logo palette: quantize raw RGBA pixels ── */
function quantizePixels(data, count = 6, ignoreNearWhite = true) {
  const buckets = new Map();
  const step = 4 * Math.max(1, Math.floor(data.length / 4 / 20000));
  for (let i = 0; i + 3 < data.length; i += step) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
    if (a < 128) continue;
    if (ignoreNearWhite && r > 242 && g > 242 && b > 242) continue;
    const key = `${r >> 4},${g >> 4},${b >> 4}`;
    const bucket = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    bucket.r += r; bucket.g += g; bucket.b += b; bucket.n++;
    buckets.set(key, bucket);
  }
  const total = [...buckets.values()].reduce((s, b) => s + b.n, 0) || 1;
  return [...buckets.values()]
    .sort((a, b) => b.n - a.n).slice(0, clampNum(count, 1, 12))
    .map((b) => {
      const r = Math.round(b.r / b.n), g = Math.round(b.g / b.n), bl = Math.round(b.b / b.n);
      const hex = `#${[r, g, bl].map((v) => v.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
      return { hex, rgb: `rgb(${r}, ${g}, ${bl})`, percent: round2((b.n / total) * 100) };
    });
}

/* ── text wrapping for SVG node labels ── */
function wrapLabel(text, maxChars = 16, maxLines = 3) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [""];
  const lines = [];
  let line = "";
  for (const word of words) {
    if (line && (line + " " + word).length > maxChars) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines) {
    const joined = lines.join(" ");
    if (joined.length < words.join(" ").length) lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, maxChars - 1)}…`;
  }
  return lines.slice(0, maxLines);
}
function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
    : `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
/* ═══════════════════ PURE-LOGIC-END ═══════════════════ */

/* ───────────────────────── shared UI helpers ───────────────────────── */

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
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
    try { await navigator.clipboard.writeText(String(text)); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = String(text); document.body.appendChild(ta); ta.select();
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
  return <div className="result-stat"><div className="value">{value}</div><div className="label">{label}</div></div>;
}
function ResultGrid({ rows }) {
  return <div className="result-grid" aria-live="polite">{rows.map((r, i) => <Stat key={`${r.label}-${i}`} value={r.value} label={r.label} />)}</div>;
}
function ChecksList({ checks }) {
  return (
    <ul style={{ margin: 0, paddingInlineStart: 4, listStyle: "none", display: "grid", gap: 6 }}>
      {checks.map((c, i) => (
        <li key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <span aria-hidden="true">{c.ok ? "✅" : "❌"}</span><span>{c.label}</span>
        </li>
      ))}
    </ul>
  );
}
function IssuesList({ issues }) {
  const icon = { error: "❌", warning: "⚠️", info: "ℹ️" };
  return (
    <ul style={{ margin: 0, paddingInlineStart: 4, listStyle: "none", display: "grid", gap: 7 }} aria-live="polite">
      {issues.map((issue, i) => (
        <li key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <span aria-hidden="true">{icon[issue.level] || "ℹ️"}</span><span>{issue.message}</span>
        </li>
      ))}
    </ul>
  );
}
function TextField({ id, label, value, onChange, placeholder, type = "text", dir, autoComplete }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input id={id} type={type} value={value} placeholder={placeholder} dir={dir}
        autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
function NumField({ id, label, value, onChange, min = 0, step = "any" }) {
  return (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input id={id} type="number" min={min} step={step} value={value}
        onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
const MAX_IMAGE_MB = 15;
function imageFileError(file) {
  if (!file) return "Please choose an image file first.";
  if (!file.type.startsWith("image/")) return `"${file.name}" is not an image. Please choose a JPG, PNG, WebP or similar image.`;
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `That image is ${(file.size / 1048576).toFixed(1)} MB — please use one under ${MAX_IMAGE_MB} MB.`;
  return "";
}
async function fetchWithTimeout(url, options = {}, ms = 18000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try { return await fetch(url, { ...options, signal: ctrl.signal }); }
  finally { clearTimeout(t); }
}
/* Free no-key AllOrigins proxy — same approach as widgets-final-b.
   Only ever fetches the exact URL the visitor typed. */
async function allOriginsGet(targetUrl) {
  const res = await fetchWithTimeout(
    `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`, {}, 22000);
  if (!res.ok) throw new Error(`proxy returned ${res.status}`);
  const data = await res.json();
  return {
    contents: typeof data.contents === "string" ? data.contents : "",
    httpCode: data.status?.http_code ?? null,
    finalUrl: data.status?.url || targetUrl,
  };
}
function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That image could not be opened. Try a JPG or PNG.")); };
    img.src = url;
  });
}

/* ═══════════════ 1–2. QR scanner + barcode scanner ═══════════════
   Camera starts ONLY after the visitor clicks "Start camera".
   A clear Stop button ends the stream, and unmounting the widget
   stops every track. Frames are decoded on-device; nothing is
   uploaded. Image upload is the fallback everywhere. */

function CodeScanner({ kind }) {
  const isQr = kind === "qr";
  const [result, setResult] = useState(null); // { text, format }
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [cameraOn, setCameraOn] = useState(false);
  const [supported, setSupported] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const detectorRef = useRef(null);

  const stopCamera = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
  };
  // Security: always release the camera when leaving the page.
  useEffect(() => stopCamera, []);

  const getDetector = async () => {
    if (detectorRef.current) return detectorRef.current;
    if (!("BarcodeDetector" in window)) return null;
    const wanted = isQr
      ? ["qr_code"]
      : ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "code_93", "itf", "codabar", "data_matrix", "pdf417", "aztec"];
    let formats = wanted;
    try {
      const available = await window.BarcodeDetector.getSupportedFormats();
      formats = wanted.filter((f) => available.includes(f));
      if (!formats.length) formats = available;
    } catch { /* use wanted list */ }
    detectorRef.current = new window.BarcodeDetector({ formats });
    return detectorRef.current;
  };

  useEffect(() => { setSupported("BarcodeDetector" in window); }, []);

  const acceptResult = (text, format) => {
    const clean = String(text || "").trim();
    if (!clean) return;
    setResult({ text: clean, format: format || (isQr ? "QR code" : "Barcode") });
    setHistory((h) => (h[0]?.text === clean ? h : [{ text: clean, format }, ...h].slice(0, 10)));
    setError("");
  };

  const startCamera = async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser does not allow camera access here. You can still upload a photo of the code below.");
      return;
    }
    const detector = await getDetector();
    if (!detector) {
      setError("Live scanning needs the BarcodeDetector API (Chrome on Android/desktop). This browser does not have it — please upload a photo of the code instead, or try Chrome.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } }, audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);
      // Wait a tick so the <video> element exists.
      requestAnimationFrame(async () => {
        if (!videoRef.current) { stopCamera(); return; }
        videoRef.current.srcObject = stream;
        try { await videoRef.current.play(); } catch { /* autoplay of muted video is allowed */ }
        const scanLoop = async () => {
          if (!streamRef.current || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes.length) {
              acceptResult(codes[0].rawValue, codes[0].format);
              stopCamera();
              return;
            }
          } catch { /* frame not ready yet */ }
          rafRef.current = requestAnimationFrame(scanLoop);
        };
        rafRef.current = requestAnimationFrame(scanLoop);
      });
    } catch (e) {
      stopCamera();
      setError(e?.name === "NotAllowedError"
        ? "Camera permission was denied — no problem. Allow camera in the browser address bar if you want live scanning, or simply upload a photo of the code below."
        : "Could not start the camera (it may be busy in another app). You can upload a photo of the code instead.");
    }
  };

  const scanImageFile = async (file) => {
    setError("");
    const fileError = imageFileError(file);
    if (fileError) { setError(fileError); return; }
    const detector = await getDetector();
    if (!detector) {
      setError("This browser cannot decode codes from images (no BarcodeDetector API). Please try Chrome on Android or desktop — your photo was not uploaded anywhere.");
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const codes = await detector.detect(bitmap);
      if (bitmap.close) bitmap.close();
      if (!codes.length) {
        setError(`No ${isQr ? "QR code" : "barcode"} found in that image. Try a sharper, closer photo with the whole code visible and good light.`);
        return;
      }
      acceptResult(codes[0].rawValue, codes[0].format);
    } catch {
      setError("That image could not be read (it may be corrupt). Please try another JPG or PNG photo.");
    }
  };

  const trySample = async () => {
    setError("");
    try {
      let blob;
      if (isQr) {
        const QRCode = (await import("qrcode")).default;
        const dataUrl = await QRCode.toDataURL("https://hamzixtech-studio.vercel.app", { width: 512, margin: 2 });
        blob = await (await fetch(dataUrl)).blob();
      } else {
        const JsBarcode = (await import("jsbarcode")).default;
        const canvas = document.createElement("canvas");
        JsBarcode(canvas, "5901234123457", { format: "EAN13", width: 3, height: 140, displayValue: true });
        blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      }
      await scanImageFile(new File([blob], "sample.png", { type: "image/png" }));
    } catch {
      setError("The sample could not be generated in this browser. You can still upload your own photo.");
    }
  };

  const resultIsUrl = result && /^https?:\/\/[^\s]+$/i.test(result.text);
  return (
    <div className="widget">
      <div className="note-box">
        🔒 Your camera starts only when you click the button, frames are decoded on your
        device, and nothing is uploaded or saved. Press Stop any time — leaving this page
        also switches the camera off.
      </div>
      {supported === false && (
        <div className="note-box">
          Heads-up: this browser has no built-in code decoder (BarcodeDetector), so scanning
          works best in Chrome on Android or desktop. Uploading is still available to try.
        </div>
      )}
      <div className="btn-row">
        {!cameraOn
          ? <button type="button" className="btn" onClick={startCamera}>📷 Start camera</button>
          : <button type="button" className="btn" onClick={stopCamera}>⏹ Stop camera</button>}
        <button type="button" className="btn secondary" onClick={trySample}>Try sample</button>
        <button type="button" className="btn secondary" onClick={() => { stopCamera(); setResult(null); setHistory([]); setError(""); }}>Reset</button>
      </div>
      {cameraOn && (
        <div>
          <video ref={videoRef} muted playsInline
            style={{ width: "100%", maxHeight: 380, borderRadius: 14, background: "#000", objectFit: "cover" }}
            aria-label="Camera preview" />
          <p className="hint">Point the camera at the {isQr ? "QR code" : "barcode"} and hold steady…</p>
        </div>
      )}
      <div>
        <label className="field-label" htmlFor={`${kind}-upload`}>…or upload a photo of the {isQr ? "QR code" : "barcode"}</label>
        <input id={`${kind}-upload`} type="file" accept="image/*"
          onChange={(e) => { if (e.target.files?.[0]) scanImageFile(e.target.files[0]); e.target.value = ""; }} />
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {result && (
        <div aria-live="polite">
          <div className="success-box">✅ {result.format} decoded:</div>
          <div className="output-box mono" style={{ marginTop: 10 }}>{result.text}</div>
          <div className="btn-row" style={{ marginTop: 10 }}>
            <CopyButton text={result.text} label="Copy result" />
            {resultIsUrl && (
              <a className="btn secondary small" href={result.text} target="_blank" rel="noopener noreferrer">Open link ↗</a>
            )}
            <button type="button" className="btn secondary small"
              onClick={() => downloadText(result.text, `${kind}-scan-result.txt`)}>Download .txt</button>
          </div>
        </div>
      )}
      {history.length > 1 && (
        <div>
          <div className="field-label">Recent scans (this session only, not saved)</div>
          <ul style={{ margin: 0, paddingInlineStart: 18 }}>
            {history.slice(1).map((h, i) => <li key={i} style={{ wordBreak: "break-all" }}>{h.text}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
const QrScanner = () => <CodeScanner kind="qr" />;
const BarcodeScanner = () => <CodeScanner kind="barcode" />;

/* ═══════════════ 3. document scanner ═══════════════ */

function DocumentScanner() {
  const [img, setImg] = useState(null); // HTMLImageElement
  const [fileName, setFileName] = useState("document");
  const [rotation, setRotation] = useState(0);
  const [crop, setCrop] = useState({ left: 0, right: 0, top: 0, bottom: 0 }); // %
  const [mode, setMode] = useState("enhance"); // original | enhance | gray | bw
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(20);
  const [pages, setPages] = useState([]); // processed dataURLs
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef(null);

  const renderProcessed = () => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return null;
    const rot = ((rotation % 360) + 360) % 360;
    const swap = rot === 90 || rot === 270;
    const srcW = img.naturalWidth, srcH = img.naturalHeight;
    const cropL = (crop.left / 100) * srcW, cropR = (crop.right / 100) * srcW;
    const cropT = (crop.top / 100) * srcH, cropB = (crop.bottom / 100) * srcH;
    const w = Math.max(10, srcW - cropL - cropR), h = Math.max(10, srcH - cropT - cropB);
    const scale = Math.min(1, 2000 / Math.max(w, h));
    canvas.width = Math.round((swap ? h : w) * scale);
    canvas.height = Math.round((swap ? w : h) * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.drawImage(img, cropL, cropT, w, h, (-w * scale) / 2, (-h * scale) / 2, w * scale, h * scale);
    ctx.restore();
    if (mode !== "original" || brightness !== 0 || contrast !== 0) {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imageData.data;
      const cFactor = (259 * (contrast * 2.55 + 255)) / (255 * (259 - contrast * 2.55));
      for (let i = 0; i < d.length; i += 4) {
        let r = d[i], g = d[i + 1], b = d[i + 2];
        if (mode === "gray" || mode === "bw" || mode === "enhance") {
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          if (mode === "enhance") {
            // Whiten paper, keep ink: stretch light tones toward white.
            const stretched = clampNum(((gray - 40) / 180) * 255, 0, 255);
            const mix = 0.75;
            r = r * (1 - mix) + stretched * mix;
            g = g * (1 - mix) + stretched * mix;
            b = b * (1 - mix) + stretched * mix;
          } else if (mode === "gray") { r = g = b = gray; }
          else { const v = gray > 165 ? 255 : 0; r = g = b = v; }
        }
        d[i] = clampNum(cFactor * (r + brightness - 128) + 128, 0, 255);
        d[i + 1] = clampNum(cFactor * (g + brightness - 128) + 128, 0, 255);
        d[i + 2] = clampNum(cFactor * (b + brightness - 128) + 128, 0, 255);
      }
      ctx.putImageData(imageData, 0, 0);
    }
    return canvas;
  };
  useEffect(() => { renderProcessed(); });

  const onFile = async (file) => {
    setError("");
    const fileError = imageFileError(file);
    if (fileError) { setError(fileError); return; }
    try {
      const loaded = await loadImageFromFile(file);
      setImg(loaded);
      setFileName((file.name || "document").replace(/\.[^.]+$/, "") || "document");
      setRotation(0); setCrop({ left: 0, right: 0, top: 0, bottom: 0 });
    } catch (e) { setError(e.message); }
  };

  const trySample = () => {
    const c = document.createElement("canvas");
    c.width = 900; c.height = 1200;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#e8e4da"; ctx.fillRect(0, 0, 900, 1200);
    ctx.fillStyle = "#fdfcf8"; ctx.fillRect(60, 60, 780, 1080);
    ctx.fillStyle = "#222"; ctx.font = "bold 44px Georgia, serif";
    ctx.fillText("Sample Document", 110, 170);
    ctx.font = "26px Georgia, serif"; ctx.fillStyle = "#444";
    const lines = ["This is a sample page generated in", "your browser. Try the Enhance and", "Black & White modes, crop the edges,", "rotate it, add it as a page and", "download a clean PDF.", "", "— HamzixTech Studio"];
    lines.forEach((line, i) => ctx.fillText(line, 110, 260 + i * 52));
    const image = new Image();
    image.onload = () => { setImg(image); setFileName("sample-document"); };
    image.src = c.toDataURL("image/png");
  };

  const downloadImage = (type) => {
    const canvas = renderProcessed();
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `${fileName}-scanned.${type === "image/png" ? "png" : "jpg"}`);
    }, type, 0.92);
  };
  const addPage = () => {
    const canvas = renderProcessed();
    if (!canvas) return;
    setPages((p) => [...p, canvas.toDataURL("image/jpeg", 0.9)]);
  };
  const downloadPdf = async () => {
    setBusy(true); setError("");
    try {
      const pageImages = pages.length ? pages : [renderProcessed()?.toDataURL("image/jpeg", 0.9)].filter(Boolean);
      if (!pageImages.length) { setError("Add a document photo first."); return; }
      const { PDFDocument } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      for (const dataUrl of pageImages) {
        const bytes = Uint8Array.from(atob(dataUrl.split(",")[1]), (ch) => ch.charCodeAt(0));
        const embedded = await pdf.embedJpg(bytes);
        const pageW = 595.28, pageH = 841.89; // A4
        const scale = Math.min(pageW / embedded.width, pageH / embedded.height);
        const page = pdf.addPage([pageW, pageH]);
        page.drawImage(embedded, {
          x: (pageW - embedded.width * scale) / 2,
          y: (pageH - embedded.height * scale) / 2,
          width: embedded.width * scale, height: embedded.height * scale,
        });
      }
      downloadBlob(new Blob([await pdf.save()], { type: "application/pdf" }), `${fileName}-scanned.pdf`);
    } catch {
      setError("The PDF could not be created. Try downloading as JPG instead.");
    } finally { setBusy(false); }
  };
  const reset = () => {
    setImg(null); setPages([]); setError(""); setRotation(0);
    setCrop({ left: 0, right: 0, top: 0, bottom: 0 });
    setMode("enhance"); setBrightness(0); setContrast(20);
  };

  return (
    <div className="widget">
      <div className="note-box">🔒 Your document photo is processed on your device only — it is never uploaded.</div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="docscan-file">Document photo (JPG/PNG, max {MAX_IMAGE_MB} MB)</label>
          <input id="docscan-file" type="file" accept="image/*"
            onChange={(e) => { if (e.target.files?.[0]) onFile(e.target.files[0]); e.target.value = ""; }} />
        </div>
        <button type="button" className="btn secondary" onClick={trySample}>Try sample</button>
        <button type="button" className="btn secondary" onClick={reset}>Reset</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {img && (
        <>
          <canvas ref={canvasRef} style={{ width: "100%", maxHeight: 520, objectFit: "contain", border: "1.5px solid var(--border)", borderRadius: 14, background: "var(--surface-2)" }}
            aria-label="Scanned document preview" />
          <div className="row">
            <div className="grow">
              <label className="field-label" htmlFor="docscan-mode">Enhance mode</label>
              <select id="docscan-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="enhance">Magic enhance (white paper)</option>
                <option value="bw">Black &amp; white (text)</option>
                <option value="gray">Grayscale</option>
                <option value="original">Original colours</option>
              </select>
            </div>
            <div className="grow">
              <label className="field-label">Rotate</label>
              <div className="btn-row">
                <button type="button" className="btn secondary small" onClick={() => setRotation((r) => r - 90)}>↺ Left</button>
                <button type="button" className="btn secondary small" onClick={() => setRotation((r) => r + 90)}>↻ Right</button>
              </div>
            </div>
          </div>
          <div className="row">
            {["left", "right", "top", "bottom"].map((side) => (
              <div className="grow" key={side}>
                <label className="field-label" htmlFor={`docscan-crop-${side}`}>Crop {side}: {crop[side]}%</label>
                <input id={`docscan-crop-${side}`} type="range" min="0" max="45" value={crop[side]}
                  onChange={(e) => setCrop((c) => ({ ...c, [side]: +e.target.value }))} />
              </div>
            ))}
          </div>
          <div className="row">
            <div className="grow">
              <label className="field-label" htmlFor="docscan-bright">Brightness: {brightness}</label>
              <input id="docscan-bright" type="range" min="-80" max="80" value={brightness} onChange={(e) => setBrightness(+e.target.value)} />
            </div>
            <div className="grow">
              <label className="field-label" htmlFor="docscan-contrast">Contrast: {contrast}</label>
              <input id="docscan-contrast" type="range" min="-60" max="80" value={contrast} onChange={(e) => setContrast(+e.target.value)} />
            </div>
          </div>
          <div className="btn-row">
            <button type="button" className="btn" onClick={downloadPdf} disabled={busy}>
              {busy ? "Making PDF…" : `⬇ Download PDF${pages.length ? ` (${pages.length} page${pages.length > 1 ? "s" : ""})` : ""}`}
            </button>
            <button type="button" className="btn secondary" onClick={() => downloadImage("image/jpeg")}>Download JPG</button>
            <button type="button" className="btn secondary" onClick={() => downloadImage("image/png")}>Download PNG</button>
            <button type="button" className="btn secondary" onClick={addPage}>＋ Add as page ({pages.length})</button>
            {pages.length > 0 && <button type="button" className="btn secondary" onClick={() => setPages([])}>Clear pages</button>}
          </div>
          {pages.length > 0 && (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {pages.map((p, i) => (
                <img key={i} src={p} alt={`Scanned page ${i + 1}`}
                  style={{ width: 84, height: 112, objectFit: "cover", borderRadius: 8, border: "1.5px solid var(--border)" }} />
              ))}
            </div>
          )}
          <p className="hint">Tip: photograph the page flat in good light, crop out the table edges, then use Magic enhance or Black &amp; white for a clean scan.</p>
        </>
      )}
    </div>
  );
}

/* ═══════════════ shared: fetch a URL into a textarea ═══════════════ */

function FetchIntoText({ idPrefix, urlPlaceholder, buttonLabel, onFetched, buildUrl }) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const load = async () => {
    const target = buildUrl ? buildUrl(url) : normalizeUrlInput(url)?.href;
    if (!target) { setError("Please enter a valid address like https://example.com"); return; }
    setBusy(true); setError(""); setNote("");
    try {
      const r = await allOriginsGet(target);
      if (!r.contents) throw new Error("the address returned no content");
      onFetched(r.contents, target);
      setNote(`Loaded ${r.contents.length.toLocaleString()} characters from ${target} (HTTP ${r.httpCode ?? "?"}) via the free AllOrigins proxy.`);
    } catch (e) {
      setError(`Could not fetch that address (${e.name === "AbortError" ? "timed out" : e.message}). Some sites block proxies — open it in your browser, copy the content and paste it below instead.`);
    } finally { setBusy(false); }
  };
  return (
    <div>
      <div className="row">
        <TextField id={`${idPrefix}-url`} label="Fetch from URL (free AllOrigins proxy)" value={url}
          onChange={setUrl} placeholder={urlPlaceholder} dir="ltr" />
        <button type="button" className="btn" onClick={load} disabled={busy} style={{ alignSelf: "flex-end" }}>
          {busy ? "Fetching…" : buttonLabel}
        </button>
      </div>
      {error && <div className="error-box" role="alert" style={{ marginTop: 10 }}>{error}</div>}
      {note && <div className="success-box" style={{ marginTop: 10 }}>{note}</div>}
    </div>
  );
}

/* ═══════════════ 4. website responsive tester ═══════════════ */

const DEVICES = [
  { name: "iPhone", w: 390, h: 844 }, { name: "Android", w: 412, h: 915 },
  { name: "Small phone", w: 320, h: 568 }, { name: "iPad / tablet", w: 768, h: 1024 },
  { name: "Laptop", w: 1366, h: 768 }, { name: "Desktop", w: 1920, h: 1080 },
];
function ResponsiveTester() {
  const [url, setUrl] = useState("");
  const [loadedUrl, setLoadedUrl] = useState("");
  const [device, setDevice] = useState(DEVICES[0]);
  const [customW, setCustomW] = useState(390);
  const [rotated, setRotated] = useState(false);
  const [error, setError] = useState("");
  const [frameNote, setFrameNote] = useState("");
  const wrapRef = useRef(null);
  const [wrapW, setWrapW] = useState(720);

  useEffect(() => {
    const measure = () => { if (wrapRef.current) setWrapW(wrapRef.current.clientWidth || 720); };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const load = (value) => {
    const u = normalizeUrlInput(value ?? url);
    if (!u) { setError("Please enter a valid website address like https://example.com"); return; }
    setError(""); setFrameNote("");
    setLoadedUrl(u.href);
  };
  const width = device ? device.w : clampNum(customW, 240, 2560);
  const height = device ? device.h : Math.round(width * 0.75);
  const frameW = rotated ? height : width;
  const frameH = rotated ? width : height;
  const scale = Math.min(1, (wrapW - 4) / frameW);

  return (
    <div className="widget">
      <div className="row">
        <TextField id="responsive-url" label="Website URL" value={url} onChange={setUrl}
          placeholder="https://example.com" dir="ltr" />
        <button type="button" className="btn" onClick={() => load()} style={{ alignSelf: "flex-end" }}>▶ Test</button>
        <button type="button" className="btn secondary" style={{ alignSelf: "flex-end" }}
          onClick={() => { setUrl("https://hamzixtech-studio.vercel.app"); load("https://hamzixtech-studio.vercel.app"); }}>
          Try sample
        </button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }} role="group" aria-label="Device size">
        {DEVICES.map((d) => (
          <button key={d.name} type="button" className={`chip${device?.name === d.name ? " active" : ""}`}
            onClick={() => setDevice(d)}>{d.name} {d.w}×{d.h}</button>
        ))}
        <button type="button" className={`chip${!device ? " active" : ""}`} onClick={() => setDevice(null)}>Custom</button>
      </div>
      <div className="row">
        {!device && (
          <div className="grow">
            <label className="field-label" htmlFor="responsive-custom">Custom width: {customW}px</label>
            <input id="responsive-custom" type="range" min="240" max="1920" step="10" value={customW}
              onChange={(e) => setCustomW(+e.target.value)} />
          </div>
        )}
        <button type="button" className="btn secondary" onClick={() => setRotated((r) => !r)}>⟳ Rotate ({rotated ? "landscape" : "portrait"})</button>
        {loadedUrl && (
          <>
            <button type="button" className="btn secondary" onClick={() => { const u = loadedUrl; setLoadedUrl(""); requestAnimationFrame(() => setLoadedUrl(u)); }}>↻ Reload</button>
            <a className="btn secondary" href={loadedUrl} target="_blank" rel="noopener noreferrer">Open in new tab ↗</a>
          </>
        )}
        <button type="button" className="btn secondary"
          onClick={() => { setUrl(""); setLoadedUrl(""); setError(""); setFrameNote(""); }}>Reset</button>
      </div>
      <div ref={wrapRef}>
        {loadedUrl ? (
          <>
            <p className="hint" aria-live="polite">Previewing at <strong>{frameW} × {frameH}px</strong>{scale < 1 ? ` (scaled to ${Math.round(scale * 100)}% to fit your screen)` : ""} — the site itself still sees the real {frameW}px width.</p>
            <div style={{
              width: frameW * scale, height: frameH * scale, margin: "0 auto", overflow: "hidden",
              border: "2px solid var(--border-strong)", borderRadius: 16, background: "var(--surface)",
            }}>
              <iframe key={loadedUrl} src={loadedUrl} title={`Responsive preview of ${loadedUrl}`}
                width={frameW} height={frameH}
                style={{ border: 0, transform: `scale(${scale})`, transformOrigin: "top left" }}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                onLoad={() => setFrameNote("If the frame above stays blank, that website blocks being embedded (X-Frame-Options / CSP) — many banks, Google, Facebook and YouTube do this. It does not mean the site is broken; test it by resizing your own browser window or use the new-tab link.")} />
            </div>
            {frameNote && <div className="note-box" style={{ marginTop: 12 }}>{frameNote}</div>}
          </>
        ) : (
          <div className="note-box">Enter a URL and press Test to preview it at phone, tablet and desktop widths. Note: some websites refuse to load inside a frame — we will tell you if that happens.</div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════ 5. robots.txt tester ═══════════════ */

const ROBOTS_SAMPLE = `User-agent: *
Disallow: /admin/
Disallow: /private/
Allow: /private/public-page.html
Disallow: /*.pdf$

User-agent: Googlebot
Disallow: /no-google/

Sitemap: https://example.com/sitemap.xml`;
function RobotsTester() {
  const [text, setText] = useState("");
  const [testUrl, setTestUrl] = useState("/admin/dashboard");
  const [agent, setAgent] = useState("*");
  const result = useMemo(
    () => (text.trim() ? testRobots(text, testUrl, agent) : null), [text, testUrl, agent]);
  return (
    <div className="widget">
      <FetchIntoText idPrefix="robots" urlPlaceholder="example.com" buttonLabel="⬇ Fetch robots.txt"
        buildUrl={(v) => {
          const d = cleanDomainInput(v);
          return isDomainName(d) ? `https://${d}/robots.txt` : null;
        }}
        onFetched={(contents) => setText(contents)} />
      <div>
        <label className="field-label" htmlFor="robots-text">…or paste robots.txt content</label>
        <textarea id="robots-text" className="output-box mono" rows={9} value={text}
          placeholder={"User-agent: *\nDisallow: /admin/"} onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="row">
        <TextField id="robots-test-url" label="URL / path to test" value={testUrl} onChange={setTestUrl}
          placeholder="/admin/dashboard or https://example.com/page" dir="ltr" />
        <div className="grow">
          <label className="field-label" htmlFor="robots-agent">Crawler (user-agent)</label>
          <select id="robots-agent" value={agent} onChange={(e) => setAgent(e.target.value)}>
            <option value="*">* (all crawlers)</option>
            <option value="Googlebot">Googlebot</option>
            <option value="Bingbot">Bingbot</option>
            <option value="GPTBot">GPTBot</option>
            <option value="CCBot">CCBot</option>
          </select>
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setText(ROBOTS_SAMPLE)}>Try sample</button>
        <CopyButton text={text} label="Copy robots.txt" />
        <button type="button" className="btn secondary" disabled={!text}
          onClick={() => downloadText(text, "robots.txt")}>Download robots.txt</button>
        <button type="button" className="btn secondary" onClick={() => setText("")}>Reset</button>
      </div>
      {result && (
        <div aria-live="polite">
          <div className={result.allowed ? "success-box" : "error-box"}>
            {result.allowed ? "✅ ALLOWED" : "⛔ BLOCKED"} — {agent} {result.allowed ? "may" : "may not"} crawl <span dir="ltr">{result.path}</span>. {result.note}
          </div>
          <ResultGrid rows={[
            { value: result.groups.length, label: "Crawler groups" },
            { value: result.groups.reduce((s, g) => s + g.rules.length, 0), label: "Allow/Disallow rules" },
            { value: result.sitemaps.length, label: "Sitemaps listed" },
          ]} />
          {result.sitemaps.length > 0 && (
            <p className="hint" dir="ltr" style={{ wordBreak: "break-all" }}>Sitemaps: {result.sitemaps.join(" · ")}</p>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══════════════ 6. sitemap validator ═══════════════ */

const SITEMAP_SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://example.com/</loc><lastmod>2026-12-01</lastmod></url>
  <url><loc>https://example.com/about</loc><lastmod>2026-11-20</lastmod></url>
  <url><loc>https://example.com/about</loc></url>
  <url><loc>/relative-page</loc></url>
</urlset>`;
function SitemapValidator() {
  const [text, setText] = useState("");
  const [checked, setChecked] = useState(null);
  const run = (value) => setChecked(validateSitemap(value ?? text));
  return (
    <div className="widget">
      <FetchIntoText idPrefix="sitemap" urlPlaceholder="https://example.com/sitemap.xml" buttonLabel="⬇ Fetch sitemap"
        onFetched={(contents) => { setText(contents); run(contents); }} />
      <div>
        <label className="field-label" htmlFor="sitemap-text">…or paste sitemap XML</label>
        <textarea id="sitemap-text" className="output-box mono" rows={9} value={text}
          placeholder={'<?xml version="1.0" encoding="UTF-8"?>\n<urlset …>…</urlset>'}
          onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => run()}>Validate sitemap</button>
        <button type="button" className="btn secondary" onClick={() => { setText(SITEMAP_SAMPLE); run(SITEMAP_SAMPLE); }}>Try sample</button>
        <button type="button" className="btn secondary" onClick={() => { setText(""); setChecked(null); }}>Reset</button>
      </div>
      {checked && (
        <div aria-live="polite" style={{ display: "grid", gap: 12 }}>
          <div className={checked.valid ? "success-box" : "error-box"}>
            {checked.valid ? "✅ Sitemap structure is valid." : "❌ Problems found — see below."}
          </div>
          <ResultGrid rows={[
            { value: checked.type || "Unknown", label: "Sitemap type" },
            { value: checked.urlCount.toLocaleString(), label: "URLs found" },
            { value: checked.issues.filter((i) => i.level === "error").length, label: "Errors" },
            { value: checked.issues.filter((i) => i.level === "warning").length, label: "Warnings" },
          ]} />
          <IssuesList issues={checked.issues} />
          {checked.urls.length > 0 && (
            <div>
              <div className="field-label">First {checked.urls.length} URLs</div>
              <div className="output-box mono" style={{ maxHeight: 220, overflowY: "auto" }}>{checked.urls.join("\n")}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══════════════ 7. schema (JSON-LD) validator ═══════════════ */

const SCHEMA_SAMPLE = `{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "HamzixTech",
  "address": { "@type": "PostalAddress", "addressLocality": "Taunsa", "addressCountry": "PK" },
  "telephone": "+92-317-6815009"
}`;
function SchemaValidator() {
  const [text, setText] = useState("");
  const [checked, setChecked] = useState(null);
  const run = (value) => setChecked(validateSchema(value ?? text));
  return (
    <div className="widget">
      <FetchIntoText idPrefix="schema" urlPlaceholder="https://example.com/page" buttonLabel="⬇ Fetch page HTML"
        onFetched={(contents) => { setText(contents); run(contents); }} />
      <div>
        <label className="field-label" htmlFor="schema-text">…or paste JSON-LD (or full page HTML)</label>
        <textarea id="schema-text" className="output-box mono" rows={10} value={text}
          placeholder={'{\n  "@context": "https://schema.org",\n  "@type": "Organization",\n  "name": "…"\n}'}
          onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => run()}>Validate schema</button>
        <button type="button" className="btn secondary" onClick={() => { setText(SCHEMA_SAMPLE); run(SCHEMA_SAMPLE); }}>Try sample</button>
        <CopyButton text={text} label="Copy input" />
        <button type="button" className="btn secondary" onClick={() => { setText(""); setChecked(null); }}>Reset</button>
      </div>
      {checked && (
        <div aria-live="polite" style={{ display: "grid", gap: 12 }}>
          <div className={checked.valid ? "success-box" : "error-box"}>
            {checked.valid
              ? `✅ Valid structured data${checked.types.length ? ` (${checked.types.join(", ")})` : ""}.`
              : "❌ Schema problems found — see below."}
          </div>
          <ResultGrid rows={[
            { value: checked.blocks, label: "JSON-LD blocks" },
            { value: checked.types.length ? checked.types.join(", ") : "—", label: "Types found" },
            { value: checked.issues.filter((i) => i.level === "error").length, label: "Errors" },
            { value: checked.issues.filter((i) => i.level === "warning").length, label: "Warnings" },
          ]} />
          <IssuesList issues={checked.issues} />
        </div>
      )}
    </div>
  );
}

/* ═══════════════ 8. accessibility checker ═══════════════ */

const A11Y_SAMPLE = `<!DOCTYPE html>
<html>
<head></head>
<body>
  <h1>Welcome</h1>
  <h3>Skipped a heading level</h3>
  <img src="team.jpg">
  <img src="logo.png" alt="HamzixTech logo">
  <a href="/pricing">click here</a>
  <form><input type="email" placeholder="Email"></form>
  <button></button>
  <div onclick="go()">Fake button</div>
</body>
</html>`;
function AccessibilityChecker() {
  const [text, setText] = useState("");
  const [checked, setChecked] = useState(null);
  const run = (value) => setChecked(checkAccessibility(value ?? text));
  return (
    <div className="widget">
      <FetchIntoText idPrefix="a11y" urlPlaceholder="https://example.com/page" buttonLabel="⬇ Fetch page HTML"
        onFetched={(contents) => { setText(contents); run(contents); }} />
      <div>
        <label className="field-label" htmlFor="a11y-text">…or paste HTML</label>
        <textarea id="a11y-text" className="output-box mono" rows={10} value={text}
          placeholder="<!DOCTYPE html><html lang=&quot;en&quot;>…</html>"
          onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => run()}>Check accessibility</button>
        <button type="button" className="btn secondary" onClick={() => { setText(A11Y_SAMPLE); run(A11Y_SAMPLE); }}>Try sample</button>
        <button type="button" className="btn secondary" onClick={() => { setText(""); setChecked(null); }}>Reset</button>
      </div>
      {checked && (
        <div aria-live="polite" style={{ display: "grid", gap: 12 }}>
          <ResultGrid rows={[
            { value: `${checked.score}/100`, label: "Accessibility score" },
            { value: checked.stats.images ?? 0, label: "Images" },
            { value: checked.stats.headings ?? 0, label: "Headings" },
            { value: checked.stats.links ?? 0, label: "Links" },
            { value: checked.stats.inputs ?? 0, label: "Form inputs" },
          ]} />
          <IssuesList issues={checked.issues} />
          <p className="hint">This checks the most common HTML-level issues (alt text, labels, headings, link text, zoom). Colour contrast and keyboard flow still need a manual test.</p>
        </div>
      )}
    </div>
  );
}

/* ═══════════════ 9. favicon checker ═══════════════ */

function FaviconChecker() {
  const [domain, setDomain] = useState("");
  const [checkedDomain, setCheckedDomain] = useState("");
  const [declared, setDeclared] = useState(null);
  const [loadState, setLoadState] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const check = async (value) => {
    const d = cleanDomainInput(value ?? domain);
    if (!isDomainName(d)) { setError("Please enter a valid domain like example.com"); return; }
    setError(""); setCheckedDomain(d); setDeclared(null); setLoadState({}); setBusy(true);
    try {
      const r = await allOriginsGet(`https://${d}/`);
      setDeclared(extractFaviconLinks(r.contents, `https://${d}/`));
    } catch {
      setDeclared([]);
      setError("Could not fetch the homepage HTML (the site may block proxies), so declared icons could not be listed. The standard locations below are still checked directly.");
    } finally { setBusy(false); }
  };
  const candidates = checkedDomain ? faviconCandidates(checkedDomain) : [];
  return (
    <div className="widget">
      <div className="row">
        <TextField id="favicon-domain" label="Website domain" value={domain} onChange={setDomain}
          placeholder="example.com" dir="ltr" />
        <button type="button" className="btn" onClick={() => check()} disabled={busy} style={{ alignSelf: "flex-end" }}>
          {busy ? "Checking…" : "Check favicon"}
        </button>
        <button type="button" className="btn secondary" style={{ alignSelf: "flex-end" }}
          onClick={() => { setDomain("hamzixtech-studio.vercel.app"); check("hamzixtech-studio.vercel.app"); }}>Try sample</button>
        <button type="button" className="btn secondary" style={{ alignSelf: "flex-end" }}
          onClick={() => { setDomain(""); setCheckedDomain(""); setDeclared(null); setError(""); }}>Reset</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {checkedDomain && (
        <div aria-live="polite" style={{ display: "grid", gap: 14 }}>
          <div>
            <div className="field-label">How browsers see it (Google favicon service, free)</div>
            <div style={{ display: "flex", gap: 18, alignItems: "flex-end", flexWrap: "wrap" }}>
              {[16, 32, 64, 128].map((size) => (
                <figure key={size} style={{ margin: 0, textAlign: "center" }}>
                  <img src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(checkedDomain)}&sz=${size}`}
                    alt={`Favicon of ${checkedDomain} at ${size} pixels`} width={size} height={size}
                    style={{ imageRendering: size <= 32 ? "pixelated" : "auto", border: "1px solid var(--border)", borderRadius: 6, background: "var(--surface)" }} />
                  <figcaption className="hint">{size}×{size}</figcaption>
                </figure>
              ))}
            </div>
            <p className="hint">A plain globe means Google has no favicon cached for this domain yet.</p>
          </div>
          <div>
            <div className="field-label">Standard icon locations</div>
            <ul style={{ margin: 0, paddingInlineStart: 4, listStyle: "none", display: "grid", gap: 8 }}>
              {candidates.map((c) => (
                <li key={c.url} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <img src={c.url} alt="" width={24} height={24}
                    style={{ border: "1px solid var(--border)", borderRadius: 5, background: "var(--surface)", objectFit: "contain" }}
                    onLoad={() => setLoadState((s) => ({ ...s, [c.url]: true }))}
                    onError={() => setLoadState((s) => ({ ...s, [c.url]: false }))} />
                  <span>{loadState[c.url] === true ? "✅" : loadState[c.url] === false ? "❌" : "…"} {c.label}</span>
                  <span dir="ltr" style={{ wordBreak: "break-all", color: "var(--muted)", fontSize: "0.88rem" }}>{c.url}</span>
                </li>
              ))}
            </ul>
          </div>
          {declared !== null && (
            <div>
              <div className="field-label">Icons declared in the homepage HTML ({declared.length})</div>
              {declared.length === 0
                ? <p className="hint">No &lt;link rel="icon"&gt; tags found — browsers will fall back to /favicon.ico. Adding PNG 32×32 + apple-touch-icon 180×180 is recommended.</p>
                : (
                  <ul style={{ margin: 0, paddingInlineStart: 18, display: "grid", gap: 6 }}>
                    {declared.map((d, i) => (
                      <li key={i} dir="ltr" style={{ wordBreak: "break-all" }}>
                        rel="{d.rel}" sizes="{d.sizes}"{d.type ? ` type="${d.type}"` : ""} → {d.href}
                      </li>
                    ))}
                  </ul>
                )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══════════════ 10–14. validators (100% local, nothing saved/sent) ═══════════════ */

function LocalNote({ children }) {
  return <div className="note-box">🔒 {children || "This check runs entirely in your browser. Nothing you type is saved or sent anywhere."}</div>;
}
function Verdict({ valid, okText, badText }) {
  return (
    <div className={valid ? "success-box" : "error-box"} aria-live="polite">
      {valid ? `✅ ${okText}` : `❌ ${badText}`}
    </div>
  );
}

function EmailValidator() {
  const [value, setValue] = useState("");
  const [bulk, setBulk] = useState(false);
  const single = useMemo(() => (value.trim() && !bulk ? validateEmail(value) : null), [value, bulk]);
  const bulkResults = useMemo(() => {
    if (!bulk || !value.trim()) return null;
    return value.split(/[\n,;]+/).map((v) => v.trim()).filter(Boolean).slice(0, 200)
      .map((v) => ({ email: v, ...validateEmail(v) }));
  }, [value, bulk]);
  return (
    <div className="widget">
      <LocalNote />
      <div className="check-row">
        <label><input type="checkbox" checked={bulk} onChange={(e) => setBulk(e.target.checked)} /> Check a list (one per line, up to 200)</label>
      </div>
      {bulk ? (
        <div>
          <label className="field-label" htmlFor="email-bulk">Email addresses</label>
          <textarea id="email-bulk" className="output-box mono" rows={7} value={value}
            placeholder={"ali@example.com\nsara@gmail.con\nnot-an-email"}
            onChange={(e) => setValue(e.target.value)} />
        </div>
      ) : (
        <TextField id="email-input" label="Email address" value={value} onChange={setValue}
          placeholder="you@example.com" type="email" dir="ltr" autoComplete="off" />
      )}
      <div className="btn-row">
        <button type="button" className="btn secondary"
          onClick={() => setValue(bulk ? "ali@example.com\nsara@gmail.con\nnot-an-email\nfatima.khan@hamzixtech.com" : "sara@gmail.con")}>
          Try sample
        </button>
        {bulkResults && (
          <CopyButton label="Copy valid emails"
            text={bulkResults.filter((r) => r.valid).map((r) => r.email).join("\n")} />
        )}
        <button type="button" className="btn secondary" onClick={() => setValue("")}>Reset</button>
      </div>
      {single && (
        <div style={{ display: "grid", gap: 12 }}>
          <Verdict valid={single.valid} okText="This email address is correctly formatted." badText="This email address has formatting problems." />
          {single.suggestion && (
            <div className="note-box">💡 Did you mean <strong dir="ltr">{single.suggestion}</strong>? The domain looks like a common typo.</div>
          )}
          {single.disposableHint && <div className="note-box">⚠️ This looks like a disposable/temporary email domain.</div>}
          <ChecksList checks={single.checks} />
          <p className="hint">Format check only — it cannot confirm the mailbox exists. For that, send a confirmation email.</p>
        </div>
      )}
      {bulkResults && (
        <div style={{ display: "grid", gap: 12 }} aria-live="polite">
          <ResultGrid rows={[
            { value: bulkResults.length, label: "Checked" },
            { value: bulkResults.filter((r) => r.valid).length, label: "Valid format" },
            { value: bulkResults.filter((r) => !r.valid).length, label: "Invalid" },
          ]} />
          <div className="output-box mono" style={{ maxHeight: 300, overflowY: "auto" }}>
            {bulkResults.map((r) => `${r.valid ? "✅" : "❌"} ${r.email}${r.suggestion ? `  →  did you mean ${r.suggestion}?` : ""}`).join("\n")}
          </div>
        </div>
      )}
    </div>
  );
}

function PhoneValidator() {
  const [value, setValue] = useState("");
  const [defaultCode, setDefaultCode] = useState("92");
  const result = useMemo(() => (value.trim() ? validatePhone(value, defaultCode) : null), [value, defaultCode]);
  return (
    <div className="widget">
      <LocalNote />
      <div className="row">
        <TextField id="phone-input" label="Phone number" value={value} onChange={setValue}
          placeholder="0300 1234567 or +92 300 1234567" type="tel" dir="ltr" autoComplete="off" />
        <div className="grow">
          <label className="field-label" htmlFor="phone-country">If no country code, assume</label>
          <select id="phone-country" value={defaultCode} onChange={(e) => setDefaultCode(e.target.value)}>
            {PHONE_COUNTRIES.map(([code, name]) => (
              <option key={code} value={code}>{name} (+{code})</option>
            ))}
          </select>
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setValue("0300 1234567")}>Try sample</button>
        {result?.valid && <CopyButton text={result.e164} label="Copy E.164 format" />}
        <button type="button" className="btn secondary" onClick={() => setValue("")}>Reset</button>
      </div>
      {result && (
        <div style={{ display: "grid", gap: 12 }}>
          <Verdict valid={result.valid} okText="This phone number is correctly formatted." badText="This phone number does not look valid." />
          <ResultGrid rows={[
            { value: result.country, label: "Country" },
            { value: result.type, label: "Number type" },
            { value: result.e164, label: "E.164 (international)" },
            { value: result.formatted, label: "Formatted" },
          ]} />
          <ChecksList checks={result.checks} />
          <p className="hint">Format and length check only — it cannot confirm the number is active or who owns it.</p>
        </div>
      )}
    </div>
  );
}

function IbanValidator() {
  const [value, setValue] = useState("");
  const result = useMemo(() => (value.trim() ? validateIban(value) : null), [value]);
  return (
    <div className="widget">
      <LocalNote>Your IBAN is checked only in your browser (mod-97 checksum). It is never saved or sent anywhere — safe to paste.</LocalNote>
      <TextField id="iban-input" label="IBAN" value={value} onChange={setValue}
        placeholder="PK36 SCBL 0000 0011 2345 6702" dir="ltr" autoComplete="off" />
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setValue("GB29 NWBK 6016 1331 9268 19")}>Try sample</button>
        {result?.valid && <CopyButton text={result.formatted} label="Copy formatted IBAN" />}
        <button type="button" className="btn secondary" onClick={() => setValue("")}>Reset</button>
      </div>
      {result && (
        <div style={{ display: "grid", gap: 12 }}>
          <Verdict valid={result.valid} okText="This IBAN is valid (checksum passes)." badText="This IBAN is not valid — check for typos." />
          <ResultGrid rows={[
            { value: result.country || "—", label: "Country" },
            { value: result.compact?.length || 0, label: "Characters" },
            { value: result.bankCode || "—", label: "Bank code part" },
          ]} />
          {result.formatted && <div className="output-box mono" dir="ltr">{result.formatted}</div>}
          <ChecksList checks={result.checks} />
          <p className="hint">A valid checksum means the IBAN was typed correctly; it does not prove the account exists or is open.</p>
        </div>
      )}
    </div>
  );
}

function CreditCardValidator() {
  const [value, setValue] = useState("");
  const result = useMemo(() => (value.trim() ? validateCard(value) : null), [value]);
  return (
    <div className="widget">
      <LocalNote>
        Only the Luhn checksum and brand pattern are checked, entirely in your browser.
        The number is never saved, sent or charged. Tip: use test numbers like 4242… instead of a real card.
      </LocalNote>
      <TextField id="card-input" label="Card number" value={value} onChange={setValue}
        placeholder="4242 4242 4242 4242" dir="ltr" autoComplete="off" />
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setValue("4242 4242 4242 4242")}>Try sample (Visa test)</button>
        <button type="button" className="btn secondary" onClick={() => setValue("3782 822463 10005")}>Try sample (Amex test)</button>
        <button type="button" className="btn secondary" onClick={() => setValue("")}>Reset</button>
      </div>
      {result && (
        <div style={{ display: "grid", gap: 12 }}>
          <Verdict valid={result.valid} okText="Checksum passes — the number is typed correctly." badText="Checksum fails — a digit is probably mistyped." />
          <ResultGrid rows={[
            { value: result.brand, label: "Card brand" },
            { value: result.length, label: "Digits" },
            { value: result.masked, label: "Masked number" },
          ]} />
          <ChecksList checks={result.checks} />
          <p className="hint">This cannot tell whether a card is real, active or has funds — only that the digits pass the standard checksum.</p>
        </div>
      )}
    </div>
  );
}

function PasswordBreachChecker() {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null); // { count }

  const check = async () => {
    setError(""); setResult(null);
    if (!password) { setError("Please type a password to check."); return; }
    if (!window.crypto?.subtle) {
      setError("Secure hashing is unavailable in this browser context (needs HTTPS). Your password was not sent anywhere.");
      return;
    }
    setBusy(true);
    try {
      // k-anonymity: hash locally, send ONLY the first 5 hex
      // characters of the SHA-1 hash. The password itself and
      // the full hash never leave this device.
      const digest = await window.crypto.subtle.digest("SHA-1", new TextEncoder().encode(password));
      const hash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
      const prefix = hash.slice(0, 5);
      const suffix = hash.slice(5);
      const res = await fetchWithTimeout(`https://api.pwnedpasswords.com/range/${prefix}`, {
        headers: { "Add-Padding": "true" },
      }, 15000);
      if (!res.ok) throw new Error(`service returned ${res.status}`);
      const count = parseHibpRange(await res.text(), suffix);
      setResult({ count });
    } catch (e) {
      setError(`Could not reach the free Have I Been Pwned service (${e.name === "AbortError" ? "timed out" : e.message}). Nothing about your password was sent — please try again.`);
    } finally { setBusy(false); }
  };

  return (
    <div className="widget">
      <div className="note-box">
        🔒 <strong>Your password never leaves this device.</strong> We hash it locally (SHA-1) and send
        only the first 5 characters of that hash to the free Have I Been Pwned database
        (k-anonymity) — thousands of passwords share that prefix, so yours cannot be identified.
        Nothing is saved.
      </div>
      <div className="row">
        <TextField id="breach-password" label="Password to check" value={password}
          onChange={(v) => { setPassword(v); setResult(null); }}
          placeholder="Type a password…" type={show ? "text" : "password"} dir="ltr" autoComplete="off" />
        <button type="button" className="btn secondary" style={{ alignSelf: "flex-end" }}
          onClick={() => setShow((s) => !s)}>{show ? "🙈 Hide" : "👁 Show"}</button>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={check} disabled={busy}>
          {busy ? "Checking…" : "🛡️ Check if leaked"}
        </button>
        <button type="button" className="btn secondary"
          onClick={() => { setPassword("password123"); setResult(null); }}>Try sample (a famous weak one)</button>
        <button type="button" className="btn secondary"
          onClick={() => { setPassword(""); setResult(null); setError(""); }}>Reset</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {result && (result.count > 0 ? (
        <div className="error-box" role="alert">
          ⚠️ This password appears <strong>{result.count.toLocaleString()} times</strong> in known data
          breaches. Do not use it anywhere — change it everywhere you have used it and turn on
          two-factor authentication.
        </div>
      ) : (
        <div className="success-box" role="status">
          ✅ Good news — this password was not found in the Have I Been Pwned breach database.
          Still use a unique password for every account.
        </div>
      ))}
    </div>
  );
}

/* ═══════════════ 15–17. makers (mind map / flowchart / kanban) ═══════════════
   Import security: files are size-limited, JSON-parsed in a
   try/catch and schema-checked field by field before anything
   is rendered, so a corrupt or hostile file cannot crash the
   tool. All labels render through React text escaping. */

/* IMPORT-VALIDATION-START */
const IMPORT_MAX_BYTES = 1024 * 1024; // 1 MB
const cleanLabel = (v, max = 120) => String(v ?? "").slice(0, max);
const cleanCoord = (v, fallback) => (Number.isFinite(+v) ? Math.max(-4000, Math.min(4000, +v)) : fallback);
function parseImportJson(text) {
  if (typeof text !== "string" || text.length > IMPORT_MAX_BYTES) {
    throw new Error("That file is too large (limit 1 MB).");
  }
  let data;
  try { data = JSON.parse(text); } catch { throw new Error("That file is not valid JSON — please import a file exported from this tool."); }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("That JSON does not look like an export from this tool.");
  }
  return data;
}
function validateMindMapImport(text) {
  const data = parseImportJson(text);
  if (!Array.isArray(data.nodes) || data.nodes.length === 0 || data.nodes.length > 300) {
    throw new Error("Mind map file must contain between 1 and 300 nodes.");
  }
  const ids = new Set();
  const nodes = data.nodes.map((n, i) => {
    if (!n || typeof n !== "object") throw new Error(`Node ${i + 1} is malformed.`);
    const id = cleanLabel(n.id, 40) || `n${i}`;
    if (ids.has(id)) throw new Error("Mind map file contains duplicate node ids.");
    ids.add(id);
    return {
      id, text: cleanLabel(n.text) || "Idea",
      x: cleanCoord(n.x, 600), y: cleanCoord(n.y, 380),
      parent: n.parent ? cleanLabel(n.parent, 40) : null,
      color: /^#[0-9a-f]{6}$/i.test(n.color || "") ? n.color : "#6366f1",
    };
  });
  for (const n of nodes) if (n.parent && !ids.has(n.parent)) n.parent = null;
  if (!nodes.some((n) => !n.parent)) nodes[0].parent = null;
  return nodes;
}
const FLOW_SHAPE_TYPES = ["process", "terminator", "decision", "data", "ellipse"];
function validateFlowchartImport(text) {
  const data = parseImportJson(text);
  if (!Array.isArray(data.shapes) || data.shapes.length === 0 || data.shapes.length > 200) {
    throw new Error("Flowchart file must contain between 1 and 200 shapes.");
  }
  if (data.edges !== undefined && !Array.isArray(data.edges)) throw new Error("Flowchart edges are malformed.");
  const ids = new Set();
  const shapes = data.shapes.map((s, i) => {
    if (!s || typeof s !== "object") throw new Error(`Shape ${i + 1} is malformed.`);
    const id = cleanLabel(s.id, 40) || `s${i}`;
    if (ids.has(id)) throw new Error("Flowchart file contains duplicate shape ids.");
    ids.add(id);
    return {
      id, text: cleanLabel(s.text) || "Step",
      type: FLOW_SHAPE_TYPES.includes(s.type) ? s.type : "process",
      x: cleanCoord(s.x, 600), y: cleanCoord(s.y, 200),
    };
  });
  const edges = (data.edges || []).slice(0, 400)
    .filter((e) => e && ids.has(cleanLabel(e.from, 40)) && ids.has(cleanLabel(e.to, 40)))
    .map((e, i) => ({
      id: cleanLabel(e.id, 40) || `e${i}`,
      from: cleanLabel(e.from, 40), to: cleanLabel(e.to, 40),
      label: cleanLabel(e.label, 40),
    }));
  return { shapes, edges };
}
function validateKanbanImport(text) {
  const data = parseImportJson(text);
  if (!Array.isArray(data.columns) || data.columns.length === 0 || data.columns.length > 12) {
    throw new Error("Kanban file must contain between 1 and 12 columns.");
  }
  return data.columns.map((col, ci) => {
    if (!col || typeof col !== "object") throw new Error(`Column ${ci + 1} is malformed.`);
    const cards = Array.isArray(col.cards) ? col.cards.slice(0, 500) : [];
    return {
      id: cleanLabel(col.id, 40) || `col${ci}`,
      title: cleanLabel(col.title, 60) || `Column ${ci + 1}`,
      cards: cards.map((card, i) => ({
        id: cleanLabel(card?.id, 40) || `card${ci}-${i}`,
        text: cleanLabel(card?.text, 300) || "Task",
      })),
    };
  });
}
/* IMPORT-VALIDATION-END */

async function readImportFile(file) {
  if (!file) throw new Error("Please choose a JSON file exported from this tool.");
  if (file.size > IMPORT_MAX_BYTES) throw new Error("That file is too large (limit 1 MB).");
  if (!/json|text/.test(file.type) && !/\.json$/i.test(file.name)) {
    throw new Error("Please choose a .json file exported from this tool.");
  }
  return file.text();
}
function exportSvgPng(svgEl, filename) {
  if (!svgEl) return;
  const clone = svgEl.cloneNode(true);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  const svgText = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([svgText], { type: "image/svg+xml;charset=utf-8" }));
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1600; canvas.height = Math.round(1600 * (img.height / img.width || 0.63));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob((blob) => { if (blob) downloadBlob(blob, filename); }, "image/png");
  };
  img.src = url;
}
function useSvgDrag(svgRef, onMove) {
  const dragRef = useRef(null);
  const toSvgPoint = (e) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1200,
      y: ((e.clientY - rect.top) / rect.height) * 760,
    };
  };
  return {
    startDrag: (e, id, nodeX, nodeY) => {
      const p = toSvgPoint(e);
      dragRef.current = { id, dx: nodeX - p.x, dy: nodeY - p.y };
    },
    onPointerMove: (e) => {
      if (!dragRef.current) return;
      const p = toSvgPoint(e);
      onMove(dragRef.current.id, clampNum(p.x + dragRef.current.dx, 40, 1160), clampNum(p.y + dragRef.current.dy, 30, 730));
    },
    endDrag: () => { dragRef.current = null; },
  };
}
const NODE_COLORS = ["#6366f1", "#0891b2", "#059669", "#d97706", "#dc2626", "#9333ea", "#db2777"];
let uidCounter = 0;
const uid = (prefix) => `${prefix}${Date.now().toString(36)}${(uidCounter++).toString(36)}`;

const MINDMAP_SAMPLE = [
  { id: "root", text: "Launch my business", x: 600, y: 380, parent: null, color: "#6366f1" },
  { id: "a", text: "Product", x: 330, y: 200, parent: "root", color: "#0891b2" },
  { id: "b", text: "Marketing", x: 870, y: 200, parent: "root", color: "#059669" },
  { id: "c", text: "Budget", x: 330, y: 560, parent: "root", color: "#d97706" },
  { id: "d", text: "Team", x: 870, y: 560, parent: "root", color: "#9333ea" },
  { id: "a1", text: "First version", x: 170, y: 110, parent: "a", color: "#0891b2" },
  { id: "b1", text: "Facebook page", x: 1030, y: 110, parent: "b", color: "#059669" },
  { id: "c1", text: "Monthly costs", x: 170, y: 650, parent: "c", color: "#d97706" },
];
function MindMapMaker() {
  const [nodes, setNodes] = useState(MINDMAP_SAMPLE);
  const [selectedId, setSelectedId] = useState("root");
  const [error, setError] = useState("");
  const svgRef = useRef(null);
  const selected = nodes.find((n) => n.id === selectedId) || nodes[0];
  const drag = useSvgDrag(svgRef, (id, x, y) =>
    setNodes((ns) => ns.map((n) => (n.id === id ? { ...n, x, y } : n))));

  const addChild = () => {
    if (!selected) return;
    const siblings = nodes.filter((n) => n.parent === selected.id).length;
    const angle = (siblings * 70 - 60) * (Math.PI / 180);
    const child = {
      id: uid("n"), text: "New idea", parent: selected.id, color: selected.color,
      x: clampNum(selected.x + Math.cos(angle) * 230, 90, 1110),
      y: clampNum(selected.y + Math.sin(angle) * 170, 50, 710),
    };
    setNodes((ns) => [...ns, child]);
    setSelectedId(child.id);
  };
  const deleteSelected = () => {
    if (!selected || !selected.parent) { setError("The central topic cannot be deleted — rename it instead."); return; }
    const remove = new Set([selected.id]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const n of nodes) if (n.parent && remove.has(n.parent) && !remove.has(n.id)) { remove.add(n.id); grew = true; }
    }
    setNodes((ns) => ns.filter((n) => !remove.has(n.id)));
    setSelectedId("root");
    setError("");
  };
  const onImport = async (file) => {
    setError("");
    try {
      const imported = validateMindMapImport(await readImportFile(file));
      setNodes(imported);
      setSelectedId(imported.find((n) => !n.parent)?.id || imported[0].id);
    } catch (e) { setError(e.message); }
  };
  const nodeW = (n) => clampNum(56 + n.text.length * 7.5, 110, 230);

  return (
    <div className="widget">
      <p className="hint" style={{ margin: 0 }}>Click a node to select it, drag to move it. Everything stays in your browser.</p>
      <svg ref={svgRef} viewBox="0 0 1200 760" role="img" aria-label="Mind map canvas"
        style={{ width: "100%", height: "auto", border: "1.5px solid var(--border)", borderRadius: 14, background: "#ffffff", touchAction: "none" }}
        onPointerMove={drag.onPointerMove} onPointerUp={drag.endDrag} onPointerLeave={drag.endDrag}>
        <rect x="0" y="0" width="1200" height="760" fill="#ffffff" />
        {nodes.filter((n) => n.parent).map((n) => {
          const parent = nodes.find((p) => p.id === n.parent);
          if (!parent) return null;
          return <path key={`link-${n.id}`} d={`M ${parent.x} ${parent.y} Q ${(parent.x + n.x) / 2} ${parent.y}, ${n.x} ${n.y}`}
            fill="none" stroke={n.color} strokeWidth="3" strokeLinecap="round" opacity="0.65" />;
        })}
        {nodes.map((n) => {
          const w = nodeW(n), lines = wrapLabel(n.text, 18, 3), h = 34 + lines.length * 17;
          const isRoot = !n.parent;
          return (
            <g key={n.id} transform={`translate(${n.x},${n.y})`} style={{ cursor: "grab" }}
              onPointerDown={(e) => { setSelectedId(n.id); drag.startDrag(e, n.id, n.x, n.y); }}>
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={isRoot ? 26 : 16}
                fill={isRoot ? n.color : "#ffffff"} stroke={n.color}
                strokeWidth={selectedId === n.id ? 4 : 2.5} />
              <text textAnchor="middle" fontFamily="system-ui, sans-serif"
                fontSize={isRoot ? 19 : 16} fontWeight={isRoot ? 800 : 650}
                fill={isRoot ? "#ffffff" : "#1f2430"}>
                {lines.map((line, i) => (
                  <tspan key={i} x="0" dy={i === 0 ? `${-(lines.length - 1) * 0.55}em` : "1.15em"}>{line}</tspan>
                ))}
              </text>
            </g>
          );
        })}
      </svg>
      {selected && (
        <div className="row">
          <TextField id="mindmap-text" label="Selected node text" value={selected.text}
            onChange={(v) => setNodes((ns) => ns.map((n) => (n.id === selected.id ? { ...n, text: v.slice(0, 120) } : n)))}
            placeholder="Type the idea…" />
          <div className="grow">
            <label className="field-label" htmlFor="mindmap-color">Branch colour</label>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {NODE_COLORS.map((c) => (
                <button key={c} type="button" aria-label={`Colour ${c}`}
                  onClick={() => setNodes((ns) => ns.map((n) => (n.id === selected.id ? { ...n, color: c } : n)))}
                  style={{ width: 34, height: 34, borderRadius: 10, background: c, border: selected.color === c ? "3px solid var(--text)" : "2px solid var(--border)", cursor: "pointer" }} />
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="btn-row">
        <button type="button" className="btn" onClick={addChild}>＋ Add child idea</button>
        <button type="button" className="btn secondary" onClick={deleteSelected}>🗑 Delete branch</button>
        <button type="button" className="btn secondary" onClick={() => exportSvgPng(svgRef.current, "mind-map.png")}>⬇ Export PNG</button>
        <button type="button" className="btn secondary"
          onClick={() => downloadText(JSON.stringify({ nodes }, null, 2), "mind-map.json", "application/json")}>Export JSON</button>
        <label className="btn secondary" style={{ cursor: "pointer" }}>
          Import JSON
          <input type="file" accept=".json,application/json" style={{ display: "none" }}
            onChange={(e) => { if (e.target.files?.[0]) onImport(e.target.files[0]); e.target.value = ""; }} />
        </label>
        <button type="button" className="btn secondary"
          onClick={() => { setNodes(MINDMAP_SAMPLE); setSelectedId("root"); setError(""); }}>Try sample / Reset</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
    </div>
  );
}

const FLOW_SAMPLE = {
  shapes: [
    { id: "s1", type: "terminator", text: "Start", x: 600, y: 80 },
    { id: "s2", type: "data", text: "Customer places order", x: 600, y: 215 },
    { id: "s3", type: "decision", text: "Payment received?", x: 600, y: 370 },
    { id: "s4", type: "process", text: "Pack and ship", x: 360, y: 540 },
    { id: "s5", type: "process", text: "Send payment reminder", x: 850, y: 540 },
    { id: "s6", type: "terminator", text: "End", x: 360, y: 675 },
  ],
  edges: [
    { id: "e1", from: "s1", to: "s2", label: "" },
    { id: "e2", from: "s2", to: "s3", label: "" },
    { id: "e3", from: "s3", to: "s4", label: "Yes" },
    { id: "e4", from: "s3", to: "s5", label: "No" },
    { id: "e5", from: "s4", to: "s6", label: "" },
  ],
};
const FLOW_SHAPE_LABELS = { process: "Process ▭", terminator: "Start/End ⬭", decision: "Decision ◆", data: "Input/Output ▱", ellipse: "Ellipse ○" };
function FlowchartMaker() {
  const [shapes, setShapes] = useState(FLOW_SAMPLE.shapes);
  const [edges, setEdges] = useState(FLOW_SAMPLE.edges);
  const [selectedId, setSelectedId] = useState("s1");
  const [connectFrom, setConnectFrom] = useState(null);
  const [error, setError] = useState("");
  const svgRef = useRef(null);
  const selected = shapes.find((s) => s.id === selectedId);
  const drag = useSvgDrag(svgRef, (id, x, y) =>
    setShapes((ss) => ss.map((s) => (s.id === id ? { ...s, x, y } : s))));

  const addShape = (type) => {
    const shape = { id: uid("s"), type, text: type === "decision" ? "Decision?" : "New step", x: 600, y: 380 };
    setShapes((ss) => [...ss, shape]);
    setSelectedId(shape.id);
  };
  const onShapeClick = (shape) => {
    if (connectFrom && connectFrom !== shape.id) {
      setEdges((es) => (es.some((e) => e.from === connectFrom && e.to === shape.id)
        ? es : [...es, { id: uid("e"), from: connectFrom, to: shape.id, label: "" }]));
      setConnectFrom(null);
    }
    setSelectedId(shape.id);
  };
  const deleteSelected = () => {
    if (!selected) return;
    setShapes((ss) => ss.filter((s) => s.id !== selected.id));
    setEdges((es) => es.filter((e) => e.from !== selected.id && e.to !== selected.id));
    setSelectedId(null);
  };
  const onImport = async (file) => {
    setError("");
    try {
      const imported = validateFlowchartImport(await readImportFile(file));
      setShapes(imported.shapes); setEdges(imported.edges);
      setSelectedId(imported.shapes[0]?.id || null);
    } catch (e) { setError(e.message); }
  };
  const shapeW = 220, shapeH = 84;
  const renderShape = (s) => {
    const fill = selectedId === s.id ? "#e0e7ff" : "#ffffff";
    const stroke = connectFrom === s.id ? "#d97706" : "#6366f1";
    const common = { fill, stroke, strokeWidth: selectedId === s.id ? 4 : 2.5 };
    if (s.type === "decision") {
      return <polygon points={`0,${-shapeH / 2 - 14} ${shapeW / 2 + 24},0 0,${shapeH / 2 + 14} ${-shapeW / 2 - 24},0`} {...common} />;
    }
    if (s.type === "ellipse") return <ellipse rx={shapeW / 2} ry={shapeH / 2} {...common} />;
    if (s.type === "data") {
      const skew = 26;
      return <polygon points={`${-shapeW / 2 + skew},${-shapeH / 2} ${shapeW / 2},${-shapeH / 2} ${shapeW / 2 - skew},${shapeH / 2} ${-shapeW / 2},${shapeH / 2}`} {...common} />;
    }
    return <rect x={-shapeW / 2} y={-shapeH / 2} width={shapeW} height={shapeH}
      rx={s.type === "terminator" ? shapeH / 2 : 12} {...common} />;
  };

  return (
    <div className="widget">
      <p className="hint" style={{ margin: 0 }}>
        Drag shapes to move them. To connect: select a shape, press “Connect from selected”, then click the target shape.
        {connectFrom && <strong> Now click the target shape…</strong>}
      </p>
      <svg ref={svgRef} viewBox="0 0 1200 760" role="img" aria-label="Flowchart canvas"
        style={{ width: "100%", height: "auto", border: "1.5px solid var(--border)", borderRadius: 14, background: "#ffffff", touchAction: "none" }}
        onPointerMove={drag.onPointerMove} onPointerUp={drag.endDrag} onPointerLeave={drag.endDrag}>
        <defs>
          <marker id="flow-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
          </marker>
        </defs>
        <rect x="0" y="0" width="1200" height="760" fill="#ffffff" />
        {edges.map((edge) => {
          const from = shapes.find((s) => s.id === edge.from);
          const to = shapes.find((s) => s.id === edge.to);
          if (!from || !to) return null;
          const dx = to.x - from.x, dy = to.y - from.y;
          const len = Math.hypot(dx, dy) || 1;
          const trim = 58;
          const x1 = from.x + (dx / len) * trim, y1 = from.y + (dy / len) * trim;
          const x2 = to.x - (dx / len) * (trim + 8), y2 = to.y - (dy / len) * (trim + 8);
          return (
            <g key={edge.id}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#475569" strokeWidth="2.5" markerEnd="url(#flow-arrow)" />
              {edge.label && (
                <text x={(x1 + x2) / 2 + 8} y={(y1 + y2) / 2} fontFamily="system-ui, sans-serif"
                  fontSize="15" fontWeight="700" fill="#334155">{edge.label}</text>
              )}
            </g>
          );
        })}
        {shapes.map((s) => {
          const lines = wrapLabel(s.text, s.type === "decision" ? 14 : 20, 3);
          return (
            <g key={s.id} transform={`translate(${s.x},${s.y})`} style={{ cursor: "grab" }}
              onPointerDown={(e) => { onShapeClick(s); drag.startDrag(e, s.id, s.x, s.y); }}>
              {renderShape(s)}
              <text textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="16" fontWeight="650" fill="#1f2430">
                {lines.map((line, i) => (
                  <tspan key={i} x="0" dy={i === 0 ? `${-(lines.length - 1) * 0.55}em` : "1.15em"}>{line}</tspan>
                ))}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }} role="group" aria-label="Add shape">
        {FLOW_SHAPE_TYPES.map((type) => (
          <button key={type} type="button" className="chip" onClick={() => addShape(type)}>＋ {FLOW_SHAPE_LABELS[type]}</button>
        ))}
      </div>
      {selected && (
        <div className="row">
          <TextField id="flow-text" label="Selected shape text" value={selected.text}
            onChange={(v) => setShapes((ss) => ss.map((s) => (s.id === selected.id ? { ...s, text: v.slice(0, 120) } : s)))}
            placeholder="Type the step…" />
          <div className="grow">
            <label className="field-label" htmlFor="flow-edge-label">Label for its outgoing arrow (e.g. Yes/No)</label>
            <input id="flow-edge-label" type="text" placeholder="Yes"
              value={edges.find((e) => e.from === selected.id)?.label || ""}
              onChange={(e) => setEdges((es) => {
                let done = false;
                return es.map((edge) => {
                  if (!done && edge.from === selected.id) { done = true; return { ...edge, label: e.target.value.slice(0, 40) }; }
                  return edge;
                });
              })} />
          </div>
        </div>
      )}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!selected}
          onClick={() => setConnectFrom(selected?.id || null)}>🔗 Connect from selected</button>
        <button type="button" className="btn secondary" disabled={!selected} onClick={deleteSelected}>🗑 Delete shape</button>
        <button type="button" className="btn secondary" onClick={() => exportSvgPng(svgRef.current, "flowchart.png")}>⬇ Export PNG</button>
        <button type="button" className="btn secondary"
          onClick={() => downloadText(JSON.stringify({ shapes, edges }, null, 2), "flowchart.json", "application/json")}>Export JSON</button>
        <label className="btn secondary" style={{ cursor: "pointer" }}>
          Import JSON
          <input type="file" accept=".json,application/json" style={{ display: "none" }}
            onChange={(e) => { if (e.target.files?.[0]) onImport(e.target.files[0]); e.target.value = ""; }} />
        </label>
        <button type="button" className="btn secondary"
          onClick={() => { setShapes(FLOW_SAMPLE.shapes); setEdges(FLOW_SAMPLE.edges); setSelectedId("s1"); setError(""); }}>Try sample / Reset</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
    </div>
  );
}

const KANBAN_SAMPLE = [
  { id: "todo", title: "📋 To Do", cards: [{ id: "k1", text: "Design homepage" }, { id: "k2", text: "Write product descriptions" }] },
  { id: "doing", title: "🔨 In Progress", cards: [{ id: "k3", text: "Build checkout page" }] },
  { id: "done", title: "✅ Done", cards: [{ id: "k4", text: "Buy domain name" }] },
];
function KanbanBoard() {
  const [columns, setColumns] = useState(KANBAN_SAMPLE);
  const [newCard, setNewCard] = useState({});
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const dragCard = useRef(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("hamzix-kanban-v7");
      if (saved) setColumns(validateKanbanImport(saved));
    } catch { /* corrupt saved data: keep sample */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) {
      try { window.localStorage.setItem("hamzix-kanban-v7", JSON.stringify({ columns })); } catch { /* storage full/blocked */ }
    }
  }, [columns, loaded]);

  const moveCard = (cardId, fromCol, toCol) => {
    if (fromCol === toCol) return;
    setColumns((cols) => {
      const card = cols.find((c) => c.id === fromCol)?.cards.find((k) => k.id === cardId);
      if (!card) return cols;
      return cols.map((c) => {
        if (c.id === fromCol) return { ...c, cards: c.cards.filter((k) => k.id !== cardId) };
        if (c.id === toCol) return { ...c, cards: [...c.cards, card] };
        return c;
      });
    });
  };
  const addCard = (colId) => {
    const text = (newCard[colId] || "").trim();
    if (!text) return;
    setColumns((cols) => cols.map((c) => (c.id === colId
      ? { ...c, cards: [...c.cards, { id: uid("k"), text: text.slice(0, 300) }] } : c)));
    setNewCard((n) => ({ ...n, [colId]: "" }));
  };
  const onImport = async (file) => {
    setError("");
    try { setColumns(validateKanbanImport(await readImportFile(file))); }
    catch (e) { setError(e.message); }
  };

  return (
    <div className="widget">
      <p className="hint" style={{ margin: 0 }}>Drag cards between columns (or use the ◀ ▶ buttons on touch screens). Your board auto-saves in this browser only.</p>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(columns.length, 4)}, minmax(210px, 1fr))`, gap: 14, overflowX: "auto", paddingBottom: 6 }}>
        {columns.map((col, colIndex) => (
          <section key={col.id} aria-label={col.title}
            style={{ background: "var(--surface-2)", border: "1.5px solid var(--border)", borderRadius: 14, padding: 12, minHeight: 220 }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (dragCard.current) moveCard(dragCard.current.cardId, dragCard.current.fromCol, col.id);
              dragCard.current = null;
            }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <strong>{col.title}</strong>
              <span className="badge">{col.cards.length}</span>
            </div>
            <div style={{ display: "grid", gap: 9, marginTop: 11 }}>
              {col.cards.map((card) => (
                <article key={card.id} draggable
                  onDragStart={() => { dragCard.current = { cardId: card.id, fromCol: col.id }; }}
                  style={{ background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: 11, padding: "10px 12px", cursor: "grab" }}>
                  <div style={{ wordBreak: "break-word" }}>{card.text}</div>
                  <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                    <button type="button" className="btn secondary small" aria-label="Move card left"
                      disabled={colIndex === 0}
                      onClick={() => moveCard(card.id, col.id, columns[colIndex - 1].id)}>◀</button>
                    <button type="button" className="btn secondary small" aria-label="Move card right"
                      disabled={colIndex === columns.length - 1}
                      onClick={() => moveCard(card.id, col.id, columns[colIndex + 1].id)}>▶</button>
                    <button type="button" className="btn secondary small" aria-label="Delete card"
                      onClick={() => setColumns((cols) => cols.map((c) => (c.id === col.id
                        ? { ...c, cards: c.cards.filter((k) => k.id !== card.id) } : c)))}>🗑</button>
                  </div>
                </article>
              ))}
            </div>
            <div style={{ display: "flex", gap: 7, marginTop: 11 }}>
              <input type="text" aria-label={`New card in ${col.title}`} placeholder="New card…"
                value={newCard[col.id] || ""}
                onChange={(e) => setNewCard((n) => ({ ...n, [col.id]: e.target.value }))}
                onKeyDown={(e) => { if (e.key === "Enter") addCard(col.id); }}
                style={{ flex: 1, minWidth: 0 }} />
              <button type="button" className="btn small" onClick={() => addCard(col.id)}>＋</button>
            </div>
          </section>
        ))}
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary" disabled={columns.length >= 6}
          onClick={() => setColumns((cols) => [...cols, { id: uid("col"), title: `Column ${cols.length + 1}`, cards: [] }])}>
          ＋ Add column
        </button>
        <button type="button" className="btn secondary"
          onClick={() => downloadText(JSON.stringify({ columns }, null, 2), "kanban-board.json", "application/json")}>Export JSON</button>
        <label className="btn secondary" style={{ cursor: "pointer" }}>
          Import JSON
          <input type="file" accept=".json,application/json" style={{ display: "none" }}
            onChange={(e) => { if (e.target.files?.[0]) onImport(e.target.files[0]); e.target.value = ""; }} />
        </label>
        <button type="button" className="btn secondary" onClick={() => setColumns(KANBAN_SAMPLE)}>Try sample</button>
        <button type="button" className="btn secondary"
          onClick={() => setColumns((cols) => cols.map((c) => ({ ...c, cards: [] })))}>Clear cards</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
    </div>
  );
}

/* ═══════════════ 18. meeting cost calculator ═══════════════ */

function MeetingCostCalculator() {
  const [people, setPeople] = useState("6");
  const [rate, setRate] = useState("1500");
  const [duration, setDuration] = useState("60");
  const [perWeek, setPerWeek] = useState("1");
  const [currency, setCurrency] = useState("PKR");
  const [elapsed, setElapsed] = useState(0);
  const [ticking, setTicking] = useState(false);
  const result = meetingCost({
    people: +people || 0, avgHourly: +rate || 0,
    durationMin: +duration || 0, meetingsPerWeek: +perWeek || 0,
  });
  const money = (v) => `${currency} ${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  useEffect(() => {
    if (!ticking) return undefined;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [ticking]);
  const liveCost = ((+people || 0) * (+rate || 0) / 3600) * elapsed;
  const summary = `Meeting cost: ${people} people × ${money(+rate || 0)}/hour × ${duration} min = ${money(result.total)} (${money(result.perMinute)}/minute). Yearly at ${perWeek}×/week: ${money(result.yearly)}.`;
  return (
    <div className="widget">
      <div className="row">
        <NumField id="meeting-people" label="People in the meeting" value={people} onChange={setPeople} />
        <NumField id="meeting-rate" label="Average hourly cost per person" value={rate} onChange={setRate} />
        <div className="grow">
          <label className="field-label" htmlFor="meeting-currency">Currency</label>
          <select id="meeting-currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {["PKR", "USD", "EUR", "GBP", "AED", "SAR", "INR"].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div className="row">
        <NumField id="meeting-duration" label="Duration (minutes)" value={duration} onChange={setDuration} />
        <NumField id="meeting-perweek" label="How many times per week?" value={perWeek} onChange={setPerWeek} />
      </div>
      <div className="output-box" style={{ textAlign: "center" }} aria-live="polite">
        <div style={{ fontSize: "2rem", fontWeight: 850 }}>{money(result.total)}</div>
        <div className="hint">total cost of this meeting · {money(result.perMinute)} every minute</div>
      </div>
      <ResultGrid rows={[
        { value: money(result.perPerson), label: "Cost per person" },
        { value: `${result.personHours} h`, label: "Person-hours used" },
        { value: money(result.monthly), label: "Per month" },
        { value: money(result.yearly), label: "Per year" },
      ]} />
      <div className="note-box" style={{ display: "grid", gap: 10 }}>
        <strong>⏱ Live meeting ticker</strong>
        <span>Start it when the meeting begins and watch the cost grow: <strong>{formatDuration(elapsed)}</strong> · <strong>{money(liveCost)}</strong> so far.</span>
        <div className="btn-row">
          <button type="button" className="btn small" onClick={() => setTicking((t) => !t)}>
            {ticking ? "⏸ Pause ticker" : "▶ Start ticker"}
          </button>
          <button type="button" className="btn secondary small" onClick={() => { setElapsed(0); setTicking(false); }}>Reset ticker</button>
        </div>
      </div>
      <div className="btn-row">
        <CopyButton text={summary} label="Copy summary" />
        <button type="button" className="btn secondary"
          onClick={() => { setPeople("10"); setRate("2500"); setDuration("90"); setPerWeek("2"); }}>Try sample</button>
        <button type="button" className="btn secondary"
          onClick={() => { setPeople(""); setRate(""); setDuration(""); setPerWeek("1"); }}>Reset</button>
      </div>
    </div>
  );
}

/* ═══════════════ 19. time tracker ═══════════════ */

function TimeTracker() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [now, setNow] = useState(Date.now());
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("hamzix-time-tracker-v7") || "[]");
      if (Array.isArray(saved)) {
        setTasks(saved.slice(0, 200)
          .filter((t) => t && typeof t.name === "string")
          .map((t) => ({
            id: cleanLabel(t.id, 40) || uid("task"), name: cleanLabel(t.name, 120),
            seconds: clampNum(t.seconds, 0, 1e8), runningSince: null,
          })));
      }
    } catch { /* corrupt saved data: start fresh */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) {
      try {
        window.localStorage.setItem("hamzix-time-tracker-v7",
          JSON.stringify(tasks.map(({ id, name, seconds }) => ({ id, name, seconds }))));
      } catch { /* storage blocked */ }
    }
  }, [tasks, loaded]);
  const anyRunning = tasks.some((t) => t.runningSince);
  useEffect(() => {
    if (!anyRunning) return undefined;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [anyRunning]);

  const elapsedOf = (task) => task.seconds + (task.runningSince ? (now - task.runningSince) / 1000 : 0);
  const toggle = (id) => setTasks((ts) => ts.map((t) => {
    if (t.id === id) {
      return t.runningSince
        ? { ...t, seconds: t.seconds + (Date.now() - t.runningSince) / 1000, runningSince: null }
        : { ...t, runningSince: Date.now() };
    }
    // Only one timer runs at a time: pause the others.
    return t.runningSince
      ? { ...t, seconds: t.seconds + (Date.now() - t.runningSince) / 1000, runningSince: null }
      : t;
  }));
  const addTask = (name) => {
    const clean = String(name || "").trim().slice(0, 120);
    if (!clean) { setError("Please type a task name first."); return; }
    setError("");
    setTasks((ts) => [...ts, { id: uid("task"), name: clean, seconds: 0, runningSince: null }]);
    setNewTask("");
  };
  const totalSeconds = tasks.reduce((s, t) => s + elapsedOf(t), 0);
  const exportCsv = () => {
    const rows = [["Task", "Time (h:mm:ss)", "Hours"],
      ...tasks.map((t) => [t.name, formatDuration(elapsedOf(t)), (elapsedOf(t) / 3600).toFixed(2)])];
    const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    downloadText(csv, "time-tracker.csv", "text/csv;charset=utf-8");
  };

  return (
    <div className="widget">
      <p className="hint" style={{ margin: 0 }}>Tasks and times auto-save in this browser only — nothing is uploaded.</p>
      <div className="row">
        <TextField id="tracker-new" label="New task" value={newTask} onChange={setNewTask}
          placeholder="e.g. Client website — homepage" />
        <button type="button" className="btn" style={{ alignSelf: "flex-end" }} onClick={() => addTask(newTask)}>＋ Add task</button>
        <button type="button" className="btn secondary" style={{ alignSelf: "flex-end" }}
          onClick={() => { addTask("Design work"); addTask("Client calls"); addTask("Coding"); }}>Try sample</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {tasks.length === 0
        ? <div className="note-box">No tasks yet — add your first task above and press ▶ to start timing.</div>
        : (
          <div style={{ display: "grid", gap: 10 }}>
            {tasks.map((task) => (
              <div key={task.id} style={{
                display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap",
                border: `1.5px solid ${task.runningSince ? "var(--accent)" : "var(--border)"}`,
                background: task.runningSince ? "var(--accent-soft)" : "var(--surface)",
                borderRadius: 13, padding: "11px 14px",
              }}>
                <strong style={{ flex: "1 1 160px", wordBreak: "break-word" }}>{task.name}</strong>
                <span dir="ltr" style={{ fontVariantNumeric: "tabular-nums", fontWeight: 800, fontSize: "1.15rem" }}>
                  {formatDuration(elapsedOf(task))}
                </span>
                <button type="button" className={task.runningSince ? "btn small" : "btn secondary small"}
                  onClick={() => toggle(task.id)}>{task.runningSince ? "⏸ Pause" : "▶ Start"}</button>
                <button type="button" className="btn secondary small"
                  onClick={() => setTasks((ts) => ts.map((t) => (t.id === task.id
                    ? { ...t, seconds: t.seconds + 900 } : t)))}>+15 min</button>
                <button type="button" className="btn secondary small" aria-label={`Delete ${task.name}`}
                  onClick={() => setTasks((ts) => ts.filter((t) => t.id !== task.id))}>🗑</button>
              </div>
            ))}
          </div>
        )}
      <ResultGrid rows={[
        { value: formatDuration(totalSeconds), label: "Total tracked" },
        { value: tasks.length, label: "Tasks" },
        { value: anyRunning ? "Running ▶" : "Paused", label: "Timer state" },
      ]} />
      <div className="btn-row">
        <button type="button" className="btn secondary" disabled={!tasks.length} onClick={exportCsv}>⬇ Export CSV</button>
        <button type="button" className="btn secondary"
          onClick={() => setTasks((ts) => ts.map((t) => ({ ...t, seconds: 0, runningSince: null })))}>Reset times</button>
        <button type="button" className="btn secondary" onClick={() => setTasks([])}>Clear all</button>
      </div>
    </div>
  );
}

/* ═══════════════ 20. carbon footprint calculator ═══════════════ */

function CarbonFootprintCalculator() {
  const [form, setForm] = useState({
    electricityKwhMonth: "300", gasKwhMonth: "100", carKmWeek: "150",
    motorbikeKmWeek: "50", busKmWeek: "0", shortFlightsYear: "1",
    longFlightsYear: "0", meatMealsWeek: "7", householdSize: "4",
  });
  const set = (key) => (v) => setForm((f) => ({ ...f, [key]: v }));
  const numeric = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, +v || 0]));
  const result = carbonFootprint(numeric);
  const partLabels = {
    electricity: "⚡ Electricity", gas: "🔥 Gas / heating", car: "🚗 Car",
    motorbike: "🏍️ Motorbike", bus: "🚌 Bus", flights: "✈️ Flights", food: "🍖 Meat meals",
  };
  const maxPart = Math.max(1, ...Object.values(result.parts));
  const summary = `My estimated carbon footprint: ${result.totalTonnes} tonnes CO2e/year (${result.perPersonTonnes} t per person). Offsetting it needs about ${result.treesNeeded} trees growing for a year.`;
  return (
    <div className="widget">
      <div className="row">
        <NumField id="carbon-electricity" label="Electricity (kWh / month)" value={form.electricityKwhMonth} onChange={set("electricityKwhMonth")} />
        <NumField id="carbon-gas" label="Gas heating/cooking (kWh / month)" value={form.gasKwhMonth} onChange={set("gasKwhMonth")} />
        <NumField id="carbon-household" label="People in household" value={form.householdSize} onChange={set("householdSize")} />
      </div>
      <div className="row">
        <NumField id="carbon-car" label="Car travel (km / week)" value={form.carKmWeek} onChange={set("carKmWeek")} />
        <NumField id="carbon-bike" label="Motorbike (km / week)" value={form.motorbikeKmWeek} onChange={set("motorbikeKmWeek")} />
        <NumField id="carbon-bus" label="Bus (km / week)" value={form.busKmWeek} onChange={set("busKmWeek")} />
      </div>
      <div className="row">
        <NumField id="carbon-short" label="Short flights / year (return)" value={form.shortFlightsYear} onChange={set("shortFlightsYear")} />
        <NumField id="carbon-long" label="Long flights / year (return)" value={form.longFlightsYear} onChange={set("longFlightsYear")} />
        <NumField id="carbon-meat" label="Meat meals / week" value={form.meatMealsWeek} onChange={set("meatMealsWeek")} />
      </div>
      <div className="output-box" style={{ textAlign: "center" }} aria-live="polite">
        <div style={{ fontSize: "2rem", fontWeight: 850 }}>{result.totalTonnes} tonnes CO₂e / year</div>
        <div className="hint">{result.perPersonTonnes} t per person · {result.monthlyKg.toLocaleString()} kg per month · 🌳 about {result.treesNeeded} trees to offset</div>
      </div>
      <div style={{ display: "grid", gap: 8 }} aria-label="Breakdown by source">
        {Object.entries(result.parts).filter(([, v]) => v > 0).map(([key, value]) => (
          <div key={key} style={{ display: "grid", gridTemplateColumns: "150px 1fr 110px", gap: 10, alignItems: "center" }}>
            <span>{partLabels[key]}</span>
            <span style={{ background: "var(--surface-3)", borderRadius: 999, height: 14, overflow: "hidden" }}>
              <span style={{ display: "block", height: "100%", width: `${Math.max(2, (value / maxPart) * 100)}%`, background: "linear-gradient(90deg,#059669,#34d399)", borderRadius: 999 }} />
            </span>
            <span style={{ textAlign: "end", fontVariantNumeric: "tabular-nums" }}>{value.toLocaleString()} kg</span>
          </div>
        ))}
      </div>
      <p className="hint">
        Estimates use published average factors (electricity 0.45 kg/kWh, petrol car 0.21 kg/km,
        short flight 250 kg, long flight 1,100 kg, meat meal 2.5 kg). Your real footprint varies
        with your grid, vehicle and lifestyle — use this to find your biggest source, then shrink it.
        A sustainable target is roughly 2 tonnes per person per year.
      </p>
      <div className="btn-row">
        <CopyButton text={summary} label="Copy summary" />
        <button type="button" className="btn secondary"
          onClick={() => setForm({ electricityKwhMonth: "600", gasKwhMonth: "250", carKmWeek: "350", motorbikeKmWeek: "0", busKmWeek: "20", shortFlightsYear: "4", longFlightsYear: "1", meatMealsWeek: "14", householdSize: "3" })}>
          Try sample (heavy footprint)
        </button>
        <button type="button" className="btn secondary"
          onClick={() => setForm(Object.fromEntries(Object.keys(form).map((k) => [k, k === "householdSize" ? "1" : "0"])))}>Reset</button>
      </div>
    </div>
  );
}

/* ═══════════════ 21. logo colour palette extractor ═══════════════ */

function LogoPaletteExtractor() {
  const [palette, setPalette] = useState([]);
  const [preview, setPreview] = useState("");
  const [count, setCount] = useState(6);
  const [ignoreWhite, setIgnoreWhite] = useState(true);
  const [error, setError] = useState("");
  const imageRef = useRef(null);

  const extract = (img, colorCount, ignore) => {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 220 / Math.max(img.naturalWidth, img.naturalHeight));
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    setPalette(quantizePixels(data, colorCount, ignore));
  };
  const onFile = async (file) => {
    setError("");
    const fileError = imageFileError(file);
    if (fileError) { setError(fileError); return; }
    try {
      const img = await loadImageFromFile(file);
      imageRef.current = img;
      setPreview(img.src);
      extract(img, count, ignoreWhite);
    } catch (e) { setError(e.message); }
  };
  const trySample = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 480; canvas.height = 320;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 480, 320);
    ctx.fillStyle = "#4f46e5"; ctx.beginPath(); ctx.arc(150, 160, 95, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.arc(215, 110, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a"; ctx.font = "800 54px system-ui, sans-serif";
    ctx.fillText("Hamzix", 265, 175);
    ctx.fillStyle = "#059669"; ctx.fillRect(268, 195, 150, 14);
    const img = new Image();
    img.onload = () => { imageRef.current = img; setPreview(img.src); extract(img, count, ignoreWhite); };
    img.src = canvas.toDataURL("image/png");
  };
  const paletteText = palette.map((c) => `${c.hex}  ${c.rgb}  (${c.percent}%)`).join("\n");
  const cssVars = `:root {\n${palette.map((c, i) => `  --brand-${i + 1}: ${c.hex};`).join("\n")}\n}`;

  return (
    <div className="widget">
      <div className="note-box">🔒 Your logo is analysed on your device only — it is never uploaded.</div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="palette-file">Logo / image (PNG with transparency works best)</label>
          <input id="palette-file" type="file" accept="image/*"
            onChange={(e) => { if (e.target.files?.[0]) onFile(e.target.files[0]); e.target.value = ""; }} />
        </div>
        <button type="button" className="btn secondary" style={{ alignSelf: "flex-end" }} onClick={trySample}>Try sample</button>
        <button type="button" className="btn secondary" style={{ alignSelf: "flex-end" }}
          onClick={() => { setPalette([]); setPreview(""); setError(""); imageRef.current = null; }}>Reset</button>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="palette-count">Colours to extract: {count}</label>
          <input id="palette-count" type="range" min="3" max="10" value={count}
            onChange={(e) => { setCount(+e.target.value); if (imageRef.current) extract(imageRef.current, +e.target.value, ignoreWhite); }} />
        </div>
        <div className="check-row" style={{ alignSelf: "flex-end" }}>
          <label>
            <input type="checkbox" checked={ignoreWhite}
              onChange={(e) => { setIgnoreWhite(e.target.checked); if (imageRef.current) extract(imageRef.current, count, e.target.checked); }} />
            Ignore white background
          </label>
        </div>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {preview && (
        <img src={preview} alt="Uploaded logo preview" className="preview-img"
          style={{ maxHeight: 220, objectFit: "contain", margin: "0 auto" }} />
      )}
      {palette.length > 0 && (
        <div aria-live="polite" style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 11 }}>
            {palette.map((c) => (
              <div key={c.hex} style={{ border: "1.5px solid var(--border)", borderRadius: 13, overflow: "hidden", background: "var(--surface)" }}>
                <div style={{ height: 64, background: c.hex }} aria-hidden="true" />
                <div style={{ padding: "9px 11px", display: "grid", gap: 3 }}>
                  <strong dir="ltr">{c.hex}</strong>
                  <span className="hint" dir="ltr">{c.rgb}</span>
                  <span className="hint">{c.percent}% of logo</span>
                  <CopyButton text={c.hex} label="Copy HEX" />
                </div>
              </div>
            ))}
          </div>
          <div className="btn-row">
            <CopyButton text={paletteText} label="Copy palette" />
            <CopyButton text={cssVars} label="Copy CSS variables" />
            <button type="button" className="btn secondary small"
              onClick={() => downloadText(paletteText, "logo-palette.txt")}>Download palette</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════ 22. Urdu voice typing ═══════════════ */

function UrduVoiceTyping() {
  const [text, setText] = useState("");
  const [interim, setInterim] = useState("");
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState("ur-PK");
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    setSupported("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
  }, []);

  const stop = () => {
    try { recognitionRef.current?.stop(); } catch { /* already stopped */ }
    recognitionRef.current = null;
    setListening(false);
    setInterim("");
  };
  useEffect(() => stop, []); // release the microphone on unmount

  const start = () => {
    setError("");
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setError("Voice typing is not supported in this browser. Please use Google Chrome (desktop or Android) — it has built-in Urdu speech recognition.");
      return;
    }
    const recognition = new Recognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += transcript;
        else interimText += transcript;
      }
      if (finalText) setText((t) => `${t}${t && !t.endsWith(" ") ? " " : ""}${finalText.trim()} `);
      setInterim(interimText);
    };
    recognition.onerror = (event) => {
      setListening(false);
      setInterim("");
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setError("Microphone permission was denied. Allow the microphone in the browser address bar, then try again — or just type in the box below.");
      } else if (event.error === "no-speech") {
        setError("No speech was heard. Move closer to the microphone and try again.");
      } else if (event.error === "network") {
        setError("Speech recognition needs an internet connection in Chrome. Check your connection and try again.");
      } else {
        setError(`Voice typing stopped (${event.error}). Please try again.`);
      }
    };
    recognition.onend = () => { setListening(false); setInterim(""); };
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setError("Voice typing could not start. Please try again in a moment.");
    }
  };

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <div className="widget">
      <div className="note-box">
        🎙️ Press the button and speak in Urdu — your words appear as Urdu text.
        The microphone starts only on your click and stops when you press Stop or leave this page.
        (Chrome sends audio to Google's speech service to recognise it; we save nothing.)
      </div>
      {!supported && (
        <div className="error-box" role="alert">
          This browser does not support voice typing. Please open this page in Google Chrome
          on desktop or Android for Urdu (ur-PK) speech recognition.
        </div>
      )}
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="voice-lang">Speaking language</label>
          <select id="voice-lang" value={lang} onChange={(e) => setLang(e.target.value)} disabled={listening}>
            <option value="ur-PK">اردو (Urdu — Pakistan)</option>
            <option value="en-US">English (US)</option>
            <option value="en-PK">English (Pakistan)</option>
            <option value="ar-SA">العربية (Arabic)</option>
            <option value="hi-IN">हिन्दी (Hindi)</option>
          </select>
        </div>
        {!listening
          ? <button type="button" className="btn" style={{ alignSelf: "flex-end" }} onClick={start} disabled={!supported}>🎙️ Start speaking</button>
          : <button type="button" className="btn" style={{ alignSelf: "flex-end" }} onClick={stop}>⏹ Stop</button>}
      </div>
      {listening && <div className="success-box" aria-live="polite">🔴 Listening… speak now{interim ? <> — <span dir="auto">{interim}</span></> : ""}</div>}
      {error && <div className="error-box" role="alert">{error}</div>}
      <div>
        <label className="field-label" htmlFor="voice-text">Your text ({words} words — you can edit it)</label>
        <textarea id="voice-text" rows={7} value={text} dir={lang.startsWith("ur") || lang.startsWith("ar") ? "rtl" : "ltr"}
          placeholder="یہاں آپ کی آواز اردو متن میں بدلے گی…"
          onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="btn-row">
        <CopyButton text={text} label="Copy text" />
        <button type="button" className="btn secondary" disabled={!text}
          onClick={() => downloadText(text, "urdu-voice-typing.txt")}>Download .txt</button>
        <button type="button" className="btn secondary"
          onClick={() => setText("السلام علیکم! یہ اردو وائس ٹائپنگ کا نمونہ ہے۔ آپ بولیں، متن خود بخود لکھا جائے گا۔")}>
          Try sample text
        </button>
        <button type="button" className="btn secondary" onClick={() => { stop(); setText(""); setError(""); }}>Reset</button>
      </div>
    </div>
  );
}

/* ═══════════════ 23. Urdu text to speech (improved) ═══════════════ */

const URDU_TTS_SAMPLE = "السلام علیکم! حمزکس ٹیک اسٹوڈیو میں خوش آمدید۔ یہ اردو آواز کا نمونہ ہے۔ آپ اپنا متن لکھیں اور سنیں۔";
function UrduTextToSpeech() {
  const [text, setText] = useState(URDU_TTS_SAMPLE);
  const [voices, setVoices] = useState([]);
  const [voiceUri, setVoiceUri] = useState("");
  const [rate, setRate] = useState(0.95);
  const [pitch, setPitch] = useState(1);
  const [state, setState] = useState("idle"); // idle | speaking | paused
  const [error, setError] = useState("");
  const [supported, setSupported] = useState(true);
  useEffect(() => { setSupported("speechSynthesis" in window); }, []);

  useEffect(() => {
    if (!supported) return undefined;
    const load = () => {
      const all = window.speechSynthesis.getVoices();
      const relevant = all.filter((v) => /^(ur|hi|ar|en)/i.test(v.lang));
      setVoices(relevant.length ? relevant : all);
      setVoiceUri((current) => current
        || relevant.find((v) => /^ur/i.test(v.lang))?.voiceURI
        || relevant[0]?.voiceURI || "");
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const hasUrduVoice = voices.some((v) => /^ur/i.test(v.lang));
  const speak = () => {
    setError("");
    if (!supported) { setError("Text to speech is not supported in this browser."); return; }
    const clean = text.trim();
    if (!clean) { setError("Please write or paste some Urdu text first."); return; }
    window.speechSynthesis.cancel();
    // Sentence-by-sentence queue avoids Chrome cutting off long text.
    const sentences = clean.match(/[^۔.!؟\n]+[۔.!؟]*/g)?.map((s) => s.trim()).filter(Boolean) || [clean];
    const voice = voices.find((v) => v.voiceURI === voiceUri);
    sentences.forEach((sentence, i) => {
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.lang = voice?.lang || "ur-PK";
      if (voice) utterance.voice = voice;
      utterance.rate = rate;
      utterance.pitch = pitch;
      if (i === sentences.length - 1) utterance.onend = () => setState("idle");
      utterance.onerror = () => setState("idle");
      window.speechSynthesis.speak(utterance);
    });
    setState("speaking");
  };
  const stopAll = () => { window.speechSynthesis?.cancel(); setState("idle"); };

  return (
    <div className="widget">
      {!supported && (
        <div className="error-box" role="alert">This browser does not support text to speech. Please try Chrome or Edge.</div>
      )}
      {supported && voices.length > 0 && !hasUrduVoice && (
        <div className="note-box">
          ⚠️ No Urdu voice is installed on this device, so Urdu text may sound wrong with another
          language's voice. On Android/Windows, install the Urdu voice in system text-to-speech
          settings, then reload this page. Hindi voices usually read Urdu script poorly — an
          installed Urdu (ur-PK) voice is best.
        </div>
      )}
      <div>
        <label className="field-label" htmlFor="urdu-tts-text">Urdu text to read aloud</label>
        <textarea id="urdu-tts-text" rows={6} value={text} dir="rtl"
          placeholder="یہاں اردو متن لکھیں…"
          onChange={(e) => setText(e.target.value)} />
        <p className="hint">{text.length} characters · long text is read sentence by sentence so nothing is cut off.</p>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="urdu-tts-voice">Voice {hasUrduVoice ? "(Urdu voice found ✅)" : ""}</label>
          <select id="urdu-tts-voice" value={voiceUri} onChange={(e) => setVoiceUri(e.target.value)}>
            {voices.length === 0 && <option value="">Loading voices…</option>}
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>{v.name} — {v.lang}{/^ur/i.test(v.lang) ? " ⭐ Urdu" : ""}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="urdu-tts-rate">Speed: {rate.toFixed(2)}×</label>
          <input id="urdu-tts-rate" type="range" min="0.5" max="1.8" step="0.05" value={rate}
            onChange={(e) => setRate(+e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="urdu-tts-pitch">Pitch: {pitch.toFixed(2)}</label>
          <input id="urdu-tts-pitch" type="range" min="0.5" max="1.8" step="0.05" value={pitch}
            onChange={(e) => setPitch(+e.target.value)} />
        </div>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={speak} disabled={!supported}>▶ Listen</button>
        {state === "speaking" && (
          <button type="button" className="btn secondary"
            onClick={() => { window.speechSynthesis.pause(); setState("paused"); }}>⏸ Pause</button>
        )}
        {state === "paused" && (
          <button type="button" className="btn secondary"
            onClick={() => { window.speechSynthesis.resume(); setState("speaking"); }}>⏵ Resume</button>
        )}
        <button type="button" className="btn secondary" onClick={stopAll}>⏹ Stop</button>
        <button type="button" className="btn secondary" onClick={() => setText(URDU_TTS_SAMPLE)}>Try sample</button>
        <CopyButton text={text} label="Copy text" />
        <button type="button" className="btn secondary" onClick={() => { stopAll(); setText(""); setError(""); }}>Reset</button>
      </div>
    </div>
  );
}

/* ───────────────────────── registry ───────────────────────── */

export const widgetsV7 = {
  "qr-scanner": QrScanner,
  "barcode-scanner": BarcodeScanner,
  "document-scanner": DocumentScanner,
  "website-responsive-tester": ResponsiveTester,
  "robots-txt-tester": RobotsTester,
  "sitemap-validator": SitemapValidator,
  "schema-validator": SchemaValidator,
  "accessibility-checker": AccessibilityChecker,
  "password-breach-checker": PasswordBreachChecker,
  "email-validator": EmailValidator,
  "phone-number-validator": PhoneValidator,
  "iban-validator": IbanValidator,
  "credit-card-validator": CreditCardValidator,
  "mind-map-maker": MindMapMaker,
  "flowchart-maker": FlowchartMaker,
  "kanban-board": KanbanBoard,
  "meeting-cost-calculator": MeetingCostCalculator,
  "time-tracker": TimeTracker,
  "carbon-footprint-calculator": CarbonFootprintCalculator,
  "favicon-checker": FaviconChecker,
  "logo-color-palette-extractor": LogoPaletteExtractor,
  "urdu-voice-typing": UrduVoiceTyping,
  "urdu-text-to-speech": UrduTextToSpeech,
};
