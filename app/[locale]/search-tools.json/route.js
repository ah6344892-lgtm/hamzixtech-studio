import { tools } from "@/lib/tools";
import { locales, localizedTool } from "@/lib/i18n";

// Per-locale homepage search data as a static JSON file, fetched
// on demand (search focus / category tap) instead of embedding
// all 555 tool tuples twice in the homepage HTML/RSC payload
// (HomeSearch + PersonalToolSections). Same tuple shape as
// lib/tool-search-data.js expects. Same-origin, so CSP-safe;
// the service worker stale-while-revalidates .json, so repeat
// visits and offline search keep working.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const NEW_SLUGS = new Set(tools.slice(-24).map((tool) => tool.slug));

export async function GET(_request, { params }) {
  const { locale } = await params;
  const tuples = tools.map((tool) => {
    const local = localizedTool(tool, locale);
    return [
      tool.slug,
      local.name,
      local.desc,
      tool.category,
      tool.keywords.slice(0, 3).join(" "),
      local.name !== tool.name ? tool.name : "",
      NEW_SLUGS.has(tool.slug) ? 1 : 0,
    ];
  });
  return Response.json(tuples);
}
