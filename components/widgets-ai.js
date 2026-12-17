"use client";

// v10 AI widgets — HamzixTech Studio API (boss ki apni API).
// No key in browser: public mode origin-locked + daily limits.
// Text tools stream the answer live (SSE), with JSON fallback.

import { useRef, useState } from "react";
import { aiBySlug, aiUpgrades, AI_API_URL } from "@/lib/ai-tools-v10";
import { copyText, downloadText, downloadBlob, toast } from "./tool-helpers";

const LANGS = [
  ["en", "English"], ["ur", "اردو"], ["roman-urdu", "Roman Urdu"],
  ["ar", "العربية"], ["fr", "Français"], ["es", "Español"],
];
const TONES = ["professional", "friendly", "formal", "casual", "persuasive", "funny", "emotional"];
const LENGTHS = ["short", "medium", "long"];

const UI = {
  en: { generate: "✨ Generate with AI", working: "AI is working…", sample: "Try Sample", copy: "Copy", download: "Download", clear: "Clear", result: "Result", language: "Language", tone: "Tone", length: "Length", limit: "Free AI tool — fair daily limit per visitor, resets tomorrow.", empty: "Please write something first.", chooseImage: "Choose image (max 2.5 MB)", chooseAudio: "Choose audio (max 4 MB)", question: "Your question about the document", style: "Style" },
  ur: { generate: "✨ AI سے بنائیں", working: "AI کام کر رہا ہے…", sample: "مثال آزمائیں", copy: "کاپی", download: "ڈاؤن لوڈ", clear: "صاف کریں", result: "نتیجہ", language: "زبان", tone: "لہجہ", length: "لمبائی", limit: "مفت AI ٹول — روزانہ کی منصفانہ حد، کل دوبارہ ملے گی۔", empty: "پہلے کچھ لکھیں۔", chooseImage: "تصویر چنیں (زیادہ سے زیادہ 2.5 MB)", chooseAudio: "آڈیو چنیں (زیادہ سے زیادہ 4 MB)", question: "دستاویز کے بارے میں آپ کا سوال", style: "اسٹائل" },
  "roman-urdu": { generate: "✨ AI se banayen", working: "AI kaam kar raha hai…", sample: "Try Sample", copy: "Copy", download: "Download", clear: "Clear", result: "Result", language: "Zaban", tone: "Tone", length: "Length", limit: "Muft AI tool — roz ki munsifana had hai, kal dobara milegi.", empty: "Pehle kuch likhen.", chooseImage: "Tasveer chunen (max 2.5 MB)", chooseAudio: "Audio chunen (max 4 MB)", question: "Document ke baare mein aap ka sawal", style: "Style" },
  ar: { generate: "✨ إنشاء بالذكاء الاصطناعي", working: "الذكاء الاصطناعي يعمل…", sample: "جرّب مثالًا", copy: "نسخ", download: "تنزيل", clear: "مسح", result: "النتيجة", language: "اللغة", tone: "النبرة", length: "الطول", limit: "أداة مجانية — حد يومي عادل لكل زائر، يتجدد غدًا.", empty: "اكتب شيئًا أولًا.", chooseImage: "اختر صورة (2.5 MB كحد أقصى)", chooseAudio: "اختر صوتًا (4 MB كحد أقصى)", question: "سؤالك عن المستند", style: "الأسلوب" },
  fr: { generate: "✨ Générer avec l'IA", working: "L'IA travaille…", sample: "Essayer un exemple", copy: "Copier", download: "Télécharger", clear: "Effacer", result: "Résultat", language: "Langue", tone: "Ton", length: "Longueur", limit: "Outil IA gratuit — limite quotidienne équitable, renouvelée demain.", empty: "Écrivez d'abord quelque chose.", chooseImage: "Choisir une image (max 2,5 Mo)", chooseAudio: "Choisir un audio (max 4 Mo)", question: "Votre question sur le document", style: "Style" },
  es: { generate: "✨ Generar con IA", working: "La IA está trabajando…", sample: "Probar ejemplo", copy: "Copiar", download: "Descargar", clear: "Borrar", result: "Resultado", language: "Idioma", tone: "Tono", length: "Longitud", limit: "Herramienta IA gratuita — límite diario justo, se renueva mañana.", empty: "Escribe algo primero.", chooseImage: "Elige imagen (máx. 2,5 MB)", chooseAudio: "Elige audio (máx. 4 MB)", question: "Tu pregunta sobre el documento", style: "Estilo" },
};

async function apiError(res, locale) {
  const data = await res.json().catch(() => ({}));
  const e = data?.error || {};
  if (locale === "ur" || locale === "roman-urdu") return e.message_ur || e.message || "Kuch masla ho gaya, dobara koshish karen.";
  return e.message || "Something went wrong. Please try again.";
}

async function postJson(path, body, locale) {
  const res = await fetch(`${AI_API_URL}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await apiError(res, locale));
  return res.json();
}

// Streaming text tool: SSE chunks -> onChunk(textSoFar).
async function streamTool(apiTool, body, locale, onChunk) {
  const res = await fetch(`${AI_API_URL}/v1/tools/${apiTool}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...body, stream: true }),
  });
  if (!res.ok) throw new Error(await apiError(res, locale));
  const type = res.headers.get("content-type") || "";
  if (!type.includes("text/event-stream") || !res.body) {
    const data = await res.json().catch(() => ({}));
    return data.result || "";
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "", out = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() || "";
    for (const line of lines) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const j = JSON.parse(payload);
        const piece = j.response || j.choices?.[0]?.delta?.content || j.result || "";
        if (piece) { out += piece; onChunk(out); }
      } catch { /* ignore partial */ }
    }
  }
  return out;
}

const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(",")[1] || "");
  r.onerror = reject;
  r.readAsDataURL(file);
});

function AiTool({ slug, locale = "en" }) {
  const def = aiBySlug[slug];
  const apiTool = def?.api || aiUpgrades[slug];
  const kind = def?.kind || "text";
  const t = UI[locale] || UI.en;
  const [input, setInput] = useState("");
  const [question, setQuestion] = useState("");
  const [language, setLanguage] = useState(locale === "roman-urdu" ? "roman-urdu" : LANGS.some(([v]) => v === locale) ? locale : "en");
  const [tone, setTone] = useState("professional");
  const [length, setLength] = useState("medium");
  const [style, setStyle] = useState("digital art");
  const [result, setResult] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);
  const [fileName, setFileName] = useState("");

  const needsFile = kind === "vision" || kind === "stt";
  const showOptions = kind === "text" || kind === "vision" || kind === "docqa" || kind === "docsum";

  async function run() {
    setError(""); setResult(""); setImageUrl(""); setAudioUrl("");
    try {
      if (needsFile && !fileRef.current?.files?.[0]) throw new Error(kind === "vision" ? t.chooseImage : t.chooseAudio);
      if (!needsFile && !input.trim()) throw new Error(t.empty);
      if (kind === "docqa" && !question.trim()) throw new Error(t.question);
      setBusy(true);
      const opts = { language, tone, length };
      if (kind === "text") {
        const out = await streamTool(apiTool, { input: input.trim(), ...opts }, locale, setResult);
        if (!out) throw new Error(locale === "ur" || locale === "roman-urdu" ? "Jawab nahi aaya, dobara koshish karen." : "No answer received, please try again.");
        setResult(out);
      } else if (kind === "vision") {
        const file = fileRef.current.files[0];
        if (file.size > 2.5 * 1024 * 1024) throw new Error(t.chooseImage);
        const b64 = await fileToBase64(file);
        const data = await postJson(`/v1/tools/${apiTool}`, { image_base64: b64, input: input.trim(), ...opts }, locale);
        setResult(data.result || "");
      } else if (kind === "docqa") {
        const data = await postJson("/v1/documents/ask", { document: input.trim(), question: question.trim(), language }, locale);
        setResult(data.result || "");
      } else if (kind === "docsum") {
        const data = await postJson("/v1/documents/summarize", { document: input.trim(), language, length }, locale);
        setResult(data.result || "");
      } else if (kind === "imagegen") {
        const data = await postJson("/v1/images/generate", { prompt: input.trim(), style }, locale);
        const b64 = data?.data?.[0]?.b64_json;
        if (!b64) throw new Error("No image received.");
        setImageUrl(`data:image/png;base64,${b64}`);
      } else if (kind === "stt") {
        const file = fileRef.current.files[0];
        if (file.size > 4 * 1024 * 1024) throw new Error(t.chooseAudio);
        const b64 = await fileToBase64(file);
        const data = await postJson("/v1/audio/transcriptions", { audio_base64: b64, language }, locale);
        setResult(data.text || "");
      } else if (kind === "tts") {
        const data = await postJson("/v1/audio/speech", { input: input.trim().slice(0, 500), language, format: "json" }, locale);
        if (!data.audio_base64) throw new Error("No audio received.");
        setAudioUrl(`data:audio/wav;base64,${data.audio_base64}`);
        setResult(input.trim());
      }
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="widget">
      {needsFile && (
        <div className="row">
          <label className="field-label grow">
            {kind === "vision" ? t.chooseImage : t.chooseAudio}
            <input ref={fileRef} type="file" accept={kind === "vision" ? "image/*" : "audio/*"}
              onChange={(e) => setFileName(e.target.files?.[0]?.name || "")} />
          </label>
          {fileName ? <span className="hint">{fileName}</span> : null}
        </div>
      )}
      {kind !== "stt" && (
        <label className="field-label">
          {def?.name || slug}
          <textarea rows={kind === "docqa" || kind === "docsum" ? 8 : 5} value={input}
            placeholder={def?.placeholder || "Type here…"}
            onChange={(e) => setInput(e.target.value)} />
        </label>
      )}
      {kind === "docqa" && (
        <label className="field-label">{t.question}
          <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="?" />
        </label>
      )}
      <div className="row">
        {showOptions && (
          <label className="field-label">{t.language}
            <select value={language} onChange={(e) => setLanguage(e.target.value)}>
              {LANGS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
            </select>
          </label>
        )}
        {kind === "text" && (
          <>
            <label className="field-label">{t.tone}
              <select value={tone} onChange={(e) => setTone(e.target.value)}>
                {TONES.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </label>
            <label className="field-label">{t.length}
              <select value={length} onChange={(e) => setLength(e.target.value)}>
                {LENGTHS.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </label>
          </>
        )}
        {kind === "imagegen" && (
          <label className="field-label">{t.style}
            <select value={style} onChange={(e) => setStyle(e.target.value)}>
              {["digital art", "photorealistic", "cartoon", "anime", "watercolor", "3d render", "logo"].map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </label>
        )}
        {(kind === "stt" || kind === "tts") && (
          <label className="field-label">{t.language}
            <select value={language} onChange={(e) => setLanguage(e.target.value)}>
              {LANGS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
            </select>
          </label>
        )}
      </div>
      <div className="btn-row">
        <button className="btn" onClick={run} disabled={busy}>{busy ? t.working : t.generate}</button>
        {def?.sample ? <button className="btn secondary" onClick={() => setInput(def.sample)} disabled={busy}>{t.sample}</button> : null}
        <button className="btn secondary" onClick={() => { setInput(""); setResult(""); setError(""); setImageUrl(""); setAudioUrl(""); }} disabled={busy}>{t.clear}</button>
      </div>
      <p className="hint">{t.limit}</p>
      {error ? <div className="error-box" role="alert">{error}</div> : null}
      {busy && !result ? <div className="note-box">{t.working}</div> : null}
      {imageUrl ? (
        <div>
          <img src={imageUrl} alt={input} style={{ maxWidth: "100%", borderRadius: 12 }} />
          <div className="btn-row">
            <button className="btn secondary small" onClick={async () => {
              const blob = await (await fetch(imageUrl)).blob();
              downloadBlob(blob, "hamzixtech-ai-image.png");
            }}>{t.download}</button>
          </div>
        </div>
      ) : null}
      {audioUrl ? (
        <div>
          <audio controls src={audioUrl} style={{ width: "100%" }} />
          <div className="btn-row">
            <button className="btn secondary small" onClick={async () => {
              const blob = await (await fetch(audioUrl)).blob();
              downloadBlob(blob, "hamzixtech-ai-voice.wav");
            }}>{t.download}</button>
          </div>
        </div>
      ) : null}
      {result ? (
        <div>
          <p className="label">{t.result}</p>
          <div className="output-box" style={{ whiteSpace: "pre-wrap" }}>{result}</div>
          <div className="btn-row">
            <button className="btn secondary small" onClick={async () => { await copyText(result); toast("Copied"); }}>{t.copy}</button>
            <button className="btn secondary small" onClick={() => downloadText(result, `${slug}-result.txt`)}>{t.download}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const slugs = [
  ...Object.keys(aiBySlug),
  ...Object.keys(aiUpgrades),
];
export const widgetsAi = Object.fromEntries(slugs.map((s) => [s, AiTool]));
