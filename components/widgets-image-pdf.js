"use client";

// Image + PDF expansion widgets — all client-side.

import { useEffect, useRef, useState } from "react";

const fmtBytes = (b) => (!Number.isFinite(b) ? "—" : b < 1024 * 1024 ? `${(b / 1024).toFixed(0)} KB` : `${(b / 1048576).toFixed(2)} MB`);
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const baseName = (n) => (n || "image").replace(/\.[^.]+$/, "") || "image";

function useImageFile() {
  const [file, setFile] = useState(null);
  const [img, setImg] = useState(null);
  const [url, setUrl] = useState(null);
  const [error, setError] = useState("");
  const pick = (picked) => {
    setError("");
    if (!picked.type.startsWith("image/") && !/\.svg$/i.test(picked.name)) {
      setError("That does not look like an image file. Please choose a JPG, PNG, WebP or SVG image.");
      return;
    }
    setFile(picked);
    const objectUrl = URL.createObjectURL(picked);
    setUrl(objectUrl);
    const image = new Image();
    image.onload = () => setImg(image);
    image.onerror = () => setError("Could not load this image — it may be corrupted or in an unsupported format.");
    image.src = objectUrl;
  };
  return { file, img, url, error, setError, pick };
}

function ImagePicker({ label, onPick, accept = "image/*" }) {
  const ref = useRef(null);
  const [drag, setDrag] = useState(false);
  useEffect(() => {
    const onPaste = (e) => {
      const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith("image/"));
      if (item) onPick(item.getAsFile());
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [onPick]);
  return (
    <div className={`drop-zone${drag ? " dragging" : ""}`} role="button" tabIndex={0} aria-label={label}
      onClick={() => ref.current?.click()}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") ref.current?.click(); }}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files[0]) onPick(e.dataTransfer.files[0]); }}>
      <div style={{ fontSize: "2rem" }} aria-hidden="true">🖼️</div>
      <strong>{label}</strong>
      <div className="hint">Click, drag &amp; drop, or paste (Ctrl+V). Your image never leaves your device.</div>
      <input ref={ref} type="file" accept={accept} hidden onChange={(e) => { if (e.target.files[0]) onPick(e.target.files[0]); e.target.value = ""; }} />
    </div>
  );
}

function canvasBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

function ImageConvert({ toFormat, pickLabel, convertLabel, showQuality }) {
  const { file, img, url, error, setError, pick } = useImageFile();
  const [quality, setQuality] = useState(88);
  const [format, setFormat] = useState(toFormat);
  const [result, setResult] = useState(null);
  const outputFormat = toFormat === "choose" ? format : toFormat;

  const convert = async () => {
    if (!img) return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (outputFormat === "jpg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.drawImage(img, 0, 0);
      const mime = outputFormat === "jpg" ? "image/jpeg" : outputFormat === "webp" ? "image/webp" : "image/png";
      const blob = await canvasBlob(canvas, mime, quality / 100);
      if (!blob) throw new Error("encode failed");
      const filename = `${baseName(file.name)}.${outputFormat}`;
      setResult({ blob, filename, url: URL.createObjectURL(blob) });
      downloadBlob(blob, filename);
    } catch { setError("Conversion failed — try a different image."); }
  };

  return (
    <div className="widget">
      <ImagePicker label={pickLabel} onPick={(f) => { pick(f); setResult(null); }} />
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)}{img ? ` · ${img.naturalWidth}×${img.naturalHeight}px` : ""}</p>}
      {url && <img src={url} alt="Selected" className="preview-img" />}
      {toFormat === "choose" && (
        <div>
          <label className="field-label" htmlFor="out-format">Output format</label>
          <select id="out-format" value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="webp">WebP (smallest for web)</option>
            <option value="png">PNG (lossless)</option>
            <option value="jpg">JPG (compatible)</option>
          </select>
        </div>
      )}
      {(showQuality || outputFormat !== "png") && (
        <div>
          <label className="field-label" htmlFor="img-quality">Quality: {quality}%</label>
          <input id="img-quality" type="range" min="10" max="100" value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
        </div>
      )}
      {error && <div className="error-box">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!img} onClick={convert}>{convertLabel}</button>
        {result && <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>⬇️ Download again ({fmtBytes(result.blob.size)})</button>}
      </div>
      {result && <div className="success-box">✅ {result.filename} — {fmtBytes(file.size)} → {fmtBytes(result.blob.size)}. Converted in your browser.</div>}
    </div>
  );
}

function SvgToPng() {
  const { file, img, url, error, setError, pick } = useImageFile();
  const [width, setWidth] = useState(1024);
  const [result, setResult] = useState(null);
  const convert = async () => {
    if (!img) return;
    try {
      const ratio = img.naturalHeight / Math.max(1, img.naturalWidth);
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = Math.max(1, Math.round(width * ratio));
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await canvasBlob(canvas, "image/png");
      const filename = `${baseName(file.name)}.png`;
      setResult({ blob, filename, url: URL.createObjectURL(blob) });
      downloadBlob(blob, filename);
    } catch { setError("Could not render this SVG — it may reference external fonts or images."); }
  };
  return (
    <div className="widget">
      <ImagePicker label="Choose an SVG file" accept=".svg,image/svg+xml" onPick={(f) => { pick(f); setResult(null); }} />
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)}</p>}
      {url && <img src={url} alt="SVG preview" className="preview-img" />}
      <div>
        <label className="field-label" htmlFor="svg-width">Output width</label>
        <select id="svg-width" value={width} onChange={(e) => setWidth(Number(e.target.value))}>
          {[256, 512, 1024, 2048].map((w) => <option key={w} value={w}>{w} px</option>)}
        </select>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!img} onClick={convert}>🎨 Convert to PNG</button>
        {result && <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>⬇️ Download again ({fmtBytes(result.blob.size)})</button>}
      </div>
      {result && <div className="success-box">✅ {result.filename} ({fmtBytes(result.blob.size)}) downloaded.</div>}
    </div>
  );
}

function Watermark() {
  const { file, img, error, pick } = useImageFile();
  const [text, setText] = useState("© HamzixTech Studio");
  const [position, setPosition] = useState("bottom-right");
  const [opacity, setOpacity] = useState(55);
  const [size, setSize] = useState(5);
  const [color, setColor] = useState("#ffffff");
  const [tiled, setTiled] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const fontSize = Math.max(14, Math.round(img.naturalWidth * size / 100));
    ctx.font = `700 ${fontSize}px Arial, sans-serif`;
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity / 100;
    ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 4;
    const drawAt = (x, y, align, baseline) => { ctx.textAlign = align; ctx.textBaseline = baseline; ctx.fillText(text, x, y); };
    const pad = fontSize * 0.6;
    if (tiled) {
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(-Math.PI / 7);
      const stepX = ctx.measureText(text).width + fontSize * 3;
      const stepY = fontSize * 4;
      for (let y = -canvas.height; y < canvas.height; y += stepY)
        for (let x = -canvas.width; x < canvas.width; x += stepX) drawAt(x, y, "center", "middle");
      ctx.restore();
    } else {
      const [v, h] = position.split("-");
      const x = h === "left" ? pad : h === "right" ? canvas.width - pad : canvas.width / 2;
      const y = v === "top" ? pad : v === "bottom" ? canvas.height - pad : canvas.height / 2;
      drawAt(x, y, h === "left" ? "left" : h === "right" ? "right" : "center", v === "top" ? "top" : v === "bottom" ? "bottom" : "middle");
    }
    ctx.globalAlpha = 1;
  }, [img, text, position, opacity, size, color, tiled]);

  const download = async () => {
    const blob = await canvasBlob(canvasRef.current, "image/png");
    downloadBlob(blob, `${baseName(file.name)}-watermarked.png`);
  };

  return (
    <div className="widget">
      <ImagePicker label="Choose an image to watermark" onPick={pick} />
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)}</p>}
      {img && <canvas ref={canvasRef} className="preview-img" style={{ width: "100%" }} aria-label="Watermark preview" />}
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="wm-text">Watermark text</label>
          <input id="wm-text" type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="© Your Name" />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="wm-pos">Position</label>
          <select id="wm-pos" value={position} onChange={(e) => setPosition(e.target.value)} disabled={tiled}>
            {["top-left", "top-center", "top-right", "middle-left", "middle-center", "middle-right", "bottom-left", "bottom-center", "bottom-right"].map((p) => (
              <option key={p} value={p}>{p.replace("-", " ")}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="wm-color">Color</label>
          <input id="wm-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} />
        </div>
      </div>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="wm-opacity">Opacity: {opacity}%</label>
          <input id="wm-opacity" type="range" min="10" max="100" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="wm-size">Text size: {size}%</label>
          <input id="wm-size" type="range" min="2" max="12" value={size} onChange={(e) => setSize(Number(e.target.value))} />
        </div>
        <label className="check-row" style={{ alignSelf: "center" }}>
          <input type="checkbox" checked={tiled} onChange={(e) => setTiled(e.target.checked)} /> Tiled repeat
        </label>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!img} onClick={download}>⬇️ Download watermarked PNG</button>
      </div>
    </div>
  );
}

function MemeGenerator() {
  const { file, img, error, pick } = useImageFile();
  const [top, setTop] = useState("WHEN THE CODE WORKS");
  const [bottom, setBottom] = useState("ON THE FIRST TRY");
  const [size, setSize] = useState(9);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const fontSize = Math.max(20, Math.round(img.naturalWidth * size / 100));
    ctx.font = `900 ${fontSize}px Impact, "Arial Black", Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.lineWidth = Math.max(3, fontSize / 9);
    ctx.strokeStyle = "#000"; ctx.fillStyle = "#fff";
    const wrap = (text) => {
      const words = text.toUpperCase().split(/\s+/).filter(Boolean);
      const lines = []; let line = "";
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > canvas.width * 0.94 && line) { lines.push(line); line = word; }
        else line = test;
      }
      if (line) lines.push(line);
      return lines;
    };
    wrap(top).forEach((line, i) => {
      const y = fontSize * 1.15 + i * fontSize * 1.08;
      ctx.strokeText(line, canvas.width / 2, y); ctx.fillText(line, canvas.width / 2, y);
    });
    const bottomLines = wrap(bottom);
    bottomLines.forEach((line, i) => {
      const y = canvas.height - fontSize * 0.35 - (bottomLines.length - 1 - i) * fontSize * 1.08;
      ctx.strokeText(line, canvas.width / 2, y); ctx.fillText(line, canvas.width / 2, y);
    });
  }, [img, top, bottom, size]);

  const download = async () => downloadBlob(await canvasBlob(canvasRef.current, "image/png"), "meme.png");

  return (
    <div className="widget">
      <ImagePicker label="Choose a meme image" onPick={pick} />
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)}</p>}
      {img && <canvas ref={canvasRef} className="preview-img" style={{ width: "100%" }} aria-label="Meme preview" />}
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="meme-top">Top text</label>
          <input id="meme-top" type="text" value={top} onChange={(e) => setTop(e.target.value)} placeholder="Top text" />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="meme-bottom">Bottom text</label>
          <input id="meme-bottom" type="text" value={bottom} onChange={(e) => setBottom(e.target.value)} placeholder="Bottom text" />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="meme-size">Text size: {size}%</label>
          <input id="meme-size" type="range" min="4" max="16" value={size} onChange={(e) => setSize(Number(e.target.value))} />
        </div>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!img} onClick={download}>⬇️ Download meme</button>
      </div>
    </div>
  );
}

function FaviconGenerator() {
  const { file, img, url, error, pick } = useImageFile();
  const [done, setDone] = useState(false);
  const sizes = [16, 32, 48, 180, 192, 512];
  const generate = async () => {
    if (!img) return;
    for (const size of sizes) {
      const canvas = document.createElement("canvas");
      canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext("2d");
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
      downloadBlob(await canvasBlob(canvas, "image/png"), size === 180 ? "apple-touch-icon.png" : `favicon-${size}x${size}.png`);
      await new Promise((r) => setTimeout(r, 350));
    }
    setDone(true);
  };
  const snippet = `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">`;
  return (
    <div className="widget">
      <ImagePicker label="Choose a square logo or image" onPick={pick} />
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)}</p>}
      {url && <img src={url} alt="Favicon source" className="preview-img" style={{ maxWidth: 160 }} />}
      {error && <div className="error-box">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!img} onClick={generate}>⭐ Generate favicons ({sizes.join(", ")}px)</button>
      </div>
      {done && <div className="success-box">✅ Favicons downloaded. Add this HTML to your site head:</div>}
      {done && <div className="output-box mono">{snippet}</div>}
    </div>
  );
}

function ColorPickerFromImage() {
  const { file, img, error, pick } = useImageFile();
  const [color, setColor] = useState(null);
  const [copied, setCopied] = useState("");
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    canvas.getContext("2d").drawImage(img, 0, 0);
  }, [img]);

  const onClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / rect.width * canvas.width);
    const y = Math.floor((e.clientY - rect.top) / rect.height * canvas.height);
    const [r, g, b] = canvas.getContext("2d").getImageData(x, y, 1, 1).data;
    const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
    const max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255;
    const l = (max + min) / 2;
    let h = 0; const d = max - min;
    if (d) {
      if (max === r / 255) h = ((g - b) / 255 / d) % 6;
      else if (max === g / 255) h = (b - r) / 255 / d + 2;
      else h = (r - g) / 255 / d + 4;
      h = Math.round(h * 60); if (h < 0) h += 360;
    }
    const s = d ? Math.round(d / (1 - Math.abs(2 * l - 1)) * 100) : 0;
    setColor({ hex, rgb: `rgb(${r}, ${g}, ${b})`, hsl: `hsl(${h}, ${s}%, ${Math.round(l * 100)}%)` });
  };

  const copy = async (value) => { await navigator.clipboard.writeText(value).catch(() => {}); setCopied(value); setTimeout(() => setCopied(""), 1500); };

  return (
    <div className="widget">
      <ImagePicker label="Choose an image, then click a color" onPick={pick} />
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)} — click any pixel</p>}
      {img && <canvas ref={canvasRef} className="preview-img" style={{ width: "100%", cursor: "crosshair" }} onClick={onClick} aria-label="Click to pick a color" />}
      {error && <div className="error-box">{error}</div>}
      {color && (
        <div className="row" style={{ alignItems: "center" }}>
          <span style={{ width: 64, height: 64, borderRadius: 12, background: color.hex, border: "1px solid var(--border)", flex: "none" }} aria-hidden="true" />
          {[color.hex, color.rgb, color.hsl].map((value) => (
            <button key={value} type="button" className="btn secondary" onClick={() => copy(value)}>
              {copied === value ? "✓ Copied!" : `⧉ ${value}`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── PDF expansion ── */
function PdfPicker({ label, onPick }) {
  const ref = useRef(null);
  const [drag, setDrag] = useState(false);
  return (
    <div className={`drop-zone${drag ? " dragging" : ""}`} role="button" tabIndex={0} aria-label={label}
      onClick={() => ref.current?.click()}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") ref.current?.click(); }}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files[0]) onPick(e.dataTransfer.files[0]); }}>
      <div style={{ fontSize: "2rem" }} aria-hidden="true">📄</div>
      <strong>{label}</strong>
      <div className="hint">Click or drag &amp; drop. Your PDF never leaves your device.</div>
      <input ref={ref} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => { if (e.target.files[0]) onPick(e.target.files[0]); e.target.value = ""; }} />
    </div>
  );
}

function PdfToText() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [pages, setPages] = useState(0);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const onPick = async (picked) => {
    setFile(picked); setText(""); setError(""); setProgress(0);
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const doc = await pdfjs.getDocument({ data: await picked.arrayBuffer() }).promise;
      setPages(doc.numPages);
      const parts = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        let pageText = "";
        let lastY = null;
        for (const item of content.items) {
          if (lastY !== null && Math.abs(item.transform[5] - lastY) > 2) pageText += "\n";
          pageText += item.str + " ";
          lastY = item.transform[5];
        }
        parts.push(`--- Page ${i} ---\n${pageText.trim()}`);
        setProgress(i / doc.numPages);
      }
      const joined = parts.join("\n\n");
      setText(joined);
      if (!joined.replace(/--- Page \d+ ---/g, "").trim()) {
        setError("No selectable text found — this PDF is probably scanned images and would need OCR.");
      }
    } catch {
      setError("Could not read this PDF — it may be corrupted or password-protected.");
    } finally { setProgress(null); }
  };

  return (
    <div className="widget">
      <PdfPicker label="Choose a PDF to extract text" onPick={onPick} />
      {file && <p className="hint">📄 {file.name} · {fmtBytes(file.size)}{pages ? ` · ${pages} pages` : ""}</p>}
      {progress !== null && (
        <div>
          <div className="progress-track" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Extracting text">
            <div className="progress-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <p className="hint">Extracting text… {Math.round(progress * 100)}%</p>
        </div>
      )}
      {error && <div className="error-box">{error}</div>}
      {text && (
        <>
          <label className="field-label" htmlFor="pdf-text">Extracted text</label>
          <textarea id="pdf-text" value={text} readOnly style={{ minHeight: 260 }} />
          <div className="btn-row">
            <button type="button" className="btn" onClick={async () => { await navigator.clipboard.writeText(text).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
              {copied ? "✓ Copied!" : "⧉ Copy text"}
            </button>
            <button type="button" className="btn secondary" onClick={() => downloadBlob(new Blob([text], { type: "text/plain" }), `${baseName(file.name)}.txt`)}>
              ⬇️ Download .txt
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function RotatePdf() {
  const [file, setFile] = useState(null);
  const [pages, setPages] = useState(0);
  const [angle, setAngle] = useState(90);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onPick = async (picked) => {
    setFile(picked); setResult(null); setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(await picked.arrayBuffer(), { ignoreEncryption: true });
      setPages(doc.getPageCount());
    } catch { setError("Could not read this PDF."); setPages(0); }
  };

  const rotate = async () => {
    setBusy(true); setError("");
    try {
      const { PDFDocument, degrees } = await import("pdf-lib");
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      doc.getPages().forEach((page) => page.setRotation(degrees((page.getRotation().angle + angle) % 360)));
      const blob = new Blob([await doc.save()], { type: "application/pdf" });
      const filename = `${baseName(file.name)}-rotated.pdf`;
      setResult({ blob, filename });
      downloadBlob(blob, filename);
    } catch { setError("Rotation failed — the PDF may be protected."); }
    finally { setBusy(false); }
  };

  return (
    <div className="widget">
      <PdfPicker label="Choose a PDF to rotate" onPick={onPick} />
      {file && pages > 0 && <p className="hint">📄 {file.name} · {fmtBytes(file.size)} · {pages} pages</p>}
      <div>
        <label className="field-label" htmlFor="rotate-angle">Rotate all pages by</label>
        <select id="rotate-angle" value={angle} onChange={(e) => setAngle(Number(e.target.value))}>
          <option value={90}>90° clockwise</option>
          <option value={180}>180° (upside down)</option>
          <option value={270}>270° clockwise (90° counter-clockwise)</option>
        </select>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!pages || busy} onClick={rotate}>{busy ? "Rotating…" : "🔄 Rotate PDF"}</button>
        {result && <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>⬇️ Download again ({fmtBytes(result.blob.size)})</button>}
      </div>
      {result && <div className="success-box">✅ {result.filename} downloaded.</div>}
    </div>
  );
}

function DeletePdfPages() {
  const [file, setFile] = useState(null);
  const [pages, setPages] = useState(0);
  const [range, setRange] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onPick = async (picked) => {
    setFile(picked); setResult(null); setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(await picked.arrayBuffer(), { ignoreEncryption: true });
      setPages(doc.getPageCount());
    } catch { setError("Could not read this PDF."); setPages(0); }
  };

  const parse = (input, total) => {
    const set = new Set();
    for (const part of input.split(",")) {
      const p = part.trim(); if (!p) continue;
      const m = p.match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) { for (let i = Math.max(1, +m[1]); i <= Math.min(total, +m[2]); i++) set.add(i - 1); }
      else if (/^\d+$/.test(p)) { const n = +p; if (n >= 1 && n <= total) set.add(n - 1); }
      else return null;
    }
    return set;
  };

  const run = async () => {
    const remove = parse(range, pages);
    if (!remove || !remove.size) { setError(`Enter pages like 2 or 5-7 — this PDF has ${pages} pages.`); return; }
    if (remove.size >= pages) { setError("You cannot delete every page — at least one must remain."); return; }
    setBusy(true); setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const source = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const output = await PDFDocument.create();
      const keep = source.getPageIndices().filter((i) => !remove.has(i));
      const copied = await output.copyPages(source, keep);
      copied.forEach((page) => output.addPage(page));
      const blob = new Blob([await output.save()], { type: "application/pdf" });
      const filename = `${baseName(file.name)}-cleaned.pdf`;
      setResult({ blob, filename, kept: keep.length });
      downloadBlob(blob, filename);
    } catch { setError("Deleting pages failed — the PDF may be protected."); }
    finally { setBusy(false); }
  };

  return (
    <div className="widget">
      <PdfPicker label="Choose a PDF" onPick={onPick} />
      {file && pages > 0 && <p className="hint">📄 {file.name} · {fmtBytes(file.size)} · {pages} pages</p>}
      {pages > 0 && (
        <div>
          <label className="field-label" htmlFor="delete-range">Pages to delete (e.g. 2,5-7)</label>
          <input id="delete-range" type="text" value={range} onChange={(e) => setRange(e.target.value)} placeholder="2,5-7" />
        </div>
      )}
      {error && <div className="error-box">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!pages || busy} onClick={run}>{busy ? "Deleting…" : "🗑️ Delete pages"}</button>
        {result && <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>⬇️ Download again ({fmtBytes(result.blob.size)})</button>}
      </div>
      {result && <div className="success-box">✅ {result.filename} — {result.kept} pages kept, downloaded.</div>}
    </div>
  );
}

export const widgetsImagePdf = {
  "png-to-jpg-converter": () => <ImageConvert toFormat="jpg" pickLabel="Choose a PNG image" convertLabel="🖼️ Convert to JPG" showQuality />,
  "jpg-to-png-converter": () => <ImageConvert toFormat="png" pickLabel="Choose a JPG image" convertLabel="🌄 Convert to PNG" />,
  "webp-converter": () => <ImageConvert toFormat="choose" pickLabel="Choose an image (PNG, JPG or WebP)" convertLabel="🕸️ Convert image" showQuality />,
  "svg-to-png-converter": SvgToPng,
  "add-watermark-to-image": Watermark,
  "meme-generator": MemeGenerator,
  "favicon-generator": FaviconGenerator,
  "color-picker-from-image": ColorPickerFromImage,
  "pdf-to-text-converter": PdfToText,
  "rotate-pdf": RotatePdf,
  "delete-pdf-pages": DeletePdfPages,
};
