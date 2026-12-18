import Link from "next/link";
import site from "@/lib/site";
import { categories, tools } from "@/lib/tools";
import HomeSearch from "@/components/HomeSearch";
import { NewsletterForm } from "@/components/ui-client";
import { formatGuideDate, GUIDE_UPDATED, guideReadingMinutes, guideSlugFor } from "@/lib/guides";
import { fill, getUi, localePath, localizedCategory, localizedTool } from "@/lib/i18n";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { Icon } from "@/components/icons";
import { articles } from "@/lib/articles";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = getUi(locale);
  return pageMetadata({
    locale,
    path: "/blog",
    title: t.blogTitle,
    description: fill(t.blogIntro, { site: site.name }),
    keywords: ["tool guides", "how to use online tools", "tutorials", "blog"],
  });
}

export default async function BlogPage({ params }) {
  const { locale } = await params;
  const t = getUi(locale);
  const lp = (path) => localePath(locale, path);

  const guides = tools.map((tool) => {
    const local = localizedTool(tool, locale);
    return {
      slug: tool.slug,
      name: fill(t.guideTitle, { name: local.name }),
      enName: tool.name,
      shortDesc: local.desc,
      icon: tool.icon,
      category: tool.category,
      meta: `${localizedCategory(categories.find((c) => c.slug === tool.category), locale)?.name || ""} · ${t.updated} ${formatGuideDate(GUIDE_UPDATED, locale)} · ${fill(t.minRead, { min: guideReadingMinutes(tool) })}`,
      keywords: tool.keywords,
      href: lp(`/blog/${guideSlugFor(tool.slug)}`),
    };
  });
  const searchCategories = categories.map((c) => ({
    slug: c.slug,
    icon: c.icon,
    name: localizedCategory(c, locale).name,
  }));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: t.blogTitle,
      description: fill(t.blogIntro, { site: site.name }),
      url: absoluteUrl(locale, "/blog"),
      inLanguage: locale,
      publisher: { "@type": "Organization", name: site.name, url: site.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.home, item: absoluteUrl(locale, "/") },
        { "@type": "ListItem", position: 2, name: t.blog, item: absoluteUrl(locale, "/blog") },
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
        <span aria-current="page">{t.blog}</span>
      </nav>

      <div className="page-hero">
        <h1><span className="title-icon" aria-hidden="true"><Icon name="book" size={28} /></span> {t.blogTitle}</h1>
        <p>{fill(t.blogIntro, { site: site.name })}</p>
      </div>

      {locale === "en" && (
        <section className="section" aria-labelledby="articles">
          <div className="section-head" data-aos="fade-up">
            <h2 id="articles"><span className="section-icon" aria-hidden="true"><Icon name="pen" size={20} /></span> Articles &amp; Advice</h2>
          </div>
          <div className="grid">
            {articles.map((a) => (
              <div key={a.slug} className="category-card">
                <Link href={`/blog/${a.slug}`} className="ct cl">{a.title}</Link>
                <p>{a.desc}</p>
                <span className="category-count">{formatGuideDate(a.date, "en")} · {a.reading} min read</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <HomeSearch
        mode="guides"
        tools={guides}
        categories={searchCategories}
        labels={{
          placeholder: t.searchGuides,
          searchLabel: t.searchGuides,
          categories: t.categories,
          all: t.allCategories,
          showing: t.showing,
          showingNote: "",
          noResults: t.noGuides,
          clearSearch: t.clearSearch,
          tryPopular: t.tryPopular,
          cta: t.readGuide,
        }}
      />

      <section className="cta-box" data-aos="fade-up">
        <h2>{t.newsletterTitle}</h2>
        <p>{t.newsletterText}</p>
        <NewsletterForm email={site.email} labels={{ emailPlaceholder: t.emailPlaceholder, subscribe: t.subscribe }} />
      </section>
    </div>
  );
}
