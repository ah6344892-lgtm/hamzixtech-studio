# HamzixTech Studio — 484 Free Online Tools

> **v6 Final Upgrade (2026-12-16, v6.0.0):** 51 essential new tools
> (484 total): Image Enhancer, Photo Editor, PDF Compressor/Annotator,
> Word/PDF converters, media tools, caption/email/story generators,
> SEO checkers, JWT encoder, Pakistan calculators, zakat/inheritance,
> Urdu OCR and Roman Urdu converter. New Gear Spark logo (theme-aware
> SVG), mobile menu language list, security hardening (enforced CSP,
> HSTS, updated Next/React, honeypots, consent mode, security.txt),
> Search Console + AdSense readiness (image sitemap, verification env
> vars, ads.txt, CLS-safe ad slots), original blog articles,
> collections (Student/YouTuber/Business/Pakistan), Hire Us/Advertise/
> Roadmap/Status/Brand/Glossary/Security pages, star ratings and
> typo-tolerant search. Still zero cost: no paid APIs or keys.
>
> **v5 Master Upgrade (2026-12-16, v5.0.0):** 187 genuinely new tools
> added after a full duplicate audit (410 total, zero duplicates):
> developer utilities (JSON Schema/TypeScript/GraphQL/YAML/TOML/CSS
> generators), image and PDF tools, audio/video analyzers, security
> tools, writing analyzers, business/maths calculators and web/network
> tools. Also: AOS scroll animations (CDN, with a safety fallback so
> content is never hidden), Ctrl+K command palette, instant header
> search suggestions, per-tool share (OG) images, blog RSS feed
> (/feed.xml), Report a problem button on every tool page, security
> headers (CSP report-only), a /changelog page, and a compact
> single-row mobile header. Also in v5: Roman Urdu as a 6th language
> (/roman-urdu), PWA install + offline support, accessibility toolbar
> (text size + high contrast), embeddable tool widgets (/embed/<slug>,
> noindex) and Pakistan/local, YouTube/social, business, design,
> education, health and fun tools. New libraries: ajv + js-yaml (both MIT,
> dynamic-imported only inside their tools). Still zero cost: no paid
> APIs or keys; replace the GitHub files and Vercel redeploys.
>
> **UI v3 (2026-12-16, v3.2.0):** animation + visual refinement +
> performance polish on top of UI v2 — scroll-reveal/count-up motion,
> refined cards/sections/typography, and a much lighter tool page:
> widget code is now split per group, so a tool page downloads only
> its own widget group instead of all 223 widgets (tool JS chunk
> ~580 kB → ~86 kB + one small group chunk). Below-the-fold homepage
> sections render lazily (`content-visibility`), hero paint cost is
> reduced, and the OG image is 55% smaller. Tools, blog guides,
> languages, SEO, sitemap (2,345 URLs) and all URLs are unchanged.
> To update the live site, replace the files in the GitHub
> repository with this version — Vercel redeploys automatically and
> every link stays the same.
>
> **UI v2 (2026-12-16):** full professional UI/UX redesign — premium light
> and dark themes, per-language fonts (Inter + Plus Jakarta Sans for
> English/French/Spanish, Noto Nastaliq Urdu for Urdu, IBM Plex Sans Arabic
> for Arabic, JetBrains Mono for code), consistent SVG icons with category
> colour tiles (no emoji icons), redesigned header/hero/cards/footer and a
> mobile bottom navigation bar. Tools, blog guides, languages, SEO and all
> URLs are unchanged. To update the live site, replace the files in the
> GitHub repository with this version — Vercel redeploys automatically.

An all-in-one, multilingual tools website built with **Next.js (JavaScript)**.
Every one of the **484 tools** has its own SEO page (`/tools/<slug>`) and its own
complete blog guide (`/blog/<tool-slug>-guide`), in **6 languages**: English
(root URLs), Urdu (`/ur`, RTL), Arabic (`/ar`, RTL), French (`/fr`) and Spanish
(`/es`). Each page has unique metadata, canonical + hreflang alternates,
OpenGraph/Twitter tags and JSON-LD structured data, so Google can index and
rank every tool, guide, category and static page separately.

## 💸 100% free to run — zero investment

- **Tools run in the visitor's browser.** No paid APIs, no API keys, no
  database and no server processing costs. Files for media, image and PDF
  tools are never uploaded to a server.
- A few lookup tools use **free, no-key public APIs** (currency rates, RDAP
  WHOIS, DNS, IP address, synonyms, dictionary and translation). If an API is
  offline, the tool shows a clear error; the rest of the site keeps working.
- Video conversion uses the free **ffmpeg.wasm** engine, loaded from a public
  CDN only when a visitor first opens a video converter. The video itself is
  still processed locally in the browser.
- **GitHub** free account hosts the code. **Vercel Hobby (free)** hosts the
  site with a free `your-project.vercel.app` subdomain and HTTPS.
- **No environment variables are required.** Optional variables are documented
  below and in `.env.example`.
- Google Search Console is free.

> Honest free-plan note: Vercel Hobby is for personal/hobby projects and has
> fair-use bandwidth/build limits — plenty for a new tools site. A custom
> domain and paid hosting are optional later, never required to launch.

## ✨ What's inside

**484 tools · 484 guides · 12 categories · 6 languages · dark + light mode**

| Category | Examples |
|---|---|
| 🧠 Smart Tools | Text Summarizer, Paraphrasing Tool, Grammar Checker, Essay Generator, AI Prompt Generator, Resume Builder… |
| ✍️ Text Tools | Word Counter, Diff Checker, Font Styles, OCR text tools, Dictionary, Translator, Leave Application… |
| 🧮 Calculators | Percentage, GPA/CGPA, Attendance, Electricity Bill, Sleep, Scientific Calculator… |
| 💰 Finance Tools | Zakat, SIP, GST, Pakistan Income Tax, Gold Price, Fitrana, Gratuity, Invoice… |
| ❤️ Health Tools | BMI, Calories, Macros, Protein, Period & Pregnancy calculators… |
| 🔄 Converters | Units, Marla/Kanal, Shoe Size, Cooking, Time Zone, Currency… |
| 💻 Developer Tools | JSON/XML/SQL, Regex, JWT, Hash, TOTP, HTML Minifier, Gitignore, README & License generators, device tests… |
| 📈 SEO Tools | Meta Tags, Keyword Density, WHOIS, Domain Age, DNS Lookup, Sitemap & Schema generators, OG Preview… |
| 🖼️ Image Tools | Compress, Resize, PNG/JPG/WebP/SVG/HEIC, OCR, Watermark, Meme, Favicon, Passport Photo, EXIF, Splitter… |
| 🎲 Generators | QR (Wi-Fi, vCard, menu, WhatsApp), Barcode, Signature, Certificate, Business Card, Spin the Wheel… |
| 🎬 Media Tools | MP4→MP3, WAV↔MP3, Audio Trimmer, Voice Recorder, MP4→GIF, WebM↔MP4, Video Converter/Trimmer/Compressor, Text/Speech tools… |
| 📄 PDF Tools | Image→PDF, Merge, Split, Rotate, Delete Pages, PDF→Text, Sign, Page Numbers, Watermark, Unlock… |

Professional pages: About Us, Contact Us (mailto form), Privacy Policy, Terms
of Service, Disclaimer, Cookie Policy, DMCA Policy, FAQ, HTML Sitemap and a
custom 404 — each localized, with breadcrumbs and its own SEO metadata. A
cookie-consent banner stores only the visitor's choice in localStorage.

UX/UI highlights: prominent search (press `/` to focus), popular tools,
recently used + favorite tools (localStorage), category cards with counts,
drag-and-drop file zones with paste support where relevant, live results,
progress bars with cancel for heavy work, copy/download feedback with toasts,
sticky header with mobile menu, language switcher, dark/light toggle, share
buttons, back-to-top, print-friendly guides, PWA manifest + icons, and a
responsive RTL-aware design system.

## 🚀 Deploy free: GitHub → Vercel

Full step-by-step guide in Roman Urdu: **[DEPLOY.md](./DEPLOY.md)**. Short version:

1. Create a free [GitHub](https://github.com) account and a new repository.
2. Upload all project files (do **not** upload `node_modules` or `.next`).
3. Create a free [Vercel](https://vercel.com) account (sign in with GitHub).
4. **Add New → Project → Import** the repository → **Deploy**. No settings to
   change and no environment variables needed.
5. Your site is live at `https://your-project.vercel.app` 🎉
6. Submit `https://your-project.vercel.app/sitemap.xml` in
   [Google Search Console](https://search.google.com/search-console) so Google
   indexes every tool and guide page in every language.

### Optional environment variables

| Variable | Required? | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | No | Your real URL/domain (no trailing slash) for canonical URLs, sitemap and social tags. Set it after the first deploy (or when adding a custom domain) and redeploy. |
| `NEXT_PUBLIC_GA_ID` | No | Google Analytics 4 measurement ID (e.g. `G-XXXXXXX`). Nothing renders if unset. |
| `NEXT_PUBLIC_ADSENSE_ID` | No | Google AdSense publisher ID (e.g. `ca-pub-XXXX`). Nothing renders if unset; only add after AdSense approval. |

There are **no secrets** in this project. Never put a paid API key in a
`NEXT_PUBLIC_` variable — it would be visible to every visitor.

## 🛠 Run locally (optional)

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build test
npm start       # serve the production build
```

Requires Node.js 18.18+.

## ⚙️ Customize

- **Brand, tagline, email, URL:** edit `lib/site.js` (one place). 👉 Change the
  placeholder contact email `ah9596685@gmail.com` to your real email.
- **Add a new tool (complete checklist):**
  1. Add the tool entry (slug, name, category, icon, short description,
     keywords, intro, how-to, features, FAQs) to `lib/tools.js` or a
     `lib/tools-data-*.js` file and wire it into the `tools` export.
  2. Add its widget component in `components/ToolWidget.js` or a
     `components/widgets-*.js` file, keyed by the same slug, and register it.
  3. Add guide data (audience, practical example, 3 tips, 3 mistakes) in a
     `lib/guides-data-*.js` file and merge it in `lib/guides.js`.
  4. Add name + description translations in `lib/i18n-tools-ur.js`,
     `-ar.js`, `-fr.js` and `-es.js`.
  5. Rebuild/redeploy — SEO page, guide page, category listing, sitemap and
     hreflang entries in all 6 languages are generated automatically.
- **UI text / languages:** edit `lib/i18n.js`. Legal-page translations are
  summaries; the English version is authoritative (noted on each page).
- **Custom domain (optional, later):** Vercel → Project → Settings → Domains,
  then set `NEXT_PUBLIC_SITE_URL` to the domain and redeploy.

## 📈 SEO expectations (honest)

The site is SEO-ready: 484 tool pages + 484 complete guides × 6 languages,
unique titles/descriptions, structured data, internal linking, hreflang,
sitemap and fast static pages. Multilingual pages and guides help a lot, but
**ranking still takes time** — typically weeks to months, and no one can
guarantee positions. What helps most:

1. Submit the sitemap in Google Search Console; request indexing for top tools.
2. Keep content genuinely useful; improve guides based on Search Console queries.
3. Share tools on social media (e.g. the HamzixTech Facebook page) for first visitors.
4. Add a custom domain when you can — it looks professional and builds trust.
5. Once traffic grows, apply for Google AdSense to earn from ads.

## 📁 Project structure

```
app/[locale]/            Localized routes (en root, /ur /ar /fr /es)
  page.js                Homepage (search, popular, favorites, categories)
  tools/[slug]/          One SEO page per tool
  blog/                  Guide index + one complete guide per tool
  category/[slug]/       Category pages
  [page]/                About, Contact, Privacy, Terms, Disclaimer,
                         Cookie Policy, DMCA, FAQ, HTML Sitemap
  layout.js              Theme script, header/footer, optional GA/AdSense
app/sitemap.js robots.js manifest.js
components/              Header, Footer, search, cards, personal tools,
                         UI client pieces and all tool widgets
lib/
  site.js                Brand settings (edit here)
  tools.js + tools-data-*.js   Categories + 484 tools database
  guides.js + guides-data-*.js Blog guide content per tool
  i18n.js                UI dictionary, categories, locale helpers
  i18n-tools-*.js        Tool name/description translations (ur/ar/fr/es)
  pages-content.js       Static/legal page content
  seo.js                 Shared metadata builder
public/                  Icons, OG image, GIF/PDF workers
```

## 🔒 Privacy

Media, image, PDF and text tools process everything locally in the visitor's
browser; files and text are not uploaded. Lookup tools that need live data
(currency, WHOIS, DNS, IP, dictionary, synonyms, translation) send only the
query itself to the free public API named on the tool page. Favorites, recent
tools, theme, language and cookie choice are stored only in localStorage.

## 📄 License

Free to use for your own website. Outputs created with the tools (QR codes,
converted files, documents, calculations, etc.) belong to the user who created
them. License-generator templates are standard open-source license texts;
review them before use.
