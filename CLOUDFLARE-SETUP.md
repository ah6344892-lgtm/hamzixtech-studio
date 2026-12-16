# Cloudflare Pages — tiny checklist

Same repo deploys to BOTH Vercel and Cloudflare Pages.
Vercel: nothing changes. Cloudflare: static export (CF_PAGES=1 is
set automatically there), security headers from `public/_headers`.

Cloudflare dashboard → Workers & Pages → Create → Pages →
Connect to Git → pick this repo, then:

- Production branch: `main`
- Build command: `npm run build`
- Build output directory: `out`
- Environment variables (Production):
  - `NEXT_PUBLIC_SITE_URL` = the new pages.dev / custom domain URL
  - `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`,
    `NEXT_PUBLIC_BING_SITE_VERIFICATION` (same values as Vercel)

Deploy. Keep Vercel live until Cloudflare is verified, then point
the old vercel.app site / Search Console Change of Address over.
