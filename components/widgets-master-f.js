"use client";

// ─────────────────────────────────────────────────────────────
// HamzixTech Studio — widgets master F (32 tools)
// Developer, education/health, fun/games and converters.
// Zero-cost and client-side; only the SPF/DKIM/DMARC checker
// calls a free public API (Google DNS-over-HTTPS) and says so.
// Timers use timestamps + interval cleanup; bells use WebAudio.
// ─────────────────────────────────────────────────────────────

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* ───────────────────────── shared helpers ───────────────────────── */

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};
function fmt(n, digits = 2) {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", { maximumFractionDigits: digits });
}
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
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

/* Soft WebAudio bell; created lazily after a user gesture. */
let audioCtx = null;
function bell(times = 1, freq = 880) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    for (let i = 0; i < times; i++) {
      const t0 = audioCtx.currentTime + i * 0.45;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + 1.2);
    }
  } catch { /* audio unavailable */ }
}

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

/* mm:ss / hh:mm:ss from seconds */
function clock(totalSeconds, showHours) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return showHours || h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/* ═══════════════════════ developer tools ═══════════════════════ */

/* ── .env generator ── */
const ENV_PRESETS = {
  nextjs: [["NEXT_PUBLIC_APP_URL", "http://localhost:3000", 0], ["DATABASE_URL", "postgresql://user:pass@localhost:5432/mydb", 1], ["NEXTAUTH_SECRET", "", 1], ["NEXTAUTH_URL", "http://localhost:3000", 0], ["API_KEY", "", 1]],
  laravel: [["APP_NAME", "MyApp", 0], ["APP_ENV", "local", 0], ["APP_KEY", "", 1], ["APP_DEBUG", "true", 0], ["APP_URL", "http://localhost:8000", 0], ["DB_CONNECTION", "mysql", 0], ["DB_HOST", "127.0.0.1", 0], ["DB_PORT", "3306", 0], ["DB_DATABASE", "mydb", 0], ["DB_USERNAME", "root", 0], ["DB_PASSWORD", "", 1], ["MAIL_MAILER", "smtp", 0], ["MAIL_HOST", "smtp.gmail.com", 0], ["MAIL_PORT", "587", 0], ["MAIL_USERNAME", "", 1], ["MAIL_PASSWORD", "", 1]],
  node: [["NODE_ENV", "development", 0], ["PORT", "3000", 0], ["DATABASE_URL", "mongodb://localhost:27017/mydb", 1], ["JWT_SECRET", "", 1], ["API_KEY", "", 1]],
  django: [["DEBUG", "True", 0], ["SECRET_KEY", "", 1], ["ALLOWED_HOSTS", "localhost,127.0.0.1", 0], ["DATABASE_URL", "postgres://user:pass@localhost:5432/mydb", 1]],
  blank: [["APP_NAME", "MyApp", 0], ["API_KEY", "", 1]],
};
function randomSecret(len = 40) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const buf = new Uint32Array(len);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => chars[n % chars.length]).join("");
}
function EnvGenerator() {
  const [preset, setPreset] = useState("nextjs");
  const [rows, setRows] = useState(() => ENV_PRESETS.nextjs.map(([k, v, s]) => ({ k, v, s: !!s })));
  const [showExample, setShowExample] = useState(false);
  const load = (p) => { setPreset(p); setRows(ENV_PRESETS[p].map(([k, v, s]) => ({ k, v, s: !!s }))); };
  const set = (i, patch) => setRows((r) => r.map((row, j) => (j === i ? { ...row, ...patch } : row)));
  const build = (example) =>
    rows.filter((r) => r.k.trim()).map((r) => {
      const key = r.k.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_");
      const val = example && r.s ? "" : r.v;
      return `${key}=${/[\s#]/.test(val) ? `"${val}"` : val}`;
    }).join("\n") + "\n";
  const envText = build(false);
  const exampleText = build(true);
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="env-preset" label="Framework preset" value={preset} onChange={load}
          choices={[["nextjs", "Next.js"], ["laravel", "Laravel"], ["node", "Node / Express"], ["django", "Django"], ["blank", "Blank"]]} />
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Key</th><th>Value</th><th>Secret</th><th></th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td><input aria-label={`Key ${i + 1}`} value={r.k} onChange={(e) => set(i, { k: e.target.value })} /></td>
                <td><input aria-label={`Value ${i + 1}`} value={r.v} placeholder={r.s ? "secret value" : "value"} onChange={(e) => set(i, { v: e.target.value })} /></td>
                <td><input type="checkbox" aria-label={`Secret ${i + 1}`} checked={r.s} onChange={(e) => set(i, { s: e.target.checked })} /></td>
                <td>
                  <button type="button" className="btn secondary small" title="Generate random secret" aria-label={`Generate secret for row ${i + 1}`}
                    onClick={() => set(i, { v: randomSecret(), s: true })}>🎲</button>{" "}
                  <button type="button" className="btn secondary small" aria-label={`Remove row ${i + 1}`}
                    onClick={() => setRows((x) => x.filter((_, j) => j !== i))}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => setRows((r) => [...r, { k: "NEW_KEY", v: "", s: false }])}>＋ Add variable</button>
        <button type="button" className="btn secondary small" onClick={() => load(preset)}>↺ Reset preset</button>
        <Check id="env-example" label="Preview .env.example (secrets blanked)" checked={showExample} onChange={setShowExample} />
      </div>
      <Output label={showExample ? ".env.example preview" : ".env preview"} text={showExample ? exampleText : envText} rows={Math.min(16, Math.max(4, rows.length + 1))} />
      <div className="btn-row">
        <CopyButton text={showExample ? exampleText : envText} label={showExample ? "Copy .env.example" : "Copy .env"} />
        <button type="button" className="btn small" onClick={() => downloadText(envText, ".env")}>⬇ Download .env</button>
        <button type="button" className="btn secondary small" onClick={() => downloadText(exampleText, ".env.example")}>⬇ Download .env.example</button>
      </div>
      <p className="hint">Never commit the real .env to Git — add it to .gitignore and commit only .env.example. Secrets are generated with your browser's cryptographic random source and never leave this page.</p>
    </div>
  );
}

/* ── Dockerfile generator ── */
function dockerfileText({ lang, version, port, workdir, cmd, multistage, nonroot }) {
  const p = port || "3000";
  const wd = workdir || "/app";
  const user = nonroot ? "\nUSER node" : "";
  if (lang === "node") {
    const start = cmd || "node server.js";
    if (multistage) return `# syntax=docker/dockerfile:1
FROM node:${version}-alpine AS deps
WORKDIR ${wd}
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:${version}-alpine AS runner
WORKDIR ${wd}
ENV NODE_ENV=production
COPY --from=deps ${wd}/node_modules ./node_modules
COPY . .
EXPOSE ${p}${user}
CMD ${JSON.stringify(start.split(" "))}
`;
    return `FROM node:${version}-alpine
WORKDIR ${wd}
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE ${p}${user}
CMD ${JSON.stringify(start.split(" "))}
`;
  }
  if (lang === "python") {
    const start = cmd || `gunicorn app:app --bind 0.0.0.0:${p}`;
    const pyUser = nonroot ? "\nRUN useradd --create-home appuser\nUSER appuser" : "";
    if (multistage) return `FROM python:${version}-slim AS builder
WORKDIR ${wd}
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

FROM python:${version}-slim
WORKDIR ${wd}
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
COPY --from=builder /install /usr/local
COPY . .
EXPOSE ${p}${pyUser}
CMD ${JSON.stringify(start.split(" "))}
`;
    return `FROM python:${version}-slim
WORKDIR ${wd}
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE ${p}${pyUser}
CMD ${JSON.stringify(start.split(" "))}
`;
  }
  if (lang === "php") {
    return `FROM php:${version}-apache
WORKDIR /var/www/html
RUN docker-php-ext-install pdo pdo_mysql mysqli \\
 && a2enmod rewrite
COPY . /var/www/html
RUN chown -R www-data:www-data /var/www/html
EXPOSE 80
# Document root: point Apache at /var/www/html/public for Laravel
`;
  }
  if (lang === "go") {
    const start = cmd || "./app";
    return `FROM golang:${version}-alpine AS builder
WORKDIR ${wd}
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o app .

FROM alpine:3.20
WORKDIR ${wd}
RUN apk --no-cache add ca-certificates
COPY --from=builder ${wd}/app ./app
EXPOSE ${p}${nonroot ? "\nUSER nobody" : ""}
CMD ${JSON.stringify(start.split(" "))}
`;
  }
  // java
  const start = cmd || "java -jar app.jar";
  return `FROM eclipse-temurin:${version}-jdk AS builder
WORKDIR ${wd}
COPY . .
RUN ./mvnw -q package -DskipTests || ./gradlew build -x test

FROM eclipse-temurin:${version}-jre
WORKDIR ${wd}
COPY --from=builder ${wd}/target/*.jar app.jar
EXPOSE ${p}${nonroot ? "\nUSER nobody" : ""}
CMD ${JSON.stringify(start.split(" "))}
`;
}
const DOCKER_VERSIONS = { node: ["22", "20", "18"], python: ["3.12", "3.11", "3.10"], php: ["8.3", "8.2", "8.1"], go: ["1.23", "1.22"], java: ["21", "17"] };
function DockerfileGenerator() {
  const [lang, setLang] = useState("node");
  const [version, setVersion] = useState("20");
  const [port, setPort] = useState("3000");
  const [workdir, setWorkdir] = useState("/app");
  const [cmd, setCmd] = useState("");
  const [multistage, setMultistage] = useState(true);
  const [nonroot, setNonroot] = useState(true);
  const text = dockerfileText({ lang, version, port, workdir, cmd: cmd.trim(), multistage, nonroot });
  const reset = () => { setLang("node"); setVersion("20"); setPort("3000"); setWorkdir("/app"); setCmd(""); setMultistage(true); setNonroot(true); };
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="df-lang" label="Runtime" value={lang}
          onChange={(v) => { setLang(v); setVersion(DOCKER_VERSIONS[v][0]); }}
          choices={[["node", "Node.js"], ["python", "Python"], ["php", "PHP (Apache)"], ["go", "Go"], ["java", "Java"]]} />
        <SelectField id="df-version" label="Version" value={version} onChange={setVersion}
          choices={DOCKER_VERSIONS[lang].map((v) => [v, v])} />
        <NumField id="df-port" label="Exposed port" value={port} onChange={setPort} min="1" max="65535" step="1" />
      </div>
      <div className="row">
        <TextField id="df-workdir" label="Working directory" value={workdir} onChange={setWorkdir} placeholder="/app" />
        <TextField id="df-cmd" label="Start command (blank = sensible default)" value={cmd} onChange={setCmd} placeholder="node server.js" />
      </div>
      <div className="row">
        <Check id="df-multi" label="Multi-stage build (smaller image)" checked={multistage} onChange={setMultistage} />
        <Check id="df-nonroot" label="Run as non-root user" checked={nonroot} onChange={setNonroot} />
      </div>
      <Output label="Dockerfile" text={text} rows={16} />
      <div className="btn-row">
        <CopyButton text={text} label="Copy Dockerfile" />
        <button type="button" className="btn small" onClick={() => downloadText(text, "Dockerfile")}>⬇ Download Dockerfile</button>
        <button type="button" className="btn secondary small" onClick={() => downloadText("node_modules\n.git\n.env\n*.log\ndist\n__pycache__\n", ".dockerignore")}>⬇ .dockerignore</button>
        <button type="button" className="btn secondary small" onClick={reset}>↺ Reset</button>
      </div>
      <p className="hint">Dependency files are copied before your code so Docker caches that layer. Keep secrets out of the image — pass them at runtime with <code>docker run -e</code> or compose env files.</p>
    </div>
  );
}

/* ── Nginx config generator ── */
function NginxConfigGenerator() {
  const [domain, setDomain] = useState("example.com");
  const [mode, setMode] = useState("proxy");
  const [root, setRoot] = useState("/var/www/example.com/html");
  const [upstream, setUpstream] = useState("3000");
  const [https, setHttps] = useState(true);
  const [www, setWww] = useState("to-nonwww");
  const [gzip, setGzip] = useState(true);
  const [headers, setHeaders] = useState(true);
  const [maxBody, setMaxBody] = useState("10");
  const d = (domain.trim() || "example.com").replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
  const lines = [];
  if (https) {
    lines.push("server {", "    listen 80;", `    server_name ${d} www.${d};`, `    return 301 https://$host$request_uri;`, "}", "");
  }
  lines.push("server {");
  lines.push(https ? "    listen 443 ssl http2;" : "    listen 80;");
  lines.push(`    server_name ${www === "to-www" ? `www.${d}` : d};`);
  if (https) {
    lines.push(`    ssl_certificate /etc/letsencrypt/live/${d}/fullchain.pem;`);
    lines.push(`    ssl_certificate_key /etc/letsencrypt/live/${d}/privkey.pem;`);
  }
  if (maxBody && num(maxBody) > 0) lines.push(`    client_max_body_size ${maxBody}m;`);
  if (gzip) lines.push("    gzip on;", "    gzip_types text/plain text/css application/json application/javascript image/svg+xml;", "    gzip_min_length 1024;");
  if (headers) lines.push('    add_header X-Content-Type-Options "nosniff" always;', '    add_header X-Frame-Options "SAMEORIGIN" always;', '    add_header Referrer-Policy "strict-origin-when-cross-origin" always;');
  if (mode === "static") {
    lines.push(`    root ${root || "/var/www/html"};`, "    index index.html;", "",
      "    location / {", "        try_files $uri $uri/ =404;", "    }", "",
      "    location ~* \\.(css|js|png|jpg|jpeg|gif|svg|ico|woff2)$ {",
      "        expires 30d;", '        add_header Cache-Control "public, immutable";', "    }");
  } else {
    lines.push("", "    location / {",
      `        proxy_pass http://127.0.0.1:${upstream || "3000"};`,
      "        proxy_http_version 1.1;",
      "        proxy_set_header Host $host;",
      "        proxy_set_header X-Real-IP $remote_addr;",
      "        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;",
      "        proxy_set_header X-Forwarded-Proto $scheme;",
      '        proxy_set_header Upgrade $http_upgrade;',
      '        proxy_set_header Connection "upgrade";',
      "    }");
  }
  lines.push("}");
  if (www !== "none") {
    const from = www === "to-www" ? d : `www.${d}`;
    const to = www === "to-www" ? `www.${d}` : d;
    lines.push("", "server {", https ? "    listen 443 ssl http2;" : "    listen 80;", `    server_name ${from};`);
    if (https) {
      lines.push(`    ssl_certificate /etc/letsencrypt/live/${d}/fullchain.pem;`);
      lines.push(`    ssl_certificate_key /etc/letsencrypt/live/${d}/privkey.pem;`);
    }
    lines.push(`    return 301 ${https ? "https" : "http"}://${to}$request_uri;`, "}");
  }
  const text = lines.join("\n") + "\n";
  const reset = () => { setDomain("example.com"); setMode("proxy"); setRoot("/var/www/example.com/html"); setUpstream("3000"); setHttps(true); setWww("to-nonwww"); setGzip(true); setHeaders(true); setMaxBody("10"); };
  return (
    <div className="widget">
      <div className="row">
        <TextField id="ng-domain" label="Domain" value={domain} onChange={setDomain} placeholder="example.com" />
        <SelectField id="ng-mode" label="Mode" value={mode} onChange={setMode}
          choices={[["proxy", "Reverse proxy to app"], ["static", "Static website"]]} />
        {mode === "proxy"
          ? <NumField id="ng-port" label="App port" value={upstream} onChange={setUpstream} min="1" max="65535" step="1" />
          : <TextField id="ng-root" label="Document root" value={root} onChange={setRoot} placeholder="/var/www/html" />}
      </div>
      <div className="row">
        <SelectField id="ng-www" label="www handling" value={www} onChange={setWww}
          choices={[["to-nonwww", "Redirect www → non-www"], ["to-www", "Redirect non-www → www"], ["none", "No www redirect"]]} />
        <NumField id="ng-body" label="Max upload size (MB)" value={maxBody} onChange={setMaxBody} min="0" step="1" />
      </div>
      <div className="row">
        <Check id="ng-https" label="HTTPS (Let's Encrypt paths) + HTTP redirect" checked={https} onChange={setHttps} />
        <Check id="ng-gzip" label="Gzip compression" checked={gzip} onChange={setGzip} />
        <Check id="ng-headers" label="Security headers" checked={headers} onChange={setHeaders} />
      </div>
      <Output label={`Nginx server block for ${d}`} text={text} rows={20} />
      <div className="btn-row">
        <CopyButton text={text} label="Copy config" />
        <button type="button" className="btn small" onClick={() => downloadText(text, `${d}.conf`)}>⬇ Download .conf</button>
        <button type="button" className="btn secondary small" onClick={reset}>↺ Reset</button>
      </div>
      <p className="hint">Save to <code>/etc/nginx/sites-available/{d}</code>, symlink into sites-enabled, then always run <code>sudo nginx -t</code> before <code>systemctl reload nginx</code>.{https ? " Certificates are expected from certbot at the paths shown." : ""}</p>
    </div>
  );
}

/* ── .htaccess generator ── */
function HtaccessGenerator() {
  const [domain, setDomain] = useState("example.com");
  const [https, setHttps] = useState(true);
  const [www, setWww] = useState("to-nonwww");
  const [cache, setCache] = useState(true);
  const [gzip, setGzip] = useState(true);
  const [oldPath, setOldPath] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [errorPage, setErrorPage] = useState("");
  const [noListing, setNoListing] = useState(true);
  const d = (domain.trim() || "example.com").replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
  const lines = [];
  if (noListing) lines.push("# Disable directory listing", "Options -Indexes", "");
  if (https || www !== "none") {
    lines.push("# Canonical redirect (HTTPS / www)", "RewriteEngine On");
    if (https && www === "to-nonwww") {
      lines.push("RewriteCond %{HTTPS} off [OR]", `RewriteCond %{HTTP_HOST} ^www\\.${d.replace(/\./g, "\\.")}$ [NC]`,
        `RewriteRule ^(.*)$ https://${d}/$1 [L,R=301]`);
    } else if (https && www === "to-www") {
      lines.push("RewriteCond %{HTTPS} off [OR]", `RewriteCond %{HTTP_HOST} ^${d.replace(/\./g, "\\.")}$ [NC]`,
        `RewriteRule ^(.*)$ https://www.${d}/$1 [L,R=301]`);
    } else if (https) {
      lines.push("RewriteCond %{HTTPS} off", "RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]");
    } else if (www === "to-nonwww") {
      lines.push(`RewriteCond %{HTTP_HOST} ^www\\.${d.replace(/\./g, "\\.")}$ [NC]`, `RewriteRule ^(.*)$ http://${d}/$1 [L,R=301]`);
    } else {
      lines.push(`RewriteCond %{HTTP_HOST} ^${d.replace(/\./g, "\\.")}$ [NC]`, `RewriteRule ^(.*)$ http://www.${d}/$1 [L,R=301]`);
    }
    lines.push("");
  }
  if (oldPath.trim() && newUrl.trim()) {
    lines.push("# Permanent redirect for a moved page",
      `Redirect 301 ${oldPath.trim().startsWith("/") ? oldPath.trim() : "/" + oldPath.trim()} ${newUrl.trim()}`, "");
  }
  if (errorPage.trim()) lines.push("# Custom error page", `ErrorDocument 404 ${errorPage.trim().startsWith("/") ? errorPage.trim() : "/" + errorPage.trim()}`, "");
  if (gzip) lines.push("# Gzip compression", "<IfModule mod_deflate.c>",
    "  AddOutputFilterByType DEFLATE text/html text/plain text/css application/javascript application/json image/svg+xml",
    "</IfModule>", "");
  if (cache) lines.push("# Browser caching", "<IfModule mod_expires.c>", "  ExpiresActive On",
    "  ExpiresByType image/jpeg \"access plus 1 year\"", "  ExpiresByType image/png \"access plus 1 year\"",
    "  ExpiresByType image/svg+xml \"access plus 1 year\"", "  ExpiresByType text/css \"access plus 1 month\"",
    "  ExpiresByType application/javascript \"access plus 1 month\"", "  ExpiresByType text/html \"access plus 0 seconds\"",
    "</IfModule>", "");
  const text = lines.join("\n").trim() + "\n";
  const reset = () => { setDomain("example.com"); setHttps(true); setWww("to-nonwww"); setCache(true); setGzip(true); setOldPath(""); setNewUrl(""); setErrorPage(""); setNoListing(true); };
  return (
    <div className="widget">
      <div className="row">
        <TextField id="ht-domain" label="Domain" value={domain} onChange={setDomain} placeholder="example.com" />
        <SelectField id="ht-www" label="www handling" value={www} onChange={setWww}
          choices={[["to-nonwww", "Redirect www → non-www"], ["to-www", "Redirect non-www → www"], ["none", "Leave as is"]]} />
      </div>
      <div className="row">
        <TextField id="ht-old" label="Moved page: old path (optional)" value={oldPath} onChange={setOldPath} placeholder="/old-page.html" />
        <TextField id="ht-new" label="…redirects to (full URL)" value={newUrl} onChange={setNewUrl} placeholder="https://example.com/new-page" />
        <TextField id="ht-404" label="Custom 404 page (optional)" value={errorPage} onChange={setErrorPage} placeholder="/404.html" />
      </div>
      <div className="row">
        <Check id="ht-https" label="Force HTTPS" checked={https} onChange={setHttps} />
        <Check id="ht-cache" label="Browser caching" checked={cache} onChange={setCache} />
        <Check id="ht-gzip" label="Gzip compression" checked={gzip} onChange={setGzip} />
        <Check id="ht-indexes" label="Disable directory listing" checked={noListing} onChange={setNoListing} />
      </div>
      <Output label=".htaccess" text={text} rows={18} />
      <div className="btn-row">
        <CopyButton text={text} label="Copy .htaccess" />
        <button type="button" className="btn small" onClick={() => downloadText(text, ".htaccess")}>⬇ Download .htaccess</button>
        <button type="button" className="btn secondary small" onClick={reset}>↺ Reset</button>
      </div>
      <p className="hint">Apache only (LiteSpeed supports most rules; Nginx ignores .htaccess). Back up your current file first, upload to the site root as exactly <code>.htaccess</code>, then test immediately — a bad rule can cause a 500 error or redirect loop.</p>
    </div>
  );
}

/* ── SPF / DKIM / DMARC checker (Google DNS-over-HTTPS) ── */
async function txtLookup(name) {
  const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=TXT`, { headers: { accept: "application/dns-json" } });
  if (!res.ok) throw new Error(`DNS service returned ${res.status}`);
  const data = await res.json();
  return (data.Answer || []).filter((a) => a.type === 16).map((a) => a.data.replace(/"/g, "").replace(/\s+/g, " ").trim());
}
function SpfDkimDmarcChecker() {
  const [domain, setDomain] = useState("");
  const [selector, setSelector] = useState("google");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const check = async () => {
    const d = domain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) { setError("Enter a valid domain like example.com (no https:// or path)."); return; }
    setBusy(true); setError(""); setResult(null);
    try {
      const [root, dmarc, dkim] = await Promise.all([
        txtLookup(d),
        txtLookup(`_dmarc.${d}`),
        selector.trim() ? txtLookup(`${selector.trim()}._domainkey.${d}`) : Promise.resolve([]),
      ]);
      setResult({
        domain: d,
        spf: root.filter((r) => /^v=spf1/i.test(r)),
        dmarc: dmarc.filter((r) => /^v=DMARC1/i.test(r)),
        dkim: dkim.filter((r) => /v=DKIM1|k=rsa|p=/i.test(r)),
        selector: selector.trim(),
      });
    } catch (e) {
      setError(`Could not reach the DNS lookup service (${e.message}). You may be offline, or dns.google is blocked on this network — check your connection and try again.`);
    } finally { setBusy(false); }
  };

  const card = (title, records, verdict) => (
    <div className={records.length ? "success-box" : "error-box"}>
      <strong>{records.length ? "✓" : "✕"} {title}</strong>
      {records.length
        ? records.map((r, i) => <div key={i} className="mono" style={{ wordBreak: "break-all", fontSize: "0.85em" }}>{r}</div>)
        : <div>No record found.</div>}
      <div>{verdict}</div>
    </div>
  );

  let spfVerdict = "", dmarcVerdict = "", dkimVerdict = "";
  if (result) {
    if (result.spf.length > 1) spfVerdict = "⚠️ Multiple SPF records found — this invalidates SPF. Merge them into one record.";
    else if (result.spf.length === 1) {
      const lookups = (result.spf[0].match(/include:|redirect=|a[:\s]|mx[:\s]|exists:/gi) || []).length;
      spfVerdict = `Authorises the senders listed above.${lookups > 10 ? " ⚠️ More than 10 DNS-lookup mechanisms — receivers may return permerror." : ""}${/-all/.test(result.spf[0]) ? " Ends with -all (strict)." : /~all/.test(result.spf[0]) ? " Ends with ~all (softfail); consider -all once confident." : ""}`;
    } else spfVerdict = "Add an SPF TXT record at the domain root listing who may send mail for you (your provider gives you the value).";
    if (result.dmarc.length) {
      const p = (result.dmarc[0].match(/p=(none|quarantine|reject)/i) || [])[1] || "none";
      dmarcVerdict = p === "none"
        ? "Policy p=none: monitoring only — failing mail is still delivered. Add a rua reporting address, watch reports, then move to quarantine/reject."
        : `Policy p=${p}: failing mail is ${p === "reject" ? "rejected" : "sent to spam"}. Good enforcement.`;
    } else dmarcVerdict = "Add a TXT record at _dmarc." + result.domain + " starting with v=DMARC1; p=none; rua=mailto:you@" + result.domain;
    dkimVerdict = result.dkim.length
      ? "DKIM public key published for this selector. Make sure your provider is actually signing outgoing mail with it."
      : result.selector
        ? `No DKIM key at ${result.selector}._domainkey.${result.domain}. Check the selector name in your provider's settings (common: google, default, selector1).`
        : "Enter your DKIM selector to check the key.";
  }

  return (
    <div className="widget">
      <div className="row">
        <TextField id="spf-domain" label="Domain" value={domain} onChange={setDomain} placeholder="example.com" />
        <TextField id="spf-selector" label="DKIM selector" value={selector} onChange={setSelector} placeholder="google" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={check} disabled={busy}>{busy ? "Checking DNS…" : "🔎 Check records"}</button>
        <button type="button" className="btn secondary small" onClick={() => { setDomain("google.com"); setSelector("google"); }}>Load sample (google.com)</button>
        <button type="button" className="btn secondary small" onClick={() => { setDomain(""); setSelector("google"); setResult(null); setError(""); }}>↺ Reset</button>
      </div>
      {error && <div className="error-box" role="alert">{error}</div>}
      {result && (
        <div aria-live="polite" style={{ display: "grid", gap: 10 }}>
          {card("SPF", result.spf, spfVerdict)}
          {card(`DKIM (selector: ${result.selector || "—"})`, result.dkim, dkimVerdict)}
          {card("DMARC", result.dmarc, dmarcVerdict)}
        </div>
      )}
      <p className="hint">Live TXT lookups via Google's free DNS-over-HTTPS resolver (dns.google) — the same public records receiving mail servers see. DNS changes can take minutes to hours to appear depending on TTL.</p>
    </div>
  );
}

/* ── Email header analyzer ── */
const SAMPLE_HEADERS = `Delivered-To: ahmed@example.com
Received: from mail-yb1-f176.google.com (mail-yb1-f176.google.com [209.85.219.176])
        by mx.example.com with ESMTPS id abc123
        for <ahmed@example.com>; Wed, 16 Dec 2026 10:05:30 +0500 (PKT)
Authentication-Results: mx.example.com;
       dkim=pass header.i=@supplier.com header.s=google;
       spf=pass (mx.example.com: domain of billing@supplier.com designates 209.85.219.176 as permitted sender) smtp.mailfrom=billing@supplier.com;
       dmarc=pass (p=REJECT) header.from=supplier.com
Received: from relay.supplier.com (relay.supplier.com [203.0.113.10])
        by mail-yb1-f176.google.com with ESMTPS id def456
        for <ahmed@example.com>; Wed, 16 Dec 2026 09:43:12 +0500 (PKT)
Received: from [192.168.1.20] (unknown [198.51.100.7])
        by relay.supplier.com with ESMTPSA id ghi789
        for <ahmed@example.com>; Wed, 16 Dec 2026 09:42:55 +0500 (PKT)
From: Supplier Billing <billing@supplier.com>
To: ahmed@example.com
Subject: Invoice #1042 for December
Date: Wed, 16 Dec 2026 09:42:50 +0500
Message-ID: <inv1042@supplier.com>
MIME-Version: 1.0
Content-Type: text/plain; charset="UTF-8"`;

function parseHeaders(raw) {
  const unfolded = raw.replace(/\r\n/g, "\n").replace(/\n[ \t]+/g, " ");
  const fields = [];
  for (const line of unfolded.split("\n")) {
    const m = line.match(/^([A-Za-z][A-Za-z0-9-]*):\s?(.*)$/);
    if (m) fields.push([m[1].toLowerCase(), m[2].trim()]);
  }
  const get = (name) => (fields.find(([k]) => k === name) || [])[1] || "";
  const received = fields.filter(([k]) => k === "received").map(([, v]) => v).reverse();
  const hops = received.map((v) => {
    const from = (v.match(/from\s+([^\s(]+)/i) || [])[1] || "?";
    const by = (v.match(/\bby\s+([^\s(]+)/i) || [])[1] || "?";
    const dateStr = (v.match(/;\s*(.+)$/) || [])[1] || "";
    const time = Date.parse(dateStr.replace(/\s*\([^)]*\)\s*$/, ""));
    return { from, by, dateStr, time: Number.isFinite(time) ? time : null };
  });
  const auth = get("authentication-results");
  const authResult = (name) => {
    const m = auth.match(new RegExp(`${name}=(\\w+)`, "i"));
    return m ? m[1].toLowerCase() : null;
  };
  return {
    from: get("from"), to: get("to"), subject: get("subject"), date: get("date"),
    messageId: get("message-id"), returnPath: get("return-path"), replyTo: get("reply-to"),
    hops, auth,
    spf: authResult("spf"), dkim: authResult("dkim"), dmarc: authResult("dmarc"),
    fieldCount: fields.length,
  };
}
function EmailHeaderAnalyzer() {
  const [raw, setRaw] = useState("");
  const parsed = useMemo(() => (raw.trim() ? parseHeaders(raw) : null), [raw]);
  const badge = (label, value) => (
    <Stat value={value ? (value === "pass" ? `✓ ${value}` : `✕ ${value}`) : "—"} label={label} />
  );
  const summary = parsed
    ? [`From: ${parsed.from}`, `To: ${parsed.to}`, `Subject: ${parsed.subject}`, `Date: ${parsed.date}`,
       `SPF: ${parsed.spf || "n/a"}  DKIM: ${parsed.dkim || "n/a"}  DMARC: ${parsed.dmarc || "n/a"}`,
       ...parsed.hops.map((h, i) => `Hop ${i + 1}: ${h.from} → ${h.by} (${h.dateStr})`)].join("\n")
    : "";
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="eh-raw">Raw email headers (Gmail: ⋮ → Show original · Outlook: View message source)</label>
        <textarea id="eh-raw" className="output-box mono" rows={8} value={raw}
          placeholder="Paste the full header block here…" onChange={(e) => setRaw(e.target.value)} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => setRaw(SAMPLE_HEADERS)}>Load sample headers</button>
        <button type="button" className="btn secondary small" onClick={() => setRaw("")}>↺ Clear</button>
        {parsed && <CopyButton text={summary} label="Copy summary" />}
      </div>
      {raw.trim() && parsed && parsed.fieldCount < 3 && (
        <div className="error-box" role="alert">That does not look like raw headers — paste the full header block including the Received: lines.</div>
      )}
      {parsed && parsed.fieldCount >= 3 && (
        <div aria-live="polite">
          <ResultGrid rows={[
            { value: parsed.from || "—", label: "From" },
            { value: parsed.to || "—", label: "To" },
            { value: parsed.subject || "—", label: "Subject" },
            { value: parsed.date || "—", label: "Date" },
          ]} />
          <div className="result-grid">
            {badge("SPF", parsed.spf)}{badge("DKIM", parsed.dkim)}{badge("DMARC", parsed.dmarc)}
            <Stat value={parsed.hops.length} label="Server hops" />
          </div>
          {(parsed.returnPath || parsed.replyTo || parsed.messageId) && (
            <p className="hint">
              {parsed.returnPath && <>Return-Path: <span className="mono">{parsed.returnPath}</span><br /></>}
              {parsed.replyTo && <>Reply-To: <span className="mono">{parsed.replyTo}</span><br /></>}
              {parsed.messageId && <>Message-ID: <span className="mono">{parsed.messageId}</span></>}
            </p>
          )}
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>#</th><th>From server</th><th>Received by</th><th>Time</th><th>Delay</th></tr></thead>
              <tbody>
                {parsed.hops.map((h, i) => {
                  const prev = parsed.hops[i - 1];
                  const delay = i > 0 && h.time && prev.time ? Math.round((h.time - prev.time) / 1000) : null;
                  return (
                    <tr key={i}>
                      <td>{i + 1}</td><td className="mono">{h.from}</td><td className="mono">{h.by}</td>
                      <td>{h.dateStr || "—"}</td>
                      <td>{delay === null ? "—" : delay < 60 ? `${delay}s` : delay < 3600 ? `${Math.round(delay / 60)} min` : `${fmt(delay / 3600, 1)} h`}{delay !== null && delay > 900 ? " ⚠️" : ""}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="hint">Hops are shown oldest → newest. A long delay (⚠️ over 15 min) usually means queuing, greylisting or a retry at that server. Authentication “pass” on a lookalike domain is still fake — compare the From domain letter by letter. Parsed locally; headers never leave your browser.</p>
        </div>
      )}
    </div>
  );
}

/* ── Phishing link checker (heuristic only) ── */
const BRANDS = ["paypal", "google", "microsoft", "apple", "amazon", "facebook", "instagram", "whatsapp", "netflix", "binance", "easypaisa", "jazzcash", "meezan", "hbl", "ubl", "alfalah", "dhl", "fedex", "outlook", "yahoo", "linkedin", "twitter", "tiktok", "steam", "roblox"];
function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}
function analyzeLink(input) {
  const reasons = [];
  let score = 0;
  const add = (points, text) => { score += points; reasons.push({ points, text }); };
  let url;
  const raw = input.trim();
  try { url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`); }
  catch { return { error: "That does not parse as a URL. Paste the full link, e.g. https://example.com/path" }; }
  const host = url.hostname.toLowerCase();
  const labels = host.split(".");
  const sld = labels.length >= 2 ? labels[labels.length - 2] : host;
  const tld = labels[labels.length - 1];
  if (url.protocol !== "https:") add(15, `Not HTTPS (protocol: ${url.protocol}) — legitimate login/payment pages use HTTPS.`);
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) add(35, "The host is a raw IP address instead of a domain name — a classic phishing trait.");
  if (host.includes("xn--")) add(30, "Punycode domain (xn--) — often used to imitate real brand names with lookalike characters.");
  if (raw.includes("@") && raw.indexOf("@") < raw.indexOf(host)) add(35, "Contains an '@' before the real host — everything before @ is ignored by browsers, a deception trick.");
  const shorteners = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "rb.gy", "cutt.ly", "shorturl.at", "is.gd", "ow.ly", "buff.ly", "rebrand.ly", "tiny.cc"];
  if (shorteners.includes(host)) add(20, "URL shortener — the real destination is hidden until you click.");
  if (labels.length >= 5) add(15, `Very deep subdomains (${labels.length} levels) — often used to bury a fake brand name in front of the real domain.`);
  const riskyTlds = ["zip", "mov", "top", "xyz", "click", "link", "live", "online", "site", "fun", "icu", "buzz", "work", "rest", "quest", "sbs", "cfd"];
  if (riskyTlds.includes(tld)) add(10, `TLD ".${tld}" is cheap/free and heavily abused by phishing campaigns.`);
  if ((host.match(/-/g) || []).length >= 3) add(10, "Many hyphens in the domain — typical of throwaway phishing domains.");
  if (/\d/.test(sld) && /[a-z]/.test(sld)) add(8, "Domain mixes letters and digits (e.g. paypa1) — check for digit-for-letter swaps.");
  const cleanSld = sld.replace(/[^a-z]/g, "");
  for (const brand of BRANDS) {
    if (cleanSld === brand) {
      if (!["com", "net", "org", "pk", "co", "io"].includes(tld)) add(25, `Uses the brand name "${brand}" on an unusual TLD (.${tld}) — the real ${brand} site is almost certainly not this.`);
      break;
    }
    if (cleanSld.includes(brand) && cleanSld.length > brand.length) {
      add(30, `Domain contains the brand "${brand}" plus extra words ("${sld}") — real brands rarely do this; phishers do.`);
      break;
    }
    const dist = levenshtein(cleanSld, brand);
    if (dist === 1 || (dist === 2 && brand.length >= 7)) {
      add(35, `Domain "${sld}" is a near-miss spelling of "${brand}" (edit distance ${dist}) — a lookalike/typosquat.`);
      break;
    }
  }
  const sub = labels.slice(0, -2).join(".");
  for (const brand of BRANDS) {
    if (sub.includes(brand) && cleanSld !== brand) { add(30, `Brand "${brand}" appears in the subdomain, but the real domain is "${sld}.${tld}" — the subdomain is decoration.`); break; }
  }
  const pathText = (url.pathname + url.search).toLowerCase();
  if (/(login|signin|verify|secure|account|update|confirm|wallet|password|otp)/.test(pathText) && score > 0)
    add(10, "Path contains login/verify/account wording combined with other red flags.");
  if (/\.(exe|apk|scr|bat|zip|rar|iso|msi)$/i.test(url.pathname)) add(25, "Link points directly to a downloadable executable/archive file.");
  if (url.port && !["80", "443"].includes(url.port)) add(10, `Unusual port (${url.port}) for a public website.`);
  if (raw.length > 120) add(5, "Unusually long URL, which can hide the real destination on small screens.");
  return { url, host, score: Math.min(100, score), reasons };
}
function PhishingLinkChecker() {
  const [link, setLink] = useState("");
  const [result, setResult] = useState(null);
  const run = () => setResult(link.trim() ? analyzeLink(link) : { error: "Paste a link first — copy it without opening it (long-press / right-click → Copy link)." });
  const level = result && !result.error
    ? result.score >= 50 ? ["🔴 High risk", "Strong phishing indicators. Do not open it, do not enter any details."]
      : result.score >= 25 ? ["🟠 Suspicious", "Several warning signs. Verify through the official app/website instead of this link."]
      : result.score > 0 ? ["🟡 Some caution", "Minor red flags. Double-check the domain letter by letter before trusting it."]
      : ["🟢 No obvious red flags", "The URL shape looks ordinary — but that is not a guarantee of safety (see note below)."]
    : null;
  return (
    <div className="widget">
      <div className="row">
        <TextField id="ph-link" label="Suspicious link (paste, don't open it)" value={link} onChange={setLink} placeholder="https://example-login-verify.xyz/secure" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={run}>🔎 Analyze link</button>
        <button type="button" className="btn secondary small" onClick={() => { setLink("https://paypa1-secure-login.verify-account.xyz/signin"); setResult(null); }}>Load suspicious sample</button>
        <button type="button" className="btn secondary small" onClick={() => { setLink(""); setResult(null); }}>↺ Reset</button>
      </div>
      {result && result.error && <div className="error-box" role="alert">{result.error}</div>}
      {result && !result.error && (
        <div aria-live="polite">
          <ResultGrid rows={[
            { value: `${result.score}/100`, label: "Risk score" },
            { value: level[0], label: "Verdict" },
            { value: result.host, label: "Real host" },
          ]} />
          <div className={result.score >= 25 ? "error-box" : "success-box"}>{level[1]}</div>
          {result.reasons.length > 0 && (
            <ul>
              {result.reasons.map((r, i) => <li key={i}><strong>+{r.points}</strong> {r.text}</li>)}
            </ul>
          )}
        </div>
      )}
      <p className="hint">Honest limits: this is a heuristic check of the URL's shape only — it never visits the link, and no tool can guarantee a link is safe. A clean-looking domain can still host a scam, and HTTPS alone proves nothing. For money or passwords, open the official app yourself instead of following message links.</p>
    </div>
  );
}

/* ── Privacy policy generator ── */
function PrivacyPolicyGenerator() {
  const [site, setSite] = useState("");
  const [owner, setOwner] = useState("");
  const [email, setEmail] = useState("");
  const [url, setUrl] = useState("");
  const [cookies, setCookies] = useState(true);
  const [analytics, setAnalytics] = useState(true);
  const [ads, setAds] = useState(false);
  const [accounts, setAccounts] = useState(false);
  const [payments, setPayments] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const name = site.trim() || "[Your Site/App Name]";
  const who = owner.trim() || name;
  const contact = email.trim() || "[your contact email]";
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const parts = [
    `Privacy Policy for ${name}`,
    `Last updated: ${today}`,
    "",
    `This Privacy Policy explains how ${who} ("we", "us") collects, uses and protects information when you use ${name}${url.trim() ? ` (${url.trim()})` : ""}. By using the service you agree to the practices described here.`,
    "",
    "1. Information we collect",
    accounts
      ? "When you create an account we collect your name, email address and any profile details you provide. We also automatically collect log data such as IP address, browser type, device information and pages visited."
      : "We do not require an account. Like most websites, our servers automatically collect log data such as IP address, browser type, device information and pages visited, used for security and statistics.",
    newsletter ? "If you subscribe to our newsletter, we collect your email address solely to send you updates; you can unsubscribe at any time via the link in every email." : "",
    payments ? "Payments are processed by our payment provider; we do not store full card numbers on our servers. We keep transaction records (amount, date, product) for accounting and support." : "",
    "",
    "2. How we use information",
    "We use collected information to operate and improve the service, respond to enquiries, prevent abuse, and comply with legal obligations. We do not sell your personal information.",
    cookies ? "\n3. Cookies\nWe use cookies and similar technologies to remember preferences (such as theme or language) and to understand how the service is used. You can block or delete cookies in your browser settings; some features may then work less well." : "",
    analytics ? "\n4. Analytics\nWe use privacy-respecting analytics to measure visits and popular content in aggregate. Analytics data is not used to identify you personally." : "",
    ads ? "\n5. Advertising\nWe may show ads served by third-party networks, which may use cookies to personalise ads based on your visits to this and other sites. You can opt out of personalised advertising in your ad-network settings." : "",
    "",
    "6. Third-party services",
    "We may use third-party providers for hosting, analytics" + (payments ? ", payments" : "") + (ads ? ", advertising" : "") + " and email delivery. These providers process data only on our instructions and under their own privacy commitments.",
    "",
    "7. Data retention and security",
    "We keep personal information only as long as needed for the purposes above or as required by law, and we apply reasonable technical and organisational measures to protect it. No method of transmission over the internet is 100% secure.",
    "",
    "8. Your rights",
    `You may request access to, correction of, or deletion of your personal information, and object to or restrict certain processing, by contacting us at ${contact}. We will respond within a reasonable time.`,
    "",
    "9. Children's privacy",
    "The service is not directed at children under 13, and we do not knowingly collect personal information from them. If you believe a child has provided us information, contact us and we will delete it.",
    "",
    "10. Changes to this policy",
    "We may update this policy from time to time. The 'Last updated' date at the top will change, and significant changes will be announced on the service.",
    "",
    "11. Contact us",
    `Questions about this policy: ${contact}`,
  ].filter((p) => p !== "");
  const text = parts.join("\n") + "\n";
  const reset = () => { setSite(""); setOwner(""); setEmail(""); setUrl(""); setCookies(true); setAnalytics(true); setAds(false); setAccounts(false); setPayments(false); setNewsletter(false); };
  return (
    <div className="widget">
      <div className="row">
        <TextField id="pp-site" label="Site / app name" value={site} onChange={setSite} placeholder="HamzixTech Studio" />
        <TextField id="pp-owner" label="Owner / company (optional)" value={owner} onChange={setOwner} placeholder="HamzixTech" />
      </div>
      <div className="row">
        <TextField id="pp-email" label="Contact email" value={email} onChange={setEmail} placeholder="hello@example.com" type="email" />
        <TextField id="pp-url" label="Website URL (optional)" value={url} onChange={setUrl} placeholder="https://example.com" />
      </div>
      <div className="row">
        <Check id="pp-cookies" label="Uses cookies" checked={cookies} onChange={setCookies} />
        <Check id="pp-analytics" label="Uses analytics" checked={analytics} onChange={setAnalytics} />
        <Check id="pp-ads" label="Shows ads" checked={ads} onChange={setAds} />
        <Check id="pp-accounts" label="User accounts" checked={accounts} onChange={setAccounts} />
        <Check id="pp-payments" label="Takes payments" checked={payments} onChange={setPayments} />
        <Check id="pp-news" label="Newsletter" checked={newsletter} onChange={setNewsletter} />
      </div>
      <Output label="Privacy policy" text={text} rows={18} />
      <div className="btn-row">
        <CopyButton text={text} label="Copy policy" />
        <button type="button" className="btn small" onClick={() => downloadText(text, "privacy-policy.txt")}>⬇ Download .txt</button>
        <button type="button" className="btn secondary small" onClick={() => downloadText(text, "privacy-policy.md")}>⬇ Download .md</button>
        <button type="button" className="btn secondary small" onClick={reset}>↺ Reset</button>
      </div>
      <p className="hint">A solid starting template, not legal advice. Only claim what you actually do, publish at a stable URL (e.g. /privacy), and get professional review if you handle sensitive data or operate under GDPR/UK rules.</p>
    </div>
  );
}

/* ── Terms & conditions generator ── */
function TermsGenerator() {
  const [site, setSite] = useState("");
  const [url, setUrl] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("Pakistan");
  const [accounts, setAccounts] = useState(false);
  const [payments, setPayments] = useState(false);
  const [refundDays, setRefundDays] = useState("14");
  const [userContent, setUserContent] = useState(false);
  const name = site.trim() || "[Your Site/App Name]";
  const contact = email.trim() || "[your contact email]";
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const parts = [
    `Terms and Conditions for ${name}`,
    `Last updated: ${today}`,
    "",
    `Welcome to ${name}${url.trim() ? ` (${url.trim()})` : ""}. By accessing or using our service you agree to these Terms. If you do not agree, please do not use the service.`,
    "",
    "1. The service",
    `We provide ${name} on an "as is" and "as available" basis. We may update, suspend or discontinue features at any time, and we will try to give reasonable notice of significant changes.`,
    accounts ? "\n2. Accounts\nYou are responsible for keeping your account credentials confidential and for all activity under your account. Provide accurate information and notify us immediately of unauthorised use." : "",
    "",
    "3. Acceptable use",
    "You agree not to misuse the service: no unlawful activity, no attempting to gain unauthorised access, no disrupting the service or other users, no scraping or automated abuse beyond reasonable use, and no infringing others' intellectual property.",
    userContent ? "\n4. User content\nYou retain ownership of content you submit. By submitting it you grant us a non-exclusive licence to host, display and distribute it as needed to operate the service. You are responsible for ensuring you have the rights to what you post." : "",
    payments ? `\n5. Payments and refunds\nPrices are shown before purchase and may change for future orders. Unless otherwise stated, you may request a refund within ${refundDays || "14"} days of purchase by contacting ${contact}; approved refunds are returned to the original payment method. Statutory consumer rights are not affected.` : "",
    "",
    "6. Intellectual property",
    `The service, its design, text and software are owned by ${name} or its licensors and are protected by copyright and other laws. You may not copy or redistribute them without permission, except as allowed by law.`,
    "",
    "7. Limitation of liability",
    "To the maximum extent permitted by law, we are not liable for indirect, incidental or consequential damages arising from your use of the service. Nothing in these Terms limits liability that cannot be limited by law.",
    "",
    "8. Termination",
    "We may suspend or terminate access if you materially breach these Terms. You may stop using the service at any time" + (accounts ? " and request deletion of your account" : "") + ".",
    "",
    "9. Changes to these Terms",
    "We may update these Terms from time to time. Continued use after changes take effect constitutes acceptance. The 'Last updated' date shows the current version.",
    "",
    "10. Governing law",
    `These Terms are governed by the laws of ${country.trim() || "[your country/state]"}. Disputes will be subject to the courts of that jurisdiction, without affecting mandatory consumer protections where you live.`,
    "",
    "11. Contact",
    `Questions about these Terms: ${contact}`,
  ].filter((p) => p !== "");
  const text = parts.join("\n") + "\n";
  const reset = () => { setSite(""); setUrl(""); setEmail(""); setCountry("Pakistan"); setAccounts(false); setPayments(false); setRefundDays("14"); setUserContent(false); };
  return (
    <div className="widget">
      <div className="row">
        <TextField id="tc-site" label="Site / app / store name" value={site} onChange={setSite} placeholder="HamzixTech Studio" />
        <TextField id="tc-url" label="Website URL (optional)" value={url} onChange={setUrl} placeholder="https://example.com" />
      </div>
      <div className="row">
        <TextField id="tc-email" label="Contact email" value={email} onChange={setEmail} placeholder="hello@example.com" type="email" />
        <TextField id="tc-country" label="Governing country / state" value={country} onChange={setCountry} placeholder="Pakistan" />
        {payments && <NumField id="tc-refund" label="Refund window (days)" value={refundDays} onChange={setRefundDays} min="0" max="365" step="1" />}
      </div>
      <div className="row">
        <Check id="tc-accounts" label="User accounts" checked={accounts} onChange={setAccounts} />
        <Check id="tc-payments" label="Paid products / plans" checked={payments} onChange={setPayments} />
        <Check id="tc-content" label="Users post content" checked={userContent} onChange={setUserContent} />
      </div>
      <Output label="Terms and conditions" text={text} rows={18} />
      <div className="btn-row">
        <CopyButton text={text} label="Copy terms" />
        <button type="button" className="btn small" onClick={() => downloadText(text, "terms-and-conditions.txt")}>⬇ Download .txt</button>
        <button type="button" className="btn secondary small" onClick={() => downloadText(text, "terms-and-conditions.md")}>⬇ Download .md</button>
        <button type="button" className="btn secondary small" onClick={reset}>↺ Reset</button>
      </div>
      <p className="hint">A starting template, not legal advice. Make the refund and liability clauses match what you truly honour, link the terms at signup/checkout, and get local legal review once real money flows through the site.</p>
    </div>
  );
}

/* ── Tailwind color reference (built-in palette data) ── */
const TW_SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const TW_PALETTE = {
  slate: ["#f8fafc","#f1f5f9","#e2e8f0","#cbd5e1","#94a3b8","#64748b","#475569","#334155","#1e293b","#0f172a","#020617"],
  gray: ["#f9fafb","#f3f4f6","#e5e7eb","#d1d5db","#9ca3af","#6b7280","#4b5563","#374151","#1f2937","#111827","#030712"],
  zinc: ["#fafafa","#f4f4f5","#e4e4e7","#d4d4d8","#a1a1aa","#71717a","#52525b","#3f3f46","#27272a","#18181b","#09090b"],
  neutral: ["#fafafa","#f5f5f5","#e5e5e5","#d4d4d4","#a3a3a3","#737373","#525252","#404040","#262626","#171717","#0a0a0a"],
  stone: ["#fafaf9","#f5f5f4","#e7e5e4","#d6d3d1","#a8a29e","#78716c","#57534e","#44403c","#292524","#1c1917","#0c0a09"],
  red: ["#fef2f2","#fee2e2","#fecaca","#fca5a5","#f87171","#ef4444","#dc2626","#b91c1c","#991b1b","#7f1d1d","#450a0a"],
  orange: ["#fff7ed","#ffedd5","#fed7aa","#fdba74","#fb923c","#f97316","#ea580c","#c2410c","#9a3412","#7c2d12","#431407"],
  amber: ["#fffbeb","#fef3c7","#fde68a","#fcd34d","#fbbf24","#f59e0b","#d97706","#b45309","#92400e","#78350f","#451a03"],
  yellow: ["#fefce8","#fef9c3","#fef08a","#fde047","#facc15","#eab308","#ca8a04","#a16207","#854d0e","#713f12","#422006"],
  lime: ["#f7fee7","#ecfccb","#d9f99d","#bef264","#a3e635","#84cc16","#65a30d","#4d7c0f","#3f6212","#365314","#1a2e05"],
  green: ["#f0fdf4","#dcfce7","#bbf7d0","#86efac","#4ade80","#22c55e","#16a34a","#15803d","#166534","#14532d","#052e16"],
  emerald: ["#ecfdf5","#d1fae5","#a7f3d0","#6ee7b7","#34d399","#10b981","#059669","#047857","#065f46","#064e3b","#022c22"],
  teal: ["#f0fdfa","#ccfbf1","#99f6e4","#5eead4","#2dd4bf","#14b8a6","#0d9488","#0f766e","#115e59","#134e4a","#042f2e"],
  cyan: ["#ecfeff","#cffafe","#a5f3fc","#67e8f9","#22d3ee","#06b6d4","#0891b2","#0e7490","#155e75","#164e63","#083344"],
  sky: ["#f0f9ff","#e0f2fe","#bae6fd","#7dd3fc","#38bdf8","#0ea5e9","#0284c7","#0369a1","#075985","#0c4a6e","#082f49"],
  blue: ["#eff6ff","#dbeafe","#bfdbfe","#93c5fd","#60a5fa","#3b82f6","#2563eb","#1d4ed8","#1e40af","#1e3a8a","#172554"],
  indigo: ["#eef2ff","#e0e7ff","#c7d2fe","#a5b4fc","#818cf8","#6366f1","#4f46e5","#4338ca","#3730a3","#312e81","#1e1b4b"],
  violet: ["#f5f3ff","#ede9fe","#ddd6fe","#c4b5fd","#a78bfa","#8b5cf6","#7c3aed","#6d28d9","#5b21b6","#4c1d95","#2e1065"],
  purple: ["#faf5ff","#f3e8ff","#e9d5ff","#d8b4fe","#c084fc","#a855f7","#9333ea","#7e22ce","#6b21a8","#581c87","#3b0764"],
  fuchsia: ["#fdf4ff","#fae8ff","#f5d0fe","#f0abfc","#e879f9","#d946ef","#c026d3","#a21caf","#86198f","#701a75","#4a044e"],
  pink: ["#fdf2f8","#fce7f3","#fbcfe8","#f9a8d4","#f472b6","#ec4899","#db2777","#be185d","#9d174d","#831843","#500724"],
  rose: ["#fff1f2","#ffe4e6","#fecdd3","#fda4af","#fb7185","#f43f5e","#e11d48","#be123c","#9f1239","#881337","#4c0519"],
};
function TailwindColorReference() {
  const [query, setQuery] = useState("");
  const [prefix, setPrefix] = useState("bg");
  const [copied, setCopied] = useState("");
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard unavailable */ }
    setCopied(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(""), 1500);
  };
  const hues = Object.keys(TW_PALETTE).filter((h) => h.includes(query.trim().toLowerCase()));
  return (
    <div className="widget">
      <div className="row">
        <TextField id="tw-search" label="Search hue" value={query} onChange={setQuery} placeholder="emerald" />
        <SelectField id="tw-prefix" label="Class prefix to copy" value={prefix} onChange={setPrefix}
          choices={[["bg", "bg- (background)"], ["text", "text- (text)"], ["border", "border-"], ["hex", "Hex value"]]} />
      </div>
      <p className="hint" aria-live="polite">{copied ? `✓ Copied ${copied}` : "Click any swatch to copy. Shades run 50 (lightest) to 950 (darkest)."}</p>
      {hues.length === 0 && <div className="error-box">No hue matches “{query}”. Try slate, blue, emerald, rose…</div>}
      {hues.map((hue) => (
        <div key={hue}>
          <div className="field-label" style={{ textTransform: "capitalize" }}>{hue}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(64px,1fr))", gap: 6, marginBottom: 12 }}>
            {TW_PALETTE[hue].map((hex, i) => {
              const shade = TW_SHADES[i];
              const cls = `${prefix}-${hue}-${shade}`;
              const value = prefix === "hex" ? hex : cls;
              return (
                <button key={shade} type="button" onClick={() => copy(value)}
                  aria-label={`Copy ${value}`}
                  style={{ background: hex, color: shade >= 500 ? "#fff" : "#111827", border: "1px solid rgba(127,127,127,0.35)", borderRadius: 8, padding: "10px 4px", cursor: "pointer", fontSize: 12, lineHeight: 1.5 }}>
                  <strong>{shade}</strong><br />{hex}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => setQuery("")}>↺ Show all hues</button>
      </div>
      <p className="hint">Default Tailwind CSS palette (v3/v4), built into this page — works offline. Rule of thumb: 50–100 for tinted backgrounds, 500–600 for actions, 900–950 for text; check contrast on mid shades.</p>
    </div>
  );
}

/* ═══════════════════ education / health ═══════════════════ */

/* ── Pomodoro timer ── */
function PomodoroTimer() {
  const [focusMin, setFocusMin] = useState("25");
  const [shortMin, setShortMin] = useState("5");
  const [longMin, setLongMin] = useState("15");
  const [perCycle, setPerCycle] = useState("4");
  const [phase, setPhase] = useState("focus"); // focus | short | long
  const [session, setSession] = useState(1);
  const [completed, setCompleted] = useState(0);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const endRef = useRef(null);
  const stateRef = useRef({});
  stateRef.current = { phase, session, focusMin, shortMin, longMin, perCycle };

  const durationFor = useCallback((ph, s = stateRef.current) => {
    const v = ph === "focus" ? num(s.focusMin) : ph === "short" ? num(s.shortMin) : num(s.longMin);
    return Math.max(1, Math.round((Number.isFinite(v) ? v : 25) * 60));
  }, []);

  const advance = useCallback(() => {
    const s = stateRef.current;
    bell(2, 880);
    if (s.phase === "focus") {
      setCompleted((c) => c + 1);
      const cycle = Math.max(1, parseInt(s.perCycle, 10) || 4);
      const next = s.session >= cycle ? "long" : "short";
      setPhase(next);
      setRemaining(durationFor(next, s));
      endRef.current = Date.now() + durationFor(next, s) * 1000;
    } else {
      const cycle = Math.max(1, parseInt(s.perCycle, 10) || 4);
      const nextSession = s.phase === "long" ? 1 : s.session + 1;
      setSession(nextSession > cycle ? 1 : nextSession);
      setPhase("focus");
      setRemaining(durationFor("focus", s));
      endRef.current = Date.now() + durationFor("focus", s) * 1000;
    }
  }, [durationFor]);

  useEffect(() => {
    if (!running) return;
    if (!endRef.current) endRef.current = Date.now() + remaining * 1000;
    const id = setInterval(() => {
      const left = Math.round((endRef.current - Date.now()) / 1000);
      if (left <= 0) advance();
      else setRemaining(left);
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, advance]);

  const toggle = () => {
    if (running) {
      setRemaining(Math.max(0, Math.round((endRef.current - Date.now()) / 1000)));
      endRef.current = null;
      setRunning(false);
    } else {
      endRef.current = Date.now() + remaining * 1000;
      setRunning(true);
    }
  };
  const reset = () => {
    setRunning(false); endRef.current = null;
    setPhase("focus"); setSession(1); setCompleted(0);
    setRemaining(durationFor("focus", { focusMin, shortMin, longMin }));
  };
  const skip = () => { if (running) advance(); else { endRef.current = null; advance(); setRunning(false); endRef.current = null; } };
  const total = durationFor(phase, { focusMin, shortMin, longMin });
  const pct = Math.min(100, Math.max(0, ((total - remaining) / total) * 100));
  const label = phase === "focus" ? "🍅 Focus" : phase === "short" ? "☕ Short break" : "🌴 Long break";
  return (
    <div className="widget">
      <div style={{ textAlign: "center" }} aria-live="polite">
        <div style={{ fontSize: "1.1rem", fontWeight: 600 }}>{label} · Session {session} of {perCycle || 4}</div>
        <div style={{ fontSize: "3.4rem", fontWeight: 700, fontVariantNumeric: "tabular-nums", lineHeight: 1.15 }}>{clock(remaining)}</div>
        <div style={{ height: 10, borderRadius: 6, background: "rgba(127,127,127,0.25)", overflow: "hidden", maxWidth: 480, margin: "8px auto" }}>
          <div style={{ height: "100%", width: `${pct}%`, background: phase === "focus" ? "#e11d48" : "#059669", transition: "width 0.3s linear" }} />
        </div>
        <div className="hint">Completed focus sessions: {completed}</div>
      </div>
      <div className="btn-row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn" onClick={toggle}>{running ? "⏸ Pause" : "▶ Start"}</button>
        <button type="button" className="btn secondary small" onClick={skip}>⏭ Skip phase</button>
        <button type="button" className="btn secondary small" onClick={reset}>↺ Reset</button>
      </div>
      <div className="row">
        <NumField id="po-focus" label="Focus (minutes)" value={focusMin} onChange={(v) => { setFocusMin(v); if (!running && phase === "focus") setRemaining(Math.max(60, (num(v) || 25) * 60)); }} min="1" max="180" step="1" />
        <NumField id="po-short" label="Short break (minutes)" value={shortMin} onChange={setShortMin} min="1" max="60" step="1" />
        <NumField id="po-long" label="Long break (minutes)" value={longMin} onChange={setLongMin} min="1" max="90" step="1" />
        <NumField id="po-cycle" label="Sessions before long break" value={perCycle} onChange={setPerCycle} min="1" max="12" step="1" />
      </div>
      <p className="hint">Phases advance automatically with a soft bell. Timing uses timestamps, so switching tabs does not make it drift. Write down the one task for this session before pressing Start.</p>
    </div>
  );
}

/* ── Multiplication table generator + quiz ── */
function MultiplicationTableGenerator() {
  const [n, setN] = useState("7");
  const [upTo, setUpTo] = useState("12");
  const [mode, setMode] = useState("single");
  const [quiz, setQuiz] = useState(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const base = Math.round(num(n));
  const limit = Math.min(100, Math.max(1, Math.round(num(upTo)) || 12));
  const valid = Number.isFinite(base) && base !== 0;
  const lines = valid ? Array.from({ length: limit }, (_, i) => `${base} × ${i + 1} = ${base * (i + 1)}`) : [];
  const newQuestion = (score = 0, asked = 0) => {
    const a = valid ? base : 7;
    const b = 2 + Math.floor(Math.random() * 11);
    setQuiz({ a, b, score, asked, started: quiz ? quiz.started : Date.now() });
    setAnswer(""); setFeedback("");
  };
  const checkAnswer = () => {
    if (!quiz) return;
    const val = parseInt(answer, 10);
    if (!Number.isFinite(val)) { setFeedback("Type your answer first."); return; }
    const correct = val === quiz.a * quiz.b;
    setFeedback(correct ? "✓ Correct!" : `✕ Not quite — ${quiz.a} × ${quiz.b} = ${quiz.a * quiz.b}`);
    setTimeout(() => newQuestion(quiz.score + (correct ? 1 : 0), quiz.asked + 1), 900);
  };
  return (
    <div className="widget">
      <div className="row">
        <NumField id="mt-n" label="Table of" value={n} onChange={setN} step="1" />
        <NumField id="mt-upto" label="Up to" value={upTo} onChange={setUpTo} min="1" max="100" step="1" />
        <SelectField id="mt-mode" label="Layout" value={mode} onChange={setMode}
          choices={[["single", "Single table"], ["grid", "Full grid 1–12"]]} />
      </div>
      {!valid && <div className="error-box">Enter a non-zero whole number for the table.</div>}
      {valid && mode === "single" && (
        <div className="table-wrap">
          <table className="data-table">
            <tbody>
              {lines.map((l, i) => (
                <tr key={i}><td>{base} × {i + 1}</td><td><strong>{base * (i + 1)}</strong></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {mode === "grid" && (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>×</th>{Array.from({ length: 12 }, (_, i) => <th key={i}>{i + 1}</th>)}</tr></thead>
            <tbody>
              {Array.from({ length: 12 }, (_, r) => (
                <tr key={r}><th>{r + 1}</th>{Array.from({ length: 12 }, (_, c) => <td key={c}>{(r + 1) * (c + 1)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="btn-row">
        <CopyButton text={lines.join("\n")} label="Copy table" />
        <button type="button" className="btn secondary small" disabled={!valid}
          onClick={() => downloadText(`Multiplication table of ${base}\n\n${lines.join("\n")}\n`, `table-of-${base}.txt`)}>⬇ Download</button>
        <button type="button" className="btn secondary small" onClick={() => window.print()}>🖨 Print</button>
        <button type="button" className="btn secondary small" onClick={() => { setN("7"); setUpTo("12"); setMode("single"); setQuiz(null); }}>↺ Reset</button>
      </div>
      <div className="note-box">
        <strong>🎯 Practice quiz{valid ? ` — table of ${base}` : ""}</strong>
        {!quiz && <div className="btn-row"><button type="button" className="btn small" onClick={() => newQuestion()}>Start quiz</button></div>}
        {quiz && (
          <div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700 }}>{quiz.a} × {quiz.b} = ?</div>
            <div className="row">
              <div className="grow">
                <label className="field-label" htmlFor="mt-answer">Your answer</label>
                <input id="mt-answer" type="number" inputMode="numeric" value={answer} autoFocus
                  onChange={(e) => setAnswer(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") checkAnswer(); }} />
              </div>
            </div>
            <div className="btn-row">
              <button type="button" className="btn small" onClick={checkAnswer}>Check</button>
              <button type="button" className="btn secondary small" onClick={() => setQuiz(null)}>End quiz</button>
            </div>
            <div aria-live="polite">{feedback}</div>
            <div className="hint">Score: {quiz.score} / {quiz.asked} answered</div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Trigonometry calculator ── */
function TrigonometryCalculator() {
  const [angle, setAngle] = useState("35");
  const [unit, setUnit] = useState("deg");
  const [ratio, setRatio] = useState("0.5");
  const a = num(angle);
  const rad = Number.isFinite(a) ? (unit === "deg" ? (a * Math.PI) / 180 : a) : NaN;
  const clean = (v) => (Number.isFinite(v) && Math.abs(v) > 1e12 ? "undefined" : fmt(v, 6));
  const rows = Number.isFinite(rad) ? [
    { value: clean(Math.sin(rad)), label: "sin" },
    { value: clean(Math.cos(rad)), label: "cos" },
    { value: clean(Math.tan(rad)), label: "tan" },
    { value: clean(1 / Math.sin(rad)), label: "csc (1/sin)" },
    { value: clean(1 / Math.cos(rad)), label: "sec (1/cos)" },
    { value: clean(1 / Math.tan(rad)), label: "cot (1/tan)" },
    { value: fmt((rad * 180) / Math.PI, 4) + "°", label: "Angle in degrees" },
    { value: fmt(rad, 6) + " rad", label: "Angle in radians" },
  ] : [];
  const r = num(ratio);
  const inv = (fn, domain) => {
    if (!Number.isFinite(r) || (domain && Math.abs(r) > 1)) return "out of domain";
    const v = fn(r);
    return unit === "deg" ? `${fmt((v * 180) / Math.PI, 4)}°` : `${fmt(v, 6)} rad`;
  };
  const common = [[0, "0", "1", "0"], [30, "1/2", "√3/2", "1/√3"], [45, "√2/2", "√2/2", "1"], [60, "√3/2", "1/2", "√3"], [90, "1", "0", "undefined"]];
  const summary = rows.map((x) => `${x.label} = ${x.value}`).join("\n");
  return (
    <div className="widget">
      <div className="row">
        <NumField id="tr-angle" label={`Angle (${unit === "deg" ? "degrees" : "radians"})`} value={angle} onChange={setAngle} />
        <SelectField id="tr-unit" label="Unit" value={unit} onChange={setUnit}
          choices={[["deg", "Degrees (°)"], ["rad", "Radians (rad)"]]} />
      </div>
      {!Number.isFinite(a) && <div className="error-box">Enter a numeric angle, e.g. 35.</div>}
      {rows.length > 0 && <ResultGrid rows={rows} />}
      <div className="row">
        <NumField id="tr-ratio" label="Inverse: ratio value" value={ratio} onChange={setRatio} />
      </div>
      <ResultGrid rows={[
        { value: inv(Math.asin, true), label: "arcsin(ratio)" },
        { value: inv(Math.acos, true), label: "arccos(ratio)" },
        { value: inv(Math.atan, false), label: "arctan(ratio)" },
      ]} />
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Angle</th><th>sin</th><th>cos</th><th>tan</th></tr></thead>
          <tbody>{common.map(([deg, s, c, t]) => <tr key={deg}><td>{deg}°</td><td>{s}</td><td>{c}</td><td>{t}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="btn-row">
        <CopyButton text={summary} label="Copy values" />
        <button type="button" className="btn secondary small" onClick={() => { setAngle("35"); setUnit("deg"); setRatio("0.5"); }}>↺ Reset</button>
      </div>
      <p className="hint">tan(90°) is undefined (division by cos = 0) and shown as such. In code, Math.sin expects radians: degrees × π/180.</p>
    </div>
  );
}

/* ── Flashcard maker (localStorage) ── */
const FLASH_KEY = "hamzixtech-flashcards-v1";
const SAMPLE_DECK = [
  ["Capital of Pakistan?", "Islamabad"], ["2 + 2 × 3 = ?", "8 (multiplication first)"],
  ["Water ka chemical formula?", "H₂O"], ["Largest planet?", "Jupiter"],
  ["sin(90°) = ?", "1"], ["'Book' ko Urdu mein kya kehte hain?", "Kitaab (کتاب)"],
];
function FlashcardMaker() {
  const [cards, setCards] = useState([]);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [order, setOrder] = useState([]);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState({});
  const [loaded, setLoaded] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(FLASH_KEY) || "[]");
      if (Array.isArray(saved)) { setCards(saved); setOrder(saved.map((_, i) => i)); }
    } catch { /* corrupted storage */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) { try { localStorage.setItem(FLASH_KEY, JSON.stringify(cards)); } catch { /* storage full */ } }
  }, [cards, loaded]);

  const addCard = () => {
    if (!front.trim() || !back.trim()) return;
    setCards((c) => { const next = [...c, { f: front.trim(), b: back.trim() }]; setOrder(next.map((_, i) => i)); return next; });
    setFront(""); setBack("");
  };
  const loadSample = () => {
    const deck = SAMPLE_DECK.map(([f, b]) => ({ f, b }));
    setCards(deck); setOrder(deck.map((_, i) => i)); setPos(0); setFlipped(false); setKnown({});
  };
  const shuffleDeck = () => { setOrder(shuffle(cards.map((_, i) => i))); setPos(0); setFlipped(false); };
  const move = (dir) => { setPos((p) => (p + dir + cards.length) % cards.length); setFlipped(false); };
  const currentIdx = order[pos];
  const current = cards[currentIdx];
  const knownCount = Object.values(known).filter(Boolean).length;

  const importDeck = (file) => {
    if (!file) return;
    file.text().then((text) => {
      try {
        const data = JSON.parse(text);
        const deck = (Array.isArray(data) ? data : []).filter((c) => c && c.f && c.b).map((c) => ({ f: String(c.f), b: String(c.b) }));
        if (!deck.length) { alert("No valid cards found in that file."); return; }
        setCards(deck); setOrder(deck.map((_, i) => i)); setPos(0); setFlipped(false); setKnown({});
      } catch { alert("That file is not a valid flashcard JSON export."); }
    });
  };

  return (
    <div className="widget">
      <div className="row">
        <TextField id="fc-front" label="Front (question)" value={front} onChange={setFront} placeholder="Capital of Pakistan?" />
        <TextField id="fc-back" label="Back (answer)" value={back} onChange={setBack} placeholder="Islamabad" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={addCard} disabled={!front.trim() || !back.trim()}>＋ Add card</button>
        <button type="button" className="btn secondary small" onClick={loadSample}>Load sample deck</button>
        <button type="button" className="btn secondary small" disabled={!cards.length} onClick={shuffleDeck}>🔀 Shuffle</button>
        <button type="button" className="btn secondary small" disabled={!cards.length}
          onClick={() => downloadText(JSON.stringify(cards, null, 2), "flashcards.json", "application/json")}>⬇ Export JSON</button>
        <button type="button" className="btn secondary small" onClick={() => fileRef.current && fileRef.current.click()}>⬆ Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden aria-label="Import flashcards JSON"
          onChange={(e) => { importDeck(e.target.files[0]); e.target.value = ""; }} />
      </div>
      {cards.length === 0 && <div className="note-box">No cards yet. Add your first card above, or load the sample deck to see how it works. Decks save automatically in this browser.</div>}
      {current && (
        <div>
          <button type="button" aria-label={flipped ? "Card back — click to flip to front" : "Card front — click to flip to back"}
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}
            style={{ width: "100%", minHeight: 170, borderRadius: 14, border: "2px solid rgba(127,127,127,0.4)", background: flipped ? "rgba(5,150,105,0.12)" : "rgba(37,99,235,0.10)", color: "inherit", cursor: "pointer", padding: 24, fontSize: "1.35rem", fontWeight: 600 }}>
            <div style={{ fontSize: "0.8rem", fontWeight: 400, opacity: 0.75, marginBottom: 10 }}>{flipped ? "ANSWER — click to flip back" : "QUESTION — click / space to flip"}</div>
            {flipped ? current.b : current.f}
          </button>
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <button type="button" className="btn secondary small" onClick={() => move(-1)}>← Prev</button>
            <span aria-live="polite">Card {pos + 1} / {cards.length} · Known {knownCount}</span>
            <button type="button" className="btn secondary small" onClick={() => move(1)}>Next →</button>
          </div>
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <button type="button" className="btn small" onClick={() => { setKnown((k) => ({ ...k, [currentIdx]: true })); move(1); }}>✓ I know this</button>
            <button type="button" className="btn secondary small" onClick={() => { setKnown((k) => ({ ...k, [currentIdx]: false })); move(1); }}>↻ Still learning</button>
            <button type="button" className="btn secondary small" onClick={() => {
              const next = cards.filter((_, i) => i !== currentIdx);
              setCards(next); setOrder(next.map((_, i) => i)); setPos(0); setFlipped(false); setKnown({});
            }}>🗑 Delete card</button>
          </div>
        </div>
      )}
      {cards.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>#</th><th>Front</th><th>Back</th><th>Status</th></tr></thead>
            <tbody>
              {cards.map((c, i) => (
                <tr key={i}><td>{i + 1}</td><td>{c.f}</td><td>{c.b}</td><td>{known[i] ? "✓ Known" : "Learning"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="btn-row">
        <button type="button" className="btn secondary small" disabled={!cards.length}
          onClick={() => { if (confirm("Delete the whole deck? Export first if you want a backup.")) { setCards([]); setOrder([]); setPos(0); setKnown({}); } }}>↺ Clear deck</button>
      </div>
      <p className="hint">Saved privately in this browser's local storage — clearing site data deletes the deck, so export a JSON backup for decks you care about. Say the answer aloud before flipping; recognition is not recall.</p>
    </div>
  );
}

/* ── Breathing exercise ── */
const BREATH_PATTERNS = {
  box: { label: "Box breathing 4-4-4-4", phases: [["Inhale", 4], ["Hold", 4], ["Exhale", 4], ["Hold", 4]] },
  relax: { label: "4-7-8 (wind down)", phases: [["Inhale", 4], ["Hold", 7], ["Exhale", 8]] },
  coherent: { label: "Coherent 5-5", phases: [["Inhale", 5], ["Exhale", 5]] },
  calm: { label: "Calm 4-6", phases: [["Inhale", 4], ["Exhale", 6]] },
};
function BreathingExercise() {
  const [pattern, setPattern] = useState("box");
  const [rounds, setRounds] = useState("8");
  const [tones, setTones] = useState(true);
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [round, setRound] = useState(1);
  const [left, setLeft] = useState(4);
  const [done, setDone] = useState(false);
  const stateRef = useRef({});
  stateRef.current = { pattern, rounds, tones, phaseIdx, round };

  const stop = useCallback(() => { setRunning(false); }, []);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLeft((prev) => {
        if (prev > 1) return prev - 1;
        const s = stateRef.current;
        const phases = BREATH_PATTERNS[s.pattern].phases;
        const nextIdx = s.phaseIdx + 1;
        if (s.tones) bell(1, 660);
        if (nextIdx >= phases.length) {
          const totalRounds = Math.max(1, parseInt(s.rounds, 10) || 8);
          if (s.round >= totalRounds) {
            setRunning(false); setDone(true); bell(2, 880);
            return 0;
          }
          setRound(s.round + 1); setPhaseIdx(0);
          return phases[0][1];
        }
        setPhaseIdx(nextIdx);
        return phases[nextIdx][1];
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const start = () => {
    setDone(false); setRound(1); setPhaseIdx(0);
    setLeft(BREATH_PATTERNS[pattern].phases[0][1]);
    setRunning(true);
    if (tones) bell(1, 660);
  };
  const phases = BREATH_PATTERNS[pattern].phases;
  const [phaseName, phaseSecs] = phases[phaseIdx] || phases[0];
  const progress = phaseSecs ? 1 - left / phaseSecs : 0;
  const scale = phaseName === "Inhale" ? 0.75 + progress * 0.45
    : phaseName === "Exhale" ? 1.2 - progress * 0.45
    : phaseIdx === 1 || (phases.length === 4 && phaseIdx === 3 && false) ? 1.2 : (phaseIdx === 3 ? 0.75 : 1.2);
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="br-pattern" label="Pattern" value={pattern}
          onChange={(v) => { setPattern(v); stop(); setPhaseIdx(0); setRound(1); setLeft(BREATH_PATTERNS[v].phases[0][1]); setDone(false); }}
          choices={Object.entries(BREATH_PATTERNS).map(([v, p]) => [v, p.label])} />
        <NumField id="br-rounds" label="Rounds" value={rounds} onChange={setRounds} min="1" max="60" step="1" />
        <Check id="br-tones" label="Phase tones" checked={tones} onChange={setTones} />
      </div>
      <div style={{ textAlign: "center", padding: "12px 0" }} aria-live="polite">
        <div style={{
          width: 170, height: 170, margin: "10px auto", borderRadius: "50%",
          background: "radial-gradient(circle at 35% 35%, rgba(56,189,248,0.85), rgba(37,99,235,0.55))",
          transform: `scale(${running || done ? scale : 0.85})`,
          transition: "transform 1s linear",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#fff", fontWeight: 700, fontSize: "1.15rem",
        }}>
          {done ? "✓ Done" : running ? `${phaseName} · ${left}` : "Ready"}
        </div>
        <div className="hint">
          {done ? `Completed ${rounds} rounds. Notice how you feel before reaching for your phone.`
            : `Round ${round} of ${rounds || 8} · ${phases.map(([n, s]) => `${n} ${s}s`).join(" → ")}`}
        </div>
      </div>
      <div className="btn-row" style={{ justifyContent: "center" }}>
        {!running
          ? <button type="button" className="btn" onClick={start}>▶ Start breathing</button>
          : <button type="button" className="btn" onClick={stop}>⏸ Pause</button>}
        <button type="button" className="btn secondary small" onClick={() => { stop(); setDone(false); setRound(1); setPhaseIdx(0); setLeft(phases[0][1]); }}>↺ Reset</button>
      </div>
      <p className="hint">Breathe gently through the nose; slow beats deep. If you feel dizzy, return to normal breathing and sit down. Never practise while driving.</p>
    </div>
  );
}

/* ── Meditation timer ── */
function MeditationTimer() {
  const [minutes, setMinutes] = useState("10");
  const [intervalMin, setIntervalMin] = useState("5");
  const [remaining, setRemaining] = useState(600);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const endRef = useRef(null);
  const lastChimeRef = useRef(null);

  const total = Math.max(1, Math.round((num(minutes) || 10) * 60));
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const left = Math.round((endRef.current - Date.now()) / 1000);
      if (left <= 0) {
        setRemaining(0); setRunning(false); setFinished(true); endRef.current = null;
        bell(3, 720);
        return;
      }
      setRemaining(left);
      const every = Math.round((num(intervalMin) || 0) * 60);
      if (every > 0) {
        const elapsed = total - left;
        const mark = Math.floor(elapsed / every);
        if (mark > 0 && lastChimeRef.current !== mark && left > 5) {
          lastChimeRef.current = mark;
          bell(1, 720);
        }
      }
    }, 250);
    return () => clearInterval(id);
  }, [running, intervalMin, total]);

  const start = () => {
    setFinished(false);
    const startFrom = remaining > 0 && remaining < total ? remaining : total;
    setRemaining(startFrom);
    endRef.current = Date.now() + startFrom * 1000;
    lastChimeRef.current = Math.floor((total - startFrom) / Math.max(1, (num(intervalMin) || 5) * 60));
    bell(1, 720);
    setRunning(true);
  };
  const pause = () => {
    setRemaining(Math.max(0, Math.round((endRef.current - Date.now()) / 1000)));
    endRef.current = null; setRunning(false);
  };
  const reset = () => { setRunning(false); endRef.current = null; setFinished(false); setRemaining(total); };
  const pct = Math.min(100, Math.max(0, ((total - remaining) / total) * 100));
  return (
    <div className="widget">
      <div className="btn-row" style={{ justifyContent: "center" }}>
        {[5, 10, 15, 20, 30, 45, 60].map((m) => (
          <button key={m} type="button" className="btn secondary small"
            onClick={() => { setMinutes(String(m)); setRunning(false); endRef.current = null; setFinished(false); setRemaining(m * 60); }}>
            {m} min
          </button>
        ))}
      </div>
      <div style={{ textAlign: "center" }} aria-live="polite">
        <div style={{ fontSize: "3.2rem", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
          {finished ? "🙏" : clock(remaining, true)}
        </div>
        <div style={{ height: 8, borderRadius: 5, background: "rgba(127,127,127,0.25)", overflow: "hidden", maxWidth: 480, margin: "8px auto" }}>
          <div style={{ height: "100%", width: `${finished ? 100 : pct}%`, background: "#7c3aed", transition: "width 0.3s linear" }} />
        </div>
        <div className="hint">{finished ? "Session complete. Open your eyes slowly." : running ? "Sit comfortably. Follow the breath; the chime will bring you back." : "Choose a duration and press Start."}</div>
      </div>
      <div className="btn-row" style={{ justifyContent: "center" }}>
        {!running
          ? <button type="button" className="btn" onClick={start}>▶ Start</button>
          : <button type="button" className="btn" onClick={pause}>⏸ Pause</button>}
        <button type="button" className="btn secondary small" onClick={reset}>↺ Reset</button>
      </div>
      <div className="row">
        <NumField id="md-minutes" label="Custom duration (minutes)" value={minutes}
          onChange={(v) => { setMinutes(v); if (!running) setRemaining(Math.max(60, (num(v) || 10) * 60)); }} min="1" max="600" step="1" />
        <NumField id="md-interval" label="Interval chime every (minutes, 0 = off)" value={intervalMin} onChange={setIntervalMin} min="0" max="120" step="1" />
      </div>
      <p className="hint">Soft WebAudio bells open and close the session. Keep the tab visible — locked phones may delay the closing bell, though elapsed time stays accurate.</p>
    </div>
  );
}

/* ── Heart rate zones ── */
function HeartRateZoneCalculator() {
  const [age, setAge] = useState("30");
  const [resting, setResting] = useState("62");
  const [method, setMethod] = useState("karvonen");
  const a = num(age), r = num(resting);
  const valid = Number.isFinite(a) && a >= 5 && a <= 110 && (method === "percent" || (Number.isFinite(r) && r >= 30 && r <= 120));
  const maxHr = valid ? 220 - a : NaN;
  const zoneDefs = [
    ["Zone 1 · Recovery", 0.5, 0.6, "Very easy — warm-up, cool-down, active recovery"],
    ["Zone 2 · Aerobic base", 0.6, 0.7, "Conversational pace — builds endurance & fat metabolism"],
    ["Zone 3 · Tempo", 0.7, 0.8, "Comfortably hard — improves aerobic capacity"],
    ["Zone 4 · Threshold", 0.8, 0.9, "Hard — lactate threshold, race pace work"],
    ["Zone 5 · Maximum", 0.9, 1.0, "All-out intervals — short bursts only"],
  ];
  const bpm = (pct) => method === "karvonen" ? Math.round(r + (maxHr - r) * pct) : Math.round(maxHr * pct);
  const summary = valid
    ? [`Age ${a}, resting HR ${method === "karvonen" ? r : "n/a"}, estimated max HR ${maxHr} bpm (${method})`,
       ...zoneDefs.map(([name, lo, hi]) => `${name}: ${bpm(lo)}–${bpm(hi)} bpm`)].join("\n")
    : "";
  return (
    <div className="widget">
      <div className="row">
        <NumField id="hr-age" label="Age (years)" value={age} onChange={setAge} min="5" max="110" step="1" />
        <NumField id="hr-resting" label="Resting heart rate (bpm)" value={resting} onChange={setResting} min="30" max="120" step="1" />
        <SelectField id="hr-method" label="Method" value={method} onChange={setMethod}
          choices={[["karvonen", "Karvonen (heart-rate reserve)"], ["percent", "% of max HR"]]} />
      </div>
      {!valid && <div className="error-box">Enter a valid age (5–110){method === "karvonen" ? " and resting heart rate (30–120 bpm, measured on waking)" : ""}.</div>}
      {valid && (
        <div aria-live="polite">
          <ResultGrid rows={[
            { value: `${maxHr} bpm`, label: "Estimated max HR (220 − age)" },
            ...(method === "karvonen" ? [{ value: `${maxHr - r} bpm`, label: "Heart-rate reserve" }] : []),
            { value: `${bpm(0.6)}–${bpm(0.7)} bpm`, label: "Zone 2 (base) target" },
          ]} />
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Zone</th><th>Intensity</th><th>Heart rate</th><th>Purpose</th></tr></thead>
              <tbody>
                {zoneDefs.map(([name, lo, hi, purpose]) => (
                  <tr key={name}><td><strong>{name}</strong></td><td>{Math.round(lo * 100)}–{Math.round(hi * 100)}%</td>
                    <td>{bpm(lo)}–{bpm(hi)} bpm</td><td>{purpose}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <div className="btn-row">
        <CopyButton text={summary} label="Copy zones" />
        <button type="button" className="btn secondary small" onClick={() => { setAge("30"); setResting("62"); setMethod("karvonen"); }}>↺ Reset</button>
      </div>
      <p className="hint">220 − age is a population estimate (±10–12 bpm individual variation). Cross-check with perceived effort — Zone 2 should feel conversational. This is training guidance, not medical advice; see a doctor before maximal training if you have heart concerns.</p>
    </div>
  );
}

/* ── Blood sugar converter ── */
function BloodSugarConverter() {
  const [value, setValue] = useState("126");
  const [unit, setUnit] = useState("mgdl");
  const [a1c, setA1c] = useState("6.5");
  const v = num(value);
  const mgdl = Number.isFinite(v) ? (unit === "mgdl" ? v : v * 18.018) : NaN;
  const mmol = Number.isFinite(v) ? (unit === "mgdl" ? v / 18.018 : v) : NaN;
  const context = !Number.isFinite(mgdl) ? ""
    : mgdl < 70 ? "Below 70 mg/dL (3.9 mmol/L) — in the low (hypoglycaemia) range. If you feel shaky/sweaty, follow your doctor's hypo plan."
    : mgdl < 100 ? "Within the usual fasting range (70–99 mg/dL / 3.9–5.5 mmol/L)."
    : mgdl < 126 ? "In the impaired-fasting / pre-diabetes range (100–125 mg/dL) if this was a fasting reading."
    : mgdl < 200 ? "At/above the fasting diabetes threshold (126 mg/dL / 7.0 mmol/L) if fasting; post-meal readings run higher — context matters."
    : "High reading (≥200 mg/dL / 11.1 mmol/L). With symptoms, seek medical advice promptly.";
  const a1cVal = num(a1c);
  const eagMgdl = Number.isFinite(a1cVal) ? 28.7 * a1cVal - 46.7 : NaN;
  const summary = Number.isFinite(mgdl)
    ? `Blood glucose: ${fmt(mgdl, 0)} mg/dL = ${fmt(mmol, 1)} mmol/L\nHbA1c ${a1c}% ≈ average glucose ${fmt(eagMgdl, 0)} mg/dL (${fmt(eagMgdl / 18.018, 1)} mmol/L)`
    : "";
  return (
    <div className="widget">
      <div className="row">
        <NumField id="bs-value" label="Glucose value" value={value} onChange={setValue} min="0" />
        <SelectField id="bs-unit" label="Unit" value={unit} onChange={setUnit}
          choices={[["mgdl", "mg/dL (Pakistan / US)"], ["mmol", "mmol/L (UK / EU)"]]} />
      </div>
      {!Number.isFinite(v) && <div className="error-box">Enter a numeric glucose value.</div>}
      {Number.isFinite(v) && (
        <div aria-live="polite">
          <ResultGrid rows={[
            { value: `${fmt(mgdl, 0)} mg/dL`, label: "Milligrams per decilitre" },
            { value: `${fmt(mmol, 1)} mmol/L`, label: "Millimoles per litre" },
          ]} />
          <div className="note-box">{context}</div>
        </div>
      )}
      <div className="row">
        <NumField id="bs-a1c" label="HbA1c (%)" value={a1c} onChange={setA1c} min="3" max="20" step="0.1" />
      </div>
      {Number.isFinite(eagMgdl) && (
        <ResultGrid rows={[
          { value: `${fmt(eagMgdl, 0)} mg/dL`, label: "Estimated average glucose" },
          { value: `${fmt(eagMgdl / 18.018, 1)} mmol/L`, label: "Estimated average (mmol/L)" },
          { value: a1cVal < 5.7 ? "Normal range" : a1cVal < 6.5 ? "Pre-diabetes range" : "Diabetes range", label: "HbA1c category (general)" },
        ]} />
      )}
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Reference (general)</th><th>mg/dL</th><th>mmol/L</th></tr></thead>
          <tbody>
            <tr><td>Low (hypoglycaemia)</td><td>&lt; 70</td><td>&lt; 3.9</td></tr>
            <tr><td>Fasting normal</td><td>70–99</td><td>3.9–5.5</td></tr>
            <tr><td>Fasting pre-diabetes</td><td>100–125</td><td>5.6–6.9</td></tr>
            <tr><td>Fasting diabetes threshold</td><td>≥ 126</td><td>≥ 7.0</td></tr>
            <tr><td>2h after meal target (diabetes)</td><td>&lt; 180</td><td>&lt; 10.0</td></tr>
          </tbody>
        </table>
      </div>
      <div className="btn-row">
        <CopyButton text={summary} label="Copy result" />
        <button type="button" className="btn secondary small" onClick={() => { setValue("126"); setUnit("mgdl"); setA1c("6.5"); }}>↺ Reset</button>
      </div>
      <p className="hint">Conversion: mmol/L = mg/dL ÷ 18.018. Information only — not medical advice or diagnosis. Targets vary by person; always follow your doctor's guidance.</p>
    </div>
  );
}

/* ── Vaccination schedule (Pakistan EPI) ── */
const EPI_VISITS = [
  { label: "At birth", days: 0, vaccines: "BCG, OPV-0 (polio drops), Hepatitis B (birth dose)" },
  { label: "6 weeks", days: 42, vaccines: "Pentavalent-1 (DPT+HepB+Hib), OPV-1, PCV-1 (pneumococcal), Rotavirus-1" },
  { label: "10 weeks", days: 70, vaccines: "Pentavalent-2, OPV-2, PCV-2, Rotavirus-2" },
  { label: "14 weeks", days: 98, vaccines: "Pentavalent-3, OPV-3, PCV-3, IPV-1 (polio injection)" },
  { label: "9 months", days: 274, vaccines: "MR-1 (measles-rubella), IPV-2, TCV (typhoid conjugate)" },
  { label: "15 months", days: 456, vaccines: "MR-2 (measles-rubella second dose)" },
];
function VaccinationSchedule() {
  const [dob, setDob] = useState("");
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const birth = dob ? new Date(`${dob}T00:00:00`) : null;
  const valid = birth && Number.isFinite(birth.getTime()) && birth <= today;
  const rows = valid ? EPI_VISITS.map((visit) => {
    const due = new Date(birth.getTime() + visit.days * 86400000);
    const diffDays = Math.round((due - today) / 86400000);
    const status = diffDays < -30 ? "⚠️ Overdue — visit EPI centre"
      : diffDays < 0 ? "Due now / recently due"
      : diffDays === 0 ? "Due today"
      : `In ${diffDays} day${diffDays === 1 ? "" : "s"}`;
    return { ...visit, due, status, overdue: diffDays < -30 };
  }) : [];
  const ageDays = valid ? Math.round((today - birth) / 86400000) : null;
  const summary = rows.map((r) => `${r.label} — ${r.due.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}: ${r.vaccines}`).join("\n");
  return (
    <div className="widget">
      <div className="row">
        <TextField id="vc-dob" label="Child's date of birth" value={dob} onChange={setDob} type="date" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => setDob(today.toISOString().slice(0, 10))}>Sample: born today</button>
        <button type="button" className="btn secondary small" onClick={() => setDob("")}>↺ Reset</button>
        {valid && <CopyButton text={summary} label="Copy schedule" />}
        {valid && <button type="button" className="btn secondary small" onClick={() => window.print()}>🖨 Print</button>}
      </div>
      {dob && !valid && <div className="error-box">Enter a valid date of birth that is not in the future.</div>}
      {!dob && <div className="note-box">Enter your child's date of birth to see Pakistan EPI due dates. EPI vaccines are free at government health facilities — keep the vaccination card safe.</div>}
      {valid && (
        <div aria-live="polite">
          <p className="hint">Child's age today: {ageDays < 30 ? `${ageDays} days` : ageDays < 365 ? `${Math.floor(ageDays / 30.44)} months` : `${fmt(ageDays / 365.25, 1)} years`}</p>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Visit</th><th>Due date</th><th>Vaccines</th><th>Status</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label}>
                    <td><strong>{r.label}</strong></td>
                    <td>{r.due.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</td>
                    <td>{r.vaccines}</td>
                    <td>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="hint">General information based on Pakistan's EPI schedule — schedules can change, and catch-up plans for missed doses differ per child. Always confirm with your doctor or EPI centre; do not restart a series after a missed dose without medical advice.</p>
    </div>
  );
}

/* ═══════════════════════ fun & games ═══════════════════════ */

/* ── Memory game ── */
const MEMORY_EMOJI = ["🍎", "🚀", "🐶", "🌸", "⚽", "🎸", "🍕", "🦋", "🚗", "🎈", "🍓", "🐢"];
function MemoryGame() {
  const [difficulty, setDifficulty] = useState("medium");
  const [deck, setDeck] = useState([]);
  const [open, setOpen] = useState([]);
  const [matched, setMatched] = useState(new Set());
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const lockRef = useRef(false);
  const pairs = difficulty === "easy" ? 6 : difficulty === "hard" ? 12 : 8;
  const cols = difficulty === "easy" ? 4 : difficulty === "hard" ? 6 : 4;
  const won = deck.length > 0 && matched.size === deck.length;

  const newGame = useCallback((diff = difficulty) => {
    const count = diff === "easy" ? 6 : diff === "hard" ? 12 : 8;
    const chosen = shuffle(MEMORY_EMOJI).slice(0, count);
    setDeck(shuffle([...chosen, ...chosen].map((emoji, i) => ({ id: i, emoji }))));
    setOpen([]); setMatched(new Set()); setMoves(0); setSeconds(0); setStarted(false);
    lockRef.current = false;
  }, [difficulty]);
  useEffect(() => { newGame(); }, [newGame]);
  useEffect(() => {
    if (!started || won) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [started, won]);

  const flip = (idx) => {
    if (lockRef.current || open.includes(idx) || matched.has(idx) || won) return;
    setStarted(true);
    const next = [...open, idx];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next;
      if (deck[a].emoji === deck[b].emoji) {
        setMatched((prev) => new Set([...prev, a, b]));
        setOpen([]);
      } else {
        lockRef.current = true;
        setTimeout(() => { setOpen([]); lockRef.current = false; }, 750);
      }
    }
  };
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="mg-diff" label="Difficulty" value={difficulty}
          onChange={(v) => { setDifficulty(v); newGame(v); }}
          choices={[["easy", "Easy — 6 pairs"], ["medium", "Medium — 8 pairs"], ["hard", "Hard — 12 pairs"]]} />
      </div>
      <ResultGrid rows={[
        { value: moves, label: "Moves" },
        { value: clock(seconds), label: "Time" },
        { value: `${matched.size / 2} / ${pairs}`, label: "Pairs found" },
      ]} />
      {won && <div className="success-box" aria-live="polite">🎉 You win! All {pairs} pairs in {moves} moves and {clock(seconds)}. Play again to beat it.</div>}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols},1fr)`, gap: 8, maxWidth: 520, margin: "0 auto" }}>
        {deck.map((card, idx) => {
          const faceUp = open.includes(idx) || matched.has(idx);
          return (
            <button key={card.id} type="button" onClick={() => flip(idx)}
              aria-label={faceUp ? `Card showing ${card.emoji}` : `Face-down card ${idx + 1}`}
              style={{
                aspectRatio: "1", fontSize: "1.9rem", borderRadius: 12, cursor: faceUp ? "default" : "pointer",
                border: "2px solid rgba(127,127,127,0.4)",
                background: matched.has(idx) ? "rgba(5,150,105,0.18)" : faceUp ? "rgba(37,99,235,0.12)" : "rgba(127,127,127,0.18)",
                color: "inherit",
              }}>
              {faceUp ? card.emoji : "?"}
            </button>
          );
        })}
      </div>
      <div className="btn-row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn small" onClick={() => newGame()}>↺ New game</button>
      </div>
      <p className="hint">Flip two cards per move; matches stay face up. Tip: explore in a pattern and say positions aloud to remember them.</p>
    </div>
  );
}

/* ── Minesweeper ── */
const MS_LEVELS = { beginner: [9, 9, 10], intermediate: [16, 16, 40], expert: [16, 30, 99] };
function Minesweeper() {
  const [level, setLevel] = useState("beginner");
  const [board, setBoard] = useState(null);
  const [flagMode, setFlagMode] = useState(false);
  const [status, setStatus] = useState("ready"); // ready|playing|won|lost
  const [seconds, setSeconds] = useState(0);
  const [rows, cols, mines] = MS_LEVELS[level];

  const fresh = useCallback((lvl = level) => {
    const [r, c] = MS_LEVELS[lvl];
    setBoard(Array.from({ length: r * c }, () => ({ mine: false, open: false, flag: false, count: 0 })));
    setStatus("ready"); setSeconds(0);
  }, [level]);
  useEffect(() => { fresh(); }, [fresh]);
  useEffect(() => {
    if (status !== "playing") return;
    const id = setInterval(() => setSeconds((s) => Math.min(999, s + 1)), 1000);
    return () => clearInterval(id);
  }, [status]);

  const neighbours = (idx, r = rows, c = cols) => {
    const x = idx % c, y = Math.floor(idx / c);
    const out = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < c && ny >= 0 && ny < r) out.push(ny * c + nx);
    }
    return out;
  };

  const plant = (cells, safeIdx) => {
    const banned = new Set([safeIdx, ...neighbours(safeIdx)]);
    const spots = shuffle(cells.map((_, i) => i).filter((i) => !banned.has(i)));
    spots.slice(0, mines).forEach((i) => { cells[i].mine = true; });
    cells.forEach((cell, i) => { cell.count = neighbours(i).filter((j) => cells[j].mine).length; });
  };

  const reveal = (idx) => {
    if (!board || status === "won" || status === "lost") return;
    const cells = board.map((c) => ({ ...c }));
    if (flagMode) {
      if (!cells[idx].open) cells[idx].flag = !cells[idx].flag;
      setBoard(cells); return;
    }
    if (cells[idx].open || cells[idx].flag) return;
    if (status === "ready") { plant(cells, idx); setStatus("playing"); }
    if (cells[idx].mine) {
      cells.forEach((c) => { if (c.mine) c.open = true; });
      cells[idx].boom = true;
      setBoard(cells); setStatus("lost");
      return;
    }
    const stack = [idx];
    while (stack.length) {
      const cur = stack.pop();
      if (cells[cur].open || cells[cur].flag) continue;
      cells[cur].open = true;
      if (cells[cur].count === 0) neighbours(cur).forEach((j) => { if (!cells[j].open) stack.push(j); });
    }
    const opened = cells.filter((c) => c.open).length;
    if (opened === cells.length - mines) {
      cells.forEach((c) => { if (c.mine) c.flag = true; });
      setStatus("won");
    }
    setBoard(cells);
  };
  const toggleFlag = (e, idx) => {
    e.preventDefault();
    if (!board || status === "won" || status === "lost" || board[idx].open) return;
    const cells = board.map((c) => ({ ...c }));
    cells[idx].flag = !cells[idx].flag;
    setBoard(cells);
  };
  const flags = board ? board.filter((c) => c.flag).length : 0;
  const numColors = ["", "#2563eb", "#059669", "#dc2626", "#7c3aed", "#b45309", "#0e7490", "#111827", "#6b7280"];
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="ms-level" label="Board" value={level}
          onChange={(v) => { setLevel(v); fresh(v); }}
          choices={[["beginner", "Beginner 9×9 · 10 mines"], ["intermediate", "Intermediate 16×16 · 40 mines"], ["expert", "Expert 30×16 · 99 mines"]]} />
        <Check id="ms-flag" label="🚩 Flag mode (for touch)" checked={flagMode} onChange={setFlagMode} />
      </div>
      <ResultGrid rows={[
        { value: mines - flags, label: "Mines left" },
        { value: clock(seconds), label: "Time" },
        { value: status === "won" ? "🏆 Won!" : status === "lost" ? "💥 Boom" : status === "playing" ? "Playing" : "Ready", label: "Status" },
      ]} />
      {status === "won" && <div className="success-box" aria-live="polite">🎉 Board cleared in {clock(seconds)} — every mine flagged.</div>}
      {status === "lost" && <div className="error-box" aria-live="polite">💥 You hit a mine. All mines are revealed — start a new game and deduce again.</div>}
      <div style={{ overflowX: "auto" }}>
        <div role="grid" aria-label="Minesweeper board"
          style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(26px, 34px))`, gap: 2, justifyContent: "center", minWidth: cols * 28 }}>
          {(board || []).map((cell, idx) => (
            <button key={idx} type="button" role="gridcell"
              aria-label={`Row ${Math.floor(idx / cols) + 1} column ${(idx % cols) + 1}${cell.open ? (cell.mine ? ", mine" : `, ${cell.count} neighbouring mines`) : cell.flag ? ", flagged" : ", covered"}`}
              onClick={() => reveal(idx)}
              onContextMenu={(e) => toggleFlag(e, idx)}
              style={{
                aspectRatio: "1", padding: 0, fontSize: "0.95rem", fontWeight: 700, borderRadius: 4,
                border: "1px solid rgba(127,127,127,0.4)", cursor: "pointer",
                background: cell.boom ? "#dc2626" : cell.open ? "rgba(127,127,127,0.10)" : "rgba(37,99,235,0.22)",
                color: cell.open && !cell.mine ? numColors[cell.count] : "inherit",
              }}>
              {cell.open ? (cell.mine ? "💣" : cell.count || "") : cell.flag ? "🚩" : ""}
            </button>
          ))}
        </div>
      </div>
      <div className="btn-row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn small" onClick={() => fresh()}>↺ New game</button>
      </div>
      <p className="hint">Click to reveal, right-click (or Flag mode + tap) to flag. Numbers count neighbouring mines. First click is always safe and opens an area.</p>
    </div>
  );
}

/* ── Word search generator ── */
const WS_SAMPLE = "APPLE\nBANANA\nMANGO\nORANGE\nGRAPES\nPEACH\nLEMON\nMELON";
function buildWordSearch(words, size, difficulty) {
  const dirs = difficulty === "easy" ? [[0, 1], [1, 0]]
    : difficulty === "medium" ? [[0, 1], [1, 0], [1, 1], [1, -1]]
    : [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, 1], [-1, -1]];
  const grid = Array.from({ length: size }, () => Array(size).fill(""));
  const placements = [];
  const failed = [];
  for (const word of [...words].sort((a, b) => b.length - a.length)) {
    let placed = false;
    for (let attempt = 0; attempt < 300 && !placed; attempt++) {
      const [dy, dx] = dirs[Math.floor(Math.random() * dirs.length)];
      const y = Math.floor(Math.random() * size);
      const x = Math.floor(Math.random() * size);
      const endY = y + dy * (word.length - 1);
      const endX = x + dx * (word.length - 1);
      if (endY < 0 || endY >= size || endX < 0 || endX >= size) continue;
      let ok = true;
      for (let i = 0; i < word.length; i++) {
        const cell = grid[y + dy * i][x + dx * i];
        if (cell && cell !== word[i]) { ok = false; break; }
      }
      if (!ok) continue;
      const cells = [];
      for (let i = 0; i < word.length; i++) {
        grid[y + dy * i][x + dx * i] = word[i];
        cells.push((y + dy * i) * size + (x + dx * i));
      }
      placements.push({ word, cells });
      placed = true;
    }
    if (!placed) failed.push(word);
  }
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      if (!grid[y][x]) grid[y][x] = letters[Math.floor(Math.random() * 26)];
  return { grid, placements, failed };
}
function WordSearchGenerator() {
  const [wordsText, setWordsText] = useState(WS_SAMPLE);
  const [size, setSize] = useState("12");
  const [difficulty, setDifficulty] = useState("medium");
  const [puzzle, setPuzzle] = useState(null);
  const [found, setFound] = useState(new Set());
  const [anchor, setAnchor] = useState(null);
  const [showSolution, setShowSolution] = useState(false);
  const [message, setMessage] = useState("");

  const generate = () => {
    const words = [...new Set(wordsText.toUpperCase().split(/[\n,]+/).map((w) => w.replace(/[^A-Z]/g, "")).filter((w) => w.length >= 3))];
    const gridSize = Math.min(20, Math.max(8, parseInt(size, 10) || 12));
    if (!words.length) { setMessage("Add at least one word of 3+ letters, one per line."); return; }
    const tooLong = words.filter((w) => w.length > gridSize);
    const usable = words.filter((w) => w.length <= gridSize);
    const result = buildWordSearch(usable, gridSize, difficulty);
    setPuzzle({ ...result, size: gridSize });
    setFound(new Set()); setAnchor(null); setShowSolution(false);
    const notes = [];
    if (tooLong.length) notes.push(`Skipped (longer than grid): ${tooLong.join(", ")}`);
    if (result.failed.length) notes.push(`Could not fit: ${result.failed.join(", ")} — try a bigger grid.`);
    setMessage(notes.join(" "));
  };
  useEffect(() => { generate(); /* initial puzzle */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clickCell = (idx) => {
    if (!puzzle) return;
    if (anchor === null) { setAnchor(idx); setMessage("Now click the last letter of the word."); return; }
    const s = puzzle.size;
    const y1 = Math.floor(anchor / s), x1 = anchor % s;
    const y2 = Math.floor(idx / s), x2 = idx % s;
    const dy = Math.sign(y2 - y1), dx = Math.sign(x2 - x1);
    const len = Math.max(Math.abs(y2 - y1), Math.abs(x2 - x1)) + 1;
    if (!(dy === 0 || dx === 0 || Math.abs(y2 - y1) === Math.abs(x2 - x1))) {
      setMessage("Words run in straight lines — pick an end cell in line with the start.");
      setAnchor(null); return;
    }
    const cells = Array.from({ length: len }, (_, i) => (y1 + dy * i) * s + (x1 + dx * i));
    const text = cells.map((c) => puzzle.grid[Math.floor(c / s)][c % s]).join("");
    const reversed = [...text].reverse().join("");
    const hit = puzzle.placements.find((p) => !found.has(p.word) && (p.word === text || p.word === reversed));
    if (hit) {
      const next = new Set(found); next.add(hit.word); setFound(next);
      setMessage(next.size === puzzle.placements.length ? "🎉 All words found — puzzle complete!" : `✓ Found ${hit.word}!`);
    } else {
      setMessage(`“${text}” is not a hidden word. Try again.`);
    }
    setAnchor(null);
  };
  const foundCells = new Set();
  if (puzzle) puzzle.placements.forEach((p) => { if (found.has(p.word) || showSolution) p.cells.forEach((c) => foundCells.add(c)); });

  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="ws-words">Words (one per line, letters only)</label>
        <textarea id="ws-words" className="output-box mono" rows={5} value={wordsText} onChange={(e) => setWordsText(e.target.value)} />
      </div>
      <div className="row">
        <SelectField id="ws-size" label="Grid size" value={size} onChange={setSize}
          choices={[["10", "10 × 10"], ["12", "12 × 12"], ["15", "15 × 15"], ["18", "18 × 18"]]} />
        <SelectField id="ws-diff" label="Difficulty" value={difficulty} onChange={setDifficulty}
          choices={[["easy", "Easy — → ↓ only"], ["medium", "Medium — + diagonals"], ["hard", "Hard — all directions incl. reversed"]]} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={generate}>🔀 Generate puzzle</button>
        <button type="button" className="btn secondary small" onClick={() => setWordsText(WS_SAMPLE)}>Sample words</button>
        <button type="button" className="btn secondary small" onClick={() => setShowSolution((s) => !s)}>{showSolution ? "Hide solution" : "Show solution"}</button>
        <button type="button" className="btn secondary small" onClick={() => window.print()}>🖨 Print</button>
      </div>
      {message && <div className="note-box" aria-live="polite">{message}</div>}
      {puzzle && (
        <div>
          <div style={{ overflowX: "auto" }}>
            <div role="grid" aria-label="Word search grid"
              style={{ display: "grid", gridTemplateColumns: `repeat(${puzzle.size}, minmax(26px, 36px))`, gap: 2, justifyContent: "center", minWidth: puzzle.size * 28 }}>
              {puzzle.grid.flat().map((letter, idx) => (
                <button key={idx} type="button" role="gridcell" onClick={() => clickCell(idx)}
                  aria-label={`Row ${Math.floor(idx / puzzle.size) + 1} column ${(idx % puzzle.size) + 1} letter ${letter}`}
                  style={{
                    aspectRatio: "1", padding: 0, fontWeight: 700, borderRadius: 4, cursor: "pointer",
                    border: anchor === idx ? "2px solid #e11d48" : "1px solid rgba(127,127,127,0.35)",
                    background: foundCells.has(idx) ? "rgba(5,150,105,0.30)" : "transparent",
                    color: "inherit",
                  }}>
                  {letter}
                </button>
              ))}
            </div>
          </div>
          <p aria-live="polite">
            <strong>Find ({found.size}/{puzzle.placements.length}):</strong>{" "}
            {puzzle.placements.map((p) => (
              <span key={p.word} style={{ textDecoration: found.has(p.word) ? "line-through" : "none", opacity: found.has(p.word) ? 0.55 : 1, marginRight: 10 }}>
                {found.has(p.word) ? "✓ " : ""}{p.word}
              </span>
            ))}
          </p>
        </div>
      )}
      <p className="hint">Solve interactively: click the first letter of a word, then its last letter. Or print the puzzle for paper solving — the word list prints with it.</p>
    </div>
  );
}

/* ── Bingo card generator + caller ── */
function makeBingoCard() {
  const columns = [[1, 15], [16, 30], [31, 45], [46, 60], [61, 75]].map(([lo, hi]) =>
    shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, 5));
  return Array.from({ length: 5 }, (_, r) =>
    Array.from({ length: 5 }, (_, c) => (r === 2 && c === 2 ? "FREE" : columns[c][r])));
}
function BingoCardGenerator() {
  const [count, setCount] = useState("4");
  const [cards, setCards] = useState(() => Array.from({ length: 4 }, makeBingoCard));
  const [drawn, setDrawn] = useState([]);
  const generate = () => {
    const n = Math.min(50, Math.max(1, parseInt(count, 10) || 4));
    setCards(Array.from({ length: n }, makeBingoCard));
  };
  const draw = () => {
    if (drawn.length >= 75) return;
    const remaining = Array.from({ length: 75 }, (_, i) => i + 1).filter((n) => !drawn.includes(n));
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    setDrawn((d) => [pick, ...d]);
  };
  const letterFor = (n) => "BINGO"[Math.floor((n - 1) / 15)];
  return (
    <div className="widget">
      <div className="row">
        <NumField id="bg-count" label="Number of cards (1–50)" value={count} onChange={setCount} min="1" max="50" step="1" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={generate}>🎱 Generate cards</button>
        <button type="button" className="btn secondary small" onClick={() => window.print()}>🖨 Print cards</button>
      </div>
      <div className="note-box">
        <strong>📣 Caller</strong>
        <div style={{ fontSize: "2rem", fontWeight: 700 }} aria-live="polite">
          {drawn.length ? `${letterFor(drawn[0])}-${drawn[0]}` : "—"}
        </div>
        <div className="btn-row">
          <button type="button" className="btn small" onClick={draw} disabled={drawn.length >= 75}>
            {drawn.length >= 75 ? "All 75 drawn" : "Draw next number"}
          </button>
          <button type="button" className="btn secondary small" onClick={() => setDrawn([])}>↺ Reset caller</button>
        </div>
        {drawn.length > 0 && (
          <div className="hint">Drawn ({drawn.length}): {drawn.map((n) => `${letterFor(n)}-${n}`).join(", ")}</div>
        )}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 16 }}>
        {cards.map((card, ci) => (
          <div key={ci}>
            <div className="field-label">Card {ci + 1}</div>
            <table className="data-table" style={{ textAlign: "center" }}>
              <thead><tr>{"BINGO".split("").map((l) => <th key={l} style={{ textAlign: "center" }}>{l}</th>)}</tr></thead>
              <tbody>
                {card.map((row, r) => (
                  <tr key={r}>{row.map((cell, c) => (
                    <td key={c} style={{
                      textAlign: "center", fontWeight: cell === "FREE" ? 700 : 400,
                      background: cell !== "FREE" && drawn.includes(cell) ? "rgba(5,150,105,0.25)" : "transparent",
                    }}>{cell}</td>
                  ))}</tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
      <p className="hint">Proper 75-ball columns (B 1–15 … O 61–75) with a free centre; every card is unique. Drawn numbers highlight on the cards shown here — agree the winning pattern (line, corners, full house) before you start.</p>
    </div>
  );
}

/* ── Tournament bracket generator ── */
function TournamentBracketGenerator() {
  const [namesText, setNamesText] = useState("Ali\nBilal\nChen\nDana\nElias\nFatima\nGeorge\nHira");
  const [shuffleSeed, setShuffleSeed] = useState(false);
  const [rounds, setRounds] = useState(null); // array of rounds, each array of {a,b,winner}
  const [message, setMessage] = useState("");

  const build = () => {
    const names = namesText.split("\n").map((s) => s.trim()).filter(Boolean);
    if (names.length < 2) { setMessage("Enter at least 2 entrants, one per line."); return; }
    if (names.length > 64) { setMessage("Maximum 64 entrants for a readable bracket."); return; }
    if (new Set(names).size !== names.length) { setMessage("Entrant names must be unique — duplicates found."); return; }
    const seeded = shuffleSeed ? shuffle(names) : names;
    const size = 2 ** Math.ceil(Math.log2(seeded.length));
    const slots = [...seeded, ...Array(size - seeded.length).fill(null)];
    // standard seeding spread: pair first with last etc. for byes to top seeds
    const firstRound = [];
    for (let i = 0; i < size / 2; i++) {
      const a = slots[i];
      const b = slots[size - 1 - i];
      firstRound.push({ a, b, winner: a && !b ? a : !a && b ? b : null, bye: !a || !b });
    }
    const allRounds = [firstRound];
    let matches = firstRound.length;
    while (matches > 1) {
      matches = Math.floor(matches / 2);
      allRounds.push(Array.from({ length: matches }, () => ({ a: null, b: null, winner: null })));
    }
    // propagate bye winners
    propagate(allRounds);
    setRounds(allRounds);
    setMessage(`${seeded.length} entrants, ${size - seeded.length} bye(s) to top seeds. Click a name to advance them.`);
  };
  const propagate = (allRounds) => {
    for (let r = 0; r < allRounds.length - 1; r++) {
      allRounds[r].forEach((match, i) => {
        const next = allRounds[r + 1][Math.floor(i / 2)];
        if (i % 2 === 0) next.a = match.winner; else next.b = match.winner;
        if (next.winner && next.winner !== next.a && next.winner !== next.b) next.winner = null;
      });
    }
  };
  const pickWinner = (roundIdx, matchIdx, name) => {
    if (!name || !rounds) return;
    const next = rounds.map((round) => round.map((m) => ({ ...m })));
    next[roundIdx][matchIdx].winner = name;
    propagate(next);
    setRounds(next);
  };
  const roundName = (idx, total) =>
    idx === total - 1 ? "🏆 Final" : idx === total - 2 ? "Semi-finals" : idx === total - 3 ? "Quarter-finals" : `Round ${idx + 1}`;
  const champion = rounds && rounds[rounds.length - 1][0].winner;
  return (
    <div className="widget">
      <div>
        <label className="field-label" htmlFor="tb-names">Entrants (one per line, 2–64)</label>
        <textarea id="tb-names" className="output-box mono" rows={6} value={namesText} onChange={(e) => setNamesText(e.target.value)} />
      </div>
      <div className="row">
        <Check id="tb-shuffle" label="Shuffle seeding (random draw)" checked={shuffleSeed} onChange={setShuffleSeed} />
      </div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={build}>🏆 Build bracket</button>
        <button type="button" className="btn secondary small" onClick={() => { setRounds(null); setMessage(""); }}>↺ Clear</button>
      </div>
      {message && <div className="note-box" aria-live="polite">{message}</div>}
      {champion && <div className="success-box" aria-live="polite">🏆 Champion: <strong>{champion}</strong></div>}
      {rounds && (
        <div style={{ display: "flex", gap: 18, overflowX: "auto", paddingBottom: 8 }}>
          {rounds.map((round, ri) => (
            <div key={ri} style={{ minWidth: 190, display: "flex", flexDirection: "column", justifyContent: "space-around", gap: 12 }}>
              <div className="field-label">{roundName(ri, rounds.length)}</div>
              {round.map((match, mi) => (
                <div key={mi} style={{ border: "1px solid rgba(127,127,127,0.4)", borderRadius: 10, padding: 8 }}>
                  {[match.a, match.b].map((name, side) => (
                    <button key={side} type="button" disabled={!name}
                      onClick={() => pickWinner(ri, mi, name)}
                      aria-label={name ? `Advance ${name}` : "Waiting for winner"}
                      style={{
                        display: "block", width: "100%", textAlign: "left", padding: "7px 10px", margin: "3px 0",
                        borderRadius: 7, border: "1px solid rgba(127,127,127,0.35)", cursor: name ? "pointer" : "default",
                        background: match.winner && match.winner === name ? "rgba(5,150,105,0.25)" : "transparent",
                        color: "inherit", fontWeight: match.winner === name ? 700 : 400, opacity: name ? 1 : 0.5,
                      }}>
                      {name || (match.bye ? "— bye —" : "TBD")}{match.winner === name && name ? " ✓" : ""}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
      <p className="hint">Single elimination: one loss and you're out. Byes go to the top seeds (first names listed) — shuffle seeding for a random draw. Click the winner of each match to advance them; changing an earlier result clears invalid downstream picks.</p>
    </div>
  );
}

/* ── Stopwatch ── */
function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]);
  const startRef = useRef(null);
  const baseRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed(baseRef.current + (performance.now() - startRef.current)), 31);
    return () => clearInterval(id);
  }, [running]);
  const toggle = useCallback(() => {
    if (running) {
      baseRef.current += performance.now() - startRef.current;
      setElapsed(baseRef.current);
      setRunning(false);
    } else {
      startRef.current = performance.now();
      setRunning(true);
    }
  }, [running]);
  const lap = useCallback(() => {
    const now = running ? baseRef.current + (performance.now() - startRef.current) : elapsed;
    if (now <= 0) return;
    setLaps((prev) => [...prev, now]);
  }, [running, elapsed]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.code === "Space") { e.preventDefault(); toggle(); }
      if (e.key.toLowerCase() === "l") lap();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, lap]);
  const reset = () => { setRunning(false); baseRef.current = 0; setElapsed(0); setLaps([]); };
  const display = (ms) => {
    const cs = Math.floor(ms / 10);
    const s = Math.floor(cs / 100);
    return `${clock(s, true)}.${String(cs % 100).padStart(2, "0")}`;
  };
  const lapText = laps.map((t, i) => `Lap ${i + 1}: ${display(i === 0 ? t : t - laps[i - 1])} (total ${display(t)})`).join("\n");
  return (
    <div className="widget">
      <div style={{ textAlign: "center" }} aria-live="off">
        <div style={{ fontSize: "3.4rem", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{display(elapsed)}</div>
      </div>
      <div className="btn-row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn" onClick={toggle}>{running ? "⏸ Pause" : elapsed > 0 ? "▶ Resume" : "▶ Start"}</button>
        <button type="button" className="btn secondary small" onClick={lap} disabled={elapsed === 0}>🏁 Lap</button>
        <button type="button" className="btn secondary small" onClick={reset}>↺ Reset</button>
        {laps.length > 0 && <CopyButton text={lapText} label="Copy laps" />}
      </div>
      {laps.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Lap</th><th>Lap time</th><th>Difference</th><th>Total</th></tr></thead>
            <tbody>
              {laps.map((t, i) => {
                const lapTime = i === 0 ? t : t - laps[i - 1];
                const prevLap = i >= 2 ? laps[i - 1] - laps[i - 2] : i === 1 ? laps[0] : null;
                const diff = prevLap === null ? null : lapTime - prevLap;
                return (
                  <tr key={i}>
                    <td>{i + 1}</td><td>{display(lapTime)}</td>
                    <td>{diff === null ? "—" : `${diff >= 0 ? "+" : "−"}${display(Math.abs(diff))}`}</td>
                    <td>{display(t)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="hint">Keyboard: Space = start/pause, L = lap. Timestamp-based, so it stays accurate in background tabs.</p>
    </div>
  );
}

/* ── Countdown timer ── */
function CountdownTimer() {
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("5");
  const [secondsInput, setSecondsInput] = useState("0");
  const [remaining, setRemaining] = useState(300);
  const [total, setTotal] = useState(300);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const left = Math.ceil((endRef.current - Date.now()) / 1000);
      if (left <= 0) {
        setRemaining(0); setRunning(false); setFinished(true); endRef.current = null;
        bell(3, 980);
      } else setRemaining(left);
    }, 200);
    return () => clearInterval(id);
  }, [running]);

  const setFromInputs = () => {
    const secs = Math.max(0, (parseInt(hours, 10) || 0) * 3600 + (parseInt(minutes, 10) || 0) * 60 + (parseInt(secondsInput, 10) || 0));
    setTotal(secs); setRemaining(secs); setFinished(false);
    return secs;
  };
  const start = () => {
    const from = finished || remaining === 0 ? setFromInputs() : remaining;
    if (from <= 0) return;
    if (remaining === 0 || finished) setTotal(from);
    setFinished(false);
    endRef.current = Date.now() + from * 1000;
    setRunning(true);
  };
  const pause = () => {
    setRemaining(Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000)));
    endRef.current = null; setRunning(false);
  };
  const addMinute = () => {
    setRemaining((r) => r + 60);
    setTotal((t) => t + 60);
    if (running && endRef.current) endRef.current += 60000;
    setFinished(false);
  };
  const reset = () => { setRunning(false); endRef.current = null; setFinished(false); setFromInputs(); };
  const preset = (mins) => {
    setHours("0"); setMinutes(String(mins)); setSecondsInput("0");
    setTotal(mins * 60); setRemaining(mins * 60);
    setRunning(false); endRef.current = null; setFinished(false);
  };
  const pct = total > 0 ? Math.min(100, Math.max(0, ((total - remaining) / total) * 100)) : 0;
  return (
    <div className="widget">
      <div className="btn-row" style={{ justifyContent: "center" }}>
        {[1, 3, 5, 10, 15, 25, 45, 60].map((m) => (
          <button key={m} type="button" className="btn secondary small" onClick={() => preset(m)}>{m} min</button>
        ))}
      </div>
      <div style={{ textAlign: "center" }} aria-live="polite">
        <div style={{
          fontSize: "3.6rem", fontWeight: 700, fontVariantNumeric: "tabular-nums",
          color: finished ? "#dc2626" : remaining <= 10 && running ? "#d97706" : "inherit",
        }}>
          {finished ? "⏰ Time's up!" : clock(remaining, true)}
        </div>
        <div style={{ height: 10, borderRadius: 6, background: "rgba(127,127,127,0.25)", overflow: "hidden", maxWidth: 480, margin: "8px auto" }}>
          <div style={{ height: "100%", width: `${finished ? 100 : pct}%`, background: "#2563eb", transition: "width 0.25s linear" }} />
        </div>
      </div>
      <div className="btn-row" style={{ justifyContent: "center" }}>
        {!running
          ? <button type="button" className="btn" onClick={start}>▶ Start</button>
          : <button type="button" className="btn" onClick={pause}>⏸ Pause</button>}
        <button type="button" className="btn secondary small" onClick={addMinute}>+1 minute</button>
        <button type="button" className="btn secondary small" onClick={reset}>↺ Reset</button>
      </div>
      <div className="row">
        <NumField id="cd-hours" label="Hours" value={hours} onChange={(v) => { setHours(v); }} min="0" max="999" step="1" />
        <NumField id="cd-minutes" label="Minutes" value={minutes} onChange={setMinutes} min="0" max="999" step="1" />
        <NumField id="cd-seconds" label="Seconds" value={secondsInput} onChange={setSecondsInput} min="0" max="999" step="1" />
        <div className="grow">
          <span className="field-label">&nbsp;</span>
          <button type="button" className="btn secondary small" onClick={() => { setRunning(false); endRef.current = null; setFromInputs(); }}>Set time</button>
        </div>
      </div>
      <p className="hint">A bell rings at zero and the display flashes red. Keep the tab open and unmuted for important timers; open multiple tabs for parallel timers.</p>
    </div>
  );
}

/* ── World clock ── */
const WORLD_CITIES = [
  ["Karachi", "Asia/Karachi"], ["Lahore", "Asia/Karachi"], ["Dubai", "Asia/Dubai"], ["Riyadh", "Asia/Riyadh"],
  ["Doha", "Asia/Qatar"], ["Kuwait City", "Asia/Kuwait"], ["Mumbai", "Asia/Kolkata"], ["Dhaka", "Asia/Dhaka"],
  ["Bangkok", "Asia/Bangkok"], ["Singapore", "Asia/Singapore"], ["Kuala Lumpur", "Asia/Kuala_Lumpur"],
  ["Hong Kong", "Asia/Hong_Kong"], ["Beijing", "Asia/Shanghai"], ["Tokyo", "Asia/Tokyo"], ["Seoul", "Asia/Seoul"],
  ["Sydney", "Australia/Sydney"], ["Auckland", "Pacific/Auckland"], ["London", "Europe/London"],
  ["Paris", "Europe/Paris"], ["Berlin", "Europe/Berlin"], ["Istanbul", "Europe/Istanbul"], ["Moscow", "Europe/Moscow"],
  ["Cairo", "Africa/Cairo"], ["Lagos", "Africa/Lagos"], ["Johannesburg", "Africa/Johannesburg"],
  ["New York", "America/New_York"], ["Chicago", "America/Chicago"], ["Denver", "America/Denver"],
  ["Los Angeles", "America/Los_Angeles"], ["Toronto", "America/Toronto"], ["Mexico City", "America/Mexico_City"],
  ["São Paulo", "America/Sao_Paulo"], ["Honolulu", "Pacific/Honolulu"],
];
function WorldClock() {
  const [now, setNow] = useState(() => new Date());
  const [query, setQuery] = useState("");
  const [hour12, setHour12] = useState(true);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const format = (tz) => {
    try {
      const time = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit", second: "2-digit", hour12 }).format(now);
      const date = new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", day: "numeric", month: "short" }).format(now);
      const hour = parseInt(new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", hour12: false }).format(now), 10) % 24;
      return { time, date, isDay: hour >= 6 && hour < 19 };
    } catch { return { time: "—", date: "", isDay: true }; }
  };
  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const local = format(localTz);
  const cities = WORLD_CITIES.filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="widget">
      <div className="note-box" aria-live="off">
        <strong>📍 Your local time ({localTz}):</strong>{" "}
        <span style={{ fontSize: "1.3rem", fontWeight: 700 }}>{local.time}</span> · {local.date} {local.isDay ? "☀️" : "🌙"}
      </div>
      <div className="row">
        <TextField id="wc-search" label="Search city" value={query} onChange={setQuery} placeholder="London" />
        <Check id="wc-12h" label="12-hour format" checked={hour12} onChange={setHour12} />
      </div>
      {cities.length === 0 && <div className="error-box">No city matches “{query}”.</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 10 }}>
        {cities.map(([name, tz]) => {
          const f = format(tz);
          return (
            <div key={name + tz} style={{ border: "1px solid rgba(127,127,127,0.35)", borderRadius: 10, padding: "10px 12px" }}>
              <div style={{ fontWeight: 600 }}>{f.isDay ? "☀️" : "🌙"} {name}</div>
              <div style={{ fontSize: "1.25rem", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{f.time}</div>
              <div className="hint">{f.date} · {tz.replace("_", " ")}</div>
            </div>
          );
        })}
      </div>
      <p className="hint">Times use your browser's IANA time-zone database, so daylight-saving changes are applied automatically. Check the ☀️/🌙 icon and date before calling — some cities are already tomorrow.</p>
    </div>
  );
}

/* ── Birthday countdown ── */
function BirthdayCountdown() {
  const [dob, setDob] = useState("");
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const birth = dob ? new Date(`${dob}T00:00:00`) : null;
  const valid = birth && Number.isFinite(birth.getTime()) && birth.getTime() <= now;
  let content = null;
  if (valid) {
    const today = new Date(now);
    const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    const birthdayIn = (year) => {
      let month = birth.getMonth(), day = birth.getDate();
      if (month === 1 && day === 29 && !isLeap(year)) { month = 2; day = 1; }
      return new Date(year, month, day);
    };
    let next = birthdayIn(today.getFullYear());
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const isToday = next.getTime() === startOfToday.getTime();
    if (next < startOfToday) next = birthdayIn(today.getFullYear() + 1);
    const turning = next.getFullYear() - birth.getFullYear();
    const diff = Math.max(0, next.getTime() - now);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    const weekday = next.toLocaleDateString("en-GB", { weekday: "long" });
    const dateStr = next.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const summary = isToday
      ? `🎂 Happy birthday! Turning ${turning} today (${dateStr}).`
      : `${days} days, ${hours} hours, ${mins} minutes until the next birthday — turning ${turning} on ${weekday}, ${dateStr}.`;
    content = (
      <div aria-live="polite">
        {isToday
          ? <div className="success-box" style={{ fontSize: "1.3rem", textAlign: "center" }}>🎂🎉 Happy Birthday! Turning {turning} today!</div>
          : <ResultGrid rows={[
              { value: days, label: "Days" }, { value: hours, label: "Hours" },
              { value: mins, label: "Minutes" }, { value: secs, label: "Seconds" },
            ]} />}
        <ResultGrid rows={[
          { value: turning, label: "Age turning" },
          { value: weekday, label: "Falls on" },
          { value: dateStr, label: "Next birthday" },
        ]} />
        <div className="btn-row"><CopyButton text={summary} label="Copy countdown" /></div>
      </div>
    );
  }
  return (
    <div className="widget">
      <div className="row">
        <TextField id="bd-dob" label="Date of birth" value={dob} onChange={setDob} type="date" />
      </div>
      <div className="btn-row">
        <button type="button" className="btn secondary small" onClick={() => setDob("2000-01-01")}>Sample: 1 Jan 2000</button>
        <button type="button" className="btn secondary small" onClick={() => setDob("")}>↺ Reset</button>
      </div>
      {dob && !valid && <div className="error-box">Enter a valid date of birth that is not in the future.</div>}
      {!dob && <div className="note-box">Enter a date of birth to start the live countdown to the next birthday.</div>}
      {content}
      <p className="hint">Counts to your local midnight. 29 February birthdays count to 1 March in non-leap years.</p>
    </div>
  );
}

/* ═══════════════════════ converters ═══════════════════════ */

/* ── Clothing size converter ── */
const CLOTHING = {
  women: [
    // letter, US, UK, EU, bust cm, waist cm
    ["XS", "0–2", "4–6", "32–34", "78–82", "60–64"],
    ["S", "4–6", "8–10", "36–38", "83–88", "65–70"],
    ["M", "8–10", "12–14", "40–42", "89–94", "71–76"],
    ["L", "12–14", "16–18", "44–46", "95–102", "77–84"],
    ["XL", "16–18", "20–22", "48–50", "103–110", "85–92"],
    ["XXL", "20–22", "24–26", "52–54", "111–118", "93–100"],
  ],
  men: [
    // letter, US chest, UK chest, EU, chest cm, waist cm
    ["XS", "32–34", "32–34", "44", "81–86", "66–71"],
    ["S", "34–36", "34–36", "46", "87–92", "72–77"],
    ["M", "38–40", "38–40", "48–50", "97–102", "78–84"],
    ["L", "42–44", "42–44", "52–54", "107–112", "85–91"],
    ["XL", "46–48", "46–48", "56–58", "117–122", "92–98"],
    ["XXL", "50–52", "50–52", "60–62", "127–132", "99–105"],
  ],
};
function ClothingSizeConverter() {
  const [gender, setGender] = useState("women");
  const [system, setSystem] = useState("us");
  const [sizeIdx, setSizeIdx] = useState("2");
  const rows = CLOTHING[gender];
  const sysIdx = { letter: 0, us: 1, uk: 2, eu: 3 }[system];
  const selected = rows[parseInt(sizeIdx, 10)] || rows[2];
  const summary = `${gender === "women" ? "Women's" : "Men's"} size: Letter ${selected[0]}, US ${selected[1]}, UK ${selected[2]}, EU ${selected[3]} (chest/bust ${selected[4]} cm, waist ${selected[5]} cm)`;
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="cs-gender" label="Sizing" value={gender} onChange={setGender}
          choices={[["women", "Women"], ["men", "Men"]]} />
        <SelectField id="cs-system" label="I know my size in" value={system} onChange={setSystem}
          choices={[["us", "US"], ["uk", "UK"], ["eu", "EU"], ["letter", "Letter (S/M/L)"]]} />
        <SelectField id="cs-size" label="My size" value={sizeIdx} onChange={setSizeIdx}
          choices={rows.map((r, i) => [String(i), r[sysIdx]])} />
      </div>
      <ResultGrid rows={[
        { value: selected[0], label: "Letter size" },
        { value: selected[1], label: "US" },
        { value: selected[2], label: "UK" },
        { value: selected[3], label: "EU" },
        { value: `${selected[4]} cm`, label: gender === "women" ? "Bust" : "Chest" },
        { value: `${selected[5]} cm`, label: "Waist" },
      ]} />
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Letter</th><th>US</th><th>UK</th><th>EU</th><th>{gender === "women" ? "Bust" : "Chest"} (cm)</th><th>Waist (cm)</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r[0]} style={r === selected ? { fontWeight: 700, background: "rgba(37,99,235,0.10)" } : undefined}>
                {r.map((cell, j) => <td key={j}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="btn-row">
        <CopyButton text={summary} label="Copy size" />
        <button type="button" className="btn secondary small" onClick={() => { setGender("women"); setSystem("us"); setSizeIdx("2"); }}>↺ Reset</button>
      </div>
      <p className="hint">Conversions are guides — brands vary and vanity sizing is real. Measure chest/bust and waist, then check the store's own size chart before ordering. Between sizes, size up.</p>
    </div>
  );
}

/* ── Ring size converter ── */
const RING_TABLE = [
  // US, UK, EU(circumference mm), diameter mm
  [3, "F", 44.2, 14.1], [3.5, "G", 45.5, 14.5], [4, "H", 46.8, 14.9], [4.5, "I", 48.0, 15.3],
  [5, "J½", 49.3, 15.7], [5.5, "K½", 50.6, 16.1], [6, "L½", 51.9, 16.5], [6.5, "M½", 53.1, 16.9],
  [7, "N½", 54.4, 17.3], [7.5, "O½", 55.7, 17.7], [8, "P½", 57.0, 18.1], [8.5, "Q½", 58.3, 18.5],
  [9, "R½", 59.5, 19.0], [9.5, "S½", 60.8, 19.4], [10, "T½", 62.1, 19.8], [10.5, "U½", 63.4, 20.2],
  [11, "V½", 64.6, 20.6], [11.5, "W½", 65.9, 21.0], [12, "X½", 67.2, 21.4], [13, "Z", 69.7, 22.2],
];
function RingSizeConverter() {
  const [mode, setMode] = useState("us");
  const [value, setValue] = useState("7");
  let row = null;
  if (mode === "us") row = RING_TABLE.reduce((best, r) => (Math.abs(r[0] - num(value)) < Math.abs(best[0] - num(value)) ? r : best), RING_TABLE[0]);
  else if (mode === "diameter") row = RING_TABLE.reduce((best, r) => (Math.abs(r[3] - num(value)) < Math.abs(best[3] - num(value)) ? r : best), RING_TABLE[0]);
  else if (mode === "circumference") row = RING_TABLE.reduce((best, r) => (Math.abs(r[2] - num(value)) < Math.abs(best[2] - num(value)) ? r : best), RING_TABLE[0]);
  else row = RING_TABLE.find((r) => r[1].toLowerCase() === value.trim().toLowerCase()) || null;
  const valid = Number.isFinite(num(value)) || mode === "uk";
  const summary = row ? `Ring size: US ${row[0]}, UK ${row[1]}, EU ${Math.round(row[2])}, inner diameter ${row[3]} mm, circumference ${row[2]} mm` : "";
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="rs-mode" label="I know my" value={mode}
          onChange={(v) => { setMode(v); setValue(v === "uk" ? "N½" : v === "diameter" ? "17.3" : v === "circumference" ? "54.4" : "7"); }}
          choices={[["us", "US size"], ["uk", "UK letter"], ["diameter", "Inner diameter (mm)"], ["circumference", "Circumference / EU (mm)"]]} />
        <TextField id="rs-value" label={mode === "uk" ? "UK size letter" : "Value"} value={value} onChange={setValue}
          placeholder={mode === "uk" ? "N½" : "7"} />
      </div>
      {mode === "uk" && !row && <div className="error-box">Enter a UK letter from the table below, e.g. N½.</div>}
      {mode !== "uk" && !valid && <div className="error-box">Enter a numeric value.</div>}
      {row && (
        <ResultGrid rows={[
          { value: row[0], label: "US size" },
          { value: row[1], label: "UK size" },
          { value: Math.round(row[2]), label: "EU size" },
          { value: `${row[3]} mm`, label: "Inner diameter" },
          { value: `${row[2]} mm`, label: "Circumference" },
        ]} />
      )}
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>US</th><th>UK</th><th>EU</th><th>Diameter (mm)</th><th>Circumference (mm)</th></tr></thead>
          <tbody>
            {RING_TABLE.map((r) => (
              <tr key={r[0]} style={row && r[0] === row[0] ? { fontWeight: 700, background: "rgba(37,99,235,0.10)" } : undefined}>
                <td>{r[0]}</td><td>{r[1]}</td><td>{Math.round(r[2])}</td><td>{r[3]}</td><td>{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="btn-row">
        <CopyButton text={summary} label="Copy size" />
        <button type="button" className="btn secondary small" onClick={() => { setMode("us"); setValue("7"); }}>↺ Reset</button>
      </div>
      <p className="hint">Measure in the evening at normal temperature, across the inside of a ring that fits the correct finger. Wide bands feel tighter — consider a quarter/half size up, and check the jeweller's resizing policy for surprise gifts.</p>
    </div>
  );
}

/* ── Bandwidth calculator ── */
const SIZE_UNITS = { KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12 };
const SPEED_UNITS = { Kbps: 1e3, Mbps: 1e6, Gbps: 1e9 };
function humanTime(seconds) {
  if (!Number.isFinite(seconds)) return "—";
  if (seconds < 1) return "under a second";
  if (seconds < 60) return `${fmt(seconds, 1)} seconds`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ${Math.round(seconds % 60)} sec`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ${Math.round((seconds % 3600) / 60)} min`;
  return `${fmt(seconds / 86400, 1)} days`;
}
function BandwidthCalculator() {
  const [mode, setMode] = useState("time");
  const [size, setSize] = useState("4");
  const [sizeUnit, setSizeUnit] = useState("GB");
  const [speed, setSpeed] = useState("25");
  const [speedUnit, setSpeedUnit] = useState("Mbps");
  const [targetMin, setTargetMin] = useState("10");
  const [efficiency, setEfficiency] = useState("100");
  const bytes = num(size) * (SIZE_UNITS[sizeUnit] || 1e9);
  const bits = bytes * 8;
  const eff = Math.min(100, Math.max(10, num(efficiency) || 100)) / 100;
  const bps = num(speed) * (SPEED_UNITS[speedUnit] || 1e6) * eff;
  const seconds = bits > 0 && bps > 0 ? bits / bps : NaN;
  const targetSecs = (num(targetMin) || 0) * 60;
  const neededMbps = bits > 0 && targetSecs > 0 ? bits / targetSecs / eff / 1e6 : NaN;
  const valid = Number.isFinite(bytes) && bytes > 0 && (mode === "time" ? bps > 0 : targetSecs > 0);
  const summary = valid
    ? mode === "time"
      ? `${size} ${sizeUnit} at ${speed} ${speedUnit} (${efficiency}% efficiency) ≈ ${humanTime(seconds)}`
      : `${size} ${sizeUnit} in ${targetMin} minutes needs ≈ ${fmt(neededMbps, 1)} Mbps`
    : "";
  return (
    <div className="widget">
      <div className="row">
        <SelectField id="bw-mode" label="Calculate" value={mode} onChange={setMode}
          choices={[["time", "Transfer time from speed"], ["speed", "Required speed from time"]]} />
        <NumField id="bw-size" label="File size" value={size} onChange={setSize} min="0" />
        <SelectField id="bw-sizeunit" label="Size unit" value={sizeUnit} onChange={setSizeUnit}
          choices={Object.keys(SIZE_UNITS).map((u) => [u, u])} />
      </div>
      <div className="row">
        {mode === "time" ? (
          <>
            <NumField id="bw-speed" label="Connection speed" value={speed} onChange={setSpeed} min="0" />
            <SelectField id="bw-speedunit" label="Speed unit" value={speedUnit} onChange={setSpeedUnit}
              choices={Object.keys(SPEED_UNITS).map((u) => [u, u])} />
          </>
        ) : (
          <NumField id="bw-target" label="Target time (minutes)" value={targetMin} onChange={setTargetMin} min="0" />
        )}
        <NumField id="bw-eff" label="Real-world efficiency (%)" value={efficiency} onChange={setEfficiency} min="10" max="100" step="5" />
      </div>
      {!valid && <div className="error-box">Enter a file size above zero and a {mode === "time" ? "speed" : "target time"} above zero.</div>}
      {valid && mode === "time" && (
        <ResultGrid rows={[
          { value: humanTime(seconds), label: "Transfer time" },
          { value: `${fmt(bps / 8 / 1e6, 2)} MB/s`, label: "Effective rate" },
          { value: `${fmt(bits / 1e9, 2)} Gbit`, label: "Data to move" },
        ]} />
      )}
      {valid && mode === "speed" && (
        <ResultGrid rows={[
          { value: `${fmt(neededMbps, 1)} Mbps`, label: "Required speed" },
          { value: `${fmt(neededMbps / 8, 2)} MB/s`, label: "Required rate" },
          { value: `${fmt(bits / 1e9, 2)} Gbit`, label: "Data to move" },
        ]} />
      )}
      <div className="btn-row">
        <CopyButton text={summary} label="Copy result" />
        <button type="button" className="btn secondary small" onClick={() => { setMode("time"); setSize("4"); setSizeUnit("GB"); setSpeed("25"); setSpeedUnit("Mbps"); setTargetMin("10"); setEfficiency("100"); }}>↺ Reset</button>
      </div>
      <p className="hint">Speeds are sold in megabits, files measured in megabytes (÷8) — handled for you here. Wi-Fi, congestion and server limits typically cost 10–30%; set efficiency to 80% for a realistic estimate. Use upload speed when sending files.</p>
    </div>
  );
}

/* ── PPI calculator ── */
const PPI_PRESETS = [
  ["iPhone 15 (2556×1179, 6.1\")", "2556", "1179", "6.1"],
  ["Galaxy S24 (2340×1080, 6.2\")", "2340", "1080", "6.2"],
  ["MacBook Air 13\" (2560×1664, 13.6\")", "2560", "1664", "13.6"],
  ["27\" 4K monitor (3840×2160)", "3840", "2160", "27"],
  ["24\" 1080p monitor (1920×1080)", "1920", "1080", "24"],
  ["55\" 4K TV (3840×2160)", "3840", "2160", "55"],
];
function PpiCalculator() {
  const [width, setWidth] = useState("2560");
  const [height, setHeight] = useState("1600");
  const [diagonal, setDiagonal] = useState("13.3");
  const [diagUnit, setDiagUnit] = useState("in");
  const w = num(width), h = num(height);
  const diagIn = diagUnit === "in" ? num(diagonal) : num(diagonal) / 2.54;
  const valid = w > 0 && h > 0 && diagIn > 0;
  const ppi = valid ? Math.sqrt(w * w + h * h) / diagIn : NaN;
  const dotPitch = valid ? 25.4 / ppi : NaN;
  const megapixels = valid ? (w * h) / 1e6 : NaN;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const aspect = valid ? `${Math.round(w / gcd(Math.round(w), Math.round(h)))}:${Math.round(h / gcd(Math.round(w), Math.round(h)))}` : "—";
  const verdict = !valid ? "" : ppi >= 300 ? "Retina-sharp at phone distance" : ppi >= 200 ? "Very crisp — typical premium laptop/phone" : ppi >= 130 ? "Sharp desktop monitor territory" : ppi >= 90 ? "Standard desktop/TV at viewing distance" : "Low density — pixels may be visible up close";
  const summary = valid ? `${w}×${h} on ${fmt(diagIn, 1)}" = ${fmt(ppi, 0)} PPI, dot pitch ${fmt(dotPitch, 3)} mm, ${fmt(megapixels, 1)} MP` : "";
  return (
    <div className="widget">
      <div className="row">
        <NumField id="ppi-w" label="Horizontal resolution (px)" value={width} onChange={setWidth} min="1" step="1" />
        <NumField id="ppi-h" label="Vertical resolution (px)" value={height} onChange={setHeight} min="1" step="1" />
        <NumField id="ppi-d" label={`Diagonal (${diagUnit === "in" ? "inches" : "cm"})`} value={diagonal} onChange={setDiagonal} min="0" />
        <SelectField id="ppi-unit" label="Diagonal unit" value={diagUnit} onChange={setDiagUnit}
          choices={[["in", "Inches"], ["cm", "Centimetres"]]} />
      </div>
      <div className="btn-row">
        {PPI_PRESETS.map(([label, pw, ph, pd]) => (
          <button key={label} type="button" className="btn secondary small"
            onClick={() => { setWidth(pw); setHeight(ph); setDiagonal(pd); setDiagUnit("in"); }}>{label}</button>
        ))}
      </div>
      {!valid && <div className="error-box">Enter a resolution and diagonal size above zero.</div>}
      {valid && (
        <div aria-live="polite">
          <ResultGrid rows={[
            { value: `${fmt(ppi, 0)} PPI`, label: "Pixels per inch" },
            { value: `${fmt(dotPitch, 3)} mm`, label: "Dot pitch" },
            { value: `${fmt(megapixels, 2)} MP`, label: "Megapixels" },
            { value: aspect, label: "Aspect ratio" },
            { value: `${fmt(w / 300, 1)} × ${fmt(h / 300, 1)} in`, label: "Print size @ 300 DPI" },
            { value: `${fmt(w / 150, 1)} × ${fmt(h / 150, 1)} in`, label: "Print size @ 150 DPI" },
          ]} />
          <div className="note-box">{verdict}. Viewing distance matters: ~300 PPI suits phones, 90–160 PPI is normal for monitors/TVs viewed from farther away.</div>
        </div>
      )}
      <div className="btn-row">
        <CopyButton text={summary} label="Copy result" />
        <button type="button" className="btn secondary small" onClick={() => { setWidth("2560"); setHeight("1600"); setDiagonal("13.3"); setDiagUnit("in"); }}>↺ Reset</button>
      </div>
      <p className="hint">PPI = √(width² + height²) ÷ diagonal inches. Compare PPI, not just “4K” labels, when screen sizes differ.</p>
    </div>
  );
}

/* ───────────────────────── export map ───────────────────────── */

export const widgetsMasterF = {
  "env-generator": EnvGenerator,
  "dockerfile-generator": DockerfileGenerator,
  "nginx-config-generator": NginxConfigGenerator,
  "htaccess-generator": HtaccessGenerator,
  "spf-dkim-dmarc-checker": SpfDkimDmarcChecker,
  "email-header-analyzer": EmailHeaderAnalyzer,
  "phishing-link-checker": PhishingLinkChecker,
  "privacy-policy-generator": PrivacyPolicyGenerator,
  "terms-generator": TermsGenerator,
  "tailwind-color-reference": TailwindColorReference,
  "pomodoro-timer": PomodoroTimer,
  "multiplication-table-generator": MultiplicationTableGenerator,
  "trigonometry-calculator": TrigonometryCalculator,
  "flashcard-maker": FlashcardMaker,
  "breathing-exercise": BreathingExercise,
  "meditation-timer": MeditationTimer,
  "heart-rate-zone-calculator": HeartRateZoneCalculator,
  "blood-sugar-converter": BloodSugarConverter,
  "vaccination-schedule": VaccinationSchedule,
  "memory-game": MemoryGame,
  minesweeper: Minesweeper,
  "word-search-generator": WordSearchGenerator,
  "bingo-card-generator": BingoCardGenerator,
  "tournament-bracket-generator": TournamentBracketGenerator,
  stopwatch: Stopwatch,
  "countdown-timer": CountdownTimer,
  "world-clock": WorldClock,
  "birthday-countdown": BirthdayCountdown,
  "clothing-size-converter": ClothingSizeConverter,
  "ring-size-converter": RingSizeConverter,
  "bandwidth-calculator": BandwidthCalculator,
  "ppi-calculator": PpiCalculator,
};
