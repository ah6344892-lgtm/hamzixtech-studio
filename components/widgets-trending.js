"use client";

// Trending batch widgets — client-side.

import { useEffect, useMemo, useRef, useState } from "react";

function CopyBtn({ text, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className="btn secondary small" disabled={!text}
      onClick={async () => { await navigator.clipboard.writeText(text || "").catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
      {copied ? "✓ Copied!" : `⧉ ${label}`}
    </button>
  );
}
const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : NaN; };
const fmt = (n, d = 2) => (Number.isFinite(n) ? n.toLocaleString("en-US", { maximumFractionDigits: d }) : "—");
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const field = (id, label, value, setter, props = {}) => (
  <div className="grow">
    <label className="field-label" htmlFor={id}>{label}</label>
    <input id={id} type="text" value={value} onChange={(e) => setter(e.target.value)} {...props} />
  </div>
);

function AiPromptGenerator() {
  const [category, setCategory] = useState("Writing");
  const [goal, setGoal] = useState("Write a blog post");
  const [topic, setTopic] = useState("saving money as a student");
  const [audience, setAudience] = useState("beginners");
  const [tone, setTone] = useState("friendly");
  const [length, setLength] = useState("medium");
  const [output, setOutput] = useState("");
  const roles = {
    Writing: "an expert content writer and editor",
    Business: "a seasoned business consultant",
    Study: "a patient, expert teacher",
    Coding: "a senior software engineer",
    Marketing: "a growth marketing specialist",
    "Social Media": "a viral social media strategist",
  };
  const generate = () => setOutput(
`Act as ${roles[category]}.

Context: I need help with ${category.toLowerCase()} for an audience of ${audience}.

Task: ${goal} about "${topic}".

Requirements:
- Tone: ${tone}
- Length: ${length}
- Use clear headings and short paragraphs
- Include practical examples
- End with actionable next steps
- Ask me 2 clarifying questions first if anything is unclear

Output format: Start with a one-line summary, then the main content, then a short checklist.`);
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="prompt-cat">Category</label>
          <select id="prompt-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
            {Object.keys(roles).map((c) => <option key={c}>{c}</option>)}
          </select></div>
        {field("prompt-goal", "Goal", goal, setGoal)}
        {field("prompt-topic", "Topic", topic, setTopic)}
      </div>
      <div className="row">
        {field("prompt-aud", "Audience", audience, setAudience)}
        <div className="grow"><label className="field-label" htmlFor="prompt-tone">Tone</label>
          <select id="prompt-tone" value={tone} onChange={(e) => setTone(e.target.value)}>
            {["friendly", "professional", "formal", "funny", "motivational", "simple"].map((t) => <option key={t}>{t}</option>)}
          </select></div>
        <div className="grow"><label className="field-label" htmlFor="prompt-len">Length</label>
          <select id="prompt-len" value={length} onChange={(e) => setLength(e.target.value)}>
            {["short", "medium", "detailed"].map((t) => <option key={t}>{t}</option>)}
          </select></div>
      </div>
      <div className="btn-row"><button type="button" className="btn" onClick={generate}>🤖 Generate prompt</button></div>
      {output && (<>
        <label className="field-label" htmlFor="prompt-out">Your structured prompt</label>
        <textarea id="prompt-out" value={output} onChange={(e) => setOutput(e.target.value)} style={{ minHeight: 220 }} />
        <div className="btn-row"><CopyBtn text={output} label="Copy prompt" /></div>
      </>)}
    </div>
  );
}

function InstagramBio() {
  const [niche, setNiche] = useState("Web Developer");
  const [personality, setPersonality] = useState("coffee lover");
  const [cta, setCta] = useState("DM for projects");
  const [bios, setBios] = useState([]);
  const generate = () => {
    const templates = [
      `✨ ${niche}\n☕ ${personality}\n📩 ${cta}`,
      `${niche} | Building in public 🚀\n${personality} at heart\n👇 ${cta}`,
      `🌙 ${personality}\n💼 ${niche}\n📍 Pakistan → World\n${cta} ✉️`,
      `${niche} ✨\nTurning ideas into reality\n${cta} 👇`,
      `👋 Hey! I'm a ${niche}\n${personality} • dreamer • doer\n📩 ${cta}`,
      `🚀 ${niche}\n🎯 Helping brands grow online\n☕ ${personality}\n${cta}`,
    ];
    setBios(templates);
  };
  return (
    <div className="widget">
      <div className="row">
        {field("bio-niche", "Niche / profession", niche, setNiche)}
        {field("bio-pers", "Personality", personality, setPersonality)}
        {field("bio-cta", "Call to action", cta, setCta)}
      </div>
      <div className="btn-row"><button type="button" className="btn" onClick={generate}>📸 Generate bios</button></div>
      {bios.map((bio, i) => (
        <div key={i} className="row" style={{ alignItems: "center", justifyContent: "space-between" }}>
          <div className="output-box grow" style={{ whiteSpace: "pre-wrap" }}>{bio}<div className="hint">{bio.length}/150 characters</div></div>
          <CopyBtn text={bio} />
        </div>
      ))}
    </div>
  );
}

function CoverLetter() {
  const [name, setName] = useState("Ahmed Khan");
  const [role, setRole] = useState("Frontend Developer");
  const [company, setCompany] = useState("TechNova");
  const [years, setYears] = useState(3);
  const [strengths, setStrengths] = useState("React, clean UI design, and fast problem solving");
  const [tone, setTone] = useState("professional");
  const [output, setOutput] = useState("");
  const generate = () => setOutput(
`Dear Hiring Manager,

I am excited to apply for the ${role} position at ${company}. With ${years} years of experience, I have built a strong foundation in ${strengths}, and I am confident I can contribute to your team from day one.

In my previous work, I consistently delivered high-quality results under deadlines, collaborated closely with cross-functional teams, and focused on outcomes that matter to users and the business. ${tone === "friendly" ? "I bring energy, curiosity and a genuine love for the craft to everything I build." : "I bring a disciplined, detail-oriented approach to every project I take on."}

I would welcome the opportunity to discuss how my experience aligns with ${company}'s goals. Thank you for your time and consideration.

Sincerely,
${name}`);
  return (
    <div className="widget">
      <div className="row">
        {field("cl-name", "Your name", name, setName)}
        {field("cl-role", "Job title", role, setRole)}
        {field("cl-company", "Company", company, setCompany)}
      </div>
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="cl-years">Years of experience</label>
          <input id="cl-years" type="number" value={years} onChange={(e) => setYears(e.target.value)} /></div>
        {field("cl-strengths", "Key strengths", strengths, setStrengths)}
        <div className="grow"><label className="field-label" htmlFor="cl-tone">Tone</label>
          <select id="cl-tone" value={tone} onChange={(e) => setTone(e.target.value)}>
            <option value="professional">Professional</option>
            <option value="friendly">Friendly</option>
          </select></div>
      </div>
      <div className="btn-row"><button type="button" className="btn" onClick={generate}>💼 Generate cover letter</button></div>
      {output && (<>
        <label className="field-label" htmlFor="cl-out">Your cover letter (personalize before sending)</label>
        <textarea id="cl-out" value={output} onChange={(e) => setOutput(e.target.value)} style={{ minHeight: 300 }} />
        <div className="btn-row">
          <CopyBtn text={output} label="Copy letter" />
          <button type="button" className="btn secondary small" onClick={() => downloadBlob(new Blob([output], { type: "text/plain" }), "cover-letter.txt")}>⬇️ Download .txt</button>
        </div>
      </>)}
    </div>
  );
}

function ResumeBuilder() {
  const [name, setName] = useState("Ahmed Khan");
  const [title, setTitle] = useState("Frontend Developer");
  const [contact, setContact] = useState("ahmed@example.com · +92 300 1234567 · Taunsa, Pakistan");
  const [summary, setSummary] = useState("Frontend developer with 3 years of experience building fast, responsive websites with React and modern JavaScript.");
  const [experience, setExperience] = useState("Frontend Developer — HamzixTech Studio (2023–Present)\n• Built 20+ client websites\n• Improved page speed by 40%");
  const [education, setEducation] = useState("BS Computer Science — University (2019–2023)");
  const [skills, setSkills] = useState("React, JavaScript, HTML, CSS, Laravel, Git");
  const section = (heading, body) => (
    <div style={{ marginTop: 18 }}>
      <p className="widget-h3" style={{ margin: "0 0 6px", color: "#4f46e5", textTransform: "uppercase", fontSize: "0.95rem", letterSpacing: 1 }}>{heading}</p>
      <div style={{ whiteSpace: "pre-wrap" }}>{body}</div>
    </div>
  );
  return (
    <div className="widget">
      <div className="row">
        {field("rb-name", "Full name", name, setName)}
        {field("rb-title", "Job title", title, setTitle)}
      </div>
      <div><label className="field-label" htmlFor="rb-contact">Contact line</label>
        <input id="rb-contact" type="text" value={contact} onChange={(e) => setContact(e.target.value)} /></div>
      <div><label className="field-label" htmlFor="rb-summary">Professional summary</label>
        <textarea id="rb-summary" value={summary} onChange={(e) => setSummary(e.target.value)} style={{ minHeight: 80 }} /></div>
      <div><label className="field-label" htmlFor="rb-exp">Experience</label>
        <textarea id="rb-exp" value={experience} onChange={(e) => setExperience(e.target.value)} style={{ minHeight: 110 }} /></div>
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="rb-edu">Education</label>
          <textarea id="rb-edu" value={education} onChange={(e) => setEducation(e.target.value)} style={{ minHeight: 70 }} /></div>
        <div className="grow"><label className="field-label" htmlFor="rb-skills">Skills</label>
          <textarea id="rb-skills" value={skills} onChange={(e) => setSkills(e.target.value)} style={{ minHeight: 70 }} /></div>
      </div>
      <div style={{ background: "#fff", color: "#17172b", border: "1px solid var(--border)", borderRadius: 14, padding: 32 }}>
        <h2 style={{ margin: 0, fontSize: "1.9rem" }}>{name}</h2>
        <div style={{ color: "#4f46e5", fontWeight: 700 }}>{title}</div>
        <div style={{ color: "#5b5b74", fontSize: "0.92rem" }}>{contact}</div>
        {section("Summary", summary)}
        {section("Experience", experience)}
        {section("Education", education)}
        {section("Skills", skills)}
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => window.print()}>🖨️ Print / Save PDF</button>
      </div>
      <p className="hint">In the print dialog choose “Save as PDF”. Your data never leaves your browser.</p>
    </div>
  );
}

function LinkInBio() {
  const [name, setName] = useState("HamzixTech Studio");
  const [tagline, setTagline] = useState("Websites, AI & custom software");
  const [color, setColor] = useState("#4f46e5");
  const [links, setLinks] = useState([
    { title: "🌐 Our Website", url: "https://example.com" },
    { title: "📘 Facebook Page", url: "https://facebook.com" },
    { title: "💬 WhatsApp Us", url: "https://wa.me/923001234567" },
  ]);
  const update = (i, key, value) => setLinks(links.map((l, idx) => (idx === i ? { ...l, [key]: value } : l)));
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name} — Links</title>
<style>
body{font-family:system-ui,sans-serif;background:linear-gradient(160deg,${color},#111827);color:#fff;min-height:100vh;margin:0;display:flex;justify-content:center}
main{max-width:480px;width:100%;padding:48px 20px;text-align:center}
h1{margin:12px 0 4px;font-size:1.7rem}p{opacity:.85;margin:0 0 28px}
a{display:block;background:rgba(255,255,255,.95);color:#111827;text-decoration:none;font-weight:700;padding:16px;border-radius:14px;margin:12px 0;transition:transform .15s}
a:hover{transform:translateY(-2px)}
.avatar{width:88px;height:88px;border-radius:50%;background:#fff;color:${color};display:grid;place-items:center;font-size:2.2rem;font-weight:800;margin:0 auto}
</style></head><body><main>
<div class="avatar">${(name || "H").charAt(0).toUpperCase()}</div>
<h1>${name}</h1><p>${tagline}</p>
${links.filter((l) => l.url).map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${l.title}</a>`).join("\n")}
</main></body></html>`;
  return (
    <div className="widget">
      <div className="row">
        {field("lib-name", "Your name / brand", name, setName)}
        {field("lib-tag", "Tagline", tagline, setTagline)}
        <div><label className="field-label" htmlFor="lib-color">Theme</label>
          <input id="lib-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} /></div>
      </div>
      {links.map((link, i) => (
        <div className="row" key={i}>
          <div className="grow"><label className="field-label" htmlFor={`lib-t-${i}`}>Link {i + 1} title</label>
            <input id={`lib-t-${i}`} type="text" value={link.title} onChange={(e) => update(i, "title", e.target.value)} /></div>
          <div className="grow"><label className="field-label" htmlFor={`lib-u-${i}`}>URL</label>
            <input id={`lib-u-${i}`} type="url" value={link.url} onChange={(e) => update(i, "url", e.target.value)} /></div>
          <button type="button" className="btn secondary small" onClick={() => setLinks(links.filter((_, idx) => idx !== i))} aria-label={`Remove link ${i + 1}`}>✖</button>
        </div>
      ))}
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setLinks([...links, { title: "", url: "https://" }])}>➕ Add link</button>
        <button type="button" className="btn" onClick={() => downloadBlob(new Blob([html], { type: "text/html" }), "index.html")}>⬇️ Download HTML page</button>
      </div>
      <div style={{ background: `linear-gradient(160deg, ${color}, #111827)`, color: "#fff", borderRadius: 16, padding: 28, textAlign: "center" }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#fff", color, display: "grid", placeItems: "center", fontSize: "1.8rem", fontWeight: 800, margin: "0 auto" }}>{(name || "H").charAt(0).toUpperCase()}</div>
        <p className="widget-h3" style={{ margin: "10px 0 2px" }}>{name}</p>
        <p style={{ opacity: 0.85, marginTop: 0 }}>{tagline}</p>
        {links.filter((l) => l.url).map((l, i) => (
          <div key={i} style={{ background: "rgba(255,255,255,.95)", color: "#111827", fontWeight: 700, padding: 14, borderRadius: 12, margin: "10px 0" }}>{l.title}</div>
        ))}
      </div>
      <p className="hint">Host the downloaded index.html free on GitHub Pages, Vercel or Netlify, then put that URL in your bio.</p>
    </div>
  );
}

function MarlaKanal() {
  const units = { Marla: 272.25, Kanal: 5445, Acre: 43560, "Square Feet": 1, "Square Yards": 9, Hectare: 107639 };
  const [value, setValue] = useState(10);
  const [from, setFrom] = useState("Marla");
  const sqft = value * units[from];
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="mk-value">Value</label>
          <input id="mk-value" type="number" value={value} onChange={(e) => setValue(num(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="mk-from">Unit</label>
          <select id="mk-from" value={from} onChange={(e) => setFrom(e.target.value)}>
            {Object.keys(units).map((u) => <option key={u}>{u}</option>)}
          </select></div>
      </div>
      <div className="result-grid">
        {Object.entries(units).map(([unit, factor]) => (
          <div className="result-stat" key={unit}>
            <div className="value">{fmt(sqft / factor, 4)}</div>
            <div className="label">{unit}</div>
          </div>
        ))}
      </div>
      <p className="hint">Standard: 1 kanal = 20 marla = 5,445 sq ft · 1 acre = 8 kanal · 1 marla = 272.25 sq ft.</p>
    </div>
  );
}

function GoldCalculator() {
  const [weight, setWeight] = useState(1);
  const [unit, setUnit] = useState("tola");
  const [karat, setKarat] = useState(22);
  const [rate, setRate] = useState(450000);
  const grams = unit === "tola" ? weight * 11.664 : weight;
  const pureGrams = grams * karat / 24;
  const value = pureGrams / 11.664 * rate;
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="gold-weight">Weight</label>
          <input id="gold-weight" type="number" step="0.01" value={weight} onChange={(e) => setWeight(num(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="gold-unit">Unit</label>
          <select id="gold-unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option value="tola">Tola</option><option value="gram">Gram</option>
          </select></div>
        <div className="grow"><label className="field-label" htmlFor="gold-karat">Purity</label>
          <select id="gold-karat" value={karat} onChange={(e) => setKarat(Number(e.target.value))}>
            {[24, 22, 21, 18].map((k) => <option key={k} value={k}>{k}K</option>)}
          </select></div>
        <div className="grow"><label className="field-label" htmlFor="gold-rate">Rate per tola (24K)</label>
          <input id="gold-rate" type="number" value={rate} onChange={(e) => setRate(num(e.target.value))} /></div>
      </div>
      <div className="result-grid">
        <div className="result-stat"><div className="value">{fmt(value, 0)}</div><div className="label">Estimated value</div></div>
        <div className="result-stat"><div className="value">{fmt(grams)} g</div><div className="label">Total weight</div></div>
        <div className="result-stat"><div className="value">{fmt(pureGrams)} g</div><div className="label">Pure gold content</div></div>
      </div>
      <p className="hint">Enter today's market rate per tola. Jewellers also add making charges and deduct on buy-back.</p>
    </div>
  );
}

function PakistanTax() {
  const [monthly, setMonthly] = useState(200000);
  const [slabsText, setSlabsText] = useState("600000:0,1200000:5,2200000:15,3200000:25,4100000:30,999999999:35");
  const annual = monthly * 12;
  const { tax, rows } = useMemo(() => {
    const slabs = slabsText.split(",").map((part) => {
      const [limit, rate] = part.split(":").map(Number);
      return { limit, rate };
    }).filter((s) => Number.isFinite(s.limit) && Number.isFinite(s.rate)).sort((a, b) => a.limit - b.limit);
    let prev = 0, totalTax = 0; const breakdown = [];
    for (const slab of slabs) {
      const taxable = Math.min(annual, slab.limit) - prev;
      if (taxable > 0) {
        const amount = taxable * slab.rate / 100;
        breakdown.push({ from: prev, to: Math.min(annual, slab.limit), rate: slab.rate, amount });
        totalTax += amount;
      }
      prev = slab.limit;
      if (annual <= slab.limit) break;
    }
    return { tax: totalTax, rows: breakdown };
  }, [annual, slabsText]);
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="tax-monthly">Monthly salary (PKR)</label>
          <input id="tax-monthly" type="number" value={monthly} onChange={(e) => setMonthly(num(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="tax-annual">Annual salary</label>
          <input id="tax-annual" type="number" value={annual} onChange={(e) => setMonthly(Math.round(num(e.target.value) / 12))} /></div>
      </div>
      <div>
        <label className="field-label" htmlFor="tax-slabs">Tax slabs (annual limit:rate% — editable)</label>
        <input id="tax-slabs" type="text" value={slabsText} onChange={(e) => setSlabsText(e.target.value)} />
      </div>
      <div className="result-grid">
        <div className="result-stat"><div className="value">{fmt(tax, 0)}</div><div className="label">Annual tax (PKR)</div></div>
        <div className="result-stat"><div className="value">{fmt(tax / 12, 0)}</div><div className="label">Monthly tax</div></div>
        <div className="result-stat"><div className="value">{fmt(monthly - tax / 12, 0)}</div><div className="label">Monthly take-home</div></div>
      </div>
      {rows.length > 0 && (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>Slab income</th><th>Rate</th><th>Tax</th></tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}><td>{fmt(r.from, 0)} – {fmt(r.to, 0)}</td><td>{r.rate}%</td><td>{fmt(r.amount, 0)}</td></tr>)}</tbody>
        </table></div>
      )}
      <div className="note-box">⚠️ Estimate only. Salary tax slabs change with budgets — confirm current rates with FBR or a tax professional before filing.</div>
    </div>
  );
}

function PassportPhoto() {
  const [img, setImg] = useState(null);
  const [url, setUrl] = useState(null);
  const [size, setSize] = useState("35x45");
  const [zoom, setZoom] = useState(1);
  const [offsetY, setOffsetY] = useState(0);
  const canvasRef = useRef(null);
  const sizes = { "35x45": [413, 531], "2x2": [600, 600], "51x51": [600, 600], "33x48": [390, 567] };
  const [w, h] = sizes[size];

  const pick = (file) => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    const image = new Image();
    image.onload = () => setImg(image);
    image.src = objectUrl;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
    const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2 + offsetY);
  }, [img, w, h, zoom, offsetY]);

  const downloadSingle = () => canvasRef.current.toBlob((b) => downloadBlob(b, `passport-photo-${size}.jpg`), "image/jpeg", 0.95);
  const downloadSheet = () => {
    const sheet = document.createElement("canvas");
    sheet.width = 1800; sheet.height = 1200; // 6x4 inch at 300dpi
    const ctx = sheet.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, sheet.width, sheet.height);
    const cols = Math.floor(sheet.width / w), rows = Math.floor(sheet.height / h);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
      ctx.drawImage(canvasRef.current, c * w, r * h);
    sheet.toBlob((b) => downloadBlob(b, "passport-photo-sheet.jpg"), "image/jpeg", 0.95);
  };

  return (
    <div className="widget">
      <div className="drop-zone" role="button" tabIndex={0} aria-label="Choose a photo"
        onClick={() => document.getElementById("pp-file")?.click()}
        onKeyDown={(e) => { if (e.key === "Enter") document.getElementById("pp-file")?.click(); }}>
        <div style={{ fontSize: "2rem" }} aria-hidden="true">🛂</div>
        <strong>Choose a front-facing photo</strong>
        <div className="hint">Plain light background works best. Photo never leaves your device.</div>
        <input id="pp-file" type="file" accept="image/*" hidden onChange={(e) => { if (e.target.files[0]) pick(e.target.files[0]); }} />
      </div>
      {img && <canvas ref={canvasRef} style={{ width: 220, borderRadius: 10, border: "1px solid var(--border)", margin: "0 auto", display: "block" }} aria-label="Passport photo preview" />}
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="pp-size">Photo size</label>
          <select id="pp-size" value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="35x45">35 × 45 mm (Pakistan / EU)</option>
            <option value="2x2">2 × 2 inch (USA)</option>
            <option value="33x48">33 × 48 mm (China)</option>
          </select></div>
        <div className="grow"><label className="field-label" htmlFor="pp-zoom">Zoom</label>
          <input id="pp-zoom" type="range" min="0.7" max="2" step="0.01" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="pp-y">Move up/down</label>
          <input id="pp-y" type="range" min="-150" max="150" value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} /></div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" disabled={!img} onClick={downloadSingle}>⬇️ Download photo</button>
        <button type="button" className="btn secondary" disabled={!img} onClick={downloadSheet}>🖨️ Download print sheet (6×4")</button>
      </div>
    </div>
  );
}

function PeriodCalculator() {
  const [last, setLast] = useState(new Date().toISOString().slice(0, 10));
  const [cycle, setCycle] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const fmtDate = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const results = useMemo(() => {
    const start = new Date(`${last}T00:00:00`);
    if (Number.isNaN(start.getTime())) return [];
    return [1, 2, 3].map((n) => {
      const next = new Date(start.getTime() + n * cycle * 86400000);
      const ovulation = new Date(next.getTime() - 14 * 86400000);
      const fertileStart = new Date(ovulation.getTime() - 5 * 86400000);
      const fertileEnd = new Date(ovulation.getTime() + 1 * 86400000);
      return { next, ovulation, fertileStart, fertileEnd };
    });
  }, [last, cycle]);
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="period-last">First day of last period</label>
          <input id="period-last" type="date" value={last} onChange={(e) => setLast(e.target.value)} /></div>
        <div className="grow"><label className="field-label" htmlFor="period-cycle">Cycle length (days)</label>
          <input id="period-cycle" type="number" min="20" max="45" value={cycle} onChange={(e) => setCycle(num(e.target.value) || 28)} /></div>
        <div className="grow"><label className="field-label" htmlFor="period-len">Period length (days)</label>
          <input id="period-len" type="number" min="1" max="10" value={periodLength} onChange={(e) => setPeriodLength(num(e.target.value) || 5)} /></div>
      </div>
      <div className="table-wrap"><table className="data-table">
        <thead><tr><th>Next period starts</th><th>Ovulation (est.)</th><th>Fertile window</th></tr></thead>
        <tbody>{results.map((r, i) => (
          <tr key={i}><td>{fmtDate(r.next)}</td><td>{fmtDate(r.ovulation)}</td><td>{fmtDate(r.fertileStart)} – {fmtDate(r.fertileEnd)}</td></tr>
        ))}</tbody>
      </table></div>
      <p className="hint">Estimates only — cycles vary. Not a contraception method; consult a healthcare professional for personal advice.</p>
    </div>
  );
}

function PregnancyCalculator() {
  const [last, setLast] = useState(new Date(Date.now() - 70 * 86400000).toISOString().slice(0, 10));
  const fmtDate = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const info = useMemo(() => {
    const start = new Date(`${last}T00:00:00`);
    if (Number.isNaN(start.getTime())) return null;
    const due = new Date(start.getTime() + 280 * 86400000);
    const days = Math.floor((Date.now() - start.getTime()) / 86400000);
    const weeks = Math.floor(days / 7);
    const trimester = weeks < 13 ? "First" : weeks < 27 ? "Second" : "Third";
    return { due, days, weeks, extraDays: days % 7, trimester, remaining: Math.max(0, 280 - days) };
  }, [last]);
  return (
    <div className="widget">
      <div><label className="field-label" htmlFor="preg-last">First day of last period</label>
        <input id="preg-last" type="date" value={last} onChange={(e) => setLast(e.target.value)} /></div>
      {info && (
        <div className="result-grid">
          <div className="result-stat"><div className="value">{fmtDate(info.due)}</div><div className="label">Estimated due date</div></div>
          <div className="result-stat"><div className="value">{info.weeks}w {info.extraDays}d</div><div className="label">Current pregnancy age</div></div>
          <div className="result-stat"><div className="value">{info.trimester}</div><div className="label">Trimester</div></div>
          <div className="result-stat"><div className="value">{info.remaining} days</div><div className="label">Days to go</div></div>
        </div>
      )}
      <p className="hint">Based on the standard 280-day estimate. Only ~5% of babies arrive on the exact due date — follow your doctor's guidance.</p>
    </div>
  );
}

const TYPING_TEXTS = [
  "The quick brown fox jumps over the lazy dog while the sun rises over the quiet village and birds begin their morning songs in the tall green trees near the river bank.",
  "Success usually comes to those who are too busy to be looking for it. Hard work beats talent when talent does not work hard, so keep practicing every single day.",
  "Technology has changed the way we learn, work and communicate with each other. A small device in your pocket now connects you to people across the whole world instantly.",
];
function TypingSpeedTest() {
  const [textIndex, setTextIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState(null);
  const [finished, setFinished] = useState(null);
  const target = TYPING_TEXTS[textIndex];

  const onType = (value) => {
    if (!startedAt && value.length === 1) setStartedAt(Date.now());
    setTyped(value);
    if (value.length >= target.length && startedAt) {
      const minutes = (Date.now() - startedAt) / 60000;
      const correct = [...target].filter((ch, i) => value[i] === ch).length;
      setFinished({
        wpm: Math.round(correct / 5 / minutes),
        accuracy: Math.round(correct / target.length * 100),
      });
    }
  };
  const reset = (next = false) => {
    setTyped(""); setStartedAt(null); setFinished(null);
    if (next) setTextIndex((textIndex + 1) % TYPING_TEXTS.length);
  };
  const liveWpm = startedAt && typed.length > 5
    ? Math.round(([...typed].filter((ch, i) => target[i] === ch).length / 5) / ((Date.now() - startedAt) / 60000))
    : 0;
  return (
    <div className="widget">
      <div className="output-box" style={{ fontSize: "1.08rem", lineHeight: 1.8 }} aria-label="Text to type">
        {[...target].map((ch, i) => (
          <span key={i} style={{
            color: i < typed.length ? (typed[i] === ch ? "var(--success)" : "var(--error)") : "inherit",
            background: i === typed.length ? "var(--accent-soft)" : "transparent",
          }}>{ch}</span>
        ))}
      </div>
      <div>
        <label className="field-label" htmlFor="typing-input">Type here — timer starts on first key</label>
        <textarea id="typing-input" value={typed} onChange={(e) => onType(e.target.value)} placeholder="Start typing…" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} />
      </div>
      <div className="result-grid">
        <div className="result-stat"><div className="value">{finished ? finished.wpm : liveWpm}</div><div className="label">WPM</div></div>
        <div className="result-stat"><div className="value">{finished ? `${finished.accuracy}%` : "—"}</div><div className="label">Accuracy</div></div>
        <div className="result-stat"><div className="value">{Math.round(typed.length / target.length * 100)}%</div><div className="label">Progress</div></div>
      </div>
      {finished && <div className="success-box">🏁 {finished.wpm} WPM with {finished.accuracy}% accuracy. {finished.wpm >= 60 ? "Fast!" : finished.wpm >= 40 ? "Solid average speed." : "Keep practicing daily!"}</div>}
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => reset(false)}>Restart</button>
        <button type="button" className="btn" onClick={() => reset(true)}>New paragraph</button>
      </div>
    </div>
  );
}

function ReactionTimeTest() {
  const [state, setState] = useState("idle"); // idle | waiting | ready | done | early
  const [times, setTimes] = useState([]);
  const [lastTime, setLastTime] = useState(null);
  const timeoutRef = useRef(null);
  const readyAt = useRef(0);

  const start = () => {
    setState("waiting");
    timeoutRef.current = setTimeout(() => { setState("ready"); readyAt.current = performance.now(); }, 1200 + Math.random() * 2800);
  };
  const click = () => {
    if (state === "waiting") {
      clearTimeout(timeoutRef.current);
      setState("early");
    } else if (state === "ready") {
      const ms = Math.round(performance.now() - readyAt.current);
      setLastTime(ms);
      setTimes((t) => [...t.slice(-9), ms]);
      setState("done");
    } else {
      start();
    }
  };
  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null;
  const best = times.length ? Math.min(...times) : null;
  const bg = state === "waiting" ? "#dc2626" : state === "ready" ? "#16a34a" : "var(--accent-soft)";
  const label = state === "idle" ? "Click to start" : state === "waiting" ? "Wait for green…"
    : state === "ready" ? "CLICK!" : state === "early" ? "Too soon! Click to retry"
    : `${lastTime} ms — click to go again`;
  return (
    <div className="widget">
      <button type="button" onClick={click} aria-label="Reaction test area"
        style={{ height: 280, borderRadius: 18, border: "none", background: bg, color: state === "idle" || state === "done" || state === "early" ? "var(--text)" : "#fff", fontSize: "1.8rem", fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }}>
        {label}
      </button>
      {times.length > 0 && (
        <div className="result-grid">
          <div className="result-stat"><div className="value">{lastTime} ms</div><div className="label">Last attempt</div></div>
          <div className="result-stat"><div className="value">{avg} ms</div><div className="label">Average ({times.length})</div></div>
          <div className="result-stat"><div className="value">{best} ms</div><div className="label">Best</div></div>
        </div>
      )}
      <p className="hint">Average human reaction is ~250ms. Under 200ms is excellent.</p>
    </div>
  );
}

function SudokuGenerator() {
  const [difficulty, setDifficulty] = useState("medium");
  const [puzzle, setPuzzle] = useState(null);
  const [solution, setSolution] = useState(null);
  const [entries, setEntries] = useState({});
  const [message, setMessage] = useState("");

  const generate = () => {
    const grid = Array.from({ length: 9 }, () => Array(9).fill(0));
    const valid = (r, c, n) => {
      for (let i = 0; i < 9; i++) if (grid[r][i] === n || grid[i][c] === n) return false;
      const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (grid[br + i][bc + j] === n) return false;
      return true;
    };
    const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);
    const fill = (pos = 0) => {
      if (pos === 81) return true;
      const r = Math.floor(pos / 9), c = pos % 9;
      for (const n of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
        if (valid(r, c, n)) { grid[r][c] = n; if (fill(pos + 1)) return true; grid[r][c] = 0; }
      }
      return false;
    };
    fill();
    const solved = grid.map((row) => [...row]);
    const removeCount = difficulty === "easy" ? 36 : difficulty === "medium" ? 46 : 54;
    const cells = shuffle([...Array(81).keys()]);
    const countSolutions = (g, limit = 2) => {
      let count = 0;
      const solve = (pos) => {
        if (count >= limit) return;
        if (pos === 81) { count++; return; }
        const r = Math.floor(pos / 9), c = pos % 9;
        if (g[r][c]) { solve(pos + 1); return; }
        for (let n = 1; n <= 9; n++) {
          let ok = true;
          for (let i = 0; i < 9 && ok; i++) if (g[r][i] === n || g[i][c] === n) ok = false;
          const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
          for (let i = 0; i < 3 && ok; i++) for (let j = 0; j < 3; j++) if (g[br + i][bc + j] === n) ok = false;
          if (ok) { g[r][c] = n; solve(pos + 1); g[r][c] = 0; }
        }
      };
      solve(0);
      return count;
    };
    let removed = 0;
    for (const cell of cells) {
      if (removed >= removeCount) break;
      const r = Math.floor(cell / 9), c = cell % 9;
      const backup = grid[r][c];
      grid[r][c] = 0;
      const copy = grid.map((row) => [...row]);
      if (countSolutions(copy) !== 1) grid[r][c] = backup;
      else removed++;
    }
    setPuzzle(grid);
    setSolution(solved);
    setEntries({});
    setMessage("");
  };

  useEffect(() => { generate(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const check = () => {
    if (!puzzle) return;
    let wrong = 0, empty = 0;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
      if (puzzle[r][c]) continue;
      const value = Number(entries[`${r}-${c}`]);
      if (!value) empty++;
      else if (value !== solution[r][c]) wrong++;
    }
    setMessage(wrong === 0 && empty === 0 ? "🎉 Solved! Perfect puzzle."
      : wrong > 0 ? `❌ ${wrong} incorrect cell${wrong > 1 ? "s" : ""}${empty ? `, ${empty} still empty` : ""}.`
      : `✅ No mistakes so far — ${empty} cells to go.`);
  };

  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="sudoku-diff">Difficulty</label>
          <select id="sudoku-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
          </select></div>
        <button type="button" className="btn" onClick={generate}>🧩 New puzzle</button>
        <button type="button" className="btn secondary" onClick={check}>Check solution</button>
      </div>
      {puzzle && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(9, 1fr)", maxWidth: 460, margin: "0 auto", border: "3px solid var(--text)", borderRadius: 8, overflow: "hidden" }} role="grid" aria-label="Sudoku grid">
          {puzzle.map((row, r) => row.map((value, c) => {
            const key = `${r}-${c}`;
            const entry = entries[key];
            const wrong = entry && Number(entry) !== solution[r][c];
            return (
              <input key={key} type="number" min="1" max="9" inputMode="numeric"
                aria-label={`Row ${r + 1} column ${c + 1}`}
                value={value || entry || ""}
                readOnly={Boolean(value)}
                onChange={(e) => setEntries({ ...entries, [key]: e.target.value.slice(-1) })}
                style={{
                  width: "100%", aspectRatio: "1", textAlign: "center", fontSize: "1.15rem",
                  fontWeight: value ? 800 : 600, padding: 0, borderRadius: 0,
                  border: "1px solid var(--border)",
                  borderRight: c % 3 === 2 && c < 8 ? "3px solid var(--text)" : undefined,
                  borderBottom: r % 3 === 2 && r < 8 ? "3px solid var(--text)" : undefined,
                  background: value ? "var(--surface-2)" : wrong ? "var(--error-bg)" : "var(--surface)",
                  color: wrong ? "var(--error)" : "var(--text)",
                }} />
            );
          }))}
        </div>
      )}
      {message && <div className={message.startsWith("🎉") || message.startsWith("✅") ? "success-box" : "error-box"}>{message}</div>}
    </div>
  );
}

const BABY_NAMES = {
  muslimBoy: [["Muhammad", "Praiseworthy"], ["Ahmed", "Most praised"], ["Ali", "Exalted"], ["Hassan", "Handsome, good"], ["Hussain", "Little handsome one"], ["Bilal", "Moisture, freshness"], ["Usman", "Wise"], ["Hamza", "Lion, steadfast"], ["Ibrahim", "Father of nations"], ["Yusuf", "God increases"], ["Omar", "Long-lived, flourishing"], ["Zayd", "Growth, abundance"], ["Talha", "Kind of tree"], ["Saad", "Happiness, good fortune"], ["Rayyan", "Gate of Paradise for those who fast"], ["Ayaan", "Gift of God"], ["Arham", "Most merciful"], ["Huzaifa", "Companion of the Prophet"], ["Abdullah", "Servant of Allah"], ["Mustafa", "Chosen one"]],
  muslimGirl: [["Fatima", "One who abstains"], ["Ayesha", "Alive, prosperous"], ["Maryam", "Beloved, Mary"], ["Khadija", "Premature child, first wife of the Prophet"], ["Zainab", "Fragrant flower"], ["Hafsa", "Young lioness"], ["Amna", "Safe, peaceful"], ["Noor", "Light"], ["Iqra", "Read, recite"], ["Mahnoor", "Moonlight"], ["Anaya", "Care, protection"], ["Eshal", "Flower of Paradise"], ["Hoorain", "Beautiful eyes"], ["Inaya", "Concern, care"], ["Zoya", "Loving, caring"], ["Alisha", "Protected by God"], ["Maha", "Moon, beautiful eyes"], ["Rania", "Queenly, gazing"], ["Sana", "Brilliance, praise"], ["Hira", "Diamond, cave of revelation"]],
  englishBoy: [["James", "Supplanter"], ["Liam", "Strong-willed warrior"], ["Noah", "Rest, comfort"], ["Oliver", "Olive tree"], ["Elijah", "My God is Yahweh"], ["Lucas", "Light-giving"], ["Mason", "Stone worker"], ["Ethan", "Strong, firm"], ["Logan", "Little hollow"], ["Jack", "God is gracious"], ["Henry", "Home ruler"], ["Leo", "Lion"], ["Owen", "Young warrior"], ["Caleb", "Faithful, devoted"], ["Ryan", "Little king"], ["Adam", "Earth, man"], ["Luke", "Light"], ["Daniel", "God is my judge"], ["Samuel", "Heard by God"], ["David", "Beloved"]],
  englishGirl: [["Olivia", "Olive tree"], ["Emma", "Universal, whole"], ["Ava", "Life, bird"], ["Sophia", "Wisdom"], ["Isabella", "Devoted to God"], ["Mia", "Mine, beloved"], ["Evelyn", "Wished-for child"], ["Harper", "Harp player"], ["Luna", "Moon"], ["Ella", "Beautiful fairy"], ["Grace", "Grace, blessing"], ["Chloe", "Blooming"], ["Lily", "Lily flower, purity"], ["Aria", "Melody, air"], ["Scarlett", "Red"], ["Hannah", "Grace, favor"], ["Nora", "Light, honor"], ["Zoey", "Life"], ["Ruby", "Red gemstone"], ["Alice", "Noble"]],
};
function BabyNameGenerator() {
  const [gender, setGender] = useState("muslimBoy");
  const [suggestions, setSuggestions] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const generate = () => {
    const list = [...BABY_NAMES[gender]].sort(() => Math.random() - 0.5).slice(0, 6);
    setSuggestions(list);
  };
  useEffect(generate, [gender]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="widget">
      <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }} role="group" aria-label="Name list">
        {[["muslimBoy", "👦 Muslim Boys"], ["muslimGirl", "👧 Muslim Girls"], ["englishBoy", "👦 English Boys"], ["englishGirl", "👧 English Girls"]].map(([key, label]) => (
          <button key={key} type="button" className={`chip${gender === key ? " active" : ""}`} onClick={() => setGender(key)}>{label}</button>
        ))}
      </div>
      <div className="grid" style={{ margin: 0 }}>
        {suggestions.map(([name, meaning]) => (
          <div key={name} className="tool-card">
            <p className="widget-h3">{name}</p>
            <p>{meaning}</p>
            <button type="button" className="btn secondary small"
              onClick={() => setFavorites(favorites.includes(name) ? favorites.filter((f) => f !== name) : [...favorites, name])}>
              {favorites.includes(name) ? "❤️ Saved" : "🤍 Save favorite"}
            </button>
          </div>
        ))}
      </div>
      <div className="btn-row"><button type="button" className="btn" onClick={generate}>👶 More names</button></div>
      {favorites.length > 0 && <p className="hint">❤️ Your shortlist: {favorites.join(", ")}</p>}
    </div>
  );
}

function ImageUpscaler() {
  const [file, setFile] = useState(null);
  const [img, setImg] = useState(null);
  const [factor, setFactor] = useState(2);
  const [result, setResult] = useState(null);
  const pick = (picked) => {
    setFile(picked); setResult(null);
    const image = new Image();
    image.onload = () => setImg(image);
    image.src = URL.createObjectURL(picked);
  };
  const upscale = () => {
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth * factor;
    canvas.height = img.naturalHeight * factor;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      const filename = `${(file.name || "image").replace(/\.[^.]+$/, "")}-${factor}x.png`;
      setResult({ blob, filename, url: URL.createObjectURL(blob) });
      downloadBlob(blob, filename);
    }, "image/png");
  };
  return (
    <div className="widget">
      <div className="drop-zone" role="button" tabIndex={0} aria-label="Choose an image to upscale"
        onClick={() => document.getElementById("up-file")?.click()}
        onKeyDown={(e) => { if (e.key === "Enter") document.getElementById("up-file")?.click(); }}>
        <div style={{ fontSize: "2rem" }} aria-hidden="true">🔎</div>
        <strong>Choose an image to enlarge</strong>
        <div className="hint">Click to browse. Image never leaves your device.</div>
        <input id="up-file" type="file" accept="image/*" hidden onChange={(e) => { if (e.target.files[0]) pick(e.target.files[0]); }} />
      </div>
      {img && <p className="hint">📄 {file.name} · {img.naturalWidth}×{img.naturalHeight}px → {img.naturalWidth * factor}×{img.naturalHeight * factor}px</p>}
      <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }}>
        {[2, 4].map((f) => <button key={f} type="button" className={`chip${factor === f ? " active" : ""}`} onClick={() => setFactor(f)}>{f}x larger</button>)}
      </div>
      <div className="note-box">Honest note: this is high-quality smooth scaling, not AI reconstruction — it enlarges cleanly but cannot invent detail that was never in the original.</div>
      <div className="btn-row">
        <button type="button" className="btn" disabled={!img} onClick={upscale}>🔎 Upscale {factor}x</button>
        {result && <button type="button" className="btn secondary" onClick={() => downloadBlob(result.blob, result.filename)}>⬇️ Download again</button>}
      </div>
      {result && <img src={result.url} alt="Upscaled result" className="preview-img" />}
    </div>
  );
}

function BlurImageTool() {
  const [file, setFile] = useState(null);
  const [img, setImg] = useState(null);
  const [mode, setMode] = useState("blur");
  const [strength, setStrength] = useState(12);
  const [selection, setSelection] = useState(null);
  const canvasRef = useRef(null);
  const dragStart = useRef(null);

  const pick = (picked) => {
    setFile(picked); setSelection(null);
    const image = new Image();
    image.onload = () => setImg(image);
    image.src = URL.createObjectURL(picked);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const applyTo = (x, y, w, h) => {
      if (mode === "blur") {
        ctx.save();
        ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
        ctx.filter = `blur(${strength}px)`;
        ctx.drawImage(img, 0, 0);
        ctx.restore();
      } else {
        const pixel = Math.max(4, strength);
        const small = document.createElement("canvas");
        small.width = Math.max(1, Math.floor(w / pixel));
        small.height = Math.max(1, Math.floor(h / pixel));
        small.getContext("2d").drawImage(img, x, y, w, h, 0, 0, small.width, small.height);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(small, x, y, w, h);
        ctx.imageSmoothingEnabled = true;
      }
    };
    if (selection) applyTo(selection.x, selection.y, selection.w, selection.h);
    else applyTo(0, 0, canvas.width, canvas.height);
    if (selection) {
      ctx.strokeStyle = "#4f46e5"; ctx.lineWidth = Math.max(2, canvas.width / 300);
      ctx.setLineDash([10, 8]);
      ctx.strokeRect(selection.x, selection.y, selection.w, selection.h);
    }
  }, [img, mode, strength, selection]);

  const canvasPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    return {
      x: (point.clientX - rect.left) / rect.width * canvasRef.current.width,
      y: (point.clientY - rect.top) / rect.height * canvasRef.current.height,
    };
  };
  const download = () => {
    // redraw without selection outline
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const sel = selection || { x: 0, y: 0, w: canvas.width, h: canvas.height };
    if (mode === "blur") {
      ctx.save(); ctx.beginPath(); ctx.rect(sel.x, sel.y, sel.w, sel.h); ctx.clip();
      ctx.filter = `blur(${strength}px)`; ctx.drawImage(img, 0, 0); ctx.restore();
    } else {
      const pixel = Math.max(4, strength);
      const small = document.createElement("canvas");
      small.width = Math.max(1, Math.floor(sel.w / pixel));
      small.height = Math.max(1, Math.floor(sel.h / pixel));
      small.getContext("2d").drawImage(img, sel.x, sel.y, sel.w, sel.h, 0, 0, small.width, small.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(small, sel.x, sel.y, sel.w, sel.h);
      ctx.imageSmoothingEnabled = true;
    }
    canvas.toBlob((blob) => downloadBlob(blob, "blurred-image.png"), "image/png");
  };

  return (
    <div className="widget">
      <div className="drop-zone" role="button" tabIndex={0} aria-label="Choose an image to blur"
        onClick={() => document.getElementById("blur-file")?.click()}
        onKeyDown={(e) => { if (e.key === "Enter") document.getElementById("blur-file")?.click(); }}>
        <div style={{ fontSize: "2rem" }} aria-hidden="true">🌫️</div>
        <strong>Choose an image</strong>
        <div className="hint">Then drag on the image to select an area, or blur everything.</div>
        <input id="blur-file" type="file" accept="image/*" hidden onChange={(e) => { if (e.target.files[0]) pick(e.target.files[0]); }} />
      </div>
      {file && <p className="hint">📄 {file.name}</p>}
      {img && (
        <canvas ref={canvasRef} className="preview-img" style={{ width: "100%", cursor: "crosshair", touchAction: "none" }}
          aria-label="Drag to select area to blur"
          onMouseDown={(e) => { dragStart.current = canvasPos(e); }}
          onMouseMove={(e) => {
            if (!dragStart.current) return;
            const p = canvasPos(e);
            setSelection({
              x: Math.min(dragStart.current.x, p.x), y: Math.min(dragStart.current.y, p.y),
              w: Math.abs(p.x - dragStart.current.x), h: Math.abs(p.y - dragStart.current.y),
            });
          }}
          onMouseUp={() => { dragStart.current = null; }}
          onTouchStart={(e) => { dragStart.current = canvasPos(e); }}
          onTouchMove={(e) => {
            if (!dragStart.current) return;
            const p = canvasPos(e);
            setSelection({
              x: Math.min(dragStart.current.x, p.x), y: Math.min(dragStart.current.y, p.y),
              w: Math.abs(p.x - dragStart.current.x), h: Math.abs(p.y - dragStart.current.y),
            });
          }}
          onTouchEnd={() => { dragStart.current = null; }} />
      )}
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="blur-mode">Effect</label>
          <select id="blur-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="blur">Blur</option><option value="pixelate">Pixelate</option>
          </select></div>
        <div className="grow"><label className="field-label" htmlFor="blur-strength">Strength: {strength}</label>
          <input id="blur-strength" type="range" min="4" max="40" value={strength} onChange={(e) => setStrength(Number(e.target.value))} /></div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" disabled={!img} onClick={download}>⬇️ Download protected image</button>
        {selection && <button type="button" className="btn secondary" onClick={() => setSelection(null)}>Blur whole image instead</button>}
      </div>
    </div>
  );
}

function TotpGenerator() {
  const [secret, setSecret] = useState("");
  const [issuer, setIssuer] = useState("HamzixTech Studio");
  const [account, setAccount] = useState("user@example.com");
  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [qr, setQr] = useState("");

  const base32 = (bytes) => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    let bits = 0, value = 0, output = "";
    for (const byte of bytes) {
      value = (value << 8) | byte; bits += 8;
      while (bits >= 5) { output += alphabet[(value >>> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits > 0) output += alphabet[(value << (5 - bits)) & 31];
    return output;
  };
  const base32Decode = (str) => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    let bits = 0, value = 0; const bytes = [];
    for (const ch of str.replace(/=+$/, "").toUpperCase()) {
      value = (value << 5) | alphabet.indexOf(ch); bits += 5;
      if (bits >= 8) { bytes.push((value >>> (bits - 8)) & 255); bits -= 8; }
    }
    return new Uint8Array(bytes);
  };

  const generate = async () => {
    const bytes = crypto.getRandomValues(new Uint8Array(20));
    setSecret(base32(bytes));
  };

  useEffect(() => { generate(); }, []);

  useEffect(() => {
    if (!secret) return;
    let cancelled = false;
    const update = async () => {
      const counter = Math.floor(Date.now() / 30000);
      setSecondsLeft(30 - Math.floor(Date.now() / 1000) % 30);
      const counterBytes = new ArrayBuffer(8);
      new DataView(counterBytes).setUint32(4, counter);
      const key = await crypto.subtle.importKey("raw", base32Decode(secret), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
      const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, counterBytes));
      const offset = signature[signature.length - 1] & 0x0f;
      const binary = ((signature[offset] & 0x7f) << 24) | (signature[offset + 1] << 16) | (signature[offset + 2] << 8) | signature[offset + 3];
      if (!cancelled) setCode(String(binary % 1000000).padStart(6, "0"));
    };
    update();
    const timer = setInterval(update, 1000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [secret]);

  useEffect(() => {
    if (!secret) return;
    const uri = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}`;
    import("qrcode").then(({ default: QRCode }) => QRCode.toDataURL(uri, { width: 512, margin: 2 }).then(setQr));
  }, [secret, issuer, account]);

  return (
    <div className="widget">
      <div className="row">
        {field("totp-issuer", "Issuer / app name", issuer, setIssuer)}
        {field("totp-account", "Account", account, setAccount)}
      </div>
      <div className="row" style={{ alignItems: "center" }}>
        {qr && <img src={qr} alt="TOTP QR code" style={{ width: 200, height: 200, borderRadius: 12 }} />}
        <div className="grow">
          <p className="hint">Scan with Google Authenticator / Authy, or enter the secret manually:</p>
          <div className="output-box mono" style={{ wordBreak: "break-all" }}>{secret}</div>
          <div style={{ fontSize: "2.4rem", fontWeight: 900, letterSpacing: 4 }}>{code || "------"}</div>
          <p className="hint">New code in {secondsLeft}s</p>
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={generate}>🔑 Generate new secret</button>
        <CopyBtn text={secret} label="Copy secret" />
        <CopyBtn text={code} label="Copy code" />
      </div>
      <div className="note-box">Keep the secret as safe as a password — anyone with it can generate your 2FA codes. It is generated locally and never transmitted.</div>
    </div>
  );
}

function QrMenuGenerator() {
  const [restaurant, setRestaurant] = useState("HamzixTech Café");
  const [menuUrl, setMenuUrl] = useState("https://example.com/menu");
  const [items, setItems] = useState([
    { category: "Main Course", name: "Chicken Biryani", price: "350" },
    { category: "Main Course", name: "Chicken Karahi (Half)", price: "900" },
    { category: "Drinks", name: "Mint Margarita", price: "200" },
    { category: "Drinks", name: "Cold Drink", price: "80" },
  ]);
  const [qr, setQr] = useState("");
  const update = (i, key, value) => setItems(items.map((item, idx) => (idx === i ? { ...item, [key]: value } : item)));
  const categories = [...new Set(items.map((i) => i.category))];
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${restaurant} — Menu</title>
<style>body{font-family:system-ui,sans-serif;background:#fff8f0;color:#222;margin:0}main{max-width:640px;margin:0 auto;padding:32px 20px}h1{text-align:center;color:#b45309}h2{color:#b45309;border-bottom:2px solid #f59e0b;padding-bottom:6px}.item{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px dashed #ddd}.price{font-weight:800}</style>
</head><body><main><h1>🍽️ ${restaurant}</h1>
${categories.map((cat) => `<h2>${cat}</h2>` + items.filter((i) => i.category === cat).map((i) => `<div class="item"><span>${i.name}</span><span class="price">${i.price}</span></div>`).join("\n")).join("\n")}
</main></body></html>`;
  const makeQr = async () => {
    const QRCode = (await import("qrcode")).default;
    setQr(await QRCode.toDataURL(menuUrl, { width: 640, margin: 2 }));
  };
  return (
    <div className="widget">
      <div className="row">
        {field("menu-name", "Restaurant name", restaurant, setRestaurant)}
        {field("menu-url", "Menu page URL (where you will host it)", menuUrl, setMenuUrl, { type: "url" })}
      </div>
      {items.map((item, i) => (
        <div className="row" key={i}>
          <div className="grow"><label className="field-label" htmlFor={`menu-cat-${i}`}>Category</label>
            <input id={`menu-cat-${i}`} type="text" value={item.category} onChange={(e) => update(i, "category", e.target.value)} /></div>
          <div className="grow"><label className="field-label" htmlFor={`menu-item-${i}`}>Item</label>
            <input id={`menu-item-${i}`} type="text" value={item.name} onChange={(e) => update(i, "name", e.target.value)} /></div>
          <div style={{ width: 120 }}><label className="field-label" htmlFor={`menu-price-${i}`}>Price</label>
            <input id={`menu-price-${i}`} type="text" value={item.price} onChange={(e) => update(i, "price", e.target.value)} /></div>
          <button type="button" className="btn secondary small" onClick={() => setItems(items.filter((_, idx) => idx !== i))} aria-label={`Remove item ${i + 1}`}>✖</button>
        </div>
      ))}
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setItems([...items, { category: "Main Course", name: "", price: "" }])}>➕ Add item</button>
        <button type="button" className="btn" onClick={() => downloadBlob(new Blob([html], { type: "text/html" }), "menu.html")}>⬇️ Download menu page</button>
        <button type="button" className="btn secondary" onClick={makeQr}>Generate QR code</button>
      </div>
      {qr && (
        <div style={{ textAlign: "center" }}>
          <img src={qr} alt="Menu QR code" style={{ width: 240, height: 240 }} />
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <a className="btn small" href={qr} download="menu-qr.png">⬇️ Download QR PNG</a>
          </div>
        </div>
      )}
      <p className="hint">Host menu.html free (GitHub Pages/Vercel/Netlify), set its URL above, then print the QR for tables.</p>
    </div>
  );
}

function BusinessCardGenerator() {
  const [name, setName] = useState("Ahmed Khan");
  const [title, setTitle] = useState("Founder & Developer");
  const [company, setCompany] = useState("HamzixTech Studio");
  const [phone, setPhone] = useState("+92 300 1234567");
  const [email, setEmail] = useState("hello@hamzixtechstudio.com");
  const [website, setWebsite] = useState("hamzixtechstudio.dpdns.org");
  const [theme, setTheme] = useState("#4f46e5");
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, theme); grad.addColorStop(1, "#111827");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 26, H);
    ctx.fillStyle = "#17172b"; ctx.textAlign = "left";
    ctx.font = "800 54px Arial, sans-serif";
    ctx.fillText(name || "Your Name", 70, 130);
    ctx.fillStyle = theme; ctx.font = "700 32px Arial, sans-serif";
    ctx.fillText(title || "Job Title", 70, 185);
    ctx.fillStyle = "#5b5b74"; ctx.font = "600 28px Arial, sans-serif";
    ctx.fillText(company, 70, 240);
    ctx.font = "28px Arial, sans-serif"; ctx.fillStyle = "#33334d";
    ctx.fillText(`📞 ${phone}`, 70, 400);
    ctx.fillText(`✉️ ${email}`, 70, 455);
    ctx.fillText(`🌐 ${website}`, 70, 510);
    ctx.beginPath(); ctx.arc(W - 120, 120, 62, 0, Math.PI * 2);
    ctx.fillStyle = grad; ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 54px Arial, sans-serif"; ctx.textAlign = "center";
    ctx.fillText((company || "H").charAt(0).toUpperCase(), W - 120, 140);
  }, [name, title, company, phone, email, website, theme]);

  const download = () => canvasRef.current.toBlob((b) => downloadBlob(b, "business-card.png"), "image/png");
  return (
    <div className="widget">
      <canvas ref={canvasRef} width={1050} height={600} style={{ width: "100%", borderRadius: 14, border: "1px solid var(--border)" }} aria-label="Business card preview" />
      <div className="row">
        {field("bc-name", "Name", name, setName)}
        {field("bc-title", "Job title", title, setTitle)}
        {field("bc-company", "Company", company, setCompany)}
      </div>
      <div className="row">
        {field("bc-phone", "Phone", phone, setPhone, { type: "tel" })}
        {field("bc-email", "Email", email, setEmail, { type: "email" })}
        {field("bc-web", "Website", website, setWebsite)}
        <div><label className="field-label" htmlFor="bc-theme">Theme</label>
          <input id="bc-theme" type="color" value={theme} onChange={(e) => setTheme(e.target.value)} /></div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={download}>⬇️ Download card PNG (1050×600)</button>
      </div>
    </div>
  );
}

export const widgetsTrending = {
  "ai-prompt-generator": AiPromptGenerator,
  "instagram-bio-generator": InstagramBio,
  "cover-letter-generator": CoverLetter,
  "resume-builder": ResumeBuilder,
  "link-in-bio-generator": LinkInBio,
  "marla-kanal-converter": MarlaKanal,
  "gold-price-calculator": GoldCalculator,
  "pakistan-income-tax-calculator": PakistanTax,
  "passport-photo-maker": PassportPhoto,
  "period-calculator": PeriodCalculator,
  "pregnancy-calculator": PregnancyCalculator,
  "typing-speed-test": TypingSpeedTest,
  "reaction-time-test": ReactionTimeTest,
  "sudoku-generator": SudokuGenerator,
  "baby-name-generator": BabyNameGenerator,
  "image-upscaler": ImageUpscaler,
  "blur-image-tool": BlurImageTool,
  "totp-generator": TotpGenerator,
  "qr-menu-generator": QrMenuGenerator,
  "business-card-generator": BusinessCardGenerator,
};
