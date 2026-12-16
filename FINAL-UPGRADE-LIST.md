# HamzixTech Studio — Final Upgrade List (locked, awaiting boss approval to start)
Date: 2026-12-16. Goal: website final before Google Search Console + AdSense, zero-cost, security priority.

## A. Identity / UX
- Gear Spark logo SVG theme-aware (dark/light): header, favicon, app/PWA icons, OG default
- Mobile menu fix: language switcher clear list, 44px targets, single-row header
- Auto dark/light from device, accessibility toolbar, keyboard nav, focus states
- Favorites, Recently Used, Trending/Popular, collections (Student/YouTuber/Business/Pakistan)
- Share buttons (WhatsApp/Facebook/X/copy), rating + helpful feedback, report-a-problem
- Search with typo tolerance, Ctrl+K palette, drag-drop + paste + batch on file tools, saved settings, print/PDF result

## B. Security (special care)
- Headers: CSP (AdSense-ready allowlist), HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame protection
- XSS sanitize all user input rendering; file type/size validation; corrupt-file handling
- SRI for CDN assets; dependency audit/update; lockfile; secret scan (no keys in code)
- Forms: honeypot anti-spam; email protection; cookie consent + Consent Mode v2 readiness
- Privacy: files processed in browser, stated on every tool; no tracking without consent
- security.txt, responsible disclosure, DMCA/abuse pages; embed/hotlink protection
- Backup plan + GitHub/Vercel 2FA guidance for boss

## C. Missing essential tools by category
- Image: Enhancer (auto/sharpen/denoise/upscale/before-after), Passport Photo Maker PK, Face Blur, Screenshot Beautifier, Image/PNG to SVG, full Photo Editor (text/sticker/draw)
- PDF: Compressor, PDF to JPG, JPG to PDF, Password Protect, Annotator, Word<->PDF (browser-feasible)
- Media: Ringtone Maker, Audio Joiner, Voice Changer, Video Speed, Reverse Video, Subtitle Generator
- Text/Smart: Resume Builder PK, Instagram Bio, Caption Generator, Email Writer, Story/Poem, Online Notepad, Whiteboard
- SEO: SSL Checker, Redirect Checker, Broken Link Checker, Heading Checker, Alt Text Checker, Meta Analyzer
- Developer: JWT Encoder, JSON to XML, HTML to Markdown, Flexbox/Grid generators, Live Markdown Editor, Code Beautifier
- Finance/Pakistan: Income Tax PK slabs, Gold Price PK tola/gram, Bill Splitter, CNIC format checker, Mobile network finder, Fuel average
- Health/Fun: Pregnancy Due Date, Period Calculator, Typing Speed Urdu/English, CPS Test, Sudoku, Reaction Test, Habit Tracker, Todo
- Islamic/Pakistan extra: Zakat advanced, Inheritance, Ramadan/Eid countdown, Hajj planner, OCR Urdu, Roman Urdu<->Urdu script
- Excluded (paid/copyright/server): Background Remover AI, Plagiarism Checker, Backlink Checker, YouTube Downloader

## D. SEO / Search Console readiness
- Unique title/meta/canonical/OG/Twitter audit on every page; hreflang audit 6 languages
- Sitemap index split + image sitemap; robots.txt final; 404 + redirects; internal linking audit
- Schema: WebApplication, FAQ, HowTo, Breadcrumb, Organization, WebSite SearchAction
- Thin/duplicate content audit: every guide unique, author + last-updated, E-E-A-T About page
- Original blog articles; glossary; comparison/use-case/collection pages; internal search pages noindex
- GSC + Bing verification placeholders; priority URL list for indexing requests

## E. AdSense readiness
- Required pages: About, Contact, Privacy, Terms, Disclaimer, Cookie, DMCA — complete and linked in footer
- Original valuable content, clear navigation, no prohibited/thin content audit
- ads.txt placeholder ready; responsive ad slots reserved without layout shift (CLS-safe), lazy ad loading plan
- Cookie consent banner + privacy choices; invalid-click safe placement (no ads near buttons)
- Mobile UX + Core Web Vitals pass; HTTPS; fast loading on slow networks
- Note: AdSense approval also needs real traffic/site age — readiness only, approval is Google decision

## F. Performance / quality
- Mobile speed audit, bundle audit, image/font optimization, caching headers
- Broken-link crawl, every tool tested (normal/empty/invalid/Unicode/corrupt file), all 6 languages, dark/light, mobile/desktop
- Failed tool rule: retry another way, else remove silently (boss rule)
- Changelog + RSS, status page, roadmap/feature-request, brand/press kit, Hire Us + quote calculator + WhatsApp button + portfolio/testimonials + Advertise page

## G. Launch sequence (after build)
1. Boss uploads ZIP to GitHub, Vercel redeploys
2. Muse verifies live site end-to-end
3. GSC: verify + submit sitemap (chat step-by-step), Bing likewise
4. Analytics check, indexing monitoring
5. AdSense apply when traffic present; custom domain when boss ready
