"use client";

// Small client-side UI pieces: theme toggle, language switcher,
// cookie consent, back-to-top, share buttons, contact and
// newsletter forms. All state stays in the visitor's browser.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeNames, localePath } from "@/lib/i18n";
import { Icon } from "./icons";

export function ThemeToggle({ darkLabel, lightLabel }) {
  const [theme, setTheme] = useState(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || "light");
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    // Briefly enable colour transitions so the theme change is a
    // smooth cross-fade instead of a hard flash (skipped entirely
    // for reduced-motion visitors; class removed right after).
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      root.classList.add("theme-animating");
      setTimeout(() => root.classList.remove("theme-animating"), 480);
    }
    root.dataset.theme = next;
    try { localStorage.setItem("ht-theme", next); } catch {}
    setTheme(next);
  };

  const isDark = theme === "dark";
  return (
    <button
      type="button"
      className="icon-btn theme-toggle"
      onClick={toggle}
      aria-label={isDark ? lightLabel : darkLabel}
      title={isDark ? lightLabel : darkLabel}
    >
      <span className="theme-icon" key={isDark ? "sun" : "moon"} aria-hidden="true">
        <Icon name={isDark ? "sun" : "moon"} size={20} />
      </span>
    </button>
  );
}

export function LanguageSwitcher({ locale, label }) {
  const pathname = usePathname() || "/";
  // Strip any locale prefix to get the language-neutral path.
  const neutral = pathname.replace(/^\/(ur|ar|fr|es|roman-urdu)(?=\/|$)/, "") || "/";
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
  const neutral = pathname.replace(/^\/(ur|ar|fr|es|roman-urdu)(?=\/|$)/, "") || "/";
  return (
    <div className="mobile-lang-block">
      <span className="mobile-lang-title"><Icon name="globe" size={17} /> {label}</span>
      <div className="mobile-lang-grid" role="list">
        {locales.map((code) => (
          <Link
            key={code}
            role="listitem"
            href={localePath(code, neutral)}
            hrefLang={code}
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
      const message = event.detail?.message || "";
      if (!message) return;
      clearTimeout(leaveTimer);
      clearTimeout(removeTimer);
      // New id per toast so the slide-in + progress animations
      // restart even when the same message repeats.
      setToast({ message, id: Date.now() + Math.random(), leaving: false });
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
      className={`toast${toast.leaving ? " toast-leaving" : ""}`}
      role="status"
      aria-live="polite"
    >
      <Icon name="check" size={16} /> {toast.message}
      <span className="toast-progress" aria-hidden="true" />
    </div>
  );
}

export function HeaderSearch({ action, label, placeholder, locale = "en" }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(null);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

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

  const q = query.trim().toLowerCase();
  const results = q && index
    ? index
        .filter((t) => t.n.toLowerCase().includes(q) || t.k.includes(q))
        .slice(0, 7)
    : [];

  return (
    <form
      className="header-search"
      action={action}
      method="get"
      role="search"
      ref={boxRef}
      onSubmit={() => setOpen(false)}
    >
      <label className="sr-only" htmlFor="header-search-input">{label}</label>
      <Icon name="search" size={17} />
      <input
        id="header-search-input"
        name="q"
        type="search"
        placeholder={placeholder}
        autoComplete="off"
        value={query}
        onFocus={() => { loadIndex(); setOpen(true); }}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
        aria-expanded={open && results.length > 0}
        aria-controls="header-search-results"
      />
      {open && results.length > 0 && (
        <div className="header-search-results" id="header-search-results" role="listbox" aria-label={label}>
          {results.map((t) => (
            <Link
              key={t.s}
              href={localePath(locale, `/tools/${t.s}`)}
              role="option"
              aria-selected="false"
              onClick={() => setOpen(false)}
            >
              <span className="hsr-name">{t.n}</span>
              <span className="hsr-cat">{t.c}</span>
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


export function MobileBottomNav({ locale = "en", labels }) {
  const pathname = usePathname() || "/";
  const navRef = useRef(null);
  const [indicator, setIndicator] = useState(null);
  const lp = (path) => localePath(locale, path);
  const neutral = pathname.replace(/^\/(ur|ar|fr|es|roman-urdu)(?=\/|$)/, "") || "/";
  const items = [
    { key: "home", icon: "home", label: labels.home, href: lp("/"), active: neutral === "/" },
    { key: "search", icon: "search", label: labels.search, href: `${lp("/")}#tool-search`, active: false },
    { key: "categories", icon: "grid", label: labels.categories, href: `${lp("/")}#browse-categories`, active: neutral.startsWith("/category") },
    { key: "blog", icon: "book", label: labels.blog, href: lp("/blog"), active: neutral.startsWith("/blog") },
    { key: "favorites", icon: "heart", label: labels.favorites, href: `${lp("/")}#favorite-tools`, active: false },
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
  }, [pathname]);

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
      {items.map((item) => (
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
      ))}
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
      title={label}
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
  const inputRef = useRef(null);

  const loadIndex = () => {
    if (index) return;
    fetch("/search-index.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setIndex(Array.isArray(data) ? data : []))
      .catch(() => setIndex([]));
  };

  useEffect(() => {
    const openPalette = () => {
      loadIndex();
      try {
        const list = JSON.parse(localStorage.getItem("ht-recent-tools") || "[]");
        setRecent(Array.isArray(list) ? list.filter((x) => typeof x === "string") : []);
      } catch { setRecent([]); }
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
    if (open) {
      inputRef.current?.focus();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const bySlug = new Map((index || []).map((t) => [t.s, t]));
  const recentTools = recent.map((s) => bySlug.get(s)).filter(Boolean).slice(0, 6);
  const results = q
    ? (index || []).filter((t) => t.n.toLowerCase().includes(q) || t.k.includes(q)).slice(0, 12)
    : recentTools;
  const go = (tool) => {
    setOpen(false);
    if (tool) window.location.href = localePath(locale, `/tools/${tool.s}`);
  };
  const onInputKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); go(results[active]); }
    else if (e.key === "Escape") setOpen(false);
  };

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
            onChange={(e) => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={onInputKey}
          />
          <kbd>Esc</kbd>
        </div>
        {!q && recentTools.length > 0 && <p className="palette-heading">{labels.recent}</p>}
        <div className="palette-results" role="listbox" aria-label={labels.label}>
          {results.map((tool, i) => (
            <button
              key={tool.s}
              type="button"
              role="option"
              aria-selected={i === active}
              className={`palette-item${i === active ? " active" : ""}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(tool)}
            >
              <span className="hsr-name">{tool.n}</span>
              <span className="hsr-cat">{tool.c}</span>
            </button>
          ))}
          {q && index && results.length === 0 && (
            <p className="palette-empty">{labels.noResults.replace("{query}", query)}</p>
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

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ht-a11y") || "{}");
      if (saved.fontScale) setFontScale(saved.fontScale);
      if (saved.contrast) setContrast(true);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.style.fontSize = fontScale === 100 ? "" : `${fontScale}%`;
    document.documentElement.dataset.contrast = contrast ? "high" : "";
    try { localStorage.setItem("ht-a11y", JSON.stringify({ fontScale, contrast })); } catch {}
  }, [fontScale, contrast]);

  return (
    <div className="a11y-toolbar">
      <button
        type="button"
        className="icon-btn a11y-btn"
        aria-label={labels.accessibility}
        title={labels.accessibility}
        aria-expanded={open}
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
        </div>
      )}
    </div>
  );
}

/* ── Embed code box (tool pages) ───────────────────────────── */
export function EmbedCodeBox({ slug, label }) {
  const [copied, setCopied] = useState(false);
  const origin = typeof window !== "undefined" ? window.location.origin : "https://hamzixtech-studio.vercel.app";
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
