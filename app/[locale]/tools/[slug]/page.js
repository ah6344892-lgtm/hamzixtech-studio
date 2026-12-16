import Link from "next/link";
import { notFound } from "next/navigation";
import site from "@/lib/site";
import { getCategory, getTool, relatedTools, tools } from "@/lib/tools";
import ToolCard, { isNewTool } from "@/components/ToolCard";
import ToolWidget from "@/components/ToolWidget";
import { AdSlot, ShareButtons, ToolRating } from "@/components/ui-client";
import { EmbedBoxEnhanced, FeedbackWidget, RatingUsageInfo, ShareImageButton } from "@/components/tool-page-extras";
import { FavoriteButton, ToolVisitTracker } from "@/components/personal-tools";
import { formatGuideDate, guideSlugFor, GUIDE_UPDATED } from "@/lib/guides";
import { toolsByCategory } from "@/lib/tools";
import { fill, getUi, localePath, locales, localizedCategory, localizedTool } from "@/lib/i18n";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { CategoryIcon, Icon } from "@/components/icons";
import { FORMAT_INFO, allPairs, relatedConversions } from "@/lib/converters-v8";

// Pre-render every tool in every language → each version gets its
// own indexable URL with hreflang alternates.
export function generateStaticParams() {
  return locales.flatMap((locale) => tools.map((tool) => ({ locale, slug: tool.slug })));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  const local = localizedTool(tool, locale);
  return pageMetadata({
    locale,
    path: `/tools/${tool.slug}`,
    title: local.name,
    description: local.desc,
    keywords: tool.keywords,
    image: `/tools/${tool.slug}/opengraph-image`,
  });
}

export default async function ToolPage({ params }) {
  const { locale, slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const t = getUi(locale);
  const lp = (path) => localePath(locale, path);
  const local = localizedTool(tool, locale);
  const category = getCategory(tool.category);
  const cat = category ? localizedCategory(category, locale) : null;
  const related = relatedTools(tool, 6);
  const relConversions = relatedConversions(tool.slug, 8).map((p) => getTool(p.slug)).filter(Boolean);
  const convPair = allPairs.find((p) => p.slug === tool.slug);
  const siblings = toolsByCategory(tool.category);
  const idx = siblings.findIndex((x) => x.slug === tool.slug);
  const prevTool = idx > 0 ? siblings[idx - 1] : siblings[siblings.length - 1];
  const nextTool = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : siblings[0];
  const url = absoluteUrl(locale, `/tools/${tool.slug}`);
  const isEn = locale === "en";

  const intro = isEn
    ? tool.intro
    : fill(t.toolIntro, { name: local.name, desc: local.desc, site: site.name });
  const howTo = isEn ? tool.howTo : t.genericHowTo.map((s) => fill(s, { name: local.name }));
  const features = isEn ? tool.features : t.genericFeatures;
  const faqs = isEn
    ? tool.faqs
    : t.genericFaqs.map((f) => ({
        q: fill(f.q, { name: local.name }),
        a: fill(f.a, { name: local.name }),
      }));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: local.name,
      url,
      description: local.desc,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript",
      inLanguage: locale,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@type": "Organization", name: site.name, url: site.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: locale,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: `How to use ${local.name}`,
      inLanguage: locale,
      step: howTo.map((step, i) => ({ "@type": "HowToStep", position: i + 1, text: step })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.home, item: absoluteUrl(locale, "/") },
        ...(cat
          ? [{ "@type": "ListItem", position: 2, name: cat.name, item: absoluteUrl(locale, `/category/${category.slug}`) }]
          : []),
        { "@type": "ListItem", position: cat ? 3 : 2, name: local.name, item: url },
      ],
    },
  ];

  return (
    <div className="container">
      {jsonLd.map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
      ))}

      <nav className="breadcrumb" aria-label={t.breadcrumb}>
        <Link href={lp("/")}><Icon name="home" size={15} /> {t.home}</Link>
        <span className="sep" aria-hidden="true">›</span>
        {cat && (
          <>
            <Link href={lp(`/category/${category.slug}`)}>{cat.name}</Link>
            <span className="sep" aria-hidden="true">›</span>
          </>
        )}
        <span aria-current="page">{local.name}</span>
      </nav>

      <ToolVisitTracker slug={tool.slug} />
      <div className="tool-hero">
        <span className="tool-hero-badges">
          {cat && <span className="badge" data-cat={category.slug}><CategoryIcon slug={category.slug} size={14} /> {cat.name}</span>}
          {isNewTool(tool.slug) ? <span className="new-badge">{t.newBadge}</span> : null}
        </span>
        <h1><span className="title-icon" data-cat={tool.category} aria-hidden="true"><CategoryIcon slug={tool.category} size={28} /></span> {local.name}</h1>
        <p className="intro">{intro}</p>
        <div className="guide-meta">
          <span><Icon name="pen" size={15} /> {fill(t.byAuthor, { author: site.name })}</span>
          <span><Icon name="repeat" size={15} /> {t.updated}: {formatGuideDate(GUIDE_UPDATED, locale)}</span>
        </div>
        <div className="tool-hero-actions">
          <FavoriteButton
            slug={tool.slug}
            labels={{
              add: t.addFavorite,
              remove: t.removeFavorite,
              saved: t.favoriteSaved,
              removed: t.favoriteRemoved,
            }}
          />
        <a
          className="btn secondary small report-problem"
          href={`mailto:${site.email}?subject=${encodeURIComponent(`Report a problem: ${tool.name} (${tool.slug})`)}`}
        >
          {t.reportProblem}
        </a>
        <ShareImageButton slug={tool.slug} name={local.name} locale={locale} />
        <ShareButtons
          url={url}
          title={`${local.name} | ${site.name}`}
          labels={{ share: t.share, copyLink: t.copyLink, copied: t.copied }}
        />
        </div>
      </div>

      <div className="tool-layout">
        <div className="widget-card" data-cat={tool.category}>
          <ToolWidget slug={tool.widget} locale={locale} />
        </div>

        <aside>
          <div className="side-card">
            <h3><Icon name="flame" size={17} /> {t.relatedTools}</h3>
            <ul>
              {related.slice(0, 5).map((r) => (
                <li key={r.slug}>
                  <Link href={lp(`/tools/${r.slug}`)} className="side-tool-link">
                    <span className="side-tool-icon" data-cat={r.category} aria-hidden="true"><CategoryIcon slug={r.category} size={15} /></span>
                    <span className="side-tool-text">
                      <span className="side-tool-name">{localizedTool(r, locale).name}{isNewTool(r.slug) ? <span className="new-badge new-badge-inline">{t.newBadge}</span> : null}</span>
                      <span className="side-tool-desc">{localizedTool(r, locale).desc}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {cat && (
            <div className="side-card">
              <h3><span className="side-tool-icon" data-cat={category.slug} aria-hidden="true"><CategoryIcon slug={category.slug} size={15} /></span> {cat.name}</h3>
              <p className="hint" style={{ marginTop: 0 }}>{cat.tagline}</p>
              <Link href={lp(`/category/${category.slug}`)}>
                {fill(t.browseAll, { name: cat.name })} <Icon name="arrowRight" size={15} />
              </Link>
            </div>
          )}
          <div className="side-card">
            <h3><Icon name="lock" size={17} /> {t.privateFree}</h3>
            <p className="hint" style={{ margin: 0 }}>
              {fill(t.privateFreeText, { site: site.name })}
            </p>
          </div>
        </aside>
      </div>

      <ToolRating slug={tool.slug} labels={{ rate: t.rateTool, helpful: t.helpful, yes: t.yes, no: t.no, thanks: t.thanksFeedback }} />

      <AdSlot slot="tool-page" />

      <EmbedBoxEnhanced slug={tool.slug} name={local.name} locale={locale} />
      <RatingUsageInfo slug={tool.slug} locale={locale} />
      <FeedbackWidget slug={tool.slug} name={local.name} locale={locale} />

      <div className="guide-link-banner">
        <span>{fill(t.guideCta, { name: local.name })}</span>
        <Link className="btn small" href={lp(`/blog/${guideSlugFor(tool.slug)}`)}>
          {t.readGuide} <Icon name="arrowRight" size={15} />
        </Link>
      </div>

      <section className="content-block" aria-labelledby="how-to">
        <h2 id="how-to">{fill(t.howToUse, { name: local.name })}</h2>
        <ol className="steps">
          {howTo.map((step) => (
            <li key={step}><span>{step}</span></li>
          ))}
        </ol>
      </section>

      <section className="content-block" aria-labelledby="features">
        <h2 id="features">{fill(t.featuresOf, { name: local.name })}</h2>
        <ul className="feature-list">
          {features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </section>

      <section className="content-block" aria-labelledby="tool-faq">
        <h2 id="tool-faq">{fill(t.toolFaq, { name: local.name })}</h2>
        <div className="faq">
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <nav className="btn-row" aria-label="More tools in this category" style={{ justifyContent: "space-between", margin: "26px 0" }}>
        {prevTool && <Link className="btn secondary small prev-next-link" href={lp(`/tools/${prevTool.slug}`)}><span className="prev-next-arrow prev" aria-hidden="true">←</span> {localizedTool(prevTool, locale).name}</Link>}
        {nextTool && <Link className="btn secondary small prev-next-link" href={lp(`/tools/${nextTool.slug}`)}>{localizedTool(nextTool, locale).name} <span className="prev-next-arrow next" aria-hidden="true">→</span></Link>}
      </nav>

      {relConversions.length > 0 && (
        <section className="content-block" aria-labelledby="related-conversions">
          <h2 id="related-conversions">{locale === "ur" ? "متعلقہ تبدیلیاں" : locale === "ar" ? "تحويلات ذات صلة" : locale === "fr" ? "Conversions associées" : locale === "es" ? "Conversiones relacionadas" : locale === "roman-urdu" ? "Mutaliqa conversions" : "Related conversions"}</h2>
          <div className="grid">
            {relConversions.map((r) => (
              <ToolCard key={r.slug} tool={r} locale={locale} showCategory />
            ))}
          </div>
          <p className="hint" style={{ marginTop: 12 }}>
            {(convPair ? [convPair.from, convPair.to] : []).filter((f) => FORMAT_INFO[f]).map((f) => (
              <span key={f}><Link href={lp(`/convert/${f}-converter`)}>{FORMAT_INFO[f].label} Converter</Link>{" · "}</span>
            ))}
            <Link href={lp("/convert")}>All format converters</Link>
          </p>
        </section>
      )}

      <section className="content-block" aria-labelledby="more-tools">
        <h2 id="more-tools">{t.youMayLike}</h2>
        <div className="grid">
          {related.map((r) => (
            <ToolCard key={r.slug} tool={r} locale={locale} showCategory />
          ))}
        </div>
      </section>
    </div>
  );
}
