// ─────────────────────────────────────────────────────────────
// BLOG GUIDES — one complete guide per tool at
// /blog/<tool-slug>-guide (and /ur/blog/... etc.).
// Per-tool example/tips/mistakes live in guides-data-a/b/c/d/e.js.
// ─────────────────────────────────────────────────────────────

import { guidesA } from "./guides-data-a";
import { guidesB } from "./guides-data-b";
import { guidesC } from "./guides-data-c";
import { guidesD } from "./guides-data-d";
import { guidesE } from "./guides-data-e";

export const guideData = { ...guidesA, ...guidesB, ...guidesC, ...guidesD, ...guidesE };

export const GUIDE_PUBLISHED = "2026-12-16";
export const GUIDE_UPDATED = "2026-12-16";

export const guideSlugFor = (toolSlug) => `${toolSlug}-guide`;
export const toolSlugFromGuide = (guideSlug) =>
  guideSlug.endsWith("-guide") ? guideSlug.slice(0, -"-guide".length) : null;

export const getGuideData = (toolSlug) => guideData[toolSlug] || null;

// Rough reading time from the guide's text content.
export function guideReadingMinutes(tool) {
  const data = getGuideData(tool.slug);
  const words = [
    tool.intro,
    data?.audience || "",
    ...(tool.howTo || []),
    ...(tool.features || []),
    data?.example?.title || "",
    data?.example?.input || "",
    data?.example?.output || "",
    data?.example?.note || "",
    ...(data?.tips || []),
    ...(data?.mistakes || []),
    ...(tool.faqs || []).flatMap((f) => [f.q, f.a]),
  ]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(3, Math.round(words / 180));
}

export function formatGuideDate(iso, locale) {
  try {
    return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(`${iso}T00:00:00Z`));
  } catch {
    return iso;
  }
}
