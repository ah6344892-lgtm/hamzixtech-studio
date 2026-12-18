"use client";

// ─────────────────────────────────────────────────────────────
// v8 CloudConvert-level converters — one shared professional
// converter UI (big drag-drop, auto-detect, searchable
// convert-to picker, batch, quality options, progress) driving
// in-browser engines: ffmpeg.wasm (audio/video), canvas/UTIF
// (image), JSZip (archive/e-book), SheetJS (spreadsheet),
// mammoth (DOCX), pdf-lib + pdf.js (PDF), manual WOFF encoder.
// Heavy engines load on demand from pinned jsDelivr CDN builds
// (already in the CSP allowlist) or dynamic import — homepage
// JS is untouched. Files NEVER leave the visitor's device.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from "react";
import { converterBySlug, converterDefs, FORMAT_INFO, allPairs } from "@/lib/converters-v8";
import { downloadBlob, formatBytes, copyText } from "./tool-helpers";

// Pinned CDN builds with Subresource Integrity. (Dynamic import()
// engines below — UTIF, 7z-wasm, woff2-encoder, FFmpeg core — cannot
// carry SRI; they stay pinned to exact versions in the CSP-allowed
// jsDelivr origin instead.)
const CDN = {
  jszip: { src: "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js", integrity: "sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG" },
  xlsx: { src: "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js", integrity: "sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw" },
  mammoth: { src: "https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js", integrity: "sha384-/cXAMbzovUIKbBERjPmR3SnPTh8siWr5lsvFYj1Uq4XP0yaJUZJmsh0YXyGv5P0y" },
};
const scriptCache = {};
function loadScript({ src, integrity }) {
  if (!scriptCache[src]) {
    scriptCache[src] = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      if (integrity) { s.integrity = integrity; s.crossOrigin = "anonymous"; }
      s.async = true;
      s.onload = resolve;
      s.onerror = () => { delete scriptCache[src]; reject(new Error("engine failed to load — check your connection and retry")); };
      document.head.appendChild(s);
    });
  }
  return scriptCache[src];
}
const loadJSZip = async () => { await loadScript(CDN.jszip); return window.JSZip; };
const loadXLSX = async () => { await loadScript(CDN.xlsx); return window.XLSX; };
const loadMammoth = async () => { await loadScript(CDN.mammoth); return window.mammoth; };
const loadUTIF = async () => (await import(/* webpackIgnore: true */ "https://cdn.jsdelivr.net/npm/utif2@4.1.0/+esm")).default;

const extOf = (name) => (String(name).split(".").pop() || "").toLowerCase();
const baseOf = (name) => String(name || "file").replace(/\.[^.]+$/, "") || "file";
const sanitizeName = (name) => String(name || "file").replace(/[\\/:*?"<>|]/g, "_").replace(/^\.+/, "").slice(0, 180) || "file";
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Magic-byte sniffing for auto-detect (extension is only a hint).
async function sniff(file) {
  try {
    const buf = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const ascii = (a, b) => String.fromCharCode(...buf.slice(a, b));
    if (ascii(0, 4) === "%PDF") return "pdf";
    if (buf[0] === 0x89 && ascii(1, 4) === "PNG") return "png";
    if (buf[0] === 0xff && buf[1] === 0xd8) return "jpg";
    if (ascii(0, 3) === "GIF") return "gif";
    if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
    if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WAVE") return "wav";
    if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "AVI ") return "avi";
    if (ascii(0, 2) === "BM") return "bmp";
    if ((buf[0] === 0x49 && buf[1] === 0x49 && buf[2] === 0x2a) || (buf[0] === 0x4d && buf[1] === 0x4d && buf[3] === 0x2a)) return "tiff";
    if (ascii(0, 4) === "fLaC") return "flac";
    if (ascii(0, 4) === "OggS") return "ogg";
    if (ascii(0, 3) === "ID3" || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)) return "mp3";
    if (ascii(0, 4) === "Rar!") return "rar";
    if (buf[0] === 0x37 && buf[1] === 0x7a && buf[2] === 0xbc && buf[3] === 0xaf) return "7z";
    if (buf[0] === 0x50 && buf[1] === 0x4b) return "zip";
    if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return "mkv";
    if (ascii(4, 8) === "ftyp") return "mp4";
    if (ascii(0, 4) === "wOFF") return "woff";
    if (ascii(0, 4) === "wOF2") return "woff2";
    if (ascii(0, 4) === "OTTO") return "otf";
    if (buf[0] === 0 && buf[1] === 1 && buf[2] === 0 && buf[3] === 0) return "ttf";
  } catch { /* fall through */ }
  const e = extOf(file.name);
  return FORMAT_INFO[e] ? e : e || "file";
}

/* ── ffmpeg (audio + video) ─────────────────────────────── */
const FFMPEG_CORE = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm";
let ffmpegPromise = null;
async function loadFfmpeg(onProgress) {
  if (!ffmpegPromise) {
    ffmpegPromise = (async () => {
      const { FFmpeg } = await import("@ffmpeg/ffmpeg");
      const { toBlobURL } = await import("@ffmpeg/util");
      const ffmpeg = new FFmpeg();
      if (onProgress) ffmpeg.on("progress", ({ progress }) => {
        if (Number.isFinite(progress)) onProgress(Math.max(0, Math.min(1, progress)));
      });
      await ffmpeg.load({
        coreURL: await toBlobURL(`${FFMPEG_CORE}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${FFMPEG_CORE}/ffmpeg-core.wasm`, "application/wasm"),
      });
      return ffmpeg;
    })().catch((e) => { ffmpegPromise = null; throw e; });
  }
  return ffmpegPromise;
}

function ffmpegArgs(input, output, to, quality) {
  const q = { high: 0, balanced: 1, small: 2 }[quality] ?? 1;
  const audioBitrate = ["256k", "192k", "128k"][q];
  switch (to) {
    case "mp3": return ["-i", input, "-vn", "-c:a", "libmp3lame", "-b:a", audioBitrate, output];
    case "flac": return ["-i", input, "-vn", "-c:a", "flac", output];
    case "wav": return ["-i", input, "-vn", "-c:a", "pcm_s16le", output];
    case "ogg": return ["-i", input, "-vn", "-c:a", "libvorbis", "-b:a", audioBitrate, output];
    case "opus": return ["-i", input, "-vn", "-c:a", "libopus", "-b:a", ["160k", "96k", "64k"][q], output];
    case "m4a": return ["-i", input, "-vn", "-c:a", "aac", "-b:a", audioBitrate, "-movflags", "+faststart", output];
    case "aac": return ["-i", input, "-vn", "-c:a", "aac", "-b:a", audioBitrate, "-f", "adts", output];
    case "mp4": case "mov": case "mkv": {
      const crf = ["18", "23", "28"][q];
      const args = ["-i", input, "-c:v", "libx264", "-preset", "veryfast", "-crf", crf, "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k"];
      if (to !== "mkv") args.push("-movflags", "+faststart");
      return [...args, output];
    }
    case "avi": return ["-i", input, "-c:v", "mpeg4", "-q:v", ["3", "5", "8"][q], "-c:a", "libmp3lame", "-b:a", "160k", output];
    default: throw new Error(`Unsupported output format: ${to}`);
  }
}

async function convertFfmpeg(file, to, quality, onProgress) {
  const ffmpeg = await loadFfmpeg(onProgress);
  const { fetchFile } = await import("@ffmpeg/util");
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const input = `in-${stamp}.${extOf(file.name) || "bin"}`;
  const output = `out-${stamp}.${to}`;
  try {
    await ffmpeg.writeFile(input, await fetchFile(file));
    const code = await ffmpeg.exec(ffmpegArgs(input, output, to, quality));
    if (code !== 0) throw new Error("Conversion failed — the file may use a codec the browser engine cannot read, or be too large for browser memory.");
    const data = await ffmpeg.readFile(output);
    return new Blob([data.buffer], { type: FORMAT_INFO[to]?.mime || "application/octet-stream" });
  } finally {
    await ffmpeg.deleteFile(input).catch(() => {});
    await ffmpeg.deleteFile(output).catch(() => {});
  }
}

/* ── image (canvas / UTIF / manual BMP+ICO) ─────────────── */
async function decodeImage(file) {
  const kind = await sniff(file);
  if (kind === "tiff" || extOf(file.name) === "tif" || extOf(file.name) === "tiff") {
    const UTIF = await loadUTIF();
    const buf = await file.arrayBuffer();
    const ifds = UTIF.decode(buf);
    if (!ifds.length) throw new Error("No image found inside this TIFF file.");
    UTIF.decodeImage(buf, ifds[0]);
    const rgba = UTIF.toRGBA8(ifds[0]);
    const canvas = document.createElement("canvas");
    canvas.width = ifds[0].width; canvas.height = ifds[0].height;
    const ctx = canvas.getContext("2d");
    ctx.putImageData(new ImageData(new Uint8ClampedArray(rgba), canvas.width, canvas.height), 0, 0);
    return canvas;
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("This image could not be read — it may be corrupted or in an unsupported format."));
      i.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    canvas.getContext("2d").drawImage(img, 0, 0);
    return canvas;
  } finally { URL.revokeObjectURL(url); }
}

function encodeBmp(canvas) {
  const { width: w, height: h } = canvas;
  const ctx = canvas.getContext("2d");
  const data = ctx.getImageData(0, 0, w, h).data;
  const rowSize = Math.floor((24 * w + 31) / 32) * 4;
  const fileSize = 54 + rowSize * h;
  const buf = new ArrayBuffer(fileSize);
  const v = new DataView(buf);
  const bytes = new Uint8Array(buf);
  bytes[0] = 0x42; bytes[1] = 0x4d;
  v.setUint32(2, fileSize, true); v.setUint32(10, 54, true);
  v.setUint32(14, 40, true); v.setInt32(18, w, true); v.setInt32(22, h, true);
  v.setUint16(26, 1, true); v.setUint16(28, 24, true);
  v.setUint32(34, rowSize * h, true);
  for (let y = 0; y < h; y++) {
    const srcY = h - 1 - y;
    for (let x = 0; x < w; x++) {
      const si = (srcY * w + x) * 4;
      const di = 54 + y * rowSize + x * 3;
      bytes[di] = data[si + 2]; bytes[di + 1] = data[si + 1]; bytes[di + 2] = data[si];
    }
  }
  return new Blob([buf], { type: "image/bmp" });
}

const canvasBlob = (canvas, type, quality) => new Promise((resolve, reject) =>
  canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Image encoding failed in this browser."))), type, quality));

async function convertImage(file, to, qualityPct, maxWidth) {
  let canvas = await decodeImage(file);
  const targetW = to === "ico" ? 256 : (maxWidth > 0 && canvas.width > maxWidth ? maxWidth : canvas.width);
  if (targetW !== canvas.width || (to === "ico" && canvas.height !== 256)) {
    const scaled = document.createElement("canvas");
    const ratio = to === "ico" ? Math.min(256 / canvas.width, 256 / canvas.height) : targetW / canvas.width;
    scaled.width = Math.max(1, Math.round(canvas.width * ratio));
    scaled.height = Math.max(1, Math.round(canvas.height * ratio));
    if (to === "ico") { // square canvas, centred
      const sq = document.createElement("canvas");
      sq.width = 256; sq.height = 256;
      sq.getContext("2d").drawImage(canvas, (256 - scaled.width) / 2, (256 - scaled.height) / 2, scaled.width, scaled.height);
      canvas = sq;
    } else {
      scaled.getContext("2d").drawImage(canvas, 0, 0, scaled.width, scaled.height);
      canvas = scaled;
    }
  }
  const q = Math.min(1, Math.max(0.1, qualityPct / 100));
  if (to === "bmp") return encodeBmp(canvas);
  if (to === "ico") {
    const png = new Uint8Array(await (await canvasBlob(canvas, "image/png")).arrayBuffer());
    const buf = new ArrayBuffer(22 + png.length);
    const v = new DataView(buf); const bytes = new Uint8Array(buf);
    v.setUint16(2, 1, true); v.setUint16(4, 1, true);
    bytes[6] = 0; bytes[7] = 0; // 256x256
    v.setUint16(10, 1, true); v.setUint16(12, 32, true);
    v.setUint32(14, png.length, true); v.setUint32(18, 22, true);
    bytes.set(png, 22);
    return new Blob([buf], { type: "image/x-icon" });
  }
  const mime = { png: "image/png", jpg: "image/jpeg", webp: "image/webp", avif: "image/avif" }[to];
  if (!mime) throw new Error(`Unsupported image output: ${to}`);
  if (to === "jpg") { // flatten transparency on white
    const flat = document.createElement("canvas");
    flat.width = canvas.width; flat.height = canvas.height;
    const ctx = flat.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, flat.width, flat.height);
    ctx.drawImage(canvas, 0, 0);
    canvas = flat;
  }
  const blob = await canvasBlob(canvas, mime, q);
  if (blob.type !== mime) throw new Error(`This browser cannot encode ${to.toUpperCase()} yet — try Chrome or Edge for AVIF, or pick JPG/PNG/WebP.`);
  return blob;
}

/* ── text / document helpers ────────────────────────────── */
function rtfToText(rtf) {
  let s = String(rtf);
  s = s.replace(/\\'([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
  s = s.replace(/\\u(-?\d+)\??/g, (_, n) => String.fromCharCode(((+n) % 65536 + 65536) % 65536));
  s = s.replace(/\\par[d]?\b/g, "\n").replace(/\\line\b/g, "\n").replace(/\\tab\b/g, "\t");
  s = s.replace(/\{\\(?:fonttbl|colortbl|stylesheet|info|pict|object)[^}]*\}/g, "");
  s = s.replace(/\\[a-z]+-?\d* ?/gi, "").replace(/[{}]/g, "");
  return s.replace(/\n{3,}/g, "\n\n").trim();
}

const stripTagsToText = (html) => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style,iframe,object,embed,link,meta").forEach((n) => n.remove());
  return (doc.body?.innerText || doc.body?.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
};

// Sanitizer for downloadable HTML (DOCX -> HTML). The output file
// must be inert when opened: no script-capable elements, no event
// handlers, no javascript:/vbscript:/data:text/html URLs, no CSS
// expression()/url() tricks — while keeping legitimate document
// markup (headings, tables, lists, links, embedded data:image
// pictures from the DOCX) intact.
function sanitizeHtml(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  // Script-capable / embedding / form / foreign-content elements.
  // svg+math are removed wholesale: their animation/link elements
  // are a classic mutation-XSS route and documents do not need them.
  doc.querySelectorAll(
    "script,style,iframe,object,embed,link,meta,form,base,frame,frameset," +
    "applet,input,button,textarea,select,option,svg,math,template,noscript," +
    "audio,video,source,track,portal,slot,canvas,title"
  ).forEach((n) => n.remove());
  // Strip HTML comments (conditional-comment / parser-differential tricks).
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_COMMENT);
  const comments = [];
  while (walker.nextNode()) comments.push(walker.currentNode);
  comments.forEach((n) => n.remove());

  const URL_ATTRS = new Set([
    "href", "src", "action", "formaction", "xlink:href", "poster",
    "background", "cite", "longdesc", "data", "ping", "manifest",
    "dynsrc", "lowsrc", "usemap", "profile", "xmlns:xlink",
  ]);
  // Browsers ignore ASCII whitespace/control chars inside a scheme
  // ("java\tscript:"), so strip them before checking.
  const compact = (v) => String(v).replace(/[\u0000-\u0020\u007f]/g, "").toLowerCase();
  const isSafeUrl = (el, name, value) => {
    const v = compact(value);
    if (/^(javascript|vbscript|livescript|mocha):/.test(v)) return false;
    if (v.startsWith("data:")) {
      // Only embedded raster images (how mammoth inlines DOCX
      // pictures); data:text/html, data:image/svg+xml etc. are out.
      return el.tagName === "IMG" && name === "src" &&
        /^data:image\/(png|jpe?g|gif|webp|bmp);base64,/.test(v);
    }
    if (/^(file|blob|about|view-source):/.test(v)) return false;
    return true; // http(s), mailto, tel, #fragment, relative paths
  };
  const isSafeStyle = (value) =>
    !/(expression\s*\(|javascript:|vbscript:|url\s*\(|behavior\s*:|-moz-binding|@import)/i
      .test(compact(value));

  doc.querySelectorAll("*").forEach((el) => {
    [...el.attributes].forEach((a) => {
      const name = a.name.toLowerCase();
      if (
        name.startsWith("on") ||              // onclick, onerror, ...
        name === "srcdoc" || name === "sandbox" ||
        name === "formaction" || name === "xlink:href" ||
        (URL_ATTRS.has(name) && !isSafeUrl(el, name, a.value)) ||
        (name === "style" && !isSafeStyle(a.value))
      ) {
        el.removeAttribute(a.name);
      }
    });
    // Links opening a new tab must not get window.opener access.
    if (el.tagName === "A" && el.getAttribute("target") === "_blank") {
      el.setAttribute("rel", "noopener noreferrer");
    }
  });
  return doc.body.innerHTML;
}

// Wrap text into a clean multi-page PDF with pdf-lib.
async function textToPdf(title, blocks) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const clean = (s) => String(s).replace(/[^\x20-\x7E\u00A0-\u00FF\n]/g, "").replace(/\u00A0/g, " ");
  let page = pdf.addPage([595, 842]);
  let y = 790;
  const newPage = () => { page = pdf.addPage([595, 842]); y = 790; };
  const drawWrapped = (text, size, f, gapAfter = 8) => {
    const maxW = 495;
    for (const para of clean(text).split("\n")) {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) { y -= size * 0.8; continue; }
      let line = "";
      const flush = () => {
        if (y < 60) newPage();
        page.drawText(line, { x: 50, y, size, font: f, color: rgb(0.1, 0.1, 0.15) });
        y -= size * 1.45; line = "";
      };
      for (const w of words) {
        const trial = line ? `${line} ${w}` : w;
        if (f.widthOfTextAtSize(trial, size) > maxW && line) { flush(); line = w; } else line = trial;
      }
      if (line) flush();
    }
    y -= gapAfter;
  };
  if (title) drawWrapped(title, 20, bold, 14);
  for (const b of blocks) {
    if (b.type === "h1") drawWrapped(b.text, 17, bold, 10);
    else if (b.type === "h2") drawWrapped(b.text, 14, bold, 8);
    else if (b.type === "h3") drawWrapped(b.text, 12, bold, 6);
    else drawWrapped(b.text, 11, font, 8);
  }
  const bytes = await pdf.save();
  return new Blob([bytes], { type: "application/pdf" });
}

function markdownBlocks(md) {
  const blocks = [];
  for (const raw of String(md).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || /^---+$/.test(line)) continue;
    const cleanInline = (s) => s.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/^>\s?/, "");
    if (line.startsWith("### ")) blocks.push({ type: "h3", text: cleanInline(line.slice(4)) });
    else if (line.startsWith("## ")) blocks.push({ type: "h2", text: cleanInline(line.slice(3)) });
    else if (line.startsWith("# ")) blocks.push({ type: "h1", text: cleanInline(line.slice(2)) });
    else if (/^[-*]\s/.test(line)) blocks.push({ type: "p", text: `• ${cleanInline(line.slice(2))}` });
    else if (/^\d+\.\s/.test(line)) blocks.push({ type: "p", text: cleanInline(line) });
    else blocks.push({ type: "p", text: cleanInline(line) });
  }
  return blocks;
}

function htmlBlocks(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style,iframe,object,embed").forEach((n) => n.remove());
  const blocks = [];
  const title = doc.querySelector("title")?.textContent?.trim();
  doc.body?.querySelectorAll("h1,h2,h3,h4,p,li,blockquote,pre").forEach((el) => {
    const text = el.textContent.replace(/\s+/g, " ").trim();
    if (!text) return;
    const tag = el.tagName.toLowerCase();
    blocks.push({ type: tag.startsWith("h") ? tag.slice(0, 2) : "p", text: tag === "li" ? `• ${text}` : text });
  });
  if (!blocks.length) blocks.push({ type: "p", text: stripTagsToText(html) });
  return { title, blocks };
}

/* ── EPUB ───────────────────────────────────────────────── */
async function readEpubChapters(file) {
  const JSZip = await loadJSZip();
  const zip = await JSZip.loadAsync(file);
  const containerFile = zip.file("META-INF/container.xml");
  if (!containerFile) throw new Error("This is not a valid EPUB file (container missing).");
  const container = new DOMParser().parseFromString(await containerFile.async("text"), "application/xml");
  const opfPath = container.querySelector("rootfile")?.getAttribute("full-path");
  if (!opfPath || !zip.file(opfPath)) throw new Error("This EPUB's package file could not be found.");
  const opf = new DOMParser().parseFromString(await zip.file(opfPath).async("text"), "application/xml");
  const title = opf.getElementsByTagName("dc:title")[0]?.textContent?.trim() || baseOf(file.name);
  const manifest = {};
  opf.querySelectorAll("manifest item").forEach((item) => { manifest[item.getAttribute("id")] = item.getAttribute("href"); });
  const baseDir = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/") + 1) : "";
  const chapters = [];
  const spine = [...opf.querySelectorAll("spine itemref")];
  for (const ref of spine.slice(0, 500)) {
    const href = manifest[ref.getAttribute("idref")];
    if (!href) continue;
    const entry = zip.file(baseDir + decodeURIComponent(href.split("#")[0]));
    if (!entry) continue;
    const html = await entry.async("text");
    const text = stripTagsToText(html);
    if (text) chapters.push({ title: text.split("\n")[0].slice(0, 80), text });
  }
  if (!chapters.length) throw new Error("No readable chapters found in this EPUB (it may be DRM-protected).");
  return { title, chapters };
}

async function makeEpub(title, chapters) {
  const JSZip = await loadJSZip();
  const zip = new JSZip();
  zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
  zip.file("META-INF/container.xml", `<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`);
  const items = chapters.map((_, i) => `<item id="ch${i}" href="ch${i}.xhtml" media-type="application/xhtml+xml"/>`).join("");
  const refs = chapters.map((_, i) => `<itemref idref="ch${i}"/>`).join("");
  zip.file("OEBPS/content.opf", `<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" unique-identifier="bookid" version="3.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bookid">urn:uuid:${crypto.randomUUID ? crypto.randomUUID() : Date.now()}</dc:identifier><dc:title>${escapeHtml(title)}</dc:title><dc:language>en</dc:language><meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/, "Z")}</meta></metadata><manifest>${items}<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/></manifest><spine>${refs}</spine></package>`);
  zip.file("OEBPS/nav.xhtml", `<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><ol>${chapters.map((c, i) => `<li><a href="ch${i}.xhtml">${escapeHtml(c.title)}</a></li>`).join("")}</ol></nav></body></html>`);
  chapters.forEach((c, i) => {
    const paras = c.text.split(/\n{2,}/).map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`).join("");
    zip.file(`OEBPS/ch${i}.xhtml`, `<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>${escapeHtml(c.title)}</title></head><body><h1>${escapeHtml(c.title)}</h1>${paras}</body></html>`);
  });
  return zip.generateAsync({ type: "blob", mimeType: "application/epub+zip" });
}

/* ── PDF text extraction ────────────────────────────────── */
async function pdfPagesText(file) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages = [];
  for (let i = 1; i <= Math.min(doc.numPages, 1000); i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    let text = "";
    for (const item of content.items) {
      text += item.str + (item.hasEOL ? "\n" : " ");
    }
    pages.push(text.replace(/[ \t]+\n/g, "\n").trim());
  }
  return pages;
}

/* ── font WOFF (manual encoder) ─────────────────────────── */
async function ttfToWoff(file) {
  const buf = await file.arrayBuffer();
  const v = new DataView(buf);
  const numTables = v.getUint16(4);
  if (numTables < 1 || numTables > 200 || buf.byteLength < 12 + numTables * 16) throw new Error("This font file could not be read.");
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const off = 12 + i * 16;
    const tag = String.fromCharCode(v.getUint8(off), v.getUint8(off + 1), v.getUint8(off + 2), v.getUint8(off + 3));
    tables.push({ tag, checkSum: v.getUint32(off + 4), offset: v.getUint32(off + 8), length: v.getUint32(off + 12) });
  }
  const compress = async (bytes) => {
    if (typeof CompressionStream === "undefined") return bytes;
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  };
  let dataOffset = 44 + numTables * 20;
  const entries = [];
  for (const t of tables) {
    const raw = new Uint8Array(buf, t.offset, t.length);
    let comp = await compress(raw);
    if (comp.length >= raw.length) comp = raw;
    entries.push({ ...t, comp, offset: dataOffset });
    dataOffset += comp.length + ((4 - (comp.length % 4)) % 4);
  }
  const out = new ArrayBuffer(dataOffset);
  const ov = new DataView(out);
  const ob = new Uint8Array(out);
  ob.set([0x77, 0x4f, 0x46, 0x46], 0); // wOFF
  ov.setUint32(4, v.getUint32(0)); // flavor
  ov.setUint32(8, dataOffset);
  ov.setUint16(12, numTables);
  ov.setUint16(14, 0);
  ov.setUint32(16, buf.byteLength);
  ov.setUint16(20, 1); ov.setUint16(22, 0); // version
  entries.forEach((e, i) => {
    const off = 44 + i * 20;
    for (let j = 0; j < 4; j++) ob[off + j] = e.tag.charCodeAt(j);
    ov.setUint32(off + 4, e.offset);
    ov.setUint32(off + 8, e.comp.length);
    ov.setUint32(off + 12, e.length);
    ov.setUint32(off + 16, e.checkSum);
    ob.set(e.comp, e.offset);
  });
  return new Blob([out], { type: "font/woff" });
}

/* ── archive ────────────────────────────────────────────── */
const MAX_ENTRIES = 2000;
const MAX_UNCOMPRESSED = 500 * 1024 * 1024;

async function zipMake(files, quality) {
  const JSZip = await loadJSZip();
  const zip = new JSZip();
  for (const f of files) zip.file(sanitizeName(f.name), f);
  return zip.generateAsync({
    type: "blob", compression: "DEFLATE",
    compressionOptions: { level: quality === "small" ? 9 : quality === "high" ? 1 : 6 },
  });
}

async function zipExtract(file) {
  const JSZip = await loadJSZip();
  const zip = await JSZip.loadAsync(file);
  const entries = Object.values(zip.files).filter((e) => !e.dir);
  if (entries.length > MAX_ENTRIES) throw new Error(`This archive has ${entries.length} files — the browser limit here is ${MAX_ENTRIES}.`);
  const out = [];
  let total = 0;
  for (const entry of entries) {
    const blob = await entry.async("blob");
    total += blob.size;
    if (total > MAX_UNCOMPRESSED) throw new Error("This archive expands beyond 500 MB, which is too much for browser memory.");
    out.push({ blob, filename: sanitizeName(entry.name.split("/").pop()) });
  }
  if (!out.length) throw new Error("This ZIP archive is empty.");
  return out;
}

// RAR / 7Z via 7z-wasm (7-Zip 24.09, pinned CDN) in a blob
// worker. Handles RAR4/RAR5 and 7Z; the archive never uploads.
// Success is judged by 7-Zip's own "Everything is Ok" output —
// its throw/no-throw signalling is unreliable for bad archives.
async function archiveExtract(file) {
  const data = await file.arrayBuffer();
  const workerSrc = `
    self.onmessage = async (e) => {
      const { name, data } = e.data;
      try {
        const { default: SevenZip } = await import('https://cdn.jsdelivr.net/npm/7z-wasm@1.2.0/7zz.es6.js');
        const lines = [];
        const sz = await SevenZip({
          locateFile: (p) => 'https://cdn.jsdelivr.net/npm/7z-wasm@1.2.0/' + p,
          print: (s) => lines.push(s), printErr: (s) => lines.push(s),
          stdin: () => null,
        });
        sz.FS.mkdir('/in'); sz.FS.mkdir('/out');
        sz.FS.writeFile('/in/' + name, new Uint8Array(data));
        try { sz.callMain(['x', '-y', '-o/out', '/in/' + name]); } catch (err) { /* judged by output below */ }
        const ok = lines.some((l) => l.includes('Everything is Ok'));
        const entries = [];
        const walk = (dir) => {
          for (const entry of sz.FS.readdir(dir)) {
            if (entry === '.' || entry === '..') continue;
            const path = dir + '/' + entry;
            if (sz.FS.isDir(sz.FS.stat(path).mode)) walk(path);
            else entries.push({ name: entry, data: sz.FS.readFile(path) });
          }
        };
        if (ok) walk('/out');
        self.postMessage({ ok, entries, log: lines.join('\\n').slice(-500) },
          entries.map((en) => en.data.buffer));
      } catch (err) {
        self.postMessage({ ok: false, entries: [], log: String(err && err.message || err) });
      }
    };`;
  const worker = new Worker(URL.createObjectURL(new Blob([workerSrc], { type: "text/javascript" })), { type: "module" });
  try {
    const result = await new Promise((resolve, reject) => {
      worker.onmessage = (e) => resolve(e.data);
      worker.onerror = (e) => reject(new Error(e.message || "archive engine failed"));
      worker.postMessage({ name: sanitizeName(file.name), data }, [data]);
    });
    if (!result.ok || !result.entries.length) {
      throw new Error("No files could be extracted — the archive may be password-protected, corrupted, or one part of a multi-volume set.");
    }
    if (result.entries.length > MAX_ENTRIES) throw new Error(`This archive has too many files (limit ${MAX_ENTRIES}).`);
    let total = 0;
    const out = result.entries.map((en) => {
      total += en.data.byteLength;
      return { blob: new Blob([en.data]), filename: sanitizeName(en.name) };
    });
    if (total > MAX_UNCOMPRESSED) throw new Error("This archive expands beyond 500 MB, which is too much for browser memory.");
    return out;
  } finally {
    worker.terminate();
  }
}

/* ── spreadsheet / docx ─────────────────────────────────── */
async function convertSheet(file, from, to) {
  const XLSX = await loadXLSX();
  let wb;
  if (from === "csv") {
    wb = XLSX.read(await file.text(), { type: "string" });
  } else {
    wb = XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: "array" });
  }
  const sheetName = wb.SheetNames[0];
  if (!sheetName) throw new Error("No sheet found in this file.");
  const sheet = wb.Sheets[sheetName];
  if (to === "csv") return new Blob([XLSX.utils.sheet_to_csv(sheet)], { type: "text/csv;charset=utf-8" });
  if (to === "json") return new Blob([JSON.stringify(XLSX.utils.sheet_to_json(sheet, { defval: "" }), null, 2)], { type: "application/json" });
  if (to === "xlsx") {
    const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    return new Blob([out], { type: FORMAT_INFO.xlsx.mime });
  }
  throw new Error(`Unsupported spreadsheet output: ${to}`);
}

async function convertDocx(file, to) {
  const mammoth = await loadMammoth();
  const arrayBuffer = await file.arrayBuffer();
  if (to === "txt") {
    const { value } = await mammoth.extractRawText({ arrayBuffer });
    return new Blob([value], { type: "text/plain;charset=utf-8" });
  }
  const { value } = await mammoth.convertToHtml({ arrayBuffer });
  const html = `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(baseOf(file.name))}</title></head><body>\n${sanitizeHtml(value)}\n</body></html>`;
  return new Blob([html], { type: "text/html;charset=utf-8" });
}

/* ── generic dispatch ───────────────────────────────────── */
async function convertOne(file, def, to, opts, onProgress) {
  const from = def.from;
  const kind = (f) => FORMAT_INFO[f]?.kind;
  if (def.engine === "zip-make") return [{ blob: await zipMake(opts.allFiles, opts.quality), filename: "hamzixtech-studio-archive.zip" }];
  if (def.engine === "zip-extract") return zipExtract(file);
  if (def.engine === "rar-extract" || def.engine === "7z-extract") return archiveExtract(file);
  if (def.engine === "compress-png" || def.engine === "compress-jpg") {
    const target = def.engine === "compress-png" ? "png" : "jpg";
    const blob = await convertImage(file, target, opts.qualityPct, opts.maxWidth);
    const best = blob.size < file.size || opts.maxWidth > 0 ? blob : file;
    return [{ blob: best, filename: `${baseOf(file.name)}-compressed.${target}`, note: `${formatBytes(file.size)} → ${formatBytes(best.size)}` }];
  }
  let blob;
  if ((kind(from) === "audio" || kind(from) === "video") && (kind(to) === "audio" || kind(to) === "video")) {
    blob = await convertFfmpeg(file, to, opts.quality, onProgress);
  } else if (kind(from) === "image" && kind(to) === "image") {
    blob = await convertImage(file, to, opts.qualityPct, opts.maxWidth);
  } else if (from === "epub" && to === "txt") {
    const { title, chapters } = await readEpubChapters(file);
    blob = new Blob([`${title}\n\n${chapters.map((c) => c.text).join("\n\n")}`], { type: "text/plain;charset=utf-8" });
  } else if (from === "epub" && to === "pdf") {
    const { title, chapters } = await readEpubChapters(file);
    blob = await textToPdf(title, chapters.flatMap((c) => [{ type: "h2", text: c.title }, { type: "p", text: c.text }]));
  } else if ((from === "txt" || from === "html") && to === "epub") {
    const raw = await file.text();
    const text = from === "html" ? stripTagsToText(raw) : raw;
    const title = baseOf(file.name).replace(/[-_]+/g, " ");
    const parts = text.split(/\n{2,}/).filter(Boolean);
    const chapters = [];
    for (let i = 0; i < parts.length; i += 40) {
      chapters.push({ title: parts[i].slice(0, 60) || `Chapter ${chapters.length + 1}`, text: parts.slice(i, i + 40).join("\n\n") });
    }
    if (!chapters.length) throw new Error("This file appears to be empty.");
    blob = await makeEpub(title, chapters);
  } else if (kind(from) === "font" && to === "woff") {
    blob = await ttfToWoff(file);
  } else if (kind(from) === "font" && to === "woff2") {
    blob = await fontToWoff2(file);
  } else if (["xlsx", "csv"].includes(from) && ["xlsx", "csv", "json"].includes(to)) {
    blob = await convertSheet(file, from, to);
  } else if (from === "docx") {
    blob = await convertDocx(file, to);
  } else if (from === "rtf" && to === "txt") {
    blob = new Blob([rtfToText(await file.text())], { type: "text/plain;charset=utf-8" });
  } else if (from === "md" && to === "pdf") {
    blob = await textToPdf("", markdownBlocks(await file.text()));
  } else if (from === "html" && to === "pdf") {
    const { title, blocks } = htmlBlocks(await file.text());
    blob = await textToPdf(title || "", blocks);
  } else if (from === "pdf" && to === "html") {
    const pages = await pdfPagesText(file);
    const body = pages.map((p, i) => `<section><h2>Page ${i + 1}</h2>${p.split(/\n{2,}/).map((para) => `<p>${escapeHtml(para).replace(/\n/g, "<br/>")}</p>`).join("")}</section>`).join("\n");
    blob = new Blob([`<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(baseOf(file.name))}</title></head><body>\n${body}\n</body></html>`], { type: "text/html;charset=utf-8" });
  } else if (from === "pdf" && to === "epub") {
    const pages = await pdfPagesText(file);
    const chapters = pages.map((p, i) => ({ title: `Page ${i + 1}`, text: p })).filter((c) => c.text);
    if (!chapters.length) throw new Error("No extractable text in this PDF — it may be scanned images. Try our OCR tool first.");
    blob = await makeEpub(baseOf(file.name).replace(/[-_]+/g, " "), chapters);
  } else {
    throw new Error(`Converting ${FORMAT_INFO[from]?.label || from} to ${FORMAT_INFO[to]?.label || to} is not supported here.`);
  }
  return [{ blob, filename: `${baseOf(file.name)}.${FORMAT_INFO[to]?.ext || to}` }];
}

// WOFF2 via woff2-encoder wasm (pinned CDN, loaded on demand).
async function fontToWoff2(file) {
  const mod = await import(/* webpackIgnore: true */ "https://cdn.jsdelivr.net/npm/woff2-encoder@2.0.0/dist/index.js").catch(() => null);
  const compress = mod?.compress || mod?.default?.compress;
  if (!compress) throw new Error("WOFF2 engine failed to load — check your connection and retry, or use the TTF to WOFF converter.");
  const input = new Uint8Array(await file.arrayBuffer());
  const output = await compress(input);
  const bytes = output instanceof Uint8Array ? output : new Uint8Array(output);
  if (!bytes.length || String.fromCharCode(...bytes.slice(0, 4)) !== "wOF2") throw new Error("WOFF2 conversion failed for this font.");
  return new Blob([bytes], { type: "font/woff2" });
}

/* ── Try Sample generators ──────────────────────────────── */
async function makeSample(def) {
  const kind = FORMAT_INFO[def.from]?.kind;
  if (def.engine === "zip-make") {
    return [new File(["Hello from HamzixTech Studio!\n"], "hello.txt", { type: "text/plain" }),
            new File(["Second sample file.\n"], "notes.txt", { type: "text/plain" })];
  }
  if (def.engine === "zip-extract") {
    const blob = await zipMake([new File(["Sample inside the ZIP.\n"], "sample.txt")], "balanced");
    return [new File([blob], "sample.zip", { type: "application/zip" })];
  }
  if (kind === "image" || def.engine.startsWith("compress")) {
    const canvas = document.createElement("canvas");
    canvas.width = 640; canvas.height = 400;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 640, 400);
    grad.addColorStop(0, "#4f46e5"); grad.addColorStop(1, "#06b6d4");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 640, 400);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 42px sans-serif";
    ctx.fillText("HamzixTech Studio", 60, 200);
    if (def.from === "bmp") return [new File([encodeBmp(canvas)], "sample.bmp", { type: "image/bmp" })];
    const blob = await canvasBlob(canvas, def.from === "jpg" ? "image/jpeg" : def.from === "webp" ? "image/webp" : "image/png", 0.92);
    return [new File([blob], `sample.${def.from}`, { type: blob.type })];
  }
  if (kind === "audio") {
    // 2-second sine tone as WAV; ffmpeg sniffs content, so the
    // sample works whatever the source extension claims.
    const rate = 44100, secs = 2, n = rate * secs;
    const buf = new ArrayBuffer(44 + n * 2);
    const v = new DataView(buf);
    const wstr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    wstr(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); wstr(8, "WAVEfmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); wstr(36, "data");
    v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.sin((2 * Math.PI * 440 * i) / rate) * 12000, true);
    return [new File([buf], `sample-tone.${def.from}`, { type: "audio/wav" })];
  }
  if (def.from === "txt") return [new File(["Chapter One\n\nIt was a bright morning in Taunsa. This sample book shows how text becomes a proper EPUB e-book.\n\nChapter Two\n\nThe converter keeps your paragraphs and builds a table of contents automatically.\n"], "sample-book.txt", { type: "text/plain" })];
  if (def.from === "html") return [new File(["<!DOCTYPE html><html><head><title>Sample Page</title></head><body><h1>Sample Heading</h1><p>This is a sample HTML page from HamzixTech Studio.</p><h2>Second Section</h2><p>Headings and paragraphs are preserved in the output.</p></body></html>"], "sample.html", { type: "text/html" })];
  if (def.from === "md") return [new File(["# Sample Document\n\nThis **Markdown** sample becomes a clean PDF.\n\n## Points\n\n- First point\n- Second point\n"], "sample.md", { type: "text/markdown" })];
  if (def.from === "rtf") return [new File(["{\\rtf1\\ansi Hello from a sample RTF document.\\par Second line here.}"], "sample.rtf", { type: "application/rtf" })];
  if (def.from === "csv") return [new File(["Name,City,Score\nAli,Taunsa,92\nFatima,Lahore,88\nUsman,Karachi,95\n"], "sample.csv", { type: "text/csv" })];
  if (def.from === "epub") {
    const blob = await makeEpub("Sample Book", [{ title: "Chapter One", text: "It was a bright morning. This sample EPUB was created by HamzixTech Studio to test the converter." }]);
    return [new File([blob], "sample-book.epub", { type: "application/epub+zip" })];
  }
  if (def.from === "pdf") {
    const blob = await textToPdf("Sample Document", [
      { type: "p", text: "This sample PDF was generated by HamzixTech Studio. It contains a fake CNIC number 35202-1234567-1 and a signature line for redaction practice." },
      { type: "p", text: "Second paragraph with more text so the converter has something real to extract." },
    ]);
    return [new File([blob], "sample.pdf", { type: "application/pdf" })];
  }
  if (def.from === "docx") {
    const JSZip = await loadJSZip();
    const zip = new JSZip();
    zip.file("[Content_Types].xml", `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`);
    zip.file("_rels/.rels", `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
    zip.file("word/document.xml", `<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Sample Word document from HamzixTech Studio.</w:t></w:r></w:p><w:p><w:r><w:t>Second paragraph for conversion testing.</w:t></w:r></w:p></w:body></w:document>`);
    const blob = await zip.generateAsync({ type: "blob" });
    return [new File([blob], "sample.docx", { type: FORMAT_INFO.docx.mime })];
  }
  if (def.from === "xlsx") {
    const XLSX = await loadXLSX();
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Name", "City", "Score"], ["Ali", "Taunsa", 92], ["Fatima", "Lahore", 88]]), "Sheet1");
    const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    return [new File([out], "sample.xlsx", { type: FORMAT_INFO.xlsx.mime })];
  }
  if (kind === "video") {
    // Record a 1.5s animated canvas clip (WebM content; ffmpeg
    // sniffs the real format whatever the extension claims).
    if (typeof MediaRecorder === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 320; canvas.height = 240;
    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(15);
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    const done = new Promise((resolve) => { recorder.onstop = resolve; });
    recorder.start();
    const start = performance.now();
    await new Promise((resolve) => {
      const tick = () => {
        const t = (performance.now() - start) / 1000;
        ctx.fillStyle = `hsl(${(t * 120) % 360}, 80%, 55%)`;
        ctx.fillRect(0, 0, 320, 240);
        ctx.fillStyle = "#fff"; ctx.font = "bold 24px sans-serif";
        ctx.fillText("HamzixTech", 70, 130);
        if (t < 1.5) requestAnimationFrame(tick); else resolve();
      };
      tick();
    });
    recorder.stop();
    await done;
    return [new File([new Blob(chunks, { type: "video/webm" })], `sample-video.${def.from}`, { type: "video/webm" })];
  }
  if (kind === "font") {
    const res = await fetch("https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans.ttf");
    if (!res.ok) return null;
    const blob = await res.blob();
    return [new File([blob], `DejaVuSans.${def.from}`, { type: FORMAT_INFO[def.from].mime })];
  }
  return null;
}

/* ── PDF Redact (draw black boxes, burn into page images) ── */
function PdfRedact() {
  const [file, setFile] = useState(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [boxes, setBoxes] = useState({}); // page -> [{x,y,w,h}] normalized
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const canvasRef = useRef(null);
  const docRef = useRef(null);
  const dragRef = useRef(null);
  const inputRef = useRef(null);

  const renderPage = async (doc, num) => {
    const page = await doc.getPage(num);
    const viewport = page.getViewport({ scale: 1.6 });
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = viewport.width; canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
  };

  const onPick = async (picked) => {
    setError(""); setResult(null); setBoxes({});
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const doc = await pdfjs.getDocument({ data: new Uint8Array(await picked.arrayBuffer()) }).promise;
      docRef.current = doc;
      setFile(picked); setNumPages(doc.numPages); setPageNum(1);
    } catch { setError("This PDF could not be opened — it may be corrupted or password-protected."); }
  };

  useEffect(() => {
    if (file && docRef.current) renderPage(docRef.current, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  const goto = async (num) => {
    const n = Math.min(Math.max(1, num), numPages);
    setPageNum(n);
    await renderPage(docRef.current, n);
  };

  const pos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const cx = (e.touches ? e.touches[0].clientX : e.clientX);
    const cy = (e.touches ? e.touches[0].clientY : e.clientY);
    return { x: (cx - rect.left) / rect.width, y: (cy - rect.top) / rect.height };
  };

  const apply = async () => {
    if (!docRef.current) return;
    setBusy(true); setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const out = await PDFDocument.create();
      for (let i = 1; i <= numPages; i++) {
        const page = await docRef.current.getPage(i);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width; canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        await page.render({ canvasContext: ctx, viewport }).promise;
        ctx.fillStyle = "#000";
        for (const b of boxes[i] || []) ctx.fillRect(b.x * canvas.width, b.y * canvas.height, b.w * canvas.width, b.h * canvas.height);
        const jpg = await canvasBlob(canvas, "image/jpeg", 0.92);
        const img = await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
        const p = out.addPage([viewport.width / 2, viewport.height / 2]);
        p.drawImage(img, { x: 0, y: 0, width: viewport.width / 2, height: viewport.height / 2 });
      }
      const blob = new Blob([await out.save()], { type: "application/pdf" });
      const filename = `${baseOf(file.name)}-redacted.pdf`;
      setResult({ blob, filename });
      downloadBlob(blob, filename);
    } catch { setError("Redaction failed — try a smaller PDF."); }
    setBusy(false);
  };

  const pageBoxes = boxes[pageNum] || [];
  const totalBoxes = Object.values(boxes).reduce((a, b) => a + b.length, 0);

  return (
    <div className="widget converter-widget">
      <div className="drop-zone converter-drop" role="button" tabIndex={0} aria-label="Choose a PDF to redact"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) onPick(f); }}>
        <div className="converter-drop-icon" aria-hidden="true">⬛</div>
        <strong>{file ? file.name : "Choose a PDF to redact"}</strong>
        <div className="hint">Drag &amp; drop or click. Your PDF never leaves your device.</div>
        <input ref={inputRef} type="file" accept="application/pdf,.pdf" hidden
          onChange={(e) => { if (e.target.files[0]) onPick(e.target.files[0]); e.target.value = ""; }} />
      </div>
      {!file && (
        <div className="btn-row">
          <button type="button" className="btn secondary" onClick={async () => {
            const sample = await makeSample(converterBySlug["pdf-redact"]);
            if (sample) onPick(sample[0]);
          }}>✨ Try Sample</button>
        </div>
      )}
      {file && (
        <>
          <p className="hint">Draw black boxes over sensitive text with your mouse or finger. Boxes are burned into the page image, so the hidden text cannot be copied back out. Note: redacted pages become images (text is no longer selectable).</p>
          <div className="converter-redact-wrap">
            <canvas ref={canvasRef} className="converter-redact-canvas"
              onMouseDown={(e) => { dragRef.current = pos(e); }}
              onMouseUp={(e) => {
                if (!dragRef.current) return;
                const end = pos(e); const start = dragRef.current; dragRef.current = null;
                const box = { x: Math.min(start.x, end.x), y: Math.min(start.y, end.y), w: Math.abs(end.x - start.x), h: Math.abs(end.y - start.y) };
                if (box.w > 0.01 && box.h > 0.005) setBoxes((prev) => ({ ...prev, [pageNum]: [...(prev[pageNum] || []), box] }));
              }}
              onTouchStart={(e) => { dragRef.current = pos(e); }}
              onTouchEnd={(e) => {
                if (!dragRef.current) return;
                const end = pos(e.changedTouches ? { touches: e.changedTouches } : e); const start = dragRef.current; dragRef.current = null;
                const box = { x: Math.min(start.x, end.x), y: Math.min(start.y, end.y), w: Math.abs(end.x - start.x), h: Math.abs(end.y - start.y) };
                if (box.w > 0.01 && box.h > 0.005) setBoxes((prev) => ({ ...prev, [pageNum]: [...(prev[pageNum] || []), box] }));
              }} />
            {pageBoxes.map((b, i) => (
              <div key={i} className="converter-redact-box" style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }} />
            ))}
          </div>
          <div className="btn-row">
            <button type="button" className="btn secondary small" disabled={pageNum <= 1} onClick={() => goto(pageNum - 1)}>← Prev</button>
            <span className="hint">Page {pageNum} / {numPages} · {totalBoxes} box{totalBoxes === 1 ? "" : "es"}</span>
            <button type="button" className="btn secondary small" disabled={pageNum >= numPages} onClick={() => goto(pageNum + 1)}>Next →</button>
            <button type="button" className="btn secondary small" disabled={!pageBoxes.length}
              onClick={() => setBoxes((prev) => ({ ...prev, [pageNum]: (prev[pageNum] || []).slice(0, -1) }))}>Undo box</button>
            <button type="button" className="btn secondary small" onClick={() => { setFile(null); setBoxes({}); setResult(null); docRef.current = null; }}>Reset</button>
          </div>
          <div className="btn-row">
            <button type="button" className="btn" disabled={busy || totalBoxes === 0} onClick={apply}>
              {busy ? "Redacting…" : "⬛ Apply redaction & download"}
            </button>
            {result && <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>⬇️ Download again ({formatBytes(result.blob.size)})</button>}
          </div>
        </>
      )}
      {error && <div className="error-box" role="alert">{error}</div>}
      {result && <div className="success-box">✅ {result.filename} downloaded — redacted 100% in your browser.</div>}
    </div>
  );
}

/* ── shared converter UI ────────────────────────────────── */
const SIZE_LIMITS = { audio: 200, video: 300, image: 60, archive: 300, ebook: 100, font: 30, spreadsheet: 50, document: 50, data: 50 };

function ConverterWidget({ slug }) {
  const def = converterBySlug[slug];
  const [files, setFiles] = useState([]); // [{file, detected}]
  const [to, setTo] = useState(def.to);
  const [formatSearch, setFormatSearch] = useState("");
  const [quality, setQuality] = useState("balanced");
  const [qualityPct, setQualityPct] = useState(82);
  const [maxWidth, setMaxWidth] = useState(0);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [phase, setPhase] = useState("");
  const [results, setResults] = useState([]); // [{blob, filename, note}]
  const [errors, setErrors] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);

  const targets = useMemo(() => {
    if (!def.pair) return [def.to];
    const set = new Set([def.to]);
    for (const p of allPairs) if (p.from === def.from) set.add(p.to);
    return [...set].filter((t) => FORMAT_INFO[t]);
  }, [def]);

  const visibleTargets = targets.filter((t) =>
    FORMAT_INFO[t].label.toLowerCase().includes(formatSearch.trim().toLowerCase()));

  const accept = useMemo(() => {
    if (def.engine === "zip-make") return undefined;
    const info = FORMAT_INFO[def.from];
    const exts = { jpg: ".jpg,.jpeg", tiff: ".tiff,.tif", md: ".md,.markdown,.txt" }[def.from] || `.${info.ext}`;
    return `${info.mime},${exts}`;
  }, [def]);

  const addFiles = async (picked) => {
    const list = [...picked].slice(0, 50);
    const limitMb = SIZE_LIMITS[FORMAT_INFO[def.from]?.kind] || 100;
    const next = [];
    const errs = [];
    for (const f of list) {
      if (f.size === 0) { errs.push(`${f.name}: file is empty.`); continue; }
      if (f.size > limitMb * 1024 * 1024) { errs.push(`${f.name}: over ${limitMb} MB — too large for browser conversion.`); continue; }
      next.push({ file: f, detected: await sniff(f) });
    }
    setFiles((prev) => (def.engine === "zip-make" ? [...prev, ...next] : next));
    setErrors(errs);
    setResults([]);
  };

  const reset = () => { setFiles([]); setResults([]); setErrors([]); setProgress(null); setPhase(""); };

  const convert = async () => {
    if (!files.length || busy) return;
    setBusy(true); setResults([]); setErrors([]);
    const out = []; const errs = [];
    const opts = { quality, qualityPct, maxWidth, allFiles: files.map((f) => f.file) };
    const jobs = def.engine === "zip-make" ? [files[0]] : files;
    for (let i = 0; i < jobs.length; i++) {
      const { file } = jobs[i];
      setPhase(jobs.length > 1 ? `Converting ${i + 1} of ${jobs.length}: ${file.name}` : `Converting ${file.name}…`);
      setProgress(jobs.length > 1 ? i / jobs.length : 0);
      try {
        const produced = await convertOne(file, def, to, opts, (p) => setProgress(jobs.length > 1 ? (i + p) / jobs.length : p));
        out.push(...produced);
        setResults([...out]);
      } catch (e) {
        errs.push(`${file.name}: ${e.message || "conversion failed"}`);
        setErrors([...errs]);
      }
    }
    setProgress(1);
    setPhase("");
    setBusy(false);
    if (out.length === 1) downloadBlob(out[0].blob, out[0].filename);
  };

  const downloadAll = async () => {
    if (results.length < 2) return;
    const blob = await zipMake(results.map((r) => new File([r.blob], r.filename)), "balanced");
    downloadBlob(blob, "hamzixtech-studio-converted.zip");
  };

  const textResult = results.length === 1 && /text|json|csv/.test(results[0].blob.type) && results[0].blob.size < 200000
    ? results[0] : null;
  const [preview, setPreview] = useState("");
  const loadPreview = async () => { if (textResult) setPreview((await textResult.blob.text()).slice(0, 4000)); };

  const F = FORMAT_INFO[def.from];
  const T = FORMAT_INFO[to];
  const showQuality = ["ffmpeg", "zip-make"].includes(def.engine) || (FORMAT_INFO[def.from]?.kind === "audio" || FORMAT_INFO[def.from]?.kind === "video");
  const showImageOptions = FORMAT_INFO[def.from]?.kind === "image" || def.engine.startsWith("compress");

  return (
    <div className="widget converter-widget">
      <div className={`drop-zone converter-drop${dragging ? " dragging" : ""}`} role="button" tabIndex={0}
        aria-label={`Choose ${F.label} file${def.engine === "zip-make" ? "s" : ""} to convert`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}>
        <div className="converter-drop-icon" aria-hidden="true">{def.icon}</div>
        <strong>{def.pair ? `Drop your ${F.label} file here` : `Drop your file${def.engine === "zip-make" ? "s" : ""} here`}</strong>
        <div className="hint">or click to choose — batch supported. Files never leave your device, no daily limit.</div>
        <input ref={inputRef} type="file" accept={accept} multiple hidden
          onChange={(e) => { if (e.target.files.length) addFiles(e.target.files); e.target.value = ""; }} />
      </div>

      {files.length > 0 && (
        <ul className="converter-file-list">
          {files.map(({ file, detected }, i) => (
            <li key={i}>
              <span className="converter-file-name">📄 {file.name}</span>
              <span className="hint">{formatBytes(file.size)} · detected: {(FORMAT_INFO[detected]?.label || detected).toUpperCase()}</span>
              <button type="button" className="btn secondary small" aria-label={`Remove ${file.name}`}
                onClick={() => setFiles(files.filter((_, j) => j !== i))}>✖</button>
            </li>
          ))}
        </ul>
      )}

      <div className="row converter-options">
        {def.pair && (
          <div className="grow">
            <label className="field-label" htmlFor={`conv-to-${slug}`}>Convert to</label>
            <input type="search" placeholder="Search format…" value={formatSearch}
              onChange={(e) => setFormatSearch(e.target.value)} aria-label="Search output format" />
            <select id={`conv-to-${slug}`} value={to} onChange={(e) => setTo(e.target.value)} style={{ marginTop: 6 }}>
              {visibleTargets.map((t) => (
                <option key={t} value={t}>{FORMAT_INFO[t].label} — {FORMAT_INFO[t].desc.split(",")[0]}</option>
              ))}
            </select>
          </div>
        )}
        {showQuality && (
          <div className="grow">
            <label className="field-label" htmlFor={`conv-q-${slug}`}>Quality</label>
            <select id={`conv-q-${slug}`} value={quality} onChange={(e) => setQuality(e.target.value)}>
              <option value="high">High quality (larger file)</option>
              <option value="balanced">Balanced (recommended)</option>
              <option value="small">Smaller file</option>
            </select>
          </div>
        )}
        {showImageOptions && (
          <>
            <div className="grow">
              <label className="field-label" htmlFor={`conv-qp-${slug}`}>Quality: {qualityPct}%</label>
              <input id={`conv-qp-${slug}`} type="range" min="10" max="100" value={qualityPct}
                onChange={(e) => setQualityPct(Number(e.target.value))} />
            </div>
            <div className="grow">
              <label className="field-label" htmlFor={`conv-mw-${slug}`}>Max width</label>
              <select id={`conv-mw-${slug}`} value={maxWidth} onChange={(e) => setMaxWidth(Number(e.target.value))}>
                <option value="0">Original size</option>
                <option value="1920">1920 px</option>
                <option value="1280">1280 px</option>
                <option value="800">800 px</option>
                <option value="400">400 px</option>
              </select>
            </div>
          </>
        )}
      </div>

      {(def.engine === "ffmpeg" || FORMAT_INFO[def.from]?.kind === "audio" || FORMAT_INFO[def.from]?.kind === "video") && (
        <div className="note-box">ℹ️ First use downloads the free converter engine (~30 MB) once. Conversion is 100% in your browser — best for short clips; very large files may be slow, especially on phones.</div>
      )}

      {errors.map((e) => <div key={e} className="error-box" role="alert">{e}</div>)}

      {busy && (
        <div>
          <div className="progress-track" role="progressbar" aria-valuenow={Math.round((progress || 0) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Conversion progress">
            <div className="progress-fill" style={{ width: `${Math.max(3, Math.round((progress || 0) * 100))}%` }} />
          </div>
          <p className="hint">{phase || "Working…"} Keep this tab open.</p>
        </div>
      )}

      <div className="btn-row">
        <button type="button" className="btn" disabled={!files.length || busy} onClick={convert}>
          {busy ? "Please wait…" : def.pair ? `🔄 Convert to ${T.label}` : `🔄 ${def.name}`}
        </button>
        {!files.length && (
          <button type="button" className="btn secondary" onClick={async () => {
            const sample = await makeSample(def).catch(() => null);
            if (sample) addFiles(sample);
            else setErrors(["No sample available for this tool — please choose your own file."]);
          }}>✨ Try Sample</button>
        )}
        {(files.length > 0 || results.length > 0) && !busy && (
          <button type="button" className="btn secondary" onClick={reset}>Reset</button>
        )}
        {results.length > 1 && (
          <button type="button" className="btn secondary" onClick={downloadAll}>⬇️ Download all as ZIP</button>
        )}
      </div>

      {results.length > 0 && (
        <div className="converter-results">
          <div className="success-box">✅ {results.length} file{results.length === 1 ? "" : "s"} ready — converted 100% in your browser.</div>
          <ul className="converter-file-list">
            {results.map((r, i) => (
              <li key={i}>
                <span className="converter-file-name">✅ {r.filename}</span>
                <span className="hint">{formatBytes(r.blob.size)}{r.note ? ` · ${r.note}` : ""}</span>
                <button type="button" className="btn secondary small" onClick={() => downloadBlob(r.blob, r.filename)}>⬇️ Download</button>
              </li>
            ))}
          </ul>
          {textResult && (
            <div className="btn-row">
              <button type="button" className="btn secondary small" onClick={loadPreview}>Preview text</button>
              <button type="button" className="btn secondary small" onClick={async () => {
                setCopied(await copyText(await textResult.blob.text()));
                setTimeout(() => setCopied(false), 1600);
              }}>{copied ? "✓ Copied!" : "⧉ Copy result"}</button>
            </div>
          )}
          {preview && <pre className="output-box converter-preview">{preview}</pre>}
        </div>
      )}
    </div>
  );
}

export const widgetsV8 = Object.fromEntries(
  converterDefs.map((def) => [
    def.slug,
    def.engine === "pdf-redact" ? PdfRedact : function V8Converter() { return <ConverterWidget slug={def.slug} />; },
  ])
);
