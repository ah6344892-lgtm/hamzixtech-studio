// Shared SEO metadata builder: canonical + hreflang alternates
// (en/ur/ar/fr/es + x-default) + OpenGraph/Twitter for every page.

import site from "./site";
import { alternatesFor, localePath, ogLocales } from "./i18n";

// path is language-neutral, e.g. "/tools/word-counter" or "/".
export function pageMetadata({ locale, path, title, description, keywords, type = "website", image = "/og-image.png" }) {
  const url = `${site.url}${localePath(locale, path)}`;
  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: localePath(locale, path),
      languages: alternatesFor(path),
    },
    openGraph: {
      title: `${title} | ${site.name}`,
      description,
      url,
      siteName: site.name,
      type,
      locale: ogLocales[locale],
      images: [{ url: image, width: 1200, height: 630, alt: `${title} | ${site.name}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${site.name}`,
      description,
      images: [image],
    },
  };
}

export const absoluteUrl = (locale, path) => `${site.url}${localePath(locale, path)}`;
