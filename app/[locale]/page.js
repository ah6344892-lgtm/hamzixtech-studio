import Link from "next/link";
import site from "@/lib/site";
import { categories, getTool, popularSlugs, tools, toolsByCategory } from "@/lib/tools";
import ToolCard from "@/components/ToolCard";
import HomeSearch from "@/components/HomeSearch";
import { PersonalToolSections } from "@/components/personal-tools";
import { fill, getUi, localePath, locales, localizedCategory, localizedTool } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { CategoryIcon, Icon } from "@/components/icons";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = getUi(locale);
  return pageMetadata({
    locale,
    path: "/",
    title: `${site.name} — ${site.tagline} | ${tools.length}+ ${t.allTools}`,
    description: fill(t.heroText, { count: tools.length }),
    keywords: [
      "free online tools", "smart tools", "word counter", "calculators", "zakat calculator",
      "unit converter", "developer tools", "image compressor", "qr code generator",
    ],
  });
}

export default async function HomePage({ params }) {
  const { locale } = await params;
  const t = getUi(locale);
  const lp = (path) => localePath(locale, path);

  const searchTools = tools.map((tool) => {
    const local = localizedTool(tool, locale);
    return {
      slug: tool.slug,
      name: local.name,
      enName: tool.name,
      shortDesc: local.desc,
      icon: tool.icon,
      category: tool.category,
      categoryName: localizedCategory(categories.find((c) => c.slug === tool.category), locale)?.name || "",
      keywords: tool.keywords,
      href: lp(`/tools/${tool.slug}`),
    };
  });
  const popularTools = popularSlugs.map(getTool).filter(Boolean);
  const searchCategories = categories.map((c) => ({
    slug: c.slug,
    icon: c.icon,
    name: localizedCategory(c, locale).name,
  }));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.homeFaqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const whyCards = [
    ["zap", t.whyFast, t.whyFastText],
    ["lock", t.whyPrivate, t.whyPrivateText],
    ["target", t.whyOne, t.whyOneText],
    ["gift", t.whyFree, t.whyFreeText],
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="hero">
        <div className="container">
          <h1>
            {t.heroTitleA} <span className="grad">{t.heroTitleB}</span>
          </h1>
          <p>{fill(t.heroText, { count: tools.length })}</p>
          <HomeSearch
            tools={searchTools}
            categories={searchCategories}
            labels={{
              placeholder: fill(t.searchPlaceholder, { count: tools.length }),
              searchLabel: t.searchLabel,
              categories: t.categories,
              all: t.allTools,
              showing: t.showing,
              showingNote: t.showingNote,
              noResults: t.noResults,
              cta: t.useTool,
              searchShortcut: t.searchShortcut,
              addFavorite: t.addFavorite,
              removeFavorite: t.removeFavorite,
              favoriteSaved: t.favoriteSaved,
              favoriteRemoved: t.favoriteRemoved,
            }}
          />
          <div className="hero-stats">
            <span><strong>{tools.length}+</strong> {t.statFreeTools}</span>
            <span><strong>{categories.length}</strong> {t.statCategories}</span>
            <span><strong>{locales.length}</strong> {t.statLanguages}</span>
            <span><strong>100%</strong> {t.statFree}</span>
          </div>
          <div className="trust-points" aria-label={`${t.trustFree}, ${t.trustNoSignup}, ${t.trustFiles}`}>
            <span><Icon name="check" size={15} /> {t.trustFree}</span>
            <span><Icon name="check" size={15} /> {t.trustNoSignup}</span>
            <span><Icon name="lock" size={15} /> {t.trustFiles}</span>
          </div>
        </div>
      </section>

      <div className="container">
        <PersonalToolSections
          tools={searchTools}
          labels={{
            recentTools: t.recentTools,
            favoriteTools: t.favoriteTools,
            cta: t.useTool,
            add: t.addFavorite,
            remove: t.removeFavorite,
            saved: t.favoriteSaved,
            removed: t.favoriteRemoved,
          }}
        />

        <section className="section" aria-labelledby="popular-tools">
          <div className="section-head">
            <h2 id="popular-tools"><span className="section-icon" aria-hidden="true"><Icon name="flame" size={20} /></span> {t.popularTools}</h2>
          </div>
          <div className="grid">
            {popularTools.slice(0, 8).map((tool) => (
              <ToolCard key={tool.slug} tool={tool} locale={locale} showCategory />
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="browse-categories">
          <div className="section-head">
            <h2 id="browse-categories"><span className="section-icon" aria-hidden="true"><Icon name="grid" size={20} /></span> {t.categories}</h2>
          </div>
          <div className="category-grid">
            {categories.map((category) => {
              const cat = localizedCategory(category, locale);
              const count = toolsByCategory(category.slug).length;
              return (
                <Link key={category.slug} href={lp(`/category/${category.slug}`)} className="category-card">
                  <span className="category-icon" data-cat={category.slug} aria-hidden="true"><CategoryIcon slug={category.slug} size={25} /></span>
                  <h3>{cat.name}</h3>
                  <p>{cat.tagline}</p>
                  <span className="category-count">{fill(t.toolsCount, { count })}</span>
                </Link>
              );
            })}
          </div>
        </section>

        {categories.map((category) => {
          const cat = localizedCategory(category, locale);
          const categoryTools = toolsByCategory(category.slug);
          return (
            <section key={category.slug} className="section" aria-labelledby={`cat-${category.slug}`}>
              <div className="section-head">
                <h2 id={`cat-${category.slug}`}>
                  <span className="section-icon" data-cat={category.slug} aria-hidden="true"><CategoryIcon slug={category.slug} size={20} /></span> {cat.name}
                </h2>
                <span className="tagline">{cat.tagline}</span>
                <Link className="view-all" href={lp(`/category/${category.slug}`)}>
                  {t.viewAll} <Icon name="arrowRight" size={15} />
                </Link>
              </div>
              <div className="grid">
                {categoryTools.slice(0, 8).map((tool) => (
                  <ToolCard key={tool.slug} tool={tool} locale={locale} />
                ))}
              </div>
            </section>
          );
        })}

        <section className="section" aria-labelledby="why-us">
          <div className="section-head">
            <h2 id="why-us">{fill(t.whyUse, { site: site.name })}</h2>
          </div>
          <div className="why-grid">
            {whyCards.map(([icon, title, text]) => (
              <div className="why-card" key={title}>
                <span className="icon why-icon" aria-hidden="true"><Icon name={icon} size={24} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="home-faq">
          <div className="section-head">
            <h2 id="home-faq">{t.faqTitle}</h2>
          </div>
          <div className="faq">
            {t.homeFaqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
