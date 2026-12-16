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
  const neutral = pathname.replace(/^\/(ur|ar|fr|es)(?=\/|$)/, "") || "/";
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

export function CookieConsent({ text, accept, decline, policyLabel, policyHref }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem("ht-cookie-choice")) setVisible(true);
    } catch {}
  }, []);

  const choose = (value) => {
    try { localStorage.setItem("ht-cookie-choice", value); } catch {}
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
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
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
      <div className="btn-row">
        <button type="submit" className="btn"><Icon name="mail" size={17} /> {labels.sendMessage}</button>
      </div>
    </form>
  );
}

export function NewsletterForm({ email, labels }) {
  const [value, setValue] = useState("");
  const submit = (e) => {
    e.preventDefault();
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

export function HeaderSearch({ action, label, placeholder }) {
  return (
    <form className="header-search" action={action} method="get" role="search">
      <label className="sr-only" htmlFor="header-search-input">{label}</label>
      <Icon name="search" size={17} />
      <input
        id="header-search-input"
        name="q"
        type="search"
        placeholder={placeholder}
        autoComplete="off"
      />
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
  const neutral = pathname.replace(/^\/(ur|ar|fr|es)(?=\/|$)/, "") || "/";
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
