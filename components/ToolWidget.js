"use client";

// ─────────────────────────────────────────────────────────────
// ALL TOOL WIDGETS
// Each tool in lib/tools.js maps to a widget component here via
// its `widget` key (defaults to the slug). To add a tool, write
// a component below and register it in the WIDGETS map at the
// bottom of this file.
// EVERYTHING runs 100% in the browser — no API keys, no server,
// no cost. Smart tools use built-in local algorithms.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { getUi } from "@/lib/i18n";
import { ToolErrorBoundary } from "./tool-helpers";

/* ── Cycle 3 performance: widget groups are code-split ──────────
   Previously every tool page shipped ALL 223 widgets (~580 kB raw
   JS). Now each widgets-*.js file is its own chunk and a tool page
   loads only its own group (the 28 core widgets below stay in this
   file). next/dynamic keeps SSR on, so the widget HTML is still
   prerendered into the static page (streamed in and swapped over
   the skeleton by an inline script; a <noscript> style reveals
   it when JS is off). The skeleton shows only until that swap /
   while the group chunk downloads on client navigation. Heavy
   libraries (ffmpeg, pdf.js, qrcode…)
   were already dynamic-imported inside the widgets themselves. */
const GROUP_LOADERS = {
  a: () => import("./widgets-a").then((m) => m.widgetsA),
  b: () => import("./widgets-b").then((m) => m.widgetsB),
  media: () => import("./widgets-media").then((m) => m.widgetsMedia),
  video: () => import("./widgets-video").then((m) => m.widgetsVideo),
  imagePdf: () => import("./widgets-image-pdf").then((m) => m.widgetsImagePdf),
  extra: () => import("./widgets-extra").then((m) => m.widgetsExtra),
  trending: () => import("./widgets-trending").then((m) => m.widgetsTrending),
  gap: () => import("./widgets-gap").then((m) => m.widgetsGap),
  masterA: () => import("./widgets-master-a").then((m) => m.widgetsMasterA),
  masterB: () => import("./widgets-master-b").then((m) => m.widgetsMasterB),
  masterC: () => import("./widgets-master-c").then((m) => m.widgetsMasterC),
  masterD: () => import("./widgets-master-d").then((m) => m.widgetsMasterD),
  masterE: () => import("./widgets-master-e").then((m) => m.widgetsMasterE),
  masterF: () => import("./widgets-master-f").then((m) => m.widgetsMasterF),
  finalA: () => import("./widgets-final-a").then((m) => m.widgetsFinalA),
  finalB: () => import("./widgets-final-b").then((m) => m.widgetsFinalB),
  finalC: () => import("./widgets-final-c").then((m) => m.widgetsFinalC),
  v7: () => import("./widgets-v7").then((m) => m.widgetsV7),
  v8: () => import("./widgets-v8").then((m) => m.widgetsV8),
  ai: () => import("./widgets-ai").then((m) => m.widgetsAi),
};

// slug -> widget group file (keep in sync when adding tools)
const WIDGET_GROUP = {
  "reverse-text": "a", "remove-extra-spaces": "a", "find-and-replace": "a", "sort-lines-alphabetically": "a",
  "extract-emails": "a", "extract-urls": "a", "remove-punctuation": "a", "morse-code-converter": "a",
  "text-to-binary": "a", "binary-to-text": "a", "caesar-cipher": "a", "palindrome-checker": "a",
  "character-counter": "a", "gpa-calculator": "a", "grade-calculator": "a", "salary-calculator": "a",
  "sales-tax-calculator": "a", "profit-margin-calculator": "a", "roi-calculator": "a", "mortgage-calculator": "a",
  "simple-interest-calculator": "a", "date-difference-calculator": "a", "time-calculator": "a", "area-calculator": "a",
  "fraction-calculator": "a", "quadratic-equation-solver": "a", "prime-number-checker": "a", "roman-numeral-converter": "a",
  "number-to-words": "a", "binary-hex-converter": "a", "scientific-calculator": "a", "zakat-calculator": "a",
  "savings-goal-calculator": "a", "inflation-calculator": "a", "stock-average-calculator": "a", "crypto-profit-calculator": "a",
  "calorie-calculator": "a", "water-intake-calculator": "a", "ideal-weight-calculator": "a", "kg-to-lbs-converter": "a",
  "cm-to-inches-converter": "a", "celsius-to-fahrenheit-converter": "a", "km-to-miles-converter": "a", "data-storage-converter": "a",
  "time-unit-converter": "a",
  "html-encoder-decoder": "b", "css-minifier": "b", "javascript-minifier": "b", "regex-tester": "b",
  "jwt-decoder": "b", "hash-generator": "b", "timestamp-converter": "b", "json-to-csv-converter": "b",
  "csv-to-json-converter": "b", "markdown-to-html-converter": "b", "subnet-calculator": "b", "ascii-converter": "b",
  "cron-expression-generator": "b", "fake-data-generator": "b", "meta-tag-generator": "b", "keyword-density-checker": "b",
  "serp-snippet-preview": "b", "robots-txt-generator": "b", "readability-checker": "b", "image-to-base64": "b",
  "base64-to-image": "b", "image-cropper": "b", "rotate-flip-image": "b", "color-palette-generator": "b",
  "gradient-generator": "b", "box-shadow-generator": "b", "border-radius-generator": "b", "hashtag-generator": "b",
  "business-name-generator": "b", "username-generator": "b", "random-name-picker": "b", "dice-roller": "b",
  "coin-flipper": "b", "random-color-generator": "b", "barcode-generator": "b", "headline-generator": "b",
  "slogan-generator": "b",
  "mp4-to-mp3-converter": "media", "wav-to-mp3-converter": "media", "mp3-to-wav-converter": "media", "audio-trimmer": "media",
  "voice-recorder": "media", "mp4-to-gif-converter": "media", "image-to-pdf-converter": "media", "merge-pdf": "media",
  "split-pdf": "media",
  "webm-to-mp4-converter": "video", "mp4-to-webm-converter": "video", "video-converter": "video", "gif-to-mp4-converter": "video",
  "video-trimmer": "video", "mute-video": "video", "compress-video": "video",
  "png-to-jpg-converter": "imagePdf", "jpg-to-png-converter": "imagePdf", "webp-converter": "imagePdf", "svg-to-png-converter": "imagePdf",
  "add-watermark-to-image": "imagePdf", "meme-generator": "imagePdf", "favicon-generator": "imagePdf", "color-picker-from-image": "imagePdf",
  "pdf-to-text-converter": "imagePdf", "rotate-pdf": "imagePdf", "delete-pdf-pages": "imagePdf",
  "diff-checker": "extra", "text-encrypt-decrypt": "extra", "password-strength-checker": "extra", "font-style-generator": "extra",
  "xml-to-json-converter": "extra", "sql-formatter": "extra", "css-button-generator": "extra", "aspect-ratio-calculator": "extra",
  "px-to-rem-converter": "extra", "attendance-calculator": "extra", "cgpa-calculator": "extra", "marks-percentage-calculator": "extra",
  "electricity-bill-calculator": "extra", "sleep-calculator": "extra", "love-calculator": "extra", "invoice-generator": "extra",
  "whatsapp-link-generator": "extra", "utm-builder": "extra", "youtube-thumbnail-downloader": "extra", "currency-converter": "extra",
  "signature-generator": "extra", "certificate-generator": "extra",
  "ai-prompt-generator": "trending", "instagram-bio-generator": "trending", "cover-letter-generator": "trending", "resume-builder": "trending",
  "link-in-bio-generator": "trending", "marla-kanal-converter": "trending", "gold-price-calculator": "trending", "pakistan-income-tax-calculator": "trending",
  "passport-photo-maker": "trending", "period-calculator": "trending", "pregnancy-calculator": "trending", "typing-speed-test": "trending",
  "reaction-time-test": "trending", "sudoku-generator": "trending", "baby-name-generator": "trending", "image-upscaler": "trending",
  "blur-image-tool": "trending", "totp-generator": "trending", "qr-menu-generator": "trending", "business-card-generator": "trending",
  "image-to-text-ocr": "gap", "text-to-speech": "gap", "speech-to-text": "gap", "heic-to-jpg-converter": "gap",
  "exif-viewer-remover": "gap", "image-splitter": "gap", "sign-pdf": "gap", "add-page-numbers-to-pdf": "gap",
  "watermark-pdf": "gap", "unlock-pdf": "gap", "whois-lookup": "gap", "domain-age-checker": "gap",
  "dns-lookup": "gap", "my-ip-address": "gap", "sitemap-generator": "gap", "schema-markup-generator": "gap",
  "open-graph-preview": "gap", "word-unscrambler": "gap", "synonym-finder": "gap", "language-translator": "gap",
  "leave-application-generator": "gap", "sip-calculator": "gap", "gst-calculator": "gap", "gratuity-calculator": "gap",
  "fitrana-calculator": "gap", "macro-calculator": "gap", "protein-intake-calculator": "gap", "shoe-size-converter": "gap",
  "cooking-converter": "gap", "time-zone-converter": "gap", "html-minifier": "gap", "xml-formatter": "gap",
  "color-contrast-checker": "gap", "gitignore-generator": "gap", "readme-generator": "gap", "license-generator": "gap",
  "keyboard-tester": "gap", "webcam-test": "gap", "microphone-test": "gap", "dead-pixel-test": "gap",
  "spin-the-wheel": "gap", "wifi-qr-generator": "gap", "vcard-qr-generator": "gap", "dictionary": "gap",
  "json-schema-validator": "masterA", "json-to-typescript-generator": "masterA", "typescript-to-json-type-generator": "masterA", "graphql-query-formatter": "masterA",
  "graphql-syntax-validator": "masterA", "xml-to-yaml-converter": "masterA", "yaml-to-xml-converter": "masterA", "toml-to-json-converter": "masterA",
  "json-path-tester": "masterA", "json-structure-explorer": "masterA", "regex-library": "masterA", "url-parser": "masterA",
  "url-query-parameter-editor": "masterA", "http-status-code-reference": "masterA", "mime-type-lookup": "masterA", "unicode-inspector": "masterA",
  "string-escape-unescape": "masterA", "css-specificity-calculator": "masterA", "css-animation-generator": "masterA", "css-transform-generator": "masterA",
  "css-filter-generator": "masterA", "css-clip-path-generator": "masterA", "css-triangle-generator": "masterA", "css-loading-animation-generator": "masterA",
  "css-glassmorphism-generator": "masterA", "css-neumorphism-generator": "masterA", "html-table-generator": "masterA", "markdown-table-generator": "masterA",
  "image-palette-extractor": "masterA", "dominant-color-detector": "masterA", "image-pixelate-tool": "masterA", "image-border-generator": "masterA",
  "image-rounded-corners-tool": "masterA", "image-aspect-ratio-analyzer": "masterA", "image-contact-sheet-generator": "masterA", "svg-path-viewer": "masterA",
  "svg-code-editor": "masterA", "svg-to-data-uri-converter": "masterA", "css-pattern-generator": "masterA", "accessible-color-palette-generator": "masterA",
  "brand-color-palette-generator": "masterA", "pdf-page-counter": "masterA", "pdf-page-reordering": "masterA", "pdf-page-label-generator": "masterA",
  "pdf-bookmark-viewer": "masterA", "pdf-rotation-inspector": "masterA", "pdf-form-field-viewer": "masterA", "pdf-blank-page-detector": "masterA",
  "document-comparison-tool": "masterA",
  "audio-waveform-viewer": "masterB", "audio-volume-normalizer": "masterB", "audio-silence-detector": "masterB", "audio-channel-analyzer": "masterB",
  "audio-frequency-analyzer": "masterB", "audio-format-information-viewer": "masterB", "video-resolution-analyzer": "masterB", "video-frame-rate-analyzer": "masterB",
  "video-aspect-ratio-analyzer": "masterB", "video-screenshot-generator": "masterB", "video-frame-sequence-exporter": "masterB", "video-metadata-inspector": "masterB",
  "hmac-generator": "masterB", "uuid-validator": "masterB", "secure-random-string-generator": "masterB", "text-fingerprint-generator": "masterB",
  "file-checksum-calculator": "masterB", "pem-certificate-viewer": "masterB", "speaking-time-calculator": "masterB", "text-similarity-checker": "masterB",
  "text-repetition-analyzer": "masterB", "paragraph-statistics-analyzer": "masterB", "sentence-structure-analyzer": "masterB", "filename-sanitizer": "masterB",
  "list-difference-checker": "masterB", "list-intersection-tool": "masterB", "random-list-shuffler": "masterB", "text-frequency-analyzer": "masterB",
  "word-frequency-visualizer": "masterB", "csv-column-extractor": "masterB",
  "break-even-calculator": "masterC", "markup-calculator": "masterC", "commission-calculator": "masterC", "hourly-rate-calculator": "masterC",
  "freelance-project-pricing-calculator": "masterC", "revenue-growth-calculator": "masterC", "depreciation-calculator": "masterC", "inventory-turnover-calculator": "masterC",
  "cash-flow-calculator": "masterC", "unit-economics-calculator": "masterC", "customer-acquisition-cost-calculator": "masterC", "customer-lifetime-value-calculator": "masterC",
  "scientific-notation-converter": "masterC", "matrix-calculator": "masterC", "gcd-calculator": "masterC", "lcm-calculator": "masterC",
  "statistics-calculator": "masterC", "standard-deviation-calculator": "masterC", "probability-calculator": "masterC", "permutation-calculator": "masterC",
  "combination-calculator": "masterC", "triangle-calculator": "masterC", "geometry-calculator": "masterC", "ipv6-address-analyzer": "masterC",
  "mac-address-formatter": "masterC", "user-agent-parser": "masterC", "http-header-reference": "masterC", "twitter-card-preview-generator": "masterC",
  "canonical-url-generator": "masterC", "web-manifest-generator": "masterC",
  "image-enhancer": "finalA",
  "face-blur-tool": "finalA",
  "screenshot-beautifier": "finalA",
  "image-to-svg-converter": "finalA",
  "photo-editor": "finalA",
  "pdf-compressor": "finalA",
  "pdf-to-jpg-converter": "finalA",
  "jpg-to-pdf-converter": "finalA",
  "protect-pdf": "finalA",
  "pdf-annotator": "finalA",
  "word-to-pdf-converter": "finalA",
  "pdf-to-word-converter": "finalA",
  "ringtone-maker": "finalA",
  "audio-joiner": "finalA",
  "voice-changer": "finalA",
  "video-speed-changer": "finalA",
  "reverse-video": "finalA",
  "subtitle-generator": "finalB",
  "caption-generator": "finalB",
  "email-writer": "finalB",
  "story-generator": "finalB",
  "poem-generator": "finalB",
  "online-notepad": "finalB",
  "whiteboard-tool": "finalB",
  "ssl-certificate-checker": "finalB",
  "redirect-checker": "finalB",
  "broken-link-checker": "finalB",
  "heading-checker": "finalB",
  "alt-text-checker": "finalB",
  "meta-tag-analyzer": "finalB",
  "jwt-encoder": "finalB",
  "json-to-xml-converter": "finalB",
  "html-to-markdown-converter": "finalB",
  "flexbox-generator": "finalB",
  "css-grid-generator": "finalC",
  "markdown-editor": "finalC",
  "code-beautifier": "finalC",
  "bill-splitter": "finalC",
  "cnic-format-checker": "finalC",
  "mobile-network-finder": "finalC",
  "fuel-average-calculator": "finalC",
  "cps-test": "finalC",
  "habit-tracker": "finalC",
  "todo-list": "finalC",
  "advanced-zakat-calculator": "finalC",
  "islamic-inheritance-calculator": "finalC",
  "ramadan-eid-countdown": "finalC",
  "hajj-savings-planner": "finalC",
  "urdu-ocr": "finalC",
  "roman-urdu-converter": "finalC",
  "quote-calculator": "finalC",
  "qr-scanner": "v7", "barcode-scanner": "v7", "document-scanner": "v7",
  "website-responsive-tester": "v7", "robots-txt-tester": "v7", "sitemap-validator": "v7",
  "schema-validator": "v7", "accessibility-checker": "v7", "password-breach-checker": "v7",
  "email-validator": "v7", "phone-number-validator": "v7", "iban-validator": "v7",
  "credit-card-validator": "v7", "mind-map-maker": "v7", "flowchart-maker": "v7",
  "kanban-board": "v7", "meeting-cost-calculator": "v7", "time-tracker": "v7",
  "carbon-footprint-calculator": "v7", "favicon-checker": "v7",
  "logo-color-palette-extractor": "v7", "urdu-voice-typing": "v7", "urdu-text-to-speech": "v7",
  "solar-panel-calculator": "masterD",
  "ups-battery-backup-calculator": "masterD",
  "construction-cost-calculator": "masterD",
  "pta-mobile-tax-calculator": "masterD",
  "vehicle-token-tax-calculator": "masterD",
  "gas-bill-calculator": "masterD",
  "installment-calculator": "masterD",
  "mdcat-aggregate-calculator": "masterD",
  "ecat-aggregate-calculator": "masterD",
  "prayer-times": "masterD",
  "hijri-calendar-converter": "masterD",
  "qibla-direction": "masterD",
  "tasbeeh-counter": "masterD",
  "youtube-title-generator": "masterD",
  "thumbnail-text-generator": "masterD",
  "channel-name-generator": "masterD",
  "video-hook-generator": "masterD",
  "youtube-thumbnail-maker": "masterD",
  "social-media-post-maker": "masterD",
  "profile-picture-maker": "masterD",
  "youtube-earnings-calculator": "masterD",
  "engagement-rate-calculator": "masterD",
  "cpm-calculator": "masterD",
  "quotation-generator": "masterE",
  "receipt-generator": "masterE",
  "payslip-generator": "masterE",
  "budget-planner": "masterE",
  "expense-tracker": "masterE",
  "net-worth-calculator": "masterE",
  "credit-card-payoff-calculator": "masterE",
  "price-tag-generator": "masterE",
  "employee-id-card-generator": "masterE",
  "school-timetable-generator": "masterE",
  "experience-letter-generator": "masterE",
  "resignation-letter-generator": "masterE",
  "photo-collage-maker": "masterE",
  "logo-maker": "masterE",
  "banner-maker": "masterE",
  "flyer-maker": "masterE",
  "image-filters": "masterE",
  "color-shades-generator": "masterE",
  "print-size-calculator": "masterE",
  "paper-size-converter": "masterE",
  "emoji-picker": "masterE",
  "symbol-picker": "masterE",
  "ascii-art-generator": "masterE",
  "env-generator": "masterF",
  "dockerfile-generator": "masterF",
  "nginx-config-generator": "masterF",
  "htaccess-generator": "masterF",
  "spf-dkim-dmarc-checker": "masterF",
  "email-header-analyzer": "masterF",
  "phishing-link-checker": "masterF",
  "privacy-policy-generator": "masterF",
  "terms-generator": "masterF",
  "tailwind-color-reference": "masterF",
  "pomodoro-timer": "masterF",
  "multiplication-table-generator": "masterF",
  "trigonometry-calculator": "masterF",
  "flashcard-maker": "masterF",
  "breathing-exercise": "masterF",
  "meditation-timer": "masterF",
  "heart-rate-zone-calculator": "masterF",
  "blood-sugar-converter": "masterF",
  "vaccination-schedule": "masterF",
  "memory-game": "masterF",
  "minesweeper": "masterF",
  "word-search-generator": "masterF",
  "bingo-card-generator": "masterF",
  "tournament-bracket-generator": "masterF",
  "stopwatch": "masterF",
  "countdown-timer": "masterF",
  "world-clock": "masterF",
  "birthday-countdown": "masterF",
  "clothing-size-converter": "masterF",
  "ring-size-converter": "masterF",
  "bandwidth-calculator": "masterF",
  "ppi-calculator": "masterF",
  "mp3-to-flac-converter": "v8", "flac-to-mp3-converter": "v8", "mp3-to-ogg-converter": "v8", "ogg-to-mp3-converter": "v8", "mp3-to-m4a-converter": "v8", "m4a-to-mp3-converter": "v8", "wav-to-flac-converter": "v8", "flac-to-wav-converter": "v8", "mp3-to-aac-converter": "v8", "aac-to-mp3-converter": "v8", "mp3-to-opus-converter": "v8", "opus-to-mp3-converter": "v8", "mkv-to-mp4-converter": "v8", "mov-to-mp4-converter": "v8", "avi-to-mp4-converter": "v8", "mp4-to-mkv-converter": "v8", "mp4-to-mov-converter": "v8", "mp4-to-avi-converter": "v8", "bmp-to-png-converter": "v8", "bmp-to-jpg-converter": "v8", "png-to-bmp-converter": "v8", "jpg-to-bmp-converter": "v8", "tiff-to-jpg-converter": "v8", "tiff-to-png-converter": "v8", "png-to-ico-converter": "v8", "jpg-to-avif-converter": "v8", "png-to-avif-converter": "v8", "webp-to-jpg-converter": "v8", "webp-to-png-converter": "v8", "epub-to-pdf-converter": "v8", "epub-to-txt-converter": "v8", "txt-to-epub-converter": "v8", "html-to-epub-converter": "v8", "ttf-to-woff-converter": "v8", "ttf-to-woff2-converter": "v8", "otf-to-woff2-converter": "v8", "xlsx-to-csv-converter": "v8", "csv-to-xlsx-converter": "v8", "xlsx-to-json-converter": "v8", "docx-to-txt-converter": "v8", "docx-to-html-converter": "v8", "rtf-to-txt-converter": "v8", "md-to-pdf-converter": "v8", "html-to-pdf-converter": "v8", "pdf-to-epub-converter": "v8", "pdf-to-html-converter": "v8", "zip-maker": "v8", "zip-extract": "v8", "rar-extract": "v8", "7z-extract": "v8", "pdf-redact": "v8", "compress-png": "v8", "compress-jpg": "v8",
  // v10 AI tools + upgraded existing tools (registered last so AI wins)
  "ai-writer": "ai",
  "paraphraser": "ai",
  "summarizer": "ai",
  "translator-ai": "ai",
  "ad-copy-generator": "ai",
  "code-helper": "ai",
  "homework-solver": "ai",
  "ai-chat": "ai",
  "roman-urdu-ai": "ai",
  "image-describe": "ai",
  "ai-ocr": "ai",
  "resume-builder-ai": "ai",
  "blog-idea-generator": "ai",
  "document-qa": "ai",
  "document-summarizer": "ai",
  "ai-image-generator": "ai",
  "voice-to-text-ai": "ai",
  "text-to-speech-ai": "ai",
  "grammar-checker": "ai",
  "caption-generator": "ai",
  "email-writer": "ai",
  "story-generator": "ai",
  "business-name-generator": "ai",
  "slogan-generator": "ai",
  "cover-letter-generator": "ai",
};

function WidgetLoading() {
  // The prerendered widget HTML sits in a hidden streamed div that
  // an inline script swaps in; with JS fully disabled that script
  // never runs, so a <noscript> style hides the skeleton and
  // reveals the widget markup instead (visible, just not
  // interactive — same as any no-JS visit before code-splitting).
  return (
    <>
      <div className="skeleton widget-skeleton" role="status" aria-label="Loading tool" />
      <noscript>
        <style>{`.widget-skeleton{display:none}div[hidden][id^="S:"]{display:block!important}`}</style>
      </noscript>
    </>
  );
}

const lazyWidgets = {};
for (const [slug, group] of Object.entries(WIDGET_GROUP)) {
  lazyWidgets[slug] = dynamic(
    () => GROUP_LOADERS[group]().then((map) => map[slug]),
    { loading: WidgetLoading }
  );
}

/* ───────────────────────── shared helpers ───────────────────────── */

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
      document.execCommand("copy");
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

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};
const fmt = (n, digits = 2) =>
  Number.isFinite(n)
    ? n.toLocaleString("en-US", { maximumFractionDigits: digits })
    : "—";
const money = (n) =>
  Number.isFinite(n)
    ? n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "—";
const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes)) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ───────────────────────── smart tools (100% client-side) ─────────────────────────
   These replaced the old paid-API "AI tools". Everything below runs
   locally in the browser with built-in algorithms — no API key,
   no server, no cost. */

const STOPWORDS = new Set(
  ("the a an and or but if then else of at by for with about into through after over between out against during without before under around among is are was were be been being have has had do does did will would shall should can could may might must i you he she it we they this that these those as to in on from not no so than too very just also more most other some such only own same don should now").split(" ")
);

function splitSentences(text) {
  return (text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || [])
    .map((s) => s.trim())
    .filter((s) => s.length > 2);
}

function summarizeText(text, length) {
  const sentences = splitSentences(text);
  if (sentences.length < 3) return null;
  const freq = {};
  text.toLowerCase().replace(/[^a-z0-9\s'-]/g, " ").split(/\s+/).forEach((w) => {
    if (w.length > 2 && !STOPWORDS.has(w)) freq[w] = (freq[w] || 0) + 1;
  });
  const scored = sentences.map((sentence, i) => {
    const words = sentence.toLowerCase().replace(/[^a-z0-9\s'-]/g, " ").split(/\s+/).filter(Boolean);
    let score = words.reduce((sum, w) => sum + (freq[w] || 0), 0) / Math.max(words.length, 1);
    if (i === 0) score *= 1.25; // lead sentence usually states the topic
    if (words.length < 5) score *= 0.6;
    return { sentence, i, score };
  });
  const ratio = length === "short" ? 0.2 : length === "detailed" ? 0.5 : 0.35;
  const keep = Math.max(2, Math.min(sentences.length, Math.round(sentences.length * ratio)));
  const chosen = [...scored].sort((a, b) => b.score - a.score).slice(0, keep).sort((a, b) => a.i - b.i);
  return chosen.map((c) => c.sentence);
}

function TextSummarizer() {
  const [input, setInput] = useState("");
  const [length, setLength] = useState("medium");
  const [output, setOutput] = useState("");
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const run = () => {
    setError(""); setOutput(""); setStats(null);
    if (input.trim().split(/\s+/).length < 40) {
      setError("Please paste a longer text (at least about 40 words / 3+ sentences) to summarize.");
      return;
    }
    const picked = summarizeText(input, length);
    if (!picked) { setError("Could not find enough sentences. Try a longer paragraph."); return; }
    const summary = length === "detailed" ? picked.map((s) => `• ${s}`).join("\n") : picked.join(" ");
    const origWords = input.trim().split(/\s+/).length;
    const sumWords = summary.replace(/•/g, "").trim().split(/\s+/).length;
    setOutput(summary);
    setStats({ origWords, sumWords, pct: Math.round((1 - sumWords / origWords) * 100), sentences: picked.length });
  };
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="sum-input">Text to summarize</label>
        <textarea id="sum-input" value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Paste the article, essay or notes you want summarized…" />
        <div className="char-count">{input.length.toLocaleString()} characters</div>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="sum-length">Summary length</label>
          <select id="sum-length" value={length} onChange={(e) => setLength(e.target.value)}>
            <option value="short">Short (key points only)</option>
            <option value="medium">Medium (one paragraph)</option>
            <option value="detailed">Detailed (bullet points)</option>
          </select>
        </div>
        <button type="button" className="btn" onClick={run}>📝 Summarize</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setStats(null); setError(""); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {output && (
        <div>
          <label className="field-label">Summary</label>
          <div className="output-box">{output}</div>
          {stats && (
            <div className="result-grid" style={{ marginTop: 12 }}>
              <Stat value={fmt(stats.origWords, 0)} label="Original words" />
              <Stat value={fmt(stats.sumWords, 0)} label="Summary words" />
              <Stat value={`${stats.pct}%`} label="Shorter by" />
              <Stat value={stats.sentences} label="Key sentences" />
            </div>
          )}
          <div className="btn-row" style={{ marginTop: 10 }}><CopyButton text={output} label="Copy summary" /></div>
        </div>
      )}
      <p className="hint">Free and private: the summary is calculated in your browser. It keeps the author's key sentences — always skim the original for critical decisions.</p>
    </div>
  );
}

// Synonym dictionary: word -> [standard, formal, simple] (null = keep in that mode)
const SYNONYMS = {
  important: ["significant", "crucial", "big"], big: ["large", "substantial", "huge"], small: ["little", "modest", "tiny"],
  good: ["great", "excellent", "nice"], bad: ["poor", "negative", "awful"], happy: ["glad", "pleased", "joyful"],
  sad: ["unhappy", "sorrowful", "down"], fast: ["quick", "rapid", "speedy"], slow: ["gradual", "unhurried", "sluggish"],
  easy: ["simple", "straightforward", "effortless"], hard: ["difficult", "challenging", "tough"], difficult: ["hard", "challenging", "tough"],
  help: ["assist", "support", "aid"], use: ["utilize", "employ", "apply"], get: ["obtain", "receive", "gain"],
  make: ["create", "produce", "build"], show: ["demonstrate", "illustrate", "display"], think: ["believe", "consider", "feel"],
  say: ["state", "mention", "tell"], tell: ["inform", "notify", "let know"], ask: ["request", "inquire", "question"],
  buy: ["purchase", "acquire", "get"], start: ["begin", "commence", "kick off"], end: ["finish", "conclude", "wrap up"],
  begin: ["start", "commence", "open"], many: ["numerous", "countless", "lots of"], much: ["a great deal of", "considerable", "a lot of"],
  often: ["frequently", "regularly", "a lot"], always: ["constantly", "invariably", "all the time"], never: ["not ever", "at no time", "not once"],
  very: ["extremely", "highly", "really"], really: ["truly", "genuinely", "very"], also: ["additionally", "furthermore", "too"],
  but: ["however", "nevertheless", "yet"], so: ["therefore", "consequently", "thus"], because: ["since", "as", "due to the fact that"],
  people: ["individuals", "persons", "folks"], person: ["individual", "human being", "someone"], child: ["kid", "youngster", "young one"],
  children: ["kids", "youngsters", "young ones"], job: ["work", "occupation", "role"], work: ["labor", "employment", "effort"],
  idea: ["concept", "notion", "thought"], way: ["method", "approach", "manner"], thing: ["item", "object", "matter"],
  part: ["section", "portion", "piece"], place: ["location", "spot", "site"], time: ["period", "moment", "era"],
  year: ["twelve months", "annual period", "year"], day: ["24 hours", "date", "day"], world: ["globe", "earth", "planet"],
  life: ["existence", "lifetime", "living"], problem: ["issue", "challenge", "trouble"], question: ["query", "inquiry", "doubt"],
  answer: ["response", "reply", "solution"], change: ["alter", "modify", "shift"], improve: ["enhance", "upgrade", "better"],
  increase: ["raise", "boost", "grow"], decrease: ["reduce", "lower", "drop"], reduce: ["decrease", "minimize", "cut"],
  need: ["require", "necessitate", "want"], want: ["desire", "wish for", "hope for"], like: ["enjoy", "appreciate", "love"],
  love: ["adore", "cherish", "really like"], know: ["understand", "recognize", "be aware of"], learn: ["study", "master", "pick up"],
  teach: ["instruct", "educate", "train"], study: ["research", "examine", "learn about"], read: ["peruse", "go through", "look at"],
  write: ["compose", "draft", "pen"], speak: ["talk", "communicate", "chat"], talk: ["discuss", "converse", "chat"],
  see: ["notice", "observe", "spot"], look: ["glance", "examine", "peek"], find: ["discover", "locate", "come across"],
  give: ["provide", "offer", "hand over"], take: ["grab", "seize", "pick up"], keep: ["retain", "maintain", "hold onto"],
  let: ["allow", "permit", "enable"], allow: ["permit", "enable", "let"], try: ["attempt", "endeavor", "give it a go"],
  choose: ["select", "pick", "opt for"], decide: ["determine", "resolve", "settle on"], believe: ["trust", "be confident", "feel sure"],
  hope: ["wish", "expect", "look forward to"], feel: ["sense", "experience", "notice"], become: ["turn into", "grow into", "develop into"],
  happen: ["occur", "take place", "come about"], include: ["contain", "comprise", "cover"], provide: ["supply", "offer", "give"],
  develop: ["build", "create", "grow"], create: ["make", "produce", "design"], build: ["construct", "assemble", "put together"],
  grow: ["expand", "increase", "develop"], lead: ["guide", "direct", "head"], follow: ["pursue", "trail", "go after"],
  strong: ["powerful", "sturdy", "tough"], weak: ["feeble", "fragile", "frail"], new: ["fresh", "novel", "brand-new"],
  old: ["ancient", "aged", "elderly"], young: ["youthful", "junior", "little"], beautiful: ["lovely", "stunning", "pretty"],
  pretty: ["lovely", "attractive", "cute"], smart: ["clever", "intelligent", "bright"], rich: ["wealthy", "affluent", "well-off"],
  poor: ["needy", "impoverished", "broke"], free: ["complimentary", "no-cost", "gratis"], cheap: ["inexpensive", "affordable", "low-cost"],
  expensive: ["costly", "pricey", "high-priced"], quick: ["fast", "rapid", "swift"], careful: ["cautious", "attentive", "watchful"],
  careful: ["cautious", "attentive", "watchful"], safe: ["secure", "protected", "risk-free"], dangerous: ["risky", "hazardous", "unsafe"],
  clear: ["obvious", "evident", "plain"], sure: ["certain", "confident", "positive"], ready: ["prepared", "set", "all set"],
  possible: ["feasible", "achievable", "doable"], different: ["distinct", "varied", "unlike"], same: ["identical", "equal", "matching"],
  main: ["primary", "principal", "chief"], special: ["unique", "particular", "one-of-a-kind"], common: ["usual", "typical", "ordinary"],
  normal: ["regular", "standard", "typical"], whole: ["entire", "complete", "full"], complete: ["entire", "thorough", "full"],
  final: ["last", "ultimate", "concluding"], first: ["initial", "primary", "opening"], last: ["final", "closing", "ultimate"],
  next: ["following", "subsequent", "upcoming"], later: ["afterwards", "subsequently", "in a while"], soon: ["shortly", "before long", "in a bit"],
  today: ["this day", "currently", "nowadays"], now: ["currently", "at present", "right now"], here: ["in this place", "at this point", "over here"],
  about: ["regarding", "concerning", "around"], however: ["nevertheless", "nonetheless", "but"], therefore: ["thus", "consequently", "so"],
  moreover: ["furthermore", "additionally", "besides"], finally: ["ultimately", "in conclusion", "at last"], overall: ["in general", "on the whole", "all in all"],
};

function paraphraseText(text, mode) {
  const idx = mode === "formal" ? 1 : mode === "simple" ? 2 : 0;
  let changed = 0;
  const out = text.replace(/[A-Za-z']+/g, (word) => {
    const entry = SYNONYMS[word.toLowerCase()];
    if (!entry || !entry[idx]) return word;
    changed++;
    const repl = entry[idx];
    if (word === word.toUpperCase() && word.length > 1) return repl.toUpperCase();
    if (word[0] === word[0].toUpperCase()) return repl[0].toUpperCase() + repl.slice(1);
    return repl;
  });
  return { out, changed };
}

function ParaphrasingTool() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("standard");
  const [output, setOutput] = useState("");
  const [changed, setChanged] = useState(null);
  const [error, setError] = useState("");
  const run = () => {
    setError(""); setOutput(""); setChanged(null);
    if (input.trim().split(/\s+/).length < 3) { setError("Please enter at least a short sentence to paraphrase."); return; }
    const { out, changed: n } = paraphraseText(input, mode);
    setOutput(out); setChanged(n);
    if (n === 0) setError("No replaceable words were found — try a longer sentence or a different mode.");
  };
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="para-input">Text to paraphrase</label>
        <textarea id="para-input" value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Paste the sentence or paragraph you want rewritten…" />
        <div className="char-count">{input.length.toLocaleString()} characters</div>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="para-mode">Mode</label>
          <select id="para-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="standard">Standard</option>
            <option value="formal">Formal</option>
            <option value="simple">Simple English</option>
          </select>
        </div>
        <button type="button" className="btn" onClick={run}>🔁 Paraphrase</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setChanged(null); setError(""); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {output && (
        <div>
          <label className="field-label">Paraphrased text{changed !== null ? ` (${changed} word${changed === 1 ? "" : "s"} changed)` : ""}</label>
          <div className="output-box">{output}</div>
          <div className="btn-row" style={{ marginTop: 10 }}><CopyButton text={output} label="Copy result" /></div>
        </div>
      )}
      <p className="hint">Basic synonym-based rewriter that runs free in your browser — read the result and smooth any awkward phrases in your own voice.</p>
    </div>
  );
}

const COMMON_MISTAKES = [
  [/\bcould of\b/gi, "could have"], [/\bshould of\b/gi, "should have"], [/\bwould of\b/gi, "would have"],
  [/\byour welcome\b/gi, "you're welcome"], [/\balot\b/gi, "a lot"], [/\bdefinately\b/gi, "definitely"],
  [/\bseperate\b/gi, "separate"], [/\boccured\b/gi, "occurred"], [/\brecieve\b/gi, "receive"],
  [/\bteh\b/gi, "the"], [/\bthier\b/gi, "their"], [/\badress\b/gi, "address"], [/\bgoverment\b/gi, "government"],
  [/\benviroment\b/gi, "environment"], [/\bneccessary\b/gi, "necessary"], [/\baccomodate\b/gi, "accommodate"],
  [/\buntill\b/gi, "until"], [/\bwithing\b/gi, "within"], [/\bwich\b/gi, "which"], [/\bbecuase\b/gi, "because"],
  [/\btheir is\b/gi, "there is"], [/\btheir are\b/gi, "there are"], [/\bits a\b/gi, "it's a"],
  [/\bmore better\b/gi, "better"], [/\bmore easier\b/gi, "easier"], [/\bmost fastest\b/gi, "fastest"],
];

function checkGrammar(text) {
  const issues = [];
  let fixed = text;
  const apply = (regex, replacement, label) => {
    const matches = fixed.match(regex);
    if (matches) {
      issues.push(`${label} (${matches.length}×)`);
      fixed = fixed.replace(regex, replacement);
    }
  };
  apply(/[ \t]{2,}/g, " ", "Removed double spaces");
  apply(/\s+([,.!?;:])/g, "$1", "Removed space before punctuation");
  apply(/([,.!?;:])([A-Za-z])/g, "$1 $2", "Added missing space after punctuation");
  apply(/\b(\w+)(\s+\1\b)+/gi, "$1", "Removed repeated words");
  COMMON_MISTAKES.forEach(([re, rep]) => apply(re, rep, `Fixed common mistake → “${rep}”`));
  apply(/\bi\b/g, "I", "Capitalized the pronoun “I”");
  apply(/\ba ([aeiouAEIOU])/g, "an $1", "Changed “a” to “an” before a vowel");
  apply(/([.!?]\s+)([a-z])/g, (m, p1, p2) => p1 + p2.toUpperCase(), "Capitalized sentence starts");
  fixed = fixed.replace(/^\s*([a-z])/, (m, c) => {
    issues.push("Capitalized the first letter");
    return c.toUpperCase();
  });
  apply(/([!?])[!?]+/g, "$1", "Removed repeated punctuation");
  const opens = (fixed.match(/\(/g) || []).length, closes = (fixed.match(/\)/g) || []).length;
  if (opens !== closes) issues.push(`⚠ Unbalanced brackets: ${opens} opening vs ${closes} closing — please check manually`);
  const quotes = (fixed.match(/"/g) || []).length;
  if (quotes % 2 === 1) issues.push("⚠ Odd number of quotation marks — one may be missing");
  if (fixed.trim() && !/[.!?]["')\]]*\s*$/.test(fixed.trim())) {
    fixed = fixed.trimEnd() + ".";
    issues.push("Added a full stop at the end");
  }
  return { fixed, issues };
}

function GrammarChecker() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [issues, setIssues] = useState(null);
  const [error, setError] = useState("");
  const run = () => {
    setError(""); setOutput(""); setIssues(null);
    if (input.trim().split(/\s+/).length < 3) { setError("Please enter at least a short sentence to check."); return; }
    const { fixed, issues: found } = checkGrammar(input);
    setOutput(fixed); setIssues(found);
  };
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="gram-input">Text to check</label>
        <textarea id="gram-input" value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Paste your email, essay or paragraph to check capitalization, spacing, repeated words and punctuation…" />
        <div className="char-count">{input.length.toLocaleString()} characters</div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={run}>✅ Check Grammar</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setIssues(null); setError(""); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {issues !== null && (
        <div className={issues.length ? "note-box" : "success-box"} role="status">
          {issues.length === 0
            ? "🎉 No common mistakes found. Still give it a human read-through for deeper grammar."
            : (<><strong>{issues.length} issue{issues.length === 1 ? "" : "s"} found &amp; fixed:</strong>
                <ul style={{ margin: "8px 0 0", paddingLeft: 20 }}>{issues.map((i, k) => <li key={k}>{i}</li>)}</ul></>)}
        </div>
      )}
      {output && (
        <div>
          <label className="field-label">Corrected text</label>
          <div className="output-box">{output}</div>
          <div className="btn-row" style={{ marginTop: 10 }}><CopyButton text={output} label="Copy corrected text" /></div>
        </div>
      )}
      <p className="hint">Rule-based checker running free in your browser — great for common mistakes; complex grammar still deserves a human proofread.</p>
    </div>
  );
}

function buildEssay(topic, type, length) {
  const t = topic.trim().replace(/[?.!]+$/, "");
  const T = t.charAt(0).toUpperCase() + t.slice(1);
  const lower = t.charAt(0).toLowerCase() + t.slice(1);
  const bodyCount = length === "short" ? 2 : length === "long" ? 4 : 3;
  const words = length === "short" ? "250–350" : length === "long" ? "700–900" : "450–600";
  const plans = {
    argumentative: [
      [`Argument 1 — your strongest point`, `State your first reason clearly. Support it with a fact, statistic or real example, then explain how it proves your thesis about ${lower}.`],
      [`Argument 2 — second supporting point`, `Add a different angle (social, economic or personal). Use a linking phrase like “Furthermore…” and back it with evidence.`],
      [`Counter-argument & rebuttal`, `Acknowledge the other side fairly (“Critics argue that…”), then show why your position is still stronger.`],
      [`Argument 3 — wider impact`, `Zoom out: what does this mean for society, students or the future? End the paragraph by linking back to your thesis.`],
    ],
    advantages: [
      [`Advantages`, `List the main benefits of ${lower}. For each benefit, give a concrete example of who gains and how.`],
      [`Disadvantages`, `Now the drawbacks: costs, risks or people who lose out. Be specific rather than general.`],
      [`Balanced judgement`, `Weigh both sides. Which matters more, and for whom? This paragraph sets up your conclusion.`],
      [`Possible improvements`, `Suggest how the disadvantages could be reduced while keeping the advantages.`],
    ],
    descriptive: [
      [`Background & context`, `Give the reader the essential facts about ${lower}: what it is, where it happens and why it matters.`],
      [`Main features / causes`, `Describe the key aspects or reasons in a logical order, with vivid but precise details.`],
      [`Effects & examples`, `Show real-world effects with one or two memorable examples.`],
      [`Personal reflection`, `Share your own view or experience, and what you learned from it.`],
    ],
  };
  const body = (plans[type] || plans.argumentative).slice(0, bodyCount);
  const lines = [
    `TITLE: ${T}`,
    `Target length: about ${words} words`,
    ``,
    `INTRODUCTION`,
    `• Hook: Open with a striking fact, question or short scene connected to ${lower}.`,
    `• Background: 2–3 sentences of context so any reader can follow.`,
    `• Thesis statement: “This essay argues that ${lower} is important because [your main reason], [second reason] and [third reason].”`,
    ``,
  ];
  body.forEach(([head, prompt], i) => {
    lines.push(`BODY PARAGRAPH ${i + 1} — ${head}`);
    lines.push(`• Topic sentence: one clear sentence introducing this point.`);
    lines.push(`• ${prompt}`);
    lines.push(`• Mini-conclusion: link this point back to your thesis.`);
    lines.push(``);
  });
  lines.push(`CONCLUSION`);
  lines.push(`• Restate your thesis in fresh words (do not copy the introduction).`);
  lines.push(`• Summarize the strongest points from each body paragraph in one sentence each.`);
  lines.push(`• Final thought: end with a recommendation, prediction or memorable closing line about ${lower}.`);
  lines.push(``);
  lines.push(`WRITING CHECKLIST`);
  lines.push(`☐ One main idea per paragraph   ☐ Linking words (however, furthermore, therefore)`);
  lines.push(`☐ Examples or evidence in every body paragraph   ☐ Proofread with the Grammar Checker`);
  return lines.join("\n");
}

function EssayGenerator() {
  const [topic, setTopic] = useState("");
  const [type, setType] = useState("argumentative");
  const [length, setLength] = useState("medium");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const run = () => {
    setError(""); setOutput("");
    if (topic.trim().length < 4) { setError("Please enter an essay topic, e.g. “Advantages and disadvantages of online learning”."); return; }
    setOutput(buildEssay(topic, type, length));
  };
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="essay-topic">Essay topic</label>
        <textarea id="essay-topic" value={topic} onChange={(e) => setTopic(e.target.value)} style={{ minHeight: 70 }}
          placeholder="e.g. Should school uniforms be compulsory?" />
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="essay-type">Essay type</label>
          <select id="essay-type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="argumentative">Argumentative / opinion</option>
            <option value="advantages">Advantages &amp; disadvantages</option>
            <option value="descriptive">Descriptive / expository</option>
          </select>
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="essay-length">Length</label>
          <select id="essay-length" value={length} onChange={(e) => setLength(e.target.value)}>
            <option value="short">Short (~300 words)</option>
            <option value="medium">Medium (~500 words)</option>
            <option value="long">Long (~800 words)</option>
          </select>
        </div>
        <button type="button" className="btn" onClick={run}>🎓 Generate Framework</button>
        <button type="button" className="btn secondary" onClick={() => { setTopic(""); setOutput(""); setError(""); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {output && (
        <div>
          <label className="field-label">Essay outline &amp; draft framework</label>
          <div className="output-box">{output}</div>
          <div className="btn-row" style={{ marginTop: 10 }}>
            <CopyButton text={output} label="Copy outline" />
            <button type="button" className="btn secondary small" onClick={() => downloadBlob(new Blob([output], { type: "text/plain" }), "essay-outline.txt")}>⬇ Download .txt</button>
          </div>
        </div>
      )}
      <p className="hint">Generates a structured outline with prompts — you add the examples and wording, so the essay stays genuinely yours.</p>
    </div>
  );
}

/* ───────────────────────── text tools ───────────────────────── */

function WordCounter() {
  const [text, setText] = useState("");
  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const sentences = trimmed ? (trimmed.match(/[^.!?…]+[.!?…]+/g) || []).length || (words ? 1 : 0) : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
    return {
      words,
      chars: text.length,
      charsNoSpaces: text.replace(/\s/g, "").length,
      sentences,
      paragraphs,
      reading: words / 200,
      speaking: words / 130,
    };
  }, [text]);
  const time = (mins) =>
    mins < 1 ? `${Math.round(mins * 60)} sec` : `${mins.toFixed(1)} min`;

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="wc-input">Your text</label>
        <textarea
          id="wc-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your text here — counts update instantly…"
          style={{ minHeight: 200 }}
        />
      </div>
      <div className="result-grid">
        <Stat value={stats.words.toLocaleString()} label="Words" />
        <Stat value={stats.chars.toLocaleString()} label="Characters" />
        <Stat value={stats.charsNoSpaces.toLocaleString()} label="Chars (no spaces)" />
        <Stat value={stats.sentences.toLocaleString()} label="Sentences" />
        <Stat value={stats.paragraphs.toLocaleString()} label="Paragraphs" />
        <Stat value={time(stats.reading)} label="Reading time" />
        <Stat value={time(stats.speaking)} label="Speaking time" />
      </div>
      <div className="btn-row">
        <CopyButton text={text} />
        <button type="button" className="btn secondary small" onClick={() => setText("")}>Clear</button>
      </div>
    </div>
  );
}

const CASES = [
  ["UPPERCASE", (s) => s.toUpperCase()],
  ["lowercase", (s) => s.toLowerCase()],
  ["Title Case", (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())],
  ["Sentence case", (s) => s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase())],
  ["camelCase", (s) => s.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()).replace(/^[A-Z]/, (c) => c.toLowerCase())],
  ["PascalCase", (s) => s.toLowerCase().replace(/(^|[^a-zA-Z0-9]+)(.)/g, (_, __, c) => c.toUpperCase()).replace(/[^a-zA-Z0-9]/g, "")],
  ["snake_case", (s) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "")],
  ["kebab-case", (s) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")],
  ["aLtErNaTiNg", (s) => [...s].map((c, i) => (i % 2 ? c.toUpperCase() : c.toLowerCase())).join("")],
];

function CaseConverter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="cc-input">Your text</label>
        <textarea id="cc-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type or paste text to convert…" />
      </div>
      <div className="btn-row" role="group" aria-label="Case styles">
        {CASES.map(([name, fn]) => (
          <button key={name} type="button" className="btn secondary small" onClick={() => setOutput(fn(input))}>
            {name}
          </button>
        ))}
      </div>
      <div>
        <label className="field-label">Converted text</label>
        <div className="output-box">{output || <span className="hint">Choose a case style above…</span>}</div>
      </div>
      <div className="btn-row">
        <CopyButton text={output} />
        <button type="button" className="btn secondary small" onClick={() => { setInput(""); setOutput(""); }}>Clear</button>
      </div>
    </div>
  );
}

function SlugGenerator() {
  const [title, setTitle] = useState("");
  const [maxWords, setMaxWords] = useState("0");
  const slug = useMemo(() => {
    let s = title
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const limit = parseInt(maxWords, 10);
    if (limit > 0) s = s.split("-").slice(0, limit).join("-");
    return s;
  }, [title, maxWords]);

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="slug-input">Page title</label>
        <input
          id="slug-input" type="text" value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. 10 Best Tips for Healthy Cooking!"
        />
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="slug-max">Max words (0 = no limit)</label>
          <input id="slug-max" type="number" min="0" max="30" value={maxWords} onChange={(e) => setMaxWords(e.target.value)} />
        </div>
      </div>
      <div>
        <label className="field-label">Your URL slug</label>
        <div className="output-box mono">{slug || <span className="hint">your-slug-will-appear-here</span>}</div>
        {slug && <p className="hint">Full URL preview: yoursite.com/{slug}</p>}
      </div>
      <div className="btn-row">
        <CopyButton text={slug} label="Copy slug" />
        <button type="button" className="btn secondary small" onClick={() => setTitle("")}>Clear</button>
      </div>
    </div>
  );
}

const LOREM_WORDS =
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum perspiciatis unde omnis iste natus error voluptatem accusantium doloremque laudantium totam rem aperiam eaque ipsa quae ab illo inventore veritatis quasi architecto beatae vitae dicta explicabo nemo enim ipsam voluptatem quia voluptas aspernatur odit aut fugit consequuntur magni dolores eos qui ratione sequi nesciunt neque porro quisquam dolorem numquam eius modi tempora incidunt magnam quaerat".split(" ");

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function loremSentence() {
  const n = 6 + Math.floor(Math.random() * 10);
  const words = Array.from({ length: n }, () => pick(LOREM_WORDS));
  words[0] = words[0][0].toUpperCase() + words[0].slice(1);
  return words.join(" ") + ".";
}

function LoremIpsum() {
  const [type, setType] = useState("paragraphs");
  const [count, setCount] = useState(3);
  const [classic, setClassic] = useState(true);
  const [output, setOutput] = useState("");

  const generate = () => {
    const n = Math.min(100, Math.max(1, parseInt(count, 10) || 1));
    let text = "";
    if (type === "words") {
      const words = Array.from({ length: n }, () => pick(LOREM_WORDS));
      text = words.join(" ");
      text = text[0].toUpperCase() + text.slice(1) + ".";
    } else if (type === "sentences") {
      text = Array.from({ length: n }, loremSentence).join(" ");
    } else {
      text = Array.from({ length: n }, () =>
        Array.from({ length: 3 + Math.floor(Math.random() * 4) }, loremSentence).join(" ")
      ).join("\n\n");
    }
    if (classic && type !== "words") {
      text = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. " + text;
    }
    setOutput(text);
  };

  useEffect(() => { generate(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="li-type">Generate</label>
          <select id="li-type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="paragraphs">Paragraphs</option>
            <option value="sentences">Sentences</option>
            <option value="words">Words</option>
          </select>
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="li-count">How many (1–100)</label>
          <input id="li-count" type="number" min="1" max="100" value={count} onChange={(e) => setCount(e.target.value)} />
        </div>
        <button type="button" className="btn" onClick={generate}>Generate</button>
      </div>
      <div className="check-row">
        <label>
          <input type="checkbox" checked={classic} onChange={(e) => setClassic(e.target.checked)} />
          Start with “Lorem ipsum dolor sit amet…”
        </label>
      </div>
      <div className="output-box">{output}</div>
      <div className="btn-row">
        <CopyButton text={output} />
        <span className="hint">{output ? `${output.trim().split(/\s+/).length} words` : ""}</span>
      </div>
    </div>
  );
}

function RemoveDuplicates() {
  const [input, setInput] = useState("");
  const [ignoreCase, setIgnoreCase] = useState(true);
  const [trim, setTrim] = useState(true);
  const [result, setResult] = useState(null);

  const run = () => {
    const lines = input.split("\n");
    const seen = new Set();
    const kept = [];
    for (const raw of lines) {
      const line = trim ? raw.trim() : raw;
      const key = ignoreCase ? line.toLowerCase() : line;
      if (!seen.has(key)) {
        seen.add(key);
        kept.push(line);
      }
    }
    setResult({ text: kept.join("\n"), before: lines.length, after: kept.length });
  };

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="rd-input">Your list (one item per line)</label>
        <textarea id="rd-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={"apple\nbanana\napple\norange\nbanana"} style={{ minHeight: 180 }} />
      </div>
      <div className="check-row">
        <label><input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} /> Ignore case (Apple = apple)</label>
        <label><input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} /> Trim spaces</label>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={run} disabled={!input}>Remove Duplicates</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setResult(null); }}>Clear</button>
      </div>
      {result && (
        <>
          <div className="result-grid">
            <Stat value={result.before} label="Lines before" />
            <Stat value={result.after} label="Unique lines" />
            <Stat value={result.before - result.after} label="Duplicates removed" />
          </div>
          <div className="output-box mono">{result.text}</div>
          <div className="btn-row"><CopyButton text={result.text} label="Copy cleaned list" /></div>
        </>
      )}
    </div>
  );
}

function TextRepeater() {
  const [text, setText] = useState("");
  const [count, setCount] = useState(10);
  const [separator, setSeparator] = useState("\n");
  const output = useMemo(() => {
    if (!text) return "";
    const n = Math.min(10000, Math.max(1, parseInt(count, 10) || 1));
    return Array(n).fill(text).join(separator);
  }, [text, count, separator]);

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="tr-input">Text to repeat</label>
        <textarea id="tr-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type text or emoji, e.g. 🎉" style={{ minHeight: 90 }} />
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="tr-count">Repeat times (max 10,000)</label>
          <input id="tr-count" type="number" min="1" max="10000" value={count} onChange={(e) => setCount(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="tr-sep">Separator</label>
          <select id="tr-sep" value={separator} onChange={(e) => setSeparator(e.target.value)}>
            <option value={"\n"}>New line</option>
            <option value=" ">Space</option>
            <option value="">None</option>
            <option value=", ">Comma + space</option>
          </select>
        </div>
      </div>
      <div className="output-box" style={{ maxHeight: 260, overflowY: "auto" }}>
        {output || <span className="hint">Repeated text will appear here…</span>}
      </div>
      <div className="btn-row">
        <CopyButton text={output} />
        <span className="hint">{output ? `${output.length.toLocaleString()} characters` : ""}</span>
        <button type="button" className="btn secondary small" onClick={() => setText("")}>Clear</button>
      </div>
    </div>
  );
}

/* ───────────────────────── calculators ───────────────────────── */

function PercentageCalculator() {
  const [mode, setMode] = useState("of");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const x = num(a), y = num(b);
  let result = null, sentence = "";
  if (Number.isFinite(x) && Number.isFinite(y)) {
    if (mode === "of") { result = (x / 100) * y; sentence = `${fmt(x)}% of ${fmt(y)} = ${fmt(result)}`; }
    if (mode === "what" && y !== 0) { result = (x / y) * 100; sentence = `${fmt(x)} is ${fmt(result)}% of ${fmt(y)}`; }
    if (mode === "change" && x !== 0) {
      result = ((y - x) / Math.abs(x)) * 100;
      sentence = `From ${fmt(x)} to ${fmt(y)} is a ${fmt(Math.abs(result))}% ${result >= 0 ? "increase" : "decrease"}`;
    }
  }
  const labels = {
    of: ["Percentage (%)", "Of number"],
    what: ["Number", "Out of total"],
    change: ["Old value", "New value"],
  }[mode];

  return (
    <div className="widget">
      <div className="btn-row" role="group" aria-label="Percentage mode">
        {[["of", "X% of Y"], ["what", "X is what % of Y"], ["change", "% increase / decrease"]].map(([m, label]) => (
          <button key={m} type="button" className={`chip${mode === m ? " active" : ""}`} onClick={() => setMode(m)}>{label}</button>
        ))}
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="pct-a">{labels[0]}</label>
          <input id="pct-a" type="number" value={a} onChange={(e) => setA(e.target.value)} placeholder="e.g. 25" />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="pct-b">{labels[1]}</label>
          <input id="pct-b" type="number" value={b} onChange={(e) => setB(e.target.value)} placeholder="e.g. 200" />
        </div>
      </div>
      {sentence ? (
        <div className="output-box" style={{ textAlign: "center", fontSize: "1.25rem", fontWeight: 800 }}>{sentence}</div>
      ) : (
        <p className="hint">Enter both numbers to see the result instantly.</p>
      )}
    </div>
  );
}

function AgeCalculator() {
  const today = new Date().toISOString().slice(0, 10);
  const [dob, setDob] = useState("");
  const [at, setAt] = useState(today);
  const result = useMemo(() => {
    if (!dob || !at) return null;
    const birth = new Date(dob + "T00:00:00");
    const end = new Date(at + "T00:00:00");
    if (isNaN(birth) || isNaN(end) || end < birth) return { error: "Please choose a birth date before the “age at” date." };
    let years = end.getFullYear() - birth.getFullYear();
    let months = end.getMonth() - birth.getMonth();
    let days = end.getDate() - birth.getDate();
    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) { years -= 1; months += 12; }
    const totalDays = Math.floor((end - birth) / 86400000);
    let nextBirthday = new Date(end.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBirthday <= end) nextBirthday = new Date(end.getFullYear() + 1, birth.getMonth(), birth.getDate());
    const daysToBirthday = Math.ceil((nextBirthday - end) / 86400000);
    return { years, months, days, totalDays, daysToBirthday };
  }, [dob, at]);

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="age-dob">Date of birth</label>
          <input id="age-dob" type="date" value={dob} max={today} onChange={(e) => setDob(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="age-at">Age at date</label>
          <input id="age-at" type="date" value={at} onChange={(e) => setAt(e.target.value)} />
        </div>
      </div>
      {result?.error && <div className="error-box" role="alert">{result.error}</div>}
      {result && !result.error && (
        <>
          <div className="output-box" style={{ textAlign: "center", fontSize: "1.3rem", fontWeight: 800 }}>
            {result.years} years, {result.months} months, {result.days} days old
          </div>
          <div className="result-grid">
            <Stat value={result.totalDays.toLocaleString()} label="Total days lived" />
            <Stat value={Math.floor(result.totalDays / 7).toLocaleString()} label="Total weeks" />
            <Stat value={(result.years * 12 + result.months).toLocaleString()} label="Total months" />
            <Stat value={result.daysToBirthday.toLocaleString()} label="Days to next birthday 🎂" />
          </div>
        </>
      )}
      {!dob && <p className="hint">Select a date of birth to calculate the exact age.</p>}
    </div>
  );
}

function BmiCalculator() {
  const [units, setUnits] = useState("metric");
  const [weight, setWeight] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [feet, setFeet] = useState("");
  const [inches, setInches] = useState("");

  const kg = units === "metric" ? num(weight) : num(weight) * 0.45359237;
  const meters = units === "metric" ? num(heightCm) / 100 : ((num(feet) || 0) * 12 + (num(inches) || 0)) * 0.0254;
  const bmi = kg > 0 && meters > 0 ? kg / (meters * meters) : NaN;
  const category = !Number.isFinite(bmi) ? "" :
    bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal (healthy)" : bmi < 30 ? "Overweight" : "Obese";
  const healthyMin = meters > 0 ? 18.5 * meters * meters : NaN;
  const healthyMax = meters > 0 ? 24.9 * meters * meters : NaN;
  const toDisplayWeight = (v) => (units === "metric" ? `${fmt(v, 1)} kg` : `${fmt(v / 0.45359237, 1)} lb`);
  const markerPos = Number.isFinite(bmi) ? Math.min(98, Math.max(2, ((bmi - 14) / (40 - 14)) * 100)) : 0;

  return (
    <div className="widget">
      <div className="btn-row" role="group" aria-label="Units">
        <button type="button" className={`chip${units === "metric" ? " active" : ""}`} onClick={() => setUnits("metric")}>Metric (kg / cm)</button>
        <button type="button" className={`chip${units === "imperial" ? " active" : ""}`} onClick={() => setUnits("imperial")}>Imperial (lb / ft-in)</button>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="bmi-weight">Weight ({units === "metric" ? "kg" : "lb"})</label>
          <input id="bmi-weight" type="number" min="0" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder={units === "metric" ? "e.g. 70" : "e.g. 154"} />
        </div>
        {units === "metric" ? (
          <div className="grow">
            <label className="field-label" htmlFor="bmi-height">Height (cm)</label>
            <input id="bmi-height" type="number" min="0" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} placeholder="e.g. 175" />
          </div>
        ) : (
          <>
            <div className="grow">
              <label className="field-label" htmlFor="bmi-feet">Height (feet)</label>
              <input id="bmi-feet" type="number" min="0" value={feet} onChange={(e) => setFeet(e.target.value)} placeholder="e.g. 5" />
            </div>
            <div className="grow">
              <label className="field-label" htmlFor="bmi-inches">Inches</label>
              <input id="bmi-inches" type="number" min="0" max="11" value={inches} onChange={(e) => setInches(e.target.value)} placeholder="e.g. 9" />
            </div>
          </>
        )}
      </div>
      {Number.isFinite(bmi) ? (
        <>
          <div className="result-grid">
            <Stat value={bmi.toFixed(1)} label="Your BMI" />
            <Stat value={category} label="Category" />
            <Stat value={`${toDisplayWeight(healthyMin)} – ${toDisplayWeight(healthyMax)}`} label="Healthy weight range" />
          </div>
          <div className="bmi-scale" aria-hidden="true">
            <span className="bmi-marker" style={{ left: `${markerPos}%` }}>{bmi.toFixed(1)}</span>
          </div>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="hint">Underweight</span><span className="hint">Normal</span>
            <span className="hint">Overweight</span><span className="hint">Obese</span>
          </div>
          <p className="hint">BMI is a screening guide, not a medical diagnosis. Talk to a doctor for personal advice.</p>
        </>
      ) : (
        <p className="hint">Enter your weight and height to see your BMI instantly.</p>
      )}
    </div>
  );
}

function LoanEmiCalculator() {
  const [amount, setAmount] = useState("100000");
  const [rate, setRate] = useState("10");
  const [tenure, setTenure] = useState("5");
  const [tenureUnit, setTenureUnit] = useState("years");
  const P = num(amount), annual = num(rate);
  const months = tenureUnit === "years" ? num(tenure) * 12 : num(tenure);
  const r = annual / 1200;
  const emi = P > 0 && months > 0
    ? r === 0 ? P / months : (P * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
    : NaN;
  const total = emi * months;
  const interest = total - P;

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="emi-amount">Loan amount</label>
          <input id="emi-amount" type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="emi-rate">Annual interest rate (%)</label>
          <input id="emi-rate" type="number" min="0" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="emi-tenure">Tenure</label>
          <input id="emi-tenure" type="number" min="0" value={tenure} onChange={(e) => setTenure(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="emi-unit">Tenure unit</label>
          <select id="emi-unit" value={tenureUnit} onChange={(e) => setTenureUnit(e.target.value)}>
            <option value="years">Years</option>
            <option value="months">Months</option>
          </select>
        </div>
      </div>
      {Number.isFinite(emi) ? (
        <div className="result-grid">
          <Stat value={money(emi)} label="Monthly EMI" />
          <Stat value={money(interest)} label="Total interest" />
          <Stat value={money(total)} label="Total repayment" />
          <Stat value={fmt(months, 0)} label="Monthly payments" />
        </div>
      ) : (
        <p className="hint">Enter a loan amount, rate and tenure to calculate the EMI.</p>
      )}
      <p className="hint">Uses the standard reducing-balance formula. Fees, insurance and taxes are not included.</p>
    </div>
  );
}

function DiscountCalculator() {
  const [mode, setMode] = useState("price");
  const [original, setOriginal] = useState("");
  const [discount, setDiscount] = useState("");
  const [sale, setSale] = useState("");
  const o = num(original), d = num(discount), s = num(sale);

  return (
    <div className="widget">
      <div className="btn-row" role="group" aria-label="Discount mode">
        <button type="button" className={`chip${mode === "price" ? " active" : ""}`} onClick={() => setMode("price")}>Find sale price</button>
        <button type="button" className={`chip${mode === "percent" ? " active" : ""}`} onClick={() => setMode("percent")}>Find discount %</button>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="disc-original">Original price</label>
          <input id="disc-original" type="number" min="0" value={original} onChange={(e) => setOriginal(e.target.value)} placeholder="e.g. 120" />
        </div>
        {mode === "price" ? (
          <div className="grow">
            <label className="field-label" htmlFor="disc-pct">Discount (%)</label>
            <input id="disc-pct" type="number" min="0" max="100" value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="e.g. 40" />
          </div>
        ) : (
          <div className="grow">
            <label className="field-label" htmlFor="disc-sale">Sale price</label>
            <input id="disc-sale" type="number" min="0" value={sale} onChange={(e) => setSale(e.target.value)} placeholder="e.g. 72" />
          </div>
        )}
      </div>
      {mode === "price" && o > 0 && Number.isFinite(d) && (
        <div className="result-grid">
          <Stat value={money(o * (1 - d / 100))} label="You pay" />
          <Stat value={money((o * d) / 100)} label="You save" />
          <Stat value={`${fmt(d)}%`} label="Discount" />
        </div>
      )}
      {mode === "percent" && o > 0 && Number.isFinite(s) && (
        <div className="result-grid">
          <Stat value={`${fmt(((o - s) / o) * 100)}%`} label="Discount" />
          <Stat value={money(o - s)} label="You save" />
          <Stat value={money(s)} label="You pay" />
        </div>
      )}
      {!(o > 0) && <p className="hint">Enter the original price and discount to see your savings.</p>}
    </div>
  );
}

function TipCalculator() {
  const [bill, setBill] = useState("");
  const [tipPct, setTipPct] = useState(15);
  const [people, setPeople] = useState(2);
  const b = num(bill), p = Math.max(1, parseInt(people, 10) || 1);
  const tip = b > 0 ? (b * tipPct) / 100 : NaN;
  const total = b > 0 ? b + tip : NaN;

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="tip-bill">Bill amount</label>
          <input id="tip-bill" type="number" min="0" value={bill} onChange={(e) => setBill(e.target.value)} placeholder="e.g. 85.50" />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="tip-people">Split between (people)</label>
          <input id="tip-people" type="number" min="1" max="100" value={people} onChange={(e) => setPeople(e.target.value)} />
        </div>
      </div>
      <div>
        <label className="field-label">Tip percentage</label>
        <div className="btn-row">
          {[10, 15, 18, 20, 25].map((v) => (
            <button key={v} type="button" className={`chip${tipPct === v ? " active" : ""}`} onClick={() => setTipPct(v)}>{v}%</button>
          ))}
          <input
            type="number" min="0" max="100" value={tipPct} aria-label="Custom tip percentage"
            onChange={(e) => setTipPct(Math.min(100, Math.max(0, num(e.target.value) || 0)))}
            style={{ width: 90, padding: "8px 10px", border: "1.5px solid var(--border)", borderRadius: 999 }}
          />
        </div>
      </div>
      {Number.isFinite(total) ? (
        <div className="result-grid">
          <Stat value={money(tip)} label="Tip amount" />
          <Stat value={money(total)} label="Total with tip" />
          <Stat value={money(total / p)} label="Per person" />
          <Stat value={money(tip / p)} label="Tip per person" />
        </div>
      ) : (
        <p className="hint">Enter the bill amount to calculate the tip and split.</p>
      )}
    </div>
  );
}

function CompoundInterestCalculator() {
  const [principal, setPrincipal] = useState("10000");
  const [monthly, setMonthly] = useState("200");
  const [rate, setRate] = useState("8");
  const [years, setYears] = useState("20");
  const P = num(principal) || 0, M = num(monthly) || 0, annual = num(rate) || 0, Y = num(years) || 0;
  const r = annual / 1200, n = Math.round(Y * 12);
  const future = n > 0
    ? P * Math.pow(1 + r, n) + (r === 0 ? M * n : M * ((Math.pow(1 + r, n) - 1) / r))
    : P;
  const contributed = P + M * n;
  const growth = future - contributed;

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="ci-principal">Starting amount</label>
          <input id="ci-principal" type="number" min="0" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="ci-monthly">Monthly contribution</label>
          <input id="ci-monthly" type="number" min="0" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="ci-rate">Annual return (%)</label>
          <input id="ci-rate" type="number" min="0" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="ci-years">Years</label>
          <input id="ci-years" type="number" min="0" max="60" value={years} onChange={(e) => setYears(e.target.value)} />
        </div>
      </div>
      <div className="result-grid">
        <Stat value={money(future)} label="Future value" />
        <Stat value={money(contributed)} label="You contribute" />
        <Stat value={money(growth)} label="Interest earned" />
      </div>
      <p className="hint">Monthly compounding, before taxes, fees and inflation. Returns are illustrative, not guaranteed.</p>
    </div>
  );
}

/* ───────────────────────── converters ───────────────────────── */

const UNIT_GROUPS = {
  length: {
    label: "Length",
    units: { mm: ["Millimeters", 0.001], cm: ["Centimeters", 0.01], m: ["Meters", 1], km: ["Kilometers", 1000], in: ["Inches", 0.0254], ft: ["Feet", 0.3048], yd: ["Yards", 0.9144], mi: ["Miles", 1609.344] },
    from: "cm", to: "in",
  },
  weight: {
    label: "Weight",
    units: { g: ["Grams", 0.001], kg: ["Kilograms", 1], t: ["Tonnes", 1000], oz: ["Ounces", 0.028349523125], lb: ["Pounds", 0.45359237], st: ["Stones", 6.35029318] },
    from: "kg", to: "lb",
  },
  temperature: {
    label: "Temperature",
    units: { c: ["Celsius (°C)"], f: ["Fahrenheit (°F)"], k: ["Kelvin (K)"] },
    from: "c", to: "f",
  },
};

function convertTemp(v, from, to) {
  const c = from === "c" ? v : from === "f" ? ((v - 32) * 5) / 9 : v - 273.15;
  return to === "c" ? c : to === "f" ? (c * 9) / 5 + 32 : c + 273.15;
}

function UnitConverter() {
  const [group, setGroup] = useState("length");
  const [value, setValue] = useState("100");
  const [from, setFrom] = useState(UNIT_GROUPS.length.from);
  const [to, setTo] = useState(UNIT_GROUPS.length.to);

  const changeGroup = (g) => {
    setGroup(g);
    setFrom(UNIT_GROUPS[g].from);
    setTo(UNIT_GROUPS[g].to);
  };
  const v = num(value);
  const units = UNIT_GROUPS[group].units;
  const result = Number.isFinite(v)
    ? group === "temperature"
      ? convertTemp(v, from, to)
      : (v * units[from][1]) / units[to][1]
    : NaN;

  return (
    <div className="widget">
      <div className="btn-row" role="group" aria-label="Unit category">
        {Object.entries(UNIT_GROUPS).map(([key, g]) => (
          <button key={key} type="button" className={`chip${group === key ? " active" : ""}`} onClick={() => changeGroup(key)}>
            {g.label}
          </button>
        ))}
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="uc-value">Value</label>
          <input id="uc-value" type="number" value={value} onChange={(e) => setValue(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="uc-from">From</label>
          <select id="uc-from" value={from} onChange={(e) => setFrom(e.target.value)}>
            {Object.entries(units).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
        <button type="button" className="btn secondary" aria-label="Swap units" onClick={() => { setFrom(to); setTo(from); }}>⇄ Swap</button>
        <div className="grow">
          <label className="field-label" htmlFor="uc-to">To</label>
          <select id="uc-to" value={to} onChange={(e) => setTo(e.target.value)}>
            {Object.entries(units).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
      </div>
      {Number.isFinite(result) ? (
        <div className="output-box" style={{ textAlign: "center", fontSize: "1.3rem", fontWeight: 800 }}>
          {fmt(v, 6)} {from} = {fmt(result, 6)} {to}
        </div>
      ) : (
        <p className="hint">Enter a value to convert instantly.</p>
      )}
      <div className="btn-row"><CopyButton text={Number.isFinite(result) ? String(result) : ""} label="Copy result" /></div>
    </div>
  );
}

/* ───────────────────────── developer tools ───────────────────────── */

function JsonFormatter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const process = (mode) => {
    setError(""); setInfo("");
    if (!input.trim()) { setError("Paste some JSON first."); return; }
    try {
      const parsed = JSON.parse(input);
      const out = mode === "format" ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed);
      setOutput(out);
      setInfo(`✓ Valid JSON — ${input.length.toLocaleString()} chars in, ${out.length.toLocaleString()} chars out.`);
    } catch (e) {
      setOutput("");
      setError(`Invalid JSON: ${e.message}`);
    }
  };

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="json-input">JSON input</label>
        <textarea id="json-input" className="mono" value={input} onChange={(e) => setInput(e.target.value)}
          placeholder={'{"name":"HamzixTech Studio","tools":28,"free":true}'}
          style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "0.92rem" }} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => process("format")}>Format / Beautify</button>
        <button type="button" className="btn secondary" onClick={() => process("minify")}>Minify</button>
        <button type="button" className="btn secondary" onClick={() => process("validate")}>Validate</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setError(""); setInfo(""); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {info && <div className="success-box">{info}</div>}
      {output && (
        <>
          <div className="output-box mono" style={{ maxHeight: 380, overflowY: "auto" }}>{output}</div>
          <div className="btn-row"><CopyButton text={output} label="Copy JSON" /></div>
        </>
      )}
    </div>
  );
}

function Base64Tool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const encode = () => {
    setError("");
    try {
      const bytes = new TextEncoder().encode(input);
      let bin = "";
      bytes.forEach((b) => { bin += String.fromCharCode(b); });
      setOutput(btoa(bin));
    } catch { setError("Could not encode this text."); }
  };
  const decode = () => {
    setError("");
    try {
      const bin = atob(input.trim().replace(/\s/g, ""));
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      setOutput(new TextDecoder().decode(bytes));
    } catch { setOutput(""); setError("Invalid Base64 — check the input and try again."); }
  };

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="b64-input">Text or Base64</label>
        <textarea id="b64-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type text to encode, or paste Base64 to decode…" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={encode} disabled={!input}>Encode → Base64</button>
        <button type="button" className="btn secondary" onClick={decode} disabled={!input}>Decode → Text</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setError(""); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {output && (
        <>
          <div className="output-box mono">{output}</div>
          <div className="btn-row">
            <CopyButton text={output} />
            <button type="button" className="btn secondary small" onClick={() => setInput(output)}>Use as input</button>
          </div>
        </>
      )}
      <p className="hint">Base64 is encoding, not encryption — never use it to hide passwords.</p>
    </div>
  );
}

function UrlTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const run = (fn) => {
    setError("");
    try { setOutput(fn(input)); }
    catch { setOutput(""); setError("Invalid input — the percent-encoding looks malformed."); }
  };

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="url-input">Text or URL</label>
        <textarea id="url-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. hello world & friends? or https://example.com/search?q=hello%20world" style={{ minHeight: 110 }} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => run(encodeURIComponent)} disabled={!input}>Encode component</button>
        <button type="button" className="btn secondary" onClick={() => run(encodeURI)} disabled={!input}>Encode full URL</button>
        <button type="button" className="btn secondary" onClick={() => run((s) => decodeURIComponent(s.replace(/\+/g, "%20")))} disabled={!input}>Decode</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setError(""); }}>Clear</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {output && (
        <>
          <div className="output-box mono">{output}</div>
          <div className="btn-row"><CopyButton text={output} /></div>
        </>
      )}
      <p className="hint">“Encode component” is for query values; “Encode full URL” keeps : / ? &amp; intact.</p>
    </div>
  );
}

function UuidGenerator() {
  const [count, setCount] = useState(5);
  const [upper, setUpper] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [list, setList] = useState([]);

  const makeUuid = () => {
    if (crypto.randomUUID) return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  };
  const generate = () => {
    const n = Math.min(100, Math.max(1, parseInt(count, 10) || 1));
    setList(Array.from({ length: n }, () => {
      let id = makeUuid();
      if (!hyphens) id = id.replace(/-/g, "");
      if (upper) id = id.toUpperCase();
      return id;
    }));
  };
  useEffect(() => { generate(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="uuid-count">How many (1–100)</label>
          <input id="uuid-count" type="number" min="1" max="100" value={count} onChange={(e) => setCount(e.target.value)} />
        </div>
        <button type="button" className="btn" onClick={generate}>Generate UUIDs</button>
      </div>
      <div className="check-row">
        <label><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> Uppercase</label>
        <label><input type="checkbox" checked={hyphens} onChange={(e) => setHyphens(e.target.checked)} /> Include hyphens</label>
      </div>
      <div className="output-box mono" style={{ maxHeight: 320, overflowY: "auto" }}>{list.join("\n")}</div>
      <div className="btn-row">
        <CopyButton text={list.join("\n")} label="Copy all" />
        <CopyButton text={list[0] || ""} label="Copy first" />
      </div>
    </div>
  );
}

function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [avoidAmbiguous, setAvoidAmbiguous] = useState(false);
  const [password, setPassword] = useState("");

  const generate = () => {
    let pool = "abcdefghijkmnpqrstuvwxyz";
    if (upper) pool += "ABCDEFGHJKLMNPQRSTUVWXYZ";
    if (numbers) pool += "23456789";
    if (symbols) pool += "!@#$%^&*()-_=+[]{}<>?";
    if (!avoidAmbiguous) pool += "loO01";
    const len = Math.min(64, Math.max(4, parseInt(length, 10) || 16));
    const rand = crypto.getRandomValues(new Uint32Array(len));
    setPassword([...rand].map((v) => pool[v % pool.length]).join(""));
  };
  useEffect(() => { generate(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const poolSize = 24 + (upper ? 24 : 0) + (numbers ? 8 : 0) + (symbols ? 21 : 0) + (avoidAmbiguous ? 0 : 5);
  const entropy = password ? Math.round(password.length * Math.log2(poolSize)) : 0;
  const strength = entropy < 40 ? ["Weak", "#ef4444", 25] : entropy < 65 ? ["Fair", "#f59e0b", 50] : entropy < 95 ? ["Strong", "#22c55e", 78] : ["Excellent", "#15803d", 100];

  return (
    <div className="widget">
      <div className="output-box mono" style={{ textAlign: "center", fontSize: "1.15rem", fontWeight: 700 }}>{password}</div>
      <div>
        <div className="strength-track"><div className="strength-fill" style={{ width: `${strength[2]}%`, background: strength[1] }} /></div>
        <p className="hint" style={{ marginTop: 6 }}>Strength: <strong>{strength[0]}</strong> · ~{entropy} bits of entropy</p>
      </div>
      <div>
        <label className="field-label" htmlFor="pw-length">Length: {length} characters</label>
        <input id="pw-length" type="range" min="4" max="64" value={length} onChange={(e) => setLength(e.target.value)} />
      </div>
      <div className="check-row">
        <label><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> Uppercase A–Z</label>
        <label><input type="checkbox" checked={numbers} onChange={(e) => setNumbers(e.target.checked)} /> Numbers 0–9</label>
        <label><input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} /> Symbols !@#$</label>
        <label><input type="checkbox" checked={avoidAmbiguous} onChange={(e) => setAvoidAmbiguous(e.target.checked)} /> Avoid 0/O, 1/l</label>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={generate}>↻ Generate new</button>
        <CopyButton text={password} label="Copy password" />
      </div>
      <p className="hint">Generated locally with cryptographic randomness — never sent to any server. Store it in a password manager.</p>
    </div>
  );
}

function hexToRgb(hex) {
  let h = hex.replace("#", "").trim();
  if (/^[0-9a-fA-F]{3}$/.test(h)) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function ColorConverter() {
  const [hex, setHex] = useState("#4f46e5");
  const rgb = hexToRgb(hex);
  const hsl = rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null;
  const normalized = rgb
    ? "#" + [rgb.r, rgb.g, rgb.b].map((v) => v.toString(16).padStart(2, "0")).join("")
    : null;

  return (
    <div className="widget">
      <div className="row">
        <div>
          <label className="field-label" htmlFor="color-picker">Pick a color</label>
          <input id="color-picker" type="color" value={normalized || "#4f46e5"} onChange={(e) => setHex(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="color-hex">HEX value</label>
          <input id="color-hex" type="text" value={hex} onChange={(e) => setHex(e.target.value)} placeholder="#4f46e5" />
        </div>
      </div>
      {rgb ? (
        <>
          <div style={{ height: 90, borderRadius: 14, background: normalized, border: "1px solid var(--border)" }} aria-label={`Color preview ${normalized}`} />
          <div className="result-grid">
            <Stat value={normalized} label="HEX" />
            <Stat value={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} label="RGB" />
            <Stat value={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} label="HSL" />
          </div>
          <div className="btn-row">
            <CopyButton text={normalized} label="Copy HEX" />
            <CopyButton text={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} label="Copy RGB" />
            <CopyButton text={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} label="Copy HSL" />
          </div>
        </>
      ) : (
        <div className="error-box" role="alert">Enter a valid HEX color like #4f46e5 or #f80.</div>
      )}
    </div>
  );
}

/* ───────────────────────── image tools ───────────────────────── */

function useImageFile() {
  const [file, setFile] = useState(null);
  const [img, setImg] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const load = (f) => {
    setError("");
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("Please choose an image file (JPG, PNG, WebP…).");
      return;
    }
    const url = URL.createObjectURL(f);
    const image = new Image();
    image.onload = () => {
      setFile(f);
      setImg(image);
      setPreviewUrl((old) => { if (old) URL.revokeObjectURL(old); return url; });
    };
    image.onerror = () => { URL.revokeObjectURL(url); setError("Could not read that image file."); };
    image.src = url;
  };

  const dropProps = {
    onClick: () => inputRef.current?.click(),
    onDragOver: (e) => e.preventDefault(),
    onDrop: (e) => { e.preventDefault(); load(e.dataTransfer.files?.[0]); },
    role: "button",
    tabIndex: 0,
    onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); },
  };

  const picker = (
    <>
      <div className="drop-zone" {...dropProps} aria-label="Choose or drop an image">
        {file ? (
          <>🖼️ <strong>{file.name}</strong><br /><span className="hint">Click or drop to choose a different image</span></>
        ) : (
          <>📁 <strong>Click to choose an image</strong> or drag &amp; drop it here<br /><span className="hint">JPG, PNG, WebP — processed privately on your device, never uploaded</span></>
        )}
      </div>
      <input
        ref={inputRef} type="file" accept="image/*" hidden aria-label="Image file"
        onChange={(e) => load(e.target.files?.[0])}
      />
      {error && <div className="error-box" role="alert">{error}</div>}
    </>
  );

  return { file, img, previewUrl, picker };
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

function ImageCompressor() {
  const { file, img, previewUrl, picker } = useImageFile();
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState("image/jpeg");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!img || !file) { setResult(null); return; }
    let cancelled = false;
    setBusy(true);
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (format === "image/jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    ctx.drawImage(img, 0, 0);
    canvasToBlob(canvas, format, quality / 100).then((blob) => {
      if (cancelled || !blob) return;
      setResult({ blob, url: URL.createObjectURL(blob) });
      setBusy(false);
    });
    return () => { cancelled = true; };
  }, [img, file, quality, format]);

  const ext = format === "image/webp" ? "webp" : "jpg";
  const saved = file && result ? Math.max(0, (1 - result.blob.size / file.size) * 100) : 0;

  return (
    <div className="widget">
      {picker}
      {img && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="preview-img" src={previewUrl} alt="Original uploaded preview" />
          <div className="row">
            <div className="grow">
              <label className="field-label" htmlFor="img-quality">Quality: {quality}%</label>
              <input id="img-quality" type="range" min="10" max="100" value={quality} onChange={(e) => setQuality(e.target.value)} />
            </div>
            <div className="grow">
              <label className="field-label" htmlFor="img-format">Output format</label>
              <select id="img-format" value={format} onChange={(e) => setFormat(e.target.value)}>
                <option value="image/jpeg">JPEG (compatible)</option>
                <option value="image/webp">WebP (smaller)</option>
              </select>
            </div>
          </div>
          <div className="result-grid">
            <Stat value={formatBytes(file.size)} label="Original size" />
            <Stat value={busy ? "…" : formatBytes(result?.blob.size)} label="Compressed size" />
            <Stat value={`${saved.toFixed(0)}%`} label="Saved" />
            <Stat value={`${img.naturalWidth}×${img.naturalHeight}`} label="Dimensions" />
          </div>
          <div className="btn-row">
            <button
              type="button" className="btn" disabled={!result || busy}
              onClick={() => result && downloadBlob(result.blob, `compressed.${ext}`)}
            >
              ⬇ Download compressed image
            </button>
          </div>
          <p className="hint">🔒 Private by design: compression happens in your browser. Your image is never uploaded.</p>
        </>
      )}
    </div>
  );
}

function ImageResizer() {
  const { file, img, previewUrl, picker } = useImageFile();
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [lock, setLock] = useState(true);
  const [format, setFormat] = useState("image/jpeg");

  useEffect(() => {
    if (img) { setWidth(img.naturalWidth); setHeight(img.naturalHeight); }
  }, [img]);

  const ratio = img ? img.naturalWidth / img.naturalHeight : 1;
  const onWidth = (v) => {
    setWidth(v);
    if (lock && num(v) > 0) setHeight(Math.round(num(v) / ratio));
  };
  const onHeight = (v) => {
    setHeight(v);
    if (lock && num(v) > 0) setWidth(Math.round(num(v) * ratio));
  };
  const preset = (scale) => {
    if (!img) return;
    setWidth(Math.max(1, Math.round(img.naturalWidth * scale)));
    setHeight(Math.max(1, Math.round(img.naturalHeight * scale)));
  };

  const download = async () => {
    const w = Math.round(num(width)), h = Math.round(num(height));
    if (!img || !(w > 0) || !(h > 0)) return;
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    if (format === "image/jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await canvasToBlob(canvas, format, 0.92);
    if (blob) {
      const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
      downloadBlob(blob, `resized-${w}x${h}.${ext}`);
    }
  };

  const upscaling = img && (num(width) > img.naturalWidth || num(height) > img.naturalHeight);

  return (
    <div className="widget">
      {picker}
      {img && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="preview-img" src={previewUrl} alt="Original uploaded preview" />
          <p className="hint" style={{ textAlign: "center" }}>
            Original: {img.naturalWidth} × {img.naturalHeight}px · {formatBytes(file.size)}
          </p>
          <div className="row">
            <div className="grow">
              <label className="field-label" htmlFor="rs-width">Width (px)</label>
              <input id="rs-width" type="number" min="1" value={width} onChange={(e) => onWidth(e.target.value)} />
            </div>
            <div className="grow">
              <label className="field-label" htmlFor="rs-height">Height (px)</label>
              <input id="rs-height" type="number" min="1" value={height} onChange={(e) => onHeight(e.target.value)} />
            </div>
            <div className="grow">
              <label className="field-label" htmlFor="rs-format">Format</label>
              <select id="rs-format" value={format} onChange={(e) => setFormat(e.target.value)}>
                <option value="image/jpeg">JPEG</option>
                <option value="image/png">PNG (transparency)</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
          </div>
          <div className="check-row">
            <label><input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} /> Lock aspect ratio</label>
          </div>
          <div className="btn-row">
            <button type="button" className="chip" onClick={() => preset(0.5)}>50% size</button>
            <button type="button" className="chip" onClick={() => preset(0.25)}>25% size</button>
            <button type="button" className="chip" onClick={() => { setWidth(1200); if (lock) setHeight(Math.round(1200 / ratio)); }}>1200px wide</button>
            <button type="button" className="chip" onClick={() => { setWidth(800); if (lock) setHeight(Math.round(800 / ratio)); }}>800px wide</button>
          </div>
          {upscaling && <div className="note-box">⚠️ You are enlarging beyond the original size — the result may look soft or pixelated.</div>}
          <div className="btn-row">
            <button type="button" className="btn" onClick={download} disabled={!(num(width) > 0 && num(height) > 0)}>
              ⬇ Download resized image
            </button>
          </div>
          <p className="hint">🔒 Private by design: resizing happens in your browser. Your image is never uploaded.</p>
        </>
      )}
    </div>
  );
}

/* ───────────────────────── generators ───────────────────────── */

function QrCodeGenerator() {
  const [text, setText] = useState("https://example.com");
  const [size, setSize] = useState(512);
  const [dataUrl, setDataUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!text.trim()) { setDataUrl(""); setError(""); return; }
    let cancelled = false;
    import("qrcode")
      .then((QRCode) => QRCode.toDataURL(text, { width: Number(size), margin: 2, errorCorrectionLevel: "M" }))
      .then((url) => { if (!cancelled) { setDataUrl(url); setError(""); } })
      .catch(() => { if (!cancelled) setError("Text is too long to fit in a QR code. Shorten it and try again."); });
    return () => { cancelled = true; };
  }, [text, size]);

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="qr-input">URL or text</label>
        <textarea id="qr-input" value={text} onChange={(e) => setText(e.target.value)}
          placeholder="https://your-website.com — or Wi-Fi: WIFI:T:WPA;S:NetworkName;P:password;;"
          style={{ minHeight: 90 }} />
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="qr-size">Download size</label>
          <select id="qr-size" value={size} onChange={(e) => setSize(e.target.value)}>
            <option value={256}>256 × 256 px</option>
            <option value={512}>512 × 512 px</option>
            <option value={1024}>1024 × 1024 px (print)</option>
          </select>
        </div>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {dataUrl && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="preview-img" src={dataUrl} alt={`QR code for ${text.slice(0, 60)}`} style={{ width: 260, height: 260 }} />
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <a className="btn" href={dataUrl} download="qr-code.png">⬇ Download PNG</a>
          </div>
          <p className="hint" style={{ textAlign: "center" }}>Static QR code — no watermark, never expires. Test-scan before printing.</p>
        </>
      )}
    </div>
  );
}

function secureRandomInt(min, max) {
  const range = max - min + 1;
  const limit = Math.floor(0xffffffff / range) * range;
  const buf = new Uint32Array(1);
  let v;
  do {
    crypto.getRandomValues(buf);
    v = buf[0];
  } while (v >= limit);
  return min + (v % range);
}

function RandomNumberGenerator() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(1);
  const [unique, setUnique] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");

  const generate = () => {
    setError("");
    const lo = Math.ceil(num(min)), hi = Math.floor(num(max));
    const n = Math.min(1000, Math.max(1, parseInt(count, 10) || 1));
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi < lo) {
      setError("Maximum must be greater than or equal to minimum.");
      return;
    }
    if (unique && n > hi - lo + 1) {
      setError(`Cannot pick ${n} unique numbers from a range of only ${hi - lo + 1}. Widen the range or reduce the count.`);
      return;
    }
    if (unique) {
      const pool = new Set();
      while (pool.size < n) pool.add(secureRandomInt(lo, hi));
      setResults([...pool]);
    } else {
      setResults(Array.from({ length: n }, () => secureRandomInt(lo, hi)));
    }
  };

  return (
    <div className="widget">
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="rng-min">Minimum</label>
          <input id="rng-min" type="number" value={min} onChange={(e) => setMin(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="rng-max">Maximum</label>
          <input id="rng-max" type="number" value={max} onChange={(e) => setMax(e.target.value)} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="rng-count">How many (max 1,000)</label>
          <input id="rng-count" type="number" min="1" max="1000" value={count} onChange={(e) => setCount(e.target.value)} />
        </div>
      </div>
      <div className="check-row">
        <label><input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} /> Unique numbers (no repeats)</label>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={generate}>🎲 Generate</button>
        {results.length > 0 && <CopyButton text={results.join(", ")} label="Copy results" />}
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {results.length > 0 && (
        <div className="output-box" style={{ textAlign: "center", fontSize: results.length === 1 ? "2.4rem" : "1.15rem", fontWeight: 800, maxHeight: 300, overflowY: "auto" }}>
          {results.join(",  ")}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── registry ───────────────────────── */

const WIDGETS = {
  "text-summarizer": TextSummarizer,
  "paraphrasing-tool": ParaphrasingTool,
  "grammar-checker": GrammarChecker,
  "essay-generator": EssayGenerator,
  "word-counter": WordCounter,
  "case-converter": CaseConverter,
  "slug-generator": SlugGenerator,
  "lorem-ipsum-generator": LoremIpsum,
  "remove-duplicate-lines": RemoveDuplicates,
  "text-repeater": TextRepeater,
  "percentage-calculator": PercentageCalculator,
  "age-calculator": AgeCalculator,
  "bmi-calculator": BmiCalculator,
  "loan-emi-calculator": LoanEmiCalculator,
  "discount-calculator": DiscountCalculator,
  "tip-calculator": TipCalculator,
  "compound-interest-calculator": CompoundInterestCalculator,
  "unit-converter": UnitConverter,
  "json-formatter": JsonFormatter,
  "base64-encoder-decoder": Base64Tool,
  "url-encoder-decoder": UrlTool,
  "uuid-generator": UuidGenerator,
  "password-generator": PasswordGenerator,
  "color-converter": ColorConverter,
  "image-compressor": ImageCompressor,
  "image-resizer": ImageResizer,
  "qr-code-generator": QrCodeGenerator,
  "random-number-generator": RandomNumberGenerator,
  ...lazyWidgets,
};

// Localizes the most common widget button labels (Copy, Clear,
// Generate, Calculate, Download, Reset, Result) for non-English
// pages. Tool-specific internal labels stay in English where a
// translation would be ambiguous for technical terms.
function WidgetLocalizer({ locale, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!locale || locale === "en" || !ref.current) return;
    const labels = getUi(locale).widgetLabels || {};
    const translate = (root) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        const trimmed = node.nodeValue.trim();
        if (labels[trimmed]) node.nodeValue = node.nodeValue.replace(trimmed, labels[trimmed]);
        else if (trimmed.startsWith("⧉ ") && labels.Copy)
          node.nodeValue = node.nodeValue.replace("Copy", labels.Copy);
      }
    };
    translate(ref.current);
    const observer = new MutationObserver(() => translate(ref.current));
    observer.observe(ref.current, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [locale]);
  return <div ref={ref}>{children}</div>;
}

export default function ToolWidget({ slug, locale = "en" }) {
  const Widget = WIDGETS[slug];
  if (!Widget) {
    return <div className="note-box">This tool is coming soon.</div>;
  }
  return (
    <WidgetLocalizer locale={locale}>
      <ToolErrorBoundary slug={slug} resetKey={slug}>
        <Widget slug={slug} locale={locale} />
      </ToolErrorBoundary>
    </WidgetLocalizer>
  );
}
