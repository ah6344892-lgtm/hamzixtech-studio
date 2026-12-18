"use client";

// Text/Dev, calculator, business and generator expansion widgets.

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

/* Diff checker (LCS line diff) */
function DiffChecker() {
  const [a, setA] = useState("The quick brown fox\njumps over the lazy dog.\nThis line stays the same.");
  const [b, setB] = useState("The quick red fox\njumps over the lazy dog.\nThis line stays the same.\nA brand new line.");
  const diff = useMemo(() => {
    const A = a.split("\n"), B = b.split("\n");
    const m = A.length, n = B.length;
    if (m * n > 400000) return null;
    const dp = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--)
      dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const rows = []; let i = 0, j = 0;
    while (i < m && j < n) {
      if (A[i] === B[j]) { rows.push({ type: "same", text: A[i] }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { rows.push({ type: "removed", text: A[i] }); i++; }
      else { rows.push({ type: "added", text: B[j] }); j++; }
    }
    while (i < m) rows.push({ type: "removed", text: A[i++] });
    while (j < n) rows.push({ type: "added", text: B[j++] });
    return rows;
  }, [a, b]);
  const added = diff?.filter((r) => r.type === "added").length || 0;
  const removed = diff?.filter((r) => r.type === "removed").length || 0;
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="diff-a">Original text</label>
          <textarea id="diff-a" value={a} onChange={(e) => setA(e.target.value)} /></div>
        <div className="grow"><label className="field-label" htmlFor="diff-b">New text</label>
          <textarea id="diff-b" value={b} onChange={(e) => setB(e.target.value)} /></div>
      </div>
      <div className="btn-row">
        <span className="badge">+{added} added</span><span className="badge">−{removed} removed</span>
        <button type="button" className="btn secondary small" onClick={() => { setA(""); setB(""); }}>Clear</button>
      </div>
      {diff ? (
        <div className="output-box mono" aria-label="Differences">
          {diff.map((row, i) => (
            <div key={i} style={{
              background: row.type === "added" ? "var(--success-bg)" : row.type === "removed" ? "var(--error-bg)" : "transparent",
              color: row.type === "added" ? "var(--success)" : row.type === "removed" ? "var(--error)" : "inherit",
              padding: "2px 8px", borderRadius: 4, whiteSpace: "pre-wrap", wordBreak: "break-word",
            }}>
              {row.type === "added" ? "+ " : row.type === "removed" ? "− " : "  "}{row.text || " "}
            </div>
          ))}
        </div>
      ) : <div className="note-box">Texts are too large to compare line-by-line in the browser. Try smaller sections.</div>}
    </div>
  );
}

/* Text encrypt/decrypt AES-GCM */
async function deriveKey(password, salt) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" },
    material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
  );
}
const b64encode = (bytes) => btoa(String.fromCharCode(...bytes));
const b64decode = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));

function TextEncryptDecrypt() {
  const [input, setInput] = useState("");
  const [password, setPassword] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const encrypt = async () => {
    setBusy(true); setError("");
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveKey(password, salt);
      const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(input)));
      const packed = new Uint8Array(salt.length + iv.length + cipher.length);
      packed.set(salt); packed.set(iv, salt.length); packed.set(cipher, salt.length + iv.length);
      setOutput(b64encode(packed));
    } catch { setError("Encryption failed. Please try again."); }
    finally { setBusy(false); }
  };
  const decrypt = async () => {
    setBusy(true); setError("");
    try {
      const packed = b64decode(input.trim());
      const salt = packed.slice(0, 16), iv = packed.slice(16, 28), cipher = packed.slice(28);
      const key = await deriveKey(password, salt);
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipher);
      setOutput(new TextDecoder().decode(plain));
    } catch { setError("Decryption failed — wrong password or corrupted encrypted text."); }
    finally { setBusy(false); }
  };

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="enc-input">Text (plain or encrypted)</label>
        <textarea id="enc-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a secret message, or paste encrypted text to decrypt…" />
      </div>
      <div>
        <label className="field-label" htmlFor="enc-pass">Password</label>
        <input id="enc-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Strong password" autoComplete="off" />
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" disabled={!input || !password || busy} onClick={encrypt}>🔐 Encrypt</button>
        <button type="button" className="btn secondary" disabled={!input || !password || busy} onClick={decrypt}>🔓 Decrypt</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); setPassword(""); }}>Clear</button>
      </div>
      {output && (
        <>
          <label className="field-label" htmlFor="enc-output">Result</label>
          <textarea id="enc-output" value={output} readOnly />
          <div className="btn-row"><CopyBtn text={output} label="Copy result" /></div>
        </>
      )}
      <p className="hint">AES-GCM 256-bit with PBKDF2, computed in your browser. Forgotten passwords cannot be recovered.</p>
    </div>
  );
}

function PasswordStrength() {
  const [password, setPassword] = useState("");
  const analysis = useMemo(() => {
    if (!password) return null;
    let pool = 0;
    if (/[a-z]/.test(password)) pool += 26;
    if (/[A-Z]/.test(password)) pool += 26;
    if (/\d/.test(password)) pool += 10;
    if (/[^A-Za-z0-9]/.test(password)) pool += 33;
    let entropy = password.length * Math.log2(pool || 1);
    const common = ["password", "123456", "qwerty", "letmein", "admin", "welcome", "iloveyou", "pakistan", "12345678"];
    const lower = password.toLowerCase();
    if (common.some((c) => lower.includes(c))) entropy *= 0.35;
    if (/^(.)\1+$/.test(password)) entropy *= 0.2;
    if (/(012|123|234|345|456|567|678|789|abc|bcd|cde)/i.test(password)) entropy *= 0.8;
    const seconds = Math.pow(2, entropy) / 1e10 / 2;
    const crack = seconds < 1 ? "instantly" : seconds < 3600 ? `${Math.round(seconds / 60)} minutes`
      : seconds < 86400 ? `${Math.round(seconds / 3600)} hours` : seconds < 31557600 ? `${Math.round(seconds / 86400)} days`
      : seconds < 31557600 * 100 ? `${Math.round(seconds / 31557600)} years` : "centuries";
    const score = entropy < 28 ? 0 : entropy < 36 ? 1 : entropy < 60 ? 2 : entropy < 90 ? 3 : 4;
    const tips = [];
    if (password.length < 12) tips.push("Make it at least 12–14 characters long.");
    if (!/[A-Z]/.test(password)) tips.push("Add uppercase letters.");
    if (!/[a-z]/.test(password)) tips.push("Add lowercase letters.");
    if (!/\d/.test(password)) tips.push("Add numbers.");
    if (!/[^A-Za-z0-9]/.test(password)) tips.push("Add symbols like ! @ # $.");
    if (common.some((c) => lower.includes(c))) tips.push("Avoid common words and sequences.");
    return { entropy: Math.round(entropy), crack, score, tips };
  }, [password]);
  const labels = ["Very weak", "Weak", "Fair", "Strong", "Very strong"];
  const colors = ["#ef4444", "#f97316", "#f59e0b", "#22c55e", "#15803d"];
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="pw-input">Password to test</label>
        <input id="pw-input" type="text" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Type a password…" autoComplete="off" />
      </div>
      {analysis && (
        <>
          <div className="strength-track" role="progressbar" aria-valuenow={(analysis.score + 1) * 20} aria-valuemin={0} aria-valuemax={100} aria-label="Password strength">
            <div className="strength-fill" style={{ width: `${(analysis.score + 1) * 20}%`, background: colors[analysis.score] }} />
          </div>
          <div className="result-grid">
            <div className="result-stat"><div className="value">{labels[analysis.score]}</div><div className="label">Strength</div></div>
            <div className="result-stat"><div className="value">{analysis.entropy} bits</div><div className="label">Entropy</div></div>
            <div className="result-stat"><div className="value">{analysis.crack}</div><div className="label">Est. crack time</div></div>
          </div>
          {analysis.tips.length > 0 && <ul>{analysis.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>}
        </>
      )}
      <p className="hint">Checked locally in your browser — your password is never sent anywhere.</p>
    </div>
  );
}

const FONT_MAPS = [
  ["Bold", "𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗"],
  ["Italic", "𝐴𝐵𝐶𝐷𝐸𝐹𝐺𝐻𝐼𝐽𝐾𝐿𝑀𝑁𝑂𝑃𝑄𝑅𝑆𝑇𝑈𝑉𝑊𝑋𝑌𝑍𝑎𝑏𝑐𝑑𝑒𝑓𝑔ℎ𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧0123456789"],
  ["Bold Italic", "𝑨𝑩𝑪𝑫𝑬𝑭𝑮𝑯𝑰𝑱𝑲𝑳𝑴𝑵𝑶𝑷𝑸𝑹𝑺𝑻𝑼𝑽𝑾𝑿𝒀𝒁𝒂𝒃𝒄𝒅𝒆𝒇𝒈𝒉𝒊𝒋𝒌𝒍𝒎𝒏𝒐𝒑𝒒𝒓𝒔𝒕𝒖𝒗𝒘𝒙𝒚𝒛0123456789"],
  ["Script", "𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵𝒶𝒷𝒸𝒹ℯ𝒻ℊ𝒽𝒾𝒿𝓀𝓁𝓂𝓃ℴ𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏0123456789"],
  ["Gothic", "𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷0123456789"],
  ["Double-struck", "𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡"],
  ["Monospace", "𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿"],
  ["Sans", "𝖠𝖡𝖢𝖣𝖤𝖥𝖦𝖧𝖨𝖩𝖪𝖫𝖬𝖭𝖮𝖯𝖰𝖱𝖲𝖳𝖴𝖵𝖶𝖷𝖸𝖹𝖺𝖻𝖼𝖽𝖾𝖿𝗀𝗁𝗂𝗃𝗄𝗅𝗆𝗇𝗈𝗉𝗊𝗋𝗌𝗍𝗎𝗏𝗐𝗑𝗒𝗓𝟢𝟣𝟤𝟥𝟦𝟧𝟨𝟩𝟪𝟫"],
  ["Sans Bold", "𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵"],
  ["Circled", "ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ⓪①②③④⑤⑥⑦⑧⑨"],
];
const PLAIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
function FontStyleGenerator() {
  const [text, setText] = useState("HamzixTech Studio");
  const styled = useMemo(() => FONT_MAPS.map(([name, map]) => {
    const chars = [...map];
    return { name, output: [...text].map((ch) => { const i = PLAIN.indexOf(ch); return i >= 0 && chars[i] ? chars[i] : ch; }).join("") };
  }), [text]);
  const extras = [
    { name: "Upside down", output: [...text].reverse().join("") },
    { name: "Spaced", output: [...text].join(" ") },
    { name: "With stars", output: `★ ${text} ★` },
  ];
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="font-input">Your text</label>
        <input id="font-input" type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your name or message…" />
      </div>
      {[...styled, ...extras].map((style) => (
        <div key={style.name} className="row" style={{ alignItems: "center", justifyContent: "space-between" }}>
          <div className="grow">
            <span className="badge">{style.name}</span>
            <div style={{ fontSize: "1.15rem", wordBreak: "break-word" }}>{style.output}</div>
          </div>
          <CopyBtn text={style.output} />
        </div>
      ))}
    </div>
  );
}

function XmlToJson() {
  const [input, setInput] = useState('<book id="1"><title>Clean Code</title><author>Robert Martin</author><price>39.99</price></book>');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const convertNode = (node) => {
    const obj = {};
    for (const attr of node.attributes || []) obj[`@${attr.name}`] = attr.value;
    const children = [...node.children];
    if (!children.length) {
      const text = node.textContent.trim();
      return Object.keys(obj).length ? { ...obj, "#text": text } : text;
    }
    for (const child of children) {
      const value = convertNode(child);
      if (obj[child.tagName] === undefined) obj[child.tagName] = value;
      else if (Array.isArray(obj[child.tagName])) obj[child.tagName].push(value);
      else obj[child.tagName] = [obj[child.tagName], value];
    }
    return obj;
  };
  const convert = () => {
    setError("");
    const doc = new DOMParser().parseFromString(input, "text/xml");
    if (doc.querySelector("parsererror")) { setError("Invalid XML — check for unclosed tags or stray characters."); setOutput(""); return; }
    const root = doc.documentElement;
    setOutput(JSON.stringify({ [root.tagName]: convertNode(root) }, null, 2));
  };
  return (
    <div className="widget">
      <div><label className="field-label" htmlFor="xml-input">XML input</label>
        <textarea id="xml-input" value={input} onChange={(e) => setInput(e.target.value)} /></div>
      {error && <div className="error-box">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={convert}>Convert to JSON</button>
        <button type="button" className="btn secondary" onClick={() => { setInput(""); setOutput(""); }}>Clear</button>
      </div>
      {output && (<>
        <label className="field-label" htmlFor="json-output">JSON output</label>
        <textarea id="json-output" value={output} readOnly />
        <div className="btn-row"><CopyBtn text={output} label="Copy JSON" /></div>
      </>)}
    </div>
  );
}

function SqlFormatter() {
  const [input, setInput] = useState("select u.id, u.name, count(o.id) as orders from users u left join orders o on o.user_id = u.id where u.active = 1 and o.total > 100 group by u.id, u.name order by orders desc limit 10;");
  const output = useMemo(() => {
    if (!input.trim()) return "";
    const keywords = ["SELECT", "FROM", "WHERE", "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "JOIN", "ON", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "UNION ALL", "UNION", "AND", "OR", "AS", "DISTINCT", "CASE", "WHEN", "THEN", "ELSE", "END"];
    let sql = input.replace(/\s+/g, " ").trim();
    // protect string literals
    const strings = [];
    sql = sql.replace(/'[^']*'/g, (m) => { strings.push(m); return `__STR${strings.length - 1}__`; });
    for (const kw of keywords) {
      sql = sql.replace(new RegExp(`\\b${kw.replace(/ /g, "\\s+")}\\b`, "gi"), kw);
    }
    const clauses = ["SELECT", "FROM", "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "JOIN", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "UNION ALL", "UNION"];
    for (const clause of clauses) {
      sql = sql.replace(new RegExp(`\\b${clause}\\b`, "g"), `\n${clause}`);
    }
    sql = sql.replace(/\bAND\b/g, "\n  AND").replace(/\bOR\b/g, "\n  OR");
    sql = sql.replace(/,\s*/g, ",\n  ");
    sql = sql.split("\n").map((line) => line.trim()).filter(Boolean)
      .map((line) => (line.startsWith("AND") || line.startsWith("OR") ? `  ${line}` : line)).join("\n");
    strings.forEach((s, i) => { sql = sql.replace(`__STR${i}__`, s); });
    return sql;
  }, [input]);
  return (
    <div className="widget">
      <div><label className="field-label" htmlFor="sql-input">SQL query</label>
        <textarea id="sql-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste messy SQL…" /></div>
      {output && (<>
        <label className="field-label" htmlFor="sql-output">Formatted SQL</label>
        <textarea id="sql-output" value={output} readOnly />
        <div className="btn-row"><CopyBtn text={output} label="Copy SQL" />
          <button type="button" className="btn secondary" onClick={() => setInput("")}>Clear</button></div>
      </>)}
    </div>
  );
}

function CssButtonGenerator() {
  const [text, setText] = useState("Click Me");
  const [bg, setBg] = useState("#4f46e5");
  const [bg2, setBg2] = useState("#7c3aed");
  const [color, setColor] = useState("#ffffff");
  const [radius, setRadius] = useState(10);
  const [padY, setPadY] = useState(12);
  const [padX, setPadX] = useState(24);
  const [fontSize, setFontSize] = useState(16);
  const [gradient, setGradient] = useState(true);
  const [shadow, setShadow] = useState(true);
  const css = `.my-button {
  background: ${gradient ? `linear-gradient(135deg, ${bg}, ${bg2})` : bg};
  color: ${color};
  padding: ${padY}px ${padX}px;
  font-size: ${fontSize}px;
  font-weight: 700;
  border: none;
  border-radius: ${radius}px;
  cursor: pointer;
  ${shadow ? "box-shadow: 0 8px 20px rgba(79, 70, 229, 0.35);\n  " : ""}transition: transform 0.15s ease, opacity 0.15s ease;
}
.my-button:hover {
  transform: translateY(-2px);
  opacity: 0.92;
}`;
  return (
    <div className="widget">
      <div style={{ textAlign: "center", padding: "24px 0", background: "var(--surface-2)", borderRadius: 14 }}>
        <button type="button" style={{
          background: gradient ? `linear-gradient(135deg, ${bg}, ${bg2})` : bg, color,
          padding: `${padY}px ${padX}px`, fontSize, fontWeight: 700, border: "none",
          borderRadius: radius, cursor: "pointer",
          boxShadow: shadow ? "0 8px 20px rgba(79,70,229,0.35)" : "none", fontFamily: "inherit",
        }}>{text || "Button"}</button>
      </div>
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="btn-text">Button text</label>
          <input id="btn-text" type="text" value={text} onChange={(e) => setText(e.target.value)} /></div>
        <div><label className="field-label" htmlFor="btn-bg">Background</label>
          <input id="btn-bg" type="color" value={bg} onChange={(e) => setBg(e.target.value)} /></div>
        <div><label className="field-label" htmlFor="btn-bg2">Gradient end</label>
          <input id="btn-bg2" type="color" value={bg2} onChange={(e) => setBg2(e.target.value)} /></div>
        <div><label className="field-label" htmlFor="btn-color">Text color</label>
          <input id="btn-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} /></div>
      </div>
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="btn-radius">Radius: {radius}px</label>
          <input id="btn-radius" type="range" min="0" max="40" value={radius} onChange={(e) => setRadius(Number(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="btn-pady">Vertical padding: {padY}px</label>
          <input id="btn-pady" type="range" min="4" max="28" value={padY} onChange={(e) => setPadY(Number(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="btn-padx">Horizontal padding: {padX}px</label>
          <input id="btn-padx" type="range" min="8" max="48" value={padX} onChange={(e) => setPadX(Number(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="btn-font">Font size: {fontSize}px</label>
          <input id="btn-font" type="range" min="12" max="24" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} /></div>
      </div>
      <div className="check-row">
        <label><input type="checkbox" checked={gradient} onChange={(e) => setGradient(e.target.checked)} /> Gradient</label>
        <label><input type="checkbox" checked={shadow} onChange={(e) => setShadow(e.target.checked)} /> Shadow</label>
      </div>
      <label className="field-label" htmlFor="btn-css">Generated CSS</label>
      <textarea id="btn-css" value={css} readOnly />
      <div className="btn-row"><CopyBtn text={css} label="Copy CSS" /></div>
    </div>
  );
}

function AspectRatio() {
  const [w, setW] = useState(1920);
  const [h, setH] = useState(1080);
  const [newW, setNewW] = useState(1280);
  const [newH, setNewH] = useState(720);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const ratio = w > 0 && h > 0 ? `${w / gcd(w, h)}:${h / gcd(w, h)}` : "—";
  const presets = [[16, 9], [9, 16], [4, 3], [1, 1], [3, 2], [21, 9]];
  return (
    <div className="widget">
      <div className="chips" style={{ justifyContent: "flex-start", margin: 0 }}>
        {presets.map(([a, b]) => (
          <button key={`${a}:${b}`} type="button" className="chip" onClick={() => { setW(a * 120); setH(b * 120); setNewW(a * 80); setNewH(b * 80); }}>{a}:{b}</button>
        ))}
      </div>
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="ar-w">Original width</label>
          <input id="ar-w" type="number" value={w} onChange={(e) => setW(num(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="ar-h">Original height</label>
          <input id="ar-h" type="number" value={h} onChange={(e) => setH(num(e.target.value))} /></div>
        <div className="grow"><label className="field-label">Aspect ratio</label>
          <div className="output-box" style={{ textAlign: "center", fontWeight: 800 }}>{ratio}</div></div>
      </div>
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="ar-nw">New width</label>
          <input id="ar-nw" type="number" value={newW} onChange={(e) => { const v = num(e.target.value); setNewW(v); if (w > 0) setNewH(Math.round(v * h / w)); }} /></div>
        <div className="grow"><label className="field-label" htmlFor="ar-nh">New height</label>
          <input id="ar-nh" type="number" value={newH} onChange={(e) => { const v = num(e.target.value); setNewH(v); if (h > 0) setNewW(Math.round(v * w / h)); }} /></div>
      </div>
      <p className="hint">Edit either new dimension and the other updates to keep the {ratio} ratio.</p>
    </div>
  );
}

function PxToRem() {
  const [root, setRoot] = useState(16);
  const [px, setPx] = useState(24);
  const [rem, setRem] = useState(1.5);
  const common = [4, 8, 12, 14, 16, 18, 20, 24, 32, 40, 48, 64];
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="rem-root">Root font size (px)</label>
          <input id="rem-root" type="number" value={root} onChange={(e) => setRoot(num(e.target.value) || 16)} /></div>
        <div className="grow"><label className="field-label" htmlFor="rem-px">Pixels (px)</label>
          <input id="rem-px" type="number" value={px} onChange={(e) => { const v = num(e.target.value); setPx(v); setRem(root ? +(v / root).toFixed(4) : 0); }} /></div>
        <div className="grow"><label className="field-label" htmlFor="rem-rem">REM</label>
          <input id="rem-rem" type="number" step="0.125" value={rem} onChange={(e) => { const v = num(e.target.value); setRem(v); setPx(+(v * root).toFixed(2)); }} /></div>
      </div>
      <div className="output-box" style={{ textAlign: "center", fontWeight: 700 }}>
        {px}px = {rem}rem <CopyBtn text={`${rem}rem`} />
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>PX</th>{common.map((v) => <th key={v}>{v}</th>)}</tr></thead>
          <tbody><tr><th>REM</th>{common.map((v) => <td key={v}>{+(v / root).toFixed(3)}</td>)}</tr></tbody>
        </table>
      </div>
    </div>
  );
}

/* Calculators */
function Attendance() {
  const [total, setTotal] = useState(100);
  const [attended, setAttended] = useState(72);
  const [target, setTarget] = useState(75);
  const pct = total > 0 ? (attended / total) * 100 : 0;
  const t = target / 100;
  const canMiss = t > 0 ? Math.max(0, Math.floor(attended / t - total)) : 0;
  const mustAttend = pct >= target ? 0 : Math.ceil((t * total - attended) / (1 - t));
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="att-total">Total classes</label>
          <input id="att-total" type="number" value={total} onChange={(e) => setTotal(num(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="att-att">Classes attended</label>
          <input id="att-att" type="number" value={attended} onChange={(e) => setAttended(num(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="att-target">Target %</label>
          <input id="att-target" type="number" value={target} onChange={(e) => setTarget(num(e.target.value))} /></div>
      </div>
      <div className="result-grid">
        <div className="result-stat"><div className="value">{fmt(pct, 1)}%</div><div className="label">Current attendance</div></div>
        <div className="result-stat"><div className="value">{pct >= target ? canMiss : 0}</div><div className="label">Classes you can miss</div></div>
        <div className="result-stat"><div className="value">{mustAttend}</div><div className="label">Must attend in a row</div></div>
      </div>
      <p className="hint">{pct >= target ? `✅ You are at or above ${target}%. You can miss ${canMiss} more class${canMiss === 1 ? "" : "es"} and stay safe.` : `⚠️ Below ${target}%. Attend the next ${mustAttend} classes in a row to recover.`}</p>
    </div>
  );
}

function Cgpa() {
  const [rows, setRows] = useState([{ gpa: 3.5, credits: 15 }, { gpa: 3.8, credits: 18 }, { gpa: 3.2, credits: 16 }]);
  const totalCredits = rows.reduce((a, r) => a + (num(r.credits) || 0), 0);
  const cgpa = totalCredits ? rows.reduce((a, r) => a + (num(r.gpa) || 0) * (num(r.credits) || 0), 0) / totalCredits : 0;
  const update = (i, key, value) => setRows(rows.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)));
  return (
    <div className="widget">
      {rows.map((row, i) => (
        <div className="row" key={i}>
          <div className="grow"><label className="field-label" htmlFor={`cgpa-gpa-${i}`}>Semester {i + 1} GPA</label>
            <input id={`cgpa-gpa-${i}`} type="number" step="0.01" min="0" max="4" value={row.gpa} onChange={(e) => update(i, "gpa", e.target.value)} /></div>
          <div className="grow"><label className="field-label" htmlFor={`cgpa-cr-${i}`}>Credit hours</label>
            <input id={`cgpa-cr-${i}`} type="number" value={row.credits} onChange={(e) => update(i, "credits", e.target.value)} /></div>
          <button type="button" className="btn secondary small" onClick={() => setRows(rows.filter((_, idx) => idx !== i))} aria-label={`Remove semester ${i + 1}`}>✖</button>
        </div>
      ))}
      <div className="btn-row">
        <button type="button" className="btn secondary" onClick={() => setRows([...rows, { gpa: "", credits: "" }])}>➕ Add semester</button>
      </div>
      <div className="result-grid">
        <div className="result-stat"><div className="value">{fmt(cgpa)}</div><div className="label">CGPA (4.0 scale)</div></div>
        <div className="result-stat"><div className="value">{totalCredits}</div><div className="label">Total credit hours</div></div>
        <div className="result-stat"><div className="value">{fmt(cgpa * 25, 1)}%</div><div className="label">Approx. percentage</div></div>
      </div>
    </div>
  );
}

function MarksPercentage() {
  const [obtained, setObtained] = useState(425);
  const [total, setTotal] = useState(500);
  const pct = total > 0 ? (obtained / total) * 100 : 0;
  const grade = pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B" : pct >= 60 ? "C" : pct >= 50 ? "D" : pct >= 40 ? "E" : "Needs improvement";
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="marks-obt">Marks obtained</label>
          <input id="marks-obt" type="number" value={obtained} onChange={(e) => setObtained(num(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="marks-total">Total marks</label>
          <input id="marks-total" type="number" value={total} onChange={(e) => setTotal(num(e.target.value))} /></div>
      </div>
      <div className="result-grid">
        <div className="result-stat"><div className="value">{fmt(pct, 2)}%</div><div className="label">Percentage</div></div>
        <div className="result-stat"><div className="value">{grade}</div><div className="label">Grade</div></div>
        <div className="result-stat"><div className="value">{fmt(total - obtained, 0)}</div><div className="label">Marks lost</div></div>
      </div>
    </div>
  );
}

function ElectricityBill() {
  const [units, setUnits] = useState(300);
  const [rate, setRate] = useState(35);
  const [fixed, setFixed] = useState(500);
  const [tax, setTax] = useState(5);
  const energy = units * rate;
  const taxAmount = (energy + fixed) * tax / 100;
  const total = energy + fixed + taxAmount;
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="eb-units">Units consumed (kWh)</label>
          <input id="eb-units" type="number" value={units} onChange={(e) => setUnits(num(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="eb-rate">Rate per unit</label>
          <input id="eb-rate" type="number" step="0.01" value={rate} onChange={(e) => setRate(num(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="eb-fixed">Fixed charges</label>
          <input id="eb-fixed" type="number" value={fixed} onChange={(e) => setFixed(num(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="eb-tax">Tax %</label>
          <input id="eb-tax" type="number" step="0.1" value={tax} onChange={(e) => setTax(num(e.target.value))} /></div>
      </div>
      <div className="result-grid">
        <div className="result-stat"><div className="value">{fmt(energy, 0)}</div><div className="label">Energy cost</div></div>
        <div className="result-stat"><div className="value">{fmt(taxAmount, 0)}</div><div className="label">Tax</div></div>
        <div className="result-stat"><div className="value">{fmt(total, 0)}</div><div className="label">Estimated total bill</div></div>
      </div>
      <p className="hint">Slab pricing and adjustments vary — edit the rate to match your last bill for a closer estimate. 1 unit = 1 kWh.</p>
    </div>
  );
}

function SleepCalculator() {
  const [mode, setMode] = useState("wake");
  const [time, setTime] = useState("07:00");
  const results = useMemo(() => {
    const [h, m] = time.split(":").map(Number);
    if (!Number.isFinite(h)) return [];
    const base = h * 60 + m;
    return [6, 5, 4, 3].map((cycles) => {
      const mins = cycles * 90 + 15;
      const t = mode === "wake" ? (base - mins + 1440) % 1440 : (base + mins) % 1440;
      const hh = Math.floor(t / 60), mm = t % 60;
      const label = `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh >= 12 ? "PM" : "AM"}`;
      return { cycles, hours: cycles * 1.5, label };
    });
  }, [mode, time]);
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="sleep-mode">I want to…</label>
          <select id="sleep-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="wake">Wake up at</option>
            <option value="sleep">Go to bed at</option>
          </select></div>
        <div className="grow"><label className="field-label" htmlFor="sleep-time">Time</label>
          <input id="sleep-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
      </div>
      <p className="hint">{mode === "wake" ? "Go to bed at one of these times:" : "Wake up at one of these times:"}</p>
      <div className="result-grid">
        {results.map((r) => (
          <div className="result-stat" key={r.cycles}>
            <div className="value">{r.label}</div>
            <div className="label">{r.cycles} cycles · {r.hours}h sleep</div>
          </div>
        ))}
      </div>
      <p className="hint">Includes ~15 minutes to fall asleep. 5–6 cycles (7.5–9h) suits most adults.</p>
    </div>
  );
}

function LoveCalculator() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [result, setResult] = useState(null);
  const calculate = () => {
    const str = `${a.trim().toLowerCase()}❤${b.trim().toLowerCase()}`;
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    const pct = 35 + (hash % 66);
    const verdict = pct >= 90 ? "A match made in heaven! 💍" : pct >= 75 ? "Strong spark — great chemistry! 🔥"
      : pct >= 60 ? "Good vibes, keep nurturing it. 🌱" : pct >= 45 ? "Friendship first, love may follow. 🤝"
      : "Opposites attract… maybe. 😅";
    setResult({ pct, verdict });
  };
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="love-a">First name</label>
          <input id="love-a" type="text" value={a} onChange={(e) => setA(e.target.value)} placeholder="e.g. Ali" /></div>
        <div style={{ fontSize: "1.6rem", alignSelf: "center" }} aria-hidden="true">❤️</div>
        <div className="grow"><label className="field-label" htmlFor="love-b">Second name</label>
          <input id="love-b" type="text" value={b} onChange={(e) => setB(e.target.value)} placeholder="e.g. Sara" /></div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" disabled={!a.trim() || !b.trim()} onClick={calculate}>❤️ Calculate love</button>
      </div>
      {result && (
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "3.2rem", fontWeight: 900, color: "#e11d48" }}>{result.pct}%</div>
          <div className="progress-track" style={{ maxWidth: 420, margin: "0 auto" }}>
            <div className="progress-fill" style={{ width: `${result.pct}%`, background: "linear-gradient(90deg,#f43f5e,#ec4899)" }} />
          </div>
          <p style={{ fontWeight: 700 }}>{result.verdict}</p>
        </div>
      )}
      <p className="hint">Just for fun — real love is built on respect and communication, not percentages.</p>
    </div>
  );
}

/* Business */
function InvoiceGenerator() {
  const [from, setFrom] = useState("HamzixTech Studio\nTaunsa, Pakistan");
  const [to, setTo] = useState("Client Name\nClient Address");
  const [number, setNumber] = useState("INV-001");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [tax, setTax] = useState(0);
  const [items, setItems] = useState([
    { desc: "Website design & development", qty: 1, price: 50000 },
    { desc: "Hosting setup", qty: 1, price: 5000 },
  ]);
  const subtotal = items.reduce((a, i) => a + (num(i.qty) || 0) * (num(i.price) || 0), 0);
  const taxAmount = subtotal * (num(tax) || 0) / 100;
  const update = (i, key, value) => setItems(items.map((item, idx) => (idx === i ? { ...item, [key]: value } : item)));
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="inv-from">From (your business)</label>
          <textarea id="inv-from" value={from} onChange={(e) => setFrom(e.target.value)} style={{ minHeight: 70 }} /></div>
        <div className="grow"><label className="field-label" htmlFor="inv-to">Bill to (client)</label>
          <textarea id="inv-to" value={to} onChange={(e) => setTo(e.target.value)} style={{ minHeight: 70 }} /></div>
        <div className="grow">
          <label className="field-label" htmlFor="inv-num">Invoice #</label>
          <input id="inv-num" type="text" value={number} onChange={(e) => setNumber(e.target.value)} />
          <label className="field-label" htmlFor="inv-date" style={{ marginTop: 8 }}>Date</label>
          <input id="inv-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>
      {items.map((item, i) => (
        <div className="row" key={i}>
          <div className="grow"><label className="field-label" htmlFor={`inv-desc-${i}`}>Item {i + 1}</label>
            <input id={`inv-desc-${i}`} type="text" value={item.desc} onChange={(e) => update(i, "desc", e.target.value)} placeholder="Description" /></div>
          <div style={{ width: 90 }}><label className="field-label" htmlFor={`inv-qty-${i}`}>Qty</label>
            <input id={`inv-qty-${i}`} type="number" value={item.qty} onChange={(e) => update(i, "qty", e.target.value)} /></div>
          <div style={{ width: 130 }}><label className="field-label" htmlFor={`inv-price-${i}`}>Price</label>
            <input id={`inv-price-${i}`} type="number" value={item.price} onChange={(e) => update(i, "price", e.target.value)} /></div>
          <button type="button" className="btn secondary small" onClick={() => setItems(items.filter((_, idx) => idx !== i))} aria-label={`Remove item ${i + 1}`}>✖</button>
        </div>
      ))}
      <div className="row">
        <button type="button" className="btn secondary" onClick={() => setItems([...items, { desc: "", qty: 1, price: 0 }])}>➕ Add item</button>
        <div style={{ width: 140 }}>
          <label className="field-label" htmlFor="inv-tax">Tax %</label>
          <input id="inv-tax" type="number" value={tax} onChange={(e) => setTax(e.target.value)} />
        </div>
      </div>
      <div className="invoice-preview" style={{ background: "#fff", color: "#17172b", border: "1px solid var(--border)", borderRadius: 14, padding: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div><strong style={{ fontSize: "1.5rem" }}>INVOICE</strong><div>{number} · {date}</div></div>
          <div style={{ whiteSpace: "pre-wrap", textAlign: "right" }}>{from}</div>
        </div>
        <p><strong>Bill to:</strong><br /><span style={{ whiteSpace: "pre-wrap" }}>{to}</span></p>
        <table className="data-table">
          <thead><tr><th>Description</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i}><td>{item.desc}</td><td>{item.qty}</td><td>{fmt(num(item.price), 2)}</td><td>{fmt((num(item.qty) || 0) * (num(item.price) || 0), 2)}</td></tr>
            ))}
          </tbody>
        </table>
        <p style={{ textAlign: "right" }}>
          Subtotal: {fmt(subtotal, 2)}<br />Tax ({tax}%): {fmt(taxAmount, 2)}<br />
          <strong style={{ fontSize: "1.15rem" }}>Total: {fmt(subtotal + taxAmount, 2)}</strong>
        </p>
        <p style={{ color: "#5b5b74" }}>Thank you for your business!</p>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => window.print()}>🖨️ Print / Save PDF</button>
      </div>
      <p className="hint">Tip: in the print dialog choose “Save as PDF”. Only the invoice prints cleanly on most browsers.</p>
    </div>
  );
}

function WhatsappLink() {
  const [phone, setPhone] = useState("923001234567");
  const [message, setMessage] = useState("Assalam o Alaikum! I want to ask about your services.");
  const clean = phone.replace(/[^\d]/g, "");
  const link = clean ? `https://wa.me/${clean}${message ? `?text=${encodeURIComponent(message)}` : ""}` : "";
  const [qr, setQr] = useState("");
  const makeQr = async () => {
    const QRCode = (await import("qrcode")).default;
    setQr(await QRCode.toDataURL(link, { width: 512, margin: 2 }));
  };
  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="wa-phone">WhatsApp number (with country code)</label>
          <input id="wa-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="923001234567" /></div>
        <div className="grow"><label className="field-label" htmlFor="wa-msg">Pre-filled message (optional)</label>
          <input id="wa-msg" type="text" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Hello! I have a question…" /></div>
      </div>
      {link && <div className="output-box mono" style={{ wordBreak: "break-all" }}>{link}</div>}
      <div className="btn-row">
        <CopyBtn text={link} label="Copy link" />
        <a className="btn secondary small" href={link || "#"} target="_blank" rel="noopener noreferrer">Test link ↗</a>
        <button type="button" className="btn secondary small" disabled={!link} onClick={makeQr}>Generate QR code</button>
      </div>
      {qr && (
        <div style={{ textAlign: "center" }}>
          <img src={qr} alt="WhatsApp QR code" style={{ width: 220, height: 220 }} />
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <a className="btn small" href={qr} download="whatsapp-qr.png">⬇️ Download QR PNG</a>
          </div>
        </div>
      )}
    </div>
  );
}

function UtmBuilder() {
  const [url, setUrl] = useState("https://hamzixtechstudio.dpdns.org/");
  const [source, setSource] = useState("facebook");
  const [medium, setMedium] = useState("social");
  const [campaign, setCampaign] = useState("launch");
  const [term, setTerm] = useState("");
  const [content, setContent] = useState("");
  const built = useMemo(() => {
    try {
      const u = new URL(url);
      if (source) u.searchParams.set("utm_source", source.trim().toLowerCase().replace(/\s+/g, "-"));
      if (medium) u.searchParams.set("utm_medium", medium.trim().toLowerCase().replace(/\s+/g, "-"));
      if (campaign) u.searchParams.set("utm_campaign", campaign.trim().toLowerCase().replace(/\s+/g, "-"));
      if (term) u.searchParams.set("utm_term", term.trim());
      if (content) u.searchParams.set("utm_content", content.trim());
      return u.toString();
    } catch { return ""; }
  }, [url, source, medium, campaign, term, content]);
  const field = (id, label, value, setter, placeholder) => (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input id={id} type="text" value={value} onChange={(e) => setter(e.target.value)} placeholder={placeholder} />
    </div>
  );
  return (
    <div className="widget">
      <div><label className="field-label" htmlFor="utm-url">Destination URL</label>
        <input id="utm-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/page" /></div>
      <div className="row">
        {field("utm-source", "Source *", source, setSource, "facebook")}
        {field("utm-medium", "Medium *", medium, setMedium, "social")}
        {field("utm-campaign", "Campaign *", campaign, setCampaign, "summer-sale")}
      </div>
      <div className="row">
        {field("utm-term", "Term (optional)", term, setTerm, "running shoes")}
        {field("utm-content", "Content (optional)", content, setContent, "banner-v2")}
      </div>
      {built ? <div className="output-box mono" style={{ wordBreak: "break-all" }}>{built}</div>
        : <div className="error-box">Enter a valid URL starting with https://</div>}
      <div className="btn-row"><CopyBtn text={built} label="Copy tracked URL" /></div>
    </div>
  );
}

function YoutubeThumbnail() {
  const [input, setInput] = useState("");
  const videoId = useMemo(() => {
    const match = input.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/) || input.match(/^([\w-]{11})$/);
    return match ? match[1] : "";
  }, [input]);
  const sizes = [
    ["maxresdefault", "Maximum (1280×720)"],
    ["sddefault", "Standard (640×480)"],
    ["hqdefault", "High (480×360)"],
    ["mqdefault", "Medium (320×180)"],
    ["default", "Default (120×90)"],
  ];
  return (
    <div className="widget">
      <div><label className="field-label" htmlFor="yt-url">YouTube video URL or ID</label>
        <input id="yt-url" type="url" value={input} onChange={(e) => setInput(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" /></div>
      {input && !videoId && <div className="error-box">That does not look like a YouTube link. Paste a watch, Shorts or youtu.be URL.</div>}
      {videoId && (
        <div className="grid" style={{ margin: 0 }}>
          {sizes.map(([key, label]) => {
            const src = `https://img.youtube.com/vi/${videoId}/${key}.jpg`;
            return (
              <div key={key} className="tool-card">
                <img src={src} alt={`${label} thumbnail`} style={{ width: "100%", borderRadius: 10 }} loading="lazy" />
                <p className="widget-h3">{label}</p>
                <a className="btn small" href={src} target="_blank" rel="noopener noreferrer" download>⬇️ Open / Download</a>
              </div>
            );
          })}
        </div>
      )}
      <p className="hint">Thumbnails belong to their creators — use for reference or fair-use purposes.</p>
    </div>
  );
}

const CURRENCIES = ["PKR", "USD", "EUR", "GBP", "AED", "SAR", "INR", "CAD", "AUD", "JPY", "CNY", "TRY", "QAR", "KWD", "BDT", "NPR", "LKR", "CHF", "SGD", "MYR", "THB", "IDR", "PHP", "ZAR", "NGN", "KES", "EGP", "RUB", "KRW", "NZD", "SEK", "NOK", "DKK", "PLN", "BRL", "MXN"];
function CurrencyConverter() {
  const [amount, setAmount] = useState(100);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("PKR");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const convert = async (f = from, t = to, amt = amount) => {
    setBusy(true); setError("");
    try {
      const response = await fetch(`https://api.frankfurter.app/latest?amount=${amt}&from=${f}&to=${t}`);
      if (!response.ok) throw new Error("api");
      const data = await response.json();
      setResult({ value: data.rates[t], rate: data.rates[t] / amt, date: data.date, from: f, to: t, amount: amt });
    } catch {
      setError("Could not reach the free exchange-rate API. Check your internet connection and try again.");
      setResult(null);
    } finally { setBusy(false); }
  };

  return (
    <div className="widget">
      <div className="row">
        <div className="grow"><label className="field-label" htmlFor="cur-amount">Amount</label>
          <input id="cur-amount" type="number" value={amount} onChange={(e) => setAmount(num(e.target.value))} /></div>
        <div className="grow"><label className="field-label" htmlFor="cur-from">From</label>
          <select id="cur-from" value={from} onChange={(e) => setFrom(e.target.value)}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select></div>
        <button type="button" className="btn secondary" aria-label="Swap currencies"
          onClick={() => { setFrom(to); setTo(from); if (result) convert(to, from, amount); }}>⇄</button>
        <div className="grow"><label className="field-label" htmlFor="cur-to">To</label>
          <select id="cur-to" value={to} onChange={(e) => setTo(e.target.value)}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select></div>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="btn-row">
        <button type="button" className="btn" disabled={busy || !(amount > 0)} onClick={() => convert()}>
          {busy ? "Converting…" : "💱 Convert"}
        </button>
      </div>
      {result && (
        <div className="result-grid">
          <div className="result-stat"><div className="value">{fmt(result.value)}</div><div className="label">{result.amount} {result.from} in {result.to}</div></div>
          <div className="result-stat"><div className="value">{fmt(result.rate, 4)}</div><div className="label">1 {result.from} = {result.to}</div></div>
          <div className="result-stat"><div className="value">{result.date}</div><div className="label">Rate date (ECB daily)</div></div>
        </div>
      )}
      <p className="hint">Daily European Central Bank reference rates via the free Frankfurter API. Banks add their own margins.</p>
    </div>
  );
}

/* Generators */
function SignatureGenerator() {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const [color, setColor] = useState("#17172b");
  const [width, setWidth] = useState(3);
  const [hasInk, setHasInk] = useState(false);

  const pos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    return {
      x: (point.clientX - rect.left) / rect.width * canvasRef.current.width,
      y: (point.clientY - rect.top) / rect.height * canvasRef.current.height,
    };
  };
  const start = (e) => {
    e.preventDefault();
    drawing.current = true;
    const ctx = canvasRef.current.getContext("2d");
    const p = pos(e);
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
  };
  const move = (e) => {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const p = pos(e);
    ctx.lineTo(p.x, p.y); ctx.stroke();
    setHasInk(true);
  };
  const clear = () => {
    const canvas = canvasRef.current;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    setHasInk(false);
  };
  const download = () => canvasRef.current.toBlob((blob) => downloadBlob(blob, "signature.png"), "image/png");

  return (
    <div className="widget">
      <canvas ref={canvasRef} width={900} height={360} aria-label="Draw your signature here"
        style={{ width: "100%", background: "var(--surface)", border: "2px dashed var(--output-border)", borderRadius: 14, touchAction: "none", cursor: "crosshair" }}
        onMouseDown={start} onMouseMove={move} onMouseUp={() => { drawing.current = false; }} onMouseLeave={() => { drawing.current = false; }}
        onTouchStart={start} onTouchMove={move} onTouchEnd={() => { drawing.current = false; }} />
      <div className="row">
        <div><label className="field-label" htmlFor="sig-color">Pen color</label>
          <input id="sig-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} /></div>
        <div className="grow"><label className="field-label" htmlFor="sig-width">Pen thickness: {width}px</label>
          <input id="sig-width" type="range" min="1" max="8" value={width} onChange={(e) => setWidth(Number(e.target.value))} /></div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" disabled={!hasInk} onClick={download}>⬇️ Download signature PNG</button>
        <button type="button" className="btn secondary" onClick={clear}>Clear</button>
      </div>
      <p className="hint">Transparent background — place it over documents and PDFs.</p>
    </div>
  );
}

function CertificateGenerator() {
  const [name, setName] = useState("Ayesha Khan");
  const [title, setTitle] = useState("Certificate of Achievement");
  const [course, setCourse] = useState("Web Development Fundamentals");
  const [issuer, setIssuer] = useState("HamzixTech Studio");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [theme, setTheme] = useState("#4f46e5");
  const canvasRef = useRef(null);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = "#fffdf5"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = theme; ctx.lineWidth = 10; ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.lineWidth = 2; ctx.strokeRect(58, 58, W - 116, H - 116);
    ctx.textAlign = "center"; ctx.fillStyle = theme;
    ctx.font = "700 44px Georgia, serif";
    ctx.fillText("🏆", W / 2, 150);
    ctx.font = "800 58px Georgia, serif";
    ctx.fillText(title || "Certificate", W / 2, 240);
    ctx.fillStyle = "#5b5b74"; ctx.font = "italic 30px Georgia, serif";
    ctx.fillText("This certificate is proudly presented to", W / 2, 320);
    ctx.fillStyle = "#17172b"; ctx.font = "800 72px Georgia, serif";
    ctx.fillText(name || "Recipient Name", W / 2, 430);
    ctx.strokeStyle = theme; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(W / 2 - 320, 465); ctx.lineTo(W / 2 + 320, 465); ctx.stroke();
    ctx.fillStyle = "#5b5b74"; ctx.font = "italic 30px Georgia, serif";
    ctx.fillText("for successfully completing", W / 2, 540);
    ctx.fillStyle = "#17172b"; ctx.font = "700 42px Georgia, serif";
    ctx.fillText(course || "Course Name", W / 2, 610);
    ctx.font = "28px Georgia, serif"; ctx.fillStyle = "#5b5b74";
    ctx.fillText(`${issuer}  ·  ${date}`, W / 2, 720);
    // seal
    ctx.beginPath(); ctx.arc(W - 230, H - 210, 74, 0, Math.PI * 2);
    ctx.fillStyle = theme; ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 30px Georgia, serif";
    ctx.fillText("★", W - 230, H - 198);
  };

  useEffect(() => { draw(); });
  const download = () => canvasRef.current.toBlob((blob) => downloadBlob(blob, "certificate.png"), "image/png");
  const field = (id, label, value, setter) => (
    <div className="grow">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input id={id} type="text" value={value} onChange={(e) => setter(e.target.value)} />
    </div>
  );
  return (
    <div className="widget">
      <canvas ref={canvasRef} width={1600} height={1131} style={{ width: "100%", borderRadius: 12, border: "1px solid var(--border)" }} aria-label="Certificate preview" />
      <div className="row">
        {field("cert-name", "Recipient name", name, setName)}
        {field("cert-title", "Certificate title", title, setTitle)}
      </div>
      <div className="row">
        {field("cert-course", "Course / achievement", course, setCourse)}
        {field("cert-issuer", "Issuer", issuer, setIssuer)}
        <div className="grow">
          <label className="field-label" htmlFor="cert-date">Date</label>
          <input id="cert-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="cert-theme">Theme</label>
          <input id="cert-theme" type="color" value={theme} onChange={(e) => setTheme(e.target.value)} />
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={download}>⬇️ Download certificate PNG</button>
      </div>
    </div>
  );
}


export const widgetsExtra = {
  "diff-checker": DiffChecker,
  "text-encrypt-decrypt": TextEncryptDecrypt,
  "password-strength-checker": PasswordStrength,
  "font-style-generator": FontStyleGenerator,
  "xml-to-json-converter": XmlToJson,
  "sql-formatter": SqlFormatter,
  "css-button-generator": CssButtonGenerator,
  "aspect-ratio-calculator": AspectRatio,
  "px-to-rem-converter": PxToRem,
  "attendance-calculator": Attendance,
  "cgpa-calculator": Cgpa,
  "marks-percentage-calculator": MarksPercentage,
  "electricity-bill-calculator": ElectricityBill,
  "sleep-calculator": SleepCalculator,
  "love-calculator": LoveCalculator,
  "invoice-generator": InvoiceGenerator,
  "whatsapp-link-generator": WhatsappLink,
  "utm-builder": UtmBuilder,
  "youtube-thumbnail-downloader": YoutubeThumbnail,
  "currency-converter": CurrencyConverter,
  "signature-generator": SignatureGenerator,
  "certificate-generator": CertificateGenerator,
};
