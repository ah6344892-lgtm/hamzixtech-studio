import Link from "next/link";
import { notFound } from "next/navigation";
import site from "@/lib/site";
import { getTool, tools } from "@/lib/tools";
import ToolWidget from "@/components/ToolWidget";
import { localePath, locales, localizedTool } from "@/lib/i18n";

// Lightweight embed page: just the widget + brand credit link.
// noindex so embed pages never compete with the real tool pages
// in search results. Only English variants are pre-rendered;
// other locales render on demand.
export function generateStaticParams() {
  return tools.map((tool) => ({ locale: "en", slug: tool.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const tool = getTool(slug);
  return {
    title: tool ? `${tool.name} | ${site.name}` : site.name,
    robots: { index: false, follow: false },
  };
}

export default async function EmbedPage({ params }) {
  const { locale, slug } = await params;
  const tool = getTool(slug);
  if (!tool || !locales.includes(locale)) notFound();
  const local = localizedTool(tool, locale);

  return (
    <div className="embed-page">
      {/* Hide site chrome inside the iframe embed. */}
      <style>{`.site-header,.site-footer,.mobile-bottom-nav,.cookie-banner,.back-to-top,.a11y-toolbar,.welcome-card,.whatsapp-float,.category-bar{display:none!important}body{padding-bottom:0!important}`}</style>
      <div className="embed-head">
        <h1>{local.name}</h1>
        <p>{local.desc}</p>
      </div>
      <div className="widget-card">
        <ToolWidget slug={tool.widget} locale={locale} />
      </div>
      <p className="embed-credit">
        Powered by{" "}
        <Link href={localePath(locale, `/tools/${tool.slug}`)} target="_blank" rel="noopener">
          {site.name}
        </Link>{" "}
        — 100% free online tools
      </p>
    </div>
  );
}
