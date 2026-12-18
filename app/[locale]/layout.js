import "../globals.css";
import localFont from "next/font/local";

// Self-hosted fonts (app/fonts/*.woff2) — build never depends on
// Google Fonts network access, which fails on some builders.
const inter = localFont({ src: [{ path: "../fonts/inter-400.woff2", weight: "400", style: "normal" }, { path: "../fonts/inter-500.woff2", weight: "500", style: "normal" }, { path: "../fonts/inter-600.woff2", weight: "600", style: "normal" }, { path: "../fonts/inter-700.woff2", weight: "700", style: "normal" }, { path: "../fonts/inter-800.woff2", weight: "800", style: "normal" }], variable: "--font-inter", display: "swap", preload: false });
const jakarta = localFont({ src: [{ path: "../fonts/jakarta-600.woff2", weight: "600", style: "normal" }, { path: "../fonts/jakarta-700.woff2", weight: "700", style: "normal" }, { path: "../fonts/jakarta-800.woff2", weight: "800", style: "normal" }], variable: "--font-display", display: "swap" });
const nastaliq = localFont({ src: [{ path: "../fonts/nastaliq-400.woff2", weight: "400", style: "normal" }, { path: "../fonts/nastaliq-500.woff2", weight: "500", style: "normal" }, { path: "../fonts/nastaliq-600.woff2", weight: "600", style: "normal" }, { path: "../fonts/nastaliq-700.woff2", weight: "700", style: "normal" }], variable: "--font-urdu", display: "swap", preload: false });
const plexArabic = localFont({ src: [{ path: "../fonts/plex-arabic-400.woff2", weight: "400", style: "normal" }, { path: "../fonts/plex-arabic-500.woff2", weight: "500", style: "normal" }, { path: "../fonts/plex-arabic-600.woff2", weight: "600", style: "normal" }, { path: "../fonts/plex-arabic-700.woff2", weight: "700", style: "normal" }], variable: "--font-arabic", display: "swap", preload: false });
const jetbrains = localFont({ src: [{ path: "../fonts/jetbrains-400.woff2", weight: "400", style: "normal" }, { path: "../fonts/jetbrains-600.woff2", weight: "600", style: "normal" }], variable: "--font-mono", display: "swap", preload: false });
const fontClasses = [inter.variable, jakarta.variable, nastaliq.variable, plexArabic.variable, jetbrains.variable].join(" ");
import site from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AccessibilityToolbar, BackToTop, CommandPalette, CookieConsent, KeyboardShortcutsHelp, MobileBottomNav, PwaRegister, ToastHost, WelcomeTour, WhatsAppFloat } from "@/components/ui-client";
import { tools } from "@/lib/tools";
import { fill } from "@/lib/i18n";
import { MotionEnhancer } from "@/components/motion-client";
import { dirFor, getUi, isLocale, langTagFor, localePath, locales, ogLocales } from "@/lib/i18n";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return {
    metadataBase: new URL(site.url),
    title: { default: `${site.name} — ${site.tagline}` },
    description: site.description,
    authors: [{ name: site.name }],
    creator: site.name,
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: `${site.name} — ${site.tagline}`,
      description: site.description,
      url: `${site.url}${localePath(locale, "/")}`,
      locale: ogLocales[locale] || "en_US",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: site.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${site.name} — ${site.tagline}`,
      description: site.description,
      images: ["/og-image.png"],
    },
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
        { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: "/icons/apple-touch-icon.png",
    },
    manifest: "/manifest.webmanifest",
    verification: {
      ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
        ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
        : {}),
      ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } }
        : {}),
    },
  };
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#4f46e5" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e1c" },
  ],
};

// Content Security Policy delivered via <meta> — the ONLY CSP
// mechanism that works on GitHub Pages (static hosting ignores
// public/_headers, and next.config headers() is excluded from the
// static export). Keep in sync with next.config.mjs headers() and
// public/_headers, which add frame-ancestors on hosts that support
// response headers; frame-ancestors/report-uri/sandbox are ignored
// in a meta-delivered policy, so they are deliberately omitted here.
// 'unsafe-inline' is required: static export has no per-request
// nonce, and Next hydration + theme/GA/Clarity bootstraps are inline.
// 'unsafe-eval'/'wasm-unsafe-eval' are required by the in-browser
// wasm engines (FFmpeg/Tesseract/7z); blob: script-src lets FFmpeg
// import its core from a blob URL inside its worker.
// connect-src keeps https: on purpose — narrowing it would break
// live tools: RDAP lookups redirect from rdap.org to arbitrary
// registry hosts, AI image/audio download URLs come back from the
// Studio API on hosts we do not control, and GA/AdSense/Clarity
// beacons use varying Google/Microsoft hosts. Known connect hosts
// in code: Studio API (workers.dev), cdn.jsdelivr.net (FFmpeg core,
// Tesseract worker/core, DejaVu font), tessdata.projectnaptha.com
// (OCR language data), api.allorigins.win (user-URL proxy for SEO
// checkers), dns.google, rdap.org, api.ipify.org, api64.ipify.org,
// api.datamuse.com, api.dictionaryapi.dev, api.mymemory.translated.net,
// api.frankfurter.app, api.aladhan.com, api.certspotter.com,
// api.pwnedpasswords.com, plus GA/AdSense/Clarity endpoints.
const CONTENT_SECURITY_POLICY =
  "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net https://www.googletagmanager.com https://www.google-analytics.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://adservice.google.com https://www.google.com https://www.clarity.ms https://scripts.clarity.ms; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; connect-src 'self' https://hamzixtech-studio-api-v2-pro-github-ready.ah164428565.workers.dev https: blob: data:; worker-src 'self' blob: https://cdn.jsdelivr.net; font-src 'self' data: https://cdn.jsdelivr.net; frame-src 'self' https:; object-src 'none'; base-uri 'self'; form-action 'self' mailto:; upgrade-insecure-requests";

// Runs before first paint: applies saved theme (or the device
// preference) so there is no flash of the wrong theme.
const themeScript = `(function(){try{var t=localStorage.getItem("ht-theme");if(t!=="dark"&&t!=="light"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;var a=JSON.parse(localStorage.getItem("ht-a11y")||"{}");if(a.fontScale&&a.fontScale!==100){document.documentElement.style.fontSize=a.fontScale+"%";}if(a.contrast){document.documentElement.dataset.contrast="high";}if(a.reading){document.documentElement.dataset.reading="on";}}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getUi(locale);

  // GA Measurement ID is public; fallback keeps Analytics working
  // even if a host's build variables are not set (Cloudflare).
  const gaId = process.env.NEXT_PUBLIC_GA_ID || "G-P8WTMLE2L4";
  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID;
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: site.name,
      url: site.url,
      description: site.description,
      inLanguage: locales,
      potentialAction: {
        "@type": "SearchAction",
        target: `${site.url}/?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: site.name,
      url: site.url,
      logo: `${site.url}/icons/icon-512.png`,
      email: site.email,
      telephone: "+92-317-6815009",
      address: { "@type": "PostalAddress", addressLocality: "Taunsa", addressCountry: "PK" },
      contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: site.email, telephone: "+92-317-6815009", availableLanguage: ["en", "ur"] },
      sameAs: ["https://www.facebook.com/122119108139481485"],
    },
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: "HamzixTech",
      description: "Software company in Taunsa, Pakistan: web development, AI and custom software (React, Laravel, full-stack).",
      url: site.url,
      logo: `${site.url}/icons/icon-512.png`,
      email: site.email,
      telephone: "+92-317-6815009",
      address: { "@type": "PostalAddress", addressLocality: "Taunsa", addressCountry: "PK" },
      sameAs: ["https://www.facebook.com/122119108139481485"],
    },
  ];

  return (
    <html lang={langTagFor(locale)} dir={dirFor(locale)} className={fontClasses} suppressHydrationWarning>
      <head>
        {/* CSP + referrer policy first, before any script/style they
            govern. Meta delivery is what GitHub Pages enforces. */}
        <meta httpEquiv="Content-Security-Policy" content={CONTENT_SECURITY_POLICY} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* AOS (Animate On Scroll) — boss-requested CDN animation.
            Safety: globals.css keeps [data-aos] visible until JS
            adds .aos-ready right before AOS.init(), so a CDN or JS
            failure can never blank the page. */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        {/* AOS CSS loads non-blocking (print media, swapped to all
            on load): animations are decoration, content is visible
            without it, so it must not delay first paint/LCP. */}
        <link rel="stylesheet" media="print" href="https://cdn.jsdelivr.net/npm/aos@2.3.4/dist/aos.css" integrity="sha384-/rJKQnzOkEo+daG0jMjU1IwwY9unxt1NBw3Ef2fmOJ3PW/TfAg2KXVoWwMZQZtw9" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: `(function(){var l=document.querySelector('link[href*="aos.css"]');if(l){l.addEventListener("load",function(){l.media="all";});if(l.sheet)l.media="all";}})();` }} />
        <noscript><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/aos@2.3.4/dist/aos.css" integrity="sha384-/rJKQnzOkEo+daG0jMjU1IwwY9unxt1NBw3Ef2fmOJ3PW/TfAg2KXVoWwMZQZtw9" crossOrigin="anonymous" /><style>{`[data-aos]{opacity:1!important;transform:none!important}`}</style></noscript>
        <link rel="alternate" type="application/rss+xml" title={`${site.name} — Blog & Guides`} href="/feed.xml" />
        {(gaId || adsenseId) ? (
          <script
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}try{var c=localStorage.getItem("ht-cookie-choice");var g=c==="accepted"?"granted":"denied";gtag("consent","default",{ad_storage:g,ad_user_data:g,ad_personalization:g,analytics_storage:g,wait_for_update:500});}catch(e){gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",wait_for_update:500});}`,
            }}
          />
        ) : null}
        {gaId ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`,
              }}
            />
          </>
        ) : null}
        {clarityId ? (
          <script
            dangerouslySetInnerHTML={{
              __html: `try{if(localStorage.getItem("ht-cookie-choice")==="accepted"){(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");}}catch(e){}`,
            }}
          />
        ) : null}
        {adsenseId ? (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
          />
        ) : null}
      </head>
      <body>
        <a className="skip-link" href="#main-content">{t.skipContent}</a>
        {jsonLd.map((data, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
          />
        ))}
        <Header locale={locale} />
        <main id="main-content">{children}</main>
        <Footer locale={locale} />
        <CookieConsent
          text={t.cookieText}
          accept={t.accept}
          decline={t.decline}
          policyLabel={t.cookiePolicy}
          policyHref={localePath(locale, "/cookie-policy")}
        />
        <BackToTop label={t.backToTop} />
        <MobileBottomNav
          locale={locale}
          labels={{ home: t.home, search: t.searchLabel, categories: t.categories, blog: t.blog, favorites: t.favoriteTools, nav: t.mobileNav }}
        />
        <ToastHost />
        <PwaRegister />
        <AccessibilityToolbar labels={{ accessibility: t.accessibility, fontSize: t.fontSize, highContrast: t.highContrast, readingMode: t.readingMode, clearRecent: t.clearRecent }} />
        <CommandPalette locale={locale} labels={{ placeholder: t.commandPalette, hint: t.paletteHint, recent: t.recentTools, favorites: t.favoriteTools, noResults: t.noResults, label: t.searchLabel }} />
        <KeyboardShortcutsHelp labels={{ shortcutsTitle: t.shortcutsTitle, shortcutPalette: t.shortcutPalette, shortcutSearch: t.shortcutSearch, shortcutHelp: t.shortcutHelp, shortcutClose: t.shortcutClose, closeMenu: t.closeMenu }} />
        <WelcomeTour
          ctaHref={`${localePath(locale, "/")}#tool-search`}
          labels={{ welcomeTitle: t.welcomeTitle, welcomeText: fill(t.welcomeText, { count: tools.length }), welcomeCta: t.welcomeCta, gotIt: t.gotIt, closeMenu: t.closeMenu }}
        />
        <WhatsAppFloat label={t.whatsapp} />
        <MotionEnhancer />
      </body>
    </html>
  );
}
