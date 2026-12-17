/** @type {import('next').NextConfig} */
// Dual deploy: Vercel (default) and Cloudflare Pages.
// Cloudflare Pages sets CF_PAGES=1 automatically; there we use a
// fully static export (unlimited free bandwidth) and security
// headers come from public/_headers instead of headers() below.
// scripts/build.mjs runs the Cloudflare postbuild step that copies
// the English /en tree to the site root (middleware cannot run on
// a static host, so root URLs are real files there).
const isCloudflare = process.env.CF_PAGES === "1" || process.env.STATIC_EXPORT === "1";

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(isCloudflare ? { output: "export" } : { headers, redirects }),
};

// Permanent move to the new domain: only the old Vercel host
// redirects (path preserved); Cloudflare/new domain/localhost
// never match the host condition. Explicit 301 (not
// permanent:true, which Next serves as 308) so Google's
// Change of Address 301-redirect validation passes.
async function redirects() {
  return [
    {
      source: "/:path*",
      has: [{ type: "host", value: "hamzixtech-studio.vercel.app" }],
      destination: "https://hamzixtechstudio.dpdns.org/:path*",
      statusCode: 301,
    },
  ];
}

// Vercel-only security headers. On Cloudflare Pages the same headers
// are served from public/_headers (keep both in sync).
async function headers() {
    // Security headers (v6 hardening). CSP is ENFORCED with an
    // allowlist covering everything the site legitimately uses:
    // AOS + Tesseract + FFmpeg core from jsDelivr (pinned versions),
    // Google Analytics/AdSense (only load when the owner sets the
    // env IDs), free public APIs over HTTPS (prayer times, DNS,
    // currency), blob/data for in-browser file processing, and
    // wasm ('unsafe-eval' is required by FFmpeg/Tesseract wasm).
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' https://cdn.jsdelivr.net https://www.googletagmanager.com https://www.google-analytics.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://adservice.google.com https://www.google.com",
      "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
      "img-src 'self' data: blob: https:",
      "media-src 'self' data: blob:",
      "connect-src 'self' https://hamzixtech-studio-api-v2-pro-github-ready.ah164428565.workers.dev https: blob: data:",
      "worker-src 'self' blob:",
      "font-src 'self' data:",
      "frame-src https: https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://pagead2.googlesyndication.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self' mailto:",
      "upgrade-insecure-requests",
    ].join("; ");
    const base = [
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value:
          "camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()",
      },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
      { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
    ];
    return [
      {
        // Embed widgets may be framed by other sites (that is
        // their purpose); everything else is frame-protected.
        source: "/(.*)",
        headers: [
          ...base,
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: `${csp}; frame-ancestors 'self'` },
        ],
      },
      {
        source: "/embed/(.*)",
        headers: [{ key: "Content-Security-Policy", value: `${csp}; frame-ancestors *` }],
      },
      {
        source: "/(ur|ar|fr|es|roman-urdu)/embed/(.*)",
        headers: [{ key: "Content-Security-Policy", value: `${csp}; frame-ancestors *` }],
      },
      {
        // Long-cache static assets (icons, workers, images).
        source: "/icons/(.*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/(favicon.svg|logo.svg|og-image.png|pdf.worker.min.mjs|gif.worker.js)",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      },
    ];
}

export default nextConfig;
