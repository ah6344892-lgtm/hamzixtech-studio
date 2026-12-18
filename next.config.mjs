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

// Response-header security policy for hosts that support it
// (Vercel here; Cloudflare Pages via public/_headers — keep both in
// sync). The live site is GitHub Pages, which ignores _headers and
// excludes headers() from the static export, so there the enforced
// policy is the meta-delivered CSP + referrer policy in
// app/[locale]/layout.js (same directives, minus frame-ancestors,
// which browsers ignore in a meta policy).
async function headers() {
    // Security headers (v6 hardening, Clarity + meta-CSP sync 2026-12).
    // Same policy as the meta CSP in app/[locale]/layout.js and
    // public/_headers (keep all three in sync), plus frame-ancestors
    // appended per-route below. 'unsafe-inline' (no nonce possible
    // in static export; inline hydration/theme/GA/Clarity scripts)
    // and 'unsafe-eval'/'wasm-unsafe-eval' (FFmpeg/Tesseract/7z wasm)
    // are required; blob: script-src is for the FFmpeg core blob
    // import. connect-src keeps https: because RDAP redirects to
    // arbitrary registry hosts, AI media URLs returned by the Studio
    // API are on uncontrolled hosts, and GA/AdSense/Clarity beacons
    // vary — see layout.js for the enumerated known hosts.
    const csp = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net https://www.googletagmanager.com https://www.google-analytics.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://adservice.google.com https://www.google.com https://www.clarity.ms https://scripts.clarity.ms; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; connect-src 'self' https://hamzixtech-studio-api-v2-pro-github-ready.ah164428565.workers.dev https: blob: data:; worker-src 'self' blob: https://cdn.jsdelivr.net; font-src 'self' data: https://cdn.jsdelivr.net; frame-src 'self' https:; object-src 'none'; base-uri 'self'; form-action 'self' mailto:; upgrade-insecure-requests";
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
