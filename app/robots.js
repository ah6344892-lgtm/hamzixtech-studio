import site from "@/lib/site";

// Static export (Cloudflare Pages) requires this; harmless on Vercel.
export const dynamic = "force-static";

// Generates /robots.txt — allow everything except the API route,
// and point crawlers to the sitemap.
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/embed/", "/*?q="],
      },
      // AI search crawlers are welcome to index and cite our
      // public pages (see /llms.txt). Private paths stay closed.
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Claude-SearchBot", "Google-Extended", "CCBot", "Bytespider", "Amazonbot", "Applebot-Extended", "Meta-ExternalAgent"],
        allow: "/",
        disallow: ["/api/", "/embed/"],
      },
    ],
    sitemap: [`${site.url}/sitemap.xml`, `${site.url}/image-sitemap.xml`],
    // No `host` directive: Bing's robots.txt tester rejects it
    // ("Syntax not understood") and it is not part of the standard.
  };
}
