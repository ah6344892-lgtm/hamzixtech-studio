import Link from "next/link";
import { notFound } from "next/navigation";
import site from "@/lib/site";
import { categories, getCategory, toolsByCategory } from "@/lib/tools";
import { CategoryBrowser } from "@/components/HomeSearch";
import { isNewTool } from "@/components/ToolCard";
import { fill, getUi, localePath, locales, localizedCategory, localizedTool } from "@/lib/i18n";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { CategoryIcon, Icon } from "@/components/icons";
import { articleHref, getCategoryIntro, internalLinks } from "@/lib/collections";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    categories.map((category) => ({ locale, slug: category.slug }))
  );
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  const t = getUi(locale);
  const cat = localizedCategory(category, locale);
  return pageMetadata({
    locale,
    path: `/category/${category.slug}`,
    title: fill(t.freeCategory, { name: cat.name }),
    description: cat.description,
    keywords: [
      cat.name.toLowerCase(),
      ...toolsByCategory(category.slug).map((tool) => localizedTool(tool, locale).name.toLowerCase()),
    ],
  });
}

export default async function CategoryPage({ params }) {
  const { locale, slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  const t = getUi(locale);
  const lp = (path) => localePath(locale, path);
  const cat = localizedCategory(category, locale);
  const categoryTools = toolsByCategory(category.slug);
  const otherCategories = categories.filter((c) => c.slug !== category.slug);
  const catIntro = getCategoryIntro(category.slug, locale);
  const cross = internalLinks[category.slug] || {};

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: fill(t.freeCategory, { name: cat.name }),
      description: cat.description,
      url: absoluteUrl(locale, `/category/${category.slug}`),
      inLanguage: locale,
      hasPart: categoryTools.map((tool) => ({
        "@type": "WebApplication",
        name: localizedTool(tool, locale).name,
        url: absoluteUrl(locale, `/tools/${tool.slug}`),
        applicationCategory: "UtilitiesApplication",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.home, item: absoluteUrl(locale, "/") },
        { "@type": "ListItem", position: 2, name: cat.name, item: absoluteUrl(locale, `/category/${category.slug}`) },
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
        <span aria-current="page">{cat.name}</span>
      </nav>

      <div className="page-hero category-hero" data-cat={category.slug}>
        <h1><span className="title-icon" data-cat={category.slug} aria-hidden="true"><CategoryIcon slug={category.slug} size={28} /></span> {fill(t.freeCategory, { name: cat.name })}</h1>
        <p>{cat.description}</p>
        <p className="hint category-hero-count">
          <span className="badge" data-cat={category.slug}>{fill(t.toolsCount, { count: categoryTools.length })}</span>
          {fill(t.categoryCount, { count: categoryTools.length })}
        </p>
      </div>

      {catIntro && (
        <section className="content-block category-intro">
          {catIntro.intro.map((para) => <p key={para.slice(0, 40)}>{para}</p>)}
          {catIntro.who && (
            <ul className="feature-list">
              {catIntro.who.map((w) => <li key={w}>{w}</li>)}
            </ul>
          )}
        </section>
      )}

      <CategoryBrowser
        locale={locale}
        tools={categoryTools.map((tool) => {
          const local = localizedTool(tool, locale);
          return {
            slug: tool.slug,
            name: local.name,
            ...(local.name !== tool.name ? { enName: tool.name } : {}),
            shortDesc: local.desc,
            category: tool.category,
            isNew: isNewTool(tool.slug),
            keywords: tool.keywords.join(" "),
            href: lp(`/tools/${tool.slug}`),
          };
        })}
        labels={{
          cta: t.useTool,
          showing: t.showing,
          noResults: t.noResults,
          clearSearch: t.clearSearch,
          filterInCategory: t.filterInCategory,
          sortBy: t.sortBy,
          sortDefault: t.sortDefault,
          sortAZ: t.sortAZ,
          sortZA: t.sortZA,
          sortNewest: t.sortNewest,
          newBadge: t.newBadge,
          addFavorite: t.addFavorite,
          removeFavorite: t.removeFavorite,
          favoriteSaved: t.favoriteSaved,
          favoriteRemoved: t.favoriteRemoved,
        }}
      />

      {(cross.collections?.length || cross.articles?.length || cross.tools?.length) ? (
        <section className="section" aria-labelledby="cat-cross-links">
          <div className="section-head"><h2 id="cat-cross-links">{t.exploreOther}</h2></div>
          <div className="chips" style={{ justifyContent: "flex-start" }}>
            {(cross.tools || []).map((slug) => (
              <Link key={slug} href={lp(`/tools/${slug}`)} className="chip">{slug.replaceAll("-", " ")}</Link>
            ))}
            {(cross.collections || []).map((slug) => (
              <Link key={slug} href={lp(`/${slug}`)} className="chip">{slug.replaceAll("-", " ")}</Link>
            ))}
            {/* Articles are English-only (/blog/<slug>); a locale
                prefix here would 404. See articleHref in
                lib/collections.js. */}
            {(cross.articles || []).map((slug) => (
              <Link key={slug} href={articleHref(slug)} hrefLang="en" className="chip">{slug.replaceAll("-", " ")}</Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="section" aria-labelledby="other-categories">
        <div className="section-head">
          <h2 id="other-categories">{t.exploreOther}</h2>
        </div>
        <div className="chips" style={{ justifyContent: "flex-start" }}>
          {otherCategories.map((c) => (
            <Link key={c.slug} href={lp(`/category/${c.slug}`)} className="chip" data-cat={c.slug}>
              <CategoryIcon slug={c.slug} size={15} /> {localizedCategory(c, locale).name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
