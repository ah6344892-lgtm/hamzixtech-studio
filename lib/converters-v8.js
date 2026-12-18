// ─────────────────────────────────────────────────────────────
// v8 CloudConvert-level converters — single source of truth.
// Tool pages, blog guides, 6-language names/descriptions, format
// hub pages and the shared converter widget all read from here,
// so counts and internal links can never drift apart.
// Everything converts 100% in the visitor's browser: no upload,
// no account, no paid API, no daily limit.
// ─────────────────────────────────────────────────────────────

export const FORMAT_INFO = {
  mp3: { label: "MP3", ext: "mp3", mime: "audio/mpeg", kind: "audio", desc: "the universal compressed audio format that plays on every phone, car stereo and app", use: "music, lectures, voice notes and podcasts" },
  flac: { label: "FLAC", ext: "flac", mime: "audio/flac", kind: "audio", desc: "lossless audio that keeps every detail of the original recording", use: "archiving music and studio-quality listening" },
  ogg: { label: "OGG", ext: "ogg", mime: "audio/ogg", kind: "audio", desc: "an open, royalty-free audio format popular in games and web players", use: "game audio, web streaming and open-source projects" },
  m4a: { label: "M4A", ext: "m4a", mime: "audio/mp4", kind: "audio", desc: "Apple's AAC audio container used by iPhone voice memos and iTunes", use: "iPhone recordings, audiobooks and Apple devices" },
  aac: { label: "AAC", ext: "aac", mime: "audio/aac", kind: "audio", desc: "efficient compressed audio used by YouTube, phones and broadcast", use: "streaming, ringtones and compact voice recordings" },
  opus: { label: "OPUS", ext: "opus", mime: "audio/opus", kind: "audio", desc: "a modern low-bitrate audio codec used by WhatsApp and Discord voice", use: "voice messages, calls and very small audio files" },
  wav: { label: "WAV", ext: "wav", mime: "audio/wav", kind: "audio", desc: "uncompressed studio audio with perfect quality and large files", use: "editing, mastering and sound effects" },
  mkv: { label: "MKV", ext: "mkv", mime: "video/x-matroska", kind: "video", desc: "a flexible video container that can hold multiple audio and subtitle tracks", use: "movies, screen recordings and media libraries" },
  mov: { label: "MOV", ext: "mov", mime: "video/quicktime", kind: "video", desc: "Apple QuickTime video recorded by iPhones and edited on Macs", use: "iPhone videos and professional editing" },
  avi: { label: "AVI", ext: "avi", mime: "video/x-msvideo", kind: "video", desc: "the classic Windows video format, still found in old recordings", use: "legacy videos, CCTV exports and old cameras" },
  mp4: { label: "MP4", ext: "mp4", mime: "video/mp4", kind: "video", desc: "the universal video format that plays everywhere and uploads to every platform", use: "YouTube, WhatsApp, websites and sharing" },
  webm: { label: "WebM", ext: "webm", mime: "video/webm", kind: "video", desc: "Google's open web video format with small file sizes", use: "websites and browser playback" },
  gif: { label: "GIF", ext: "gif", mime: "image/gif", kind: "image", desc: "short looping animations that play without a video player", use: "reactions, memes and tutorials" },
  bmp: { label: "BMP", ext: "bmp", mime: "image/bmp", kind: "image", desc: "an uncompressed Windows bitmap image with very large files", use: "legacy software and raw screenshots" },
  tiff: { label: "TIFF", ext: "tiff", mime: "image/tiff", kind: "image", desc: "a high-quality image format used by scanners and print shops", use: "scanned documents, print and archives" },
  png: { label: "PNG", ext: "png", mime: "image/png", kind: "image", desc: "a lossless image format with transparency support", use: "logos, screenshots, graphics and web design" },
  jpg: { label: "JPG", ext: "jpg", mime: "image/jpeg", kind: "image", desc: "the standard photo format with small files and universal support", use: "photos, websites and sharing" },
  webp: { label: "WebP", ext: "webp", mime: "image/webp", kind: "image", desc: "Google's modern image format, smaller than JPG at the same quality", use: "fast websites and web apps" },
  avif: { label: "AVIF", ext: "avif", mime: "image/avif", kind: "image", desc: "the newest image format with excellent quality at tiny sizes", use: "modern websites and photo delivery" },
  ico: { label: "ICO", ext: "ico", mime: "image/x-icon", kind: "image", desc: "the Windows icon format used for favicons and app icons", use: "website favicons and Windows shortcuts" },
  heic: { label: "HEIC", ext: "heic", mime: "image/heic", kind: "image", desc: "Apple's efficient iPhone photo format", use: "iPhone and iPad photos" },
  svg: { label: "SVG", ext: "svg", mime: "image/svg+xml", kind: "image", desc: "a scalable vector image that stays sharp at any size", use: "logos, icons and illustrations" },
  zip: { label: "ZIP", ext: "zip", mime: "application/zip", kind: "archive", desc: "the universal archive format for bundling and compressing files", use: "sending folders, backups and downloads" },
  rar: { label: "RAR", ext: "rar", mime: "application/vnd.rar", kind: "archive", desc: "a popular compressed archive format, common for large downloads", use: "software, media packs and backups" },
  "7z": { label: "7Z", ext: "7z", mime: "application/x-7z-compressed", kind: "archive", desc: "a high-compression archive format from 7-Zip", use: "maximum compression and large file packs" },
  epub: { label: "EPUB", ext: "epub", mime: "application/epub+zip", kind: "ebook", desc: "the standard e-book format for phones, tablets and e-readers", use: "books, novels and study material" },
  txt: { label: "TXT", ext: "txt", mime: "text/plain", kind: "document", desc: "plain text that opens on literally every device", use: "notes, manuscripts and data exchange" },
  html: { label: "HTML", ext: "html", mime: "text/html", kind: "document", desc: "the language of web pages, readable in any browser", use: "web pages, exports and documentation" },
  pdf: { label: "PDF", ext: "pdf", mime: "application/pdf", kind: "document", desc: "the fixed-layout document format that looks identical everywhere", use: "forms, assignments, contracts and e-books" },
  docx: { label: "DOCX", ext: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", kind: "document", desc: "the Microsoft Word document format", use: "letters, assignments and office documents" },
  rtf: { label: "RTF", ext: "rtf", mime: "application/rtf", kind: "document", desc: "Rich Text Format, an older formatted-document standard", use: "legacy documents and cross-platform text" },
  md: { label: "Markdown", ext: "md", mime: "text/markdown", kind: "document", desc: "lightweight formatted text loved by developers and writers", use: "READMEs, notes and documentation" },
  ttf: { label: "TTF", ext: "ttf", mime: "font/ttf", kind: "font", desc: "TrueType, the classic installable font format", use: "desktop publishing and design" },
  otf: { label: "OTF", ext: "otf", mime: "font/otf", kind: "font", desc: "OpenType, the professional font format with advanced features", use: "design, branding and publishing" },
  woff: { label: "WOFF", ext: "woff", mime: "font/woff", kind: "font", desc: "a compressed web font format for websites", use: "website typography" },
  woff2: { label: "WOFF2", ext: "woff2", mime: "font/woff2", kind: "font", desc: "the smallest, fastest web font format for modern browsers", use: "fast websites and web apps" },
  xlsx: { label: "XLSX", ext: "xlsx", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", kind: "spreadsheet", desc: "the Microsoft Excel spreadsheet format", use: "accounts, marks sheets and business data" },
  csv: { label: "CSV", ext: "csv", mime: "text/csv", kind: "spreadsheet", desc: "comma-separated values, the universal data-exchange format", use: "imports, exports and data analysis" },
  json: { label: "JSON", ext: "json", mime: "application/json", kind: "data", desc: "the standard structured-data format for apps and APIs", use: "APIs, configs and app data" },
};

// [from, to, category, engine, icon]
const PAIRS = [
  // Audio (ffmpeg.wasm)
  ["mp3", "flac", "media-tools", "ffmpeg", "🎵"], ["flac", "mp3", "media-tools", "ffmpeg", "🎵"],
  ["mp3", "ogg", "media-tools", "ffmpeg", "🎵"], ["ogg", "mp3", "media-tools", "ffmpeg", "🎵"],
  ["mp3", "m4a", "media-tools", "ffmpeg", "🎵"], ["m4a", "mp3", "media-tools", "ffmpeg", "🎵"],
  ["wav", "flac", "media-tools", "ffmpeg", "🎵"], ["flac", "wav", "media-tools", "ffmpeg", "🎵"],
  ["mp3", "aac", "media-tools", "ffmpeg", "🎵"], ["aac", "mp3", "media-tools", "ffmpeg", "🎵"],
  ["mp3", "opus", "media-tools", "ffmpeg", "🎵"], ["opus", "mp3", "media-tools", "ffmpeg", "🎵"],
  // Video (ffmpeg.wasm)
  ["mkv", "mp4", "media-tools", "ffmpeg", "🎬"], ["mov", "mp4", "media-tools", "ffmpeg", "🎬"],
  ["avi", "mp4", "media-tools", "ffmpeg", "🎬"], ["mp4", "mkv", "media-tools", "ffmpeg", "🎬"],
  ["mp4", "mov", "media-tools", "ffmpeg", "🎬"], ["mp4", "avi", "media-tools", "ffmpeg", "🎬"],
  // Image (canvas / UTIF)
  ["bmp", "png", "image-tools", "image", "🖼️"], ["bmp", "jpg", "image-tools", "image", "🖼️"],
  ["png", "bmp", "image-tools", "image", "🖼️"], ["jpg", "bmp", "image-tools", "image", "🖼️"],
  ["tiff", "jpg", "image-tools", "image", "🖼️"], ["tiff", "png", "image-tools", "image", "🖼️"],
  ["png", "ico", "image-tools", "image", "⭐"], ["jpg", "avif", "image-tools", "image", "🖼️"],
  ["png", "avif", "image-tools", "image", "🖼️"], ["webp", "jpg", "image-tools", "image", "🖼️"],
  ["webp", "png", "image-tools", "image", "🖼️"],
  // E-book
  ["epub", "pdf", "converters", "epub-pdf", "📚"], ["epub", "txt", "converters", "epub-txt", "📚"],
  ["txt", "epub", "converters", "txt-epub", "📚"], ["html", "epub", "converters", "html-epub", "📚"],
  // Font
  ["ttf", "woff", "developer-tools", "font-woff", "🔤"], ["ttf", "woff2", "developer-tools", "font-woff2", "🔤"],
  ["otf", "woff2", "developer-tools", "font-woff2", "🔤"],
  // Spreadsheet (SheetJS)
  ["xlsx", "csv", "converters", "sheet", "📊"], ["csv", "xlsx", "converters", "sheet", "📊"],
  ["xlsx", "json", "developer-tools", "sheet", "📊"],
  // Document
  ["docx", "txt", "converters", "docx", "📄"], ["docx", "html", "converters", "docx", "📄"],
  ["rtf", "txt", "converters", "rtf", "📄"], ["md", "pdf", "converters", "md-pdf", "📄"],
  ["html", "pdf", "converters", "html-pdf", "📄"],
  // PDF
  ["pdf", "epub", "pdf-tools", "pdf-epub", "📚"], ["pdf", "html", "pdf-tools", "pdf-html", "📄"],
];

// Special (non-pair) tools: slug, name, category, engine, icon, from, to, blurb
const SPECIALS = [
  ["zip-maker", "ZIP Maker", "converters", "zip-make", "🗜️", "zip", "zip", "Bundle files and folders into one compressed ZIP archive"],
  ["zip-extract", "ZIP Extract", "converters", "zip-extract", "📂", "zip", "zip", "Open a ZIP archive and download every file inside it"],
  ["rar-extract", "RAR Extract", "converters", "rar-extract", "📂", "rar", "rar", "Open a RAR archive in your browser and download its files"],
  ["7z-extract", "7Z Extract", "converters", "7z-extract", "📂", "7z", "7z", "Open a 7Z archive in your browser and download its files"],
  ["pdf-redact", "PDF Redact Tool", "pdf-tools", "pdf-redact", "⬛", "pdf", "pdf", "Black out sensitive text, CNIC numbers and signatures in a PDF for good"],
  ["compress-png", "Compress PNG", "image-tools", "compress-png", "🗜️", "png", "png", "Shrink PNG images for websites, forms and portals without visible loss"],
  ["compress-jpg", "Compress JPG", "image-tools", "compress-jpg", "🗜️", "jpg", "jpg", "Shrink JPG photos for WhatsApp, websites and online forms"],
];

export const converterDefs = [
  ...PAIRS.map(([from, to, category, engine, icon]) => ({
    slug: `${from}-to-${to}-converter`,
    name: `${FORMAT_INFO[from].label} to ${FORMAT_INFO[to].label} Converter`,
    category, engine, icon, from, to, pair: true,
  })),
  ...SPECIALS.map(([slug, name, category, engine, icon, from, to, blurb]) => ({
    slug, name, category, engine, icon, from, to, blurb, pair: false,
  })),
];

export const converterBySlug = Object.fromEntries(converterDefs.map((d) => [d.slug, d]));

// Existing pair converters already on the site (for hub pages and
// related-conversion links — no duplicates are created).
export const existingPairs = [
  ["mp3-to-wav-converter", "mp3", "wav"], ["wav-to-mp3-converter", "wav", "mp3"],
  ["mp4-to-mp3-converter", "mp4", "mp3"], ["webm-to-mp4-converter", "webm", "mp4"],
  ["mp4-to-webm-converter", "mp4", "webm"], ["mp4-to-gif-converter", "mp4", "gif"],
  ["gif-to-mp4-converter", "gif", "mp4"], ["png-to-jpg-converter", "png", "jpg"],
  ["jpg-to-png-converter", "jpg", "png"], ["heic-to-jpg-converter", "heic", "jpg"],
  ["svg-to-png-converter", "svg", "png"], ["image-to-pdf-converter", "jpg", "pdf"],
  ["jpg-to-pdf-converter", "jpg", "pdf"], ["pdf-to-jpg-converter", "pdf", "jpg"],
  ["pdf-to-text-converter", "pdf", "txt"], ["pdf-to-word-converter", "pdf", "docx"],
  ["word-to-pdf-converter", "docx", "pdf"], ["csv-to-json-converter", "csv", "json"],
  ["json-to-csv-converter", "json", "csv"], ["markdown-to-html-converter", "md", "html"],
  ["html-to-markdown-converter", "html", "md"], ["image-to-svg-converter", "png", "svg"],
  // The existing WebP Converter works both ways (PNG/JPG → WebP
  // and WebP → PNG/JPG); without these entries the WebP hub had
  // no "convert to WebP" section at all. pairsForFormat dedupes
  // by slug, so the tool still appears once per hub.
  ["webp-converter", "jpg", "webp"], ["webp-converter", "png", "webp"],
].map(([slug, from, to]) => ({ slug, from, to, existing: true }));

export const allPairs = [
  ...converterDefs.filter((d) => d.pair).map((d) => ({ slug: d.slug, from: d.from, to: d.to })),
  // Archive/compress specials join their format hubs too.
  ...converterDefs.filter((d) => !d.pair).map((d) => ({ slug: d.slug, from: d.from, to: d.to, special: true })),
  ...existingPairs,
];

// Format hub pages: /convert/<format>-converter
export const hubFormats = [...new Set(allPairs.flatMap((p) => [p.from, p.to]))]
  .filter((f) => FORMAT_INFO[f])
  .sort();

// Hub sections for one format. Deduped by slug (the bidirectional
// webp-converter is listed for both jpg→webp and png→webp but is
// one tool), and same-format specials (zip-maker, rar-extract,
// compress-png, … where from === to) appear only under "from" —
// previously they were duplicated in both hub sections and in
// the hub's JSON-LD item list.
export const pairsForFormat = (format) => {
  const dedupe = (pairs) => {
    const seen = new Set();
    return pairs.filter((p) => !seen.has(p.slug) && seen.add(p.slug));
  };
  return {
    from: dedupe(allPairs.filter((p) => p.from === format)),
    to: dedupe(allPairs.filter((p) => p.to === format && p.from !== p.to)),
  };
};

export const relatedConversions = (slug, count = 8) => {
  const self = allPairs.find((p) => p.slug === slug);
  if (!self) return [];
  const seen = new Set([slug]);
  const out = [];
  for (const p of allPairs) {
    if (seen.has(p.slug)) continue;
    if (p.from === self.from || p.to === self.to || p.from === self.to || p.to === self.from) {
      seen.add(p.slug);
      out.push(p);
    }
    if (out.length >= count) break;
  }
  if (!out.length) {
    // Lone-format tools (rar-extract, 7z-extract) share their
    // format with no other pair, so the loop above finds
    // nothing and their tool pages showed no related
    // conversions. Fall back to conversions of the same kind
    // (archive → zip-maker / zip-extract / the other extractor).
    const kind = FORMAT_INFO[self.from]?.kind;
    for (const p of allPairs) {
      if (seen.has(p.slug)) continue;
      if (FORMAT_INFO[p.from]?.kind === kind || FORMAT_INFO[p.to]?.kind === kind) {
        seen.add(p.slug);
        out.push(p);
      }
      if (out.length >= count) break;
    }
  }
  return out;
};

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Full tool entry (English) for lib/tools.js.
export function buildToolEntry(def) {
  const F = FORMAT_INFO[def.from];
  const T = FORMAT_INFO[def.to];
  if (!def.pair) {
    return {
      slug: def.slug, name: def.name, category: def.category, icon: def.icon,
      shortDesc: `${def.blurb} — free, private and unlimited in your browser, no sign-up.`,
      keywords: [def.name.toLowerCase(), `${def.name.toLowerCase()} online`, `free ${def.name.toLowerCase()}`, `${F.label.toLowerCase()} tool online`],
      intro: `${def.blurb}. Unlike converter sites that upload your files to a server and stop after a few free conversions a day, this ${def.name} works entirely inside your browser: your files never leave your device, there is no account, no watermark and no daily limit. It is built for ${F.use}, and it works on phone, tablet and computer in six languages.`,
      howTo: [
        `Drop your file${def.engine === "zip-make" ? "s" : ""} into the big box above, or click to choose from your device.`,
        "Check the detected format and adjust any options (quality, size or output) if shown.",
        `Click the ${def.name} button and watch the progress bar.`,
        "Download the result — convert as many files as you like, completely free.",
      ],
      features: [
        "100% private: files are processed in your browser and never uploaded",
        "No sign-up, no watermark and no daily conversion limit",
        "Batch support: add several files and convert them in one go",
        "Works on mobile and desktop, in English, Urdu, Arabic, French, Spanish and Roman Urdu",
      ],
      faqs: [
        { q: `Is this ${def.name} really free?`, a: "Yes — completely free with no account, no credit card and no daily limit. The processing happens on your own device, so there is no server cost to pass on to you." },
        { q: "Are my files uploaded anywhere?", a: "No. Your files stay in your browser tab from start to finish. That makes this tool safe for private documents, CNIC copies, family photos and office files." },
        { q: "What if my file fails?", a: "Check the file is not corrupted or password-protected, and try a smaller file on phones — very large files can exceed browser memory. The error message explains what went wrong." },
      ],
    };
  }
  const lossyNote = ["mp3", "aac", "ogg", "opus", "m4a", "jpg", "avif", "webp"].includes(def.to) && ["flac", "wav", "png", "bmp", "tiff"].includes(def.from)
    ? ` ${T.label} is a compressed format, so the file becomes much smaller with a tiny quality trade-off that most people cannot hear or see.`
    : ["flac", "wav", "png", "bmp"].includes(def.to) && ["mp3", "aac", "ogg", "opus", "m4a", "jpg", "webp"].includes(def.from)
      ? ` Note: converting to ${T.label} cannot restore detail that ${F.label} compression already removed, but it gives you a clean, edit-friendly file.`
      : "";
  return {
    slug: def.slug, name: def.name, category: def.category, icon: def.icon,
    shortDesc: `Convert ${F.label} to ${T.label} free online — unlimited, private, no sign-up, files never uploaded.`,
    keywords: [
      `${F.label.toLowerCase()} to ${T.label.toLowerCase()}`, `convert ${F.label.toLowerCase()} to ${T.label.toLowerCase()} online`,
      `${F.label.toLowerCase()} to ${T.label.toLowerCase()} converter free`, `${F.ext} to ${T.ext}`,
    ],
    intro: `Need to turn a ${F.label} file into ${T.label}? ${F.label} is ${F.desc}, ideal for ${F.use}; ${T.label} is ${T.desc}, ideal for ${T.use}. This free ${def.name} converts right inside your browser — drag your file in, pick quality options if you want them, and download the ${T.label} in seconds.${lossyNote} Unlike sites that upload your files and allow only a few free conversions a day, here there is no upload, no account and no limit.`,
    howTo: [
      `Drop your ${F.label} file into the big box above (or click to choose). The format is detected automatically.`,
      `Confirm the output is ${T.label}, or search and pick a different target format.`,
      "Adjust quality or size options if shown, then click Convert and watch the progress bar.",
      `Download your ${T.label} file. Add more files to convert a whole batch at once.`,
    ],
    features: [
      `Fast ${F.label} → ${T.label} conversion powered by an in-browser engine`,
      "100% private: your file never leaves your device",
      "Batch conversion, quality options and a searchable format picker",
      "Free and unlimited — no sign-up, no watermark, no daily cap",
    ],
    faqs: [
      { q: `How do I convert ${F.label} to ${T.label} for free?`, a: `Drop your ${F.label} file into the box above, keep ${T.label} as the output, click Convert and download. It is free, unlimited and needs no account.` },
      { q: `Is it safe to convert ${F.label} files here?`, a: "Yes. Conversion happens locally in your browser, so private recordings, documents and photos are never uploaded to any server." },
      { q: `Will quality change from ${F.label} to ${T.label}?`, a: lossyNote ? lossyNote.trim() : `The converter uses high-quality settings by default, so your ${T.label} stays as close to the original as the format allows. Use the quality option for smaller files when you need them.` },
    ],
  };
}

// Blog guide data (audience / example / tips / mistakes).
export function buildGuide(def) {
  const F = FORMAT_INFO[def.from];
  const T = FORMAT_INFO[def.to];
  if (!def.pair) {
    return {
      audience: `Anyone who needs to ${def.blurb.charAt(0).toLowerCase() + def.blurb.slice(1)} without installing software or uploading private files — students, office staff, freelancers and shopkeepers.`,
      example: {
        title: `Using the ${def.name} for a real task`,
        input: `A ${F.label} file from a phone or computer (${F.use}).`,
        output: "The finished file downloads in seconds, ready to share on WhatsApp, email or a website.",
        note: "Because everything runs in the browser, the same steps work on a phone with no app installed.",
      },
      tips: [
        "Drag and drop several files at once to save time — batch mode handles them together.",
        "Keep this tab open until the download finishes; closing it stops processing.",
        "On phones, smaller files convert faster and avoid browser memory limits.",
      ],
      mistakes: [
        "Uploading a password-protected or corrupted file and expecting it to open.",
        "Closing the tab mid-conversion, which cancels the job.",
        "Expecting a server upload — there is none, so a very old phone may be slow with huge files.",
      ],
    };
  }
  return {
    audience: `Anyone with a ${F.label} file who needs ${T.label} instead — for ${T.use}. Students, creators, office staff and freelancers who want it free, private and without installing software.`,
    example: {
      title: `Converting ${F.label} to ${T.label} for ${T.use}`,
      input: `A ${F.label} file (${F.desc}).`,
      output: `A clean ${T.label} file ready for ${T.use}, downloaded straight to the device.`,
      note: `The original ${F.label} stays untouched — conversion always creates a new ${T.label} copy.`,
    },
    tips: [
      `Check the output really needs to be ${T.label} — if the destination accepts ${F.label}, keeping the original avoids any quality change.`,
      "Use batch mode for a whole folder of files instead of converting one by one.",
      "Pick the balanced quality option first; only go smaller if the file must fit a strict size limit.",
    ],
    mistakes: [
      `Renaming a file's extension from .${F.ext} to .${T.ext} instead of converting — that corrupts it.`,
      "Converting the same file back and forth repeatedly, which slowly degrades quality.",
      "Closing the tab during conversion on a large file, which cancels the job.",
    ],
  };
}

// Localized names for the special (non-pair) tools, per locale.
const SPECIAL_NAMES = {
  "zip-maker": { ur: "ZIP فائل بنانے والا ٹول", ar: "منشئ ملف ZIP", fr: "Créateur de fichier ZIP", es: "Creador de archivos ZIP", "roman-urdu": "ZIP File Bananay Wala Tool" },
  "zip-extract": { ur: "ZIP فائل کھولنے والا ٹول", ar: "مستخرج ملف ZIP", fr: "Extracteur de fichier ZIP", es: "Extractor de archivos ZIP", "roman-urdu": "ZIP File Kholnay Wala Tool" },
  "rar-extract": { ur: "RAR فائل کھولنے والا ٹول", ar: "مستخرج ملف RAR", fr: "Extracteur de fichier RAR", es: "Extractor de archivos RAR", "roman-urdu": "RAR File Kholnay Wala Tool" },
  "7z-extract": { ur: "7Z فائل کھولنے والا ٹول", ar: "مستخرج ملف 7Z", fr: "Extracteur de fichier 7Z", es: "Extractor de archivos 7Z", "roman-urdu": "7Z File Kholnay Wala Tool" },
  "pdf-redact": { ur: "PDF میں حساس متن چھپانے والا ٹول", ar: "أداة حجب النص في PDF", fr: "Outil de caviardage PDF", es: "Ocultar texto sensible en PDF", "roman-urdu": "PDF Mein Hassas Text Chhupanay Wala Tool" },
  "compress-png": { ur: "PNG تصویر کا سائز کم کرنے والا ٹول", ar: "ضاغط صور PNG", fr: "Compresseur d'images PNG", es: "Compresor de imágenes PNG", "roman-urdu": "PNG Tasveer ka Size Kam Karnay Wala Tool" },
  "compress-jpg": { ur: "JPG تصویر کا سائز کم کرنے والا ٹول", ar: "ضاغط صور JPG", fr: "Compresseur d'images JPG", es: "Compresor de imágenes JPG", "roman-urdu": "JPG Tasveer ka Size Kam Karnay Wala Tool" },
};

// Localized name + description (ur / ar / fr / es / roman-urdu).
export function buildI18n(def) {
  const F = FORMAT_INFO[def.from].label;
  const T = FORMAT_INFO[def.to].label;
  if (!def.pair) {
    const names = SPECIAL_NAMES[def.slug] || {};
    const ur = names.ur || def.name;
    const ar = names.ar || def.name;
    const fr = names.fr || def.name;
    const es = names.es || def.name;
    const roman = names["roman-urdu"] || def.name;
    return {
      ur: { name: ur, desc: `${ur}: مفت، نجی اور لامحدود — فائلیں براؤزر میں ہی پراسیس ہوتی ہیں، اپ لوڈ نہیں ہوتیں، سائن اپ بھی نہیں۔` },
      ar: { name: ar, desc: `${ar}: مجانًا وبخصوصية وبلا حدود — تُعالج الملفات في متصفحك ولا تُرفع أبدًا، وبلا تسجيل.` },
      fr: { name: fr, desc: `${fr} : gratuit, privé et illimité — vos fichiers sont traités dans le navigateur, jamais envoyés, sans inscription.` },
      es: { name: es, desc: `${es}: gratis, privado e ilimitado — tus archivos se procesan en el navegador, nunca se suben, sin registro.` },
      "roman-urdu": { name: roman, desc: `${roman}: muft, niji aur unlimited — files browser mein hi process hoti hain, upload nahi hotin, sign-up bhi nahi.` },
    };
  }
  return {
    ur: { name: `${F} سے ${T} کنورٹر`, desc: `${F} کو ${T} میں مفت تبدیل کریں — لامحدود، نجی، بغیر سائن اپ، فائلیں کبھی اپ لوڈ نہیں ہوتیں۔` },
    ar: { name: `محول ${F} إلى ${T}`, desc: `حوّل ${F} إلى ${T} مجانًا — بلا حدود وبخصوصية وبلا تسجيل، ولا تُرفع ملفاتك أبدًا.` },
    fr: { name: `Convertisseur ${F} en ${T}`, desc: `Convertissez ${F} en ${T} gratuitement — illimité, privé, sans inscription, vos fichiers ne sont jamais envoyés.` },
    es: { name: `Conversor de ${F} a ${T}`, desc: `Convierte ${F} a ${T} gratis — ilimitado, privado, sin registro y tus archivos nunca se suben.` },
    "roman-urdu": { name: `${F} se ${T} Converter`, desc: `${F} ko ${T} mein muft convert karein — unlimited, niji, baghair sign-up, files kabhi upload nahi hotin.` },
  };
}

export { cap };
