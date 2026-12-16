// Shared SEO metadata builder: canonical + hreflang alternates
// (en/ur/ar/fr/es + x-default) + OpenGraph/Twitter for every page.

import site from "./site";
import { alternatesFor, localePath, ogLocales } from "./i18n";

// Meta descriptions: Bing/Google ideal is ~150-160 characters.
// Clamp anything longer at a word boundary (no ellipsis), and pad
// very short ones (<70) with a localized free/no-sign-up suffix so
// every page lands in the healthy range in every language.
const DESC_SUFFIX = {
  en: " Free, fast and private at HamzixTech Studio — no sign-up needed.",
  ur: " HamzixTech Studio پر مفت، تیز اور نجی — بغیر سائن اپ کے۔",
  ar: " مجانًا وبسرعة وخصوصية في HamzixTech Studio — بلا تسجيل.",
  fr: " Gratuit, rapide et privé sur HamzixTech Studio — sans inscription.",
  es: " Gratis, rápido y privado en HamzixTech Studio — sin registro.",
  "roman-urdu": " HamzixTech Studio par muft, tez aur niji — baghair sign-up ke.",
};

export function clampMetaDescription(description, locale = "en", max = 160) {
  if (!description) return description;
  let desc = String(description).replace(/\s+/g, " ").trim();
  if (desc.length > max) {
    const cut = desc.slice(0, max);
    const boundary = Math.max(cut.lastIndexOf(" "), cut.lastIndexOf("،"), cut.lastIndexOf("۔"));
    desc = (boundary > 80 ? cut.slice(0, boundary) : cut).replace(/[\s,;:—–-]+$/u, "");
    if (!/[.!?۔]$/.test(desc)) desc += ".";
  }
  if (desc.length < 70) {
    const suffix = DESC_SUFFIX[locale] || DESC_SUFFIX.en;
    if (desc.length + suffix.length <= max) desc += suffix;
  }
  return desc;
}

// path is language-neutral, e.g. "/tools/word-counter" or "/".
export function pageMetadata({ locale, path, title, description, keywords, type = "website", image = "/og-image.png" }) {
  const url = `${site.url}${localePath(locale, path)}`;
  const desc = clampMetaDescription(description, locale);
  return {
    title,
    description: desc,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: localePath(locale, path),
      languages: alternatesFor(path),
    },
    openGraph: {
      title: `${title} | ${site.name}`,
      description: desc,
      url,
      siteName: site.name,
      type,
      locale: ogLocales[locale],
      images: [{ url: image, width: 1200, height: 630, alt: `${title} | ${site.name}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${site.name}`,
      description: desc,
      images: [image],
    },
  };
}

export const absoluteUrl = (locale, path) => `${site.url}${localePath(locale, path)}`;
