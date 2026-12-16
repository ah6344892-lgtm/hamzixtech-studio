import site from "@/lib/site";
import { categories, tools } from "@/lib/tools";
import { locales, localePath, alternatesFor } from "@/lib/i18n";
import { guideSlugFor, GUIDE_UPDATED } from "@/lib/guides";
import { staticSlugs } from "@/lib/pages-content";
import { articles } from "@/lib/articles";
import { hubFormats } from "@/lib/converters-v8";

// Static export (Cloudflare Pages) requires this; harmless on Vercel.
export const dynamic = "force-static";

// /sitemap.xml with every page in every language (en/ur/ar/fr/es),
// each with hreflang alternates — so Google can index every tool,
// guide, category and static page separately in each language.
export default function sitemap() {
  const now = new Date(`${GUIDE_UPDATED}T00:00:00Z`);

  const entriesFor = (path, priority, changeFrequency = "weekly") => {
    const languages = {};
    for (const [code, href] of Object.entries(alternatesFor(path))) {
      languages[code] = `${site.url}${href}`;
    }
    return locales.map((locale) => ({
      url: `${site.url}${localePath(locale, path)}`,
      lastModified: now,
      changeFrequency,
      priority,
      alternates: { languages },
    }));
  };

  return [
    ...entriesFor("/", 1.0, "daily"),
    ...entriesFor("/blog", 0.9, "weekly"),
    ...entriesFor("/convert", 0.9, "weekly"),
    ...hubFormats.flatMap((f) => entriesFor(`/convert/${f}-converter`, 0.85)),
    ...categories.flatMap((c) => entriesFor(`/category/${c.slug}`, 0.8)),
    ...tools.flatMap((tool) => entriesFor(`/tools/${tool.slug}`, 0.9)),
    ...tools.flatMap((tool) => entriesFor(`/blog/${guideSlugFor(tool.slug)}`, 0.85)),
    ...articles.map((a) => ({
      url: `${site.url}/blog/${a.slug}`,
      lastModified: new Date(`${a.date}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 0.8,
    })),
    ...staticSlugs.flatMap((slug) =>
      entriesFor(`/${slug}`, slug === "contact" || slug === "about" ? 0.5 : 0.35, "monthly")
    ),
  ];
}
