import site from "@/lib/site";
import { tools } from "@/lib/tools";

// Image sitemap: each tool page with its share image, so Google
// Images can index tool visuals. Static, generated at build.
export const dynamic = "force-static";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function GET() {
  const urls = tools
    .map(
      (tool) => `  <url>
    <loc>${site.url}/tools/${tool.slug}</loc>
    <image:image>
      <image:loc>${site.url}/tools/${tool.slug}/opengraph-image</image:loc>
      <image:title>${esc(tool.name)} — ${esc(site.name)}</image:title>
      <image:caption>${esc(tool.shortDesc)}</image:caption>
    </image:image>
  </url>`
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${site.url}/</loc>
    <image:image>
      <image:loc>${site.url}/og-image.png</image:loc>
      <image:title>${esc(site.name)}</image:title>
    </image:image>
  </url>
${urls}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
