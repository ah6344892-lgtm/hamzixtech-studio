import site from "@/lib/site";

// Sitemap index pointing at the main sitemap and image sitemap.
// Submit /sitemap.xml in Search Console; this index is a bonus.
export const dynamic = "force-static";

export function GET() {
  const now = new Date().toISOString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${site.url}/sitemap.xml</loc><lastmod>${now}</lastmod></sitemap>
  <sitemap><loc>${site.url}/image-sitemap.xml</loc><lastmod>${now}</lastmod></sitemap>
</sitemapindex>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
