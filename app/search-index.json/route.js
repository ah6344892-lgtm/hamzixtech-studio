import { categories, tools } from "@/lib/tools";

// Header search + Ctrl+K palette index (/search-index.json).
// Generated at build time from the same tools database as every
// page, so new tools can never go missing from search again
// (v10 bug: the old hand-maintained public/search-index.json
// stayed at 537 tools and hid the 18 AI tools).
export const dynamic = "force-static";

export function GET() {
  const shortCategory = (slug) =>
    (categories.find((c) => c.slug === slug)?.name || "").replace(/ Tools$/, "");
  const index = tools
    .map((tool) => ({
      s: tool.slug,
      n: tool.name,
      c: shortCategory(tool.category),
      k: [tool.name, ...(Array.isArray(tool.keywords) ? tool.keywords : [])]
        .join(" ")
        .toLowerCase(),
    }))
    .sort((a, b) => a.n.localeCompare(b.n));
  return Response.json(index);
}
