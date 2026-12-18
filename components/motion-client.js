"use client";

// Motion system: AOS (Animate On Scroll) via CDN + header shadow
// + page-enter. Safety first: AOS CSS hides [data-aos] elements,
// so globals.css forces them visible until JS adds .aos-ready to
// <html> right before AOS.init(). If the CDN fails, JS is off, or
// the visitor prefers reduced motion, .aos-ready is never added
// and every section stays fully visible — never a blank page.

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const AOS_JS = "https://cdn.jsdelivr.net/npm/aos@2.3.4/dist/aos.js";
const AOS_JS_SRI = "sha384-n1AULnKdMJlK1oQCLNDL9qZsDgXtH6jRYFCpBtWFc+a9Yve0KSoMn575rk755NJZ";

// Elements that receive data-aos (assigned by JS so search-grid
// cards, which re-render per keystroke, can be excluded).
const AOS_GROUPS = [
  { selector: ".section-head", animation: "fade-up" },
  { selector: ".tool-card, .category-card, .why-card, .blog-card", animation: "fade-up", stagger: true },
  { selector: ".hero-stats", animation: "zoom-in" },
  { selector: ".footer-grid > *", animation: "fade-up", stagger: true },
  { selector: ".faq details, .steps li, .feature-list li, .side-card, .cta-box, .guide-link-banner", animation: "fade-up" },
  { selector: ".content-block > h2, .guide-body > h2, .prose > h2", animation: "fade-up" },
];

function assignAosAttributes() {
  for (const group of AOS_GROUPS) {
    document.querySelectorAll(group.selector).forEach((el, i) => {
      if (el.hasAttribute("data-aos")) return;
      if (el.closest(".search-grid") || el.closest(".hero") || el.closest(".category-bar")) return;
      el.setAttribute("data-aos", group.animation);
      if (group.stagger) {
        const siblings = el.parentElement
          ? Array.from(el.parentElement.children).filter((n) => n.matches(group.selector))
          : [];
        const index = Math.max(0, siblings.indexOf(el));
        el.setAttribute("data-aos-delay", String(Math.min(index, 7) * 60));
      }
    });
  }
}

let aosPromise = null;
function loadAos() {
  if (window.AOS) return Promise.resolve(window.AOS);
  if (aosPromise) return aosPromise;
  aosPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = AOS_JS;
    script.integrity = AOS_JS_SRI;
    script.crossOrigin = "anonymous";
    script.async = true;
    script.onload = () => (window.AOS ? resolve(window.AOS) : reject(new Error("AOS missing")));
    script.onerror = () => reject(new Error("AOS CDN failed"));
    document.head.appendChild(script);
  });
  return aosPromise;
}

export function MotionEnhancer() {
  const pathname = usePathname();
  const aosReady = useRef(false);

  // Page content fade/slide on first mount + every client navigation.
  useEffect(() => {
    const main = document.getElementById("main-content");
    if (!main) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    main.classList.remove("page-enter");
    void main.offsetWidth;
    main.classList.add("page-enter");
    const timer = setTimeout(() => main.classList.remove("page-enter"), 700);
    return () => clearTimeout(timer);
  }, [pathname]);

  // Header shadow + compact state on scroll (transform/opacity
  // only in CSS, so the sticky header never shifts layout).
  useEffect(() => {
    const header = document.querySelector(".site-header");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        if (header) {
          header.classList.toggle("scrolled", window.scrollY > 8);
          header.classList.toggle("compact", window.scrollY > 160);
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // AOS init + refresh on route change, with hard fallback.
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("aos-off");
      return undefined;
    }
    let cancelled = false;
    // Fallback: if AOS is not running shortly, force everything
    // visible (globals.css .aos-fallback override).
    const fallbackTimer = setTimeout(() => {
      if (!aosReady.current) root.classList.add("aos-fallback");
    }, 3000);

    assignAosAttributes();
    loadAos()
      .then((AOS) => {
        if (cancelled) return;
        root.classList.remove("aos-fallback");
        root.classList.add("aos-ready");
        if (!aosReady.current) {
          AOS.init({
            duration: 700,
            easing: "ease-out-cubic",
            once: true,
            offset: 80,
            mirror: false,
            disable: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          });
          aosReady.current = true;
        } else {
          // New page elements after client navigation.
          AOS.refreshHard();
        }
        clearTimeout(fallbackTimer);
      })
      .catch(() => {
        root.classList.remove("aos-ready");
        root.classList.add("aos-fallback");
        clearTimeout(fallbackTimer);
      });

    return () => {
      cancelled = true;
      clearTimeout(fallbackTimer);
    };
  }, [pathname]);

  return null;
}

// Animated hero stats. Server renders the final values (correct
// with no JS and for screen readers via aria-label); on mount the
// numbers count up once when scrolled into view. Reduced motion
// keeps the final values immediately.
export function HeroStats({ items }) {
  const wrapRef = useRef(null);
  const valueRefs = useRef([]);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const nodes = valueRefs.current.filter(Boolean);
    if (!nodes.length) return undefined;

    const setValue = (node, item, value) => {
      node.textContent = `${Math.round(value)}${item.suffix || ""}`;
    };
    // Start from zero before first paint after hydration so the
    // count-up does not flash the final value first.
    nodes.forEach((node, i) => setValue(node, items[i], 0));

    let raf = 0;
    let started = false;
    const animate = () => {
      if (started) return;
      started = true;
      const duration = 1300;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        nodes.forEach((node, i) => setValue(node, items[i], items[i].value * eased));
        if (progress < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    if (!("IntersectionObserver" in window)) {
      animate();
      return () => cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          io.disconnect();
          animate();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(wrap);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      // Never leave a half-counted value behind.
      nodes.forEach((node, i) => setValue(node, items[i], items[i].value));
    };
  }, [items]);

  const summary = items
    .map((item) => `${item.value}${item.suffix || ""} ${item.label}`)
    .join(", ");

  return (
    <div className="hero-stats hero-enter" style={{ "--enter-delay": "340ms" }} ref={wrapRef} role="group" aria-label={summary}>
      {items.map((item, i) => (
        <span className="stat-item" key={item.label} aria-hidden="true">
          <strong
            ref={(node) => {
              valueRefs.current[i] = node;
            }}
          >
            {item.value}
            {item.suffix || ""}
          </strong>
          <span className="stat-label">{item.label}</span>
        </span>
      ))}
    </div>
  );
}

// Guide TOC scrollspy: highlights the section currently being read.
// Pure class toggling via IntersectionObserver (no animation of its
// own, so reduced-motion visitors are unaffected); with JS disabled
// the TOC simply has no active state, exactly as before.
export function TocScrollSpy() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const links = Array.from(
      document.querySelectorAll('.toc-card a[href^="#"]')
    );
    if (!links.length) return undefined;
    const byId = new Map();
    for (const link of links) {
      const id = decodeURIComponent(link.getAttribute("href").slice(1));
      const heading = document.getElementById(id);
      if (heading) byId.set(id, { link, heading });
    }
    if (!byId.size) return undefined;

    const setActive = (id) => {
      for (const [key, { link }] of byId) {
        const active = key === id;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    };
    // A heading counts as "current" once it enters the top slice of
    // the viewport; the last one to cross wins, matching reading order.
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-12% 0px -72% 0px", threshold: 0 }
    );
    for (const { heading } of byId.values()) io.observe(heading);

    const onClick = (event) => {
      const id = decodeURIComponent(
        event.currentTarget.getAttribute("href").slice(1)
      );
      setActive(id);
    };
    for (const { link } of byId.values()) link.addEventListener("click", onClick);
    return () => {
      io.disconnect();
      for (const { link } of byId.values()) {
        link.removeEventListener("click", onClick);
        link.classList.remove("active");
        link.removeAttribute("aria-current");
      }
    };
  }, []);
  return null;
}
