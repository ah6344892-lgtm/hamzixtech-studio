import Link from "next/link";
import { notFound } from "next/navigation";
import site from "@/lib/site";
import { getCategory, getTool, relatedTools, tools } from "@/lib/tools";
import ToolCard from "@/components/ToolCard";
import { ReadingProgress, ShareButtons } from "@/components/ui-client";
import { TocScrollSpy } from "@/components/motion-client";
import {
  formatGuideDate,
  getGuideData,
  guideReadingMinutes,
  guideSlugFor,
  GUIDE_PUBLISHED,
  GUIDE_UPDATED,
  toolSlugFromGuide,
} from "@/lib/guides";
import { fill, getUi, localePath, locales, localizedCategory, localizedTool } from "@/lib/i18n";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { CategoryIcon, Icon } from "@/components/icons";
import { articles, getArticle } from "@/lib/articles";

// One complete guide page per tool, in every language:
// /blog/<tool-slug>-guide, /ur/blog/<tool-slug>-guide, …
export function generateStaticParams() {
  return [
    ...locales.flatMap((locale) =>
      tools.map((tool) => ({ locale, slug: guideSlugFor(tool.slug) }))
    ),
    // Original articles are English-only (no duplicate translations).
    ...articles.map((a) => ({ locale: "en", slug: a.slug })),
  ];
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const article = getArticle(slug);
  if (article) {
    // Articles exist in English only, so the default hreflang
    // set (which advertises /ur/blog/<slug>, /ar/blog/<slug>, …
    // — 55 URLs that 404) must be narrowed to en + x-default,
    // both pointing at the one real URL. Canonical is unchanged.
    const meta = pageMetadata({ locale: "en", path: `/blog/${slug}`, title: article.title, description: article.desc, type: "article" });
    return {
      ...meta,
      alternates: {
        canonical: meta.alternates.canonical,
        languages: { en: `/blog/${slug}`, "x-default": `/blog/${slug}` },
      },
    };
  }
  const tool = getTool(toolSlugFromGuide(slug) || "");
  if (!tool) return {};
  const t = getUi(locale);
  const local = localizedTool(tool, locale);
  return {
    ...pageMetadata({
      locale,
      path: `/blog/${slug}`,
      title: fill(t.guideTitle, { name: local.name }),
      description: fill(t.guideDesc, { name: local.name }),
      keywords: [...tool.keywords, `${tool.name.toLowerCase()} guide`, `how to use ${tool.name.toLowerCase()}`],
      type: "article",
    }),
  };
}

export default async function GuidePage({ params }) {
  const { locale, slug } = await params;
  const article = getArticle(slug);
  if (article) {
    if (locale !== "en") notFound();
    const t = getUi("en");
    const url = absoluteUrl("en", `/blog/${slug}`);
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.desc,
      url,
      inLanguage: "en",
      datePublished: article.date,
      dateModified: article.date,
      author: { "@type": "Organization", name: site.name, url: site.url },
      publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: `${site.url}/icons/icon-512.png` } },
      image: `${site.url}/og-image.png`,
      mainEntityOfPage: url,
    };
    return (
      <div className="container">
        <ReadingProgress />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <nav className="breadcrumb" aria-label={t.breadcrumb}>
          <Link href="/"><Icon name="home" size={15} /> {t.home}</Link>
          <span className="sep" aria-hidden="true">›</span>
          <Link href="/blog">{t.blog}</Link>
          <span className="sep" aria-hidden="true">›</span>
          <span aria-current="page">{article.title}</span>
        </nav>
        <div className="page-hero">
          <h1>{article.title}</h1>
          <div className="guide-meta">
            <span><Icon name="pen" size={15} /> {fill(t.byAuthor, { author: site.name })}</span>
            <span><Icon name="calendar" size={15} /> {formatGuideDate(article.date, "en")}</span>
            <span><Icon name="clock" size={15} /> {fill(t.minRead, { min: article.reading })}</span>
          </div>
          <ShareButtons url={url} title={`${article.title} | ${site.name}`} labels={{ share: t.share, copyLink: t.copyLink, copied: t.copied }} />
        </div>
        <div className="prose">
          <p>{article.desc}</p>
          {article.sections.map((section) => (
            <section key={section.h}>
              <h2>{section.h}</h2>
              {(section.body || []).map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
              {section.list && <ul>{section.list.map((item) => <li key={item.slice(0, 40)}>{item}</li>)}</ul>}
            </section>
          ))}
        </div>
        <section className="content-block" aria-labelledby="more-articles">
          <h2 id="more-articles">More from our blog</h2>
          <ul className="feature-list">
            {articles.filter((a) => a.slug !== article.slug).map((a) => (
              <li key={a.slug}><Link href={`/blog/${a.slug}`}>{a.title}</Link></li>
            ))}
          </ul>
        </section>
        <section className="content-block" aria-labelledby="article-tools">
          <h2 id="article-tools">{t.youMayLike}</h2>
          <div className="grid">
            {article.tools.map(getTool).filter(Boolean).map((tool) => (
              <ToolCard key={tool.slug} tool={tool} locale="en" showCategory />
            ))}
          </div>
        </section>
      </div>
    );
  }
  const tool = getTool(toolSlugFromGuide(slug) || "");
  if (!tool) notFound();

  const t = getUi(locale);
  const lp = (path) => localePath(locale, path);
  const local = localizedTool(tool, locale);
  const category = getCategory(tool.category);
  const cat = category ? localizedCategory(category, locale) : null;
  const data = getGuideData(tool.slug);
  const related = relatedTools(tool, 6);
  const url = absoluteUrl(locale, `/blog/${slug}`);
  const isEn = locale === "en";
  const title = fill(t.guideTitle, { name: local.name });

  const intro = isEn
    ? `${tool.intro} ${data?.audience || ""}`
    : fill(t.guideIntro, { name: local.name, desc: local.desc });
  const what = isEn
    ? `${tool.intro} ${data?.audience ? `It is made for ${data.audience.charAt(0).toLowerCase()}${data.audience.slice(1)}` : ""}`
    : fill(t.guideWhat, { name: local.name, desc: local.desc, category: cat?.name || "", site: site.name });
  const why = isEn
    ? `People reach for the ${tool.name} because it removes slow, error-prone manual work. ${tool.features[0]}. Instead of installing software or doing the math by hand, you open one page, enter your values and get a clear result in seconds — free, private and on any device.`
    : fill(t.guideWhy, { name: local.name });
  const howTo = isEn ? tool.howTo : t.genericHowTo.map((s) => fill(s, { name: local.name }));
  const features = isEn ? tool.features : t.genericFeatures;
  const tips = isEn && data ? data.tips : t.guideTips.map((s) => fill(s, { name: local.name, site: site.name }));
  const mistakes = isEn && data ? data.mistakes : t.guideMistakes;
  const faqs = isEn
    ? tool.faqs
    : t.genericFaqs.map((f) => ({ q: fill(f.q, { name: local.name }), a: fill(f.a, { name: local.name }) }));
  const conclusion = isEn
    ? `The ${tool.name} is a small tool that solves a real everyday problem quickly, privately and for free. Bookmark it, share it with anyone who needs it, and explore the related tools and guides below to get even more done on ${site.name}.`
    : fill(t.guideConclusion, { name: local.name });

  const tocItems = [
    ["what-is", fill(t.whatIs, { name: local.name })],
    ["why-use", fill(t.whyUseTool, { name: local.name })],
    ["how-to-use", fill(t.howToDetailed, { name: local.name })],
    ...(isEn && data ? [["example", t.exampleTitle]] : []),
    ["pro-tips", t.proTips],
    ["common-mistakes", t.commonMistakes],
    ["faq", t.faqTitle],
    ["conclusion", t.conclusion],
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description: fill(t.guideDesc, { name: local.name }),
      url,
      inLanguage: locale,
      datePublished: GUIDE_PUBLISHED,
      dateModified: GUIDE_UPDATED,
      author: { "@type": "Organization", name: site.name, url: site.url },
      publisher: {
        "@type": "Organization",
        name: site.name,
        logo: { "@type": "ImageObject", url: `${site.url}/icons/icon-512.png` },
      },
      image: `${site.url}/og-image.png`,
      mainEntityOfPage: url,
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
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.home, item: absoluteUrl(locale, "/") },
        { "@type": "ListItem", position: 2, name: t.blog, item: absoluteUrl(locale, "/blog") },
        { "@type": "ListItem", position: 3, name: title, item: url },
      ],
    },
  ];

  return (
    <div className="container">
      {jsonLd.map((dataItem, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(dataItem) }}
        />
      ))}

      <ReadingProgress />
      <nav className="breadcrumb" aria-label={t.breadcrumb}>
        <Link href={lp("/")}><Icon name="home" size={15} /> {t.home}</Link>
        <span className="sep" aria-hidden="true">›</span>
        <Link href={lp("/blog")}>{t.blog}</Link>
        <span className="sep" aria-hidden="true">›</span>
        <span aria-current="page">{local.name}</span>
      </nav>

      <div className="page-hero">
        {cat && <span className="badge" data-cat={category.slug}><CategoryIcon slug={category.slug} size={14} /> {cat.name}</span>}
        <h1><span className="title-icon" data-cat={tool.category} aria-hidden="true"><CategoryIcon slug={tool.category} size={28} /></span> {title}</h1>
        <div className="guide-meta">
          <span><Icon name="pen" size={15} /> {fill(t.byAuthor, { author: site.name })}</span>
          <span><Icon name="calendar" size={15} /> {t.published}: {formatGuideDate(GUIDE_PUBLISHED, locale)}</span>
          <span><Icon name="repeat" size={15} /> {t.updated}: {formatGuideDate(GUIDE_UPDATED, locale)}</span>
          <span><Icon name="clock" size={15} /> {fill(t.minRead, { min: guideReadingMinutes(tool) })}</span>
        </div>
        <ShareButtons
          url={url}
          title={`${title} | ${site.name}`}
          labels={{ share: t.share, copyLink: t.copyLink, copied: t.copied }}
        />
      </div>

      <div className="guide-layout">
        <article className="guide-body">
          <p>{intro}</p>

          <div className="guide-link-banner">
            <span><CategoryIcon slug={tool.category} size={15} /> {local.name}</span>
            <Link className="btn small" href={lp(`/tools/${tool.slug}`)}>
              {t.useTool} →
            </Link>
          </div>

          <h2 id="what-is">{fill(t.whatIs, { name: local.name })}</h2>
          <p>{what}</p>
          <ul className="feature-list">
            {features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>

          <h2 id="why-use">{fill(t.whyUseTool, { name: local.name })}</h2>
          <p>{why}</p>

          <h2 id="how-to-use">{fill(t.howToDetailed, { name: local.name })}</h2>
          <ol className="steps">
            {howTo.map((step) => (
              <li key={step}><span>{step}</span></li>
            ))}
          </ol>

          {isEn && data && (
            <>
              <h2 id="example">{t.exampleTitle}</h2>
              <div className="example-box">
                <h3>{data.example.title}</h3>
                <span className="io-label">{t.exampleInput}</span>
                <pre>{data.example.input}</pre>
                <span className="io-label">{t.exampleOutput}</span>
                <pre>{data.example.output}</pre>
                <p>{data.example.note}</p>
              </div>
            </>
          )}

          <h2 id="pro-tips">{t.proTips}</h2>
          <ul>
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>

          <h2 id="common-mistakes">{t.commonMistakes}</h2>
          <ul>
            {mistakes.map((mistake) => (
              <li key={mistake}>{mistake}</li>
            ))}
          </ul>

          <h2 id="faq">{t.faqTitle}</h2>
          <div className="faq">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>

          <h2 id="conclusion">{t.conclusion}</h2>
          <p>{conclusion}</p>

          <div className="cta-box">
            <h2><span className="title-icon small" data-cat={tool.category} aria-hidden="true"><CategoryIcon slug={tool.category} size={20} /></span> {local.name}</h2>
            <Link className="btn" href={lp(`/tools/${tool.slug}`)}>
              {fill(t.tryTool, { name: local.name })} →
            </Link>
          </div>
        </article>

        <aside>
          <div className="side-card toc-card">
            <h3><Icon name="list" size={17} /> {t.toc}</h3>
            <TocScrollSpy />
            <ol>
              {tocItems.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`}>{label}</a>
                </li>
              ))}
            </ol>
          </div>
          <div className="side-card">
            <h3><Icon name="book" size={17} /> {t.relatedGuides}</h3>
            <ul>
              {related.slice(0, 5).map((r) => (
                <li key={r.slug}>
                  <Link href={lp(`/blog/${guideSlugFor(r.slug)}`)}>
                    <span className="side-tool-icon" data-cat={r.category} aria-hidden="true"><CategoryIcon slug={r.category} size={15} /></span>{" "}
                    {fill(t.guideTitle, { name: localizedTool(r, locale).name })}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="side-card">
            <h3><Icon name="flame" size={17} /> {t.relatedTools}</h3>
            <ul>
              {related.slice(0, 5).map((r) => (
                <li key={r.slug}>
                  <Link href={lp(`/tools/${r.slug}`)}>
                    <span className="side-tool-icon" data-cat={r.category} aria-hidden="true"><CategoryIcon slug={r.category} size={15} /></span> {localizedTool(r, locale).name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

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
