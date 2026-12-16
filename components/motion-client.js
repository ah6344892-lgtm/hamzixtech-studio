"use client";

// Cycle 1 motion system — tiny, dependency-free progressive
// enhancement. Everything here is transform/opacity only, runs
// once per element, and fully respects prefers-reduced-motion.
// Reveal classes are added by JS only, so with JS disabled (or if
// this bundle fails) all content stays visible.

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const REVEAL_SELECTOR = [
  ".tool-card",
  ".category-card",
  ".why-card",
  ".section-head",
  ".faq details",
  ".steps li",
  ".feature-list li",
  ".side-card",
  ".cta-box",
  ".guide-link-banner",
  ".content-block > h2",
  ".guide-body > h2",
  ".prose > h2",
].join(",");

// Cards inside the live search grid are excluded: they re-render on
// every keystroke, so they use a lightweight CSS mount animation
// (.search-grid in globals.css) instead of scroll-reveal.
function isRevealable(el) {
  return !el.closest(".search-grid") && !el.closest(".hero");
}

function staggerDelay(el) {
  const parent = el.parentElement;
  if (!parent) return 0;
  const siblings = Array.from(parent.children).filter((node) =>
    node.matches(REVEAL_SELECTOR)
  );
  const index = siblings.indexOf(el);
  if (index <= 0) return 0;
  return Math.min(index, 7) * 55;
}

export function MotionEnhancer() {
  const pathname = usePathname();

  // Page content fade/slide on first mount + every client navigation.
  useEffect(() => {
    const main = document.getElementById("main-content");
    if (!main) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    main.classList.remove("page-enter");
    // Restart the animation on route change.
    void main.offsetWidth;
    main.classList.add("page-enter");
    const timer = setTimeout(() => main.classList.remove("page-enter"), 700);
    return () => clearTimeout(timer);
  }, [pathname]);

  // Scroll-reveal + header shadow.
  useEffect(() => {
    const header = document.querySelector(".site-header");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        if (header) header.classList.toggle("scrolled", window.scrollY > 8);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || !("IntersectionObserver" in window)) {
      return () => window.removeEventListener("scroll", onScroll);
    }

    const timers = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          io.unobserve(el);
          el.classList.add("is-visible");
          const delay = Number(el.dataset.revealDelay || 0);
          // Remove the reveal classes once finished so hover
          // transforms and sticky positioning behave normally.
          const timer = setTimeout(() => {
            el.classList.remove("reveal-pre", "is-visible");
            delete el.dataset.revealDelay;
            timers.delete(timer);
          }, delay + 800);
          timers.add(timer);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );

    const prepare = (root) => {
      const found = [];
      if (root.nodeType === 1) {
        if (root.matches(REVEAL_SELECTOR)) found.push(root);
        found.push(...root.querySelectorAll(REVEAL_SELECTOR));
      }
      for (const el of found) {
        if (el.dataset.motionSeen || !isRevealable(el)) continue;
        el.dataset.motionSeen = "1";
        const delay = staggerDelay(el);
        el.dataset.revealDelay = String(delay);
        el.style.setProperty("--reveal-delay", `${delay}ms`);
        el.classList.add("reveal-pre");
        io.observe(el);
      }
    };

    prepare(document.body);

    // Pick up cards/sections added later (favorites, recent tools,
    // client-side navigation) without scanning on every keystroke:
    // only added element nodes are inspected.
    const mo = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === 1) prepare(node);
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    const onReducedChange = (event) => {
      if (!event.matches) return;
      document
        .querySelectorAll(".reveal-pre")
        .forEach((el) => el.classList.remove("reveal-pre", "is-visible"));
      io.disconnect();
      mo.disconnect();
    };
    reduced.addEventListener?.("change", onReducedChange);

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      mo.disconnect();
      timers.forEach(clearTimeout);
      reduced.removeEventListener?.("change", onReducedChange);
    };
  }, []);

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
