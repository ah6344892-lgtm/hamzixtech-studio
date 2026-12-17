"use client";

// Small client-side UI pieces: theme toggle, language switcher,
// cookie consent, back-to-top, share buttons, contact and
// newsletter forms. All state stays in the visitor's browser.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { langTagFor, locales, localeNames, localePath } from "@/lib/i18n";
import { CategoryIcon, Icon } from "./icons";

/* ── v7 shared search helpers ─────────────────────────────────
   One typo-tolerant scorer for header search + command palette.
   Security: results are always rendered as React text nodes —
   never innerHTML — so tool names/queries cannot inject markup. */
const RECENT_SEARCHES_KEY = "ht-recent-searches";

export function readRecentSearches() {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || "[]");
    return Array.isArray(list)
      ? list.filter((x) => typeof x === "string" && x.trim()).slice(0, 6)
      : [];
  } catch { return []; }
}

export function saveRecentSearch(query) {
  const q = String(query || "").trim().slice(0, 80);
  if (q.length < 2) return;
  try {
    const next = [q, ...readRecentSearches().filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 6);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  } catch {}
}

export function clearRecentSearches() {
  try { localStorage.removeItem(RECENT_SEARCHES_KEY); } catch {}
}

function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

// Score one search-index entry ({s,n,c,k}) against a query.
// Higher is better; 0 = no match. Name hits beat keyword hits,
// exact/prefix beats substring, substring beats fuzzy (typos).
export function scoreTool(tool, query) {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const name = tool.n.toLowerCase();
  const keywords = (tool.k || "").toLowerCase();
  let score = 0;
  if (name === q) score += 120;
  else if (name.startsWith(q)) score += 90;
  else if (name.includes(q)) score += 70;
  if (keywords.includes(q)) score += 40;
  if (score > 0) return score;
  // Multi-word / typo fallback: every query word must match a
  // name/keyword word exactly, as a prefix, or within a small
  // edit distance ("calcuator" → calculator, "imge" → image).
  const hayWords = `${name} ${keywords}`.split(/[^a-z0-9]+/).filter(Boolean);
  let fuzzy = 0;
  for (const word of q.split(/\s+/).filter(Boolean)) {
    if (hayWords.some((hw) => hw === word)) fuzzy += 30;
    else if (word.length >= 3 && hayWords.some((hw) => hw.startsWith(word))) fuzzy += 22;
    else if (word.length >= 4 && hayWords.some((hw) => editDistance(word, hw) <= (word.length > 7 ? 2 : 1))) fuzzy += 14;
    else return 0;
  }
  return fuzzy;
}

export function searchTools(index, query, limit = 8) {
  if (!index || !query.trim()) return [];
  return index
    .map((tool) => ({ tool, score: scoreTool(tool, query) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.tool.n.localeCompare(b.tool.n))
    .slice(0, limit)
    .map((x) => x.tool);
}

// Highlight the matched substring with <mark>. Splits into plain
// strings rendered as React text — no HTML injection possible.
export function HighlightedName({ name, query }) {
  const q = query.trim();
  const at = q ? name.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (at < 0) return <>{name}</>;
  return (
    <>
      {name.slice(0, at)}
      <mark>{name.slice(at, at + q.length)}</mark>
      {name.slice(at + q.length)}
    </>
  );
}

export function ThemeToggle({ darkLabel, lightLabel, autoLabel = "Theme: Auto (device)", themeLight = "Theme: Light", themeDark = "Theme: Dark" }) {
  // v7: three states — auto (follow device) → light → dark.
  // Stored preference "system" | "light" | "dark" in ht-theme;
  // the layout's pre-paint script resolves it before first paint.
  const [pref, setPref] = useState(null);
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    let stored = null;
    try { stored = localStorage.getItem("ht-theme"); } catch {}
    setPref(stored === "light" || stored === "dark" || stored === "system" ? stored : "system");
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  // In auto mode the page follows live device changes.
  useEffect(() => {
    if (pref === "system") {
      document.documentElement.dataset.theme = systemDark ? "dark" : "light";
    }
  }, [pref, systemDark]);

  const apply = (next) => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      root.classList.add("theme-animating");
      setTimeout(() => root.classList.remove("theme-animating"), 480);
    }
    root.dataset.theme = next === "system" ? (systemDark ? "dark" : "light") : next;
    try { localStorage.setItem("ht-theme", next); } catch {}
    setPref(next);
  };

  const cycle = () => apply(pref === "system" ? "light" : pref === "light" ? "dark" : "system");
  const isDark = pref === "dark" || (pref === "system" && systemDark);
  const label = pref === "system" ? autoLabel : pref === "light" ? themeLight : themeDark;
  const nextHint = pref === "system" ? lightLabel : pref === "light" ? darkLabel : autoLabel;
  return (
    <button
      type="button"
      className="icon-btn theme-toggle"
      onClick={cycle}
      aria-label={`${label}. ${nextHint}`}
      title={`${label} — ${nextHint}`}
    >
      <span className="theme-icon" key={pref || "auto"} aria-hidden="true">
        {pref === "system" || pref === null ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" />
          </svg>
        ) : (
          <Icon name={isDark ? "sun" : "moon"} size={20} />
        )}
      </span>
      {pref === "system" ? <span className="theme-auto-dot" aria-hidden="true" /> : null}
    </button>
  );
}

export function LanguageSwitcher({ locale, label }) {
  const pathname = usePathname() || "/";
  // Strip any locale prefix to get the language-neutral path.
  const neutral = pathname.replace(/^\/(en|ur|ar|fr|es|roman-urdu)(?=\/|$)/, "") || "/";
  return (
    <div className="lang-switcher">
      <span className="lang-icon" aria-hidden="true"><Icon name="globe" size={18} /></span>
      <select
        aria-label={label}
        value={locale}
        onChange={(e) => {
          const target = localePath(e.target.value, neutral);
          try { localStorage.setItem("ht-lang", e.target.value); } catch {}
          window.location.href = target;
        }}
      >
        {locales.map((code) => (
          <option key={code} value={code}>{localeNames[code]}</option>
        ))}
      </select>
    </div>
  );
}

// Mobile menu language list: every language as a big tappable
// row (48px), current language highlighted. Replaces the cramped
// select inside the mobile menu (boss-reported issue).
export function MobileLanguageList({ locale, label }) {
  const pathname = usePathname() || "/";
  const neutral = pathname.replace(/^\/(en|ur|ar|fr|es|roman-urdu)(?=\/|$)/, "") || "/";
  return (
    <div className="mobile-lang-block">
      <span className="mobile-lang-title"><Icon name="globe" size={17} /> {label}</span>
      <div className="mobile-lang-grid" role="list">
        {locales.map((code) => (
          <Link
            key={code}
            role="listitem"
            href={localePath(code, neutral)}
            hrefLang={langTagFor(code)}
            className={`mobile-lang-item${code === locale ? " active" : ""}`}
            aria-current={code === locale ? "true" : undefined}
            onClick={() => { try { localStorage.setItem("ht-lang", code); } catch {} }}
          >
            <span>{localeNames[code]}</span>
            {code === locale ? <Icon name="check" size={17} /> : null}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function CookieConsent({ text, accept, decline, policyLabel, policyHref }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem("ht-cookie-choice")) setVisible(true);
    } catch {}
  }, []);

  const choose = (value) => {
    try { localStorage.setItem("ht-cookie-choice", value); } catch {}
    // Google Consent Mode v2: tell gtag/AdSense the choice.
    try {
      if (typeof window.gtag === "function") {
        const granted = value === "accepted" ? "granted" : "denied";
        window.gtag("consent", "update", {
          ad_storage: granted,
          ad_user_data: granted,
          ad_personalization: granted,
          analytics_storage: granted,
        });
      }
    } catch {}
    setVisible(false);
  };

  if (!visible) return null;
  return (
    <div className="cookie-banner" role="region" aria-label={policyLabel}>
      <p>
        {text}{" "}
        <Link href={policyHref}>{policyLabel}</Link>
      </p>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={() => choose("accepted")}>{accept}</button>
        <button type="button" className="btn secondary small" onClick={() => choose("declined")}>{decline}</button>
      </div>
    </div>
  );
}

export function BackToTop({ label }) {
  const [visible, setVisible] = useState(false);
  const ringRef = useRef(null);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      setVisible(window.scrollY > 600);
      if (ringRef.current) {
        const circumference = 2 * Math.PI * 21;
        ringRef.current.style.strokeDashoffset = String(circumference * (1 - progress));
      }
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const circumference = 2 * Math.PI * 21;
  return (
    <button
      type="button"
      className={`back-to-top${visible ? " visible" : ""}`}
      aria-label={label}
      title={label}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={() => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      }}
    >
      <svg className="back-to-top-ring" viewBox="0 0 50 50" aria-hidden="true" focusable="false">
        <circle className="ring-track" cx="25" cy="25" r="21" />
        <circle
          className="ring-progress"
          ref={ringRef}
          cx="25"
          cy="25"
          r="21"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
      </svg>
      <Icon name="arrowUp" size={20} />
    </button>
  );
}

export function ShareButtons({ url, title, labels }) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const links = [
    { name: "X", href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
    { name: "WhatsApp", href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      window.dispatchEvent(new CustomEvent("ht-toast", { detail: { message: labels.copied } }));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className="share-row" role="group" aria-label={labels.share}>
      <span className="share-label">{labels.share}:</span>
      {links.map((link) => (
        <a
          key={link.name}
          className="share-btn"
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${labels.share} — ${link.name}`}
        >
          {link.name}
        </a>
      ))}
      <button type="button" className="share-btn" onClick={copy}>
        {copied ? <><Icon name="check" size={15} /> {labels.copied}</> : <><Icon name="link" size={15} /> {labels.copyLink}</>}
      </button>
    </div>
  );
}

export function ContactForm({ email, labels }) {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (form.website) return; // honeypot: bots fill hidden fields
    const subject = encodeURIComponent(form.subject || "HamzixTech Studio message");
    const body = encodeURIComponent(
      `${form.message}\n\n— ${form.name}${form.email ? ` (${form.email})` : ""}`
    );
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  };

  return (
    <form className="widget contact-form" onSubmit={submit}>
      <div className="row">
        <div className="grow">
          <label className="field-label" htmlFor="cf-name">{labels.yourName}</label>
          <input id="cf-name" type="text" value={form.name} onChange={set("name")} required autoComplete="name" />
        </div>
        <div className="grow">
          <label className="field-label" htmlFor="cf-email">{labels.yourEmail}</label>
          <input id="cf-email" type="email" value={form.email} onChange={set("email")} required autoComplete="email" />
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="cf-subject">{labels.subject}</label>
        <input id="cf-subject" type="text" value={form.subject} onChange={set("subject")} />
      </div>
      <div>
        <label className="field-label" htmlFor="cf-message">{labels.message}</label>
        <textarea id="cf-message" value={form.message} onChange={set("message")} required />
      </div>
      <div className="hp-field" aria-hidden="true">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
      </div>
      <div className="btn-row">
        <button type="submit" className="btn"><Icon name="mail" size={17} /> {labels.sendMessage}</button>
      </div>
    </form>
  );
}

export function NewsletterForm({ email, labels }) {
  const [value, setValue] = useState("");
  const [trap, setTrap] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (trap) return; // honeypot
    const subject = encodeURIComponent("Subscribe me to HamzixTech Studio updates");
    const body = encodeURIComponent(`Please subscribe ${value} to new tool and guide updates.`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  };
  return (
    <form className="newsletter-form" onSubmit={submit}>
      <label className="sr-only" htmlFor="nl-email">{labels.emailPlaceholder}</label>
      <input
        id="nl-email"
        type="email"
        required
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={labels.emailPlaceholder}
        autoComplete="email"
      />
      <span className="hp-field" aria-hidden="true">
        <input type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
      </span>
      <button type="submit" className="btn small">{labels.subscribe}</button>
    </form>
  );
}


export function ToastHost() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let leaveTimer;
    let removeTimer;
    const onToast = (event) => {
      // Message is rendered as a React text node below — never
      // as HTML — so any caller-supplied text stays XSS-safe.
      const message = typeof event.detail?.message === "string" ? event.detail.message.slice(0, 200) : "";
      if (!message) return;
      const type = ["success", "error", "info"].includes(event.detail?.type) ? event.detail.type : "success";
      clearTimeout(leaveTimer);
      clearTimeout(removeTimer);
      // New id per toast so the slide-in + progress animations
      // restart even when the same message repeats.
      setToast({ message, type, id: Date.now() + Math.random(), leaving: false });
      leaveTimer = setTimeout(
        () => setToast((current) => (current ? { ...current, leaving: true } : current)),
        2350
      );
      removeTimer = setTimeout(() => setToast(null), 2600);
    };
    window.addEventListener("ht-toast", onToast);
    return () => {
      window.removeEventListener("ht-toast", onToast);
      clearTimeout(leaveTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!toast) return null;
  return (
    <div
      key={toast.id}
      className={`toast toast-${toast.type}${toast.leaving ? " toast-leaving" : ""}`}
      role={toast.type === "error" ? "alert" : "status"}
      aria-live={toast.type === "error" ? "assertive" : "polite"}
    >
      <Icon name={toast.type === "error" ? "x" : toast.type === "info" ? "help" : "check"} size={16} /> {toast.message}
      <span className="toast-progress" aria-hidden="true" />
    </div>
  );
}

export function HeaderSearch({ action, label, placeholder, locale = "en", labels = {} }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [recent, setRecent] = useState([]);
  const boxRef = useRef(null);
  const inputRef = useRef(null);

  // Lazy-load the small search index only when the visitor first
  // focuses the header search — zero cost on normal page loads.
  const loadIndex = () => {
    if (index) return;
    fetch("/search-index.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setIndex(Array.isArray(data) ? data : []))
      .catch(() => setIndex([]));
  };

  useEffect(() => {
    const onDoc = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const q = query.trim();
  const results = q ? searchTools(index, q, 7) : [];
  const showRecent = open && !q && recent.length > 0;
  const showResults = open && q && results.length > 0;
  const listId = "header-search-results";

  const goTo = (tool) => {
    saveRecentSearch(q);
    setOpen(false);
    window.location.href = localePath(locale, `/tools/${tool.s}`);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") { setOpen(false); setActive(-1); }
    else if (e.key === "ArrowDown" && showResults) {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp" && showResults) {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Enter" && showResults && active >= 0 && results[active]) {
      e.preventDefault();
      goTo(results[active]);
    }
  };

  return (
    <form
      className="header-search"
      action={action}
      method="get"
      role="search"
      ref={boxRef}
      onSubmit={() => { saveRecentSearch(q); setOpen(false); }}
    >
      <label className="sr-only" htmlFor="header-search-input">{label}</label>
      <Icon name="search" size={17} />
      <input
        ref={inputRef}
        id="header-search-input"
        name="q"
        type="search"
        placeholder={placeholder}
        autoComplete="off"
        value={query}
        onFocus={() => { loadIndex(); setRecent(readRecentSearches()); setOpen(true); }}
        onChange={(e) => { setQuery(e.target.value); setActive(-1); setOpen(true); }}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-expanded={Boolean(showResults || showRecent)}
        aria-controls={listId}
        aria-activedescendant={active >= 0 ? `hsr-${active}` : undefined}
        aria-autocomplete="list"
      />
      {query ? (
        <button
          type="button"
          className="header-search-clear"
          aria-label={labels.clearSearch || "Clear search"}
          onClick={() => { setQuery(""); setActive(-1); inputRef.current?.focus(); }}
        >
          <Icon name="x" size={14} />
        </button>
      ) : (
        <kbd className="header-search-kbd" aria-hidden="true">Ctrl K</kbd>
      )}
      {showRecent && (
        <div className="header-search-results" id={listId} role="listbox" aria-label={labels.recentSearches || label}>
          <div className="hsr-heading">
            <span>{labels.recentSearches || "Recent searches"}</span>
            <button
              type="button"
              className="hsr-clear"
              onClick={() => { clearRecentSearches(); setRecent([]); }}
            >
              {labels.clearRecent || "Clear"}
            </button>
          </div>
          {recent.map((item) => (
            <button
              key={item}
              type="button"
              role="option"
              aria-selected="false"
              className="hsr-recent-item"
              onClick={() => { setQuery(item); setOpen(true); inputRef.current?.focus(); }}
            >
              <Icon name="clock" size={15} />
              <span className="hsr-name">{item}</span>
            </button>
          ))}
        </div>
      )}
      {showResults && (
        <div className="header-search-results" id={listId} role="listbox" aria-label={label}>
          {results.map((tool, i) => (
            <Link
              key={tool.s}
              id={`hsr-${i}`}
              href={localePath(locale, `/tools/${tool.s}`)}
              role="option"
              aria-selected={i === active}
              className={i === active ? "active" : undefined}
              onMouseEnter={() => setActive(i)}
              onClick={() => { saveRecentSearch(q); setOpen(false); }}
            >
              <span className="hsr-name"><HighlightedName name={tool.n} query={q} /></span>
              <span className="hsr-cat">{tool.c}</span>
            </Link>
          ))}
        </div>
      )}
    </form>
  );
}

export function MobileNav({ children, menuLabel, closeLabel, navLabel }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="icon-btn mobile-menu-btn"
        aria-expanded={open}
        aria-controls="main-navigation"
        aria-label={open ? closeLabel : menuLabel}
        title={open ? closeLabel : menuLabel}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="menu-icon" key={open ? "x" : "menu"} aria-hidden="true"><Icon name={open ? "x" : "menu"} size={21} /></span>
      </button>
      <nav
        id="main-navigation"
        className={`main-nav${open ? " open" : ""}`}
        aria-label={navLabel}
        onClick={(event) => {
          if (event.target.closest("a")) setOpen(false);
        }}
      >
        {children}
      </nav>
    </>
  );
}


/* ── v7 HeaderNav: click/tap All-Tools dropdown + mobile menu ──
   Fixes the boss-reported bug: the old menu opened on CSS hover
   only, so it never worked on touch and was fiddly on laptops.
   Now: click/tap toggles (pinned), fine-pointer hover opens as a
   bonus, outside click + Escape close, full keyboard support
   (arrows/Home/End/Enter), aria-expanded/haspopup, active tab
   from usePathname, mobile panel with a 2-column category grid
   (48px targets) + language list passed as children. */
export function HeaderNav({ categories, links, allToolsLabel, toolsCount, menuLabel, closeLabel, navLabel, children }) {
  const pathname = usePathname() || "/";
  const neutral = pathname.replace(/^\/(en|ur|ar|fr|es|roman-urdu)(?=\/|$)/, "") || "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const wrapRef = useRef(null);
  const dropBtnRef = useRef(null);
  const menuBtnRef = useRef(null);
  const menuRef = useRef(null);
  const timers = useRef({ open: null, close: null });

  const closeDrop = () => { setDropOpen(false); setPinned(false); };
  const toolsActive = neutral.startsWith("/category/") || neutral.startsWith("/tools/");
  const isLinkActive = (match) => neutral === match || neutral.startsWith(`${match}/`);

  // Close everything on navigation.
  useEffect(() => { setMenuOpen(false); closeDrop(); }, [pathname]);

  // Outside click closes the dropdown (and the mobile panel).
  useEffect(() => {
    if (!dropOpen && !menuOpen) return undefined;
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        closeDrop();
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("touchstart", onDoc, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("touchstart", onDoc);
    };
  }, [dropOpen, menuOpen]);

  // Lock body scroll while the mobile panel is open.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const prev = document.body.style.overflow;
    if (window.innerWidth <= 880) document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [menuOpen]);

  useEffect(() => () => {
    clearTimeout(timers.current.open);
    clearTimeout(timers.current.close);
  }, []);

  const fineHover = () =>
    typeof window !== "undefined" &&
    window.innerWidth > 880 &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const onEnter = () => {
    if (!fineHover()) return;
    clearTimeout(timers.current.close);
    timers.current.open = setTimeout(() => setDropOpen(true), 90);
  };
  const onLeave = () => {
    if (!fineHover() || pinned) return;
    clearTimeout(timers.current.open);
    timers.current.close = setTimeout(() => setDropOpen(false), 220);
  };

  const toggleDrop = () => {
    clearTimeout(timers.current.open);
    clearTimeout(timers.current.close);
    if (pinned) closeDrop();
    else { setPinned(true); setDropOpen(true); }
  };

  const focusItem = (index) => {
    const items = menuRef.current?.querySelectorAll('[role="menuitem"]');
    if (!items?.length) return;
    const i = ((index % items.length) + items.length) % items.length;
    items[i].focus();
  };

  const onDropBtnKey = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setPinned(true);
      setDropOpen(true);
      requestAnimationFrame(() => focusItem(e.key === "ArrowDown" ? 0 : -1));
    } else if (e.key === "Escape" && dropOpen) {
      closeDrop();
    }
  };

  const onMenuKey = (e) => {
    const items = Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]') || []);
    const current = items.indexOf(document.activeElement);
    if (e.key === "Escape") {
      e.preventDefault();
      closeDrop();
      dropBtnRef.current?.focus();
    } else if (e.key === "ArrowDown") { e.preventDefault(); focusItem(current + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); focusItem(current - 1); }
    else if (e.key === "Home") { e.preventDefault(); focusItem(0); }
    else if (e.key === "End") { e.preventDefault(); focusItem(items.length - 1); }
    else if (e.key === "Tab") closeDrop();
  };

  const toggleMenu = (e) => {
    const next = !menuOpen;
    setMenuOpen(next);
    if (next) {
      // Mobile: categories visible right away in the panel.
      if (window.innerWidth <= 880) { setDropOpen(true); setPinned(true); }
      if (e.detail === 0) {
        requestAnimationFrame(() => {
          document.querySelector("#main-navigation a, #main-navigation button")?.focus();
        });
      }
    } else {
      closeDrop();
    }
  };

  const onNavKey = (e) => {
    if (e.key === "Escape" && menuOpen) {
      setMenuOpen(false);
      closeDrop();
      menuBtnRef.current?.focus();
    }
  };

  return (
    <div className="header-nav-wrap" ref={wrapRef}>
      <button
        ref={menuBtnRef}
        type="button"
        className="icon-btn mobile-menu-btn"
        aria-expanded={menuOpen}
        aria-controls="main-navigation"
        aria-label={menuOpen ? closeLabel : menuLabel}
        title={menuOpen ? closeLabel : menuLabel}
        onClick={toggleMenu}
      >
        <span className="menu-icon" key={menuOpen ? "x" : "menu"} aria-hidden="true">
          <Icon name={menuOpen ? "x" : "menu"} size={21} />
        </span>
      </button>
      <nav
        id="main-navigation"
        className={`main-nav${menuOpen ? " open" : ""}`}
        aria-label={navLabel}
        onKeyDown={onNavKey}
        onClick={(event) => {
          if (event.target.closest("a")) { setMenuOpen(false); closeDrop(); }
        }}
      >
        <div
          className={`nav-dropdown${dropOpen ? " open" : ""}`}
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
        >
          <button
            ref={dropBtnRef}
            type="button"
            className={`nav-drop-btn${toolsActive ? " active" : ""}`}
            aria-haspopup="true"
            aria-expanded={dropOpen}
            aria-controls="all-tools-menu"
            aria-current={toolsActive ? "page" : undefined}
            onClick={toggleDrop}
            onKeyDown={onDropBtnKey}
          >
            {allToolsLabel}
            <span className="nav-count" aria-hidden="true">{toolsCount}</span>
            <Icon name="chevronDown" size={16} />
          </button>
          <div
            ref={menuRef}
            id="all-tools-menu"
            className="nav-drop-menu"
            role="menu"
            aria-label={allToolsLabel}
            hidden={!dropOpen}
            onKeyDown={onMenuKey}
          >
            {categories.map((c) => {
              const active = neutral === `/category/${c.slug}`;
              return (
                <Link
                  key={c.slug}
                  href={c.href}
                  role="menuitem"
                  className={active ? "active" : undefined}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="nav-cat-icon" data-cat={c.slug} aria-hidden="true">
                    <CategoryIcon slug={c.slug} size={17} />
                  </span>
                  <span className="nav-cat-name">{c.name}</span>
                  {typeof c.count === "number" ? <span className="nav-cat-count">{c.count}</span> : null}
                </Link>
              );
            })}
          </div>
        </div>
        {links.map((link) => {
          const active = isLinkActive(link.match);
          return (
            <Link
              key={link.key}
              href={link.href}
              className={active ? "active" : undefined}
              aria-current={active ? "page" : undefined}
            >
              {link.label}
            </Link>
          );
        })}
        {children}
      </nav>
    </div>
  );
}

export function MobileBottomNav({ locale = "en", labels }) {
  const pathname = usePathname() || "/";
  const navRef = useRef(null);
  const [indicator, setIndicator] = useState(null);
  const [hash, setHash] = useState("");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const lp = (path) => localePath(locale, path);
  const neutral = pathname.replace(/^\/(en|ur|ar|fr|es|roman-urdu)(?=\/|$)/, "") || "/";

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash || "");
    syncHash();
    window.addEventListener("hashchange", syncHash);
    const onPalette = (e) => setPaletteOpen(Boolean(e.detail?.open));
    window.addEventListener("ht-palette-state", onPalette);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("ht-palette-state", onPalette);
    };
  }, []);

  const onHome = neutral === "/";
  const items = [
    { key: "home", icon: "home", label: labels.home, href: lp("/"), active: onHome && !hash && !paletteOpen },
    // Search opens the command palette (works on every page) and
    // shows a clear active state while the palette is open.
    { key: "search", icon: "search", label: labels.search, action: "palette", active: paletteOpen },
    { key: "categories", icon: "grid", label: labels.categories, href: `${lp("/")}#browse-categories`, active: !paletteOpen && (neutral.startsWith("/category") || (onHome && hash === "#browse-categories")) },
    { key: "blog", icon: "book", label: labels.blog, href: lp("/blog"), active: !paletteOpen && neutral.startsWith("/blog") },
    { key: "favorites", icon: "heart", label: labels.favorites, href: `${lp("/")}#favorite-tools`, active: !paletteOpen && onHome && hash === "#favorite-tools" },
  ];
  // Slide a pill behind the active item. Measured from the real
  // DOM (RTL-safe via offsetLeft); until measured, the CSS active
  // background on the link itself is the fallback.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return undefined;
    const measure = () => {
      const active = nav.querySelector(".mobile-bottom-link.active");
      if (!active) {
        setIndicator(null);
        return;
      }
      setIndicator({ x: active.offsetLeft, width: active.offsetWidth });
    };
    const raf = requestAnimationFrame(measure);
    let observer;
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(measure);
      observer.observe(nav);
    }
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [pathname, hash, paletteOpen]);

  return (
    <nav
      ref={navRef}
      className={`mobile-bottom-nav${indicator ? " has-indicator" : ""}`}
      aria-label={labels.nav}
    >
      <span
        className="mobile-nav-indicator"
        aria-hidden="true"
        style={
          indicator
            ? { transform: `translateX(${indicator.x}px)`, width: indicator.width, opacity: 1 }
            : { opacity: 0 }
        }
      />
      {items.map((item) =>
        item.action === "palette" ? (
          <button
            key={item.key}
            type="button"
            className={`mobile-bottom-link${item.active ? " active" : ""}`}
            aria-label={item.label}
            aria-haspopup="dialog"
            aria-expanded={paletteOpen}
            onClick={() => window.dispatchEvent(new CustomEvent("ht-open-palette"))}
          >
            <Icon name={item.icon} size={21} />
            <span>{item.label}</span>
          </button>
        ) : (
          <Link
            key={item.key}
            href={item.href}
            className={`mobile-bottom-link${item.active ? " active" : ""}`}
            aria-label={item.label}
            aria-current={item.active ? "page" : undefined}
          >
            <Icon name={item.icon} size={21} />
            <span>{item.label}</span>
          </Link>
        )
      )}
    </nav>
  );
}

/* ── Command palette (Ctrl+K / Cmd+K) ─────────────────────────
   Modal search over all tools. The tool index lazy-loads on
   first open, so it costs nothing on normal page loads. */
export function PaletteButton({ label }) {
  return (
    <button
      type="button"
      className="icon-btn header-search-btn"
      aria-label={label}
      aria-haspopup="dialog"
      title={`${label} (Ctrl+K)`}
      onClick={() => window.dispatchEvent(new CustomEvent("ht-open-palette"))}
    >
      <Icon name="search" size={19} />
    </button>
  );
}

export function CommandPalette({ locale = "en", labels }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(null);
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const loadIndex = () => {
    if (index) return;
    fetch("/search-index.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setIndex(Array.isArray(data) ? data : []))
      .catch(() => setIndex([]));
  };

  const readSlugs = (key) => {
    try {
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(list) ? list.filter((x) => typeof x === "string") : [];
    } catch { return []; }
  };

  useEffect(() => {
    const openPalette = () => {
      loadIndex();
      setRecent(readSlugs("ht-recent-tools"));
      setFavorites(readSlugs("ht-favorite-tools"));
      setQuery("");
      setActive(0);
      setOpen(true);
    };
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openPalette();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("ht-open-palette", openPalette);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("ht-open-palette", openPalette);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("ht-palette-state", { detail: { open } }));
    if (open) {
      inputRef.current?.focus();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Keep the keyboard-active row visible while arrowing.
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-palette-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  const q = query.trim();
  const bySlug = new Map((index || []).map((t) => [t.s, t]));
  const favoriteTools = favorites.map((s) => bySlug.get(s)).filter(Boolean).slice(0, 6);
  const favoriteSlugs = new Set(favoriteTools.map((t) => t.s));
  const recentTools = recent
    .map((s) => bySlug.get(s))
    .filter((t) => t && !favoriteSlugs.has(t.s))
    .slice(0, 6);
  const sections = q
    ? [{ heading: null, tools: searchTools(index, q, 12) }]
    : [
        ...(favoriteTools.length ? [{ heading: labels.favorites || "Favorite tools", tools: favoriteTools }] : []),
        ...(recentTools.length ? [{ heading: labels.recent, tools: recentTools }] : []),
      ];
  const results = sections.flatMap((section) => section.tools);
  const go = (tool) => {
    if (!tool) return;
    if (q) saveRecentSearch(q);
    setOpen(false);
    window.location.href = localePath(locale, `/tools/${tool.s}`);
  };
  const onInputKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); go(results[active]); }
    else if (e.key === "Escape") setOpen(false);
  };

  let flatIndex = -1;
  return (
    <div className="palette-overlay" role="dialog" aria-modal="true" aria-label={labels.label} onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="palette-box">
        <div className="palette-input-row">
          <Icon name="search" size={19} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            placeholder={labels.placeholder}
            aria-label={labels.label}
            autoComplete="off"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="palette-results"
            aria-activedescendant={results[active] ? `palette-item-${active}` : undefined}
            onChange={(e) => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={onInputKey}
          />
          <kbd>Esc</kbd>
        </div>
        <div className="palette-results" id="palette-results" role="listbox" aria-label={labels.label} ref={listRef}>
          {sections.map((section) => (
            <div key={section.heading || "results"} className="palette-section">
              {section.heading && <p className="palette-heading">{section.heading}</p>}
              {section.tools.map((tool) => {
                flatIndex += 1;
                const i = flatIndex;
                return (
                  <button
                    key={tool.s}
                    id={`palette-item-${i}`}
                    data-palette-index={i}
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    className={`palette-item${i === active ? " active" : ""}`}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(tool)}
                  >
                    <span className="hsr-name"><HighlightedName name={tool.n} query={q} /></span>
                    <span className="hsr-cat">{tool.c}</span>
                  </button>
                );
              })}
            </div>
          ))}
          {q && index && results.length === 0 && (
            <p className="palette-empty">{labels.noResults.replace("{query}", query)}</p>
          )}
          {!q && index && results.length === 0 && (
            <p className="palette-empty">{labels.placeholder}</p>
          )}
        </div>
        <p className="palette-hint">{labels.hint}</p>
      </div>
    </div>
  );
}

/* ── PWA: service worker registration + install prompt ─────── */
export function PwaRegister() {
  const [updateReady, setUpdateReady] = useState(false);
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing) return;
      refreshing = true;
    });
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        reg.addEventListener("updatefound", () => {
          const worker = reg.installing;
          if (!worker) return;
          worker.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) {
              setUpdateReady(true);
            }
          });
        });
      })
      .catch(() => {});
  }, []);
  if (!updateReady) return null;
  return (
    <div className="cookie-banner" role="status">
      <p>A new version of HamzixTech Studio is available.</p>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={() => window.location.reload()}>Refresh</button>
        <button type="button" className="btn secondary small" onClick={() => setUpdateReady(false)}>Later</button>
      </div>
    </div>
  );
}

export function InstallButton({ label }) {
  const [promptEvent, setPromptEvent] = useState(null);
  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setPromptEvent(e);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  if (!promptEvent) return null;
  return (
    <button
      type="button"
      className="btn small install-btn"
      onClick={async () => {
        promptEvent.prompt();
        try { await promptEvent.userChoice; } catch {}
        setPromptEvent(null);
      }}
    >
      {label}
    </button>
  );
}

/* ── Accessibility toolbar: text size + high contrast ────────
   Settings persist in localStorage and apply via <html> data
   attributes + CSS variables in globals.css. */
export function AccessibilityToolbar({ labels }) {
  const [open, setOpen] = useState(false);
  const [fontScale, setFontScale] = useState(100);
  const [contrast, setContrast] = useState(false);
  const [reading, setReading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ht-a11y") || "{}");
      if ([90, 100, 110, 120, 130, 140].includes(saved.fontScale)) setFontScale(saved.fontScale);
      if (saved.contrast) setContrast(true);
      if (saved.reading) setReading(true);
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    document.documentElement.style.fontSize = fontScale === 100 ? "" : `${fontScale}%`;
    document.documentElement.dataset.contrast = contrast ? "high" : "";
    document.documentElement.dataset.reading = reading ? "on" : "";
    try { localStorage.setItem("ht-a11y", JSON.stringify({ fontScale, contrast, reading })); } catch {}
  }, [fontScale, contrast, reading, loaded]);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const reset = () => { setFontScale(100); setContrast(false); setReading(false); };

  return (
    <div className="a11y-toolbar" ref={wrapRef}>
      <button
        type="button"
        className="icon-btn a11y-btn"
        aria-label={labels.accessibility}
        title={labels.accessibility}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
      >
        <span aria-hidden="true" className="a11y-icon">A+</span>
      </button>
      {open && (
        <div className="a11y-panel" role="group" aria-label={labels.accessibility}>
          <p className="a11y-title">{labels.accessibility}</p>
          <div className="a11y-row">
            <span>{labels.fontSize}</span>
            <div className="a11y-font-btns">
              <button type="button" className="btn secondary small" aria-label="A-" onClick={() => setFontScale((s) => Math.max(90, s - 10))}>A-</button>
              <span className="a11y-scale">{fontScale}%</span>
              <button type="button" className="btn secondary small" aria-label="A+" onClick={() => setFontScale((s) => Math.min(140, s + 10))}>A+</button>
            </div>
          </div>
          <label className="a11y-row a11y-check">
            <span>{labels.highContrast}</span>
            <input type="checkbox" checked={contrast} onChange={(e) => setContrast(e.target.checked)} />
          </label>
          <label className="a11y-row a11y-check">
            <span>{labels.readingMode || "Reading mode"}</span>
            <input type="checkbox" checked={reading} onChange={(e) => setReading(e.target.checked)} />
          </label>
          <button type="button" className="btn secondary small a11y-reset" onClick={reset}>
            {labels.clearRecent || "Reset"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Embed code box (tool pages) ───────────────────────────── */
export function EmbedCodeBox({ slug, label }) {
  const [copied, setCopied] = useState(false);
  const origin = typeof window !== "undefined" ? window.location.origin : "https://hamzixtechstudio.dpdns.org";
  const code = `<iframe src="${origin}/embed/${slug}" width="100%" height="560" style="border:0;border-radius:16px" loading="lazy" title="${slug}"></iframe>`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="embed-box">
      <h3>{label}</h3>
      <div className="embed-row">
        <code className="embed-code">{code}</code>
        <button type="button" className="btn secondary small" onClick={copy}>
          {copied ? "✓ Copied!" : "⧉ Copy"}
        </button>
      </div>
    </div>
  );
}

// ── v6: AdSense slot (CLS-safe, env-gated) ────────────────────
// Renders NOTHING unless NEXT_PUBLIC_ADSENSE_ID is set, so layout
// never shifts for visitors before approval. When enabled, the
// reserved min-height prevents content jumping while ads load.
// Placed away from tool buttons to avoid invalid clicks.
export function AdSlot({ slot = "auto", label = "Advertisement" }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_ID;
  const ref = useRef(null);
  useEffect(() => {
    if (!client) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {}
  }, [client]);
  if (!client) return null;
  return (
    <div className="ad-slot" aria-label={label}>
      <span className="ad-slot-label">{label}</span>
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: "block", minHeight: 100 }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}

// ── v6: local star rating + helpful feedback ──────────────────
export function ToolRating({ slug, labels }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [helpful, setHelpful] = useState(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`ht-rating-${slug}`) || "null");
      if (saved) { setRating(saved.rating || 0); setHelpful(saved.helpful ?? null); }
    } catch {}
  }, [slug]);
  const save = (next) => {
    try { localStorage.setItem(`ht-rating-${slug}`, JSON.stringify(next)); } catch {}
  };
  return (
    <div className="tool-rating" aria-label={labels.rate}>
      <span>{labels.rate}</span>
      <span className="rating-stars" role="radiogroup" aria-label={labels.rate}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} / 5`}
            className={`rating-star${(hover || rating) >= n ? " filled" : ""}`}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => { setRating(n); save({ rating: n, helpful }); }}
          >
            ★
          </button>
        ))}
      </span>
      <span className="rating-helpful">
        {labels.helpful}
        <button type="button" className={`btn secondary small${helpful === true ? " active" : ""}`}
          onClick={() => { setHelpful(true); save({ rating, helpful: true }); }}>{labels.yes}</button>
        <button type="button" className={`btn secondary small${helpful === false ? " active" : ""}`}
          onClick={() => { setHelpful(false); save({ rating, helpful: false }); }}>{labels.no}</button>
      </span>
      {(rating > 0 || helpful !== null) && <span className="hint">{labels.thanks}</span>}
    </div>
  );
}

// ── v6: WhatsApp contact float (HamzixTech business) ──────────
export function WhatsAppFloat({ label }) {
  return (
    <a
      className="whatsapp-float"
      href="https://wa.me/923176815009?text=Assalamualaikum%2C%20HamzixTech%20Studio%20se%20rabta%20karna%20hai"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z"/>
      </svg>
    </a>
  );
}

/* ── v7: keyboard shortcuts help (? key) ──────────────────────
   Lightweight modal; opens only when the visitor is not typing
   in a field. No data leaves the browser. */
export function KeyboardShortcutsHelp({ labels }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef(null);
  const returnFocusRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      const target = e.target;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if (e.key === "?" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        returnFocusRef.current = document.activeElement;
        setOpen(true);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) closeRef.current?.focus();
    else returnFocusRef.current?.focus?.();
  }, [open]);

  if (!open) return null;
  const rows = [
    ["Ctrl / ⌘ + K", labels.shortcutPalette],
    ["/", labels.shortcutSearch],
    ["?", labels.shortcutHelp],
    ["Esc", labels.shortcutClose],
  ];
  return (
    <div
      className="palette-overlay shortcuts-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={labels.shortcutsTitle}
      onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
    >
      <div className="palette-box shortcuts-box">
        <div className="shortcuts-head">
          <h2>{labels.shortcutsTitle}</h2>
          <button
            ref={closeRef}
            type="button"
            className="icon-btn"
            aria-label={labels.closeMenu || "Close"}
            onClick={() => setOpen(false)}
          >
            <Icon name="x" size={18} />
          </button>
        </div>
        <ul className="shortcuts-list">
          {rows.map(([keys, text]) => (
            <li key={keys}>
              <kbd>{keys}</kbd>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── v7: first-visit welcome card ────────────────────────────
   Dismissible, stored only as a local flag. Sends nothing
   anywhere. Waits for the cookie choice first so banners never
   stack and the visitor's consent decision comes first. */
export function WelcomeTour({ labels, ctaHref }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let seen = false;
    try { seen = Boolean(localStorage.getItem("ht-welcome-seen")); } catch {}
    if (seen) return undefined;
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      let choice = null;
      try { choice = localStorage.getItem("ht-cookie-choice"); } catch {}
      if (choice) {
        clearInterval(timer);
        setVisible(true);
      } else if (tries > 30) {
        clearInterval(timer); // no choice yet: stay quiet this visit
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const dismiss = () => {
    try { localStorage.setItem("ht-welcome-seen", "1"); } catch {}
    setVisible(false);
  };

  if (!visible) return null;
  return (
    <aside className="welcome-card" role="dialog" aria-label={labels.welcomeTitle}>
      <button
        type="button"
        className="welcome-close"
        aria-label={labels.closeMenu || "Close"}
        onClick={dismiss}
      >
        <Icon name="x" size={16} />
      </button>
      <span className="welcome-icon" aria-hidden="true"><Icon name="sparkles" size={22} /></span>
      <h2>{labels.welcomeTitle}</h2>
      <p>{labels.welcomeText}</p>
      <div className="btn-row">
        <Link className="btn small" href={ctaHref} onClick={dismiss}>{labels.welcomeCta}</Link>
        <button type="button" className="btn secondary small" onClick={dismiss}>{labels.gotIt}</button>
      </div>
    </aside>
  );
}

/* ── v7: reading progress bar (blog guides / articles) ───────
   Transform-only, reserved fixed position: zero layout shift. */
export function ReadingProgress() {
  const barRef = useRef(null);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="reading-progress" aria-hidden="true">
      <span ref={barRef} className="reading-progress-bar" />
    </div>
  );
}
