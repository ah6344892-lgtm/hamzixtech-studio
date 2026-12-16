import site from "@/lib/site";
import { tools } from "@/lib/tools";
import { guideSlugFor, GUIDE_PUBLISHED } from "@/lib/guides";
import { articles } from "@/lib/articles";

// RSS feed of all blog guides (/feed.xml). Static, generated at
// build time from the same data as the blog — no server cost.
export const dynamic = "force-static";

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function GET() {
  const pubDate = new Date(`${GUIDE_PUBLISHED}T00:00:00Z`).toUTCString();
  const articleItems = articles
    .map((a) => {
      const link = `${site.url}/blog/${a.slug}`;
      return `    <item>
      <title>${esc(a.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${esc(a.desc)}</description>
      <pubDate>${new Date(`${a.date}T00:00:00Z`).toUTCString()}</pubDate>
    </item>`;
    })
    .join("\n");
  const items = tools
    .map((tool) => {
      const link = `${site.url}/blog/${guideSlugFor(tool.slug)}`;
      return `    <item>
      <title>${esc(tool.name)} — Complete Guide</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${esc(tool.shortDesc)}</description>
      <pubDate>${pubDate}</pubDate>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(site.name)} — Blog &amp; Guides</title>
    <link>${site.url}/blog</link>
    <description>Complete step-by-step guides for every free tool on ${esc(site.name)}.</description>
    <language>en</language>
    <atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml" />
${articleItems}
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
