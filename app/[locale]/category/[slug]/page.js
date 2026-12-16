import Link from "next/link";
import { notFound } from "next/navigation";
import site from "@/lib/site";
import { categories, getCategory, toolsByCategory } from "@/lib/tools";
import ToolCard from "@/components/ToolCard";
import { fill, getUi, localePath, locales, localizedCategory, localizedTool } from "@/lib/i18n";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { CategoryIcon } from "@/components/icons";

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
        <Link href={lp("/")}>{t.home}</Link>
        <span className="sep" aria-hidden="true">›</span>
        <span aria-current="page">{cat.name}</span>
      </nav>

      <div className="page-hero">
        <h1><span className="title-icon" data-cat={category.slug} aria-hidden="true"><CategoryIcon slug={category.slug} size={28} /></span> {fill(t.freeCategory, { name: cat.name })}</h1>
        <p>{cat.description}</p>
        <p className="hint">{fill(t.categoryCount, { count: categoryTools.length })}</p>
      </div>

      <div className="grid">
        {categoryTools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} locale={locale} />
        ))}
      </div>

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
