import Link from "next/link";
import { notFound } from "next/navigation";
import site from "@/lib/site";
import { categories, tools } from "@/lib/tools";
import { ContactForm } from "@/components/ui-client";
import { faqItems, getPageContent, localizedPageDescriptions, staticSlugs } from "@/lib/pages-content";
import { guideSlugFor, GUIDE_UPDATED, formatGuideDate } from "@/lib/guides";
import { fill, getUi, localePath, locales, localizedCategory, localizedTool } from "@/lib/i18n";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { CategoryIcon, Icon } from "@/components/icons";
import ToolCard from "@/components/ToolCard";
import { getCollection } from "@/lib/collections";
import { ContactCard, FeatureRequestVoting, TrustBadges } from "@/components/tool-page-extras";
import { getTool } from "@/lib/tools";

// Static professional pages: about, contact, privacy, terms,
// disclaimer, cookie-policy, dmca, faq, sitemap-page — in every
// language, each with its own SEO metadata and hreflang set.
export function generateStaticParams() {
  return locales.flatMap((locale) => staticSlugs.map((page) => ({ locale, page })));
}

export const dynamicParams = false;

// Localized page label with a guaranteed fallback. t.pages has
// no "accessibility" entry in any locale (the label lives at
// t.accessibility), which left that page with no <title>, an
// empty <h1> and empty breadcrumb/sitemap/footer links in all
// 6 languages. Fall back to a same-named top-level UI label,
// then to a humanized slug, so no static page can ever render
// title-less again even if a future slug lacks a label.
const pageLabel = (t, slug) =>
  t.pages[slug] ||
  (typeof t[slug] === "string" ? t[slug] : null) ||
  slug.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());

const pageDescription = (slug, locale, t) => {
  if (slug === "contact") return `${t.pages.contact} — ${site.name}. ${t.responseTime}`;
  if (slug === "faq") return `${t.pages.faq} — ${site.name}. ${t.blogIntro ? fill(t.blogIntro, { site: site.name }) : ""}`;
  if (slug === "sitemap-page") return `${t.pages["sitemap-page"]} — ${site.name}: ${tools.length}+ ${t.allTools}, ${t.guides}, ${t.categories}.`;
  return localizedPageDescriptions[slug]?.[locale] || getPageContent(slug, locale)?.desc || site.description;
};

export async function generateMetadata({ params }) {
  const { locale, page } = await params;
  if (!staticSlugs.includes(page)) return {};
  const t = getUi(locale);
  return pageMetadata({
    locale,
    path: `/${page}`,
    title: pageLabel(t, page),
    description: pageDescription(page, locale, t),
  });
}

function Breadcrumb({ locale, t, label }) {
  return (
    <nav className="breadcrumb" aria-label={t.breadcrumb}>
      <Link href={localePath(locale, "/")}><Icon name="home" size={15} /> {t.home}</Link>
      <span className="sep" aria-hidden="true">›</span>
      <span aria-current="page">{label}</span>
    </nav>
  );
}

function JsonLd({ locale, t, slug, label, faqs }) {
  const items = [
    {
      "@context": "https://schema.org",
      "@type": slug === "faq" ? "FAQPage" : "WebPage",
      name: label,
      url: absoluteUrl(locale, `/${slug}`),
      inLanguage: locale,
      ...(faqs
        ? {
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.home, item: absoluteUrl(locale, "/") },
        { "@type": "ListItem", position: 2, name: label, item: absoluteUrl(locale, `/${slug}`) },
      ],
    },
  ];
  return items.map((data, i) => (
    <script
      key={i}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  ));
}

export default async function StaticPage({ params }) {
  const { locale, page } = await params;
  if (!staticSlugs.includes(page)) notFound();
  const t = getUi(locale);
  const lp = (path) => localePath(locale, path);
  const label = pageLabel(t, page);
  const isEn = locale === "en";

  // ── Contact ──────────────────────────────────────────────
  if (page === "contact") {
    return (
      <div className="container">
        <JsonLd locale={locale} t={t} slug={page} label={label} />
        <Breadcrumb locale={locale} t={t} label={label} />
        <div className="page-hero">
          <h1><span className="title-icon" aria-hidden="true"><Icon name="mail" size={28} /></span> {label}</h1>
          <p>{t.responseTime}</p>
        </div>
        <div className="tool-layout">
          <div className="widget-card">
            <ContactForm
              email={site.email}
              labels={{
                yourName: t.yourName,
                yourEmail: t.yourEmail,
                subject: t.subject,
                message: t.message,
                sendMessage: t.sendMessage,
              }}
            />
          </div>
          <aside>
            <div className="side-card">
              <h2><Icon name="mail" size={17} /> {t.contactInfo}</h2>
              <p>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </p>
              <p className="hint">{t.responseTime}</p>
              <a className="btn small" href={`mailto:${site.email}?subject=${encodeURIComponent(site.name + " feedback")}`}>
                {t.sendEmail}
              </a>
            </div>
            <div className="side-card">
              <h2><Icon name="grid" size={17} /> {t.allTools} ({tools.length})</h2>
              <p className="hint" style={{ marginTop: 0 }}>{t.footerText}</p>
              <Link href={lp("/")}>{t.allTools} →</Link>
            </div>
          </aside>
        </div>
        <div className="prose">
          <h2>{t.pages.faq}</h2>
          <p>
            <Link href={lp("/faq")}>{t.faqTitle}</Link> ·{" "}
            <Link href={lp("/blog")}>{t.blogTitle}</Link> ·{" "}
            <Link href={lp("/about")}>{t.pages.about}</Link>
          </p>
        </div>
      </div>
    );
  }

  // ── FAQ ──────────────────────────────────────────────────
  if (page === "faq") {
    const faqs = isEn ? faqItems.en : t.homeFaqs;
    return (
      <div className="container">
        <JsonLd locale={locale} t={t} slug={page} label={label} faqs={faqs} />
        <Breadcrumb locale={locale} t={t} label={label} />
        <div className="page-hero">
          <h1><span className="title-icon" aria-hidden="true"><Icon name="help" size={28} /></span> {t.faqTitle}</h1>
          <p>{fill(t.blogIntro, { site: site.name })}</p>
        </div>
        <div className="prose">
          <div className="faq">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <p>
            <Link href={lp("/contact")}>{t.pages.contact}</Link> ·{" "}
            <Link href={lp("/blog")}>{t.blogTitle}</Link>
          </p>
        </div>
      </div>
    );
  }

  // ── HTML sitemap ─────────────────────────────────────────
  if (page === "sitemap-page") {
    return (
      <div className="container">
        <JsonLd locale={locale} t={t} slug={page} label={label} />
        <Breadcrumb locale={locale} t={t} label={label} />
        <div className="page-hero">
          <h1><span className="title-icon" aria-hidden="true"><Icon name="map" size={28} /></span> {t.sitemapTitle}</h1>
          <p>
            {tools.length}+ {t.allTools} · {tools.length} {t.guides} · {categories.length} {t.categories}
          </p>
        </div>
        <div className="sitemap-columns">
          <section>
            <h2>{t.staticPages}</h2>
            <ul>
              <li><Link href={lp("/")}>{t.home}</Link></li>
              <li><Link href={lp("/blog")}>{t.blogTitle}</Link></li>
              {staticSlugs.map((slug) => (
                <li key={slug}>
                  <Link href={lp(`/${slug}`)}>{pageLabel(t, slug)}</Link>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>{t.categoryPages}</h2>
            <ul>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={lp(`/category/${c.slug}`)}>
                    <CategoryIcon slug={c.slug} size={15} /> {localizedCategory(c, locale).name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          {categories.map((c) => (
            <section key={c.slug}>
              <h2><CategoryIcon slug={c.slug} size={15} /> {localizedCategory(c, locale).name}</h2>
              <ul>
                {tools
                  .filter((tool) => tool.category === c.slug)
                  .map((tool) => (
                    <li key={tool.slug}>
                      <Link href={lp(`/tools/${tool.slug}`)}>{localizedTool(tool, locale).name}</Link>
                      {" · "}
                      <Link href={lp(`/blog/${guideSlugFor(tool.slug)}`)}>{t.guides}</Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    );
  }

  // ── Content pages (about/privacy/terms/disclaimer/cookie/dmca) ──
  const content = getPageContent(page, locale);
  if (!content) notFound();
  const legal = ["privacy", "terms", "disclaimer", "cookie-policy", "dmca"].includes(page);
  const collection = getCollection(page);

  return (
    <div className="container">
      <JsonLd locale={locale} t={t} slug={page} label={label} />
      <Breadcrumb locale={locale} t={t} label={label} />
      <div className="page-hero">
        <h1><span className="title-icon" aria-hidden="true"><Icon name={{ about: "compass", privacy: "lock", terms: "file", disclaimer: "help", "cookie-policy": "layers", dmca: "pen" }[page] || "file"} size={28} /></span> {label}</h1>
        <p>{content.intro}</p>
        {legal && (
          <p className="updated-note">
            {fill(t.lastUpdated, { date: formatGuideDate(GUIDE_UPDATED, locale) })}
          </p>
        )}
      </div>
      <div className="prose">
        {!isEn && legal && <p className="translation-note">{t.englishPrevails}</p>}
        {content.sections.map((section) => (
          <section key={section.h}>
            <h2>{section.h}</h2>
            {(section.body || []).map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
            {section.list && (
              <ul>
                {section.list.map((item) => (
                  <li key={item.slice(0, 40)}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <p>
          <Link href={lp("/contact")}>{t.pages.contact}</Link> ·{" "}
          <Link href={lp("/privacy")}>{t.pages.privacy}</Link> ·{" "}
          <Link href={lp("/terms")}>{t.pages.terms}</Link> ·{" "}
          <Link href={lp("/faq")}>{t.pages.faq}</Link>
        </p>
      </div>
      {page === "hire-us" && (
        <div className="cta-box">
          <h2>Start your project</h2>
          <p>Get an instant estimate, then talk to us directly.</p>
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <Link className="btn" href={lp("/tools/quote-calculator")}>Website Quote Calculator</Link>
            <a className="btn secondary" href="https://wa.me/923176815009?text=Assalamualaikum%2C%20mujhe%20website%2Fsoftware%20banwana%20hai" target="_blank" rel="noopener noreferrer">WhatsApp: +92 317 6815009</a>
            <a className="btn secondary" href={`mailto:${site.email}`}>{site.email}</a>
          </div>
        </div>
      )}
      {page === "roadmap" && <FeatureRequestVoting locale={locale} />}
      {page === "about" && (
        <>
          <TrustBadges locale={locale} />
          <ContactCard locale={locale} />
        </>
      )}
      {page === "brand" && (
        <div className="cta-box">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="HamzixTech Studio Gear Spark logo" width="120" height="120" />
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <a className="btn" href="/logo.svg" download>Download logo (SVG)</a>
            <a className="btn secondary" href="/icons/icon-512.png" download>Download icon (PNG 512)</a>
          </div>
        </div>
      )}
      {collection && (
        <section className="section" aria-label={collection.name}>
          <div className="grid">
            {collection.tools.map(getTool).filter(Boolean).map((tool) => (
              <ToolCard key={tool.slug} tool={tool} locale={locale} showCategory />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
