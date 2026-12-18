import Link from "next/link";
import site from "@/lib/site";
import { categories, getTool, popularSlugs, tools, toolsByCategory } from "@/lib/tools";
import ToolCard, { isNewTool } from "@/components/ToolCard";
import HomeSearch from "@/components/HomeSearch";
import { PersonalToolSections } from "@/components/personal-tools";
import { HeroStats } from "@/components/motion-client";
import { fill, getUi, localePath, locales, localizedCategory, localizedTool } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { CategoryIcon, Icon } from "@/components/icons";
import { AdSlot } from "@/components/ui-client";
import { collections } from "@/lib/collections";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = getUi(locale);
  return pageMetadata({
    locale,
    path: "/",
    title: `${site.name} — ${site.tagline} | ${tools.length}+ ${t.allTools}`,
    description: t.metaDesc || fill(t.heroText, { count: tools.length }),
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
      ...(local.name !== tool.name ? { enName: tool.name } : {}),
      shortDesc: local.desc,
      category: tool.category,
      ...(isNewTool(tool.slug) ? { isNew: true } : {}),
      keywords: tool.keywords.join(" "),
    };
  });
  const popularTools = popularSlugs.map(getTool).filter(Boolean);
  const trendingTools = ["image-enhancer","pdf-compressor","caption-generator","resume-builder","quote-calculator","advanced-zakat-calculator","photo-editor","subtitle-generator"].map(getTool).filter(Boolean);
  const newTools = tools.slice(-8).reverse();
  const popularChips = popularTools.slice(0, 6).map((tool) => ({
    slug: tool.slug,
    name: localizedTool(tool, locale).name,
    category: tool.category,
    href: lp(`/tools/${tool.slug}`),
  }));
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

      <section className="hero" data-aos="fade-up">
        <span className="hero-blob hero-blob-a" aria-hidden="true" />
        <span className="hero-blob hero-blob-b" aria-hidden="true" />
        <span className="hero-blob hero-blob-c" aria-hidden="true" />
        <div className="container">
          <span className="hero-badge hero-enter" style={{ "--enter-delay": "0ms" }}>
            <Icon name="sparkles" size={15} /> {tools.length}+ {t.statFreeTools} · {t.trustNoSignup}
          </span>
          <h1 className="hero-enter" style={{ "--enter-delay": "80ms" }}>
            {t.heroTitleA} <span className="grad">{t.heroTitleB}</span>
          </h1>
          <p className="hero-enter" style={{ "--enter-delay": "160ms" }}>{fill(t.heroText, { count: tools.length })}</p>
          <div className="hero-enter" style={{ "--enter-delay": "240ms" }}>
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
              recentSearches: t.recentSearches,
              clearRecent: t.clearRecent,
              clearSearch: t.clearSearch,
              showMore: t.showMore,
              tryPopular: t.tryPopular,
              newBadge: t.newBadge,
            }}
            popular={popularChips}
            basePath={locale === "en" ? "" : `/${locale}`}
          />
          </div>
          <HeroStats
            items={[
              { value: tools.length, suffix: "+", label: t.statFreeTools },
              { value: categories.length, label: t.statCategories },
              { value: locales.length, label: t.statLanguages },
              { value: 100, suffix: "%", label: t.statFree },
            ]}
          />
          <div className="trust-points hero-enter" style={{ "--enter-delay": "430ms" }} aria-label={`${t.trustFree}, ${t.trustNoSignup}, ${t.trustFiles}`}>
            <span><Icon name="check" size={15} /> {t.trustFree}</span>
            <span><Icon name="check" size={15} /> {t.trustNoSignup}</span>
            <span><Icon name="lock" size={15} /> {t.trustFiles}</span>
          </div>
        </div>
      </section>

      <nav className="category-bar" aria-label={t.categories}>
        <div className="category-bar-inner">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={lp(`/category/${category.slug}`)}
              className="category-bar-item"
              data-cat={category.slug}
            >
              <span className="nav-cat-icon" data-cat={category.slug} aria-hidden="true">
                <CategoryIcon slug={category.slug} size={16} />
              </span>
              {localizedCategory(category, locale).name}
              <span className="category-bar-count">{toolsByCategory(category.slug).length}</span>
            </Link>
          ))}
        </div>
      </nav>

      <div className="container">
        <PersonalToolSections
          tools={searchTools}
          basePath={locale === "en" ? "" : `/${locale}`}
          categoryNames={Object.fromEntries(searchCategories.map((c) => [c.slug, c.name]))}
          labels={{
            recentTools: t.recentTools,
            favoriteTools: t.favoriteTools,
            cta: t.useTool,
            add: t.addFavorite,
            remove: t.removeFavorite,
            saved: t.favoriteSaved,
            removed: t.favoriteRemoved,
            newBadge: t.newBadge,
            exportFavorites: t.exportFavorites,
            importFavorites: t.importFavorites,
            favoritesExported: t.favoritesExported,
            favoritesImported: t.favoritesImported,
            favoritesImportError: t.favoritesImportError,
            clearHistory: t.clearHistory,
            historyCleared: t.historyCleared,
            personalNote: t.personalNote,
          }}
        />

        <section className="section" aria-labelledby="popular-tools">
          <div className="section-head" data-aos="fade-up">
            <h2 id="popular-tools"><span className="section-icon" aria-hidden="true"><Icon name="flame" size={20} /></span> {t.popularTools}</h2>
          </div>
          <div className="grid">
            {popularTools.slice(0, 8).map((tool) => (
              <ToolCard key={tool.slug} tool={tool} locale={locale} showCategory />
            ))}
          </div>
        </section>

        <section className="section section-trending" aria-labelledby="trending-tools">
          <div className="section-head" data-aos="fade-up">
            <h2 id="trending-tools"><span className="section-icon" aria-hidden="true"><Icon name="zap" size={20} /></span> {t.trendingTools}</h2>
          </div>
          <div className="grid">
            {trendingTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} locale={locale} showCategory />
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="new-tools">
          <div className="section-head" data-aos="fade-up">
            <h2 id="new-tools"><span className="section-icon" aria-hidden="true"><Icon name="sparkles" size={20} /></span> {t.newTools}</h2>
            <span className="new-badge">{t.newBadge}</span>
          </div>
          <div className="grid">
            {newTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} locale={locale} showCategory />
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="collections">
          <div className="section-head" data-aos="fade-up">
            <h2 id="collections"><span className="section-icon" aria-hidden="true"><Icon name="layers" size={20} /></span> {t.collections}</h2>
          </div>
          <div className="collection-grid">
            {collections.map((c) => (
              <Link key={c.slug} href={lp(`/${c.slug}`)} className="category-card">
                <h3>{t.pages[c.slug] || c.name}</h3>
                <p>{c.tagline}</p>
                <span className="category-count">{fill(t.toolsCount, { count: c.tools.length })}</span>
              </Link>
            ))}
          </div>
        </section>

        <AdSlot slot="homepage" />

        <section className="section section-panel" aria-labelledby="browse-categories">
          <div className="section-head" data-aos="fade-up">
            <h2 id="browse-categories"><span className="section-icon" aria-hidden="true"><Icon name="grid" size={20} /></span> {t.categories}</h2>
          </div>
          <div className="category-grid">
            {categories.map((category) => {
              const cat = localizedCategory(category, locale);
              const count = toolsByCategory(category.slug).length;
              return (
                <Link key={category.slug} href={lp(`/category/${category.slug}`)} className="category-card" data-cat={category.slug}>
                  <span className="category-icon" data-cat={category.slug} aria-hidden="true"><CategoryIcon slug={category.slug} size={25} /></span>
                  <h3>{cat.name}</h3>
                  <p>{cat.tagline}</p>
                  <span className="category-count">{fill(t.toolsCount, { count })}</span>
                </Link>
              );
            })}
          </div>
        </section>

        {categories.map((category, index) => {
          const cat = localizedCategory(category, locale);
          const categoryTools = toolsByCategory(category.slug);
          return (
            <section key={category.slug} data-cat={category.slug} className={`section cv-section${index % 2 === 1 ? " section-panel" : ""}`} aria-labelledby={`cat-${category.slug}`}>
              <div className="section-head" data-aos="fade-up">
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

        <section className="section cv-section section-panel" aria-labelledby="why-us">
          <div className="section-head" data-aos="fade-up">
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

        <section className="section cv-section" aria-labelledby="home-faq">
          <div className="section-head" data-aos="fade-up">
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
